# M2: Sample data

The empty screens come alive with a made-up venue. No database yet; everything resets on reload.

**Done when you can see:** the same things the demo shows, in the real app: pick a date, a menu and guests, and watch the price.

[All milestones](README.md) · Previous: [M1](M1-empty-screens.md) · Next: [M3](M3-foundation.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M2-01](M2-sample-data.md#m2-01-sample-venue) | Sample venue | P0 | S |
| [M2-02](M2-sample-data.md#m2-02-one-door-to-the-data) | One door to the data | P0 | S |
| [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event) | Rules: price of an event | P0 | M |
| [M2-04](M2-sample-data.md#m2-04-rules-instalments) | Rules: instalments | P0 | M |
| [M2-05](M2-sample-data.md#m2-05-rules-free-dates) | Rules: free dates | P0 | M |
| [M2-06](M2-sample-data.md#m2-06-rules-guests-who-cancel) | Rules: guests who cancel | P0 | S |
| [M2-07](M2-sample-data.md#m2-07-step-date-and-hall) | Step: date and hall | P0 | L |
| [M2-08](M2-sample-data.md#m2-08-step-menu) | Step: menu | P0 | M |
| [M2-09](M2-sample-data.md#m2-09-step-guests-and-diets) | Step: guests and diets | P0 | S |
| [M2-10](M2-sample-data.md#m2-10-step-extras) | Step: extras | P0 | M |
| [M2-11](M2-sample-data.md#m2-11-step-rooms) | Step: rooms | P1 | S |
| [M2-12](M2-sample-data.md#m2-12-step-summary) | Step: summary | P0 | M |
| [M2-13](M2-sample-data.md#m2-13-estimate-always-in-view) | Estimate always in view | P0 | S |
| [M2-14](M2-sample-data.md#m2-14-calendar-of-the-year) | Calendar of the year | P0 | L |
| [M2-15](M2-sample-data.md#m2-15-page-of-one-wedding) | Page of one wedding | P0 | L |
| [M2-16](M2-sample-data.md#m2-16-list-and-board-of-bookings) | List and board of bookings | P1 | M |
| [M2-17](M2-sample-data.md#m2-17-desktop-with-widgets) | Desktop with widgets | P1 | M |
| [M2-18](M2-sample-data.md#m2-18-show-it-to-the-pilot-venue) | Show it to the pilot venue | P1 | S |

## M2-01 Sample venue

`P0` `data` · Size S · After [M0-02](M0-ground.md#m0-02-unit-tests)

Typed sample data based on the demo: Folwark Zawilec, two halls, three packages, extras, rooms and sample couples.

Done when:

- [ ] Prices are whole numbers in grosze
- [ ] The types match the tables planned for M3 to M5
- [ ] The five couples from the demo are included, each in a different situation

![Demo: staff list](img/staff-list.png)

## M2-02 One door to the data

`P0` `data` · Size S · After [M2-01](M2-sample-data.md#m2-01-sample-venue)

Screens ask one module for data. It returns samples now and the database later, so screens do not have to be rewritten.

Done when:

- [ ] No screen imports sample data directly
- [ ] Replacing the source needs no change in any screen

## M2-03 Rules: price of an event

`P0` `rules` · Size M · After [M2-01](M2-sample-data.md#m2-01-sample-venue)

One pure function for the estimate: packages, share per age bracket, extras, rooms, weekday changes and discounts.

Done when:

- [ ] The worked example gives exactly 58,286.25 zł
- [ ] Every kind of extra has a test, including the ones a person has to price
- [ ] Eight adults fewer gives 54,446.25 zł
- [ ] Rounding is defined and tested

Plan: [Worked example](../PLAN.md#worked-example), [Offer and pricing](../PLAN.md#offer-and-pricing)

## M2-04 Rules: instalments

`P0` `rules` · Size M · After [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event)

Turn the schedule and the estimate into amounts and dates.

Done when:

- [ ] The worked example gives 3,000.00 / 14,571.56 / 14,571.56 / 26,143.13
- [ ] Percentages stay a forecast until 14 days before they are due
- [ ] An instalment whose date has passed at signing is due 7 days after signing
- [ ] The instalments always add up to the total

Plan: [Payment schedule](../PLAN.md#payment-schedule)

![Demo: couple payments](img/couple-payments.png)

## M2-05 Rules: free dates

`P0` `rules` · Size M · After [M2-01](M2-sample-data.md#m2-01-sample-venue)

Decide whether a hall is free: hours, breaks, events per day, events past midnight, blocked days.

Done when:

- [ ] A lunch and an evening fit in one hall when its settings allow it
- [ ] 16:00-04:00 is handled as one event
- [ ] The count of free Saturdays uses this same rule
- [ ] Daylight saving changes do not shift anything

Plan: [Weekday prices and several events a day](../PLAN.md#weekday-prices-and-several-events-a-day)

## M2-06 Rules: guests who cancel

`P0` `rules` · Size S · After [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event)

Expected and billed guests, depending on when someone cancels.

Done when:

- [ ] 120 signed, 5 cancel in time, 8 too late: 107 expected, 115 billed
- [ ] Staff can override the deadline for one entry
- [ ] A mistake is corrected with a new entry

Plan: [Guests who cancel, and changes to the total](../PLAN.md#guests-who-cancel-and-changes-to-the-total)

## M2-07 Step: date and hall

`P0` `ui` · Size L · After [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum), [M2-02](M2-sample-data.md#m2-02-one-door-to-the-data), [M2-05](M2-sample-data.md#m2-05-rules-free-dates)

The headline with the number of free dates, the wall of dates, the type of event, then the halls free that day.

Done when:

- [ ] The headline is always the true count, in correct Polish
- [ ] Taken dates are crossed out, dates with one hall left are underlined
- [ ] Weekday, year and any other date can be chosen
- [ ] The headline fits on one line from 720 px up

Plan: [The offer walkthrough](../PLAN.md#the-offer-walkthrough)

![Demo: couple date](img/couple-date.png)

![Demo: couple date chosen](img/couple-date-chosen.png)

## M2-08 Step: menu

`P0` `ui` · Size M · After [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum), [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event)

Packages side by side, then the dishes, with photos when there are any.

Done when:

- [ ] Each course says how many are left to choose and does not allow more
- [ ] "Zaznacz propozycję sali" fills in the venue's suggestion
- [ ] A menu without any photos still looks finished
- [ ] It says that dishes can wait

![Demo: couple menu](img/couple-menu.png)

## M2-09 Step: guests and diets

`P0` `ui` · Size S · After [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum), [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event)

Numbers per age bracket and per diet. Never names.

Done when:

- [ ] The total is compared with what the hall can hold
- [ ] Until a number is entered, the estimate counts 100 guests and says so
- [ ] More diets than guests is not accepted

Plan: [Guests without names](../PLAN.md#guests-without-names)

![Demo: couple guests](img/couple-guests.png)

## M2-10 Step: extras

`P0` `ui` · Size M · After [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum), [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event)

The list of extras with a quantity, an option or "price from the venue" where needed.

Done when:

- [ ] Per-person extras also show the total for this party
- [ ] Extras meant only for weddings are hidden for smaller events
- [ ] An extra without a price says "do wyceny", not 0 zł

![Demo: couple extras](img/couple-extras.png)

## M2-11 Step: rooms

`P1` `ui` · Size S · After [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum), [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event)

Number of rooms of each type.

Done when:

- [ ] No more rooms can be chosen than are free
- [ ] Price per night and what it includes are shown

![Demo: couple rooms](img/couple-rooms.png)

## M2-12 Step: summary

`P0` `ui` · Size M · After [M2-07](M2-sample-data.md#m2-07-step-date-and-hall), [M2-08](M2-sample-data.md#m2-08-step-menu), [M2-09](M2-sample-data.md#m2-09-step-guests-and-diets), [M2-10](M2-sample-data.md#m2-10-step-extras)

Everything chosen, the instalments, contact details and what happens next.

Done when:

- [ ] Every line has "Zmień", and "Gotowe" returns to the summary
- [ ] What is still missing is listed but does not stop the couple from sending
- [ ] It says clearly that a request is not a contract

![Demo: couple summary](img/couple-summary.png)

![Demo: couple sent](img/couple-sent.png)

## M2-13 Estimate always in view

`P0` `ui` · Size S · After [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event), [M1-08](M1-empty-screens.md#m1-08-couples-frame)

The estimate at the side and in the bottom bar.

Done when:

- [ ] It updates with every change
- [ ] Nothing is shown until there is something to count
- [ ] When the venue hides prices, no price appears anywhere

![Demo: couple extras](img/couple-extras.png)

## M2-14 Calendar of the year

`P0` `ui` · Size L · After [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum), [M2-05](M2-sample-data.md#m2-05-rules-free-dates)

Staff see each hall for the whole year, Thursday to Sunday or the full week.

Done when:

- [ ] Signed, contract sent, held, enquiry, blocked and free look different, and not only by colour
- [ ] Clicking a day shows its events in the side panel
- [ ] It can be filtered by hall
- [ ] It stays readable on a phone

Plan: [Calendar and other calendars](../PLAN.md#calendar-and-other-calendars)

![Demo: staff calendar](img/staff-calendar.png)

![Demo: staff day](img/staff-day.png)

## M2-15 Page of one wedding

`P0` `ui` · Size L · After [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum), [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event), [M2-04](M2-sample-data.md#m2-04-rules-instalments)

Everything about one event: what is agreed, guests, instalments, contract and history.

Done when:

- [ ] The most urgent thing is at the top with its button
- [ ] Each part opens in the side panel for editing
- [ ] The balance and the bill are visible without scrolling on a computer

![Demo: staff wedding](img/staff-wedding.png)

![Demo: staff menu panel](img/staff-menu-panel.png)

## M2-16 List and board of bookings

`P1` `ui` · Size M · After [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum), [M2-02](M2-sample-data.md#m2-02-one-door-to-the-data)

All bookings as a table or as columns by status.

Done when:

- [ ] The list can be filtered by status
- [ ] A card can be moved with the mouse and from the keyboard
- [ ] On a phone the table becomes a readable list

![Demo: staff list](img/staff-list.png)

![Demo: staff board](img/staff-board.png)

## M2-17 Desktop with widgets

`P1` `ui` · Size M · After [M2-14](M2-sample-data.md#m2-14-calendar-of-the-year), [M2-15](M2-sample-data.md#m2-15-page-of-one-wedding)

To-do list, hall occupancy, next events, payments due, new enquiries.

Done when:

- [ ] The to-do list is sorted by urgency and every item has a button
- [ ] All numbers come from the same rules as the other pages

Plan: [The desktop](../PLAN.md#the-desktop)

![Demo: staff desktop](img/staff-desktop.png)

## M2-18 Show it to the pilot venue

`P1` `decision` · Size S · After [M2-07](M2-sample-data.md#m2-07-step-date-and-hall), [M2-08](M2-sample-data.md#m2-08-step-menu), [M2-14](M2-sample-data.md#m2-14-calendar-of-the-year), [M2-15](M2-sample-data.md#m2-15-page-of-one-wedding), [M0-08](M0-ground.md#m0-08-find-a-pilot-venue)

The cheapest moment to change our mind is before there is a database.

Done when:

- [ ] The venue has gone through one booking on its own, while we only watch
- [ ] What confused them is written down and added as tasks
