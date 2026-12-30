# Venue CRM: plan

Status: **proposal.** The app has colours, typefaces and checks, but no product screens yet. A clickable demo with sample data shows the intended product: [demo/README.md](../demo/README.md). The work as a list: [tasks](tasks/README.md). Background: [easywed today](easywed/README.md), [the reference offer](offer-2026.md). What was done and why: [log](LOG.md).

## What we are building

A venue puts its offer online: halls and dates, menus, extras, hotel rooms. A couple picks from it and sees the price change as they choose. Their choices become a contract with a payment schedule, and the venue follows each wedding from first enquiry to final settlement.

## Decided

| Topic | Decision |
|---|---|
| Relation to easywed | Separate product with its own database. It works without easywed; easywed can plug into it later. easywed has no CRM code since 1.3.4 ([the split](easywed-split.md)) |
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
| 1. Date and hall | type of event, hours, hall, preferred date and alternatives |
| 2. Menu | package, then dishes ("choose 5 of 12") |
| 3. Guests | number of people in each age bracket, and how many of them need which diet |
| 4. Extras | corkage, tables, decorations |
| 5. Rooms | number of rooms per type, nights |
| 6. Summary | estimate, contact details, message, send |

Halls, packages, dishes, extras and rooms can have photos. They are optional, and a step without photos must look finished, not empty.

How it behaves for a couple:

- **The price is always in view.** The estimate stays next to the choices and at the bottom of the screen, and per-person extras also show the total for this party. If the venue hides prices, none appear until it sends a contract.
- **It opens with free dates, not a slogan.** The headline is a count from the calendar, "W 2027 zostało 39 wolnych sobót", and under it is every Saturday of the year as a large number to click. Thursdays, Fridays, Sundays and later years are one click away, and any other day can be typed in. The date comes first, then the page shows which halls are free that day.
- **The count must be true.** It comes from the same rule that prevents double booking and is never rounded or used to hurry anyone.
- **Menu comes before guests.** The package sets the price per person, so couples compare packages first. Until they enter their number, the estimate counts 100 guests and says so.
- **No step bar.** One step is on screen at a time, with "Wstecz" at the bottom left and "Dalej", naming the next step, at the bottom right. The last step lists every choice with a "Zmień" button, and "Gotowe" returns from there straight to the list.
- **Only free dates can be picked.** Taken dates are crossed out, and dates with one hall left are underlined. It never says who has a taken day.
- **Dishes can wait.** Dishes with a photo are shown as pictures, the rest as a checklist. The step says that dishes can be chosen after signing.
- **The last step says what happens next:** the venue checks the date, sends a contract, and the date is theirs after signing and the deposit.

The venue switches steps on or off, orders them, marks them optional and can add its own questions. The step types themselves are fixed: a free-form builder could not calculate a price.

### With the couple at the venue

Staff start a wedding, turn the screen towards the couple and go through the steps together. Compared with the couple's own version:

- **Any order, any gaps.** Staff can skip what nobody knows yet. On a tablet or computer, "Podsumowanie" at the bottom of every step opens the list of choices, which leads to any step and shows what is still needed to sign.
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

## The couple's own pages

After the request the couple gets a private area on the venue's address. It answers "what do we have to do now?" first, and everything else second.

| Page | What it shows |
|---|---|
| Start | days left, what is needed from them now (accept the contract, a payment due within 30 days, missing dishes, a surcharge to agree to), then every date in order from signing to the last payment |
| Choices | everything agreed, dish by dish. Each part has "change" while it can still be changed, otherwise it says it is settled. Anything else goes to the venue as a written request |
| Guests | numbers by age bracket, diets, table plan. Before saving a change, the couple sees what it does to the bill and whether the free cancellation deadline has passed |
| Payments | the next payment with recipient, account, title and amount to copy, then all instalments and recorded transfers |
| Contract | the document, a short summary, and acceptance |

- **Closed fields are not shown greyed out.** After signing, the date and package are plain text, not a disabled form.
- **Confirming the choices** is one action for the whole list, possible once every dish is chosen. After it, or after the deadline, changes go through the venue.
- **On a phone, acceptance comes after the contract text.**
- **The page carries the venue's name and phone number,** not ours.

