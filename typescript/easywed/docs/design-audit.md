# Design audit (Hallmark)

- **Date:** 2026-12-30, at easywed 1.3.4
- **Tool:** `/hallmark audit easywed` (Hallmark 2.0.0, genre inferred as editorial)
- **Covered:** `/pl`, `/en`, `/pl/venues`, `/en/venues`, `/login`, `/home`, `/wedding/local` (empty guest plan)
- **Not covered:** a signed-in wedding, or a plan with tables and guests in it
- **Status:** sections 1 to 3 done on 2026-12-30.

Line numbers are from the audit date. Numbers in brackets are Hallmark gate ids (`references/gates.md` in the skill).

## Verdict

The landing pages need a **polish**, not a redesign. A full redesign is only worth considering for the venues page.

**Keep:** the real planner recordings, concrete copy, the FAQ layout, free guest mode, the pause button on videos.

**Looks generated:** uppercase labels above headings, icons in circles, the 1-2-3 steps, the dark call-to-action box.

## 1. Fix first

- [x] **Cookie banner covers the hero buttons.** Both are fully covered at 1280x800, and the main one at 320x640 on `/pl`. `src/components/consent/CookieBanner.tsx:39`. Use a slim bottom bar with shorter text. The consent choices must stay equally prominent, and the text must stay true to the privacy policy. **Done:** 88px bar instead of a 247px card, clear of the buttons at 1280x800 and 375x812. Left over: at 320x640 the hero runs past the first screen, so the buttons still need a scroll.
- [x] **Form field borders are too faint** (40): 1.21:1 on login, target 3:1. `src/components/ui/input.tsx:11` and `--input` in `src/styles.css`, in all three palettes. **Done:** at least 3.18:1 on background and card in every palette.
- [x] **Google button shows no visible keyboard focus** (26a). `src/styles.css:321` removes the outline. Add a `:focus-visible` one.
- [x] **Venue copy contradicts itself.** `venues.hero.subtitle` says "upload" / "Wgraj"; the features and steps say "send us" / "Prześlij". Say "send" in both languages.
- [x] **Unsupported claim:** "a detail your competitors don't offer" / "tego konkurencja nie oferuje" in `venues.features.brand.desc`. Remove it unless it can be backed up.

## 2. Polish

- [x] **Uppercase labels** (54, 67). Landing: `LandingHero.tsx:13`, `venues/VenueHero.tsx:14`, `venues/VenuePricing.tsx:24`. App: `MemberList.tsx:28`, `InvitationManager.tsx:65`, `SeatAssignPopover.tsx:209`, `login.tsx:111`, `signup.tsx:165`, `TermsOfService.tsx:32`. The hero labels carry search terms ("Planer gości weselnych i plan sali"), so check the SEO effect before cutting them. **Done:** all in sentence case, untracked. The hero lines keep their wording for search, so gate 54 (a short line above the heading) still flags them.
- [x] **`transition-all`** (10a): `badge.tsx:7`, `button.tsx:8`, `switch.tsx:14`, `tabs.tsx:61` in `src/components/ui/`. Name the properties. **Done:** properties named. The focus ring no longer fades in.
- [x] **Progress bars animate `width`** (10a): `SeatingProgress.tsx:23`, `OnboardingChecklist.tsx:143`. Use a transform. **Done:** both slide with a transform.
- [x] **No reduced-motion fallback** on the button press movement (27): `button.tsx:8`. **Done:** the press movement only runs when motion is allowed.
- [x] **Cookie emoji** (30a) in `CookieBanner.tsx`. The justified text went with the banner fix. **Kept on purpose:** removed, then put back.
- [x] **Hardcoded shadow colours** (48), move to a token: `Minimap.tsx:126`, `MobileZoomControl.tsx:17`, `ScalePill.tsx:27`, `OnboardingChecklist.tsx:83`, `MobileTabBar.tsx:71`, `SidebarRail.tsx:134`. **Done:** `shadow-float`, `shadow-dock` and `shadow-drawer`.
- [x] **SVGs with no label or `aria-hidden`** (33): `GoogleSignInButton.tsx:15`, `HallOutline.tsx:28`, `ShapeEditOverlay.tsx:204`. **Done:** hidden from screen readers. The shape editor is pointer-only, so it has nothing to announce; keyboard editing would be a feature.
- [x] **Landing buttons are 36px high** (39b); aim for 44px or more, especially on phones. **Done:** `size="lg"` is now 44px; only the landing pages use it. The small header button stays at 28px.
- [x] **Stock amber instead of theme colours** (74): `SeatAssignPopover.tsx:102`, `GuestAssignmentPicker.tsx:193`. `FixtureVisual.tsx:84` uses stock slate. **Done:** `--warning` and `--fixture` tokens, amber replaced everywhere. The last stock red and green followed: `--destructive` and a new `--success`.
- [x] **10px planner labels** (75): `SidebarRail.tsx:126` and others. **Done:** 11px everywhere on screen. The print view keeps 10px.
- [x] **"easywed." is not in the brand font** on `login.tsx:101` and `signup.tsx:107`. **Done:** also on the forgot and reset password pages.
- [x] **Table presets out of line** (found after the audit): the shapes and labels in the "add table" cards sat at different heights. `EntityForms/AddCard.tsx`. **Done:** the preview has a fixed height, and "Niestandardowy" became "Własny", which fits at 320px.
- [x] **3px overflow on `/pl/venues` at 320px** (34): dismissed at first, but real. The header button stuck out. **Done:** that button is hidden below 360px; the hero has the same one.

## 3. Layout

These went beyond a polish. All agreed on 2026-12-30.

- [x] **Hero video is too small.** The planner's labels are unreadable at that size, and the video repeats a headline beside the page's own. **Done:** loops re-rendered and cropped to the planner. `pnpm run render:landing-loops` in `easywed-video` does both.
- [x] **No brand colour.** The logo's green and terracotta barely appear on the landing page outside the videos. **Done:** logo in the header, green closing banner, terracotta step numbers.
- [x] **Weak hierarchy** (78): section headings are 36px against a 60px hero. **Done:** 48px on desktop.
- [x] **Text density** (58): up to 264 words on one screen on `/en`. Hallmark's limit is about 80, which is harsh for an FAQ. **Done:** larger text and more space, no words cut.
- [x] **Template-like venues page** (3, 8): six equal icon cards, three steps, pricing card, call to action. **Done:** one large loop and a plain list; pricing and the call to action are one block.
- [x] **Repeated venue button:** "Contact sales" appears four times, while the pricing section gives no price. **Done:** three, and the header one is quieter.

## 4. Dismissed

The raw counts (65 strict failures on the landing run, 86 on the app run) overlap and are inflated. Don't chase these:

- 43 colour hits in `styles.css`, from the unused `.dark` block and Google's button styles.
- "Two sticky elements" (56): one or both are TanStack devtools, which is not part of the page design.
- "Hidden text" (62): put down to devtools, **not confirmed**. Check against a production build.

## Running it again

The render pass needs `puppeteer-core`, which is not a dependency of this repo. Install it elsewhere and set `HALLMARK_PUPPETEER` to its path. The linter writes a `.hallmark/` folder into the current directory, so run it from outside the repo.

```sh
pnpm dev
# then, from a folder outside the repo:
node ~/.claude/skills/hallmark/scripts/sloplint.mjs \
  <repo>/src/components/landing <repo>/src/styles.css \
  --genre editorial --render --before \
  --url http://localhost:3000/pl --url http://localhost:3000/pl/venues
```

For app screens, add `--scope app`. The linter did not catch the cookie banner problem, so look at the screenshots too.
