# easywed, as it is today

What a CRM author needs to know about `../easywed` (v1.3.3). For the import graph of every file see [file-map.md](file-map.md), which is generated: `node scripts/map-easywed.mjs`.

easywed's own docs go deeper and stay authoritative: `docs/supabase.md` (schema and RLS), `docs/current-state.md` (the venue side), `docs/guest-vs-account.md`, `docs/copy-voice.md`.

## In one paragraph

Couples draw their hall, add guests and seat them. It works without an account (data in `localStorage`) or with one (data in Supabase). It is a static single-page app on Cloudflare Pages: **there is no server code**. All authorization lives in Postgres row-level security (RLS) and `security definer` RPCs. A venue layer already exists: venues have a subdomain, staff accounts, menus, invitations and a read-only view of a couple's plan.

## The CRM that already exists

`<slug>.easywed.app` is served by easywed today. This is the most important fact for the new project, because it wants the same hostnames.

| Route | What it does | Main files |
|---|---|---|
| `/venue` | Public branded front door | `routes/venue.tsx`, `components/tenant/TenantBranding.tsx` |
| `/venue/invite/$token` | Staff or couple accepts an invitation | `routes/venue_.invite.$token.tsx`, `components/tenant/invite/*` |
| `/crm` | List of weddings that granted access | `routes/crm/index.tsx`, `components/crm/CrmWeddingList.tsx` |
| `/crm/menus` | Packages, courses, dishes | `routes/crm/menus.tsx`, `components/crm/useTenantMenus.ts` |
| `/crm/roster` | Staff, couples, invitations | `routes/crm/roster.tsx`, `components/crm/useTenantRoster.ts` |
| `/crm/wedding/$id` | Pseudonymised seat map, diets, ordered menu, print | `routes/crm/wedding.$id.tsx`, `lib/sync/loadWeddingForVenue.ts` |

On the couple's side, the planner has a Menu tab (`components/planner/Menu/*`, `stores/menu.store.ts`) and a venue consent dialog (`components/dialogs/weddings/Venue*.tsx`).

Not there: date availability, enquiries, quotes, extras, rooms, totals, child prices, contracts, payments, email, a settings screen, file storage, realtime.

## Layers

```
routes/            URL, guard, load, compose
  components/      crm/  tenant/  planner/  dialogs/  weddings/  auth/  landing/ ...
    stores/        Zustand. global = current wedding, planner = halls/tables/guests,
                   menu = catalogue + order, tenant = which venue this host is
      lib/sync/    the only place that talks to Supabase (with the exceptions below)
        lib/supabase.ts   one browser client, typed by supabase.types.ts
          Postgres        RLS + RPCs: the real security boundary
  lib/*.ts         pure domain code: menu, money, ageGroup, dietary, geometry, seats
```

Exceptions that query Supabase outside `lib/sync`: `useTenantMenus.ts`, `useTenantRoster.ts`, `CrmWeddingList.tsx`, `useWeddingMembers.ts`, `LocalWeddingMigrationPrompt.tsx`, `routes/home.tsx`, `routes/invite.$token.tsx`.

Hubs, where a change reaches far: `stores/planner.store.ts` (83 importers), `stores/global.store.ts` (45), `lib/supabase.ts` (36).

Import cycles:

- `planner.store` / `global.store` / `reminders.store` and `lib/sync/mutations/*`, 19 files including `lib/geometry.ts`, `lib/ageGroup.ts` and `lib/dietary.ts`. **None of these can be copied into the CRM on its own.**
- `lib/ai/*` and `aiChat.store.ts`.
- `components/landing/*`, through the `Lang` type in `LocaleLanding.tsx`.

Close to reusable: `lib/money.ts`, `lib/menu.ts` (imports `tagTone`), `lib/tagTone.ts`, `lib/tenant/host.ts` (imports `site.ts`), `components/ui/*`.

## How the main flows run

**Startup.** `__root.tsx` mounts `AuthGate` (session, profile, terms status) and `TenantGate` (hostname → slug → `tenant_public()` → role). Guards in `lib/auth/guards.ts` run in `beforeLoad` and re-run through `router.invalidate()` when those resolve.

