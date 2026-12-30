# easywed, for a CRM author

Two different things, and it matters which one you are reading about:

- **[easywed today](#easywed-today):** `../easywed`, version 1.3.4. A seating planner for couples, live at easywed.app. No CRM code.
- **[The old CRM](#the-old-crm-in-the-archive):** a venue side that was built inside easywed and **never released**. It was taken out on 30 December 2026 ([why and how](../easywed-split.md)) and can be read in the git tag `archive/easywed-with-crm`.

# easywed today

For the import graph of every file see [file-map.md](file-map.md), which is generated: `node scripts/map-easywed.mjs`.

easywed's own docs go deeper and stay authoritative: `docs/supabase.md` (schema and RLS), `docs/guest-vs-account.md`, `docs/copy-voice.md`.

## In one paragraph

Couples draw their hall, add guests and seat them. It works without an account (data in `localStorage`) or with one (data in Supabase). It is a static single-page app on Cloudflare Pages: **there is no server code**. All authorization lives in Postgres row-level security (RLS) and `security definer` RPCs. Venues appear only as a marketing page (`/pl/venues`, `/en/venues`). There are no venue accounts, menus or subdomains.

## Layers

```
routes/            URL, guard, load, compose
  components/      planner/  dialogs/  weddings/  auth/  landing/ ...
    stores/        Zustand. global = current wedding, planner = halls/tables/guests
      lib/sync/    most of what talks to Supabase (see the exceptions below)
        lib/supabase.ts   one browser client, typed by supabase.types.ts
          Postgres        RLS + RPCs: the real security boundary
  lib/*.ts         domain code: ageGroup, dietary, geometry, seats
```

Exceptions that query tables or RPCs outside `lib/sync`: `useWeddingMembers.ts`, `LocalWeddingMigrationPrompt.tsx`, `routes/home.tsx`, `routes/invite.$token.tsx`.

Hubs, where a change reaches far: `stores/planner.store.ts` (74 importers), `stores/global.store.ts` (32), `lib/supabase.ts` (26).

Import cycles:

- `planner.store` / `global.store` / `reminders.store` and `lib/sync/mutations/*`, 18 files including `lib/geometry.ts`, `lib/ageGroup.ts` and `lib/dietary.ts`. **None of these can be copied into the CRM on its own.**
- `lib/ai/*` and `aiChat.store.ts`.
- `components/landing/*`, through the `Lang` type in `LocaleLanding.tsx`.

Close to reusable: `lib/tagTone.ts`, `components/ui/*`.

## How the main flows run

**Startup.** `__root.tsx` mounts `AuthGate` (session, profile, terms status). Guards in `lib/auth/guards.ts` run in `beforeLoad` and re-run through `router.invalidate()` when those resolve.

**Open a wedding.** `routes/wedding.$id.tsx` → `loadWedding()` runs its queries in parallel → fills `global`, `planner`, `reminders`.

**Edit.** Component → store action (optimistic) → `lib/sync/mutations/*` → `run()`. `run()` is a no-op for a local wedding and blocked for read-only roles. A failed write shows a toast; most planner edits are not rolled back.

## Data

| Area | Tables |
|---|---|
| Account | `profiles` (display name, accepted terms version) |
| Wedding | `weddings`, `wedding_members` (owner, editor, viewer), `wedding_invitations`, `reminders` |
| Plan | `halls`, `tables`, `fixtures`, `guests` |

`halls` here is a drawing inside one couple's wedding. It is not a bookable room; easywed has no concept of one.

## Worth knowing before connecting the two (M11)

1. **Guest names and notes never leave easywed.** The CRM receives numbers only ([Guests without names](../PLAN.md#guests-without-names)).
2. **Diets and age groups are free text,** so they have to be matched to the venue's own list before sending.
3. **There is no dish per guest.** That was part of the old CRM. easywed can send tables, seats, diets and age groups.
4. **Deleting an account deletes the weddings it owns.** A signed contract must outlive both.
5. **The terms say nothing is sold here.** `terms.fees.c1` states that easywed takes no payments. The CRM needs its own terms and privacy policy.

Lessons that hold for the CRM's own database too:

- **Pushed migrations are never edited.** Add a new one.
- **Do not revoke `anon` EXECUTE on RLS helper functions.** It has crashed Postgres here before.
- **`.insert().select()` can fail RLS** when read access comes from a row that an after-trigger creates.
- **Polish copy is written in Polish**, not translated (`docs/copy-voice.md`).

# The old CRM, in the archive

Everything below describes `archive/easywed-with-crm`. None of it is in `../easywed`, none of it was ever live, and the production database never had its tables. **Read it for ideas; do not merge it back.** Git considers its old branches merged already.

```bash
# from anywhere in the repo
git show archive/easywed-with-crm:typescript/easywed/docs/current-state.md
git ls-tree -r --name-only --full-tree archive/easywed-with-crm typescript/easywed/src/components/crm
```

Its own docs: `docs/current-state.md` (the venue side as built, and what was missing) and `docs/supabase.md` (the venue role).

## What it did

A venue had a subdomain, staff accounts, menus, invitations and a read-only view of a couple's plan.

| Route | What it does | Main files |
|---|---|---|
| `/venue` | Public branded front door | `routes/venue.tsx`, `components/tenant/TenantBranding.tsx` |
| `/venue/invite/$token` | Staff or couple accepts an invitation | `routes/venue_.invite.$token.tsx`, `components/tenant/invite/*` |
| `/crm` | List of weddings that granted access | `routes/crm/index.tsx`, `components/crm/CrmWeddingList.tsx` |
| `/crm/menus` | Packages, courses, dishes | `routes/crm/menus.tsx`, `components/crm/useTenantMenus.ts` |
| `/crm/roster` | Staff, couples, invitations | `routes/crm/roster.tsx`, `components/crm/useTenantRoster.ts` |
| `/crm/wedding/$id` | Pseudonymised seat map, diets, ordered menu, print | `routes/crm/wedding.$id.tsx`, `lib/sync/loadWeddingForVenue.ts` |

On the couple's side, the planner had a Menu tab (`components/planner/Menu/*`, `stores/menu.store.ts`) and a venue consent dialog (`components/dialogs/weddings/Venue*.tsx`).

It never had: date availability, enquiries, quotes, extras, rooms, totals, child prices, contracts, payments, email, a settings screen, file storage, realtime.

## Its data

| Area | Tables |
|---|---|
| Venue | `tenants`, `tenant_members` (owner, staff, customer), `tenant_invitations`, `layout_presets` |
| Menu | `menu_packages` → `menu_courses` → `menu_options`; couple's order in `wedding_menu_selections` |
| View | `wedding_seatmap`: seats, diets, age groups and dishes with no names |

## Worth reading before M10

- **Consent was the couple's.** Staff create an invitation → the couple accepts and picks a wedding (`accept_customer_invitation`) → `weddings.tenant_id` set, `venue_access = pending` → the couple reads the disclosure and grants → `venue_access = granted` → `wedding_role()` returns `venue` for staff. A venue could not open a wedding by itself.
- **The seat map had no names.** `wedding_seatmap` relied on `security_barrier` and its `WHERE`.
- **The venue did not write to the couple's plan.** The docs suggested "venue proposes, couple confirms" for any future write.

Close to reusable: `lib/money.ts`, `lib/menu.ts` (imports `tagTone`), `lib/tenant/host.ts` (imports `site.ts`). Money was an integer in minor units, with one currency per venue.

## Mistakes not to repeat

- **Suspension was cosmetic.** `is_tenant_staff` and `wedding_role` ignored `tenants.status`, so a suspended venue kept API access.
- **Deleting an owner's account orphaned the venue.**
- **Relinking to another venue cleared the order.** After signing, that must not be possible silently.
- **Menu rows in use could not be deleted, but could still be edited.** A signed contract must hold a copy, never a reference.
- **`choose_count` was shown but not enforced,** and nothing locked an order.
- **One account belonged to at most one venue,** so staff could not also be a couple elsewhere on the same account.
- **Venues were set up by hand,** with a script and a Cloudflare Pages domain per venue.

# How this was read

- **Read as code (25 December 2026, before the split):** the database migrations, the stores and sync layer for weddings, menus, tenants and profiles, the auth guards, the whole old CRM, most of the invitation flow, the couple's menu and venue dialogs, import/export, AI tools and the print view.
- **Checked again after the split (30 December 2026):** routes, tables, importer counts, import cycles and the files that call Supabase.
- **Mapped by script, plus each file's opening comment:** canvas and planner form components, guest dialogs, landing pages, legal page rendering, UI primitives, most small stores.
