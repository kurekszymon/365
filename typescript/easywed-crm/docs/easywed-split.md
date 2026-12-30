# Splitting easywed and the CRM

Status: **phases 0 to 3 are done, 1.3.4 is live since 30 December.** Phase 4 (1.4.0) is postponed, decided by Szymon on 30 December; it stays on `easywed/1.4.0-bump-version`. Phase 5 is in progress. Written 29 December 2026 against `main` at `d488ce8c`, updated 30 December with the production migration list.

Goal: `typescript/easywed` goes back to the released `easywed/v1.3.3` without any CRM code. The CRM is developed only in `typescript/easywed-crm`. They are connected later, on purpose, through an API (M11).

This file lives here because the restore removes everything in `easywed/docs` that is newer than the tag.

## Summary

**The split is cheap, because the CRM never left `main`.** Releases 1.1 to 1.3.3 were built on a line without CRM code and merged back into `main`, so the tag is already the clean version we want.

| Question | Answer | Checked by |
|---|---|---|
| Is the tag free of CRM code? | Yes | search for tenant, venue access and menu packages |
| Is the CRM live? | No. `/venue` and `/crm` return 404 | request to easywed.app |
| Does the production database have CRM tables? | No. 7 tables and views and 2 columns checked, all missing | read-only requests with the app's public key |
| Can `main` be deployed today? | **No.** `launchReviewed: false` blocks it, and its code asks for columns production does not have | `legal/config.ts`, `loadWedding.ts` |
| Which migrations are on production? | Up to `20260806000002`, **plus `20260816000001`**, a general fix that is not in the tag. No CRM ones | `supabase migration list`, 30 December |
| Does the tag still build? | Yes. Types, lint, 370 tests, build | run on an export of the tag |
| Do other projects get touched? | No. All 90 commits change only `typescript/easywed` | git |
| Is 1.4.0 affected? | It gets easier: it has no CRM code. 3 small conflicts with the tag, 8 with today's `main` | trial merges |

Size of the restore: 226 files, 23,831 lines out, 1,771 back in. 90 commits: **68 CRM, 7 to keep, 6 to keep in part, 8 docs and comments, 1 already in the tag.**

**Effort: about an hour of agent work,** plus your reviews, the database step and the deploy. The commands below were run as written in a fresh clone: restore, fixes with Vite 8, then 1.4.0. Types, lint, tests and build passed after each. Not rehearsed: anything that needs a database, the new K7 migration, and the documentation work.

## Decisions

| Topic | Decision |
|---|---|
| Versions | **1.3.4 with the kept fixes, then 1.4.0.** Confirmed by Szymon, 30 December |
| Terms | **They did not change.** The live terms (effective 15 August) stay, which is what the restore brings back. The amended ones on `main` are dropped with the CRM |
| Way back | One commit that restores the folder. `git revert` would mean 90 commits plus merges; resetting `main` would destroy the CRM app, video, astro and momchat work |
| Diet field | The live terms forbid entering health-related data, while the app has a diet field. Not part of this work; for the lawyer (EAS-3) |

## What we keep

Bugs and improvements that have nothing to do with venues and exist only on `main`.

| ID | What | Source | Why | How |
|---|---|---|---|---|
| K1 | Database hardening. **a)** guests and tables cannot cross weddings: **already on production.** **b)** invitation fields cannot be forged: not on production | `95825482`, `bbb4854a` | Security. Low severity: needs a hand-made request from someone who can already edit | a) `20260816000001`, unchanged, in phase 1. b) `20260828000001` and `weddingInvitations.test.ts` in phase 2 |
| K2 | Pages answer directly at `/pl`, not through a redirect | `9e71c918` | **Live bug.** `/pl` returns 308 today, while the sitemap lists `/pl` | Applies, except DEVLOG |
| K3 | Stricter check of `?next=` after login | `a217016f` | Hardening against redirects to other sites | `guards.ts` applies. In the test take only the `sanitizeNextPath` block |
| K4 | Wedding list no longer loads forever when offline; copy timers are cleaned up | `688d62a1` | **Live bug** | Leave out `useTenantRoster.ts` |
| K5 | Invitation errors in the user's language | `613b6c48` | **Live bug:** Polish users see raw English errors | Take `invite.$token.tsx` and the key `invite.failed` |
| K6 | Missing name for custom-shaped tables in the assistant | `173304d6` and the Polish key from `main` | **Live bug,** in both languages | Add `assistant.tool.label.table_custom` |
| K7 | Seat positions survive moving a guest plan into an account | `377aaad2` | **Live bug:** the app sends `seats`, the database function drops them | **New migration.** The original edits a CRM migration. Copy the function from `20260719000001` and add `seats` |
| K8 | Branded password reset email | `063f8954` | Polish | Applies, except DEVLOG |
| K9 | Vite 8 | `299de70a` | Avoids a step back in tooling | Change two versions and reinstall; do not cherry-pick the lockfile |
| K10 | Proper PostHog type | `b01aefce` | Small | Applies cleanly |
| K11 | One function for initials | `00ad7108` | Small | Applies cleanly |
| K12 | The rewritten README | `main` | The tag has the older one | Copy, then remove venues, menu, CRM and `current-state.md` |

