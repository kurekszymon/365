-- Write `tables.seats` in `replace_planner_layout`.
--
-- The app has always sent seat position overrides in the layout payload
-- (`tableRow`), but the insert into `public.tables` left the column out, so
-- custom seat positions from guest mode were lost when a plan moved into an
-- account.
--
-- The function is otherwise unchanged from 20260719000001. Same signature, and
-- `create or replace` keeps the grants 20260806000001 set.
create or replace function public.replace_planner_layout(
  p_wedding_id uuid,
  p_halls jsonb,
  p_tables jsonb,
  p_fixtures jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  caller_role := public.wedding_role(p_wedding_id);
  if caller_role is null or caller_role not in ('owner', 'editor') then
    raise exception 'not authorized to replace planner layout for wedding %', p_wedding_id
      using errcode = '42501';
  end if;

  -- 1. Wipe the existing layout. Tables/fixtures first for clarity; their
  --    hall_id FK is `on delete set null` so order is not load-bearing.
  delete from public.tables where wedding_id = p_wedding_id;
  delete from public.fixtures where wedding_id = p_wedding_id;
  delete from public.halls where wedding_id = p_wedding_id;

  -- 2. Insert halls. Ids are client-generated so tables/fixtures below can
  --    reference them.
  -- Normalize preset/geometry together, mirroring the app-side load path
  -- (loadWedding.ts): geometry is kept only for a non-rectangle preset, and a
  -- preset whose geometry drops out falls back to 'rectangle'. Without this a
  -- CAD-import payload with a preset/geometry mismatch would hard-fail the
  -- halls_geometry_required_for_polygon CHECK instead of self-healing.
  insert into public.halls (id, wedding_id, name, floor, preset, width, height, pos_x, pos_y, geometry)
  select
    (h->>'id')::uuid,
    p_wedding_id,
    coalesce(h->>'name', ''),
    (h->>'floor')::int,
    case when norm.geometry is not null then h->>'preset' else 'rectangle' end,
    (h->>'width')::numeric,
    (h->>'height')::numeric,
    coalesce((h->>'pos_x')::numeric, 0),
    coalesce((h->>'pos_y')::numeric, 0),
    norm.geometry
  from jsonb_array_elements(coalesce(p_halls, '[]'::jsonb)) as h,
  lateral (
    select case
      when h->>'preset' is distinct from 'rectangle'
        and h ? 'geometry'
        and (h->'geometry') is not null
        and (h->'geometry') <> 'null'::jsonb
        and jsonb_typeof(h->'geometry') = 'object'
      then h->'geometry'
      else null
    end as geometry
  ) norm;

  -- 3. Insert new tables.
  insert into public.tables (
    id, wedding_id, hall_id, name, shape, capacity, width, height,
    rotation, pos_x, pos_y, geometry, seats
  )
  select
    (t->>'id')::uuid,
    p_wedding_id,
    (t->>'hall_id')::uuid,
    coalesce(t->>'name', ''),
    t->>'shape',
    (t->>'capacity')::int,
    (t->>'width')::numeric,
    (t->>'height')::numeric,
    coalesce((t->>'rotation')::int, 0),
    (t->>'pos_x')::numeric,
    (t->>'pos_y')::numeric,
    case when t ? 'geometry' and (t->'geometry') is not null and (t->'geometry') <> 'null'::jsonb
         then t->'geometry'
         else null end,
    -- Seat overrides, falling back to the column default when none are sent.
    case when jsonb_typeof(t->'seats') = 'array' then t->'seats'
         else '[]'::jsonb end
  from jsonb_array_elements(coalesce(p_tables, '[]'::jsonb)) as t;

  -- 4. Insert new fixtures.
  insert into public.fixtures (
    id, wedding_id, hall_id, name, shape, width, height,
    rotation, pos_x, pos_y, geometry
  )
  select
    (f->>'id')::uuid,
    p_wedding_id,
    (f->>'hall_id')::uuid,
    coalesce(f->>'name', ''),
    f->>'shape',
    (f->>'width')::numeric,
    (f->>'height')::numeric,
    coalesce((f->>'rotation')::int, 0),
    (f->>'pos_x')::numeric,
    (f->>'pos_y')::numeric,
    case when f ? 'geometry' and (f->'geometry') is not null and (f->'geometry') <> 'null'::jsonb
         then f->'geometry'
         else null end
  from jsonb_array_elements(coalesce(p_fixtures, '[]'::jsonb)) as f;
end;
$$;
