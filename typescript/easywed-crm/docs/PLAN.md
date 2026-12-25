# Venue CRM: plan

Status: **proposal, nothing implemented.** Background: [easywed today](easywed/README.md), [the reference offer](offer-2026.md).

## What we are building

A venue puts its offer online: halls and dates, menus, extras, hotel rooms. A couple picks from it and sees the price change as they choose. Their choices become a contract with a payment schedule, and the venue follows each wedding from first enquiry to final settlement.

## Decided

| Topic | Decision |
|---|---|
| Relation to easywed | Separate product with its own database. It works without easywed; easywed can plug into it later. **No changes to easywed for now** |
| Choosing the offer | A step-by-step walkthrough defined by the venue. The couple does it alone and sends a request, or staff do it with them at the venue |
| Needed to sign | Date, hall, menu package, guest estimate. The rest can wait until the deadlines in the contract |
| Guests | Numbers by age bracket and diet, optionally per table and seat. Never names |
| Discounts and charges | Any staff member can change what a wedding costs, with no limit. The owner's approval happens outside the app. Every change is logged |
| Guests who cancel | Free until a deadline set by the venue; after it the couple still pays for them, unless staff decide otherwise |
| Diets | The couple marks them, not each guest |
| Internet | Required, also during visits |
| Hosting | One deployment run by us. A venue uses `{venue}.easywed.app` or its own domain |
| Contract | Couple accepts online and gets a PDF; the venue checks it and marks it signed |
| Tracking | Statuses the venue can define itself: sent, waiting for confirmation, signed, deposit paid... |
| Signing | One partner is enough |
| Percentage instalments | Based on the current estimate, fixed 14 days before they are due |
| Payments | Bank transfer; staff mark what arrived. No money passes through us |

## The main flow

1. **Walkthrough.** Either the couple sends a request from home, or staff configure the wedding with them during a visit.
2. **Review.** For a request from home, staff see the choices, the estimate and whether the hall is free. They accept, change something or decline. After a visit there is nothing to review.
3. **Date held.** Hall and day are blocked for 7 days (set per venue), then released automatically.
4. **Contract sent.** That version is frozen.
5. **Couple accepts.** One partner signs in with a code sent by email and accepts. We record who, when and exactly which document.
6. **Venue confirms.** Staff check it and mark it signed. The date is booked, the payment schedule starts and both sides receive the PDF. For a paper signature, there is no step 5: staff upload the signed scan here.
7. **Payments.** The couple sees amounts, due dates, account number and transfer title. Staff record each transfer.
8. **Details.** The couple picks dishes, extras and rooms and updates guest numbers until the deadlines in the contract, at the prices agreed at signing.
9. **Settlement.** Final headcount sets the final total; the last instalment covers the difference.

## The offer walkthrough

One walkthrough, built in the CRM. Couples open it on the venue's CRM page, on the venue's own website, or later in a modal in easywed. Staff open the same one from a wedding in the CRM.

| Step | The couple sets |
|---|---|
| 1. Date and hall | preferred date, alternatives, hall |
| 2. Guests | number of people in each age bracket, and how many of them need which diet |
| 3. Menu | package, then dishes ("choose 5 of 12") |
| 4. Extras | corkage, tables, decorations |
| 5. Rooms | number of rooms per type, nights |
| 6. Summary | estimate, contact details, message, send |

Halls, packages, dishes, extras and rooms can have photos. They are optional, and a step without photos must look finished, not empty.

The venue switches steps on or off, orders them, marks them optional and can add its own questions. The step types themselves are fixed: a free-form builder could not calculate a price.

### With the couple at the venue

Staff start a wedding, turn the screen towards the couple and go through the steps together. Compared with the couple's own version:

- **Any order, any gaps.** Staff can jump between steps and skip what nobody knows yet. A list shows what is still needed to sign.
- **Real availability.** The date step shows whether the hall is free, and staff can hold it on the spot.
- **Safe to show.** This view never displays internal notes or other couples' names. Held and booked days just say "taken".
- **Discounts.** Staff can add a percentage or fixed discount, a free extra, or a custom item with a price. Each is a visible line in the estimate and is logged with the staff member's name.
- **Saved as you go,** on the server, so a lost tablet or closed browser loses nothing.

It can end in two ways:

