-- The AI connector: what an assistant such as Claude may do to a wedding when
-- a couple connects it over MCP. See docs/mcp.md for the whole picture.
--
-- Three parts:
--   1. a gate that confines OAuth-client tokens to the agent_* functions;
--   2. seating rules (who must / must not share a table) and a change log;
--   3. the agent_* functions themselves.

-- ---------------------------------------------------------------------------
-- 1. The gate
-- ---------------------------------------------------------------------------
-- Supabase's OAuth server issues tokens with role `authenticated` and the
-- user's own `sub`, so every policy and RPC in this schema treats them as the
-- user sitting at the keyboard. OAuth scopes do not help: they only shape the
-- ID token. Without this, a connected assistant could call
-- delete_own_account(), or read the dietary tags and notes that the connector
-- promises never to return.
--
-- The one thing that tells the two apart is the `client_id` claim. PostgREST
-- runs this function before every request, which makes it a single, default-deny
-- chokepoint: tables and RPCs added later are closed to assistants until
-- somebody names a function agent_*. Per-table policies could not do that, and
-- would not cover the `security definer` RPCs at all.
--
-- Keep it trivial. An error raised here fails the request, for everyone.
create function public.restrict_oauth_clients()
returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  client_id text := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'client_id';
begin
  if client_id is null then
    return;
  end if;

  if coalesce(current_setting('request.path', true), '') !~ '^/rpc/agent_[a-z_]+$' then
    raise exception 'not available to connected apps'
      using errcode = '42501';
  end if;
end;
$$;

-- Every API role runs this on every request. Do not revoke it from anon the way
-- 20260806000001 does for the RPCs: that would take the whole API down.
grant execute on function public.restrict_oauth_clients() to anon, authenticated, service_role;

alter role authenticator set pgrst.db_pre_request = 'public.restrict_oauth_clients';
notify pgrst, 'reload config';

-- ---------------------------------------------------------------------------
-- 2. Seating rules and the change log
-- ---------------------------------------------------------------------------
-- Lets the rules below prove, by foreign key, that both guests belong to the
-- rule's own wedding.
alter table public.guests
  add constraint guests_id_wedding_id_key unique (id, wedding_id);

-- Only the pair and the kind. There is deliberately no free-text column: "why
-- can't they sit together" is sensitive, and nothing here needs to know.
create table public.seating_rules (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  guest_a uuid not null,
  guest_b uuid not null,
  kind text not null check (kind in ('apart', 'together')),
  -- `must` blocks a seating plan that breaks the rule, `prefer` only reports it.
  strength text not null default 'must' check (strength in ('must', 'prefer')),
  created_at timestamptz not null default now(),
  -- One rule per pair, whichever way round it was given. Also rules out a guest
  -- paired with themselves.
  constraint seating_rules_ordered_pair check (guest_a < guest_b),
  constraint seating_rules_unique_pair unique (wedding_id, guest_a, guest_b),
  foreign key (guest_a, wedding_id)
    references public.guests (id, wedding_id) on delete cascade,
  foreign key (guest_b, wedding_id)
    references public.guests (id, wedding_id) on delete cascade
);

create index seating_rules_guest_a_idx on public.seating_rules (guest_a, wedding_id);
create index seating_rules_guest_b_idx on public.seating_rules (guest_b, wedding_id);

alter table public.seating_rules enable row level security;

-- Not readable by viewers, unlike the rest of the plan: a viewer is often the
-- venue, or a relative who is in one of the pairs.
create policy "editors can manage seating rules"
  on public.seating_rules for all
  using (public.wedding_role(wedding_id) in ('owner', 'editor'))
  with check (public.wedding_role(wedding_id) in ('owner', 'editor'));

-- What each agent_apply_seating call moved, so it can be undone. The app has no
-- undo and the project has no backups.
create table public.agent_seating_changes (
  id bigint generated always as identity primary key,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  -- [{ "guest_id", "from_table", "from_seat", "to_table" }]
  moves jsonb not null,
  created_at timestamptz not null default now()
);

create index agent_seating_changes_wedding_id_idx
  on public.agent_seating_changes (wedding_id, id desc);

-- RLS on with no policies: only the functions below touch this table.
alter table public.agent_seating_changes enable row level security;

-- The same for agent_change_layout: what each hall, table and fixture looked
-- like before and after.
create table public.agent_layout_changes (
  id bigint generated always as identity primary key,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  -- [{ "kind", "id", "before" | null, "after" }], null for something added
  changes jsonb not null,
  created_at timestamptz not null default now()
);

create index agent_layout_changes_wedding_id_idx
  on public.agent_layout_changes (wedding_id, id desc);

alter table public.agent_layout_changes enable row level security;

-- ---------------------------------------------------------------------------
-- 3. The agent_* functions
-- ---------------------------------------------------------------------------
-- All `security definer` with their own authorization up front, like
-- save_table. Anything a caller can fix is returned as data rather than raised,
-- so the assistant sees every problem at once instead of the first one.

-- Internal. Named outside agent_* so the gate keeps them out of reach.
create function public.require_wedding_editor(p_wedding_id uuid)
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if coalesce(public.wedding_role(p_wedding_id), '') not in ('owner', 'editor') then
    raise exception 'wedding not found, or you cannot edit it'
      using errcode = '42501';
  end if;
end;
$$;