Left out on purpose: comment rewording across about 80 files, the `localeDocPath` helper, the unused `viewport` state. They change nothing for users and would add conflicts with 1.4.0.

## Traps

1. **Archive first.** `money.ts`, `menu.ts` and `tenant/host.ts`, which the CRM plan wants to copy, exist only in the code being removed.
2. **Old CRM branches cannot be merged again.** Git considers them merged already. To get code back, read it from the archive tag.
3. **DEVLOG conflicts on almost every pick.** Always keep the restored version and write new entries by hand.
4. **`20260816000001` must stay, byte for byte.** It is on production. Without the file, `supabase db push` stops because remote has a migration that is missing locally. Its comments mention venues; leave them.
5. **Never pick CRM migrations.** `20260817*`, `20260820*`, `20260822*` and `20261007000001` stay in the archive.
6. **A local database that ran the CRM migrations no longer matches the code.** `supabase db reset` fixes it but **deletes local data**, so ask first.
7. **9 database tests are skipped when local Supabase is off.** A green run without it says nothing about K1 or K7.
8. **1.4.0 has an older date (15 October) than 1.3.3.** The changelog test fails until it is updated.
9. **In zsh write `${T}:path`, not `$T:path`.** The second one breaks silently.

## Plan

### Before handing over

- [x] **Commit this file.** Until then an agent in a new worktree cannot see it.
- [x] Create the archive tag (phase 0). Commands below read from it.
- [x] Start Docker before agent C. It was not running on 30 December.

To start an agent: *"Read `typescript/easywed-crm/docs/easywed-split.md` and do phase 2, agent B. Follow the rules in it."*

Rules for whoever executes this, including subagents:

- **Do not commit, push, tag, deploy or run `supabase db push`.** Prepare the change, show the checks, propose a commit message. Szymon does those steps. For the merges in 2D and 4, use `git merge --no-commit --no-ff`, one branch at a time, and stop for the commit after each.
- Each subagent gets its own worktree, on its own branch, and edits only the files listed for it.
- **A new worktree has no env files, and tests and build fail without them.** Copy both from the main checkout, never print or commit them:
  ```bash
  cp /Users/szymonkurek/repos/365/typescript/easywed/.env.{local,production} typescript/easywed/
  cd typescript/easywed && pnpm install --frozen-lockfile
  ```
- Commands below run from the root of the repo unless they say otherwise.
- After phase 1, `main` no longer has the CRM-era files. Read them from `archive/easywed-with-crm` or from the commit.
- Agents A, B and C do not edit DEVLOG, release notes or the version. D does.
- Checks for easywed, run in parallel: `pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm build`. Report real exit codes and the number of skipped tests.
- If something differs from this file, stop and report it.

```
Phase 0  archive + confirm database
   |
Phase 1  restore easywed ---------------+
   |                                    |
Phase 2  A web | B app | C database     Phase 3  CRM docs
   |        (parallel)                  (parallel with 2)
Phase 2D join, 1.3.4
   |
Phase 4  1.4.0
   |
Phase 5  clean up
```

### Phase 0: archive and confirm

Szymon, a few minutes. The migration list is already checked.

Tag the last state with the CRM. The name must not start with `easywed/v`, because the release check reads those tags.

```bash
git tag -a archive/easywed-with-crm d488ce8c -m "easywed with the built-in CRM, before the split"
git push origin archive/easywed-with-crm
```

### Phase 1: restore

One agent, about 5 minutes. Branch `easywed/restore-1.3.3` from `main`.

