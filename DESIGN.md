---
name: Night Drop
description: Fresh meals from declared leftover ingredients, released every night at 10 PM. Familiar Swiggy app patterns on a night ground.
colors:
  swiggy-orange: "#FC8019"
  swiggy-orange-hover: "#E66E0D"
  orange-glow: "#FF9A45"
  orange-ink: "#B9520A"
  orange-wash: "#FFF1E6"
  night: "#16161A"
  night-2: "#222228"
  night-3: "#2E2E36"
  night-muted: "#A8A29E"
  paper: "#F6F5F3"
  card-white: "#FFFFFF"
  veg: "#1BA672"
  veg-deep: "#12805A"
  veg-hover: "#168F61"
  nonveg: "#E43B4F"
  nonveg-on-night: "#FF6B7D"
  late-drop-indigo: "#4F46E5"
typography:
  clock:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(4.5rem, 17vw, 14.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "\"tnum\""
  display:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  card-title:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "-0.02em"
  price:
    fontFamily: "Bricolage Grotesque, Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.2
    fontFeature: "\"tnum\""
  body-lg:
    fontFamily: "Figtree, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.25
  caption:
    fontFamily: "Figtree, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
rounded:
  marker: "3px"
  receipt: "6px"
  control: "12px"
  panel: "16px"
  card: "24px"
  pill: "9999px"
spacing:
  gutter-phone: "16px"
  gutter-landing: "20px"
  gutter-tablet: "32px"
  gutter-desktop: "48px"
  card-pad: "16px"
  panel-pad: "28px"
  grid-gap: "16px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.swiggy-orange}"
    textColor: "{colors.night}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "44px"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "{colors.orange-glow}"
    textColor: "{colors.night}"
  button-hero:
    backgroundColor: "{colors.swiggy-orange}"
    textColor: "{colors.night}"
    rounded: "{rounded.panel}"
    padding: "0 24px"
    height: "52px"
  button-ghost-night:
    backgroundColor: "transparent"
    textColor: "{colors.card-white}"
    rounded: "{rounded.panel}"
    padding: "0 24px"
    height: "52px"
  button-ghost-night-hover:
    backgroundColor: "{colors.night-2}"
  button-secondary:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.night}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  cart-bar:
    backgroundColor: "{colors.veg}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.panel}"
    padding: "10px 16px"
    height: "52px"
  chip:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.night}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  chip-active-veg:
    backgroundColor: "#ECFDF5"
    textColor: "{colors.veg-deep}"
  food-card:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.night}"
    rounded: "{rounded.card}"
    padding: "16px"
  nav-active:
    backgroundColor: "{colors.orange-wash}"
    textColor: "{colors.orange-ink}"
    rounded: "{rounded.control}"
    height: "44px"
  sidebar:
    backgroundColor: "{colors.night}"
    textColor: "{colors.card-white}"
    width: "256px"
  tab-bar:
    backgroundColor: "{colors.card-white}"
    textColor: "#52525B"
    height: "60px"
---

# Design System: Night Drop

## Overview

**Creative North Star: "Tonight's Drop Board"**

Night Drop is a countdown before it is a menu. The whole system is built around one moment, 10 PM, when capped Night Boxes unlock. A near-black night ground carries a single heat source, Swiggy orange, and the most important object on any screen is a clock set in huge tabular numerals. Food sits on white cards that read like lit windows against the night. The rest is the familiar Swiggy grammar students already know: a location bar, search, pill filter chips, big food cards, a green cart bar and a bottom tab bar on phones.

The world is warm-dark rather than corporate-dark. Night ground and paper alternate in long bands: night for anticipation (the drop board, the login aside, the partner and ops sidebar, the closing call), paper for reading and operating (run-of-show, food safety, pilot plan, the customer app body). Orange appears once per region as the thing to look at or press, never as decoration. Veg green and non-veg red appear only as markers and the one green cart action; they are signals, not palette.

The landing page rejects the category's split hero with a phone mockup and its row of feature cards. The app rejects a phone-width column on laptops: customers get a full desktop header with inline search and nav, partners and ops get a dark sidebar.

