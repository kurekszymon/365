# M5: Offer

The venue enters its halls, menus, extras and rooms and sets prices.

**Done when you can see:** a real 47-page offer entered in full, with prices correct to the grosz.

[All milestones](README.md) · Previous: [M4](M4-calendar-and-bookings.md) · Next: [M6](M6-meeting-with-the-couple.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M5-01](M5-offer.md#m5-01-seasons-and-offers) | Seasons and offers | P0 | M |
| [M5-02](M5-offer.md#m5-02-menus-and-dishes) | Menus and dishes | P0 | L |
| [M5-03](M5-offer.md#m5-03-age-brackets-and-diets) | Age brackets and diets | P0 | S |
| [M5-04](M5-offer.md#m5-04-extras) | Extras | P0 | M |
| [M5-05](M5-offer.md#m5-05-rooms) | Rooms | P0 | S |
| [M5-06](M5-offer.md#m5-06-offer-that-couples-see) | Offer that couples see | P0 | M |
| [M5-07](M5-offer.md#m5-07-weekday-prices) | Weekday prices | P1 | S |
| [M5-08](M5-offer.md#m5-08-smaller-events) | Smaller events | P1 | M |
| [M5-09](M5-offer.md#m5-09-photos) | Photos | P1 | M |
| [M5-10](M5-offer.md#m5-10-rooms-per-night) | Rooms per night | P2 | S |
| [M5-11](M5-offer.md#m5-11-import-menus-from-easywed) | Import menus from easywed | P2 | S |
| [M5-12](M5-offer.md#m5-12-enter-the-reference-offer-in-full) | Enter the reference offer in full | P0 | M |

## M5-01 Seasons and offers

`P0` `data` · Size M · After [M3-04](M3-foundation.md#m3-04-wall-between-venues)

A separate price list per year, and a separate offer for weddings and smaller events.

Done when:

- [ ] Changing 2027 prices does not touch a 2026 contract
- [ ] A new season can start as a copy of the last one

Plan: [Offer and pricing](../PLAN.md#offer-and-pricing), [Smaller events](../PLAN.md#smaller-events)

## M5-02 Menus and dishes

`P0` `ui` `data` · Size L · After [M5-01](M5-offer.md#m5-01-seasons-and-offers)

Packages, courses with "choose 5", and dishes with an optional season.

Done when:

- [ ] Packages, courses and dishes can be added, renamed, reordered and removed
- [ ] A course cannot ask for more dishes than it has
- [ ] A dish used in a signed contract stays readable there

Plan: [Offer and pricing](../PLAN.md#offer-and-pricing)

![Demo: staff offer](img/staff-offer.png)

## M5-03 Age brackets and diets

`P0` `ui` `data` · Size S · After [M5-01](M5-offer.md#m5-01-seasons-and-offers)

Who pays what share of the menu, and which diets the kitchen handles.

Done when:

- [ ] Percentages can be set per bracket
- [ ] Brackets do not overlap: a three-year-old belongs to exactly one

Plan: [Offer and pricing](../PLAN.md#offer-and-pricing)

![Demo: staff offer](img/staff-offer.png)

## M5-04 Extras

`P0` `ui` `data` · Size M · After [M5-01](M5-offer.md#m5-01-seasons-and-offers), [M5-03](M5-offer.md#m5-03-age-brackets-and-diets)

Six ways of pricing, from "per person" to "quoted by staff".

Done when:

- [ ] Every kind from the plan can be entered without help
- [ ] A preview shows the price for a sample party
- [ ] Prices by headcount and by hall can be combined

Plan: [Offer and pricing](../PLAN.md#offer-and-pricing)

![Demo: staff offer](img/staff-offer.png)

## M5-05 Rooms

`P0` `ui` `data` · Size S · After [M5-01](M5-offer.md#m5-01-seasons-and-offers)

Room types with number and price per night.

Done when:

- [ ] The number of free rooms takes other events that night into account

![Demo: staff offer](img/staff-offer.png)

## M5-06 Offer that couples see

`P0` `data` · Size M · After [M5-02](M5-offer.md#m5-02-menus-and-dishes), [M5-04](M5-offer.md#m5-04-extras), [M5-05](M5-offer.md#m5-05-rooms)

Publishing freezes a numbered version, so a request always says which prices it was based on.

Done when:

- [ ] Unpublished changes are visible only to staff
- [ ] Older versions stay readable and cannot be changed

Plan: [Rules for requests](../PLAN.md#rules-for-requests)

## M5-07 Weekday prices

`P1` `ui` `data` · Size S · After [M5-02](M5-offer.md#m5-02-menus-and-dishes)

A percentage up or down per weekday, for menu packages only.

Done when:

- [ ] It shows as its own line on the bill
- [ ] The date wall shows it next to the weekday

Plan: [Weekday prices and several events a day](../PLAN.md#weekday-prices-and-several-events-a-day)

![Demo: staff offer](img/staff-offer.png)

## M5-08 Smaller events

`P1` `ui` `data` · Size M · After [M5-02](M5-offer.md#m5-02-menus-and-dishes)

Christenings, communions and anniversaries with their own packages, hours, instalments and deadlines.

Done when:

- [ ] The venue decides which types of event use which offer
- [ ] Changing the type warns before it clears the package and dishes

Plan: [Smaller events](../PLAN.md#smaller-events)

![Demo: staff offer](img/staff-offer.png)

## M5-09 Photos

`P1` `ui` `infra` · Size M · After [M5-02](M5-offer.md#m5-02-menus-and-dishes)

Optional photos of dishes, halls and rooms.

Done when:

- [ ] Photos are resized and location data is removed
- [ ] A photo taken on a phone can be uploaded directly
- [ ] Removing a photo leaves no gap in the design

![Demo: couple menu](img/couple-menu.png)

## M5-10 Rooms per night

`P2` `ui` `data` · Size S · After [M5-05](M5-offer.md#m5-05-rooms)

Staff lower the number of free rooms on nights with other hotel guests.

Done when:

- [ ] The walkthrough shows the lowered number

## M5-11 Import menus from easywed

`P2` `data` · Size S · After [M5-02](M5-offer.md#m5-02-menus-and-dishes)

**Not needed any more:** easywed's menu editor was never released, so there are no menus to import. Kept until you confirm dropping it.

A one-off script that only reads from easywed. easywed itself is not changed.

Done when:

- [ ] The result is shown before saving
- [ ] Nothing in easywed is written to

Plan: [Reused from easywed](../PLAN.md#reused-from-easywed)

## M5-12 Enter the reference offer in full

`P0` `test` · Size M · After [M5-06](M5-offer.md#m5-06-offer-that-couples-see)

The proof for this milestone: the Bagatelka 2026 offer, typed in through the screens.

Done when:

- [ ] Everything in `docs/offer-2026.md` is entered, or listed as not possible with a reason
- [ ] The worked example matches to the grosz
- [ ] Whatever was slow or annoying to enter becomes a task

Plan: [Worked example](../PLAN.md#worked-example)