- **They sign now.** Staff print the contract and upload the signed scan, or the couple receives it by email and accepts on their own phone. They never accept on the venue's device, because then we could not show who pressed the button.
- **They think about it.** The couple gets a link, signs in with an emailed code and continues from the same place at home. If both sides edit at once, the later save is stopped and shows the newer version.

### Rules for requests

- **The request is not a contract.** It is an enquiry with details. Only step 5 of the main flow binds anyone, and the summary screen says so.
- **The request carries choices, not prices.** The CRM calculates the price again when it arrives, so an edited request cannot change it.
- **It names the version of the offer it was built from.** If the venue has changed prices since, staff see the difference before replying.
- **No account needed to browse.** The email is confirmed with a code when sending, which also stops junk requests.
- **Unfinished walkthroughs** are kept in the couple's browser, not on our server.

What arrives, roughly:

```json
{
  "offerVersion": "2027-3",
  "source": "easywed",
  "dates": ["2027-08-14", "2027-08-21"],
  "hall": "hall-id",
  "guests": [
    { "category": "adult", "diets": [], "count": 90 },
    { "category": "adult", "diets": ["vegetarian"], "count": 10 },
    { "category": "child-3-5", "diets": [], "count": 6 }
  ],
  "menu": { "package": "menu-ii", "dishes": ["dish-id", "dish-id"] },
  "extras": [{ "id": "corkage" }, { "id": "wooden-table", "quantity": 2 }],
  "rooms": [{ "type": "double", "quantity": 20, "nights": 1 }],
  "contact": { "name": "...", "email": "...", "phone": "..." },
  "message": "..."
}
```

### How easywed plugs in later

easywed opens the CRM's walkthrough in a modal (an embedded page), instead of building its own copy. A new step or pricing rule in the CRM then works in easywed without a release.

easywed may pass in the date and headcount to save typing. The couple sees and can correct them before sending. Guest names are never passed.

Behind it are two public endpoints, "read this venue's offer" and "send a request", plus the guest numbers endpoint below. If the embedded version ever feels too foreign inside easywed, it can draw its own steps on the same endpoints.

## Guests without names

The kitchen has to know what to cook and where to carry it, not who eats it. The CRM therefore stores **groups**: how many people share the same age bracket, diet and dish. Totals and prices are calculated from the groups.

Three levels, each optional after the first:

| Level | Example | Used for |
|---|---|---|
| Totals | 10 vegetarian adults | estimate, shopping |
| Per table | table 4: 2 vegetarian, 1 child aged 3-5 | carrying plates |
| Per seat | table 4, seat 3: vegan | plated menus |

The couple can type the first two into the CRM. The third is realistic only from a seating plan, so it arrives through an endpoint:

```json
{
  "tables": [
    {
      "name": "4",
      "guests": [
        { "category": "adult", "diets": ["vegan"], "dish": "dish-id", "count": 1, "seats": [3] },
        { "category": "child-3-5", "diets": [], "count": 1, "seats": [4] },
        { "category": "adult", "diets": [], "count": 6 }
      ]
    }
  ],
  "unseated": [{ "category": "adult", "diets": [], "count": 12 }]
}
```

- **Any tool can send it.** The couple creates a private link in the CRM; it works for guest numbers of their wedding only and can be switched off.
- **Names are removed before sending,** on the couple's side. The endpoint rejects unknown fields. Diets and age brackets must be ones the venue has defined; easywed allows free text there, so the couple matches unusual entries before sending ("no nuts, Anna" becomes "nut allergy").
- **Each send replaces the previous one,** except service providers. They are not on a guest list, so their number stays as entered in the CRM. The CRM shows what changed and the new estimate. The couple confirms before the price moves; after the headcount deadline, staff must accept it too.
- **easywed already has what is needed:** tables, seat numbers, diets, age groups and dishes.

"Seat 1 at the head table is vegan" can still point to a person. So the couple is told what is sent, and the data is deleted after the wedding is settled.

## Guests who cancel, and changes to the total

Each wedding has two guest numbers: **expected** (what the kitchen cooks for) and **billed** (what the couple pays for). They are the same until someone cancels too late.

The venue sets how long cancelling is free, for example until 30 days before. It can be changed for one wedding before signing, and it is printed in the contract.

Every change goes into a log, by age bracket:

| Date | Change | Note | Expected | Billed |
|---|---|---|---|---|
| 12.03 | signed for 120 adults | | 120 | 120 |
| 27.05 | -5 adults | couple cancelled 5 guests, in time | 115 | 115 |
| 14.08 | -8 adults | cancelled on the day | 107 | 115 |

- The deadline decides whether a cancellation lowers the bill. Staff can override it either way for a single entry.
- Extra guests always raise both numbers.
- Per-person extras, such as corkage, follow the billed number.
- Entries are never edited or deleted. A mistake is corrected with another entry.
- Staff and the couple see the same log. Staff can also keep internal notes the couple does not see.

**Changing the total.** Staff can add a charge or a discount with a note, or type the total they want and let the CRM add the difference as a correction line. The calculated total is never overwritten: otherwise the next guest change would either wipe out the staff member's number or be ignored.

Lowering the price takes effect at once. **After signing, a charge the contract does not already provide for waits until the couple accepts it.** Paid instalments stay as they are; the last one absorbs the difference. If the couple has already paid more than the new total, the CRM shows the amount to refund.

## Statuses

The venue names, orders and colours its own statuses. Behind them, the system keeps **facts** that no label can change:

- the couple accepted version 2 on a given date;
- a staff member confirmed the signature;
- 3,000 PLN was received.

Each status may be linked to one fact, for example "Zadatek wpłacony" to "deposit fully paid". When the fact happens, the wedding moves to that status. Staff can also move it by hand, but moving a card to "Podpisana" opens the confirmation step instead of silently marking a contract as signed.

Without this split, a renamed or mis-clicked status could make an unsigned contract look binding.

Starting set, editable by the venue: Nowe zapytanie, Termin wstępnie zarezerwowany, Oferta wysłana, Umowa wysłana, Czeka na potwierdzenie sali, Podpisana, Zadatek wpłacony, W przygotowaniu, Po weselu, Rozliczone, Rezygnacja.

## Offer and pricing

One catalogue per season, so 2027 prices never touch a 2026 contract.

- **Menus:** package → course ("choose 5") → dish. Unlike today's easywed, the count is enforced, at the dish deadline rather than at signing. Dishes can have a season.
- **Headcount categories,** defined by the venue with a percentage: adult 100, child 3-5 50, under 3 0, service provider 75.
- **Extras,** each with one pricing rule:

| Rule | Example |
|---|---|
| per person, for chosen categories | corkage 15 |
| fixed | wooden table 500 |
| per unit | tatar 28/portion |
| step by headcount, optionally by hall | bartender 500 / 600 / 700 |
| one of several options | LOVE 300, MIŁOŚĆ 400 |
| quoted by staff | cars, live cooking 40-45 |

Fruit at 45/kg and 300 g per person is entered as 13.50 per person. If the couple picks something priced "on request" or as a range, staff must turn it into one number before the contract is sent.

- **Adjustments:** discounts, charges, free extras and custom items added by staff for one wedding. The catalogue does not change.
- **Rooms:** room types with quantity and price per night. The couple reserves a number of rooms per type. Staff can lower availability per night for their other hotel guests.

The estimate is one pure function, used by the screen and re-run on the server. Amounts are integers in grosze.

### Worked example

Menu II, 100 adults, 6 children aged 3-5, 4 under 3, 5 service providers, corkage and wiejski stół for the 110 guests, 20 double rooms, bartender at 500.

| | PLN |
|---|---|
| Menu: 100 × 435 + 6 × 217.50 + 5 × 326.25 | 46,436.25 |
| Corkage 110 × 15 | 1,650.00 |
| Wiejski stół 110 × 30 | 3,300.00 |
| Rooms 20 × 320 | 6,400.00 |
| Bartender | 500.00 |
| **Estimate** | **58,286.25** |

| Instalment | Due | PLN |
|---|---|---|
| Zadatek | at signing | 3,000.00 |
| Zaliczka 25% | 180 days before | 14,571.56 |
| Zaliczka 25% | 60 days before | 14,571.56 |
| Remainder | 7 days after | 26,143.13 |

Eight adults cancel before the final headcount: the total drops to 54,446.25 and the remainder to 22,303.13. Paid instalments do not move.

## Payment schedule

The venue builds a template from any number of instalments:

