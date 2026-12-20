# Night Drop

**Every night has a new menu. Every meal gets a chance.**

Live prototype: https://swiggy-night-drop.vercel.app

> *Swiggy-inspired hackathon prototype. All sign-ins, payments, orders, safety checks, and metrics are simulated. No real Swiggy APIs, credentials, or logos are used.*

---

## Problem & Solution

**Problem:** Campus-area restaurants frequently end evening service with unused, safely stored ingredients and spare kitchen capacity after 10:00 PM, while students want affordable late-night meals. Standard discounting risks full-price cannibalisation and food-safety liability if unverified items are listed.

**Solution:** **Night Drop** is a scheduled, nightly 10:00 PM drop where partner kitchens release limited **Night Boxes**—**made fresh from leftover ingredients** only after an order is accepted. Owners declare ingredient eligibility via a 4-point safety checklist, customers order through a mobile-first flow (delivery, campus gate OTP drop-off, or pickup), and Operations monitors unit economics, waste avoided, and live guardrails.

**Who it's for:**
- **Customers (`/app`):** Campus students looking for freshly cooked, lower-priced late-night meals.
- **Restaurant Partners (`/partner`):** Local kitchens recovering ingredient value from unused, safe-to-use stock.
- **Swiggy Operations (`/ops`):** Marketplace ops managing guardrails, unit economics, and emergency kill switches.

---

## Screenshots

Place captured screenshots in `docs/screenshots/` using the filenames below:

- `docs/screenshots/customer-home-live.png` — Customer home (`/app`) with `NIGHT DROP IS LIVE` charcoal hero and listing cards
- `docs/screenshots/listing-detail.png` — Listing detail (`/app/listing/:id`) showing ingredients, allergens, and owner safety declaration
- `docs/screenshots/partner-inventory-blocked.png` — Partner inventory (`/partner/inventory`) showing a `Not eligible` item and failing reason
- `docs/screenshots/partner-order-queue.png` — Partner order queue (`/partner/orders`) with Accept / Reject and cook-fresh controls
- `docs/screenshots/ops-economics.png` — Ops economics (`/ops/economics`) showing per-order contribution and the cannibalisation slider

*(Placeholders only — capture from your local or Vercel deployment.)*

---

## How the Food-Safety Model Works

- **The platform never decides eligibility.** The restaurant owner declares each ingredient safe via a 4-point checklist (`storedCorrectly`, `withinUseBy`, `notPreviouslyServed`, `withinPermittedPeriod`).
- **`computeEligibility(item, checklist, nowMs)`** in `src/lib/validators.js` evaluates both the owner's checklist and `NightClock`:
  - **Use-by passed:** Blocked if `useByDate` / `useByTime` is earlier than `NightClock.nowMs`.
  - **Use-by before 1:00 AM cutoff:** Blocked with `"Use-by too close (expires before tonight's 1:00 AM cutoff)"` if it expires before tonight's 1:00 AM cutoff.
  - **Checklist / storage failures:** Any unticked box or `storageMismatch` marks the item **Not eligible** with the exact failing reason.
- **Cooked fresh on order:** All UI copy states that meals are **made fresh from leftover ingredients** only after the kitchen accepts the order.
- **Publish Rules Check (`validatePublishNightBox`):** Re-evaluates selected ingredients, enforces the 14-day reference price lock and minimum contribution floor (`₹15`), and requires the simulated FSSAI declaration. Failures show **Blocked** with exact reasons and a **Fix and resubmit** button.
- **Ops Kill Switch (`/ops/listings`):** Operations can pause any restaurant or individual listing immediately; Customer and Partner views reflect it at once.

---

## Business Case (Illustrative)

Default unit economics in `src/data/commercialTerms.json` (marked **Illustrative**):

| Assumption | Default |
| :--- | :--- |
| Night Drop Price / Reference Menu Price | `₹149` / `₹249` |
| Commission | `20%` (`₹29.8`) |
| Ingredient Cost / Extra Prep / Packaging | `₹70` / `₹10` / `₹8` |
| Customer Delivery Fee / Rider Payout | `₹25` / `₹45` |
| Payment & Support Cost | `₹5` |
| Discount Funding | `restaurant` (`100%` restaurant-funded by default; `split` and `swiggy` selectable) |
| Cannibalisation Slider | `15%` default (`0%–50%` range) |

- **Waste Avoided Formula (`src/lib/wasteAvoided.js`):**
  `kg avoided = portions sold × declared surplus kg per portion × p` (only owner-declared surplus counts; `p` selectable at `30%`, `50%`, and `80%`).
- **Guardrails (`src/lib/guardrails.js`):** Illustrative thresholds for late-evening share (`> 15%`), cancellation rate (`> 5%` warn, `> 10%` suspend), safety complaints (`>= 2` in 24h), Night Box rating (`< 4.0` over `20+` orders), sell-through (`< 60%`), and platform contribution (`< ₹0`).

---

## Tech Stack & `src/` Map

