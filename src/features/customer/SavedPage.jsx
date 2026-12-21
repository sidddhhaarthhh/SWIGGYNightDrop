import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellRing, Heart, Star, Utensils } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { computeSavedAlerts } from '../../lib/alerts.js';
import { ListingCard } from '../../components/ListingCard.jsx';
import { SaveButton } from '../../components/SaveButton.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

const TYPE_STYLE = {
  live: { dot: 'bg-[#FC8019]', label: 'Live' },
  upcoming: { dot: 'bg-night', label: 'Tonight' },
  sold_out: { dot: 'bg-zinc-400', label: 'Sold out' },
};

export function SavedPage() {
  const { state, dispatch, clock } = useAppStore();
  const saved = state.saved || { listings: [], restaurants: [] };
  const restaurantMap = new Map(state.restaurants.map((r) => [r.id, r]));

  const alerts = computeSavedAlerts({
    saved,
    listings: state.listings,
    restaurants: state.restaurants,
    clock,
  });
  const seen = new Set(state.seenAlertIds || []);
  const unseenIds = alerts.filter((a) => !seen.has(a.id)).map((a) => a.id);

  // Opening this page counts as reading the alerts.
  useEffect(() => {
    if (unseenIds.length) dispatch({ type: 'MARK_ALERTS_SEEN', payload: unseenIds });
  }, [unseenIds.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const savedListings = state.listings.filter(
    (l) => saved.listings.includes(l.id) && l.status !== 'withdrawn'
  );
  const isReminded = state.reminders.includes('next_drop');

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-5 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Saved &amp; alerts</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Save a Night Box or follow a kitchen. We tell you when it is in tonight&apos;s drop.
          </p>
        </div>
        <SimulatedBadge label="Simulated alerts" />
      </div>

      {/* Alerts */}
      <section aria-labelledby="alerts-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="alerts-h" className="font-display text-xl font-bold">
            Tonight&apos;s alerts
          </h2>
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_REMINDER', payload: 'next_drop' })}
            aria-pressed={isReminded}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold ${
              isReminded ? 'bg-[#1BA672] text-white' : 'border border-zinc-300 bg-white text-zinc-800'
            }`}
          >
            {isReminded ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            {isReminded ? '9:55 PM reminder on' : 'Turn on 9:55 PM reminder'}
          </button>
        </div>
        {alerts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-6 text-sm text-zinc-600">
            {saved.listings.length || saved.restaurants.length
              ? clock.isClosed
                ? "Tonight's drop has ended. Your saved meals will show up here at the next drop."
                : 'None of your saved meals or kitchens are in tonight’s drop yet.'
              : 'No alerts yet. Tap the heart on a Night Box, or follow a kitchen below.'}
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200">
            {alerts.map((a) => {
              const st = TYPE_STYLE[a.type];
              return (
                <li key={a.id}>
                  <Link
                    to={`/app/listing/${a.listingId}`}
                    className="flex min-h-[56px] items-center gap-3 px-4 py-3 hover:bg-zinc-50"
                  >
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.dot}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-night">{a.text}</span>
                      <span className="block text-xs text-zinc-500">
                        {a.restaurantName} · {a.reason === 'saved' ? 'You saved this meal' : 'You follow this kitchen'}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-orange-ink">{st.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Saved meals */}
      <section aria-labelledby="saved-h">
        <h2 id="saved-h" className="mb-3 font-display text-xl font-bold">
          Saved meals <span className="text-zinc-400">{savedListings.length}</span>
        </h2>
        {savedListings.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved meals"
            description="Tap the heart on any Night Box to save it and get an alert when it drops."
            action={
              <Link to="/app/search" className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FC8019] px-5 text-xs font-bold text-night hover:bg-[#E66E0D]">
                Find Night Boxes
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedListings.map((l) => (
              <ListingCard key={l.id} listing={l} restaurant={restaurantMap.get(l.restaurantId)} clock={clock} />
            ))}
          </div>
        )}
      </section>

      {/* Kitchens */}
      <section aria-labelledby="kitchens-h">
        <h2 id="kitchens-h" className="mb-3 font-display text-xl font-bold">
          Kitchens
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.restaurants.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-zinc-200">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-wash text-orange-ink">
                <Utensils className="h-5 w-5" />
              </span>
              <Link to={`/app/search?restaurant=${r.id}`} className="min-w-0 flex-1 hover:underline">
                <span className="block truncate text-sm font-bold">{r.name}</span>
                <span className="flex items-center gap-1 text-xs text-zinc-500">
                  {r.distanceKm} km · <Star className="h-3 w-3 fill-current text-[#1BA672]" /> {r.rating}
                  {r.isPaused && <span className="font-semibold text-amber-700"> · Paused</span>}
                </span>
              </Link>
              <SaveButton kind="restaurants" id={r.id} label={r.name} variant="pill" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
