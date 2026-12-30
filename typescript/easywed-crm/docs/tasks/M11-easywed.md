# M11: easywed

easywed can send requests and guest numbers to the CRM.

**Done when you can see:** a couple in easywed opens the walkthrough and sends its guest numbers.

[All milestones](README.md) · Previous: [M10](M10-before-the-wedding.md)

| Task | | Priority | Size |
|---|---|---|---|
| [M11-01](M11-easywed.md#m11-01-go-ahead-to-change-easywed) | Go-ahead to change easywed | P0 | S |
| [M11-02](M11-easywed.md#m11-02-walkthrough-in-a-window) | Walkthrough in a window | P0 | M |
| [M11-03](M11-easywed.md#m11-03-send-guest-numbers) | Send guest numbers | P0 | M |
| [M11-04](M11-easywed.md#m11-04-privacy-policy) | Privacy policy | P0 | S |
| [M11-05](M11-easywed.md#m11-05-retire-the-old-menu-editor) | Retire the old menu editor | P1 | M |

## M11-01 Go-ahead to change easywed

`P0` `decision` · Size S · After [M10-11](M10-before-the-wedding.md#m10-11-test-from-signing-to-settlement)

easywed is developed on its own and knows nothing about the CRM. Connecting them needs a clear yes.

Done when:

- [ ] Decided. The old `/crm` is not part of it any more: it was removed on 30 December 2026

Plan: [Living next to easywed](../PLAN.md#living-next-to-easywed)

## M11-02 Walkthrough in a window

`P0` `ui` `security` · Size M · After [M11-01](M11-easywed.md#m11-01-go-ahead-to-change-easywed), [M7-09](M7-the-couples-request.md#m7-09-on-the-venues-own-website)

easywed opens the CRM's walkthrough inside its own page.

Done when:

- [ ] Date and headcount are passed in and can be corrected
- [ ] No guest names are passed
- [ ] easywed's security headers allow only the CRM

Plan: [How easywed plugs in later](../PLAN.md#how-easywed-plugs-in-later)

## M11-03 Send guest numbers

`P0` `ui` · Size M · After [M11-01](M11-easywed.md#m11-01-go-ahead-to-change-easywed), [M10-06](M10-before-the-wedding.md#m10-06-receive-guest-numbers-from-other-tools)

One button that counts the guest list and sends only numbers.

Done when:

- [ ] Names are removed before anything leaves easywed
- [ ] Unusual diets are matched by the couple first
- [ ] The couple sees exactly what will be sent

Plan: [Guests without names](../PLAN.md#guests-without-names)

## M11-04 Privacy policy

`P0` `legal` · Size S · After [M11-01](M11-easywed.md#m11-01-go-ahead-to-change-easywed)

Both products have to describe what is passed on.

Done when:

- [ ] Updated before the feature is switched on

## M11-05 Retire the old menu editor

`P1` `ui` · Size M · After [M11-02](M11-easywed.md#m11-02-walkthrough-in-a-window)

**Already done** by [the split](../easywed-split.md) on 30 December 2026. The editor was never released, so there were no menus to move and nobody to inform.

Done when:

- [x] Menus are moved or their owners informed
- [x] Nothing disappears without notice

Plan: [Living next to easywed](../PLAN.md#living-next-to-easywed)
