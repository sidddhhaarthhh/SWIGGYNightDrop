import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  ChefHat,
  Lock,
  Menu,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { getSession } from '../../auth/session.js';
import { Wordmark } from '../../components/Brand.jsx';
import { FoodImage } from '../../components/FoodImage.jsx';
import { VegBadge } from '../../components/VegBadge.jsx';

const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

function splitClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return [pad(s / 3600), pad((s % 3600) / 60), pad(s % 60)];
}

const NAV_LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#safety', label: 'Food safety' },
  { href: '#business', label: 'Business plan' },
  { href: '#pilot', label: 'Pilot' },
];

// Tonight's run-of-show, in minutes after noon so it sorts across midnight.
const TIMELINE = [
  { at: 21 * 60 + 30, time: '9:30 PM', title: 'Kitchens publish', body: 'Owners declare unused ingredients safe and publish capped Night Boxes.' },
  { at: 21 * 60 + 55, time: '9:55 PM', title: 'Reminder', body: 'Students who tapped Remind me get a nudge. The waiting room opens.' },
  { at: 22 * 60, time: '10:00 PM', title: 'Night Drop goes live', body: 'Boxes unlock. Max 2 per meal. Cooked fresh only after the kitchen accepts.' },
  { at: 24 * 60 + 30, time: '12:30 AM', title: 'Late Drop', body: 'An optional second round for kitchens with capacity left.' },
  { at: 25 * 60, time: '1:00 AM', title: 'Last orders', body: 'Default cutoff. A zone stays open to 4 AM only where demand is proven.' },
];

const ROLES = [
  {
    role: 'customer',
    label: "I'm a student",
    icon: Smartphone,
    who: 'Students',
    gets: 'A fresh, cooked meal late at night for less. ₹149 instead of ₹249 in our example, delivered to the hostel, the campus gate or picked up.',
  },
  {
    role: 'partner',
    label: 'I run a restaurant',
    icon: Building2,
    who: 'Restaurants',
    gets: 'Earn from ingredients that might be wasted, using kitchen capacity that is free at closing time. They set the cap and fund the discount.',
  },
  {
    role: 'ops',
    label: 'Swiggy team',
    icon: ShieldCheck,
    who: 'Swiggy',
    gets: 'Extra late-night orders, a nightly habit, and a new way to work with restaurants, with guardrails and a kill switch per kitchen.',
  },
];

function minutesFromNoon(timeLabel) {
  const [h, m] = timeLabel.split(':').map(Number);
  const mins = h * 60 + m;
  // 00:00 to 03:59 belongs to the night that started yesterday.
  return mins < 4 * 60 ? mins + 24 * 60 : mins;
}