-- A fingerprint of everything a seating decision depends on. agent_apply_seating
-- refuses a plan made against a different one, so an assistant cannot overwrite
-- changes the couple made in the app in the meantime.
create function public.seating_version(p_wedding_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select md5(
    coalesce((
      select string_agg(concat_ws(':', g.id, g.table_id), ',' order by g.id)
      from public.guests g
      where g.wedding_id = p_wedding_id and g.deleted_at is null
    ), '')
    || '|' ||
    coalesce((
      select string_agg(concat_ws(':', t.id, t.capacity), ',' order by t.id)
      from public.tables t
      where t.wedding_id = p_wedding_id and t.deleted_at is null
    ), '')
    || '|' ||
    coalesce((
      select string_agg(concat_ws(':', r.id, r.kind, r.strength), ',' order by r.id)
      from public.seating_rules r
      where r.wedding_id = p_wedding_id
    ), '')
  );
$$;

create function public.agent_list_weddings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', w.id,
    'name', w.name,
    'date', w.date,
    'can_edit', m.role in ('owner', 'editor'),
    'guests', (
      select count(*) from public.guests g
      where g.wedding_id = w.id and g.deleted_at is null
    )
  ) order by w.created_at), '[]'::jsonb)
  from public.weddings w
  join public.wedding_members m on m.wedding_id = w.id
  where m.user_id = auth.uid();
$$;

-- The plan an assistant works from. Dietary tags and notes are left out on
-- purpose: seating does not need them, and they can reveal health or religion. Viewers get no rules (see the policy).
create function public.agent_get_plan(p_wedding_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  caller_role text := public.wedding_role(p_wedding_id);
begin
  if caller_role is null then
    raise exception 'wedding not found' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'version', public.seating_version(p_wedding_id),
    'can_edit', caller_role in ('owner', 'editor'),
    'halls', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', h.id, 'name', h.name, 'width', h.width, 'height', h.height,
        'geometry', h.geometry, 'preset', h.preset, 'x', h.pos_x, 'y', h.pos_y
      ) order by h.created_at, h.id)
      from public.halls h where h.wedding_id = p_wedding_id
    ), '[]'::jsonb),
    'tables', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'name', t.name, 'shape', t.shape, 'capacity', t.capacity,
        'hall_id', t.hall_id, 'x', t.pos_x, 'y', t.pos_y,
        'width', t.width, 'height', t.height, 'rotation', t.rotation
      ) order by t.created_at, t.id)
      from public.tables t
      where t.wedding_id = p_wedding_id and t.deleted_at is null
    ), '[]'::jsonb),
    'fixtures', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', f.id, 'name', f.name, 'shape', f.shape,
        'hall_id', f.hall_id, 'x', f.pos_x, 'y', f.pos_y,
        'width', f.width, 'height', f.height, 'rotation', f.rotation
      ) order by f.created_at, f.id)
      from public.fixtures f
      where f.wedding_id = p_wedding_id and f.deleted_at is null
    ), '[]'::jsonb),
    'guests', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', g.id, 'name', g.name, 'age_group', g.age_group,
        'table_id', g.table_id
      )) order by g.created_at, g.id)
      from public.guests g
      where g.wedding_id = p_wedding_id and g.deleted_at is null
    ), '[]'::jsonb),
    'rules', case when caller_role in ('owner', 'editor') then coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'guest_a', r.guest_a, 'guest_b', r.guest_b,
        'kind', r.kind, 'strength', r.strength
      ) order by r.created_at, r.id)
      from public.seating_rules r
      join public.guests a on a.id = r.guest_a and a.deleted_at is null
      join public.guests b on b.id = r.guest_b and b.deleted_at is null
      where r.wedding_id = p_wedding_id
    ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

