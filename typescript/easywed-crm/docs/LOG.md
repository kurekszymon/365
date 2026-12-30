# Project log

What was done, what was decided and why, up to 30 December 2026. [The plan](PLAN.md) says how the product should work now. This file says how it got there, including what was tried and dropped, so nobody proposes it again.

Add to it when a pull request changes a decision or drops an approach. The state of each task lives in Linear, not here.

## Where things stand

| Part | State |
|---|---|
| Plan | written, changes together with the work |
| Demo | clickable, no backend, all main flows |
| Tasks | 142 in 12 milestones; the 40 in M0 to M2 are in Linear |
| App | an empty home page, the colours and typefaces, a place for all text, buttons and fields, things to choose, and checks on every pull request. No product screens yet |
| Live | nothing is deployed; nothing was created in Cloudflare or Supabase |
| easywed | 1.3.4 is live, without any CRM code |

## What was done

| When | What | Where |
|---|---|---|
| 25 Dec | Read easywed and mapped its files, summarised a real 47-page venue offer, wrote the plan | [easywed today](easywed/README.md), [the offer](offer-2026.md), [plan](PLAN.md) |
| 25 Dec | First demo | [demo](../demo/README.md) |
| 26 Dec | Demo rebuilt around the manager's day: movable widgets, Thursday to Sunday calendar, `.ics` files, weekday prices, several events a day, smaller events, the couple's own pages | [demo](../demo/README.md) |
| 26 Dec | Couple's side opens with free dates; one set of controls on every step | [Look](PLAN.md#look) |
| 26-27 Dec | Tasks written, M0 to M2 copied to Linear with screenshots | [tasks](tasks/README.md) |
| 27 Dec | `EAS-2` starter project cleaned out | #107 |
| 27 Dec | `EAS-6` unit tests with Vitest | #108 |
| 27 Dec | `EAS-11` types, Biome, unit tests, build and e2e on every pull request | #110 |
| 27 Dec | `EAS-10` colours and typefaces, all screenshots retaken | #111 |
| 28 Dec | `EAS-9` all interface text in one place, in Polish and English | #112 |
| 28 Dec | `EAS-13` buttons, fields and number steppers | #113, #114, #115 |
| 28 Dec | `EAS-14` things to choose: short words, rows, large blocks and photos | #117, #118 |
| 30 Dec | easywed restored to 1.3.3 without the old CRM, then released as 1.3.4 with the general fixes that had been waiting behind it | [the split](easywed-split.md), #121, #124 |

## Product decisions

