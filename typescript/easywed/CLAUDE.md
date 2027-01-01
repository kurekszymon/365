# CLAUDE.md

easywed is a wedding seating planner: TanStack Start + React 19 + TypeScript, Supabase, Zustand, i18next, shadcn/ui, PostHog. Mostly prerendered, on Cloudflare Pages.

## Read before you touch

| Working on | Read |
| --- | --- |
| Stores, sync, routing, planner, dialogs, import/export, AI, analytics | the matching section of `docs/architecture.md` |
| Schema, RLS, triggers, migrations | `docs/supabase.md` |
| AI connector: `mcp/`, `agent_*` functions, OAuth consent | `docs/mcp.md` |
| Guest mode vs account | `docs/guest-vs-account.md` |
| Any user-facing text | `docs/copy-voice.md` |
| Any visual change | `docs/design-audit.md` |
| Prerender or SPA config | the long comment in `vite.config.ts` |

`docs/DEVLOG.md` is the history of what changed and why.

## Commands

Package manager is **pnpm**.

- `pnpm dev` - dev server on port 3000
- `pnpm typecheck` - don't call `tsc` directly
- `pnpm test` - all tests; `pnpm test path/to/file.test.ts` for one
- `pnpm run lint`, `pnpm run format`
- `pnpm run build`
- `pnpm run deploy:pages` - runs the release, legal, type and test checks, then builds and deploys

## Design fixes

`docs/design-audit.md` is the list of known design problems. When working from it:

1. Fix one item at a time.
2. Show a before and an after screenshot of each fix, same page and same viewport. Take the "before" first. Check phone width too when layout changes.
3. Tick the item off in the audit, with a note if something is left over.
4. Keep screenshots out of the repo.

## Rules that are easy to break

**Data**

- Never edit a migration that has been pushed to remote. Make a new one.
- Every cloud write goes through `run()` in `src/lib/sync/mutations/shared.ts`. There is no rollback: a failed write only shows a toast.
- `updateTable` / `updateFixture` are local-only live preview; `saveTable` / `saveFixture` persist. The missing mutation in `updateX` is not a bug.
- Gate write controls on `selectCanEdit`. Viewers are read-only.
- `.insert().select()` can fail RLS when the SELECT policy needs a row added by an AFTER trigger. Split it into two calls.
- Don't revoke `anon` execute on `is_wedding_member`, `wedding_role` or `shares_wedding_with`, whatever the linter says. It has segfaulted Postgres.
- Table and fixture deletes are soft (`deleted_at`).
- Positions are hall-local metres.

**Text**

- Add every string to both `en.json` and `pl.json`, as flat dotted keys. Polish is the main language: write it natively, don't translate it. Plurals need `_one` / `_few` / `_many`.

**Privacy**

- No user-typed string may reach PostHog. `AnalyticsEvents` in `track.ts` is a closed map.
- Don't add `posthog.identify` or relax replay masking without rewriting the privacy policy.
- Accept and Reject in the cookie banner stay equally prominent.
- In the AI assistant, the layout goes in a user message, never the system prompt: it is full of user-typed names.

**Code**

- One component per file.
- Don't edit `src/routeTree.gen.ts`; it is generated.
- Read the comment on `TERMS_EXEMPT_PATHS` before trimming it.
