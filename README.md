# Night Drop — Swiggy-Inspired Hackathon Prototype

> **Every night has a new menu. Every meal gets a chance.**
> *Swiggy-inspired prototype. No real Swiggy APIs, credentials, or logos are used.*

## Setup & Run

```bash
npm install
npm run dev       # Starts Vite dev server on http://localhost:5173
npm test          # Runs Vitest unit tests in src/lib/
npm run build     # Production build check
```

*(On Windows PowerShell if `npm.ps1` is restricted, use `npm.cmd`.)*

## Demo Accounts

| Role | Credentials | Route |
| :--- | :--- | :--- |
| **Customer (Returning)** | Phone: `9999900001` · OTP: `123456` | `/app` |
| **Customer (New user)** | Any valid 10-digit phone · OTP: `123456` | `/app` |
| **Restaurant Partner** | `owner@spiceroute.demo` / `Night@123` (or any of the 8 seeded partners) | `/partner` |
| **Swiggy Operations** | `ops@nightdrop.demo` / `Ops@123` | `/ops` |

## 3-Minute Demo Script (Judge Rehearsal)

1. **Sign in as Customer:** Open `/login`, choose Customer, enter `9999900001` and OTP `123456`.
2. **Start Night Drop:** Open **Demo Controls** (bottom-right) and click **Go Live Now** (`10:05 PM`). Notice the charcoal hero flips to **NIGHT DROP IS LIVE**.
3. **Browse & Order:** Open a Night Box (e.g. *Paneer Makhani Rice Bowl*, 3 left), check ingredients, allergens, and owner safety declaration, **Add to Cart** (starts 3-minute stock hold), proceed to **Checkout**, choose **Campus Gate Drop-off**, and confirm simulated **UPI** payment. Stock decrements immediately.
4. **Live Partner Queue (cross-tab or role switch):** Open **Demo Controls → Quick Sign-In → Partner** (`/partner/orders`). Accept the incoming order, click **Start Cooking Fresh**, **Mark Ready**, and **Handed Over**. Switch back to Customer tracking (`/app/orders/:id`) to see the live status timeline update.
5. **Partner Safety & Create Night Box:** Visit `/partner/inventory` to inspect the 4-point owner eligibility checklist, then `/partner/create` to test the 14-day reference price lock and contribution floor rules.
6. **Swiggy Operations & Kill Switch:** Quick sign-in as **Ops** (`/ops`). Inspect the 9-KPI strip, adjust the **Cannibalisation slider** on `/ops/economics`, toggle `p = 30% / 50% / 80%` on `/ops/reliability`, and use the **Kill Switch** on `/ops/listings` to pause a restaurant or listing—then confirm it immediately shows **Paused** on the Customer screen.

## What Is Simulated

- **Authentication & OTP:** Phone/OTP (`123456`) and partner/ops passwords in `src/data/users.json` are local-only mock credentials (never for production).
- **Swiggy MCP Adapter:** `src/services/swiggyMcpAdapter.js` is an empty stub (`isImplemented: false`).
- **Payments, Orders & Persistence:** Stored in `localStorage` (`nightdrop_state_v1`) and synced across browser tabs via `BroadcastChannel` and `storage` events.
- **Safety Checks & Ops Metrics:** Owner-declared eligibility checklists, FSSAI checks, and all Ops KPIs/guardrail thresholds are labelled **Simulated** or **Illustrative data**.
