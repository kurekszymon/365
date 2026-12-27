# M4: Calendar and bookings

Staff run their real calendar in the app.

**Done when you can see:** a date is held, a second hold on it is refused, and the hold expires by itself.

[All milestones](README.md) · Previous: [M3](M3-foundation.md) · Next: [M5](M5-offer.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M4-01](M4-calendar-and-bookings.md#m4-01-hall-settings) | Hall settings | P0 | S |
| [M4-02](M4-calendar-and-bookings.md#m4-02-no-double-booking) | No double booking | P0 | M |
| [M4-03](M4-calendar-and-bookings.md#m4-03-calendar-from-the-database) | Calendar from the database | P0 | S |
| [M4-04](M4-calendar-and-bookings.md#m4-04-new-booking) | New booking | P0 | M |
| [M4-05](M4-calendar-and-bookings.md#m4-05-hold-a-date) | Hold a date | P0 | M |
| [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database) | Wedding page from the database | P0 | M |
| [M4-07](M4-calendar-and-bookings.md#m4-07-block-days) | Block days | P1 | S |
| [M4-08](M4-calendar-and-bookings.md#m4-08-venues-own-statuses) | Venue's own statuses | P1 | M |
| [M4-09](M4-calendar-and-bookings.md#m4-09-list-and-board-from-the-database) | List and board from the database | P1 | S |
| [M4-10](M4-calendar-and-bookings.md#m4-10-search) | Search | P1 | S |
| [M4-11](M4-calendar-and-bookings.md#m4-11-desktop-from-the-database) | Desktop from the database | P1 | M |
| [M4-12](M4-calendar-and-bookings.md#m4-12-calendar-address-for-google-and-outlook) | Calendar address for Google and Outlook | P1 | M |
| [M4-13](M4-calendar-and-bookings.md#m4-13-import-from-another-calendar) | Import from another calendar | P2 | M |
| [M4-14](M4-calendar-and-bookings.md#m4-14-test-holding-a-date) | Test: holding a date | P0 | S |

## M4-01 Hall settings

`P0` `ui` `data` · Size S · After [M3-04](M3-foundation.md#m3-04-wall-between-venues)

Name, capacity, events per day and the break between them.

Done when:

- [ ] Changes show in the calendar at once
- [ ] A hall with bookings cannot be deleted

Plan: [Weekday prices and several events a day](../PLAN.md#weekday-prices-and-several-events-a-day)

![Demo: staff offer](img/staff-offer.png)

## M4-02 No double booking

`P0` `data` `test` · Size M · After [M4-01](M4-calendar-and-bookings.md#m4-01-hall-settings), [M2-05](M2-sample-data.md#m2-05-rules-free-dates)

The database itself refuses two events in one hall at the same time, break included.

Done when:

- [ ] Two people booking the same evening at the same moment: exactly one succeeds
- [ ] The limit of events per day holds under the same test
- [ ] The answer from the database always agrees with the rules from M2
- [ ] A second-day party takes the next day too

Plan: [Weekday prices and several events a day](../PLAN.md#weekday-prices-and-several-events-a-day)

## M4-03 Calendar from the database

`P0` `ui` `data` · Size S · After [M4-02](M4-calendar-and-bookings.md#m4-02-no-double-booking), [M2-14](M2-sample-data.md#m2-14-calendar-of-the-year)

Switch the calendar from sample to real data.

Done when:

- [ ] A booking made by one person appears for another after a refresh
- [ ] A year with 200 events opens in under a second

![Demo: staff calendar](img/staff-calendar.png)

## M4-04 New booking

`P0` `ui` `data` · Size M · After [M4-02](M4-calendar-and-bookings.md#m4-02-no-double-booking), [M2-02](M2-sample-data.md#m2-02-one-door-to-the-data)

Staff write down an enquiry: client, contact, type, date, hall and number of adults.

Done when:

- [ ] It can be saved with only a name
- [ ] If the date is taken, it says so before saving
- [ ] It can lead straight into the meeting view

![Demo: staff new](img/staff-new.png)

## M4-05 Hold a date

`P0` `ui` `data` · Size M · After [M4-04](M4-calendar-and-bookings.md#m4-04-new-booking), [M3-11](M3-foundation.md#m3-11-daily-job)

Block a hall for 7 days, or as many as the venue sets.

Done when:

- [ ] A held date is shown as taken to everyone else
- [ ] It is released automatically after the last day
- [ ] Staff are warned before it expires and can extend it
- [ ] Changing the date releases the old one

Plan: [The main flow](../PLAN.md#the-main-flow)

![Demo: staff day](img/staff-day.png)

## M4-06 Wedding page from the database

`P0` `ui` `data` · Size M · After [M4-04](M4-calendar-and-bookings.md#m4-04-new-booking), [M2-15](M2-sample-data.md#m2-15-page-of-one-wedding)

Switch the wedding page to real data and save changes from it.

Done when:

- [ ] Contact, date, hall and notes can be changed
- [ ] Every change appears in the history

![Demo: staff wedding](img/staff-wedding.png)

## M4-07 Block days

`P1` `ui` `data` · Size S · After [M4-02](M4-calendar-and-bookings.md#m4-02-no-double-booking)

Repairs, holidays or private use, for one hall or all of them.

Done when:

- [ ] A range of days can be blocked and unblocked
- [ ] Days that already have a signed event are pointed out first

![Demo: staff day](img/staff-day.png)

## M4-08 Venue's own statuses

`P1` `ui` `data` · Size M · After [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database)

The venue names, orders and colours its statuses and can link each to a fact.

Done when:

- [ ] Renaming a status changes nothing about contracts or payments
- [ ] When a linked fact happens, the booking moves by itself
- [ ] Moving a card to "Podpisana" opens the confirmation, it does not sign anything
- [ ] A status in use can be deleted only after choosing another one

Plan: [Statuses](../PLAN.md#statuses)

![Demo: staff settings](img/staff-settings.png)

![Demo: staff board](img/staff-board.png)

## M4-09 List and board from the database

`P1` `ui` `data` · Size S · After [M4-08](M4-calendar-and-bookings.md#m4-08-venues-own-statuses), [M2-16](M2-sample-data.md#m2-16-list-and-board-of-bookings)

Switch both views to real data.

Done when:

- [ ] The filter stays in the address, so it can be bookmarked
- [ ] Several hundred bookings stay fast

![Demo: staff list](img/staff-list.png)

![Demo: staff board](img/staff-board.png)

## M4-10 Search

`P1` `ui` `data` · Size S · After [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database)

Find a client by name or phone, or a day by typing "14.08".

Done when:

- [ ] Works without Polish characters: "swieta" finds "święta"
- [ ] A free day offers to add a booking
- [ ] Only finds things from this venue

![Demo: staff desktop](img/staff-desktop.png)

## M4-11 Desktop from the database

`P1` `ui` `data` · Size M · After [M4-06](M4-calendar-and-bookings.md#m4-06-wedding-page-from-the-database), [M2-17](M2-sample-data.md#m2-17-desktop-with-widgets)

Real numbers in the widgets, and each person's own layout.

Done when:

- [ ] Widgets can be moved by mouse, touch and keyboard, hidden and brought back
- [ ] The layout belongs to the staff account

Plan: [The desktop](../PLAN.md#the-desktop)

![Demo: staff desktop](img/staff-desktop.png)

## M4-12 Calendar address for Google and Outlook

`P1` `data` `security` · Size M · After [M4-03](M4-calendar-and-bookings.md#m4-03-calendar-from-the-database)

A secret `.ics` address per hall and for the whole venue, plus a file to download.

Done when:

- [ ] Google and Outlook both show the bookings
- [ ] The address can be replaced, and the old one stops working
- [ ] No prices, phones or e-mails are in it, and names can be left out

Plan: [Calendar and other calendars](../PLAN.md#calendar-and-other-calendars)

![Demo: staff calendar sync](img/staff-calendar-sync.png)

## M4-13 Import from another calendar

`P2` `ui` `data` · Size M · After [M4-07](M4-calendar-and-bookings.md#m4-07-block-days), [M4-12](M4-calendar-and-bookings.md#m4-12-calendar-address-for-google-and-outlook)

Load an `.ics` file with a preview.

Done when:

- [ ] Clashes are marked before anything is saved
- [ ] Imported events become blocked days, never contracts
- [ ] Loading the same file twice adds nothing
- [ ] Repeating events are pointed out as not fully imported

Plan: [Calendar and other calendars](../PLAN.md#calendar-and-other-calendars)

![Demo: staff calendar import](img/staff-calendar-import.png)

## M4-14 Test: holding a date

`P0` `test` · Size S · After [M4-05](M4-calendar-and-bookings.md#m4-05-hold-a-date)

The end-to-end proof for this milestone.

Done when:

- [ ] Hold a date, second hold refused, hold expires after moving the clock
- [ ] A lunch and an evening are booked in one hall