```bash
cd "$(git rev-parse --show-toplevel)"
git rm -rq typescript/easywed
git checkout easywed/v1.3.3 -- typescript/easywed
git checkout archive/easywed-with-crm -- \
  typescript/easywed/supabase/migrations/20260816000001_wedding_scope_hardening.sql
```

The last command keeps the one migration that production already has.

Removing first matters: a plain checkout would leave the 103 files that were added later. Ignored files such as `.env.local` stay.

Done when:

- [x] `git diff --cached --name-status easywed/v1.3.3 -- typescript/easywed` lists only that migration, as `A`
- [x] `git diff --cached --name-only -- . ':!typescript/easywed'` is empty
- [x] All four checks pass after `pnpm install --frozen-lockfile`; 370 tests

Commit: `easywed: restore to v1.3.3, crm continues in easywed-crm`

Undo: revert this one commit.

### Phase 2: keep the fixes (1.3.4)

Starts after phase 1 is merged. A, B and C share no files and can run at the same time, about 15 to 20 minutes together.

| Agent | Takes | Edits only | Extra proof |
|---|---|---|---|
| **A: web** | K2, K9, K10 | `vite.config.ts`, `package.json` (dependencies), `pnpm-lock.yaml`, `routes/__root.tsx` | build output has `pl.html`, not `pl/index.html` |
| **B: app** | K3, K4, K5, K6, K11 | `lib/auth/guards*`, `routes/home.tsx`, `routes/invite.$token.tsx`, `useWeddingMembers.ts`, `lib/memberIdentity*`, the six files using `getInitials`, `locales/{en,pl}.json` | no import of `tenant.store` or `venueLanding` |
| **C: database** | K1b, K7, K8 | `supabase/migrations/`, `supabase/config.toml`, `templates/`, `weddingInvitations.test.ts`, a new test for K7, `docs/supabase.md` | database tests **run, not skipped**; a custom seat survives the move into an account |

Branches from the `main` that has phase 1: `easywed/1.3.4-web`, `easywed/1.3.4-app`, `easywed/1.3.4-database`.

**Agent A**

```bash
E=typescript/easywed
git show 9e71c918 -- $E/vite.config.ts | git apply --3way
git show b01aefce | git apply --3way
```

Then in `package.json` set `vite` to `^8.3.0` and `@vitejs/plugin-react` to `^6.1.1`, and run `pnpm install --no-frozen-lockfile`.

**Agent B**

```bash
E=typescript/easywed
git cherry-pick -n 00ad7108
git show a217016f -- $E/src/lib/auth/guards.ts | git apply --3way
git show 688d62a1 -- $E/src/routes/home.tsx \
  $E/src/components/dialogs/weddings/useWeddingMembers.ts | git apply --3way
git show 613b6c48 -- "$E/src/routes/invite.\$token.tsx" | git apply --3way
```

Then by hand:

- `guards.test.ts`: append the `describe("sanitizeNextPath", ...)` block from `a217016f` and import `sanitizeNextPath`. Nothing about tenants.
- Both locale files, two keys each:

| Key | pl | en |
|---|---|---|
| `invite.failed` | Nie udało się dołączyć do wesela. Sprawdź połączenie i odśwież stronę. | Could not join the wedding. Check your connection and reload the page. |
| `assistant.tool.label.table_custom` | stół o własnym kształcie | the custom-shaped table |

**Agent C**

```bash
E=typescript/easywed
git show 063f8954 -- $E/supabase/config.toml $E/templates | git apply --3way
git checkout archive/easywed-with-crm -- \
  $E/supabase/migrations/20260828000001_wedding_invitation_insert_hardening.sql \
  $E/src/lib/sync/weddingInvitations.test.ts
```

`20260828000001` is not on production, so its comments may be cleaned of tenant mentions. The SQL stays the same.

K7, new file `supabase/migrations/20261230000001_layout_table_seats.sql`: `create or replace` of `replace_planner_layout`, copied whole from `20260719000001_hall_geometry.sql`, with two changes in the insert into `public.tables`: `seats` at the end of the column list, and its value at the end of the select, as `377aaad2` writes it. No grants needed; `create or replace` keeps them. Do not copy the "unseat guests" step: only venue presets needed it.

K7 test, new file `src/lib/sync/replaceLayout.test.ts`: take the connection and skip setup from `weddingInvitations.test.ts` and the case "keeps the seat overrides a layout is sent with" from `377aaad2`. Its `rekeyLayout(PAYLOAD)` helper belongs to the removed presets, so write a hall and two tables inline. It creates its own wedding and deletes it.

