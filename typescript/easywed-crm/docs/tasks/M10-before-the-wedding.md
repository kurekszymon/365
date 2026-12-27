# M10: Before the wedding

Final numbers, the kitchen, the hotel and the last bill.

**Done when you can see:** 120 signed, 107 came, 115 billed, and the last payment is correct.

[All milestones](README.md) · Previous: [M9](M9-payments.md) · Next: [M11](M11-easywed.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M10-01](M10-before-the-wedding.md#m10-01-guest-changes) | Guest changes | P0 | M |
| [M10-02](M10-before-the-wedding.md#m10-02-couples-guests-page) | Couple's guests page | P0 | M |
| [M10-03](M10-before-the-wedding.md#m10-03-extra-charges-after-signing) | Extra charges after signing | P0 | M |
| [M10-04](M10-before-the-wedding.md#m10-04-card-for-the-kitchen) | Card for the kitchen | P0 | M |
| [M10-05](M10-before-the-wedding.md#m10-05-guests-per-table) | Guests per table | P1 | M |
| [M10-06](M10-before-the-wedding.md#m10-06-receive-guest-numbers-from-other-tools) | Receive guest numbers from other tools | P1 | L |
| [M10-07](M10-before-the-wedding.md#m10-07-list-for-the-hotel) | List for the hotel | P1 | S |
| [M10-08](M10-before-the-wedding.md#m10-08-notes-for-staff-only) | Notes for staff only | P1 | S |
| [M10-09](M10-before-the-wedding.md#m10-09-final-settlement) | Final settlement | P0 | M |
| [M10-10](M10-before-the-wedding.md#m10-10-delete-guest-data-after-settlement) | Delete guest data after settlement | P1 | S |
| [M10-11](M10-before-the-wedding.md#m10-11-test-from-signing-to-settlement) | Test: from signing to settlement | P0 | M |

## M10-01 Guest changes

`P0` `ui` `data` · Size M · After [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue), [M2-06](M2-sample-data.md#m2-06-rules-guests-who-cancel)

A log with expected and billed guests.

Done when:

- [ ] Staff and the couple see the same log
- [ ] The deadline decides whether the bill goes down, and staff can override it
- [ ] The 120 / 107 / 115 example matches

Plan: [Guests who cancel, and changes to the total](../PLAN.md#guests-who-cancel-and-changes-to-the-total)

![Demo: staff wedding](img/staff-wedding.png)

## M10-02 Couple's guests page

`P0` `ui` · Size M · After [M10-01](M10-before-the-wedding.md#m10-01-guest-changes), [M8-05](M8-contract.md#m8-05-couples-start-page)

The couple changes numbers and diets.

Done when:

- [ ] Before saving, they see what happens to the bill
- [ ] After the deadline it says clearly that the guest will still be paid for

Plan: [The couple's own pages](../PLAN.md#the-couples-own-pages)

![Demo: couple own guests](img/couple-own-guests.png)

## M10-03 Extra charges after signing

`P0` `ui` `data` · Size M · After [M10-01](M10-before-the-wedding.md#m10-01-guest-changes)

A charge the contract does not provide for waits for the couple.

Done when:

- [ ] It is not on the bill until they accept it
- [ ] Lowering the price works at once

Plan: [Guests who cancel, and changes to the total](../PLAN.md#guests-who-cancel-and-changes-to-the-total)

## M10-04 Card for the kitchen

`P0` `ui` · Size M · After [M8-10](M8-contract.md#m8-10-couples-choices-page)

One printable page: dishes, portions, diets and tables.

Done when:

- [ ] Fits on A4 and is readable in black and white
- [ ] It says when it was printed and which numbers it uses
- [ ] No guest names

![Demo: staff kitchen](img/staff-kitchen.png)

## M10-05 Guests per table

`P1` `ui` `data` · Size M · After [M10-02](M10-before-the-wedding.md#m10-02-couples-guests-page)

Tables with age brackets and diets, typed in by hand.

Done when:

- [ ] Totals and tables always agree, or the difference is shown

Plan: [Guests without names](../PLAN.md#guests-without-names)

![Demo: couple own guests](img/couple-own-guests.png)

## M10-06 Receive guest numbers from other tools

`P1` `data` `security` · Size L · After [M10-05](M10-before-the-wedding.md#m10-05-guests-per-table)

A private link that accepts numbers per table and seat.

Done when:

- [ ] A request with a name or any unknown field is refused
- [ ] The couple confirms before the price moves, and after the deadline staff do too
- [ ] The link works for one event only and can be switched off
- [ ] Service providers entered by hand stay as they were

Plan: [Guests without names](../PLAN.md#guests-without-names)

## M10-07 List for the hotel

`P1` `ui` · Size S · After [M8-10](M8-contract.md#m8-10-couples-choices-page)

Rooms per type and night for the reception.

Done when:

- [ ] Printable, with arrival and departure hours

## M10-08 Notes for staff only

`P1` `ui` `security` · Size S · After [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database)

Things the couple should not see.

Done when:

- [ ] They never reach the couple's browser or the meeting view

## M10-09 Final settlement

`P0` `ui` `data` · Size M · After [M10-01](M10-before-the-wedding.md#m10-01-guest-changes), [M10-03](M10-before-the-wedding.md#m10-03-extra-charges-after-signing), [M9-03](M9-payments.md#m9-03-record-a-transfer)

The final number of guests sets the final total.

Done when:

- [ ] The example ends with a last payment of 22,303.13 zł
- [ ] After settling, the total can only be changed with a correction

Plan: [Worked example](../PLAN.md#worked-example)

## M10-10 Delete guest data after settlement

`P1` `security` `legal` · Size S · After [M10-09](M10-before-the-wedding.md#m10-09-final-settlement)

Diets per seat can point to a person.

Done when:

- [ ] Details per table and seat are deleted after the period agreed with the lawyer
- [ ] Contracts and payments stay
- [ ] The couple is told about this in advance

Plan: [Guests without names](../PLAN.md#guests-without-names)

## M10-11 Test: from signing to settlement

`P0` `test` · Size M · After [M10-09](M10-before-the-wedding.md#m10-09-final-settlement)

The end-to-end proof for this milestone.

Done when:

- [ ] Both worked examples pass through the screens, not only in the rules
