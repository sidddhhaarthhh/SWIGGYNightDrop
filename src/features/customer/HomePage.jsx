import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellRing, ChefHat, Clock, Flame, Sparkles, Star } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { ListingCard } from '../../components/ListingCard.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { SaveButton } from '../../components/SaveButton.jsx';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';
import { selectActiveListings } from '../../lib/selectors.js';

const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');
function clockParts(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return [pad(s / 3600), pad((s % 3600) / 60), pad(s % 60)];
}

export function HomePage() {
  const { state, dispatch, clock } = useAppStore();
  const isReminded = state.reminders.includes('next_drop');

  const restaurantMap = new Map(state.restaurants.map((r) => [r.id, r]));
  const visibleListings = state.listings.filter((l) => l.status !== 'withdrawn');
  const activeListings = selectActiveListings(state.listings, state.restaurants);
  const activeRestCount = state.restaurants.filter((r) => !r.isPaused).length;
  const savedIds = new Set(state.saved?.listings || []);
  const followed = new Set(state.saved?.restaurants || []);
  const savedTonight = visibleListings.filter(
    (l) => savedIds.has(l.id) || followed.has(l.restaurantId)
  );

  const toggleReminder = () => {
    dispatch({ type: 'TOGGLE_REMINDER', payload: 'next_drop' });
  };

  const [hh, mm, ss] = clockParts(clock.secondsToNext);

  const hero = {
    PRE_DROP: {
      tag: 'Opens at 10:00 PM',
      title: "Tonight's Night Drop opens at 10 PM",
      body: `${activeRestCount} kitchens are cooking up tonight's menu from leftover ingredients they've declared safe.`,
      clockLabel: 'Starts in',
    },
    WAITING_ROOM: {
      tag: 'Waiting room',
      title: "You're in. Boxes unlock at 10 PM.",
      body: 'Stay on this screen. Night Boxes unlock on their own when the clock hits 10:00 PM.',
      clockLabel: 'Opening in',
    },
    LIVE: {
      tag: clock.isLateDrop ? 'Late Drop is live' : 'Night Drop is live',
      title: 'Fresh Night Boxes near you',
      body: 'Made fresh from leftover ingredients declared safe by each kitchen, cooked only after they accept your order.',
      clockLabel: clock.isLateDrop ? 'Final round ends in' : 'Orders close in',
    },
    ENDED: {
      tag: 'Ended for tonight',
      title: "Tonight's Night Drop has ended",
      body: clock.closedByDemo
        ? 'See you tomorrow at 10 PM. Every meal gets a chance.'
        : 'Next drop tonight at 10 PM. Every meal gets a chance.',
      clockLabel: 'Next drop in',
    },
  }[clock.phase];

  const live = clock.phase === 'LIVE';

  return (
    <div>
      {/* ===== Night hero with the drop clock ===== */}
      <section className="bg-night text-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:py-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12 lg:px-8 lg:py-12">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  live ? 'bg-[#FC8019] text-night' : clock.phase === 'WAITING_ROOM' ? 'bg-amber-400/20 text-amber-200' : 'bg-night-3 text-zinc-200'
                }`}
              >
                {live ? <span className="h-2 w-2 rounded-full bg-night animate-pulse-soft" /> : <Clock className="h-3.5 w-3.5" />}
                {hero.tag}
              </span>
              {clock.isLateDrop && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500 px-2.5 py-1 text-xs font-bold text-white">
                  <Sparkles className="h-3 w-3" /> Second round
                </span>
              )}
              <SimulatedBadge label="Prototype" className="lg:hidden" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.05] sm:text-4xl lg:text-5xl">
              {hero.title}
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-zinc-300">{hero.body}</p>
            {!live && (
              <button
                type="button"
                onClick={toggleReminder}
                aria-pressed={isReminded}
                className={`mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 text-sm font-bold transition ${
                  isReminded ? 'bg-[#1BA672] text-white' : 'bg-[#FC8019] text-night hover:bg-[#FF9A45]'
                }`}
              >
                {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                {isReminded ? 'Reminder set for 9:55 PM' : 'Remind me at 9:55 PM'}
              </button>
            )}
            {live && (
              <a
                href="#tonight"
                className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FC8019] px-5 text-sm font-bold text-night hover:bg-[#FF9A45]"
              >
                <Flame className="h-4 w-4" />
                See {activeListings.length} live Night Boxes
              </a>
            )}
          </div>

          <div className="rounded-3xl bg-night-2 p-5 ring-1 ring-night-3 sm:p-6 lg:justify-self-end">
            <div className="text-sm font-semibold text-zinc-400">{hero.clockLabel}</div>
            <div
              role="timer"
              aria-label={`${Number(hh)} hours ${Number(mm)} minutes ${Number(ss)} seconds`}
              className="tabular mt-1 font-display font-extrabold leading-none tracking-[-0.04em] text-[#FC8019]"
              style={{ fontSize: 'clamp(3.5rem, 13vw, 6.5rem)' }}
            >
              {hh}
              <span className="clock-colon text-zinc-600">:</span>
              {mm}
              <span className="clock-colon text-zinc-600">:</span>
              {ss}
            </div>
            {clock.phase === 'WAITING_ROOM' && (
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-night-3">
                <div
                  className="h-full rounded-full bg-[#FC8019] transition-all duration-1000"
                  style={{ width: `${Math.min(100, 100 - (clock.secondsToNext / 300) * 100)}%` }}
                />
              </div>
            )}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-zinc-400">
              <div className="rounded-xl bg-night px-2 py-2.5">
                <div className="tabular font-display text-xl font-bold text-white">{live ? activeListings.length : visibleListings.length}</div>
                {live ? 'live boxes' : 'boxes tonight'}
              </div>
              <div className="rounded-xl bg-night px-2 py-2.5">
                <div className="tabular font-display text-xl font-bold text-white">{activeRestCount}</div>
                kitchens
              </div>
              <div className="rounded-xl bg-night px-2 py-2.5">
                <div className="tabular font-display text-xl font-bold text-white">{state.config?.maxPerCustomer ?? 2}</div>
                max per meal
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 lg:px-8 lg:py-10">
        {/* ===== Fresh promise ===== */}
        <section className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-zinc-200 sm:items-center">
          <ChefHat className="mt-0.5 h-5 w-5 shrink-0 text-[#1BA672] sm:mt-0" />
          <p className="text-sm leading-relaxed text-zinc-700">
            Every Night Box is <strong className="text-night">made fresh from leftover ingredients</strong> the owner
            has declared safe, and cooked only after the kitchen accepts your order. Max 2 portions per meal.
          </p>
        </section>

        {/* ===== Saved meals in tonight's drop ===== */}
        {savedTonight.length > 0 && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">From your saved list</h2>
              <Link to="/app/saved" className="inline-flex min-h-[44px] items-center text-sm font-bold text-orange-ink hover:underline">
                Saved &amp; alerts
              </Link>
            </div>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
              {savedTonight.map((l) => (
                <Link
                  key={l.id}
                  to={`/app/listing/${l.id}`}
                  className="flex min-w-[240px] items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-zinc-200 hover:ring-[#FC8019]"
                >
                  <img src={l.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{l.name}</span>
                    <span className="tabular block text-xs text-zinc-600">
                      ₹{l.nightDropPrice} · {l.remainingPortions > 0 ? `${l.remainingPortions} left` : 'Sold out'}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ===== Kitchens ===== */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Kitchens in tonight&apos;s drop</h2>
            <Link to="/app/search" className="inline-flex min-h-[44px] items-center text-sm font-bold text-orange-ink hover:underline">
              Browse all
            </Link>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {state.restaurants.map((r) => (
              <div
                key={r.id}
                className="flex shrink-0 items-center gap-1 rounded-2xl bg-white py-1.5 pl-3.5 pr-1.5 ring-1 ring-zinc-200"
              >
                <Link to={`/app/search?restaurant=${r.id}`} className="min-h-[44px] py-1 pr-2 hover:underline">
                  <span className="block text-sm font-bold text-night">{r.name}</span>
                  <span className="flex items-center gap-1 text-xs text-zinc-600">
                    {r.distanceKm} km · <Star className="h-3 w-3 fill-current text-[#1BA672]" /> {r.rating}
                    {r.isPaused && <span className="font-semibold text-amber-700"> · Paused</span>}
                  </span>
                </Link>
                <SaveButton kind="restaurants" id={r.id} label={r.name} variant="compact" />
              </div>
            ))}
          </div>
        </section>

        {/* ===== Listing grid ===== */}
        <section id="tonight" className="scroll-mt-24">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold">
              {clock.isLive ? "Tonight's Night Boxes" : "Preview tonight's menu"}
            </h2>
            <span className="tabular text-sm font-medium text-zinc-600">
              {activeListings.length} live · {visibleListings.length} listed
            </span>
          </div>

          {visibleListings.length === 0 ? (
            <EmptyState
              title="No Night Boxes available"
              description="Check back at 10:00 PM when partner kitchens release tonight's drops."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  restaurant={restaurantMap.get(listing.restaurantId)}
                  clock={clock}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
