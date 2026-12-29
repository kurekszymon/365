# easywed CRM

A CRM for wedding venues. A venue keeps its calendar, offer and bookings here. A couple picks a date, a menu and guest numbers, and those choices become a contract with split payments.

It is a separate product from [easywed](../easywed), with its own database. "Panel sali weselnej" is a working name.

**Status:** an empty app with its colours, typefaces and checks. The product so far is a plan and a clickable demo.

- [Plan](docs/PLAN.md)
- [Log](docs/LOG.md): what was done, what was decided and why
- [Tasks](docs/tasks/README.md), tracked in Linear
- [Demo](demo/README.md)
- [How easywed works](docs/easywed)

## Run it

```bash
pnpm install
pnpm dev
```

The app opens at <http://localhost:3100>. easywed uses port 3000, so both can run at once. If 3100 is taken, the server stops with an error instead of picking another port.

## Check it

```bash
pnpm typecheck   # types
pnpm check       # Biome: lint and formatting
pnpm test        # unit tests, no browser; pnpm test:watch reruns them on save
pnpm build       # production build
pnpm test:e2e    # end-to-end tests, starts the app if it is not running
```

GitHub runs all of these on every pull request that changes this app.

The first end-to-end run needs a browser: `pnpm exec e2e-web install chromium`. Read `.agents/skills/e2e/SKILL.md` before writing a test.

## What is where

| Path | What |
|---|---|
| `src/routes/` | pages; the file name is the address |
| `src/routeTree.gen.ts` | generated from the pages, do not edit |
| `src/styles.css` | the colours and typefaces, each named by its use; Tailwind's own are switched off |
| `src/routes/dev/look.tsx` | the colours and typefaces on one page, <http://localhost:3100/dev/look>, in development only |
| `src/components/ui/` | buttons, fields, number steppers and things to choose; no screen draws its own |
| `src/routes/dev/controls.tsx` | all of them in every state, <http://localhost:3100/dev/controls>, in development only |
| `src/text/` | all interface text, `pl.ts` first and `en.ts` in the same shape; components read it with `useText()` |
| `no-text-in-components.grit` | makes `pnpm check` fail when text is written directly in a component |
| `src/**/*.test.ts` | unit tests, next to the code they test |
| `tests/` | end-to-end tests |
| `wrangler.jsonc` | the Cloudflare Worker, called `easywed-crm` |

Built with TanStack Start, React, Tailwind 4 and Biome. Runs on Cloudflare Workers. It is not deployed anywhere yet.
