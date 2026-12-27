# M9: Payments

Everyone knows what is due, when, and what has arrived.

**Done when you can see:** a transfer is recorded and both sides see the same balance.

[All milestones](README.md) · Previous: [M8](M8-contract.md) · Next: [M10](M10-before-the-wedding.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M9-01](M9-payments.md#m9-01-schedule-settings) | Schedule settings | P0 | M |
| [M9-02](M9-payments.md#m9-02-instalments-from-the-contract) | Instalments from the contract | P0 | M |
| [M9-03](M9-payments.md#m9-03-record-a-transfer) | Record a transfer | P0 | M |
| [M9-04](M9-payments.md#m9-04-couples-payments-page) | Couple's payments page | P0 | M |
| [M9-05](M9-payments.md#m9-05-overdue-and-due-soon) | Overdue and due soon | P1 | S |
| [M9-06](M9-payments.md#m9-06-reminders) | Reminders | P1 | M |
| [M9-07](M9-payments.md#m9-07-refunds-and-overpayments) | Refunds and overpayments | P1 | S |
| [M9-08](M9-payments.md#m9-08-weddings-at-short-notice) | Weddings at short notice | P1 | S |
| [M9-09](M9-payments.md#m9-09-export-for-accounting) | Export for accounting | P2 | S |
| [M9-10](M9-payments.md#m9-10-money-for-the-season) | Money for the season | P2 | S |
| [M9-11](M9-payments.md#m9-11-test-a-year-of-payments) | Test: a year of payments | P0 | M |

## M9-01 Schedule settings

`P0` `ui` `data` · Size M · After [M3-04](M3-foundation.md#m3-04-wall-between-venues), [M2-04](M2-sample-data.md#m2-04-rules-instalments)

The venue builds its schedule from any number of instalments.

Done when:

- [ ] Exactly one instalment is "the rest", and it is last
- [ ] A preview for a sample event
- [ ] Separate schedules for weddings and smaller events

Plan: [Payment schedule](../PLAN.md#payment-schedule)

![Demo: staff settings](img/staff-settings.png)

## M9-02 Instalments from the contract

`P0` `data` · Size M · After [M9-01](M9-payments.md#m9-01-schedule-settings), [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue), [M3-11](M3-foundation.md#m3-11-daily-job)

Create the instalments at signing and fix percentages 14 days before they are due.

Done when:

- [ ] The worked example matches to the grosz
- [ ] Paid instalments never change, and the last one takes the difference
- [ ] The couple is told when an amount is fixed

Plan: [Payment schedule](../PLAN.md#payment-schedule)

## M9-03 Record a transfer

`P0` `ui` `data` · Size M · After [M9-02](M9-payments.md#m9-02-instalments-from-the-contract)

Staff enter the amount and the date.

Done when:

- [ ] Part of an instalment, and one transfer for two instalments, both work
- [ ] A mistake is corrected with a new entry
- [ ] "Paid" and "overdue" are always calculated

![Demo: staff payment panel](img/staff-payment-panel.png)

## M9-04 Couple's payments page

`P0` `ui` · Size M · After [M9-02](M9-payments.md#m9-02-instalments-from-the-contract)

The next payment with everything needed for the transfer, then the whole schedule.

Done when:

- [ ] Account number, title and amount can be copied
- [ ] A forecast is marked as one
- [ ] The account number can be changed only by the owner, and the change is in the history

Plan: [The couple's own pages](../PLAN.md#the-couples-own-pages)

![Demo: couple payments](img/couple-payments.png)

## M9-05 Overdue and due soon

`P1` `ui` · Size S · After [M9-03](M9-payments.md#m9-03-record-a-transfer), [M4-11](M4-calendar-and-bookings.md#m4-11-desktop-from-the-database)

On the staff desktop and on the wedding page.

Done when:

- [ ] Overdue payments are at the top of the to-do list
- [ ] The total due in the next 30 days is correct

![Demo: staff desktop](img/staff-desktop.png)

## M9-06 Reminders

`P1` `ui` `infra` · Size M · After [M9-02](M9-payments.md#m9-02-instalments-from-the-contract), [M3-05](M3-foundation.md#m3-05-sending-e-mails)

E-mails before the date and after it has passed.

Done when:

- [ ] The venue decides when, and can turn them off for one couple
- [ ] Nobody gets a reminder for something already paid
- [ ] Each is sent once

## M9-07 Refunds and overpayments

`P1` `ui` `data` · Size S · After [M9-03](M9-payments.md#m9-03-record-a-transfer)

When the total drops below what was paid.

Done when:

- [ ] The amount to return is shown and a refund can be recorded

Plan: [Guests who cancel, and changes to the total](../PLAN.md#guests-who-cancel-and-changes-to-the-total)

## M9-08 Weddings at short notice

`P1` `rules` `test` · Size S · After [M9-02](M9-payments.md#m9-02-instalments-from-the-contract)

Dates that have already passed when the contract is signed.

Done when:

- [ ] Those instalments are due 7 days after signing
- [ ] This is said in the contract

Plan: [Payment schedule](../PLAN.md#payment-schedule)

## M9-09 Export for accounting

`P2` `data` · Size S · After [M9-03](M9-payments.md#m9-03-record-a-transfer)

A list of payments for a chosen period.

Done when:

- [ ] Opens in Excel with Polish characters and correct amounts

## M9-10 Money for the season

`P2` `ui` · Size S · After [M9-05](M9-payments.md#m9-05-overdue-and-due-soon)

Contracts and payments per month on the desktop.

Done when:

- [ ] The totals agree with the list of bookings

![Demo: staff desktop](img/staff-desktop.png)

## M9-11 Test: a year of payments

`P0` `test` · Size M · After [M9-03](M9-payments.md#m9-03-record-a-transfer)

The end-to-end proof for this milestone.

Done when:

- [ ] Partial, late, too large and returned payments, moving the clock through the whole schedule
