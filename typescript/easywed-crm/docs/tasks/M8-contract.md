# M8: Contract

Choices become a contract that both sides can prove.

**Done when you can see:** sent, accepted, confirmed. The stored fingerprint matches the PDF.

[All milestones](README.md) · Previous: [M7](M7-the-couples-request.md) · Next: [M9](M9-payments.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M8-01](M8-contract.md#m8-01-lawyers-answers-in-the-product) | Lawyer's answers in the product | P0 | M |
| [M8-02](M8-contract.md#m8-02-contract-template) | Contract template | P0 | L |
| [M8-03](M8-contract.md#m8-03-what-is-missing-to-sign) | What is missing to sign | P0 | S |
| [M8-04](M8-contract.md#m8-04-freeze-and-create-the-pdf) | Freeze and create the PDF | P0 | L |
| [M8-05](M8-contract.md#m8-05-couples-start-page) | Couple's start page | P0 | M |
| [M8-06](M8-contract.md#m8-06-read-and-accept) | Read and accept | P0 | M |
| [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue) | Confirmation by the venue | P0 | M |
| [M8-08](M8-contract.md#m8-08-paper-contract) | Paper contract | P0 | M |
| [M8-09](M8-contract.md#m8-09-withdraw-and-send-again) | Withdraw and send again | P1 | S |
| [M8-10](M8-contract.md#m8-10-couples-choices-page) | Couple's choices page | P0 | M |
| [M8-11](M8-contract.md#m8-11-written-requests) | Written requests | P1 | S |
| [M8-12](M8-contract.md#m8-12-confirm-the-choices) | Confirm the choices | P1 | M |
| [M8-13](M8-contract.md#m8-13-cancelled-wedding) | Cancelled wedding | P1 | M |
| [M8-14](M8-contract.md#m8-14-test-from-sending-to-signed) | Test: from sending to signed | P0 | M |

## M8-01 Lawyer's answers in the product

`P0` `decision` `legal` · Size M · After [M0-07](M0-ground.md#m0-07-send-the-questions-to-a-lawyer)

Turn the answers into wording and rules. **No real contract before this is done.**

Done when:

- [ ] The template, the button text and the moment of conclusion are approved in writing
- [ ] Changes this makes to other tasks are entered there

Plan: [Legal points the software must respect](../PLAN.md#legal-points-the-software-must-respect)

## M8-02 Contract template

`P0` `ui` `data` · Size L · After [M3-04](M3-foundation.md#m3-04-wall-between-venues)

The venue edits its contract text with fields for names, date, hall, schedule and prices, and attaches house rules.

Done when:

- [ ] A preview with sample data
- [ ] An unknown or empty field stops the contract from being sent

Plan: [Contract](../PLAN.md#contract)

## M8-03 What is missing to sign

`P0` `ui` · Size S · After [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database)

Date, hall, package and guest estimate are required.

Done when:

- [ ] Missing things are listed with a button to each
- [ ] Extras without a price have to be priced first

![Demo: staff wedding](img/staff-wedding.png)

## M8-04 Freeze and create the PDF

`P0` `data` `contract` · Size L · After [M8-02](M8-contract.md#m8-02-contract-template), [M8-03](M8-contract.md#m8-03-what-is-missing-to-sign), [M0-05](M0-ground.md#m0-05-experiment-pdf-with-polish-characters)

Sending creates a version: data, price list, PDF and its fingerprint.

Done when:

- [ ] A version cannot be changed, also not directly in the database by staff
- [ ] The file is private and opens only for this couple and this venue
- [ ] The stored fingerprint matches the file

Plan: [Contract](../PLAN.md#contract)

## M8-05 Couple's start page

`P0` `ui` · Size M · After [M6-07](M6-meeting-with-the-couple.md#m6-07-link-for-the-couple), [M1-10](M1-empty-screens.md#m1-10-couples-own-pages-with-lorem-ipsum)

Days left, what is needed from them now, and every date in order.

Done when:

- [ ] The most urgent thing comes first
- [ ] When nothing is needed, it says so

Plan: [The couple's own pages](../PLAN.md#the-couples-own-pages)

![Demo: couple start](img/couple-start.png)

## M8-06 Read and accept

`P0` `ui` `security` · Size M · After [M8-04](M8-contract.md#m8-04-freeze-and-create-the-pdf), [M8-05](M8-contract.md#m8-05-couples-start-page), [M8-01](M8-contract.md#m8-01-lawyers-answers-in-the-product)

One partner signs in, reads and accepts.

Done when:

- [ ] The button has the wording required by law and approved by the lawyer
- [ ] We record who, when, which version and its fingerprint
- [ ] The PDF is sent by e-mail right after
- [ ] On a phone, acceptance comes after the text

Plan: [Legal points the software must respect](../PLAN.md#legal-points-the-software-must-respect)

![Demo: couple contract](img/couple-contract.png)

## M8-07 Confirmation by the venue

`P0` `ui` `data` · Size M · After [M8-06](M8-contract.md#m8-06-read-and-accept)

Staff check the contract and mark it signed.

Done when:

- [ ] The date is booked and the schedule starts in one operation, or nothing happens
- [ ] Both sides get the final PDF

Plan: [The main flow](../PLAN.md#the-main-flow)

![Demo: staff wedding](img/staff-wedding.png)

## M8-08 Paper contract

`P0` `ui` `data` · Size M · After [M8-04](M8-contract.md#m8-04-freeze-and-create-the-pdf)

Print, sign and upload the scan.

Done when:

- [ ] A scan or a phone photo is accepted
- [ ] From then on it works like an online contract
- [ ] It is clear which way the contract was signed

Plan: [With the couple at the venue](../PLAN.md#with-the-couple-at-the-venue)

## M8-09 Withdraw and send again

`P1` `ui` `data` · Size S · After [M8-06](M8-contract.md#m8-06-read-and-accept)

Changes before signing.

Done when:

- [ ] The old version can no longer be accepted and stays in the history
- [ ] Staff see what differs between versions

## M8-10 Couple's choices page

`P0` `ui` · Size M · After [M8-05](M8-contract.md#m8-05-couples-start-page), [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue)

Everything agreed, dish by dish, and what can still be changed.

Done when:

- [ ] Closed parts are plain text, not greyed-out fields
- [ ] Later choices use the prices from the contract

Plan: [The couple's own pages](../PLAN.md#the-couples-own-pages)

![Demo: couple choices](img/couple-choices.png)

## M8-11 Written requests

`P1` `ui` `data` · Size S · After [M8-10](M8-contract.md#m8-10-couples-choices-page)

What the couple can no longer change by themselves, they ask for in writing.

Done when:

- [ ] It appears on the staff to-do list
- [ ] The couple sees when it was dealt with

![Demo: couple choices](img/couple-choices.png)

## M8-12 Confirm the choices

`P1` `ui` `data` · Size M · After [M8-10](M8-contract.md#m8-10-couples-choices-page)

One confirmation of the whole list, saved as the final appendix.

Done when:

- [ ] Possible only when every dish is chosen
- [ ] Later changes need a new version accepted in the same way

Plan: [Contract](../PLAN.md#contract)

![Demo: couple choices](img/couple-choices.png)

## M8-13 Cancelled wedding

`P1` `ui` `data` · Size M · After [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue)

Record it, free the date and settle the money.

Done when:

- [ ] Nothing is deleted
- [ ] Staff decide what is returned, and the app does not guess
- [ ] The date is free again at once

## M8-14 Test: from sending to signed

`P0` `test` · Size M · After [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue), [M8-08](M8-contract.md#m8-08-paper-contract)

The end-to-end proof for this milestone, online and on paper.

Done when:

- [ ] The stored fingerprint matches the downloaded file
- [ ] A second acceptance and an old version are refused
