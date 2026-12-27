# M1: Empty screens

Every page exists and can be clicked through, with lorem ipsum instead of content.

**Done when you can see:** the whole product as an empty shell, on a computer and on a phone.

[All milestones](README.md) · Previous: [M0](M0-ground.md) · Next: [M2](M2-sample-data.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M1-01](M1-empty-screens.md#m1-01-colours-and-lettering) | Colours and lettering | P0 | S |
| [M1-02](M1-empty-screens.md#m1-02-all-interface-text-in-one-place) | All interface text in one place | P0 | S |
| [M1-03](M1-empty-screens.md#m1-03-buttons-fields-and-number-steppers) | Buttons, fields and number steppers | P0 | M |
| [M1-04](M1-empty-screens.md#m1-04-things-to-choose) | Things to choose | P0 | M |
| [M1-05](M1-empty-screens.md#m1-05-side-panel-dialog-and-undo-message) | Side panel, dialog and undo message | P1 | M |
| [M1-06](M1-empty-screens.md#m1-06-staff-frame) | Staff frame | P0 | M |
| [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum) | Staff pages with lorem ipsum | P0 | M |
| [M1-08](M1-empty-screens.md#m1-08-couples-frame) | Couple's frame | P0 | M |
| [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum) | Walkthrough with lorem ipsum | P0 | M |
| [M1-10](M1-empty-screens.md#m1-10-couples-own-pages-with-lorem-ipsum) | Couple's own pages with lorem ipsum | P0 | S |
| [M1-11](M1-empty-screens.md#m1-11-loading-empty-error-and-not-found) | Loading, empty, error and not found | P1 | S |
| [M1-12](M1-empty-screens.md#m1-12-page-with-all-controls) | Page with all controls | P1 | S |
| [M1-13](M1-empty-screens.md#m1-13-test-click-through-the-empty-product) | Test: click through the empty product | P0 | S |

## M1-01 Colours and lettering

`P0` `ui` · Size S · After [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project)

Put the palette and typefaces from the plan into Tailwind as named values. One look, no dark version.

Done when:

- [ ] White, grey-green, dark, green, the three booking colours and red are the only colours, each named by its use
- [ ] Libre Franklin, Archivo Narrow and Sofia Sans Extra Condensed are served from our own address, with Polish characters
- [ ] The page looks the same when the computer is set to dark mode
- [ ] All text and background pairs reach a contrast of 4.5

Plan: [Look](../PLAN.md#look)

![Demo: staff desktop](img/staff-desktop.png)

![Demo: couple date](img/couple-date.png)

## M1-02 All interface text in one place

`P0` `ui` · Size S · After [M0-01](M0-ground.md#m0-01-clean-out-the-starter-project)

The plan calls for Polish and English. Adding this after the screens are built would mean touching every one of them.

Done when:

- [ ] No interface text sits directly in a component
- [ ] A missing translation fails the type check
- [ ] Polish is written first, not translated from English
- [ ] Plurals work: 1 gość, 2 gości, 5 gości; 1 sobota, 2 soboty, 5 sobót

## M1-03 Buttons, fields and number steppers

`P0` `ui` · Size M · After [M1-01](M1-empty-screens.md#m1-01-colours-and-lettering)

The two action buttons, all form fields, and the minus/field/plus control.

Done when:

- [ ] Only two kinds of button exist: green for the main action, pale with a border for the rest
- [ ] Fields show label, help, error and disabled states
- [ ] Everything can be used from the keyboard with a visible focus
- [ ] Touch targets are at least 44 px on a phone

Plan: [Look](../PLAN.md#look)

![Demo: couple guests](img/couple-guests.png)

## M1-04 Things to choose

`P0` `ui` · Size M · After [M1-01](M1-empty-screens.md#m1-01-colours-and-lettering)

The large block (halls, menus), the row (extras, dishes), the photo tile and the short words (days, types). All follow one rule: green text can be chosen, solid green with white text is chosen.

Done when:

- [ ] Each of the four has available, chosen, unavailable and focused states
- [ ] Screen readers announce what is chosen
- [ ] A test compares the chosen state of all four and they match

Plan: [Look](../PLAN.md#look)

![Demo: couple menu](img/couple-menu.png)

![Demo: couple extras](img/couple-extras.png)

## M1-05 Side panel, dialog and undo message

`P1` `ui` · Size M · After [M1-03](M1-empty-screens.md#m1-03-buttons-fields-and-number-steppers)

Staff edit in a side panel, confirm in a dialog and see a short message with "Cofnij".

Done when:

- [ ] Focus goes into the panel or dialog and returns when it closes
- [ ] Escape closes it
- [ ] The page behind does not scroll
- [ ] The undo message can be reached from the keyboard

![Demo: staff new](img/staff-new.png)

![Demo: staff kitchen](img/staff-kitchen.png)

## M1-06 Staff frame

`P0` `ui` · Size M · After [M1-02](M1-empty-screens.md#m1-02-all-interface-text-in-one-place), [M1-03](M1-empty-screens.md#m1-03-buttons-fields-and-number-steppers)

Top bar with Pulpit, Kalendarz, Rezerwacje, Oferta and Ustawienia, the search field and "Nowa rezerwacja".

Done when:

- [ ] Every menu item opens its own address and is marked as current
- [ ] The browser's back button works
- [ ] The menu stays usable at 360 px

![Target with lorem ipsum: staff desktop](img/lorem-staff-desktop.png)

## M1-07 Staff pages with lorem ipsum

`P0` `ui` · Size M · After [M1-06](M1-empty-screens.md#m1-06-staff-frame)

The six staff pages with their final layout and placeholder text: desktop, calendar, bookings, one wedding, offer, settings.

Done when:

- [ ] Each page has its real sections and headings, filled with lorem ipsum
- [ ] One wedding has its own address
- [ ] Nothing depends on data yet

![Target with lorem ipsum: staff desktop](img/lorem-staff-desktop.png)

![Target with lorem ipsum: staff wedding](img/lorem-staff-wedding.png)

## M1-08 Couple's frame

`P0` `ui` · Size M · After [M1-02](M1-empty-screens.md#m1-02-all-interface-text-in-one-place), [M1-03](M1-empty-screens.md#m1-03-buttons-fields-and-number-steppers)

Venue name and phone at the top, a large heading, the estimate at the side and the bar at the bottom.

Done when:

- [ ] "Wstecz" is at the bottom left, the main button at the bottom right
- [ ] The estimate moves below the content on a phone
- [ ] The page carries the venue's name, not ours

![Target with lorem ipsum: couple start](img/lorem-couple-start.png)

## M1-09 Walkthrough with lorem ipsum

`P0` `ui` · Size M · After [M1-04](M1-empty-screens.md#m1-04-things-to-choose), [M1-08](M1-empty-screens.md#m1-08-couples-frame)

Six empty steps: date, menu, guests, extras, rooms, summary.

Done when:

- [ ] "Dalej" and "Wstecz" lead through all six, and the browser's back button does the same
- [ ] "Zmień" on the summary opens a step, and "Gotowe" returns to the summary
- [ ] There is no step bar

Plan: [The offer walkthrough](../PLAN.md#the-offer-walkthrough)

![Target with lorem ipsum: couple date](img/lorem-couple-date.png)

![Target with lorem ipsum: couple menu](img/lorem-couple-menu.png)

## M1-10 Couple's own pages with lorem ipsum

`P0` `ui` · Size S · After [M1-08](M1-empty-screens.md#m1-08-couples-frame)

Start, choices, guests, payments and contract.

Done when:

- [ ] All five open from the menu and have their final layout

Plan: [The couple's own pages](../PLAN.md#the-couples-own-pages)

![Target with lorem ipsum: couple start](img/lorem-couple-start.png)

## M1-11 Loading, empty, error and not found

`P1` `ui` · Size S · After [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum), [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum)

What people see when there is nothing to show yet or something failed.

Done when:

- [ ] Each has one shared design and a sentence that says what to do next
- [ ] An unknown address shows "not found" with a way back

## M1-12 Page with all controls

`P1` `ui` `test` · Size S · After [M1-04](M1-empty-screens.md#m1-04-things-to-choose), [M1-05](M1-empty-screens.md#m1-05-side-panel-dialog-and-undo-message)

One internal page with every control in every state, to compare against while building.

Done when:

- [ ] Available in development only
- [ ] A new control has to be added here first

## M1-13 Test: click through the empty product

`P0` `test` · Size S · After [M1-07](M1-empty-screens.md#m1-07-staff-pages-with-lorem-ipsum), [M1-09](M1-empty-screens.md#m1-09-walkthrough-with-lorem-ipsum), [M1-10](M1-empty-screens.md#m1-10-couples-own-pages-with-lorem-ipsum)

The first real end-to-end test, on a computer and on a phone.

Done when:

- [ ] Every page opens by clicking, not by typing its address
- [ ] No page scrolls sideways at 360, 720 and 1280 px
- [ ] No errors appear in the console

![Demo: phone](img/phone.png)