The tests need `supabase start` and a database with the restored seed. **Ask before `supabase db reset`: it deletes local data.** Only agent C uses the local database.

**D: join them** (one agent, after Szymon has committed A, B and C): merge the three branches into `easywed/1.3.4` (rehearsed, no conflicts), then K12, DEVLOG entry, version 1.3.4, release notes in both languages with Polish written natively, all checks, and a search for `tenant`, `venue_access` and `menu_package` in `src` and `supabase`, where the only allowed hits are comments: the unrelated ones already in the tag's `config.toml`, and those in `20260816000001`.

The release check requires the release date to be the day of the deploy (UTC) and wants a DEVLOG heading for it. Set both last.

Rehearsed without K7 and K12: 390 tests pass, 9 skipped, types, lint and build pass.

Szymon then: `supabase db push --dry-run`, which should list exactly `20260828000001` and `20261230000001`. Then `supabase db push` **before** the deploy, `pnpm deploy:pages`, tag `easywed/v1.3.4`. Set the reset email in the hosted Supabase project too, since `config.toml` covers local development. Afterwards `/pl` should return 200.

### Phase 3: the CRM side

One agent, about 10 minutes, any time after phases 0 and 1. Edits only `typescript/easywed-crm/docs`, `typescript/easywed-crm/scripts` and the root `README.md`.

- [x] `docs/easywed/README.md`: it says v1.3.3 but describes `main` with the CRM. Split it into "easywed today" and "the old CRM, in `archive/easywed-with-crm`"
- [x] `docs/easywed/file-map.md`: regenerate with `node scripts/map-easywed.mjs`
- [x] `docs/PLAN.md`, "Reused from easywed": point to the archive, for example `git show archive/easywed-with-crm:typescript/easywed/src/lib/money.ts`
- [x] `docs/PLAN.md`, "Living next to easywed": the overlap is gone, and so is the rule that easywed is not edited before M11
- [x] `docs/tasks/M11-easywed.md`: M11-05 (retire the old menu editor) is done by the restore; M11-01 no longer has to decide about `/crm`
- [x] `docs/LOG.md`: the decision and the reason
- [x] Root `README.md`: easywed no longer has "a small crm"

### Phase 4: 1.4.0 (postponed)

One agent, 10 to 15 minutes, after 1.3.4. Source: `easywed/1.4.0-bump-version` (13 commits; the other 1.4.0 branches are steps towards it, except one old version bump on `origin/easywed/1.4.0-polish-ui`).

Merge it into a new branch from `main`:

| Conflict | Resolution |
|---|---|
| `package.json` | 1.4.0 |
| `changelog/releases.ts` | keep all entries, 1.4 on top with the real release date |
| `Canvas/HallView.tsx` | keep the 1.3.3 version; both sides fixed the same drag handle |

Rehearsed on top of the kept fixes, with Vite 8: 404 tests pass, 9 skipped, everything else green. That proves it builds, not that it feels right. Test the canvas, panning, undo and drawers on a real phone before release.

### Phase 5: clean up

Szymon approves each item.

- [ ] Delete merged CRM branches in easywed: `crm-*`, `venue-*`, `tenant-*`, `invites-*`, `menu-*`, `link-weddings-to-venues`, `couple-venue-consent`, `guest-menu-choice`. List them with their last commits first
- [ ] Check whether hosted Supabase allows logins to return to `https://*.easywed.app/**`. The old docs say it should. Remove it: those addresses will belong to the CRM, a different product with its own login
- [x] Remove any test venue addresses from Cloudflare Pages, so they are free for EAS-7. Checked on 30 December: there are none, only `easywed.app` and `www`

## How they connect later

