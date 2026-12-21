import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellRing, Clock, ShieldCheck, Sparkles, Utensils } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { ListingCard } from '../../components/ListingCard.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { selectActiveListings } from '../../lib/selectors.js';

export function HomePage() {
  const { state, dispatch, clock } = useAppStore();
  const isReminded = state.reminders.includes('next_drop');

  const restaurantMap = new Map(state.restaurants.map((r) => [r.id, r]));
  const visibleListings = state.listings.filter((l) => l.status !== 'withdrawn');
  const activeListings = selectActiveListings(state.listings, state.restaurants);
  const activeRestCount = state.restaurants.filter((r) => !r.isPaused).length;

  const toggleReminder = () => {
    dispatch({ type: 'TOGGLE_REMINDER', payload: 'next_drop' });
  };

  return (
    <div className="space-y-4">
      {/* Dark Charcoal Hero (#1B1B1F) — fixed min-height to avoid layout shift */}
      <section className="min-h-[188px] bg-[#1B1B1F] px-4 py-5 text-white">
        {clock.phase === 'PRE_DROP' && (
          <div className="flex h-full flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
                Opens at 10:00 PM
              </span>
              <span className="text-xs text-zinc-400">
                {activeRestCount} restaurants joining
              </span>
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold leading-tight">
                Tonight&apos;s Night Drop opens at 10 PM
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                Every night has a new menu. Every meal gets a chance.
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                  Starts in
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#FC8019]">
                  {clock.countdownText}
                </div>
              </div>
              <button
                type="button"
                onClick={toggleReminder}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  isReminded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#FC8019] text-white hover:bg-[#E66E0D]'
                }`}
              >
                {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                {isReminded ? 'Reminder set (9:55 PM)' : 'Remind me'}
              </button>
            </div>
          </div>
        )}

        {clock.phase === 'WAITING_ROOM' && (
          <div className="flex h-full flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                <Clock className="h-3.5 w-3.5" />
                Waiting Room
              </span>
              <span className="text-xs text-zinc-300">
                {activeRestCount} kitchens ready
              </span>
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold leading-tight">
                You are in. Opening in{' '}
                <span className="font-mono text-[#FC8019]">{clock.countdownText}</span>
              </h1>
              <p className="mt-1 text-xs text-zinc-300">
                Stay on this screen — Night Boxes unlock automatically at 10:00 PM.
              </p>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div className="h-full w-4/5 animate-pulse rounded-full bg-[#FC8019]" />
            </div>
          </div>
        )}

        {clock.phase === 'LIVE' && (
          <div className="flex h-full flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FC8019] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white animate-pulse-soft">
                <span className="h-2 w-2 rounded-full bg-white" />
                NIGHT DROP IS LIVE
              </span>
              {clock.isLateDrop && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  <Sparkles className="h-3 w-3" />
                  Late Drop is live
                </span>
              )}
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold leading-tight">
                Fresh Night Boxes near you
              </h1>
              <p className="mt-1 text-xs text-zinc-300">
                Made fresh from leftover ingredients declared safe by each kitchen.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-800/80 px-3 py-2 text-xs">
              <span className="text-zinc-300">
                {clock.isLateDrop ? 'Final round until cutoff' : 'Orders close in'}
              </span>
              <span className="font-mono font-bold text-[#FC8019]">
                {clock.countdownText}
              </span>
            </div>
          </div>
        )}

        {clock.phase === 'ENDED' && (
          <div className="flex h-full flex-col justify-between space-y-3">
            <span className="w-fit rounded-full bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-400">
              Ended for tonight
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold leading-tight">
                Tonight&apos;s Night Drop has ended.
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                {clock.closedByDemo
                  ? 'See you tomorrow at 10 PM. Every meal gets a chance.'
                  : 'Next drop tonight at 10 PM. Every meal gets a chance.'}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-zinc-400">
                {clock.closedByDemo ? 'Next drop: tomorrow at 10:00 PM' : 'Next drop: tonight at 10:00 PM'}
              </span>
              <button
                type="button"
                onClick={toggleReminder}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                  isReminded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#FC8019] text-white hover:bg-[#E66E0D]'
                }`}
              >
                {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                {isReminded ? 'Reminder set (9:55 PM)' : 'Remind me'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* How Night Drop works + safety note */}
      <section className="mx-4 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold text-[#1B1B1F]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#1BA672]" />
          <span>How Night Drop works</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-zinc-600">
          <div className="rounded-xl bg-zinc-50 p-2">
            <div className="font-bold text-zinc-800">1. Released at 10 PM</div>
            <div>Kitchens list spare capacity</div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-2">
            <div className="font-bold text-zinc-800">2. Limited stock</div>
            <div>Max 2 per dish, sells out fast</div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-2">
            <div className="font-bold text-zinc-800">3. Cooked fresh</div>
            <div>Only after your order is accepted</div>
          </div>
        </div>
        <p className="mt-2.5 text-[11px] text-zinc-500">
          All Night Boxes are{' '}
          <strong className="text-zinc-700">
            made fresh from leftover ingredients
          </strong>{' '}
          that the restaurant owner has declared safe.
        </p>
      </section>

      {/* Restaurant strip */}
      <section className="px-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#1B1B1F]">
            Participating Kitchens
          </h2>
          <Link
            to="/app/search"
            className="text-xs font-semibold text-[#FC8019] hover:underline"
          >
            Browse all
          </Link>
        </div>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {state.restaurants.map((r) => (
            <Link
              key={r.id}
              to={`/app/search?restaurant=${r.id}`}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs shadow-2xs"
            >
              <Utensils className="h-3.5 w-3.5 text-[#FC8019]" />
              <div>
                <div className="font-bold text-[#1B1B1F]">{r.name}</div>
                <div className="text-[10px] text-zinc-500">
                  {r.distanceKm} km · ★ {r.rating}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Listing Grid */}
      <section className="px-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold text-[#1B1B1F]">
            {clock.isLive ? "Tonight's Night Boxes" : 'Preview Tonight’s Menu'}
          </h2>
          <span className="text-xs font-medium text-zinc-600">
            {activeListings.length} active · {visibleListings.length} listed
          </span>
        </div>

        {visibleListings.length === 0 ? (
          <EmptyState
            title="No Night Boxes available"
            description="Check back at 10:00 PM when partner kitchens release tonight's drops."
          />
        ) : (
          <div className="space-y-3.5">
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
  );
}