**Open a wedding.** `routes/wedding.$id.tsx` → `loadWedding()` runs nine parallel queries → fills `global`, `planner`, `menu`, `reminders`. Role `venue` is redirected to `/crm/wedding/$id`.

**Edit.** Component → store action (optimistic) → `lib/sync/mutations/*` → `run()`. `run()` is a no-op for a local wedding and blocked for read-only roles. A failed write shows a toast; most planner edits are not rolled back.

**Order a menu.** `menu.store.choosePackage()` updates `weddings.menu_package_id`; a trigger wipes earlier dish choices. `toggleOption()` writes `wedding_menu_selections`. `choose_count` is shown but not enforced, and nothing locks an order.

**Venue link and consent.** Staff create an invitation → the couple accepts and picks a wedding (`accept_customer_invitation`) → `weddings.tenant_id` set, `venue_access = pending` → the couple reads the disclosure and grants → `venue_access = granted` → `wedding_role()` returns `venue` for staff.

## Data

| Area | Tables |
|---|---|
| Account | `profiles` (display name, accepted terms version) |
| Wedding | `weddings`, `wedding_members` (owner, editor, viewer), `wedding_invitations`, `reminders` |
| Plan | `halls`, `tables`, `fixtures`, `guests` |
| Venue | `tenants`, `tenant_members` (owner, staff, customer), `tenant_invitations`, `layout_presets` |
| Menu | `menu_packages` → `menu_courses` → `menu_options`; couple's order in `wedding_menu_selections` |
| View | `wedding_seatmap`: seats, diets, age groups and dishes with no names |

`halls` here is a drawing inside one couple's wedding. It is not a bookable room; easywed has no concept of one.

## Rules the CRM must not break

1. **The venue never receives guest names or notes.** The published privacy policy promises the data does not leave the database. `guests` policies name owner/editor/viewer explicitly, and `wedding_seatmap` must keep `security_barrier` and its `WHERE`.
2. **Consent is the couple's.** `tenant_id` and `venue_access` change only through RPCs. A venue cannot open a wedding by itself.
3. **The venue does not write to the couple's plan.** easywed's docs suggest "venue proposes, couple confirms" as the shape for any future write.
4. **One account belongs to at most one venue** (unique index on `tenant_members`). Staff of a venue cannot also be a couple elsewhere on the same account.
5. **Menu rows in use cannot be deleted**, only archived (`on delete restrict`). They can still be *edited*, so a signed contract must hold a copy, never a reference.
6. **Money is an integer in minor units**, with one currency per venue.
7. **Pushed migrations are never edited.** Add a new one.
8. **Do not revoke `anon` EXECUTE on RLS helper functions.** It has crashed Postgres here before.
9. **`.insert().select()` can fail RLS** when read access comes from a row that an after-trigger creates.
10. **Polish copy is written in Polish**, not translated (`docs/copy-voice.md`).

## Weak spots that matter more once money is involved

- **Suspension is cosmetic.** `is_tenant_staff` and `wedding_role` ignore `tenants.status`, so a suspended venue keeps API access.
- **Deleting an owner's account orphans the venue.** `delete_own_account` predates tenants.
- **Deleting an account deletes the owned weddings.** A signed contract must outlive both.
- **Relinking to another venue clears the order.** After signing, that must not be possible silently.
- **The terms say nothing is sold here.** `terms.fees.c1` states that easywed runs no sales or online payments. The CRM needs its own terms and privacy policy.
- **Venues are set up by hand**: `scripts/provision-venue.sql`, plus a Cloudflare Pages custom domain per slug.

## How this was read

- **Read as code:** the database migrations, the stores and sync layer for weddings, menus, tenants and profiles, the auth guards, the whole existing CRM, most of the invitation flow, the couple's menu and venue dialogs, import/export, AI tools and the print view.
- **Mapped by script, plus each file's opening comment:** canvas and planner form components, guest dialogs, landing pages, legal page rendering, UI primitives, most small stores.
- **Not run:** the app, its tests and its database. Statements about behaviour come from the code.