-- p_guests: [{ "id"?, "name"?, "age_group"?, "meal"? }]
--
-- With an id, updates that guest, touching only the keys present. Without one,
-- adds a guest, whatever the name: two people can share one. `same_name` lists
-- the ones who do, so a spreadsheet sent twice by mistake doesn't go unnoticed.
--
-- `meal` is a closed list. Anything else ("nut allergy") is refused here, not
-- just in the connector, so special-category data cannot arrive this way.
--
-- `age_group` is closed for the same reason: adult, a range of ages, or a label
-- somebody in this wedding already has ("teen", typed in the app), so a guest
-- read from get_plan can be sent back. Ranges are stored the way
-- canonicalizeAgeGroup writes them: "03 - 06" is the app's "3-6".
create function public.agent_upsert_guests(p_wedding_id uuid, p_guests jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  guest_name text;
  guest_age text;
  age_range text[];
  known_age text;
  meal text;
  target uuid;
  existing uuid;
  added jsonb := '[]'::jsonb;
  same_name jsonb := '[]'::jsonb;
  updated integer := 0;
begin
  perform public.require_wedding_editor(p_wedding_id);
  -- Serialises with the other agent writes, so two calls sent in parallel
  -- still see each other's guests when reporting a shared name.
  perform 1 from public.weddings where id = p_wedding_id for update;

  if jsonb_typeof(p_guests) is distinct from 'array'
     or jsonb_array_length(p_guests) not between 1 and 500 then
    raise exception 'send between 1 and 500 guests' using errcode = '22023';
  end if;

  for item in select * from jsonb_array_elements(p_guests) loop
    guest_name := btrim(regexp_replace(coalesce(item ->> 'name', ''), '\s+', ' ', 'g'));
    guest_age := nullif(btrim(regexp_replace(coalesce(item ->> 'age_group', ''), '\s+', ' ', 'g')), '');
    meal := item ->> 'meal';
    target := (item ->> 'id')::uuid;

    if char_length(guest_name) > 120 then
      raise exception 'a guest name is longer than 120 characters' using errcode = '22023';
    end if;
    if meal is not null and meal not in ('standard', 'vegetarian', 'vegan') then
      raise exception 'meal must be standard, vegetarian or vegan' using errcode = '22023';
    end if;
    age_range := regexp_match(guest_age, '^(\d{1,2}) ?[-–] ?(\d{1,2})$');
    if age_range is not null then
      guest_age := format('%s-%s', age_range[1]::integer, age_range[2]::integer);
    elsif lower(guest_age) = 'adult' then
      -- Adults are stored as NULL - see toStoredAgeGroup.
      guest_age := null;
    elsif guest_age is not null then
      select g.age_group into known_age
      from public.guests g
      where g.wedding_id = p_wedding_id
        and g.deleted_at is null
        and lower(g.age_group) = lower(guest_age)
      limit 1;
      if known_age is null then
        raise exception 'age_group must be adult, a range such as 3-6, or a label already used in this wedding'
          using errcode = '22023';
      end if;
      guest_age := known_age;
    end if;

    if target is not null then
      update public.guests g
      set name = case when guest_name <> '' then guest_name else g.name end,
          age_group = case when item ? 'age_group' then guest_age else g.age_group end,
          -- Swaps the vegetarian/vegan tag and leaves every other tag alone:
          -- "gluten-free" was put there by a person, in the app.
          dietary = case when meal is null then g.dietary else
            array_remove(array_remove(g.dietary, 'vegetarian'), 'vegan')
            || case when meal = 'standard' then '{}'::text[] else array[meal] end
          end
      where g.id = target
        and g.wedding_id = p_wedding_id
        and g.deleted_at is null;
      if not found then
        raise exception 'guest % not found in this wedding', target using errcode = 'P0002';
      end if;
      updated := updated + 1;
      continue;
    end if;

    if guest_name = '' then
      raise exception 'a new guest needs a name' using errcode = '22023';
    end if;

    target := gen_random_uuid();

    select g.id into existing
    from public.guests g
    where g.wedding_id = p_wedding_id
      and g.deleted_at is null
      -- Cleaned like guest_name above: the app only trims the ends, so a name
      -- imported there can still have a double space in the middle.
      and lower(btrim(regexp_replace(g.name, '\s+', ' ', 'g'))) = lower(guest_name)
    limit 1;
    if existing is not null then
      same_name := same_name
        || jsonb_build_object('id', target, 'name', guest_name, 'existing_id', existing);
    end if;

    insert into public.guests (id, wedding_id, name, age_group, dietary)
    values (
      target, p_wedding_id, guest_name, guest_age,
      case when meal in ('vegetarian', 'vegan') then array[meal] else '{}'::text[] end
    );
    added := added || jsonb_build_object('id', target, 'name', guest_name);
  end loop;

  return jsonb_build_object(
    'added', added,
    'updated', updated,
    'same_name', same_name,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- p_set:    [{ "guest_a", "guest_b", "kind", "strength"? }] - replaces any rule
--           the pair already has.
-- p_remove: [rule id]
create function public.agent_set_rules(p_wedding_id uuid, p_set jsonb, p_remove jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  a uuid;
  b uuid;
  saved integer := 0;
  removed integer;
begin
  perform public.require_wedding_editor(p_wedding_id);
  perform 1 from public.weddings where id = p_wedding_id for update;

  if jsonb_array_length(coalesce(p_set, '[]'::jsonb)) > 500 then
    raise exception 'send at most 500 rules at a time' using errcode = '22023';
  end if;

  delete from public.seating_rules
  where wedding_id = p_wedding_id
    and id in (
      select value::uuid from jsonb_array_elements_text(coalesce(p_remove, '[]'::jsonb))
    );
  get diagnostics removed = row_count;

  for item in select * from jsonb_array_elements(coalesce(p_set, '[]'::jsonb)) loop
    a := (item ->> 'guest_a')::uuid;
    b := (item ->> 'guest_b')::uuid;
    if a is null or b is null or a = b then
      raise exception 'a rule needs two different guests' using errcode = '22023';
    end if;
    if (
      select count(*) from public.guests g
      where g.id in (a, b) and g.wedding_id = p_wedding_id and g.deleted_at is null
    ) <> 2 then
      raise exception 'a rule names a guest who is not in this wedding' using errcode = 'P0002';
    end if;

    insert into public.seating_rules (wedding_id, guest_a, guest_b, kind, strength)
    values (
      p_wedding_id, least(a, b), greatest(a, b),
      item ->> 'kind', coalesce(item ->> 'strength', 'must')
    )
    on conflict (wedding_id, guest_a, guest_b)
      do update set kind = excluded.kind, strength = excluded.strength;
    saved := saved + 1;
  end loop;

  return jsonb_build_object(
    'saved', saved,
    'removed', removed,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- p_tables: [{ "name", "shape", "capacity", "width", "height", "hall_id", "x", "y" }]
-- The connector works out sizes and free spots (mcp/layout.ts), because the
-- geometry code lives in TypeScript. A null p_hall_id with no halls yet creates
-- the same default hall the app would.
create function public.agent_add_tables(p_wedding_id uuid, p_tables jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  target uuid;
  default_hall uuid;
  added jsonb := '[]'::jsonb;
begin
  perform public.require_wedding_editor(p_wedding_id);
  perform 1 from public.weddings where id = p_wedding_id for update;

  if jsonb_typeof(p_tables) is distinct from 'array'
     or jsonb_array_length(p_tables) not between 1 and 100 then
    raise exception 'send between 1 and 100 tables' using errcode = '22023';
  end if;

  select id into default_hall
  from public.halls where wedding_id = p_wedding_id
  order by created_at, id limit 1;

  if default_hall is null then
    -- Mirrors DEFAULT_HALL in planner.store.ts.
    insert into public.halls (wedding_id, name, preset, width, height)
    values (p_wedding_id, '', 'rectangle', 20, 12)
    returning id into default_hall;
  end if;

  for item in select * from jsonb_array_elements(p_tables) loop
    if (item ->> 'capacity')::integer not between 1 and 60 then
      raise exception 'a table seats between 1 and 60' using errcode = '22023';
    end if;
    if char_length(coalesce(item ->> 'name', '')) > 80 then
      raise exception 'a table name is longer than 80 characters' using errcode = '22023';
    end if;
    target := gen_random_uuid();
    insert into public.tables (
      id, wedding_id, hall_id, name, shape, capacity, width, height, pos_x, pos_y
    ) values (
      target, p_wedding_id,
      coalesce((item ->> 'hall_id')::uuid, default_hall),
      btrim(coalesce(item ->> 'name', '')),
      item ->> 'shape',
      (item ->> 'capacity')::integer,
      (item ->> 'width')::numeric, (item ->> 'height')::numeric,
      (item ->> 'x')::numeric, (item ->> 'y')::numeric
    );
    added := added || jsonb_build_object(
      'id', target, 'name', btrim(coalesce(item ->> 'name', '')),
      'capacity', (item ->> 'capacity')::integer
    );
  end loop;

  return jsonb_build_object(
    'added', added,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- Internal. The part of a hall, table or fixture that agent_change_layout can
-- change, or null if it isn't in this wedding.
create function public.layout_state(p_wedding_id uuid, p_kind text, p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case p_kind
    when 'hall' then (
      select jsonb_build_object(
        'name', h.name, 'width', h.width, 'height', h.height,
        'preset', h.preset, 'geometry', h.geometry,
        'pos_x', h.pos_x, 'pos_y', h.pos_y
      )
      from public.halls h where h.id = p_id and h.wedding_id = p_wedding_id
    )
    when 'table' then (
      select jsonb_build_object(
        'name', t.name, 'shape', t.shape, 'capacity', t.capacity,
        'width', t.width, 'height', t.height, 'rotation', t.rotation,
        'pos_x', t.pos_x, 'pos_y', t.pos_y, 'hall_id', t.hall_id, 'seats', t.seats
      )
      from public.tables t
      where t.id = p_id and t.wedding_id = p_wedding_id and t.deleted_at is null
    )
    when 'fixture' then (
      select jsonb_build_object(
        'name', f.name, 'shape', f.shape,
        'width', f.width, 'height', f.height, 'rotation', f.rotation,
        'pos_x', f.pos_x, 'pos_y', f.pos_y, 'hall_id', f.hall_id
      )
      from public.fixtures f
      where f.id = p_id and f.wedding_id = p_wedding_id and f.deleted_at is null
    )
  end;
$$;

-- Internal. Writes the fields present in p_fields and leaves the rest alone.
create function public.write_layout_state(
  p_wedding_id uuid, p_kind text, p_id uuid, p_fields jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_kind = 'hall' then
    update public.halls h
    set name = coalesce(p_fields ->> 'name', h.name),
        width = coalesce((p_fields ->> 'width')::numeric, h.width),
        height = coalesce((p_fields ->> 'height')::numeric, h.height),
        pos_x = coalesce((p_fields ->> 'pos_x')::numeric, h.pos_x),
        pos_y = coalesce((p_fields ->> 'pos_y')::numeric, h.pos_y),
        preset = coalesce(p_fields ->> 'preset', h.preset),
        -- null is a value here: it makes the hall a rectangle again.
        geometry = case when p_fields ? 'geometry'
          then nullif(p_fields -> 'geometry', 'null'::jsonb) else h.geometry end
    where h.id = p_id and h.wedding_id = p_wedding_id;
  elsif p_kind = 'table' then
    update public.tables t
    set name = coalesce(p_fields ->> 'name', t.name),
        shape = coalesce(p_fields ->> 'shape', t.shape),
        capacity = coalesce((p_fields ->> 'capacity')::integer, t.capacity),
        width = coalesce((p_fields ->> 'width')::numeric, t.width),
        height = coalesce((p_fields ->> 'height')::numeric, t.height),
        rotation = coalesce((p_fields ->> 'rotation')::smallint, t.rotation),
        pos_x = coalesce((p_fields ->> 'pos_x')::numeric, t.pos_x),
        pos_y = coalesce((p_fields ->> 'pos_y')::numeric, t.pos_y),
        hall_id = coalesce((p_fields ->> 'hall_id')::uuid, t.hall_id),
        -- Chairs dragged by hand are stored in metres from the table's corner,
        -- so they mean nothing once its outline changes.
        seats = case
          when p_fields ? 'seats' then p_fields -> 'seats'
          when p_fields ?| array['shape', 'width', 'height', 'rotation'] then '[]'::jsonb
          else t.seats end
    where t.id = p_id and t.wedding_id = p_wedding_id;

    -- A guest pinned to a chair that is gone stays at the table, unpinned.
    update public.guests g
    set seat_id = null
    from public.tables t
    where t.id = p_id and g.table_id = t.id and g.wedding_id = p_wedding_id
      and substring(g.seat_id from '^seat-(\d+)$')::integer >= t.capacity;
  elsif p_kind = 'fixture' then
    update public.fixtures f
    set name = coalesce(p_fields ->> 'name', f.name),
        shape = coalesce(p_fields ->> 'shape', f.shape),
        width = coalesce((p_fields ->> 'width')::numeric, f.width),
        height = coalesce((p_fields ->> 'height')::numeric, f.height),
        rotation = coalesce((p_fields ->> 'rotation')::smallint, f.rotation),
        pos_x = coalesce((p_fields ->> 'pos_x')::numeric, f.pos_x),
        pos_y = coalesce((p_fields ->> 'pos_y')::numeric, f.pos_y),
        hall_id = coalesce((p_fields ->> 'hall_id')::uuid, f.hall_id)
    where f.id = p_id and f.wedding_id = p_wedding_id;
  end if;
end;
$$;

-- p_changes: [{ "kind": "hall" | "table" | "fixture", "id"?, "add"?, "fields": {...} }]
-- Fields are the ones in layout_state. A fixture without an id is added. So is a
-- hall with "add", under the id it comes with, because tables in the same call
-- have to name it. Tables are added with agent_add_tables.
--
-- The connector checks walls and overlaps before it calls this (mcp/arrange.ts),
-- for the same reason as in agent_add_tables. All of it is saved, or none.
create function public.agent_change_layout(p_wedding_id uuid, p_changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  fields jsonb;
  kind text;
  target uuid;
  before jsonb;
  log jsonb := '[]'::jsonb;
  added jsonb := '[]'::jsonb;
  largest numeric;
begin
  perform public.require_wedding_editor(p_wedding_id);
  perform 1 from public.weddings where id = p_wedding_id for update;

  if jsonb_typeof(p_changes) is distinct from 'array'
     or jsonb_array_length(p_changes) not between 1 and 300 then
    raise exception 'send between 1 and 300 changes' using errcode = '22023';
  end if;

  for item in select * from jsonb_array_elements(p_changes) loop
    kind := item ->> 'kind';
    target := (item ->> 'id')::uuid;
    fields := coalesce(item -> 'fields', '{}'::jsonb) - 'seats';

    if kind is null or kind not in ('hall', 'table', 'fixture') then
      raise exception 'kind must be hall, table or fixture' using errcode = '22023';
    end if;
    largest := case kind when 'hall' then 500 else 100 end;
    if (fields ->> 'width')::numeric not between 0.1 and largest
       or (fields ->> 'height')::numeric not between 0.1 and largest then
      raise exception 'a % is between 0.1 and % metres long and wide', kind, largest
        using errcode = '22023';
    end if;
    if char_length(fields ->> 'name') > 80 then
      raise exception 'a name is longer than 80 characters' using errcode = '22023';
    end if;
    if (fields ->> 'capacity')::integer not between 1 and 60 then
      raise exception 'a table seats between 1 and 60' using errcode = '22023';
    end if;
    if fields ->> 'shape' not in ('round', 'rectangular') and kind = 'table'
       or fields ->> 'shape' not in ('rectangle', 'circle', 'rounded') and kind = 'fixture' then
      raise exception 'unknown shape' using errcode = '22023';
    end if;

    if fields ->> 'preset' not in ('rectangle', 'l-shape', 'u-shape', 'custom') then
      raise exception 'unknown shape' using errcode = '22023';
    end if;
    if jsonb_typeof(fields -> 'geometry') not in ('null', 'object')
       or jsonb_typeof(fields -> 'geometry') = 'object' and (
         jsonb_typeof(fields #> '{geometry,vertices}') is distinct from 'array'
         or jsonb_array_length(fields #> '{geometry,vertices}') not between 3 and 60
         or exists (
           select 1 from jsonb_array_elements(fields #> '{geometry,vertices}') v
           where jsonb_typeof(v -> 'x') is distinct from 'number'
              or jsonb_typeof(v -> 'y') is distinct from 'number'
              or (v ->> 'x')::numeric not between 0 and 500
              or (v ->> 'y')::numeric not between 0 and 500
         )
       ) then
      raise exception 'an outline is 3 to 60 corners, in metres' using errcode = '22023';
    end if;

    if kind = 'hall' and coalesce((item ->> 'add')::boolean, false) then
      if target is null or not fields ?& array['width', 'height'] then
        raise exception 'a new hall needs an id and a size' using errcode = '22023';
      end if;
      if (select count(*) from public.halls h where h.wedding_id = p_wedding_id) >= 20 then
        raise exception 'a wedding has at most 20 halls' using errcode = '22023';
      end if;
      insert into public.halls (
        id, wedding_id, name, preset, width, height, pos_x, pos_y, geometry
      ) values (
        target, p_wedding_id, coalesce(fields ->> 'name', ''),
        coalesce(fields ->> 'preset', 'rectangle'),
        (fields ->> 'width')::numeric, (fields ->> 'height')::numeric,
        coalesce((fields ->> 'pos_x')::numeric, 0),
        coalesce((fields ->> 'pos_y')::numeric, 0),
        nullif(fields -> 'geometry', 'null'::jsonb)
      );
      before := null;
      added := added || jsonb_build_object('id', target, 'name', coalesce(fields ->> 'name', ''));
    elsif target is null then
      if kind <> 'fixture' then
        raise exception 'a % needs an id', kind using errcode = '22023';
      end if;
      if not fields ?& array['name', 'width', 'height', 'pos_x', 'pos_y', 'hall_id'] then
        raise exception 'something new needs a name, a size, a place and a hall'
          using errcode = '22023';
      end if;
      target := gen_random_uuid();
      insert into public.fixtures (
        id, wedding_id, hall_id, name, shape, width, height, rotation, pos_x, pos_y
      ) values (
        target, p_wedding_id, (fields ->> 'hall_id')::uuid, fields ->> 'name',
        coalesce(fields ->> 'shape', 'rectangle'),
        (fields ->> 'width')::numeric, (fields ->> 'height')::numeric,
        coalesce((fields ->> 'rotation')::smallint, 0),
        (fields ->> 'pos_x')::numeric, (fields ->> 'pos_y')::numeric
      );
      before := null;
      added := added || jsonb_build_object('id', target, 'name', fields ->> 'name');
    else
      before := public.layout_state(p_wedding_id, kind, target);
      if before is null then
        raise exception '% % not found in this wedding', kind, target using errcode = 'P0002';
      end if;
      perform public.write_layout_state(p_wedding_id, kind, target, fields);
    end if;

    log := log || jsonb_build_object(
      'kind', kind, 'id', target, 'before', before,
      'after', public.layout_state(p_wedding_id, kind, target)
    );
  end loop;

  insert into public.agent_layout_changes (wedding_id, changes) values (p_wedding_id, log);
  delete from public.agent_layout_changes
  where wedding_id = p_wedding_id
    and id not in (
      select id from public.agent_layout_changes
      where wedding_id = p_wedding_id order by id desc limit 20
    );

  return jsonb_build_object(
    'changed', jsonb_array_length(log) - jsonb_array_length(added),
    'added', added,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- Takes back the latest agent_change_layout. Anything the couple has changed
-- since is left the way they made it. Repeat to go further back.
create function public.agent_undo_layout(p_wedding_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  change public.agent_layout_changes;
  item jsonb;
  before jsonb;
  target uuid;
  restored integer := 0;
  skipped integer := 0;
begin
  perform public.require_wedding_editor(p_wedding_id);
  perform 1 from public.weddings where id = p_wedding_id for update;

  select * into change from public.agent_layout_changes
  where wedding_id = p_wedding_id order by id desc limit 1;
  if change.id is null then
    return jsonb_build_object('undone', false, 'reason', 'nothing_to_undo');
  end if;

  -- Last change first, in case one call changed the same thing twice.
  for item in
    select value from jsonb_array_elements(change.changes) with ordinality
    order by ordinality desc
  loop
    target := (item ->> 'id')::uuid;
    before := nullif(item -> 'before', 'null'::jsonb);

    if public.layout_state(p_wedding_id, item ->> 'kind', target)
         is distinct from item -> 'after'
       -- The hall it stood in is gone.
       or (before ->> 'hall_id' is not null and not exists (
         select 1 from public.halls h
         where h.id = (before ->> 'hall_id')::uuid and h.wedding_id = p_wedding_id
       )) then
      skipped := skipped + 1;
      continue;
    end if;

    if before is null and item ->> 'kind' = 'hall' then
      -- What this change put in it has already gone back. Anything still there
      -- was added later, so the hall stays.
      delete from public.halls h
      where h.id = target and h.wedding_id = p_wedding_id
        and not exists (select 1 from public.tables t
          where t.hall_id = h.id and t.deleted_at is null)
        and not exists (select 1 from public.fixtures f
          where f.hall_id = h.id and f.deleted_at is null);
      if not found then
        skipped := skipped + 1;
        continue;
      end if;
    elsif before is null then
      update public.fixtures set deleted_at = now()
      where id = target and wedding_id = p_wedding_id;
    else
      -- Guests may have taken the extra seats in the meantime. Keep them.
      if item ->> 'kind' = 'table' then
        before := jsonb_set(before, '{capacity}', to_jsonb(greatest(
          (before ->> 'capacity')::integer,
          (select count(*)::integer from public.guests g
           where g.table_id = target and g.deleted_at is null)
        )));
      end if;
      perform public.write_layout_state(p_wedding_id, item ->> 'kind', target, before);
    end if;
    restored := restored + 1;
  end loop;

  delete from public.agent_layout_changes where id = change.id;

  return jsonb_build_object(
    'undone', true,
    'restored', restored,
    'changed_since_by_hand', skipped,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- Checks a seating plan and, unless p_dry_run, saves it.
--
-- p_assignments: [{ "guest_id", "table_id" | null }] - only the guests being
-- moved; everyone else stays put. The checks run on the resulting whole plan.
--
-- Returns { applied, stale, problems, warnings, ... }. Any problem means
-- nothing was saved.
create function public.agent_apply_seating(
  p_wedding_id uuid,
  p_assignments jsonb,
  p_version text,
  p_dry_run boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_version text;
  plan jsonb;
  problems jsonb := '[]'::jsonb;
  warnings jsonb := '[]'::jsonb;
  broken jsonb;
  moves jsonb;
  unseated integer;
begin
  perform public.require_wedding_editor(p_wedding_id);
  perform 1 from public.weddings where id = p_wedding_id for update;
  -- The app writes guests directly, without the lock above. Holding the rows
  -- keeps the version check below true until we commit.
  perform 1 from public.guests where wedding_id = p_wedding_id for update;

  if jsonb_typeof(p_assignments) is distinct from 'array'
     or jsonb_array_length(p_assignments) > 1000 then
    raise exception 'assignments must be a list of at most 1000' using errcode = '22023';
  end if;

  current_version := public.seating_version(p_wedding_id);
  if p_version is distinct from current_version then
    return jsonb_build_object(
      'applied', false,
      'stale', true,
      'problems', jsonb_build_array(jsonb_build_object('code', 'plan_changed'))
    );
  end if;

  -- Bad references first: the plan below cannot be built on top of them.
  select problems || coalesce(jsonb_agg(p), '[]'::jsonb) into problems
  from (
    select jsonb_build_object('code', 'unknown_guest', 'guest_id', a ->> 'guest_id') as p
    from jsonb_array_elements(p_assignments) a
    where not exists (
      select 1 from public.guests g
      where g.id = (a ->> 'guest_id')::uuid
        and g.wedding_id = p_wedding_id and g.deleted_at is null
    )
    union all
    select jsonb_build_object('code', 'unknown_table', 'table_id', a ->> 'table_id')
    from jsonb_array_elements(p_assignments) a
    where a ->> 'table_id' is not null
      and not exists (
        select 1 from public.tables t
        where t.id = (a ->> 'table_id')::uuid
          and t.wedding_id = p_wedding_id and t.deleted_at is null
      )
    union all
    select jsonb_build_object('code', 'guest_listed_twice', 'guest_id', a ->> 'guest_id')
    from jsonb_array_elements(p_assignments) a
    group by a ->> 'guest_id' having count(*) > 1
  ) refs;

  if problems <> '[]'::jsonb then
    return jsonb_build_object('applied', false, 'stale', false, 'problems', problems);
  end if;

  -- { guest id: table id | null } for the whole wedding, as it would end up.
  select coalesce(jsonb_object_agg(
    g.id,
    case when a.guest_id is null then g.table_id else a.table_id end
  ), '{}'::jsonb) into plan
  from public.guests g
  left join (
    select (x ->> 'guest_id')::uuid as guest_id, (x ->> 'table_id')::uuid as table_id
    from jsonb_array_elements(p_assignments) x
  ) a on a.guest_id = g.id
  where g.wedding_id = p_wedding_id and g.deleted_at is null;

  select problems || coalesce(jsonb_agg(jsonb_build_object(
    'code', 'table_over_capacity',
    'table_id', t.id, 'table', t.name, 'capacity', t.capacity, 'seated', s.seated
  )), '[]'::jsonb) into problems
  from (
    select value::uuid as table_id, count(*) as seated
    from jsonb_each_text(plan) where value is not null group by value
  ) s
  join public.tables t on t.id = s.table_id
  where s.seated > t.capacity;

  -- "together" is broken by one guest seated and the other not; two unseated
  -- guests break nothing yet.
  for broken in
    select jsonb_build_object(
      'code', case r.kind when 'apart' then 'must_sit_apart' else 'must_sit_together' end,
      'strength', r.strength,
      'rule_id', r.id,
      'guest_a', jsonb_build_object('id', ga.id, 'name', ga.name),
      'guest_b', jsonb_build_object('id', gb.id, 'name', gb.name)
    )
    from public.seating_rules r
    join public.guests ga on ga.id = r.guest_a and ga.deleted_at is null
    join public.guests gb on gb.id = r.guest_b and gb.deleted_at is null
    where r.wedding_id = p_wedding_id
      and case r.kind
        when 'apart' then plan ->> r.guest_a::text = plan ->> r.guest_b::text
        else plan ->> r.guest_a::text is distinct from plan ->> r.guest_b::text
      end
  loop
    if broken ->> 'strength' = 'must' then
      problems := problems || broken;
    else
      warnings := warnings || broken;
    end if;
  end loop;

  select count(*) into unseated from jsonb_each_text(plan) where value is null;

  select coalesce(jsonb_agg(jsonb_build_object(
    'guest_id', g.id, 'from_table', g.table_id, 'from_seat', g.seat_id,
    'to_table', plan ->> g.id::text
  )), '[]'::jsonb) into moves
  from public.guests g
  where g.wedding_id = p_wedding_id and g.deleted_at is null
    and g.table_id is distinct from (plan ->> g.id::text)::uuid;

  if problems = '[]'::jsonb and not coalesce(p_dry_run, true) and moves <> '[]'::jsonb then
    perform public.move_guests(p_wedding_id, moves);

    insert into public.agent_seating_changes (wedding_id, moves)
    values (p_wedding_id, moves);
    delete from public.agent_seating_changes
    where wedding_id = p_wedding_id
      and id not in (
        select id from public.agent_seating_changes
        where wedding_id = p_wedding_id order by id desc limit 20
      );
  end if;

  return jsonb_build_object(
    'applied', problems = '[]'::jsonb and not coalesce(p_dry_run, true),
    'stale', false,
    'problems', problems,
    'warnings', warnings,
    'moved', jsonb_array_length(moves),
    'unseated', unseated,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- Internal. Everyone leaves before anyone arrives: enforce_table_capacity
-- counts who is at the table right now, so two guests could never swap places
-- between full tables one at a time. seat_id goes with table_id, as everywhere.
create function public.move_guests(p_wedding_id uuid, p_moves jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.guests
  set table_id = null, seat_id = null
  where wedding_id = p_wedding_id
    and id in (select (m ->> 'guest_id')::uuid from jsonb_array_elements(p_moves) m);

  update public.guests g
  set table_id = (m ->> 'to_table')::uuid
  from jsonb_array_elements(p_moves) m
  where g.id = (m ->> 'guest_id')::uuid
    and g.wedding_id = p_wedding_id
    and m ->> 'to_table' is not null;
end;
$$;

-- Takes back the latest agent_apply_seating. Guests the couple has moved since
-- are left where the couple put them, and a guest whose old table is gone or
-- has filled up becomes unseated. Repeat to go further back.
create function public.agent_undo_seating(p_wedding_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  change public.agent_seating_changes;
  item jsonb;
  back_to uuid;
  restored integer := 0;
  unseated integer := 0;
  skipped integer := 0;
  reverting jsonb := '[]'::jsonb;
begin
  perform public.require_wedding_editor(p_wedding_id);
  perform 1 from public.weddings where id = p_wedding_id for update;
  perform 1 from public.guests where wedding_id = p_wedding_id for update;

  select * into change from public.agent_seating_changes
  where wedding_id = p_wedding_id order by id desc limit 1;
  if change.id is null then
    return jsonb_build_object('undone', false, 'reason', 'nothing_to_undo');
  end if;

  for item in select * from jsonb_array_elements(change.moves) loop
    if exists (
      select 1 from public.guests g
      where g.id = (item ->> 'guest_id')::uuid
        and g.wedding_id = p_wedding_id and g.deleted_at is null
        and g.table_id is not distinct from (item ->> 'to_table')::uuid
    ) then
      reverting := reverting || item;
    else
      skipped := skipped + 1;
    end if;
  end loop;

  update public.guests
  set table_id = null, seat_id = null
  where wedding_id = p_wedding_id
    and id in (select (m ->> 'guest_id')::uuid from jsonb_array_elements(reverting) m);

  for item in select * from jsonb_array_elements(reverting) loop
    back_to := (item ->> 'from_table')::uuid;
    if back_to is null then
      restored := restored + 1;
      continue;
    end if;

    update public.guests g
    set table_id = back_to,
        -- The pin comes back only if nobody took that chair meanwhile.
        seat_id = case when exists (
          select 1 from public.guests o
          where o.table_id = back_to and o.seat_id = item ->> 'from_seat'
            and o.deleted_at is null
        ) then null else item ->> 'from_seat' end
    where g.id = (item ->> 'guest_id')::uuid
      and exists (
        select 1 from public.tables t
        where t.id = back_to and t.wedding_id = p_wedding_id and t.deleted_at is null
          and t.capacity > (
            select count(*) from public.guests s
            where s.table_id = back_to and s.deleted_at is null
          )
      );
    if found then restored := restored + 1; else unseated := unseated + 1; end if;
  end loop;

  delete from public.agent_seating_changes where id = change.id;

  return jsonb_build_object(
    'undone', true,
    'restored', restored,
    'left_unseated', unseated,
    'moved_since_by_hand', skipped,
    'version', public.seating_version(p_wedding_id)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Grants
-- ---------------------------------------------------------------------------
-- Same treatment as 20260806000001: hosted Supabase grants EXECUTE to anon and
-- authenticated on anything new in `public`, so the revokes name them.
revoke all on function public.require_wedding_editor(uuid) from public, anon, authenticated;
revoke all on function public.seating_version(uuid) from public, anon, authenticated;
revoke all on function public.move_guests(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.layout_state(uuid, text, uuid) from public, anon, authenticated;
revoke all on function public.write_layout_state(uuid, text, uuid, jsonb) from public, anon, authenticated;

revoke all on function public.agent_list_weddings() from public, anon;
revoke all on function public.agent_get_plan(uuid) from public, anon;
revoke all on function public.agent_upsert_guests(uuid, jsonb) from public, anon;
revoke all on function public.agent_set_rules(uuid, jsonb, jsonb) from public, anon;
revoke all on function public.agent_add_tables(uuid, jsonb) from public, anon;
revoke all on function public.agent_change_layout(uuid, jsonb) from public, anon;
revoke all on function public.agent_undo_layout(uuid) from public, anon;
revoke all on function public.agent_apply_seating(uuid, jsonb, text, boolean) from public, anon;
revoke all on function public.agent_undo_seating(uuid) from public, anon;

grant execute on function public.agent_list_weddings() to authenticated;
grant execute on function public.agent_get_plan(uuid) to authenticated;
grant execute on function public.agent_upsert_guests(uuid, jsonb) to authenticated;
grant execute on function public.agent_set_rules(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.agent_add_tables(uuid, jsonb) to authenticated;
grant execute on function public.agent_change_layout(uuid, jsonb) to authenticated;
grant execute on function public.agent_undo_layout(uuid) to authenticated;
grant execute on function public.agent_apply_seating(uuid, jsonb, text, boolean) to authenticated;
grant execute on function public.agent_undo_seating(uuid) to authenticated;
