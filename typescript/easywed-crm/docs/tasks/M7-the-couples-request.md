# M7: The couple's request

A couple plans on its own at home and sends a request.

**Done when you can see:** a stranger on a phone sends a request, and it appears on the venue's desktop.

[All milestones](README.md) · Previous: [M6](M6-meeting-with-the-couple.md) · Next: [M8](M8-contract.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M7-01](M7-the-couples-request.md#m7-01-public-walkthrough) | Public walkthrough | P0 | M |
| [M7-02](M7-the-couples-request.md#m7-02-confirm-the-e-mail-and-send) | Confirm the e-mail and send | P0 | M |
| [M7-03](M7-the-couples-request.md#m7-03-receive-the-request) | Receive the request | P0 | M |
| [M7-04](M7-the-couples-request.md#m7-04-protection-against-junk) | Protection against junk | P0 | S |
| [M7-05](M7-the-couples-request.md#m7-05-review-by-staff) | Review by staff | P0 | M |
| [M7-06](M7-the-couples-request.md#m7-06-prices-changed-since) | Prices changed since | P1 | S |
| [M7-07](M7-the-couples-request.md#m7-07-hide-prices) | Hide prices | P1 | S |
| [M7-08](M7-the-couples-request.md#m7-08-messages-about-the-request) | Messages about the request | P1 | S |
| [M7-09](M7-the-couples-request.md#m7-09-on-the-venues-own-website) | On the venue's own website | P1 | M |
| [M7-10](M7-the-couples-request.md#m7-10-alternative-dates) | Alternative dates | P2 | S |
| [M7-11](M7-the-couples-request.md#m7-11-test-request-from-a-phone) | Test: request from a phone | P0 | S |

## M7-01 Public walkthrough

`P0` `ui` `security` · Size M · After [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view)

The same walkthrough without signing in.

Done when:

- [ ] Shows only the published offer and whether a date is free, never who has it
- [ ] The unfinished plan is kept in the browser and survives a reload
- [ ] Our server stores nothing before sending

Plan: [Rules for requests](../PLAN.md#rules-for-requests)

![Demo: couple date](img/couple-date.png)

## M7-02 Confirm the e-mail and send

`P0` `ui` `security` · Size M · After [M7-01](M7-the-couples-request.md#m7-01-public-walkthrough), [M3-06](M3-foundation.md#m3-06-sign-in-with-a-code)

A code confirms the address, then the request is sent.

Done when:

- [ ] Sending twice creates one request
- [ ] The button and the text say that this is not a contract yet

Plan: [Rules for requests](../PLAN.md#rules-for-requests)

![Demo: couple summary](img/couple-summary.png)

![Demo: couple sent](img/couple-sent.png)

## M7-03 Receive the request

`P0` `data` `security` · Size M · After [M7-02](M7-the-couples-request.md#m7-02-confirm-the-e-mail-and-send), [M5-06](M5-offer.md#m5-06-offer-that-couples-see)

Store the request exactly as it came and calculate the price again.

Done when:

- [ ] A changed price in the request has no effect
- [ ] Unknown or impossible choices are refused with a clear message
- [ ] The original request is kept

Plan: [Rules for requests](../PLAN.md#rules-for-requests)

## M7-04 Protection against junk

`P0` `security` · Size S · After [M7-03](M7-the-couples-request.md#m7-03-receive-the-request)

The page is public, so it will be tried by robots.

Done when:

- [ ] Limits per address and per e-mail
- [ ] A normal couple never notices them

## M7-05 Review by staff

`P0` `ui` · Size M · After [M7-03](M7-the-couples-request.md#m7-03-receive-the-request)

Staff see the choices, the estimate and whether the hall is free, then accept, change or decline.

Done when:

- [ ] Accepting can hold the date in the same step
- [ ] Declining sends a message the staff can edit first

Plan: [The main flow](../PLAN.md#the-main-flow)

![Demo: staff wedding](img/staff-wedding.png)

![Demo: staff desktop](img/staff-desktop.png)

## M7-06 Prices changed since

`P1` `ui` · Size S · After [M7-05](M7-the-couples-request.md#m7-05-review-by-staff)

The request was based on an older offer.

Done when:

- [ ] Staff see the old and the new price side by side and choose

Plan: [Rules for requests](../PLAN.md#rules-for-requests)

## M7-07 Hide prices

`P1` `ui` `data` · Size S · After [M7-01](M7-the-couples-request.md#m7-01-public-walkthrough)

A venue can hide prices until it replies.

Done when:

- [ ] No price is sent to the browser, not even in hidden data
- [ ] The couple is told when they will see the price

## M7-08 Messages about the request

`P1` `ui` · Size S · After [M7-05](M7-the-couples-request.md#m7-05-review-by-staff), [M3-05](M3-foundation.md#m3-05-sending-e-mails)

Received, accepted, declined.

Done when:

- [ ] The couple gets a copy of what they sent
- [ ] Replies go to the venue, not to us

## M7-09 On the venue's own website

`P1` `ui` `security` · Size M · After [M7-01](M7-the-couples-request.md#m7-01-public-walkthrough)

A snippet the venue pastes into its page.

Done when:

- [ ] Works in a blank test page on another domain, on a phone too
- [ ] Only addresses the venue has listed can embed it
- [ ] Signing a contract always opens on the CRM's own page

Plan: [How easywed plugs in later](../PLAN.md#how-easywed-plugs-in-later)

## M7-10 Alternative dates

`P2` `ui` `data` · Size S · After [M7-02](M7-the-couples-request.md#m7-02-confirm-the-e-mail-and-send)

"This date, or one of these."

Done when:

- [ ] Staff see at once which of them are free

Plan: [The offer walkthrough](../PLAN.md#the-offer-walkthrough)

## M7-11 Test: request from a phone

`P0` `test` · Size S · After [M7-05](M7-the-couples-request.md#m7-05-review-by-staff)

The end-to-end proof for this milestone.

Done when:

- [ ] Sent from a phone, reviewed on a computer, date held
- [ ] The same from the blank test page