The full list is under [Decided](PLAN.md#decided). These are the ones where the reason matters.

| Decision | Why |
|---|---|
| Separate product and database, easywed can plug in later | It can be sold to venues whose couples do not use easywed |
| The old CRM is taken out of easywed, not left there until M11 | It was never released, but it blocked every easywed release from `main`. Apart, each product has its own design and versions. The code stays readable in the tag `archive/easywed-with-crm` |
| One walkthrough, used by couples at home and by staff in a meeting | Venues sit down with couples and go step by step, so both need the same thing. Building it once keeps them equal |
| Step types are fixed; a venue can order them, hide them and add questions | A price cannot be calculated from a free-form builder |
| A request carries choices, never prices | The CRM calculates the price, so nobody can send in a cheaper one |
| Sending a request binds nobody and does not block the date | Only an accepted and confirmed contract binds; only staff hold a date |
| Date, hall, package and a guest estimate are enough to sign | Couples do not know the rest a year ahead |
| Guests are numbers, never names | The kitchen needs numbers per table, not personal data. easywed can later send its guest list reduced to numbers |
| Two guest numbers: expected and billed | Guests who cancel too late are still paid for, but the kitchen should not cook for them |
| Statuses are the venue's own; acceptance, signature and payments are recorded separately | Moving a status by mistake must not make an unsigned contract look signed |
| Bank transfers only, marked by staff | No money passes through us |
| Staff can discount without a limit in the app | The owner agrees to it in person. Every change is logged |
| Menu comes before guests | Couples ask about the package first, and it sets the price per person |
| Date comes before the hall | Before, couples had to pick a hall to see any dates |
| Calendar shows Thursday to Sunday | Weddings are planned on all four days, not only Saturdays |
| The CRM decides if a date is free; Google and Outlook only mirror it | A subscribed calendar can lag by a day. `.ics` first, a live connection only if a venue needs it |

## Defaults nobody has confirmed

These were proposed in the plan and not objected to. Change them freely.

- A date is held for 7 days, then released.
- Percentage instalments are fixed 14 days before they are due.
- After signing, staff can lower the price freely, but a charge the contract does not allow waits until the couple accepts it.
- Until guests are entered, the estimate counts 100.
- Sample values in the demo: Thursday -10%, a 1,000 zł deposit and 7 days to cancel for smaller events, and all prices of Folwark Zawilec.
- Unanswered questions and their defaults: [Open questions](PLAN.md#open-questions).

## Design decisions

The current rules are under [Look](PLAN.md#look). The look took many rounds, and most were rejected for the same reason: they looked generated.

### Colours

| Tried | Why it was dropped |
|---|---|
| Linen blue, wine red and marigold, with tear-off calendar pages | Not businesslike |
| White and grey with IBM Plex Sans, a side menu and a row of big numbers | Looked like any other business app |
| Tobacco brown with ice blue, picked from ten combinations | Better, but the colours still looked generated |
| Stone, green and lemon, after a photo of a cap | Dark version looked bad; later the yellow was not liked |
| Off-white and green with blue, apricot and pink for booking stages | Right idea, too harsh |
| The same, softened: beige, muted green, dusty accents, rounded corners | Beige with muted green is itself a common generated palette, and green was on everything |
| **White and neutral, green only for actions, choices and signed contracts; stages differ by pattern** | **Current. Final yes still open** |

Kept from these rounds:

- **One look, no dark version.** We were once judging two different designs without knowing it, because one of us saw the dark one.
- **Accent colours are never button text.** Text on green is white.
- **Blue, apricot and pink only mean a booking stage.** The surer the booking, the more ink: dashed, hatched, solid, green.
- **Rounded corners in three sizes,** no heavy outlines.
- **Big colour samples look louder than real screens.** Judge colours on the demo.

### Layout

| Decision | What it replaced |
|---|---|
| The couple's headline is a true count on one line: "W 2027 zostało 39 wolnych sobót" | A slogan, then a fill-in invitation, then ten drafts (photo, ticket, poster and others) that would have fitted any company |
| Every Saturday of the year is a number to click | A form with a date field |
| No step bar. "Wstecz" bottom left, "Dalej" bottom right, "Zmień" and "Gotowe" from the summary | Breadcrumbs across the top |
| Two kinds of button and one way to show "chosen" | Seven ways to show "chosen" and three kinds of button |
| Halls show a name, a number and a note | Made-up floor plans |
| The staff desktop is movable widgets with a full-width occupancy chart | A row of big numbers; the chart was a small strip |

**The Hallmark skill** (`Nutlope/hallmark`) was first used to review the look, and later to check the controls. Its critique led to the current version; its ready-made themes were not used, because none suited a venue's paper-diary idea. It is not kept in this repo: it adds about 20,000 lines and nothing here runs it.

## Technical decisions

Hosting, login and the database are in [Architecture](PLAN.md#architecture).

| Decision | Why |
|---|---|
| The demo is thrown away, the app is written separately | The demo is plain JavaScript in memory. It is there to agree on behaviour |
| Empty screens first, then sample data, then the database | Layout mistakes are cheapest before there is data behind them |
| Port 3100, and the server stops if it is taken | Runs next to easywed on 3000, and tests never open the wrong app |
| Unit tests sit next to the code and have their own config | They start in about a second, without the Cloudflare Worker |
| Unit tests only for logic and edge cases | A test that a component renders proves little |
| The workflow runs only for this app's files | The repo is shared; it used to run on every pull request |
| Colours are named by use (`action`, `held`, `overdue`), and Tailwind's own are switched off | A colour outside the plan cannot slip in |
| A test reads the colours from `styles.css` and checks contrast | Changing a colour cannot quietly make text unreadable |
| Interface text is plain TypeScript in `src/text`, without i18next, which easywed uses | A missing translation or plural form fails the type check, and it is about 25 lines. Polish sets the shape and English follows |
| Plural forms are whole phrases | In Polish the words around the number change too: "została 1 wolna sobota", "zostało 5 wolnych sobót" |
| The page never guesses the language from the browser after loading | easywed does, and visitors may see a flicker. Who picks it is an [open question](PLAN.md#open-questions) |
| `pnpm check` fails on text written in a component | Nobody has to look for it in review. `src/routes/dev` is exempt |
| Controls are native `button`, `input` and `select`, without a component library | Keyboard, screen readers and phone keyboards work without extra code |
| Controls are 38 px high with a mouse, 44 px on touch or in a narrow window | Staff screens stay dense, fingers still hit. Same as the demo |
| A typed number counts after leaving the field or Enter, not on every key | Otherwise the price jumps to 1 guest on the way to 120. An emptied field goes back to its old number, not to 0 |
| A typed number over or under the limit becomes the nearest allowed one, and the row says so | It used to change without a word: 50 rooms became 12, and nobody would notice before the contract |
| Enter in a number field saves the number, a second Enter sends the form | Otherwise confirming a number could send an unfinished form |
| A choice is a native radio or checkbox, not a button with `aria-pressed` as in the demo | Screen readers say what is chosen and out of how many, and arrow keys work without extra code |
| The input is stretched over its whole box and left transparent | The press area and the focus ring belong to the real control. A stepper can lie on top of a chosen row, which a button could not hold |
| An unavailable choice can be reached with the keyboard and says why | The native `disabled` would skip it, and nobody would hear that 15 May is taken. The reason never says who has the date |
| An unavailable choice that was chosen earlier can still be let go in a list of extras or dishes | Otherwise a couple would be stuck with a dish that went out of season |
| A row keeps the place for its stepper or select before it is chosen | It used to grow and push the check aside, so the list jumped with every press. The price of this: on a phone, long names wrap earlier |
| A menu shows what is inside on a phone too, not only once chosen as in the demo | Choosing one pushed the others down the page, and menus could not be compared before choosing |
| Fonts are served from our own address | No request to another company from a couple's browser |

## Not proven yet

- **Addresses:** a Worker on `{venue}.easywed.app` next to easywed on Pages (`EAS-7`), and a venue's own domain (`EAS-12`).
- **PDF:** how the contract is made, and whether the same data gives an identical file (`EAS-8`).
- **Law:** nothing has been checked by a lawyer (`EAS-3`). The button that accepts a contract must say clearly that it means an obligation to pay.
- **Venues:** no real venue has seen this (`EAS-4`).
- **Failing check:** a type error was shown to fail on a computer, not in a pull request on GitHub (`EAS-11`).

## Left for later

- **Buttons have no saving state and fields have no "required" marker.** The first real form needs both.
- **A stepper says nothing when someone types "12.5".** It goes back to the old number. Left like that on purpose.
- **Hallmark's check of the controls page shows four FAILs, left on purpose:** 20 (no Hallmark stamp), 40 (pale borders on disabled fields), 56 and 62 (put down to the TanStack dev tools).

## Noticed in easywed, not fixed

Its home page is sent in Polish and then switches to English in an English-language browser. React logs an error and draws the page again, so visitors may see a flicker.
