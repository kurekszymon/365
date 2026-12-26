# Demo

A clickable demo of the CRM with a made-up venue, Folwark Zawilec. No backend, no build, no dependencies: everything lives in memory, and "Od nowa" in the top bar starts again. The interface is in Polish.

Open `index.html` in a browser. Fonts come from Google Fonts; without a connection the page falls back to system fonts.

It shows how the product should work. It is not the start of the app: the app is planned in [docs/PLAN.md](../docs/PLAN.md) and will be written separately.

## Files

| File | What is in it |
|---|---|
| `data.js` | sample offer, settings and photo credits. Prices are integers in grosze |
| `logic.js` | all rules: prices, instalments, deadlines, clashes, contracts, guest changes, `.ics`. No page code, so it also runs in Node when joined after `data.js` |
| `pics.js` | hall plans and dish photos |
| `views.js` | every screen, and what each button does |
| `index.html` | styles; all colours are variables at the top, explained under [Look](../docs/PLAN.md#look) |
| `img/` | dish photos from Wikimedia Commons; authors and licences in [img/CREDITS.md](img/CREDITS.md) |

## Where to look

"Co warto przejść" in the top bar opens ready-made situations. "Zobacz oczami pary" switches to the couple's side; the list next to it picks which couple:

| Couple | Situation |
|---|---|
| nowa para | plans from scratch and sends a request |
| Ola i Bartek | date held, no contract yet |
| Natalia i Kamil | accepted the contract, waiting for the venue |
| Kasia i Tomek | signed, one instalment overdue, choices not confirmed |
| Magda i Piotr | after the wedding, last payment open |

"+1 dzień", "+7" and "+30" move the demo's date, so holds expire and instalments fall due. The code for accepting a contract is `4821`.

## How it works

- A button carries `data-a="name"`, and `ACT.name` in `views.js` runs. Fields carry `data-c` and use `CH` the same way.
- Every change goes through `run()`, which stores an undo step and draws the page again. `morph()` changes only what differs, so focus and typing survive.
- `EASY` holds the roomier version of the steps, used by couples and in a meeting with them. The staff side panel uses `editor()`.
- `PAGES` holds the couple's five pages, `WIDGETS` the staff desktop.
- When the shape of the state `S` changes, raise its version `v` in `seed()` and in `start()`.

## Not real

Sign-in, e-mails, PDFs and live calendar sync are only acted out. Venue, people, phone numbers, account number and contract text are made up. The contract text has not been checked by a lawyer.