- **Stack:** React 19, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons, Vitest.
- **Folders:**
  - `src/data/` — Local mock JSON (`restaurants`, `users`, `inventory`, `dishes`, `listings`, `orders`, `issueLogs`, `commercialTerms`, `config`)
  - `src/services/` — Promise-based repositories (`listingRepo`, `orderRepo`, `inventoryRepo`, `userRepo`, `metricsRepo`) + empty `swiggyMcpAdapter.js` stub
  - `src/store/` — `AppStoreContext.jsx` (`Context` + `useReducer`, `localStorage` persistence, `BroadcastChannel` + `storage` tab sync)
  - `src/clock/` — `NightClock.js` (single source of time, demo time-jump overrides)
  - `src/auth/` — `session.js`, `RouteGuard.jsx`, `LoginPage.jsx`
  - `src/features/` — `customer/`, `partner/`, and `ops/` pages
  - `src/components/` — Shared UI (`ListingCard`, `FoodImage`, `DemoPanel`, `GuardBanner`, `VegBadge`, `StatusPill`, `SimulatedBadge`, `EmptyState`)
  - `src/lib/` — Pure business rules & tests (`pricing`, `validators`, `selectors`, `contribution`, `wasteAvoided`, `guardrails`, `lib.test.js`)

### Architecture Note

All cutoffs, countdowns, and 3-minute cart stock holds (`180s`) read from `NightClock` (never `Date.now()` directly in components). State is persisted to `localStorage` under `nightdrop_state_v1` and synced across tabs in the same browser via `BroadcastChannel` (`nightdrop_sync_v1`) and `storage` events. **State is browser-local and does not sync across separate devices.**

---

## Setup & Run

```bash
npm install
npm run dev       # Starts Vite dev server on http://localhost:5173
npm test          # Runs Vitest unit tests in src/lib/
npm run build     # Production build check
```

*(On Windows PowerShell if `npm.ps1` is restricted, use `npm.cmd`.)*

---

## Demo Accounts

| Role | Credentials | Route |
| :--- | :--- | :--- |
| **Customer (Returning)** | Phone: `9999900001` · OTP: `123456` | `/app` |
| **Customer (New user)** | Any valid 10-digit phone (`6–9` start) · OTP: `123456` | `/app` |
| **Restaurant Partner** | `owner@spiceroute.demo` / `Night@123` (or `owner@wokandroll.demo`, `owner@crustandcraft.demo`, `owner@tandooryard.demo`, etc.) | `/partner` |
| **Swiggy Operations** | `ops@nightdrop.demo` / `Ops@123` | `/ops` |

---

## 3-Minute Demo Script

1. **Sign in as Customer (`/login`):** Choose **Order Tonight's Night Box**, enter `9999900001` (or click **Autofill**), click **Continue**, and enter Demo OTP `123456`. You land on `/app`.
2. **Start Night Drop:** Click **Demo Controls** (bottom-right) and click **Go Live Now** (jumps `NightClock` to `22:05` / `live`). The charcoal hero flips to **NIGHT DROP IS LIVE**.
3. **Browse & Order:** Tap any Night Box (e.g. *Paneer Makhani Rice Bowl*), inspect ingredients, allergens, and the **Owner Safety Declaration (Simulated)**, click **Add to Cart**, open **View cart →**, click **Proceed to Checkout**, choose **Campus Gate Drop-off**, click **Pay ₹...**, and click **Confirm & Pay**. Stock decrements immediately and you land on live tracking (`/app/orders/:id`).
4. **Live Partner Queue:** Open **Demo Controls → Quick Sign-In → Partner** (`/partner`). Go to **Orders** (`/partner/orders`), click **Accept**, then **Start Cooking Fresh**, **Mark Ready**, and **Handed Over**.
5. **Food-Safety Blocked Case:** Open **Inventory** (`/partner/inventory`) to see `Not eligible` items (e.g., *Boneless Chicken Tikka* blocked for `"Use-by too close"`). Open **Create Night Box** (`/partner/create`), go to **2. Ingredients**, and verify ineligible items are disabled with their inline `Blocked:` reason.
6. **Swiggy Ops & Kill Switch:** Open **Demo Controls → Quick Sign-In → Ops** (`/ops`). Check the live KPIs on **Command View**, adjust the **Cannibalisation Share** slider on **Economics** (`/ops/economics`), toggle `p = 30% / 50% / 80%` on **Reliability & Guardrails** (`/ops/reliability`), and click **Pause Kitchen** or **Pause** on **Restaurants & Kill Switch** (`/ops/listings`)—then verify the paused status on `/app`.

---

## What Is Simulated

- **Authentication & OTP:** Demo OTP (`123456`) and mock passwords in `src/data/users.json` are for prototype use only (never for production).
- **Swiggy MCP Adapter:** `src/services/swiggyMcpAdapter.js` is an empty stub (`isImplemented: false`).
- **Payments, Orders & Persistence:** Simulated in `localStorage` (`nightdrop_state_v1`).
- **Safety Checks & Ops Metrics:** Owner-declared checklists, FSSAI checks, `Ingredient Value Recovered`, `Waste Avoided`, and guardrail thresholds are simulated/illustrative.

---

## Limitations & Roadmap

- **Real Backend & Cross-Device Sync:** Replace `localStorage` repositories with API-backed persistence and real-time WebSockets.
- **Real Safety Verification:** Add temperature-probe logs, timestamped photo evidence, and FSSAI verification workflows.
- **Night-Time Rider Supply:** Integrate live late-night fleet availability and zone-level ETA routing.
- **Real Swiggy Integration:** Implement `src/services/swiggyMcpAdapter.js` once official endpoints/MCPs are available.
- **Real Payments & Auth:** Replace simulated OTP/password checks and payment sheet with production OAuth/OTP and PCI-compliant payment gateways.