Unchanged from [the plan](PLAN.md#how-easywed-plugs-in-later): easywed opens the CRM's walkthrough in a window and sends guest numbers, never names. No shared database, no shared code. Each has its own versions, design and releases.

The old approach, a venue looking into the couple's plan through database rules, stays in the archive. Its careful parts are worth reading before M10: couple's consent, the seat map without names, and invitations (`docs/current-state.md` and `docs/supabase.md` in the archive tag).

## All commits

Non-merge commits that touch `typescript/easywed` between `easywed/v1.3.3` and `main`. All dates are 2026. "Archive" means nothing is carried over, but it can be read in the archive tag.

| Commit | Date | Subject | Files | Lines | Verdict |
|---|---|---|---|---|---|
| `95825482` | 08-16 | easywed: enforce wedding scope on guests.table_id and wedding_id | 2 | +176 −0 | **Keep** K1 |
| `9e71c918` | 08-17 | easywed: prerender flat HTML so canonical URLs answer 200 | 2 | +19 −0 | **Keep** K2 |
| `202923c5` | 08-16 | easywed: amend the legal documents for the venue disclosure | 7 | +96 −20 | Drop (CRM) |
| `0ea896f4` | 08-16 | easywed: add tenant host resolution and one apex constant | 6 | +398 −6 | Drop (CRM) |
| `c84c1ee1` | 08-16 | easywed: add tenants, tenant_members and the branding lookup | 3 | +491 −0 | Drop (CRM) |
| `7c1cc436` | 08-16 | easywed: resolve the tenant on a venue host | 7 | +473 −3 | Drop (CRM) |
| `40e3c081` | 08-16 | easywed: add the venue entry page and the CRM shell | 13 | +641 −2 | Drop (CRM) |
| `f5bba3e6` | 08-16 | easywed: allow venue subdomains as auth redirect targets locally | 1 | +10 −1 | Drop (CRM) |
| `2f11ed2b` | 08-17 | easywed: link weddings to venues and derive the venue role | 6 | +1070 −5 | Drop (CRM) |
| `74a2064b` | 08-17 | easywed: load a wedding as a venue and show it in the CRM | 16 | +1051 −73 | Drop (CRM) |
| `e756b5fd` | 08-17 | easywed: ask the couple before a venue sees anything | 16 | +539 −14 | Drop (CRM) |
| `f5ff8c42` | 08-17 | easywed: anchor the logo_url CSS-injection guard | 3 | +160 −3 | Drop (CRM) |
| `f81d3bb0` | 08-18 | easywed: fix typecheck | 2 | +14 −4 | Drop (CRM) |
| `749cb094` | 08-18 | easywed: render the venue host without waiting on auth | 2 | +31 −1 | Drop (CRM) |
| `d6ae054d` | 08-18 | easywed: end the venue peek when access ends | 3 | +75 −9 | Drop (CRM) |
| `17bc1640` | 08-18 | easywed: drop the venue referral param nothing reads | 2 | +19 −9 | Drop (CRM) |
| `4448cc60` | 08-18 | easywed: distinguish venue link refusals by SQLSTATE | 4 | +58 −16 | Drop (CRM) |
| `bff4729b` | 08-18 | easywed: close the unconsented path into tenant_members | 3 | +71 −12 | Drop (CRM) |
| `063f8954` | 08-19 | easywed: add password reset email template | 3 | +198 −0 | **Keep** K8 |
| `69acce42` | 08-20 | easywed: let couples join an invitation-only venue by token | 25 | +1980 −7 | Drop (CRM) |
| `1f157ad8` | 08-21 | easywed: scope the post-claim role read to the claimer | 2 | +53 −14 | Drop (CRM) |
| `b7d0835f` | 08-21 | easywed: assert and document the staff sign-in landing | 12 | +455 −8 | Drop (CRM) |
| `e251e971` | 08-22 | easywed: drop the dead viewport slice from global.store | 2 | +6 −35 | **Part** optional: dead `viewport` in `global.store` |
| `00ad7108` | 08-23 | easywed: collapse getInitials to one implementation | 8 | +25 −17 | **Keep** K11 |
| `9d33305e` | 08-23 | easywed: add the venue menu catalogue | 25 | +3106 −6 | Drop (CRM) |
| `3e2c7f4f` | 08-23 | easywed: let the couple pick a menu from their venue | 24 | +1921 −47 | Drop (CRM) |
| `5823c593` | 08-24 | easywed: give each guest a dish from the venues menu | 22 | +872 −22 | Drop (CRM) |
| `e2f1eb59` | 08-24 | easywed: report the per-guest dishes to the kitchen | 11 | +369 −12 | Drop (CRM) |
| `967699ec` | 08-24 | easywed: unify dischount with tallyByTable, fix polish strings | 5 | +64 −21 | Drop (CRM) |
| `16308db8` | 08-24 | easywed: fix local ai code review | 5 | +103 −27 | Drop (CRM) |
| `623f83bf` | 08-25 | easywed: easywed: let venue-invite claimers delete their account | 2 | +10 −1 | Drop (CRM) |
| `7f578f32` | 08-25 | easywed: fix apexOrigin leaking a third-party origin on preview deploys | 2 | +18 −4 | Drop (CRM) |
| `0040e7f2` | 08-26 | easywed: easywed: fix parsePriceInput losing a factor of 1000 on grouped input | 2 | +145 −24 | Drop (CRM) |
| `9295e0a1` | 08-27 | easywed: build venue links from a path, not a preview "origin" | 5 | +61 −32 | Drop (CRM) |
| `a962c94d` | 08-27 | easywed: keep formatMoney output readable by parsePriceInput | 2 | +27 −0 | Drop (CRM) |
| `a99f5363` | 08-28 | easywed: let a venue be retired without aborting on the couples menu | 3 | +78 −2 | Drop (CRM) |
| `144e1187` | 08-28 | easywed: index the FKs the menu and invitation deletes walk | 2 | +18 −0 | Drop (CRM) |
| `9e3bbdaa` | 08-28 | easywed: stop a venue writing the wedding tree by cascade | 8 | +235 −27 | Drop (CRM) |
| `4c8b9a12` | 08-28 | easywed: refuse a new menu pick of an archived dish | 5 | +166 −5 | Drop (CRM) |
| `6bffb238` | 08-28 | easywed: make re-linking the same venue a no-op | 4 | +233 −4 | Drop (CRM) |
| `20a12479` | 08-28 | easywed: authorize set_venue_access before it answers | 2 | +114 −11 | Drop (CRM) |
| `bbb4854a` | 08-28 | easywed: pin the forgeable columns on invitation inserts | 6 | +497 −10 | **Part** K1: only the `wedding_invitations` migration and its test |
| `099b5968` | 08-28 | easywed: name the account identifier in the venue disclosure | 3 | +6 −4 | Drop (CRM) |
| `ea3d9dcb` | 08-29 | easywed: keep the account identifier out of the consent dialog / improve polish copy | 3 | +8 −8 | Drop (CRM) |
| `6f39a79e` | 08-29 | easywed: keep an archived dish in the picker while it is served | 7 | +202 −12 | Drop (CRM) |
| `d7197d56` | 08-29 | easywed: roll back a refused package change | 3 | +195 −14 | Drop (CRM) |
| `61770c6a` | 08-29 | easywed: let a couple clear the chosen menu | 5 | +79 −10 | Drop (CRM) |
| `25eb04ce` | 08-29 | easywed: sequence the dish pick and unpick writes | 4 | +226 −13 | Drop (CRM) |
| `2ccec812` | 08-29 | easywed: fix opacity on menucoarse | 1 | +7 −2 | Drop (CRM) |
| `e6a8762c` | 08-29 | easywed: count the portions the tally cannot name | 7 | +110 −35 | Drop (CRM) |
| `a23ead15` | 08-30 | easywed: commit choose_count on blur, not per keystroke | 3 | +78 −11 | Drop (CRM) |
| `f4cff764` | 08-31 | easywed: give the menu editor real write feedback | 8 | +237 −89 | Drop (CRM) |
| `e94b15bc` | 09-01 | easywed: undo one row, not the whole list, when a menu write fails | 4 | +173 −75 | Drop (CRM) |
| `30ac1e1a` | 09-02 | easywed: let a couple change their linked venue | 7 | +116 −6 | Drop (CRM) |
| `6a724c4c` | 09-02 | easywed: spend the venue-landing marker when the lookup starts | 2 | +23 −9 | Drop (CRM) |
| `a217016f` | 09-02 | easywed: reject the next= paths a browser reads as an origin | 2 | +75 −3 | **Keep** K3 |
| `b285d205` | 09-02 | easywed: make the tenant reads total, not just error-checked | 2 | +299 −120 | Drop (CRM) |
| `688d62a1` | 09-02 | easywed: cancel the reads and timers that outlive their screens | 3 | +82 −22 | **Part** K4: `home.tsx`, `useWeddingMembers.ts` |
| `06deb37c` | 09-02 | easywed: let a screen reader hear the two-click delete arm | 2 | +60 −26 | Drop (CRM) |
| `e4d6ec0a` | 09-04 | easywed: read the menu catalogue in one place, write it in three | 8 | +475 −386 | Drop (CRM) |
| `eefd0516` | 09-05 | easywed: name the menu rules that were being retyped | 19 | +248 −100 | Drop (CRM) |
| `c769c301` | 09-06 | easywed: update docs and claude.md | 4 | +54 −24 | Archive D |
| `0d7f0ccc` | 09-06 | easywed: keep the CRMs error banner in the readers language | 6 | +65 −29 | Drop (CRM) |
| `f13621d1` | 09-07 | easywed: cut the comments down to what the code cannot say | 81 | +1944 −2945 | Archive D: comment trimming across 81 files |
| `824880ac` | 09-08 | easywed: send apex-only paths to the apex this browser can reach | 2 | +66 −3 | Drop (CRM) |
| `75a01501` | 09-08 | easywed: trim claude.md | 2 | +27 −62 | Archive D |
| `5a36c948` | 09-20 | easywed: update devlog | 1 | +157 −0 | Archive D: devlog, mostly easywed-video |
| `173304d6` | 09-20 | easywed: restore the two strings the v1.1 merge dropped | 2 | +2 −0 | **Part** K6: `table_custom` |
| `299de70a` | 09-21 | easywed: bump to vite8 | 3 | +380 −713 | **Keep** K9 |
| `aab2f9b7` | 09-24 | easywed: outreach ai gen | 4 | +504 −0 | Archive D: venue sales material |
| `b01aefce` | 09-24 | easywed: use proper PostHogConfig type for options | 1 | +2 −1 | **Keep** K10 |
| `c1b02fea` | 10-07 | easywed: add presets to venue crm | 19 | +1439 −14 | Drop (CRM) |
| `00376cf5` | 10-09 | easywed: fix release date for 1.3.0 | 1 | +1 −1 | Nothing to do: already in the tag |
| `72758617` | 10-11 | easywed: add venue provisioning script, refresh pilot copy for presets | 6 | +144 −6 | Drop (CRM) |
| `25b6a8a4` | 10-11 | easywed: document venue current state; fix stale crm comment, allow dworek.localhost redirect | 7 | +701 −7 | Archive D: describes the CRM |
| `4a251ca3` | 10-11 | easywed: venue invitation accept/preview RPCs, invite labels | 7 | +757 −23 | Drop (CRM) |
| `f0cd129a` | 10-11 | easywed: preview-first venue invitation page with accept-and-link | 18 | +1266 −131 | Drop (CRM) |
| `5dc3a94e` | 10-11 | easywed: interpolate venue name in staff-join suspended error | 2 | +96 −1 | Drop (CRM) |
| `cd19cce8` | 10-11 | easywed: venue dialog links to the couple's own venue, no slug field | 7 | +204 −76 | Drop (CRM) |
| `823bbd5a` | 10-11 | easywed: CRM roster invite labels and accepted-invitation history | 8 | +248 −31 | Drop (CRM) |
| `75b8bff4` | 10-11 | easywed: document invitation flow; /venue invite hint, apexOrigin links | 7 | +118 −73 | Drop (CRM) |
| `04be25ed` | 10-12 | easywed: audit comments and docs against the code | 71 | +246 −311 | Archive D: comments and docs across 71 files; source of the README |
| `613b6c48` | 10-13 | easywed: translated invite-claim errors, drop slug-era link copy | 4 | +16 −9 | **Part** K5: `invite.$token.tsx`, `invite.failed` |
| `ceef0bbf` | 10-14 | easywed: venue-host password reset lands via authLandingPath; unseated guests number last | 4 | +48 −9 | Drop (CRM) |
| `bd06e108` | 10-21 | easywed: update devlog | 1 | +103 −0 | Archive D: devlog |
| `b03fc633` | 10-22 | easywed: unseat guests before replace_planner_layout wipes tables | 3 | +179 −5 | Drop (CRM) |
| `aeefc7d2` | 10-22 | easywed: show the couples chosen menu package in the CRM peek | 4 | +28 −2 | Drop (CRM) |
| `61e18220` | 10-23 | easywed: record venue-invite accepts as venue_access_requested source "venue" | 3 | +7 −7 | Drop (CRM) |
| `377aaad2` | 10-23 | easywed: write tables.seats in replace_planner_layout | 3 | +52 −4 | **Part** K7: only `tables.seats`, as a new migration |
| `d799f71d` | 10-24 | easywed: show the couples full menu order in the CRM peek | 8 | +164 −35 | Drop (CRM) |