Most of this is another view of the event, its log and its schedule. Written requests from the couple need one new table, `event_requests`.

## Look

The product has its own look, separate from easywed; only the logo shape is shared.

The page is white and mostly neutral, so the few colours carry meaning.

| Colour | Used for |
|---|---|
| White, `#FDFEFD` | page, fields, text on green |
| Grey-green, `#F1F4F1` | side column, notices, table heads |
| Dark, `#1C221F` | all text, headings included |
| Green, `#0B6B4B` | main action, whatever has been chosen, signed contracts |
| Red, `#B3261E` | only overdue, missing, over the limit, or a field filled in wrong |

Green comes from the embroidery on a cap. It is not used for headings, lines or bars: when everything is green, nothing stands out.

**The surer the booking, the more ink**, like pencil and then pen in a venue's paper diary. The stages differ in pattern as well as colour, and these colours are used for nothing else:

| Booking | Drawn as | Colour |
|---|---|---|
| Enquiry | dashed outline, empty | blue, `#3A7FB5` |
| Date held | diagonal hatch | apricot, `#F7CFA3` and `#EDA35C` |
| Contract sent | solid | pink, `#F0A6B1` |
| Signed | solid, white text | green, `#0B6B4B` |

Statuses keep whatever colours the venue gives them. The occupancy chart is what this tool is known by, so it takes the full width of the staff desktop. Order on a page comes from size and space first, thin grey lines second; no shadows on the desktop. Corners are rounded in three sizes: 4 px for calendar entries and small squares, 8 px for buttons and fields, 12 px for panels. Type is Libre Franklin, with Archivo Narrow in the calendar. The couple's headlines and the date wall use Sofia Sans Extra Condensed; staff screens do not.

There is one look and no dark version: a venue should see the same thing on every computer, whatever the system setting.

On the couple's pages, and in a meeting with them, every step uses the same few controls:

| Control | Looks like | Used for |
| --- | --- | --- |
| Something to choose | green text, pale green under the pointer | dates, days, years, type of event, halls, menus, dishes, extras |
| Something chosen | solid green with white text | the same |
| Not available | crossed out and faded | taken dates and halls |
| Main action | green button with white text | one per step, bottom right |
| Other actions | pale button with a border | "Wstecz", "Zmień", "Kopiuj" |
| A number | minus, field, plus | guests, diets, rooms, portions |

Halls and menus share one block: a name, one large number (how many people fit, or the price per person) and a note. Halls have no drawn floor plan here, because a made-up plan says less than the number. New steps must use these controls and not add their own.

A venue's own logo and colours on its pages come with branding in M3. Status, held and overdue colours should not change with them.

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
- **easywed already has what is needed:** tables, seat numbers, diets and age groups. It does not know dishes, so those are chosen in the CRM.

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

- **Menus:** package → course ("choose 5") → dish. Unlike the old CRM in easywed, the count is enforced, at the dish deadline rather than at signing. Dishes can have a season.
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

For a lawyer before M8: contract template, the moment the contract is concluded (couple's click or venue's confirmation), zadatek and cancellation clauses, charging in full for guests who cancel late, and price-change clauses. Easywed also needs a data processing agreement with each venue, because here it handles couples' data on the venue's behalf.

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
| Venue | `venues`, `venue_domains`, `venue_members` (owner, staff, their desktop layout), `statuses` |
| Halls | `halls` (with events per day and break in hours), `hall_bookings` (hall and time range: held, booked or blocked), `calendar_links` |
| Offer | `offers` (weddings, smaller events), `photos`, `seasons`, `weekday_prices`, `menu_packages`, `menu_courses`, `dishes`, `guest_categories`, `extras`, `extra_prices`, `room_types`, `room_blocks` |
| Request | `walkthrough_steps`, `offer_versions`, `requests` (the payload exactly as received), `guest_links` |
| Wedding | `events` (with type and hours), `event_requests`, `event_people`, `event_tables`, `guest_groups`, `guest_changes`, `event_adjustments`, `event_dishes`, `event_extras`, `event_rooms` |
| Contract | `contract_templates`, `contract_versions`, `acceptances` |
| Money | `schedule_templates`, `instalments`, `payments` |
| Trace | `activity_log`, `email_log` |