- **amount:** fixed, a percentage of the estimate, or "whatever remains" (exactly one, always last);
- **due:** days after signing, before the wedding or after the wedding;
- **kind:** zadatek, zaliczka or final payment. The kind is printed in the contract because the two deposits have different legal effects.

Rules:

- A percentage instalment is a forecast until 14 days before it is due. Then the amount is fixed and the couple is notified.
- For a wedding booked at short notice, an instalment whose date has already passed is due 7 days after signing.
- Payments are separate records, so partial transfers, overpayments and refunds work. "Paid" and "overdue" are calculated, never typed in.

## Contract

- The venue edits a template with fields such as names, date, hall, schedule and price list. The house rules are an attachment.
- Sending creates a version: the data, the rendered PDF and its SHA-256 fingerprint. It is never edited afterwards.
- Signing needs the date, hall, package and guest estimate. The contract also fixes the full price list for that couple, so later choices cannot get more expensive.
- Choices go in Appendix 1. The couple edits them freely until the deadlines, then accepts the final appendix once and the venue confirms it. A change after that needs another version, accepted the same way.
- Withdrawing or cancelling is recorded, not deleted.

### Legal points the software must respect

From the current Consumer Rights Act ([Dz.U. 2026 poz. 1244](https://eli.gov.pl/api/acts/DU/2026/1244/text/U/D20261244Lj.pdf)):

- **Art. 17(3)-(4):** the button must say "zamówienie z obowiązkiem zapłaty" or something equally clear. Otherwise **the contract is not concluded**. A plain "Akceptuję" is not enough.
- **Art. 21:** the couple must receive confirmation on a durable medium. The emailed PDF is meant to cover this.
- **Art. 38(1)(12):** the 14-day withdrawal right does not apply to accommodation, catering and leisure services for a specified date. This looks applicable to a wedding, but extras such as transport may not fit.

These concern contracts concluded online. One signed on paper at the venue is a different case, which the lawyer should cover too.

For a lawyer before phase 5: contract template, the moment the contract is concluded (couple's click or venue's confirmation), zadatek and cancellation clauses, charging in full for guests who cancel late, and price-change clauses. Easywed also needs a data processing agreement with each venue, because here it handles couples' data on the venue's behalf.

Invoices stay in the venue's accounting software; we export a payment list. Invoices to consumers [are voluntary in KSeF](https://ksef.podatki.gov.pl/konsumenci-i-osoby-fizyczne), so no KSeF integration at first.

## Architecture

```
{venue}.easywed.app        venue's own domain
          \                    /
     Cloudflare Worker: TanStack Start, this repo
       host -> venue, pages, server functions, daily job
          |              |               |
   Supabase (new)    R2 (private)     email provider
   Postgres, RLS,    PDFs, scans,     codes, contracts,
   email-code login  photos, logos    reminders
```

- **New Supabase project** in the EU. It is the tool you already run, and RLS separates the venues.
- **Host decides the venue.** A table maps each hostname to one venue; custom domains go through Cloudflare for SaaS.
- **Login by emailed code,** for staff and couples. Codes work on any venue domain without registering redirect URLs. The walkthrough itself needs no login, so it also works embedded in another site. Contracts always open on the venue's own page. One person may belong to several venues.
- **Server functions act as the signed-in user,** so RLS still applies. Signing, holding a date and recording payments are single database transactions.
- **One daily job:** release expired holds, fix instalment amounts, send reminders. Dates are in Europe/Warsaw.

### Tables

Every table except `venues` carries `venue_id`.

| Area | Tables |
|---|---|
| Venue | `venues`, `venue_domains`, `venue_members` (owner, staff), `statuses` |
| Halls | `halls`, `hall_days` (one row per hall and day: held or booked) |
| Offer | `photos`, `seasons`, `menu_packages`, `menu_courses`, `dishes`, `guest_categories`, `extras`, `extra_prices`, `room_types`, `room_blocks` |
| Request | `walkthrough_steps`, `offer_versions`, `requests` (the payload exactly as received), `guest_links` |
| Wedding | `events`, `event_people`, `event_tables`, `guest_groups`, `guest_changes`, `event_adjustments`, `event_dishes`, `event_extras`, `event_rooms` |
| Contract | `contract_templates`, `contract_versions`, `acceptances` |
| Money | `schedule_templates`, `instalments`, `payments` |
| Trace | `activity_log`, `email_log` |

`unique (hall_id, day)` on `hall_days` makes double booking impossible, even if two staff click at once. Poprawiny takes the next day as a second row.

### Reused from easywed

Copied, not shared: `lib/money.ts`, the pure parts of `lib/menu.ts`, slug rules from `lib/tenant/host.ts`, and the look of `components/ui`. A one-off script imports a venue's existing menus.

## Living next to easywed

The CRM does not depend on easywed, and easywed is not edited in phases 0-7.

- **Subdomains.** No real venue uses `{venue}.easywed.app` yet, so new venues are simply pointed at the CRM. There is nothing to migrate. Venues should not be set up on the same address in both apps.
- **Overlap.** easywed keeps its own small `/crm` and menu editor until phase 8. Until then, CRM venues should not use them, or they will maintain two menus.
- **Phase 8, only with your go-ahead:** add the modal, allow the CRM as an embedded page in easywed's security headers, update its privacy policy, and decide what happens to the old `/crm`.

## Phases

Each phase is its own branch or stack, ends with a demo and tests, and waits for your approval.

| # | Phase | Proof it works |
|---|---|---|
| 0 | **Unknowns:** Worker next to Pages on `*.easywed.app`; one custom domain; PDF with Polish characters from a Worker. Send the contract questions to a lawyer | three throwaway demos, written result |
| 1 | **Foundation:** database, host → venue, login, roles, branding, Polish and English | tests that venue A cannot read or write anything of venue B |
| 2 | **Calendar:** halls, enquiries, holds, custom statuses | e2e: hold a date, second hold refused, hold expires |
| 3 | **Offer:** seasons, menus, extras, rooms, categories, photos, estimate | Bagatelka's offer entered in full; example above matches to the grosz |
| 4a | **Walkthrough with staff:** steps, live estimate, discounts, link for the couple | e2e on a tablet: visit from empty wedding to ready to sign; couple continues at home |
| 4b | **Walkthrough by the couple:** public page, sending, staff review | e2e on desktop and phone; same walkthrough embedded in a blank test page |
| 5 | **Contract:** template, PDF, acceptance, confirmation, appendix versions | e2e from sending to signed; stored fingerprint matches the file |
| 6 | **Payments:** schedule, transfers, reminders | tests for partial, late, refunded and short-notice cases |
| 7 | **Before the wedding:** deadlines, cancellation log, guests per table, guest numbers endpoint, kitchen and hotel printouts, settlement | the example ends at 22,303.13; 120 signed, 5 cancel in time and 8 too late: 107 expected, 115 billed; a payload with a name in it is refused |
| 8 | **easywed:** modal and "send guest numbers" (first change to easywed) | e2e: request and guest numbers sent from easywed appear in the CRM |

A pilot venue can start using it after phase 2, configure weddings with couples after phase 4a and sign real contracts after phase 6, provided the lawyer has approved the documents.

Left out for now: online payments, qualified e-signatures, invoices and KSeF, hotel system integration, per-guest room booking, installs in a venue's own cloud.

Housekeeping for phase 1: the Worker is still named `tanstack-start-app`; the `pnpm` settings in `package.json` are no longer read by pnpm; dev port 3000 and Supabase's local ports clash with easywed.

## Risks

- **Routing is unproven.** Cloudflare documents that Worker routes win over Worker custom domains; I found no official statement for Pages domains. Phase 0 tests it.
- **The PDF method is not chosen.** Phase 0 compares browser rendering with a PDF library.
- **Online acceptance identifies an email address, not a person.** A paper signature with a scan stays available for venues that want more.
- **Signed contracts must outlive accounts.** Deleting a user must never delete a contract, unlike in easywed, where weddings go with the owner.

## Open questions

The plan uses the default until you say otherwise.

| # | Question | Default |
|---|---|---|
| 1 | Does the walkthrough show prices? | Yes; a venue can hide them until it replies |
| 2 | Are hotel rooms paid by the couple on the same bill, or by guests? | On the couple's bill |
| 3 | Can the same hall host two events in one day? | No |
| 4 | Weddings only, or also communions and corporate events? | Weddings, with a neutral `events` table |
| 5 | Should some staff be blocked from seeing payments? | No, only owner and staff roles |
| 6 | Does sending a request block the date? | No, only staff can hold a date |