**Key Characteristics:**
- Night ground (#16161A) and paper (#F6F5F3) in alternating full-bleed bands.
- One heat source: Swiggy orange, used for the primary action, the live state and progress.
- A clock as the hero: Bricolage Grotesque 800, tabular numerals, blinking colons.
- White food cards with 24px corners on both grounds.
- Swiggy patterns kept: location bar, search, pill chips, green cart bar, bottom tabs on phone.
- Everything simulated is labelled with the amber Simulated badge.

## Colors

One warm heat source on a cool-neutral night and a warm paper, with food-safety greens and reds held to marker duty.

### Primary
- **Swiggy Orange** (#FC8019): primary action fills, live-state dots, progress fills, active tab underline, focus ring, selection. On night it is the only saturated color in view.
- **Orange Hover** (#E66E0D): hover fill for orange actions on light grounds.
- **Orange Glow** (#FF9A45): hover fill for orange actions on the night ground.
- **Orange Ink** (#B9520A): orange for text under 18px on paper or white (links, "See all", active nav labels, portion counts). Passes AA where #FC8019 does not.
- **Orange Wash** (#FFF1E6): background of active nav items, saved pills and the live clock chip on light grounds.

### Secondary
- **Veg Green** (#1BA672): veg marker, rating pill, the cart bar and cart button, owner-declared checks.
- **Veg Deep** (#12805A): green text on light grounds (active Veg chip, "Restaurant keeps ₹31").
- **Non-veg Red** (#E43B4F): non-veg marker and the Stop decision dot. **Night Red** (#FF6B7D) is its form on the night ground.
- **Late Drop Indigo** (#4F46E5): the second-round Late Drop badge only (12:30 AM). It marks a state, not a brand color.

### Neutral
- **Night** (#16161A): primary ground for anticipation surfaces and the default text color on paper.
- **Night 2** (#222228): raised panels and hover fills on night (clock panel, mobile menu, role cards).
- **Night 3** (#2E2E36): hairlines and ghost-button borders on night.
- **Night Muted** (#A8A29E): muted text tone on night; in practice zinc-400 (#A1A1AA) carries most secondary text there.
- **Paper** (#F6F5F3): page ground for reading and operating surfaces.
- **Card White** (#FFFFFF): food cards, panels, the header bar, the tab bar.
- Zinc greys from Tailwind carry secondary text (zinc-600 #52525B on light, zinc-300/400 on night) and hairlines (zinc-200 #E4E4E7).

### Named Rules
**The Single Heat Source Rule.** Orange is the only saturated brand color. Per region it marks one thing: the primary action, the live state, or progress. If two unrelated things on one screen are orange, one is wrong.

**The Ink Rule.** Orange text under 18px on paper or white uses Orange Ink (#B9520A), never #FC8019. Orange text on night may use #FC8019.

**The Marker Rule.** Veg green and non-veg red appear as markers (the square-dot badge, rating pill, decision dots) and the green cart action. They are never section backgrounds or decorative accents.

## Typography

**Display Font:** Bricolage Grotesque (opsz 12..96, weights 500/700/800), falling back to Figtree then system sans. Tight tracking (-0.02em by default via `.font-display`) and a warm, slightly irregular grotesque that makes clock numerals and dish names feel made by hand.
**UI Font:** Figtree (400 to 800), falling back to ui-sans-serif and Segoe UI. Neutral, round and legible at 11 to 14px on phones.

### Hierarchy
- **Clock** (800, clamp(4.5rem, 17vw, 14.5rem), line-height 1, -0.04em, tabular numerals): the landing countdown. The customer home hero uses the same face smaller and in orange. Colons are zinc-600 and blink once per second.
- **Display** (800, 3rem from sm, 2.25rem on phones, line-height 1.02): landing section headlines; up to 3.75rem in the orange business band, 4.5rem in the login aside.
- **Headline** (800, 1.875rem): app page titles (Saved & alerts, sign-in heading, dashboard titles at 1.25rem).
- **Title** (700, 1.25rem): section heads in the app ("Kitchens in tonight's drop"), run-of-show steps.
- **Card Title** (700, 1.125rem, line-height 1.375): dish names on food cards.
- **Price** (800, 1.25rem, tabular): Night Drop price, with the reference price struck through beside it at 0.75 to 0.875rem zinc.
- **Body Large** (400, 1.125rem, line-height 1.625, max 42rem): landing prose.
- **Body** (400, 0.875rem): app copy and card meta.
- **Label** (700, 0.875rem): buttons, links, nav.
- **Caption** (600 to 700, 0.75rem; 11px floor): chips' meta, stock counts, badges, tab labels.

### Named Rules
**The Tabular Time Rule.** Every clock, countdown, price, count and hold timer uses `.tabular` (`font-variant-numeric: tabular-nums`) so digits never jitter as they tick.

**The Display Is Bricolage Rule.** Every headline, dish name, price and stat numeral is Bricolage Grotesque; everything you read in a sentence or press as a control is Figtree.

## Layout

Content widths: `max-w-7xl` (80rem) for the landing page, the customer header and home; `max-w-6xl` for customer subpages; 440px for the sign-in card; 42rem prose measure. Gutters step 16px (app phone) or 20px (landing phone), 32px at sm, 48px at lg on the landing page, 32px at lg in the app.

Landing sections breathe at 80px vertical (`py-20`) and alternate night and paper bands; the business plan is a full-bleed orange band. Two-column landing sections use asymmetric grids (0.8fr/1.2fr, 1fr/440px) from lg.

Customer app: phone shows a white sticky header (location bar, bell, account) and a fixed five-tab bottom bar (60px) with the green cart bar floating above it; from lg (1024px) the tab bar is replaced by inline header nav and a cart button, and from xl (1280px) the full wordmark and an inline search field appear. Food cards grid 1 / 2 (sm) / 3 (lg) / 4 (xl) columns with a 16px gap. Horizontal scrollers (saved list, kitchens, chips, landing boxes) bleed to the screen edge on phones and hide their scrollbars.

Partner and ops: a 256px night sidebar from md (768px); below md the sections become a scrollable pill row under the header.

Breakpoints are Tailwind defaults: sm 640, md 768, lg 1024, xl 1280.

## Elevation & Depth

Mostly flat with tonal layering. Depth comes from ground changes (night, night-2, night-3; paper, white) and 1px rings (`ring-zinc-200` on light, `ring-night-3` on night), not from shadow.

**Shadow Vocabulary**
- **Card lift** (`0 18px 40px -18px rgba(22,22,26,0.35)`): food card hover only, paired with a 2px rise.
- **Receipt** (`0 30px 60px -20px rgba(70,25,0,0.45)`): the One Night Box receipt on the orange band; warm-tinted so it sits on orange.
- **Floating UI** (Tailwind `shadow-xl`, `shadow-2xl`, `shadow-lg`, `shadow-md`): menus, the alert toast, the cart bar, the save heart over photos.

### Named Rules
**The Tonal First Rule.** Rest states are flat. Shadow appears only on hover, on floating UI, or to lift one object off a saturated band.

## Shapes

Soft and friendly, matching Swiggy's rounded app language. Food cards and large panels use 24px corners; inner panels, menus and the toast 16px; buttons, inputs and nav items 12px; filter chips, status badges and avatar buttons are full pills. The veg marker is a 16px square with 3px corners and a centered dot. The landing receipt is the one deliberately sharp object (6px) with dashed 1.5px rules, to read as a slip of paper. On the landing drop board the cards are rounded only on top and cropped by the fold.

## Components

### Buttons
Big, friendly and always at least 44px tall.
- **Primary:** Swiggy orange fill, night text, 12px corners, 44px tall, 20px side padding, Figtree 700. Hover goes lighter (#FF9A45) on night, darker (#E66E0D) on light.
- **Hero:** the landing role buttons: 52px tall, 16px corners, 24px padding, 1rem text, with a leading Lucide icon. The student role is primary; the other two are ghost.
- **Ghost on night:** transparent with a 1.5px night-3 border and white text; hover fills night-2 and lightens the border.
- **Secondary on light:** white with a zinc-200/300 border, night or zinc-800 text; hover zinc-50.
- **Text link action:** Orange Ink, 0.875rem bold, trailing arrow, underline on hover, padded to 44px.
- **Focus:** global 2.5px orange outline, 2px offset.

### Chips
Pill filter chips, 44px tall, 1.5px border. Rest: white with zinc-200 border and zinc-700 text. Active Veg: green border, emerald-50 fill, Veg Deep text. Status chips (live clock, Up next, Second round) are 0.75rem bold pills.

### Food Card (signature)
White, 24px corners, 1px zinc-200 ring. A 176px (192px at sm) photo with a bottom scrim carrying the orange "Save ₹X" badge and, for the second round, an indigo Late Drop badge; a round save heart sits top right. Body: veg marker, Bricolage dish name, kitchen and category in zinc-600, a green rating pill, distance and prep meta, then a hairline and the tabular price row with portions left. A 6px stock bar fills orange, red when 3 or fewer remain. Sold out and paused cards dim to 80% and overlay a white pill on a 55% black scrim. Hover lifts 2px with the card-lift shadow and zooms the photo 3%.

### Drop Board Card
The landing-page variant: rounded top only, photo desaturated to 35% while locked, a night "Unlocks 10 PM" pill that becomes an orange "Live now" pill at the drop, when cards replay `unlock-rise` (700ms, staggered 90ms).

### Navigation
- **Customer header:** white at 95% with backdrop blur, sticky, 1px zinc-200 bottom border. Location picker with an orange map pin and a 11px "Deliver tonight to" caption; listbox menu in a 16px white panel. Active nav item uses the Orange Wash fill and Orange Ink text.
- **Bottom tab bar (phone):** five equal tabs, 60px, 11px labels; the active tab gets Orange Ink text and a 3px orange bar along its top edge; count badges are orange pills.
- **Dashboard sidebar:** night, 256px, wordmark with workspace subtitle, items 44px with 12px corners; active is an orange fill with night text, rest zinc-300 with night-2 hover.

### Cart Bar
Green (#1BA672) bar, 52px, 16px corners, floating above the tab bar on phones: tabular portion count and total, a hold countdown beneath, "View cart" at right. On laptop it collapses into a green header button.

### Save Button and Alerts
Heart toggle: a 44px round white button over photos, or a 44px pill with a "Save meal" or "Follow" label. Saved state fills the heart orange and the pill turns Orange Wash with Orange Ink text. Alerts arrive as a night toast (16px corners, pulsing orange dot) top-center on phones, top-right on laptop, and always say "Simulated alert".

### Simulated Badge
Amber-50 pill with an amber-300 border, amber-900 11px text and a 6px amber dot. Required wherever a judge could mistake simulated data for real.

### Brand Mark
An orange moon with a bite of night taken out of it (a ground-colored circle over an orange circle), beside "Night Drop" in Bricolage 800. Never replaced by Swiggy's logo.

## Do's and Don'ts

### Do:
- **Do** keep orange (#FC8019) to one job per region: the primary action, the live state, or progress.
- **Do** set small orange text on paper or white in Orange Ink (#B9520A).
- **Do** put night text (#16161A) on orange fills; that is the landing-page standard (about 7:1).
- **Do** set every clock, countdown, price and count in tabular numerals with Bricolage Grotesque for the large ones.
- **Do** keep touch targets at least 44px (52px for hero actions, 60px for tabs).
- **Do** alternate night and paper bands on long pages, and use white 24px-corner cards for food on either.
- **Do** label anything simulated with the amber Simulated badge or plain words.
- **Do** keep Swiggy patterns: location bar, search, pill chips, green cart bar, bottom tabs on phone.

### Don't:
- **Don't** use Swiggy's logo or copied assets; use the moon mark.
- **Don't** add a second brand accent; indigo is for the Late Drop state only.
- **Don't** use veg green or non-veg red as backgrounds or decoration beyond markers, decision dots and the cart action.
- **Don't** build a split hero with a phone mockup or a row of identical feature cards.
- **Don't** shrink the laptop customer app to a phone-width column.
- **Don't** put small uppercase tracked labels above headings; section heads are sentence-case Bricolage titles.
- **Don't** add drop shadows to resting cards; use rings and ground changes.
- **Don't** set white text on a Swiggy orange fill (about 2.5:1); always use night text (#16161A) on orange fills.