An exclusion constraint on `hall_bookings` (hall and time range, break included) makes double booking impossible, even if two staff click at once. The limit of events per day is checked in the same transaction. Poprawiny takes the next day as a second row.

### Reused from easywed

Copied, not shared: `lib/money.ts`, the pure parts of `lib/menu.ts`, slug rules from `lib/tenant/host.ts`, and the look of `components/ui`.

The first three are no longer in easywed. Read them from the archive tag:

```bash
git show archive/easywed-with-crm:typescript/easywed/src/lib/money.ts
```

There are no menus to import: the old menu editor was never released, so no venue has any.

## Weekday prices and several events a day

**Weekday prices.** The price list is the baseline. The venue can add a percentage up or down for each weekday. It applies to the menu packages only, not to extras or rooms, and shows as its own line on the bill. The contract stores the percentages, so later changes never touch a signed event. The demo uses -10% on Thursdays as an example.

**Several events a day.** Each hall says how many events it takes a day and how many hours it needs between them. Every booking has a type and start and end hours. Two bookings clash when their hours, plus the break, overlap; a hall set to one event a day clashes with anything that day. A blocked day still closes the whole day.

The database enforces this, not only the app, because two staff members can book the same evening at the same moment. See [Tables](#tables).

## Smaller events

Christenings, communions and anniversaries have their own offer: packages, instalments, default hours and the deadline for cancelling guests at no cost. The venue picks which event types use it. The demo starts with two packages, a 1,000 zł deposit, the rest after the event, and 7 days for cancelling. All of these are sample values.

- Extras marked as wedding-only (second-day party, neon sign and similar) are not offered.
- Changing the type of an unsigned booking from one offer to the other clears its package and dishes, because the other offer does not have them.
- A signed contract keeps the terms it was signed with.

Data: `offers` (`name`, `event_types`, `cancel_days`, default hours), with `menu_packages` and `schedule_templates` rows pointing to an offer. This also covers a venue that later wants a third offer, for example for companies.

## The desktop

The first screen is a set of widgets: to-do list, hall occupancy, contracts and payments, next events, payments due in 30 days, new enquiries, sent messages. Staff drag them by the header between a wide row and two columns, hide them and bring them back. Arrow keys on the handle do the same. The layout belongs to the staff account, not the venue, so the manager and the kitchen can each have their own; the demo has one account and keeps one layout.

## Calendar and other calendars

Weddings run Thursday to Sunday, so those are the days the calendar shows. The venue can change them or show the whole week. A day can also be blocked for one hall or all of them (repairs, holidays, other events).

**The CRM decides whether a date is free.** Google and Outlook mirror it. A subscribed calendar can lag by a day or more, which is too slow to protect against double booking.

| Step | What | Direction | Cost |
| --- | --- | --- | --- |
| 1 | Secret `.ics` address per hall, plus a file download | CRM to Google, Outlook, Apple | Small: one read-only route, no accounts |
| 2 | Import an `.ics` file, with a preview that flags clashes | Any calendar to CRM, once | Small |
| 3 | Connect a Google or Microsoft account through their APIs | Both ways, within minutes | Large: sign-in, stored tokens, renewing change notifications, Google's app review |

Build 1 and 2 with the calendar itself. Build 3 only when a venue really keeps other bookings in Google or Outlook.

Rules:
- The address holds a random token that can be replaced. Names of couples can be left out. Prices, phones and e-mails never go in.
- Imported events become blocked days, never signed weddings. Staff can turn one into a wedding.
- Events exported by the CRM are recognised by their `UID` and skipped on import. An event already imported is skipped too.
- Repeating events are not expanded yet; only the first date is imported, and the preview says so.
- With step 3, a change made in Google never moves or cancels a signed wedding. It becomes a task for staff.

## Living next to easywed

The CRM does not depend on easywed, and easywed has no CRM code. Each has its own versions, design and releases, so easywed can change at any time. What waits for M11 is connecting them.

- **Subdomains.** No real venue uses `{venue}.easywed.app` yet, so new venues are simply pointed at the CRM. There is nothing to migrate. Venues should not be set up on the same address in both apps.
- **No overlap.** easywed's own small `/crm` and menu editor were never released and were removed in the [split](easywed-split.md).
- **M11, only with your go-ahead:** add the modal, allow the CRM as an embedded page in easywed's security headers, and update its privacy policy.

## Phases

The work is split into milestones, with every task described in [tasks/](tasks/README.md). Screens come first: empty, then with sample data, then connected to the database part by part. Each milestone ends with a demo and tests, and waits for your approval.

| # | Milestone | Proof it works |
|---|---|---|
| M0 | **Ground:** clean project, checks; Worker next to Pages on `*.easywed.app`, one custom domain, PDF with Polish characters. Send the contract questions to a lawyer | written results of three experiments |
| M1 | **Empty screens:** colours, controls and every page with lorem ipsum, on a computer and a phone | e2e: every page opens by clicking |
| M2 | **Sample data:** price, instalment and date rules; walkthrough and staff pages on a made-up venue | the example above matches to the grosz; the pilot venue has tried it |
| M3 | **Foundation:** database, host → venue, login, roles, branding | tests that venue A cannot read or write anything of venue B |
| M4 | **Calendar and bookings:** halls, several events a day, enquiries, holds, custom statuses, movable widgets, .ics in and out | e2e: hold a date, second hold refused, a lunch and an evening fit in one hall, hold expires |
| M5 | **Offer:** weddings and smaller events, weekday prices, seasons, menus, extras, rooms, categories, photos | Bagatelka's offer entered in full; example above matches to the grosz |
| M6 | **Meeting with the couple:** walkthrough with staff, discounts, link for the couple | e2e on a tablet: visit from empty wedding to ready to sign; couple continues at home |
| M7 | **The couple's request:** public walkthrough, sending, staff review | e2e on desktop and phone; same walkthrough embedded in a blank test page |
| M8 | **Contract:** template, PDF, acceptance, confirmation, appendix versions; the couple's start, choices and contract pages | e2e from sending to signed; stored fingerprint matches the file |
| M9 | **Payments:** schedule, transfers, reminders; the couple's payments page | tests for partial, late, refunded and short-notice cases |
| M10 | **Before the wedding:** cancellation log, the couple's guests page, guests per table, guest numbers endpoint, kitchen and hotel printouts, settlement | the example ends at 22,303.13; 120 signed, 5 cancel in time and 8 too late: 107 expected, 115 billed; a payload with a name in it is refused |
| M11 | **easywed:** modal and "send guest numbers" | e2e: request and guest numbers sent from easywed appear in the CRM |

A pilot venue can start using it after M4, configure weddings with couples after M6 and sign real contracts after M9, provided the lawyer has approved the documents.

Left out for now: online payments, qualified e-signatures, invoices and KSeF, hotel system integration, per-guest room booking, installs in a venue's own cloud.

## Risks

- **Routing is unproven.** Cloudflare documents that Worker routes win over Worker custom domains; I found no official statement for Pages domains. M0 tests it.
- **The PDF method is not chosen.** M0 compares browser rendering with a PDF library.
- **Online acceptance identifies an email address, not a person.** A paper signature with a scan stays available for venues that want more.
- **Signed contracts must outlive accounts.** Deleting a user must never delete a contract, unlike in easywed, where weddings go with the owner.

## Open questions

The plan uses the default until you say otherwise.

| # | Question | Default |
|---|---|---|
| 1 | Does the walkthrough show prices? | Yes; a venue can hide them until it replies |
| 2 | Are hotel rooms paid by the couple on the same bill, or by guests? | On the couple's bill |
| 3 | Can the same hall host two events in one day? | Answered: yes, set per hall |
| 4 | Weddings only, or also communions and corporate events? | Answered: all of them; smaller events have their own offer |
| 5 | Should some staff be blocked from seeing payments? | No, only owner and staff roles |
| 6 | Does sending a request block the date? | No, only staff can hold a date |
| 7 | Who picks the language, and where? | Everything is in Polish. English is written alongside, but nothing switches to it yet |
