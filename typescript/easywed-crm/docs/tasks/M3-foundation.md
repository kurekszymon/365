# M3: Foundation

A real database, sign-in, and a wall between venues.

**Done when you can see:** two venues at two addresses. Staff sign in with a code and see only their own venue.

[All milestones](README.md) · Previous: [M2](M2-sample-data.md) · Next: [M4](M4-calendar-and-bookings.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M3-01](M3-foundation.md#m3-01-database-project) | Database project | P0 | S |
| [M3-02](M3-foundation.md#m3-02-address-decides-the-venue) | Address decides the venue | P0 | M |
| [M3-03](M3-foundation.md#m3-03-venues-staff-and-roles) | Venues, staff and roles | P0 | M |
| [M3-04](M3-foundation.md#m3-04-wall-between-venues) | Wall between venues | P0 | M |
| [M3-05](M3-foundation.md#m3-05-sending-e-mails) | Sending e-mails | P0 | S |
| [M3-06](M3-foundation.md#m3-06-sign-in-with-a-code) | Sign in with a code | P0 | M |
| [M3-07](M3-foundation.md#m3-07-invite-staff) | Invite staff | P1 | S |
| [M3-08](M3-foundation.md#m3-08-history-of-changes) | History of changes | P0 | S |
| [M3-09](M3-foundation.md#m3-09-venues-name-phone-and-logo) | Venue's name, phone and logo | P1 | S |
| [M3-10](M3-foundation.md#m3-10-setting-up-a-new-venue) | Setting up a new venue | P1 | S |
| [M3-11](M3-foundation.md#m3-11-daily-job) | Daily job | P0 | S |
| [M3-12](M3-foundation.md#m3-12-backups) | Backups | P1 | S |
| [M3-13](M3-foundation.md#m3-13-error-reports) | Error reports | P1 | S |

## M3-01 Database project

`P0` `data` `infra` · Size S · After [M0-03](M0-ground.md#m0-03-checks-on-every-pull-request)

A new Supabase project in the EU, separate from easywed. **Ask before creating it, because it may cost money.**

Done when:

- [ ] Changes to the database are files in the repo and run on an empty copy without errors
- [ ] It runs locally next to easywed without port clashes
- [ ] No secret is in the repo

Plan: [Architecture](../PLAN.md#architecture)

## M3-02 Address decides the venue

`P0` `data` `infra` · Size M · After [M3-01](M3-foundation.md#m3-01-database-project), [M0-04](M0-ground.md#m0-04-experiment-crm-addresses-next-to-easywed)

The address in the browser is matched to one venue, on the server.

Done when:

- [ ] Two addresses show two venues
- [ ] An unknown address shows "not found" and reveals nothing
- [ ] The browser cannot choose the venue by sending its id

Plan: [Architecture](../PLAN.md#architecture)

## M3-03 Venues, staff and roles

`P0` `data` `security` · Size M · After [M3-01](M3-foundation.md#m3-01-database-project)

Venues, their addresses and their members, with the roles owner and staff.

Done when:

- [ ] One person can belong to several venues
- [ ] A venue always has at least one owner

Plan: [Tables](../PLAN.md#tables)

## M3-04 Wall between venues

`P0` `security` `test` · Size M · After [M3-03](M3-foundation.md#m3-03-venues-staff-and-roles)

Database rules that let people see only their own venue, and tests that try to get around them.

Done when:

- [ ] For every table: venue A cannot read, add, change or delete anything of venue B
- [ ] Without signing in, nothing private can be read
- [ ] A new table without rules fails the checks

Plan: [Tables](../PLAN.md#tables)

## M3-05 Sending e-mails

`P0` `infra` · Size S · After [M3-01](M3-foundation.md#m3-01-database-project)

Choose a provider and send the first message. **Ask before opening an account.**

Done when:

- [ ] Messages arrive in Gmail and Outlook and are not marked as spam
- [ ] The venue's name is in the sender
- [ ] Tests never send real messages

## M3-06 Sign in with a code

`P0` `security` · Size M · After [M3-03](M3-foundation.md#m3-03-venues-staff-and-roles), [M3-05](M3-foundation.md#m3-05-sending-e-mails)

Staff and couples sign in with a code sent by e-mail. No passwords.

Done when:

- [ ] The code expires, works once and has a limit on attempts
- [ ] The message does not reveal whether an address has an account
- [ ] Sign-in works on every venue address
- [ ] Staff pages send signed-out people to sign-in and then back

Plan: [Architecture](../PLAN.md#architecture)

## M3-07 Invite staff

`P1` `ui` `security` · Size S · After [M3-06](M3-foundation.md#m3-06-sign-in-with-a-code)

The owner adds and removes people.

Done when:

- [ ] An invited person signs in and sees the venue
- [ ] A removed person loses access at once

## M3-08 History of changes

`P0` `data` · Size S · After [M3-03](M3-foundation.md#m3-03-venues-staff-and-roles)

Any staff member can change the price, so every change records who did it and when.

Done when:

- [ ] An entry is written together with the change, never without it
- [ ] Entries cannot be edited or deleted
- [ ] It holds no unnecessary personal data

Plan: [Tables](../PLAN.md#tables)

## M3-09 Venue's name, phone and logo

`P1` `ui` · Size S · After [M3-02](M3-foundation.md#m3-02-address-decides-the-venue)

Couples see the venue, not us.

Done when:

- [ ] Name, phone and logo appear on the couple's pages and in e-mails
- [ ] Uploaded files are checked for type and size

Plan: [Look](../PLAN.md#look)

## M3-10 Setting up a new venue

`P1` `infra` · Size S · After [M3-02](M3-foundation.md#m3-02-address-decides-the-venue), [M3-03](M3-foundation.md#m3-03-venues-staff-and-roles)

One command for us that creates a venue with its address, owner and starting statuses.

Done when:

- [ ] A new venue is ready without editing the database by hand
- [ ] Running it twice does no harm

## M3-11 Daily job

`P0` `infra` · Size S · After [M3-01](M3-foundation.md#m3-01-database-project)

One scheduled run for expiring holds, fixing instalments and reminders, by Warsaw time.

Done when:

- [ ] Running it twice in one day changes nothing the second time
- [ ] We are told when it fails

Plan: [Architecture](../PLAN.md#architecture)

## M3-12 Backups

`P1` `infra` · Size S · After [M3-01](M3-foundation.md#m3-01-database-project)

Signed contracts must not be lost.

Done when:

- [ ] Backups of the database and files run by themselves
- [ ] One was restored into an empty project, and the steps are written down

## M3-13 Error reports

`P1` `infra` `security` · Size S · After [M3-01](M3-foundation.md#m3-01-database-project)

We should know about an error before the venue calls.

Done when:

- [ ] Errors from the browser and the server arrive in one place
- [ ] They contain no names, addresses or phone numbers
