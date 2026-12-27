# Tasks

142 tasks in 12 milestones, from an empty page to a product a venue can use. They follow [the plan](../PLAN.md) and the [demo](../../demo/README.md), and are written to be copied into Linear.

## The order

Screens come first, empty. Then they get sample data, then a real database, and after that one part of the product at a time.

| | Milestone | What you can see at the end | P0 | P1 | P2 |
|---|---|---|---|---|---|
| [M0](M0-ground.md) | **Ground** | A blank page at its own address, green checks, and written results of three experiments. | 6 | 2 | 1 |
| [M1](M1-empty-screens.md) | **Empty screens** | The whole product as an empty shell, on a computer and on a phone. | 10 | 3 | 0 |
| [M2](M2-sample-data.md) | **Sample data** | The same things the demo shows, in the real app: pick a date, a menu and guests, and watch the price. | 14 | 4 | 0 |
| [M3](M3-foundation.md) | **Foundation** | Two venues at two addresses. Staff sign in with a code and see only their own venue. | 8 | 5 | 0 |
| [M4](M4-calendar-and-bookings.md) | **Calendar and bookings** | A date is held, a second hold on it is refused, and the hold expires by itself. | 7 | 6 | 1 |
| [M5](M5-offer.md) | **Offer** | A real 47-page offer entered in full, with prices correct to the grosz. | 7 | 3 | 2 |
| [M6](M6-meeting-with-the-couple.md) | **Meeting with the couple** | From an empty booking to "ready to sign" on a tablet, and the couple continues at home. | 7 | 3 | 1 |
| [M7](M7-the-couples-request.md) | **The couple's request** | A stranger on a phone sends a request, and it appears on the venue's desktop. | 6 | 4 | 1 |
| [M8](M8-contract.md) | **Contract** | Sent, accepted, confirmed. The stored fingerprint matches the PDF. | 10 | 4 | 0 |
| [M9](M9-payments.md) | **Payments** | A transfer is recorded and both sides see the same balance. | 5 | 4 | 2 |
| [M10](M10-before-the-wedding.md) | **Before the wedding** | 120 signed, 107 came, 115 billed, and the last payment is correct. | 6 | 5 | 0 |
| [M11](M11-easywed.md) | **easywed** | A couple in easywed opens the walkthrough and sends its guest numbers. | 4 | 1 | 0 |

![An empty screen with lorem ipsum, the goal of M1](img/lorem-couple-menu.png)

![The same screen with sample data, the goal of M2](img/couple-menu.png)

When a venue can start using it:

- **After M4:** its calendar and enquiries.
- **After M6:** planning weddings with couples at the venue.
- **After M9:** real contracts and payments, once the lawyer has approved the documents ([M8-01](M8-contract.md#m8-01-lawyers-answers-in-the-product)).

## Labels

Priority says how a task relates to **its own milestone**:

| Label | Meaning | Count | Priority in Linear |
|---|---|---|---|
| `P0` | The milestone is not finished without it | 90 | High |
| `P1` | Belongs to the milestone, but can follow shortly after | 44 | Medium |
| `P2` | Useful. Can move to any later milestone | 8 | Low |

So a P0 in M9 is not more urgent than a P1 in M2. Work milestone by milestone, P0 first. "Urgent" in Linear stays free for things that break in real use.

| Label | Used for |
|---|---|
| `ui` | screens and controls |
| `rules` | prices, instalments, dates: pure functions with unit tests |
| `data` | database and server |
| `security` | who can see and do what |
| `infra` | hosting, e-mail, scheduled jobs |
| `contract` | the PDF and its fingerprint |
| `test` | checks and end-to-end proofs |
| `chore` | upkeep |
| `spike` | an experiment that ends with a written answer, not with finished code |
| `decision` | needs a person, not code |
| `legal` | needs the lawyer |

Size is **S**, **M** or **L**, compared with the other tasks. It is not a number of days. An L should be split if it does not fit in one reviewable pull request.

## Rules for every task

These are not repeated in each task:

- It has its own branch, and larger work is split into stacked pull requests.
- The screenshots show the layout. They were taken before the colours changed; the colours are in [Look](../PLAN.md#look).
- It is tested, and the pull request shows proof: a test, a screenshot or both.
- Screens work at 360, 720 and 1280 px, and from the keyboard.
- Text is written in Polish first and is not placed directly in components.
- New screens use the existing controls and do not add their own ([Look](../PLAN.md#look)).
- When something turns out differently than planned, `docs/PLAN.md` changes in the same pull request.
- A milestone ends with a demo and your approval before the next one starts.

## Moving to Linear

| Here | In Linear |
|---|---|
| the whole list | one project |
| M0 to M11 | project milestones |
| a task | an issue, with the text under its heading as the description |
| `P0`, `P1`, `P2` and the other labels | labels, plus the priority from the table above |
| Size S, M, L | estimate, if estimates are switched on |
| "After" | "blocked by" |
| "Done when" | checklist in the description |
| screenshots | uploaded to the issue, because links to files in this repo may not show there |

Start with M0 to M2 and add later milestones when they get close, because the screens in M2 will change some of the later tasks.

After the move, Linear holds the state of the work. These files stay as the original plan, and the last column below gets the Linear numbers, so nothing is added twice.

## Not in the list

Left out on purpose, see [Phases](../PLAN.md#phases): online payments, qualified e-signatures, invoices and KSeF, hotel system integration, booking rooms per guest, installing in a venue's own cloud. A live connection with Google and Microsoft calendars is added only if a venue really needs it.

## All tasks

| Task | | Priority | Linear |
|---|---|---|---|
| [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project) | Clean out the starter project | P0 | [EAS-2](https://linear.app/easywed/issue/EAS-2) |
| [M0-02](M0-ground.md#m0-02-unit-tests) | Unit tests | P0 | [EAS-6](https://linear.app/easywed/issue/EAS-6) |
| [M0-03](M0-ground.md#m0-03-checks-on-every-pull-request) | Checks on every pull request | P0 | [EAS-11](https://linear.app/easywed/issue/EAS-11) |
| [M0-04](M0-ground.md#m0-04-experiment-crm-addresses-next-to-easywed) | Experiment: CRM addresses next to easywed | P0 | [EAS-7](https://linear.app/easywed/issue/EAS-7) |
| [M0-05](M0-ground.md#m0-05-experiment-pdf-with-polish-characters) | Experiment: PDF with Polish characters | P0 | [EAS-8](https://linear.app/easywed/issue/EAS-8) |
| [M0-06](M0-ground.md#m0-06-experiment-a-venues-own-domain) | Experiment: a venue's own domain | P1 | [EAS-12](https://linear.app/easywed/issue/EAS-12) |
| [M0-07](M0-ground.md#m0-07-send-the-questions-to-a-lawyer) | Send the questions to a lawyer | P0 | [EAS-3](https://linear.app/easywed/issue/EAS-3) |
| [M0-08](M0-ground.md#m0-08-find-a-pilot-venue) | Find a pilot venue | P1 | [EAS-4](https://linear.app/easywed/issue/EAS-4) |
| [M0-09](M0-ground.md#m0-09-choose-the-product-name) | Choose the product name | P2 | [EAS-5](https://linear.app/easywed/issue/EAS-5) |
| [M1-01](M1-empty-screens.md#m1-01-colours-and-lettering) | Colours and lettering | P0 | [EAS-10](https://linear.app/easywed/issue/EAS-10) |
| [M1-02](M1-empty-screens.md#m1-02-all-interface-text-in-one-place) | All interface text in one place | P0 | [EAS-9](https://linear.app/easywed/issue/EAS-9) |
| [M1-03](M1-empty-screens.md#m1-03-buttons-fields-and-number-steppers) | Buttons, fields and number steppers | P0 | [EAS-13](https://linear.app/easywed/issue/EAS-13) |
| [M1-04](M1-empty-screens.md#m1-04-things-to-choose) | Things to choose | P0 | [EAS-14](https://linear.app/easywed/issue/EAS-14) |
| [M1-05](M1-empty-screens.md#m1-05-side-panel-dialog-and-undo-message) | Side panel, dialog and undo message | P1 | [EAS-16](https://linear.app/easywed/issue/EAS-16) |
| [M1-06](M1-empty-screens.md#m1-06-staff-frame) | Staff frame | P0 | [EAS-17](https://linear.app/easywed/issue/EAS-17) |
| [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum) | Staff pages with lorem ipsum | P0 | [EAS-22](https://linear.app/easywed/issue/EAS-22) |
| [M1-08](M1-empty-screens.md#m1-08-couples-frame) | Couple's frame | P0 | [EAS-18](https://linear.app/easywed/issue/EAS-18) |
| [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum) | Walkthrough with lorem ipsum | P0 | [EAS-23](https://linear.app/easywed/issue/EAS-23) |
| [M1-10](M1-empty-screens.md#m1-10-couples-own-pages-with-lorem-ipsum) | Couple's own pages with lorem ipsum | P0 | [EAS-24](https://linear.app/easywed/issue/EAS-24) |
| [M1-11](M1-empty-screens.md#m1-11-loading-empty-error-and-not-found) | Loading, empty, error and not found | P1 | [EAS-29](https://linear.app/easywed/issue/EAS-29) |
| [M1-12](M1-empty-screens.md#m1-12-page-with-all-controls) | Page with all controls | P1 | [EAS-25](https://linear.app/easywed/issue/EAS-25) |
| [M1-13](M1-empty-screens.md#m1-13-test-click-through-the-empty-product) | Test: click through the empty product | P0 | [EAS-30](https://linear.app/easywed/issue/EAS-30) |
| [M2-01](M2-sample-data.md#m2-01-sample-venue) | Sample venue | P0 | [EAS-15](https://linear.app/easywed/issue/EAS-15) |
| [M2-02](M2-sample-data.md#m2-02-one-door-to-the-data) | One door to the data | P0 | [EAS-19](https://linear.app/easywed/issue/EAS-19) |
| [M2-03](M2-sample-data.md#m2-03-rules-price-of-an-event) | Rules: price of an event | P0 | [EAS-20](https://linear.app/easywed/issue/EAS-20) |
| [M2-04](M2-sample-data.md#m2-04-rules-instalments) | Rules: instalments | P0 | [EAS-26](https://linear.app/easywed/issue/EAS-26) |
| [M2-05](M2-sample-data.md#m2-05-rules-free-dates) | Rules: free dates | P0 | [EAS-21](https://linear.app/easywed/issue/EAS-21) |
| [M2-06](M2-sample-data.md#m2-06-rules-guests-who-cancel) | Rules: guests who cancel | P0 | [EAS-27](https://linear.app/easywed/issue/EAS-27) |
| [M2-07](M2-sample-data.md#m2-07-step-date-and-hall) | Step: date and hall | P0 | [EAS-31](https://linear.app/easywed/issue/EAS-31) |
| [M2-08](M2-sample-data.md#m2-08-step-menu) | Step: menu | P0 | [EAS-32](https://linear.app/easywed/issue/EAS-32) |
| [M2-09](M2-sample-data.md#m2-09-step-guests-and-diets) | Step: guests and diets | P0 | [EAS-33](https://linear.app/easywed/issue/EAS-33) |
| [M2-10](M2-sample-data.md#m2-10-step-extras) | Step: extras | P0 | [EAS-34](https://linear.app/easywed/issue/EAS-34) |
| [M2-11](M2-sample-data.md#m2-11-step-rooms) | Step: rooms | P1 | [EAS-35](https://linear.app/easywed/issue/EAS-35) |
| [M2-12](M2-sample-data.md#m2-12-step-summary) | Step: summary | P0 | [EAS-39](https://linear.app/easywed/issue/EAS-39) |
| [M2-13](M2-sample-data.md#m2-13-estimate-always-in-view) | Estimate always in view | P0 | [EAS-28](https://linear.app/easywed/issue/EAS-28) |
| [M2-14](M2-sample-data.md#m2-14-calendar-of-the-year) | Calendar of the year | P0 | [EAS-36](https://linear.app/easywed/issue/EAS-36) |
| [M2-15](M2-sample-data.md#m2-15-page-of-one-wedding) | Page of one wedding | P0 | [EAS-37](https://linear.app/easywed/issue/EAS-37) |
| [M2-16](M2-sample-data.md#m2-16-list-and-board-of-bookings) | List and board of bookings | P1 | [EAS-38](https://linear.app/easywed/issue/EAS-38) |
| [M2-17](M2-sample-data.md#m2-17-desktop-with-widgets) | Desktop with widgets | P1 | [EAS-40](https://linear.app/easywed/issue/EAS-40) |
| [M2-18](M2-sample-data.md#m2-18-show-it-to-the-pilot-venue) | Show it to the pilot venue | P1 | [EAS-41](https://linear.app/easywed/issue/EAS-41) |
| [M3-01](M3-foundation.md#m3-01-database-project) | Database project | P0 | |
| [M3-02](M3-foundation.md#m3-02-address-decides-the-venue) | Address decides the venue | P0 | |
| [M3-03](M3-foundation.md#m3-03-venues-staff-and-roles) | Venues, staff and roles | P0 | |
| [M3-04](M3-foundation.md#m3-04-wall-between-venues) | Wall between venues | P0 | |
| [M3-05](M3-foundation.md#m3-05-sending-e-mails) | Sending e-mails | P0 | |
| [M3-06](M3-foundation.md#m3-06-sign-in-with-a-code) | Sign in with a code | P0 | |
| [M3-07](M3-foundation.md#m3-07-invite-staff) | Invite staff | P1 | |
| [M3-08](M3-foundation.md#m3-08-history-of-changes) | History of changes | P0 | |
| [M3-09](M3-foundation.md#m3-09-venues-name-phone-and-logo) | Venue's name, phone and logo | P1 | |
| [M3-10](M3-foundation.md#m3-10-setting-up-a-new-venue) | Setting up a new venue | P1 | |
| [M3-11](M3-foundation.md#m3-11-daily-job) | Daily job | P0 | |
| [M3-12](M3-foundation.md#m3-12-backups) | Backups | P1 | |
| [M3-13](M3-foundation.md#m3-13-error-reports) | Error reports | P1 | |
| [M4-01](M4-calendar-and-bookings.md#m4-01-hall-settings) | Hall settings | P0 | |
| [M4-02](M4-calendar-and-bookings.md#m4-02-no-double-booking) | No double booking | P0 | |
| [M4-03](M4-calendar-and-bookings.md#m4-03-calendar-from-the-database) | Calendar from the database | P0 | |
| [M4-04](M4-calendar-and-bookings.md#m4-04-new-booking) | New booking | P0 | |
| [M4-05](M4-calendar-and-bookings.md#m4-05-hold-a-date) | Hold a date | P0 | |
| [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database) | Wedding page from the database | P0 | |
| [M4-07](M4-calendar-and-bookings.md#m4-07-block-days) | Block days | P1 | |
| [M4-08](M4-calendar-and-bookings.md#m4-08-venues-own-statuses) | Venue's own statuses | P1 | |
| [M4-09](M4-calendar-and-bookings.md#m4-09-list-and-board-from-the-database) | List and board from the database | P1 | |
| [M4-10](M4-calendar-and-bookings.md#m4-10-search) | Search | P1 | |
| [M4-11](M4-calendar-and-bookings.md#m4-11-desktop-from-the-database) | Desktop from the database | P1 | |
| [M4-12](M4-calendar-and-bookings.md#m4-12-calendar-address-for-google-and-outlook) | Calendar address for Google and Outlook | P1 | |
| [M4-13](M4-calendar-and-bookings.md#m4-13-import-from-another-calendar) | Import from another calendar | P2 | |
| [M4-14](M4-calendar-and-bookings.md#m4-14-test-holding-a-date) | Test: holding a date | P0 | |
| [M5-01](M5-offer.md#m5-01-seasons-and-offers) | Seasons and offers | P0 | |
| [M5-02](M5-offer.md#m5-02-menus-and-dishes) | Menus and dishes | P0 | |
| [M5-03](M5-offer.md#m5-03-age-brackets-and-diets) | Age brackets and diets | P0 | |
| [M5-04](M5-offer.md#m5-04-extras) | Extras | P0 | |
| [M5-05](M5-offer.md#m5-05-rooms) | Rooms | P0 | |
| [M5-06](M5-offer.md#m5-06-offer-that-couples-see) | Offer that couples see | P0 | |
| [M5-07](M5-offer.md#m5-07-weekday-prices) | Weekday prices | P1 | |
| [M5-08](M5-offer.md#m5-08-smaller-events) | Smaller events | P1 | |
| [M5-09](M5-offer.md#m5-09-photos) | Photos | P1 | |
| [M5-10](M5-offer.md#m5-10-rooms-per-night) | Rooms per night | P2 | |
| [M5-11](M5-offer.md#m5-11-import-menus-from-easywed) | Import menus from easywed | P2 | |
| [M5-12](M5-offer.md#m5-12-enter-the-reference-offer-in-full) | Enter the reference offer in full | P0 | |
| [M6-01](M6-meeting-with-the-couple.md#m6-01-meeting-view) | Meeting view | P0 | |
| [M6-02](M6-meeting-with-the-couple.md#m6-02-safe-to-show) | Safe to show | P0 | |
| [M6-03](M6-meeting-with-the-couple.md#m6-03-saved-as-you-go) | Saved as you go | P0 | |
| [M6-04](M6-meeting-with-the-couple.md#m6-04-hold-the-date-during-the-meeting) | Hold the date during the meeting | P0 | |
| [M6-05](M6-meeting-with-the-couple.md#m6-05-discounts-and-extra-charges) | Discounts and extra charges | P0 | |
| [M6-06](M6-meeting-with-the-couple.md#m6-06-type-in-the-total) | Type in the total | P1 | |
| [M6-07](M6-meeting-with-the-couple.md#m6-07-link-for-the-couple) | Link for the couple | P0 | |
| [M6-08](M6-meeting-with-the-couple.md#m6-08-two-people-editing-at-once) | Two people editing at once | P1 | |
| [M6-09](M6-meeting-with-the-couple.md#m6-09-choose-the-steps) | Choose the steps | P1 | |
| [M6-10](M6-meeting-with-the-couple.md#m6-10-venues-own-questions) | Venue's own questions | P2 | |
| [M6-11](M6-meeting-with-the-couple.md#m6-11-test-a-whole-meeting) | Test: a whole meeting | P0 | |
| [M7-01](M7-the-couples-request.md#m7-01-public-walkthrough) | Public walkthrough | P0 | |
| [M7-02](M7-the-couples-request.md#m7-02-confirm-the-e-mail-and-send) | Confirm the e-mail and send | P0 | |
| [M7-03](M7-the-couples-request.md#m7-03-receive-the-request) | Receive the request | P0 | |
| [M7-04](M7-the-couples-request.md#m7-04-protection-against-junk) | Protection against junk | P0 | |
| [M7-05](M7-the-couples-request.md#m7-05-review-by-staff) | Review by staff | P0 | |
| [M7-06](M7-the-couples-request.md#m7-06-prices-changed-since) | Prices changed since | P1 | |
| [M7-07](M7-the-couples-request.md#m7-07-hide-prices) | Hide prices | P1 | |
| [M7-08](M7-the-couples-request.md#m7-08-messages-about-the-request) | Messages about the request | P1 | |
| [M7-09](M7-the-couples-request.md#m7-09-on-the-venues-own-website) | On the venue's own website | P1 | |
| [M7-10](M7-the-couples-request.md#m7-10-alternative-dates) | Alternative dates | P2 | |
| [M7-11](M7-the-couples-request.md#m7-11-test-request-from-a-phone) | Test: request from a phone | P0 | |
| [M8-01](M8-contract.md#m8-01-lawyers-answers-in-the-product) | Lawyer's answers in the product | P0 | |
| [M8-02](M8-contract.md#m8-02-contract-template) | Contract template | P0 | |
| [M8-03](M8-contract.md#m8-03-what-is-missing-to-sign) | What is missing to sign | P0 | |
| [M8-04](M8-contract.md#m8-04-freeze-and-create-the-pdf) | Freeze and create the PDF | P0 | |
| [M8-05](M8-contract.md#m8-05-couples-start-page) | Couple's start page | P0 | |
| [M8-06](M8-contract.md#m8-06-read-and-accept) | Read and accept | P0 | |
| [M8-07](M8-contract.md#m8-07-confirmation-by-the-venue) | Confirmation by the venue | P0 | |
| [M8-08](M8-contract.md#m8-08-paper-contract) | Paper contract | P0 | |
| [M8-09](M8-contract.md#m8-09-withdraw-and-send-again) | Withdraw and send again | P1 | |
| [M8-10](M8-contract.md#m8-10-couples-choices-page) | Couple's choices page | P0 | |
| [M8-11](M8-contract.md#m8-11-written-requests) | Written requests | P1 | |
| [M8-12](M8-contract.md#m8-12-confirm-the-choices) | Confirm the choices | P1 | |
| [M8-13](M8-contract.md#m8-13-cancelled-wedding) | Cancelled wedding | P1 | |
| [M8-14](M8-contract.md#m8-14-test-from-sending-to-signed) | Test: from sending to signed | P0 | |
| [M9-01](M9-payments.md#m9-01-schedule-settings) | Schedule settings | P0 | |
| [M9-02](M9-payments.md#m9-02-instalments-from-the-contract) | Instalments from the contract | P0 | |
| [M9-03](M9-payments.md#m9-03-record-a-transfer) | Record a transfer | P0 | |
| [M9-04](M9-payments.md#m9-04-couples-payments-page) | Couple's payments page | P0 | |
| [M9-05](M9-payments.md#m9-05-overdue-and-due-soon) | Overdue and due soon | P1 | |
| [M9-06](M9-payments.md#m9-06-reminders) | Reminders | P1 | |
| [M9-07](M9-payments.md#m9-07-refunds-and-overpayments) | Refunds and overpayments | P1 | |
| [M9-08](M9-payments.md#m9-08-weddings-at-short-notice) | Weddings at short notice | P1 | |
| [M9-09](M9-payments.md#m9-09-export-for-accounting) | Export for accounting | P2 | |
| [M9-10](M9-payments.md#m9-10-money-for-the-season) | Money for the season | P2 | |
| [M9-11](M9-payments.md#m9-11-test-a-year-of-payments) | Test: a year of payments | P0 | |
| [M10-01](M10-before-the-wedding.md#m10-01-guest-changes) | Guest changes | P0 | |
| [M10-02](M10-before-the-wedding.md#m10-02-couples-guests-page) | Couple's guests page | P0 | |
| [M10-03](M10-before-the-wedding.md#m10-03-extra-charges-after-signing) | Extra charges after signing | P0 | |
| [M10-04](M10-before-the-wedding.md#m10-04-card-for-the-kitchen) | Card for the kitchen | P0 | |
| [M10-05](M10-before-the-wedding.md#m10-05-guests-per-table) | Guests per table | P1 | |
| [M10-06](M10-before-the-wedding.md#m10-06-receive-guest-numbers-from-other-tools) | Receive guest numbers from other tools | P1 | |
| [M10-07](M10-before-the-wedding.md#m10-07-list-for-the-hotel) | List for the hotel | P1 | |
| [M10-08](M10-before-the-wedding.md#m10-08-notes-for-staff-only) | Notes for staff only | P1 | |
| [M10-09](M10-before-the-wedding.md#m10-09-final-settlement) | Final settlement | P0 | |
| [M10-10](M10-before-the-wedding.md#m10-10-delete-guest-data-after-settlement) | Delete guest data after settlement | P1 | |
| [M10-11](M10-before-the-wedding.md#m10-11-test-from-signing-to-settlement) | Test: from signing to settlement | P0 | |
| [M11-01](M11-easywed.md#m11-01-go-ahead-to-change-easywed) | Go-ahead to change easywed | P0 | |
| [M11-02](M11-easywed.md#m11-02-walkthrough-in-a-window) | Walkthrough in a window | P0 | |
| [M11-03](M11-easywed.md#m11-03-send-guest-numbers) | Send guest numbers | P0 | |
| [M11-04](M11-easywed.md#m11-04-privacy-policy) | Privacy policy | P0 | |
| [M11-05](M11-easywed.md#m11-05-retire-the-old-menu-editor) | Retire the old menu editor | P1 | |
