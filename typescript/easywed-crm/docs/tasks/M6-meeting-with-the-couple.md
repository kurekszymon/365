# M6: Meeting with the couple

Staff plan a wedding together with a couple at the venue.

**Done when you can see:** from an empty booking to "ready to sign" on a tablet, and the couple continues at home.

[All milestones](README.md) · Previous: [M5](M5-offer.md) · Next: [M7](M7-the-couples-request.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view) | Meeting view | P0 | M |
| [M6-02](M6-meeting-with-the-couple.md#m6-02-safe-to-show) | Safe to show | P0 | S |
| [M6-03](M6-meeting-with-the-couple.md#m6-03-saved-as-you-go) | Saved as you go | P0 | M |
| [M6-04](M6-meeting-with-the-couple.md#m6-04-hold-the-date-during-the-meeting) | Hold the date during the meeting | P0 | S |
| [M6-05](M6-meeting-with-the-couple.md#m6-05-discounts-and-extra-charges) | Discounts and extra charges | P0 | M |
| [M6-06](M6-meeting-with-the-couple.md#m6-06-type-in-the-total) | Type in the total | P1 | S |
| [M6-07](M6-meeting-with-the-couple.md#m6-07-link-for-the-couple) | Link for the couple | P0 | M |
| [M6-08](M6-meeting-with-the-couple.md#m6-08-two-people-editing-at-once) | Two people editing at once | P1 | M |
| [M6-09](M6-meeting-with-the-couple.md#m6-09-choose-the-steps) | Choose the steps | P1 | S |
| [M6-10](M6-meeting-with-the-couple.md#m6-10-venues-own-questions) | Venue's own questions | P2 | M |
| [M6-11](M6-meeting-with-the-couple.md#m6-11-test-a-whole-meeting) | Test: a whole meeting | P0 | M |

## M6-01 Meeting view

`P0` `ui` · Size M · After [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database), [M5-06](M5-offer.md#m5-06-offer-that-couples-see), [M2-12](M2-sample-data.md#m2-12-step-summary)

The walkthrough opened from a booking, without the staff menu.

Done when:

- [ ] It starts from "Tryb rozmowy z klientem" and ends back on the booking
- [ ] "Podsumowanie" is available on every step
- [ ] It works on a tablet in both directions

Plan: [With the couple at the venue](../PLAN.md#with-the-couple-at-the-venue)

![Demo: meeting](img/meeting.png)

## M6-02 Safe to show

`P0` `security` `test` · Size S · After [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view)

The screen is turned towards the couple, so nothing private may appear.

Done when:

- [ ] No names of other couples, internal notes or history
- [ ] That data is not sent to the browser at all, not only hidden
- [ ] A test checks this on every step

Plan: [With the couple at the venue](../PLAN.md#with-the-couple-at-the-venue)

## M6-03 Saved as you go

`P0` `data` · Size M · After [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view)

Every choice is saved on the server.

Done when:

- [ ] Closing the browser mid-step loses nothing
- [ ] When the connection drops it says so and does not pretend to have saved

Plan: [With the couple at the venue](../PLAN.md#with-the-couple-at-the-venue)

## M6-04 Hold the date during the meeting

`P0` `ui` · Size S · After [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view), [M4-05](M4-calendar-and-bookings.md#m4-05-hold-a-date)

One button on the date step.

Done when:

- [ ] If someone took the date a minute ago, it says so and shows what is free

## M6-05 Discounts and extra charges

`P0` `ui` `data` · Size M · After [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view), [M3-08](M3-foundation.md#m3-08-history-of-changes)

A percentage, an amount, a free extra or a custom item. Any staff member can add one.

Done when:

- [ ] Each is a separate line with a reason and the name of the person who added it
- [ ] The price list does not change
- [ ] Per cent and amount discounts together are counted in a defined order

Plan: [With the couple at the venue](../PLAN.md#with-the-couple-at-the-venue)

![Demo: staff wedding](img/staff-wedding.png)

## M6-06 Type in the total

`P1` `ui` `data` · Size S · After [M6-05](M6-meeting-with-the-couple.md#m6-05-discounts-and-extra-charges)

Staff type the total they agreed on and the app adds the difference as a line.

Done when:

- [ ] The calculated total is never overwritten
- [ ] Later guest changes still change the total correctly

Plan: [Guests who cancel, and changes to the total](../PLAN.md#guests-who-cancel-and-changes-to-the-total)

## M6-07 Link for the couple

`P0` `security` `ui` · Size M · After [M6-03](M6-meeting-with-the-couple.md#m6-03-saved-as-you-go), [M3-06](M3-foundation.md#m3-06-sign-in-with-a-code)

The couple signs in with a code and continues where the meeting ended.

Done when:

- [ ] They see only their own event
- [ ] The link alone, without the code, shows nothing private
- [ ] Staff can switch the link off

## M6-08 Two people editing at once

`P1` `data` · Size M · After [M6-07](M6-meeting-with-the-couple.md#m6-07-link-for-the-couple)

The couple at home and staff in the office.

Done when:

- [ ] The later save is stopped and shows the newer version
- [ ] Nothing is overwritten silently

Plan: [With the couple at the venue](../PLAN.md#with-the-couple-at-the-venue)

## M6-09 Choose the steps

`P1` `ui` `data` · Size S · After [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view)

The venue turns steps off, reorders them and marks them optional.

Done when:

- [ ] Date and summary cannot be turned off
- [ ] The summary shows only the steps in use

![Demo: staff settings](img/staff-settings.png)

## M6-10 Venue's own questions

`P2` `ui` `data` · Size M · After [M6-09](M6-meeting-with-the-couple.md#m6-09-choose-the-steps)

A question with a text answer or a choice, without a price.

Done when:

- [ ] Answers appear on the summary and the wedding page

## M6-11 Test: a whole meeting

`P0` `test` · Size M · After [M6-04](M6-meeting-with-the-couple.md#m6-04-hold-the-date-during-the-meeting), [M6-05](M6-meeting-with-the-couple.md#m6-05-discounts-and-extra-charges), [M6-07](M6-meeting-with-the-couple.md#m6-07-link-for-the-couple)

The end-to-end proof for this milestone, at tablet size.

Done when:

- [ ] From an empty booking to "ready to sign", then the couple continues on a phone
