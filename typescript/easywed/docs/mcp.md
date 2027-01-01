# AI connector (MCP)

Lets a couple plan their wedding from Claude, ChatGPT or another assistant that speaks MCP. They drop a guest list into the chat, say who can't sit together, and the assistant fills in easywed through a fixed set of tools.

The assistant reads the spreadsheet and does the thinking. easywed stores the plan and checks it.

**Not launched.** The OAuth server is off in production. See [Before launch](#before-launch).

## Parts

| Part                                            | Where                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------- |
| The Worker: tools, token check, table placement | `mcp/`                                                           |
| Database functions, rules, undo log, the gate   | `supabase/migrations/20270101000001_ai_connector.sql`            |
| Consent page                                    | `/oauth/consent` forwards to `/oauth/authorize/$authorizationId` |
| Disconnecting                                   | Settings, `ConnectedAppsSection`                                 |
| Reload on returning to the tab                  | `src/hooks/useReloadOnReturn.ts`                                 |

The address is `https://mcp.easywed.app`, with no path. Assistants connect there. A person who opens it in a browser gets a page from `mcp/page.ts` with the address to copy and a link to the planner.

The Worker holds no secrets and no service role key. It passes the couple's own token on to Postgres, and every decision about access is made there.

## Tools

| Tool                             | Database function                                   |
| -------------------------------- | --------------------------------------------------- |
| `list_weddings`                  | `agent_list_weddings`                               |
| `get_plan`                       | `agent_get_plan`                                    |
| `save_guests`                    | `agent_upsert_guests`                               |
| `set_seating_rules`              | `agent_set_rules`                                   |
| `add_tables`                     | `agent_add_tables`                                  |
| `check_seating`, `apply_seating` | `agent_apply_seating`, with and without `p_dry_run` |
| `undo_seating`                   | `agent_undo_seating`                                |
| `change_layout`                  | `agent_change_layout`                               |
| `undo_layout`                    | `agent_undo_layout`                                 |

`apply_seating` is all or nothing. It refuses a plan that puts too many people at a table or breaks a `must` rule, and lists every problem so the assistant can fix them in one go. `prefer` rules only produce warnings. Every read returns a `version`; a plan built on an old one comes back as `stale`.

`change_layout` changes halls, tables and fixtures in one call, so a smaller hall and the tables moved to fit it are saved together or not at all. `mcp/arrange.ts` checks walls and overlaps before anything is sent, since the geometry code is in TypeScript. Assistants work with the centre of a table, the database with its top-left corner. Tables and fixtures with a hand-drawn outline can be moved but not resized. A hall can be added or redrawn, and tables can move into it in the same call; on the canvas it lands where the app would put it, and a hall that grows pushes its neighbours aside.

`undo_seating` and `undo_layout` each cover the last 20 changes of their own kind. Anything moved by hand since stays where it is. Added tables and guests, rules and guest details can't be undone.

## Security

**A connected app may call `/rpc/agent_*` and nothing else.** Supabase's OAuth scopes don't limit database access: a token given to an assistant has the `authenticated` role, so RLS alone would let it delete the wedding. `restrict_oauth_clients()` runs before every PostgREST request and rejects any token with a `client_id` claim on any other path. A new tool needs a new `agent_*` function, and any function with that prefix is open to assistants.

**The gate covers PostgREST, not Supabase Auth.** Auth before v2.198.0 let such a token change the account's password and email ([supabase/auth#2877](https://github.com/supabase/auth/issues/2877)). We reproduced it on v2.192.0, which the Supabase CLI was running locally, and saw it refused with a 403 on v2.201.0, which production ran on 01.01.2027. Never enable the OAuth server on an older version. Check with `GET /auth/v1/health`.

If Storage or Realtime is ever used for private data, check them too. The gate doesn't cover them.

**Return addresses are on a list** in `src/lib/auth/connectedApps.ts`. Anyone can register a client called "Claude", so the consent page refuses an address it doesn't know.

## Privacy

- An assistant never receives meals, tags or notes. It can set a meal to `standard`, `vegetarian` or `vegan`, and nothing else. Allergies are for the couple to add in the app.
- Rules store the pair, the kind and the strength. There is no field for a reason, on purpose.
- Viewers can't see rules, in the app or through an assistant.
- The Worker never logs arguments or results, and Cloudflare's per-request logs are off in `wrangler.jsonc` because they keep IP addresses.
- The token an assistant holds carries the account's email and, for Google sign-ins, the name and photo. The policy says so.
- Authorization ids are redacted in `scrubInviteTokens.ts`. Session replay isn't covered by that.

The consent page and the privacy policy both list what an assistant can and can't do. Change them together with the functions.

## Known limits

- The planner reloads when the couple returns to the tab, at most every 5 seconds, and not while a form or dialog is open or a write is in flight. A planner that missed the reload still has the old plan, and saving a table from it writes the old seating back.
- Rules can't be seen or edited in the app yet. Hand seating doesn't check them.
- A connection request expires 3 minutes after it starts. Someone who has to create an account and confirm an email first will have to start again from the assistant.
- An assistant can't delete anything, except what it takes back with undo. It doesn't set a hall's floor number.
- `add_tables` places tables in the first hall with room for all of them, or adds none.

## Running it locally

1. In `supabase/config.toml`, under `[auth.oauth_server]`, set `enabled` and `allow_dynamic_registration` to `true`. Don't commit that.
2. `site_url` must match the origin you open exactly. Supabase answers "unauthorized request origin" otherwise, and `localhost` and `127.0.0.1` are different origins.
3. `supabase start`, `pnpm dev`, then:

```sh
pnpm run mcp:dev --var SUPABASE_URL:http://127.0.0.1:54321 --var SUPABASE_KEY:<publishable key> --var APP_URL:http://localhost:3000 --local-upstream localhost:8787
```

The connector is then at `http://localhost:8787`. Without `--local-upstream` the Worker gives its address as `mcp.easywed.app`, and an assistant that compares the two may refuse it.

## Before launch

Two steps, because § 16 of the terms wants new terms published and emailed 14 days before they bind. Until the second step the connector is deployed but nobody can connect.

### 1. Release 1.4.0: the documents, connector off

1. Have a lawyer read the terms, the privacy policy, the email and the questions below.
2. Merge `main`.
3. On the day of the release, set the date of `v1.4` in `releases.ts` and `privacyUpdated` to that day, and `termsEffective` to at least 15 days later. `release:check` refuses anything else. Then read `src/lib/legal/config.ts` and set `launchReviewed` to `true`.
4. `supabase db push`, then `pnpm run deploy:pages`.
5. Send the email the same day: `docs/terms-change-email.md`.

### 2. Once the new terms apply: turn it on

1. Add `/oauth/` to the URL blocklist for session replay in PostHog.
2. `pnpm dlx wrangler secret put SUPABASE_KEY -c mcp/wrangler.jsonc`, then `pnpm run mcp:deploy`. The custom domain `mcp.easywed.app` is created by the deploy.
3. Check that the Auth version is at least v2.198.0.
4. In the Supabase dashboard, check that the site URL is `https://easywed.app`, set the OAuth authorization path to `/oauth/consent`, then enable the OAuth server and dynamic client registration.
5. Add `https://mcp.easywed.app` as a custom connector in Claude and go through the whole flow with a test wedding.
6. Do the same from ChatGPT. The site names both, and it has only been tried with a scripted client.
7. Announce it in a release of its own: set `CONNECTOR_ANNOUNCED` in `src/lib/connector.ts` to `true`. That shows the connector in the planner's assistant panel and on the landing page. Nothing on the site mentions it before that, apart from the terms, the policy and the 1.4 notes.

Turning the OAuth server off is the way to stop the connector quickly.

### Questions for a lawyer

- § 16 ust. 4 says contracts concluded before a change stay under the old terms, while ust. 3 and 5 say the new ones bind after 14 days unless the person leaves. Which one holds? If it is ust. 4, people with an account have to accept the new terms before they connect an assistant.
- Nothing in the app asks anyone to accept a _changed_ version: the gate in `termsAcceptance.ts` only stops accounts that never accepted any. Is the email enough?
- People who sign up during the 14 days accept terms that don't apply yet. Does the old version have to stay available until then?
- Is legitimate interest the right basis for passing guests' names and a child's age group to the assistant's provider, and is a short balancing test on file?
- Who is the recipient, legally, and what covers the transfer if data goes to the US directly? Anthropic and OpenAI name Irish companies as controllers for people in the EEA, in their privacy policies read on 01.01.2027.
- § 10 ust. 13 lets a venue connect an assistant only if its data processing agreement says so. Is that what we want?
- Does the record of processing activities list the connector, and is a DPIA needed?
