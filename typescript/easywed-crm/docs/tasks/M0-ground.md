# M0: Ground

A clean, empty app with checks, and answers to the questions that could change the plan.

**Done when you can see:** a blank page at its own address, green checks, and written results of three experiments.

[All milestones](README.md) · Next: [M1](M1-empty-screens.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project) | Clean out the starter project | P0 | S |
| [M0-02](M0-ground.md#m0-02-unit-tests) | Unit tests | P0 | S |
| [M0-03](M0-ground.md#m0-03-checks-on-every-pull-request) | Checks on every pull request | P0 | S |
| [M0-04](M0-ground.md#m0-04-experiment-crm-addresses-next-to-easywed) | Experiment: CRM addresses next to easywed | P0 | M |
| [M0-05](M0-ground.md#m0-05-experiment-pdf-with-polish-characters) | Experiment: PDF with Polish characters | P0 | M |
| [M0-06](M0-ground.md#m0-06-experiment-a-venues-own-domain) | Experiment: a venue's own domain | P1 | M |
| [M0-07](M0-ground.md#m0-07-send-the-questions-to-a-lawyer) | Send the questions to a lawyer | P0 | S |
| [M0-08](M0-ground.md#m0-08-find-a-pilot-venue) | Find a pilot venue | P1 | S |
| [M0-09](M0-ground.md#m0-09-choose-the-product-name) | Choose the product name | P2 | S |

## M0-01 Clean out the starter project

`P0` `chore` `infra` · Size S

The app is still the untouched TanStack starter. Remove its page, colours, fonts and light/dark setup, and fix the names and settings it left behind.

Done when:

- [ ] The home page is blank, titled with a working name, and `lang` is `pl`
- [ ] The Worker in `wrangler.jsonc` is no longer called `tanstack-start-app`
- [ ] pnpm settings are moved out of `package.json` and the "no longer read by pnpm" warning is gone
- [ ] The dev server has its own port, runs next to easywed, and `e2e.config.ts` uses the same port
- [ ] `README.md` describes this app, not the starter

## M0-02 Unit tests

`P0` `chore` `test` · Size S · After [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project)

Prices, instalments and dates need fast tests that run without a browser. The project only has end-to-end tests today.

Done when:

- [ ] `pnpm test` runs the unit tests
- [ ] One sample test passes, and fails when its expected value is changed

## M0-03 Checks on every pull request

`P0` `chore` `infra` `test` · Size S · After [M0-02](M0-ground.md#m0-02-unit-tests)

A workflow already runs the end-to-end tests on every pull request in the whole repo. Add the missing checks and limit it to this app.

Done when:

- [ ] `pnpm typecheck` exists
- [ ] Types, Biome, unit tests, build and e2e run on a pull request
- [ ] The workflow runs only when files of this app change
- [ ] A pull request with a type error is shown to fail

## M0-04 Experiment: CRM addresses next to easywed

`P0` `spike` `infra` · Size M · After [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project)

The plan needs a Worker to answer on `{venue}.easywed.app` while easywed stays on Pages. Cloudflare's docs do not say clearly that this works. **Ask before creating anything in the Cloudflare account.**

Done when:

- [ ] One test address on `*.easywed.app` opens the Worker, and easywed itself still works
- [ ] The result, the setup steps and how to undo them are written down in `docs/`
- [ ] If it does not work, another address scheme is proposed

Plan: [Risks](../PLAN.md#risks)

## M0-05 Experiment: PDF with Polish characters

`P0` `spike` `contract` · Size M · After [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project)

The contract has to become a PDF inside a Worker. Compare browser rendering with a PDF library.

Done when:

- [ ] Both methods produce a two-page contract with "zażółć gęślą jaźń" and a price table
- [ ] Size, time and cost of each are written down, and one is chosen
- [ ] It is known whether the same data gives an identical file each time, because the fingerprint depends on it

Plan: [Contract](../PLAN.md#contract), [Risks](../PLAN.md#risks)

## M0-06 Experiment: a venue's own domain

`P1` `spike` `infra` · Size M · After [M0-04](M0-ground.md#m0-04-experiment-crm-addresses-next-to-easywed)

Venues may use their own domain through Cloudflare for SaaS. **Ask before creating anything in the Cloudflare account.**

Done when:

- [ ] One outside domain opens the Worker over HTTPS
- [ ] The steps the venue has to do are written in plain words
- [ ] The cost per domain is known

Plan: [Architecture](../PLAN.md#architecture)

## M0-07 Send the questions to a lawyer

`P0` `decision` `legal` · Size S

The answers can take a while and they block real contracts, so ask early. For a person, not for code.

Done when:

- [ ] Questions sent: contract template, the moment the contract is concluded, zadatek and cancellation clauses, charging in full for late cancellations, price changes, paper contracts, data processing agreement with venues
- [ ] The answers are saved next to the plan

Plan: [Legal points the software must respect](../PLAN.md#legal-points-the-software-must-respect)

![Demo: couple contract](img/couple-contract.png)

## M0-08 Find a pilot venue

`P1` `decision` · Size S

One real venue that will look at the screens from M2 on and use the calendar after M4.

Done when:

- [ ] A venue has agreed to try it
- [ ] Its halls, prices and current way of keeping bookings are written down without personal data of its clients

## M0-09 Choose the product name

`P2` `decision` · Size S

The product has only a working name. It appears in e-mails, page titles and documents.

Done when:

- [ ] Name chosen and the domain checked
- [ ] Name kept in one place in the code
