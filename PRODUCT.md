# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Customers (primary, mobile-first):** college students on or near campus, late at night (10 PM to 1 AM), hungry, price-sensitive, ordering from a hostel room or campus gate. They also use it on laptops.
- **Restaurant partners (desktop-first):** owners or kitchen managers at closing time who declare unused ingredients safe, turn them into Night Boxes, and run an order queue.
- **Swiggy operations (desktop-first):** a pilot team that watches sell-through, economics, guardrails and can pause a kitchen or listing.
- **Competition judges (Food for Thought 2.0):** evaluate the idea, business case and prototype demo.

## Product Purpose

Night Drop (part of the Swiggy Night Pass programme) lets restaurants turn declared leftover ingredients into freshly cooked meals called Night Boxes, sold in capped quantities at a lower price, released at one fixed time every night (10 PM). Students get affordable fresh food late at night; restaurants earn from ingredients that might be wasted; Swiggy gets extra late-night orders and a habit. Tagline: "Every night has a new menu. Every meal gets a chance."

Success for this prototype: a judge or student understands the idea and business case in a minute on the landing page, then can sign in as any of the three roles and complete every flow without a dead button.

## Positioning

The difference is the supply-side mechanism: restaurants release capped quantities of specially prepared meals from owner-declared leftover ingredients at a predictable daily time. Do not claim Swiggy lacks late-night delivery or student offers.

## Operating Context

- Nightly run-of-show: publish by 9:30 PM, reminder 9:55 PM, live 10 PM, optional Late Drop about 12:30 AM, default last orders 1 AM, zones open to 4 AM only where demand is proven.
- Simulated sign-in per role: customer phone + OTP (demo 9999900001 / 123456), restaurant credentials (demo password Night@123), Swiggy team sign-in (ops@nightdrop.demo / Ops@123).
- A floating Demo panel shifts the NightClock (go live now, jump to 9:55, Late Drop, cutoff, close) for live demos.
- Deployed on Vercel at https://swiggy-night-drop.vercel.app/.

## Capabilities and Constraints

- React 19, Vite, Tailwind CSS 4, Lucide icons, React Router, mock JSON, Vitest. No backend; repository layer allows one later.
- Auth, payments, orders, safety checks are simulated and must be labelled simulated.
- Customer cap: 2 portions per meal. Cart holds stock 3 minutes.
- Restaurant funds the discount by default; Swiggy-funded promotions are capped and pilot-only.
- Monthly Night Pass membership is not in the MVP.
- Swiggy MCP is not integrated. Never claim an integration.
- Requested in this round: a public landing page before login explaining the idea and the business plan; customer "saved meals & alerts" (simulated alert when a saved Night Box or restaurant drops tonight); full laptop layout for customers; every button working on phone and laptop.

## Brand Commitments

- Keep familiar Swiggy app patterns: orange accent, location bar, search, filter chips, big food cards, bottom tab bar on phone. Never use Swiggy's logo or copied assets.
- Plain language. Say "leftover ingredients" and "made fresh from leftover ingredients". Never say leftover meals, expiring food or discarded food.
- Food is cooked fresh only after the restaurant accepts the order. The platform never decides eligibility; the owner declares it.

## Evidence on Hand

- Illustrative business numbers only (not Swiggy data): ₹149 Night Drop price vs ₹249 menu; commission 20%; restaurant contribution ₹31 (₹101 if ingredients would be written off); platform about ₹5 before cannibalisation (₹30 commission + ₹25 delivery fee − ₹45 rider − ₹5 payment/support), about ₹1.8 at 15% cannibalisation; waste formula kg = portions sold × declared kg per portion × p (30/50/80%); pilot plan one campus, 5 then ~10 restaurants, four weeks, control area, Scale/Adjust/Stop.
- Dish illustrations in `public/food/*.svg`.
- No primary research, surveys, testimonials or quotes exist. Never invent them.

## Product Principles

1. Fresh, not leftover: every word and screen reinforces cooked-fresh-after-order from declared ingredients.
2. Honest prototype: label simulated and illustrative everywhere a judge could mistake it for real.
3. The 10 PM moment is the product: time and scarcity are the experience.
4. Each role sees only its job, fast.

## Accessibility & Inclusion

Touch targets at least 44px, WCAG AA contrast, keyboard focus visible, works in Chrome, Safari and the WhatsApp in-app browser on phones.
