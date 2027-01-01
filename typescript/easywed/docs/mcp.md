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

`apply_seating` is all or nothing. It refuses a plan that puts too many people at a table or breaks a `must` rule, and lists every problem so the assistant can fix them in one go. `prefer` rules only produce warnings. Every read returns a `version`; a plan built on an old one comes back as `stale`.

Undo covers seating only, for the last 20 changes. Anyone moved by hand since stays where they are.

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
- `add_tables` places tables in the first hall with room for all of them, or adds none.

## Running it locally

1. In `supabase/config.toml`, under `[auth.oauth_server]`, set `enabled` and `allow_dynamic_registration` to `true`. Don't commit that.
2. `site_url` must match the origin you open exactly. Supabase answers "unauthorized request origin" otherwise, and `localhost` and `127.0.0.1` are different origins.
3. `supabase start`, `pnpm dev`, then:

```sh
pnpm run mcp:dev --var SUPABASE_URL:http://127.0.0.1:54321 --var SUPABASE_KEY:<publishable key> --var APP_URL:http://localhost:3000
```

## Before launch

1. **Read the privacy policy.** It now describes the connector (`privacy.connector.*` and the sections that mention it). Have a lawyer look at the questions below, set `privacyUpdated` in `src/lib/legal/config.ts` to the day it goes live, then set `launchReviewed` to `true`. Until then `deploy:pages` and `mcp:deploy` refuse to run. The policy promises an email to everyone with an account when it changes in a significant way.
2. Add `/oauth/` to the URL blocklist for session replay in PostHog.
3. `supabase db push`, then `pnpm run deploy:pages`.
4. `pnpm dlx wrangler secret put SUPABASE_KEY -c mcp/wrangler.jsonc`, then `pnpm run mcp:deploy`. The custom domain `mcp.easywed.app` is created by the deploy.
5. Check that the Auth version is at least v2.198.0.
6. In the Supabase dashboard, check that the site URL is `https://easywed.app`, set the OAuth authorization path to `/oauth/consent`, then enable the OAuth server and dynamic client registration.
7. Add `https://mcp.easywed.app/mcp` as a custom connector in Claude and go through the whole flow with a test wedding.

### Terms of service

Not changed yet. Three places don't fit the connector:

- § 3 ust. 2 pkt 1 forbids bots and anything that automates processes, which is what a connected assistant does.
- § 10 only covers the assistant with the couple's own API key, so its warnings about wrong answers and its liability limits don't reach the connector.
- § 9 ust. 2 says only the couple and the people they invited can read the content.

A change goes through § 16: an email to every account, then 14 days before it takes effect. `termsEffective` moves with it, so don't edit it on its own.

### Questions for a lawyer

- Is legitimate interest the right basis for passing guests' names and a child's age group to the assistant's provider, and is a short balancing test on file?
- Who is the recipient, legally, and what covers the transfer if data goes to the US directly? Anthropic and OpenAI name Irish companies as controllers for people in the EEA, in their privacy policies read on 01.01.2027.
- Is a venue on the Venue Plan allowed to connect an assistant? Its clients' guests are covered by the data processing agreement, which doesn't mention one.
- Does the record of processing activities list the connector, and is a DPIA needed?

Turning the OAuth server off is the way to stop the connector quickly.
