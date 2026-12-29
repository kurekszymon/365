# Handoff: EAS-14, Things to choose

Written 28 December 2026, after EAS-13 was merged. Temporary: delete it in the EAS-14 pull request.

## Where things stand

- EAS-13 is on `main`: PRs #113 (stepper), #114 (buttons and fields), #115 (design review fixes). `main` is clean, apart from this file.
- EAS-14 has not been started. There is no branch and no code.
- Before EAS-13 was committed, types, build, 47 unit tests and 19 e2e tests passed. They were not run again after the merge. Biome shows 12 warnings, all in `demo/index.html`, all older.
- Linear showed EAS-13 as "In Progress" and EAS-14 as "Backlog" when last read.

## The task

[EAS-14](https://linear.app/easywed/issue/EAS-14), `P0`, size M. The full text is M1-04 in [M1-empty-screens.md](tasks/M1-empty-screens.md#m1-04-things-to-choose).

Four controls that share one rule: **green text can be chosen, solid green with white text is chosen.**

| Control | Used for |
|---|---|
| Large block | halls, menus: a name, one large number, a note, optional list |
| Row | extras, dishes without a photo |
| Photo tile | dishes with a photo |
| Short words | days, types of event |

Done when:

- [ ] Each of the four has available, chosen, unavailable and focused states
- [ ] Screen readers announce what is chosen
- [ ] A test compares the chosen state of all four and they match

## What the design says

From [Look](PLAN.md#look) and the demo:

- Available: green text, pale green under the pointer. Chosen: solid green, white text. Not available: crossed out and faded.
- Halls and menus use the same block. There is no drawn floor plan.
- A step without photos must look finished, not empty.
- Rows show a plus at the right when available and a check when chosen.
- A chosen row can hold another control: a stepper ("Tatar", 1 portion) or a select ("Świecący napis").
- The large number uses `font-display`. That typeface is for the couple's screens only, not for staff screens.

Pictures: [menu](tasks/img/couple-menu.png), [extras](tasks/img/couple-extras.png), [date](tasks/img/couple-date.png), [date chosen](tasks/img/couple-date-chosen.png), [rooms](tasks/img/couple-rooms.png). In `demo/index.html` the classes are `.opt` (block), `.chk` (row), `.shot` (photo) and `.day`. The demo shows the look; it is not code to copy.

## What is already there

| File | What to reuse |
|---|---|
| `src/styles.css` | `action`, `chosen`, `on-chosen`, `hover`, `pressed`, `muted`, `line`; the `touch:` variant; the global `:focus-visible` ring |
| `src/components/ui/button.tsx` | how states are written, `active:` included |
| `src/components/ui/stepper.tsx`, `field.tsx` | the controls that go inside a chosen row |
| `src/routes/dev/controls.tsx` | every control in every state; add the four here first |
| `src/styles.test.ts` | contrast tests; add new colour pairs here |
| `tests/controls.e2e.ts` | touch size, Tab order and focus checks that already cover the whole dev page |

## Things to watch for

1. **No control inside a button.** A chosen row holds a stepper or select, so the row cannot be one big `<button>`. The part that chooses and the extra control have to sit next to each other in the green box.
2. **The focus ring disappears on green.** It is `--color-action`, the same green as `--color-chosen`. The 2 px gap helps around a green block, but not around a stepper or select inside one. Those need a light ring.
3. **Muted text does not work on chosen green.** It is 1.03:1, so notes such as "za osobę" must switch to `on-chosen`. Red on chosen green is also unreadable, at 1.00:1, which matters for a stepper with an error inside a chosen row.
4. **Pressed colour:** green text on `pressed` is 4.81:1, which passes. Muted text on it is 4.65:1. `styles.test.ts` checks only `ink` on `pressed`, so add the pairs you use.
5. **Hidden native inputs:** the touch size test skips checkboxes but not radios. The focus test looks at the outline of the focused element itself, so a ring drawn on its label would fail. Change the tests if the inputs are hidden.
6. **"Chosen" must not depend on colour alone.** Rows have the check. Decide what the other three use for people who cannot see the difference.
7. **e2e and React:** a press before React takes over is lost. `openSteppers` in `tests/controls.e2e.ts` waits for it; reuse that.

## Decided by Szymon, 28 December

Add both to the decisions in `docs/LOG.md` in the EAS-14 pull request.

**A choice is a native input.** Radios where one can be chosen (hall, menu, day, type), checkboxes where several can (extras, dishes). Not the `aria-pressed` buttons from the demo. A group of radios needs a name, so use `fieldset` and `legend`. See point 5 above for the tests.

**An unavailable choice can be reached with the keyboard and says why.** A screen reader should hear something like "15 maja, zajęte". How to build it:

- Use `aria-disabled="true"` and ignore the change. The native `disabled` would take it out of the keyboard's way.
- Put the reason in visually hidden text (`sr-only`) inside the label, not in `aria-label`. An `aria-label` replaces the visible text, so the date or price would have to be repeated in it and could drift apart.
- The reason comes from the caller, because it differs: "zajęte" for a date or hall, something else for a dish out of season. It goes through `src/text/`. It never says who has the date ([PLAN.md](PLAN.md#the-offer-walkthrough)).
- Not tried yet: arrow keys choose a radio as they move. Check that they pass over an unavailable one without choosing it, that the earlier choice stays, and that they do not get stuck. Cover it with an e2e test.

## Suggested stack

1. `easywed-crm/eas-14-choices`: short words and row, with the shared chosen style
2. `easywed-crm/eas-14-blocks-photos`: large block and photo tile, with the test that compares all four

## How to work here

- Read `AGENTS.md`. Ask before the next phase, show the diff and propose a commit message. Szymon commits, unless they say otherwise.
- Read `.agents/skills/e2e/SKILL.md` before writing or running an e2e test.
- Text goes in `src/text/`, Polish first, written in Polish and not translated. `src/routes/dev` is exempt.
- Screens must work at 360, 720 and 1280 px and from the keyboard.

```sh
pnpm typecheck
pnpm check
pnpm test
pnpm build
pnpm exec e2e run
pnpm dev            # http://localhost:3100/dev/controls
```

Optional design check with Hallmark. Its script needs `puppeteer-core`, which is not in this project; e2e brings only `playwright-core`. Install it in a temporary folder and run from there, because the script writes a `.hallmark` folder where it runs:

```sh
APP=$PWD   # typescript/easywed-crm, with pnpm dev running in another terminal
cd "$(mktemp -d)" && npm init -y && npm i puppeteer-core
HALLMARK_PUPPETEER=$PWD node ~/.claude/skills/hallmark/scripts/sloplint.mjs \
  $APP/src/styles.css $APP/src/components/ui \
  --genre modern-minimal --scope app --render --url http://localhost:3100/dev/controls
```

Four FAILs were there on 28 December and were left on purpose: 20 (no Hallmark stamp), 40 (pale borders on disabled fields), 56 and 62 (put down to the TanStack dev tools).

## Small things to carry along

- `docs/LOG.md` still says EAS-13 is "not merged yet". Change it to #113, #114, #115 in the EAS-14 pull request, and add a row for EAS-14.
- A stepper goes back to the old number without a message when someone types "12.5". Left as it is on purpose.
- Buttons have no saving state and fields have no "required" marker. The first real form will need both.
- After EAS-14: EAS-17 (staff frame), then EAS-18 (couple's frame). EAS-3 (questions to the lawyer) is still open and waits for a person.
