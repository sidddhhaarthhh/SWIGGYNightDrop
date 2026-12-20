import React from 'react';
import { PauseCircle, PlayCircle, Power } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { listingRepo } from '../../services/listingRepo.js';
import { StatusPill } from '../../components/StatusPill.jsx';
import { VegBadge } from '../../components/VegBadge.jsx';

export function OpsListingsPage() {
  const { state, dispatch } = useAppStore();
  const restaurantMap = new Map(state.restaurants.map((r) => [r.id, r]));

  const toggleRestaurant = (rest) => {
    listingRepo.toggleRestaurantPause(state, dispatch, rest.id, !rest.isPaused);
  };

  const toggleListing = (listing) => {
    const next = listing.status === 'paused' ? 'active' : 'paused';
    listingRepo.updateListingStatus(state, dispatch, listing.id, next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-extrabold">
          Restaurants &amp; Global Kill Switch
        </h2>
        <p className="text-xs text-zinc-500">
          Pausing any restaurant or listing updates Customer and Partner screens immediately.
        </p>
      </div>

      {/* Restaurants kill switch */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold">
          <Power className="h-4 w-4 text-red-600" />
          Restaurant Kill Switches
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {state.restaurants.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-200 p-3 text-xs"
            >
              <div>
                <div className="font-bold text-[#1B1B1F]">{r.name}</div>
                <div className="text-[11px] text-zinc-500">
                  Cancel: {r.cancellationRate}% · Share: {r.lateEveningOrderShare}%
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleRestaurant(r)}
                className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 font-bold ${
                  r.isPaused
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                }`}
              >
                {r.isPaused ? (
                  <>
                    <PlayCircle className="h-3.5 w-3.5" /> Resume Kitchen
                  </>
                ) : (
                  <>
                    <PauseCircle className="h-3.5 w-3.5" /> Pause Kitchen
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Listings table */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3">Night Box</th>
              <th className="px-4 py-3">Restaurant</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Kill Switch</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {state.listings.map((l) => {
              const rest = restaurantMap.get(l.restaurantId);
              return (
                <tr key={l.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-semibold">
                      <VegBadge isVeg={l.isVeg} />
                      <span>{l.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{rest?.name}</td>
                  <td className="px-4 py-3">
                    ₹{l.nightDropPrice}{' '}
                    <span className="text-zinc-400 line-through">₹{l.referencePrice}</span>
                  </td>
                  <td className="px-4 py-3">
                    {l.remainingPortions}/{l.totalPortions}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      status={rest?.isPaused ? 'paused' : l.status}
                      label={rest?.isPaused ? 'kitchen paused' : l.status.replace('_', ' ')}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {l.status !== 'sold_out' && l.status !== 'withdrawn' && (
                      <button
                        type="button"
                        onClick={() => toggleListing(l)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          l.status === 'paused'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {l.status === 'paused' ? 'Resume' : 'Pause'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