export function LandingPage() {
  const { state, clock } = useAppStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const session = getSession();

  const restaurantMap = new Map(state.restaurants.map((r) => [r.id, r]));
  const tonight = state.listings
    .filter((l) => l.status !== 'withdrawn' && l.wave !== 'late_drop')
    .slice(0, 4);
  const kitchens = state.restaurants.filter((r) => !r.isPaused).length;

  const live = clock.isLive;
  const [hh, mm, ss] = splitClock(clock.secondsToNext);
  const nowMins = minutesFromNoon(clock.timeLabel);
  const nextIdx = TIMELINE.findIndex((t) => t.at > nowMins);

  const clockLabel = live
    ? clock.isLateDrop
      ? 'Late Drop is live. Last orders in'
      : 'Night Drop is live. Orders close in'
    : clock.phase === 'WAITING_ROOM'
      ? 'Waiting room is open. Night Drop starts in'
      : clock.closedByDemo || clock.phase === 'ENDED'
        ? 'Tonight is done. Next Night Drop in'
        : "Tonight's Night Drop opens in";

  const goRole = (role) => navigate(`/login?role=${role}`);

  return (
    <div className="min-h-[100dvh] bg-paper text-night">
      {/* ===== First viewport: tonight's drop board ===== */}
      <section id="tonight-drop" className="relative overflow-hidden bg-night text-white">
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Link to="/" aria-label="Night Drop home">
            <Wordmark tone="dark" />
          </Link>
          <nav aria-label="Page sections" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-semibold text-zinc-300 transition hover:text-white">
                {l.label}
              </a>
            ))}
            <Link
              to={session ? (session.role === 'customer' ? '/app' : session.role === 'partner' ? '/partner' : '/ops') : '/login'}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FC8019] px-5 text-sm font-bold text-night transition hover:bg-[#FF9A45]"
            >
              {session ? `Continue as ${session.name.split(' ')[0]}` : 'Sign in'}
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-night-3 text-white md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {menuOpen && (
          <div className="relative z-20 mx-5 mb-2 rounded-2xl border border-night-3 bg-night-2 p-2 md:hidden">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold text-zinc-200 hover:bg-night-3"
              >
                {l.label}
              </a>
            ))}
            <Link
              to={session ? (session.role === 'customer' ? '/app' : session.role === 'partner' ? '/partner' : '/ops') : '/login'}
              className="mt-1 flex min-h-[44px] items-center justify-center rounded-xl bg-[#FC8019] text-sm font-bold text-night"
            >
              {session ? `Continue as ${session.name.split(' ')[0]}` : 'Sign in'}
            </Link>
          </div>
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-8 text-center sm:px-8 sm:pt-12 lg:px-12">
          <p className="text-base font-bold text-[#FC8019] sm:text-lg" aria-live="polite">
            {clockLabel}
          </p>
          <div
            className="tabular mt-2 font-display font-extrabold leading-none tracking-[-0.04em] text-white"
            style={{ fontSize: 'clamp(4.5rem, 17vw, 14.5rem)' }}
            role="timer"
            aria-label={`${Number(hh)} hours ${Number(mm)} minutes ${Number(ss)} seconds`}
          >
            {hh}
            <span className="clock-colon text-zinc-600">:</span>
            {mm}
            <span className="clock-colon text-zinc-600">:</span>
            {ss}
          </div>
          <h1 className="mx-auto mt-5 max-w-3xl text-balance text-xl font-medium leading-snug text-zinc-200 sm:text-2xl">
            Fresh meals made from leftover ingredients restaurants have declared safe.
            Limited portions, lower prices, every night at 10&nbsp;PM.
          </h1>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            {ROLES.map((r, i) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.role}
                  id={i === 0 ? 'enter-as-student' : undefined}
                  type="button"
                  onClick={() => goRole(r.role)}
                  className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold transition ${
                    i === 0
                      ? 'bg-[#FC8019] text-night hover:bg-[#FF9A45]'
                      : 'border-[1.5px] border-night-3 text-white hover:border-zinc-500 hover:bg-night-2'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {r.label}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-zinc-400">
            Working prototype. Sign-in, payments, orders and safety checks are simulated. {kitchens} demo kitchens.
          </p>
        </div>

        {/* Tonight's boxes, locked until the drop */}
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-0 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {tonight.map((l, i) => {
              const r = restaurantMap.get(l.restaurantId);
              return (
                <button
                  type="button"
                  key={`${l.id}-${live ? 'live' : 'locked'}`}
                  onClick={() => goRole('customer')}
                  aria-label={live ? `Order ${l.name}: sign in as a student` : `${l.name} unlocks at 10 PM: sign in as a student`}
                  style={live ? { animationDelay: `${i * 90}ms` } : undefined}
                  className={`group relative flex w-[72vw] max-w-[300px] shrink-0 snap-start flex-col justify-start overflow-hidden rounded-t-3xl bg-white text-left text-night sm:w-auto sm:max-w-none ${
                    live ? 'animate-unlock' : ''
                  }`}
                >
                  <div className={`relative h-36 overflow-hidden bg-zinc-100 sm:h-40 ${live ? '' : 'saturate-[.35]'}`}>
                    <FoodImage src={l.image} dishName={l.name} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <span
                    className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                      live ? 'bg-[#FC8019] text-night' : 'bg-night text-white'
                    }`}
                  >
                    {live ? (
                      <>
                        <span className="h-1.5 w-1.5 rounded-full bg-night" /> Live now
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" /> Unlocks 10 PM
                      </>
                    )}
                  </span>
                  <div className="px-4 pb-8 pt-3.5">
                    <div className="flex items-start gap-2">
                      <VegBadge isVeg={l.isVeg} className="mt-1" />
                      <div className="min-w-0">
                        <div className="line-clamp-2 font-display text-lg font-bold leading-snug">{l.name}</div>
                        <div className="truncate text-sm text-zinc-600">{r?.name}</div>
                      </div>
                    </div>
                    <div className="tabular mt-2 flex items-baseline gap-2">
                      <span className="font-display text-xl font-extrabold">₹{l.nightDropPrice}</span>
                      <span className="text-sm text-zinc-500 line-through">₹{l.referencePrice}</span>
                      <span className="ml-auto text-xs font-bold text-orange-ink">{l.totalPortions} portions</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== How it works: the night's run-of-show ===== */}
      <section id="how" className="scroll-mt-4 mx-auto max-w-7xl px-5 pb-20 pt-20 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">
              Every night has a new menu.
              <span className="text-orange-ink"> Every meal gets a chance.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-zinc-700">
              Restaurants buy ingredients for an unpredictable day. At closing time some safe, unused
              ingredients and some kitchen capacity are left over. Night Drop turns them into freshly
              cooked Night Boxes, released at one fixed time every night.
            </p>
          </div>

          <ol className="relative">
            {TIMELINE.map((t, i) => {
              const done = nextIdx === -1 ? true : i < nextIdx;
              const isNext = i === nextIdx;
              return (
                <li key={t.time} className="relative grid grid-cols-[88px_1fr] gap-4 pb-8 last:pb-0 sm:grid-cols-[110px_1fr]">
                  {i < TIMELINE.length - 1 && (
                    <span aria-hidden="true" className={`absolute left-[95px] top-4 h-full w-0.5 sm:left-[117px] ${done ? 'bg-[#FC8019]' : 'bg-zinc-300'}`} />
                  )}
                  <div className="tabular pt-0.5 text-right font-display text-lg font-bold">{t.time}</div>
                  <div className="relative pl-6">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[3px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
                        done ? 'border-[#FC8019] bg-[#FC8019]' : isNext ? 'border-[#FC8019] bg-paper' : 'border-zinc-300 bg-paper'
                      }`}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-bold">{t.title}</h3>
                      {isNext && (
                        <span className="rounded-full bg-night px-2.5 py-0.5 text-xs font-bold text-white">Up next</span>
                      )}
                    </div>
                    <p className="mt-1 text-base leading-relaxed text-zinc-600">{t.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ===== Who gets what ===== */}
      <section className="border-y border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
          {ROLES.map((r) => (
            <div key={r.role} className="grid items-start gap-3 border-b border-zinc-200 py-8 last:border-0 md:grid-cols-[220px_1fr_auto] md:items-center md:gap-10">
              <h3 className="font-display text-3xl font-extrabold">{r.who}</h3>
              <p className="max-w-2xl text-lg leading-relaxed text-zinc-700">{r.gets}</p>
              <button
                type="button"
                onClick={() => goRole(r.role)}
                className="inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-xl px-1 text-sm font-bold text-orange-ink hover:underline md:px-0"
              >
                {r.role === 'customer' ? 'Try the student app' : r.role === 'partner' ? 'Open the kitchen dashboard' : 'Open the ops view'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Food safety ===== */}
      <section id="safety" className="scroll-mt-4 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <h2 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">
          Cooked fresh after you order. Nothing served before.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-700">
          The platform never decides that an ingredient is safe. The restaurant owner declares it with a
          checklist, and the kitchen cooks only after accepting the order. In this prototype every check is simulated.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-7 ring-1 ring-zinc-200">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold">
              <ChefHat className="h-5 w-5 text-[#1BA672]" /> The owner declares, for every ingredient
            </h3>
            <ul className="mt-5 space-y-3 text-base text-zinc-800">
              {['Stored safely', 'Within its use-by date', 'Never served or returned', 'Held within the permitted period'].map((x) => (
                <li key={x} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1BA672] text-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-night p-7 text-white">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold">
              <X className="h-5 w-5 text-[#FF6B7D]" /> Never allowed in a Night Box
            </h3>
            <ul className="mt-5 space-y-3 text-base text-zinc-200">
              {[
                'Food that was already served or returned',
                'Expired or badly stored ingredients',
                'Anything past its permitted holding period',
                'Anything that fails food-safety rules',
              ].map((x) => (
                <li key={x} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-3 shrink-0 rounded-full bg-[#FF6B7D]" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===== Business plan: where ₹149 goes ===== */}
      <section id="business" className="scroll-mt-4 bg-[#FC8019] text-night">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_440px] lg:gap-20 lg:px-12">
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">
              A ₹249 dinner for ₹149. Everyone still earns.
            </h2>
            <p className="mt-6 max-w-xl text-lg font-medium leading-relaxed">
              The restaurant funds the discount, because the ingredients and the kitchen time are already paid for.
              Swiggy earns its usual commission and delivery margin on an order that would not have happened.
            </p>
            <dl className="mt-10 grid max-w-xl gap-x-10 gap-y-7 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-bold">Waste avoided</dt>
                <dd className="mt-1 text-base leading-relaxed">
                  kg avoided = portions sold × declared kg per portion × p. We show p at 30%, 50% and 80% because nobody knows it yet.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold">Cannibalisation</dt>
                <dd className="mt-1 text-base leading-relaxed">
                  If 15% of Night Box orders replace a normal dinner order, Swiggy's margin drops to about ₹1.8. The pilot measures this.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold">Who funds the discount</dt>
                <dd className="mt-1 text-base leading-relaxed">
                  The restaurant, by default. Swiggy-funded promotions are capped and pilot-only.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold">Not in the first version</dt>
                <dd className="mt-1 text-base leading-relaxed">
                  A monthly Night Pass membership. It comes later, only if students keep coming back.
                </dd>
              </div>
            </dl>
          </div>

          <figure className="tabular self-start rounded-md bg-white p-7 shadow-[0_30px_60px_-20px_rgba(70,25,0,0.45)] sm:p-9">
            <figcaption>
              <div className="font-display text-2xl font-extrabold">One Night Box</div>
              <div className="mt-1 text-sm text-zinc-600">Illustrative numbers, not Swiggy data</div>
            </figcaption>
            <dl className="mt-5 text-base">
              {[
                ['Menu price', <s key="s">₹249</s>],
                ['Night Drop price', '₹149', true],
                ['Commission to Swiggy (20%)', '− ₹30'],
                ['Ingredients', '− ₹70'],
                ['Extra prep', '− ₹10'],
                ['Packaging', '− ₹8'],
              ].map(([k, v, strong]) => (
                <div key={k} className="flex justify-between border-b-[1.5px] border-dashed border-zinc-200 py-3">
                  <dt className={strong ? 'font-bold' : ''}>{k}</dt>
                  <dd className={strong ? 'font-bold' : ''}>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex items-baseline justify-between font-display text-3xl font-extrabold">
              <span>Restaurant keeps</span>
              <span className="text-[#12805A]">₹31</span>
            </div>
            <p className="mt-2 text-sm text-zinc-600">₹101 if those ingredients would otherwise be written off.</p>
            <div className="mt-6 rounded-xl bg-paper p-4 text-sm leading-relaxed">
              <div className="flex justify-between font-bold">
                <span>Swiggy keeps</span>
                <span>about ₹5 before cannibalisation</span>
              </div>
              <div className="mt-1 text-zinc-600">₹30 commission + ₹25 delivery fee − ₹45 rider − ₹5 payment and support.</div>
            </div>
          </figure>
        </div>
      </section>

      {/* ===== Pilot plan ===== */}
      <section id="pilot" className="scroll-mt-4 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">
              Four weeks, one campus, then a decision.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-zinc-700">
              Start with 5 restaurants in one campus area, grow to about 10, and compare against a control
              area with no Night Drop. At the end of each week the ops team picks Scale, Adjust or Stop.
            </p>
            <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-display text-2xl font-bold">
              {[
                ['Scale', 'bg-[#1BA672]'],
                ['Adjust', 'bg-amber-500'],
                ['Stop', 'bg-[#E43B4F]'],
              ].map(([d, dot]) => (
                <span key={d} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className={`h-3 w-3 rounded-full ${dot}`} />
                  {d}
                </span>
              ))}
            </p>
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold">We stop or adjust unless</h3>
            <ul className="mt-5 divide-y divide-zinc-200 border-y border-zinc-200 text-base">
              {[
                ['Sell-through', 'at least 60% of portions listed'],
                ['New demand', 'at least 40% of orders are new, not moved from normal dinner'],
                ['Swiggy margin', 'at least ₹0 without Swiggy-paid discounts'],
                ['Cancellations', 'under 5% over 7 days'],
                ['Safety', 'a meal is paused after 2 complaints in 24 hours'],
              ].map(([k, v]) => (
                <li key={k} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-6">
                  <span className="font-bold">{k}</span>
                  <span className="text-zinc-700">{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===== Close: enter the prototype ===== */}
      <section className="bg-night text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
          <h2 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">
            Try all three sides of tonight's drop.
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { ...ROLES[0], demo: 'Phone 9999900001, OTP 123456' },
              { ...ROLES[1], demo: 'owner@spiceroute.demo, Night@123' },
              { ...ROLES[2], demo: 'ops@nightdrop.demo, Ops@123' },
            ].map((r, i) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => goRole(r.role)}
                  className={`group flex min-h-[150px] flex-col justify-between rounded-3xl p-6 text-left transition ${
                    i === 0 ? 'bg-[#FC8019] text-night hover:bg-[#FF9A45]' : 'bg-night-2 ring-1 ring-night-3 hover:bg-night-3'
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <Icon className="h-6 w-6" />
                    <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                  </span>
                  <span>
                    <span className="block font-display text-2xl font-bold">{r.label}</span>
                    <span className={`mt-1 block text-sm ${i === 0 ? 'text-night/80' : 'text-zinc-400'}`}>Demo: {r.demo}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <footer className="mt-16 flex flex-col gap-3 border-t border-night-3 pt-8 text-sm text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
            <Wordmark tone="dark" size="sm" />
            <p className="max-w-2xl">
              Student prototype for Swiggy Food for Thought 2.0, inspired by familiar Swiggy app patterns. Not an
              official Swiggy product. All data, sign-ins, payments and safety checks are simulated.
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
