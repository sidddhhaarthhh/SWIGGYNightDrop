import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Pause, Play, PlusCircle, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { listingRepo } from '../../services/listingRepo.js';
import { StatusPill } from '../../components/StatusPill.jsx';
import { VegBadge } from '../../components/VegBadge.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { selectActiveListings } from '../../lib/selectors.js';

export function ListingsPage() {
  const { state, dispatch } = useAppStore();
  const { restaurant } = useOutletContext();

  const myListings = state.listings.filter((l) => l.restaurantId === restaurant?.id);
  const myActiveCount = selectActiveListings(myListings, state.restaurants).length;

  const handleStatus = (listingId, nextStatus) => {
    listingRepo.updateListingStatus(state, dispatch, listingId, nextStatus);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold">Your Night Boxes</h2>
          <p className="text-xs text-zinc-600">
            {myActiveCount} active · Live stock updates automatically as customers order.
          </p>
        </div>
        <Link
          to="/partner/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FC8019] px-4 py-2 text-xs font-bold text-white hover:bg-[#E66E0D]"
        >
          <PlusCircle className="h-4 w-4" />
          New Night Box
        </Link>
      </div>

      {myListings.length === 0 ? (
        <EmptyState
          title="No Night Boxes published yet"
          description="Create your first Night Box from eligible ingredients."
        />
      ) : (
        <div className="space-y-3">
          {myListings.map((l) => (
            <div
              key={l.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <VegBadge isVeg={l.isVeg} className="mt-1" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold">{l.name}</span>
                    <StatusPill status={l.status} label={l.status.replace('_', ' ')} />
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">
                    ₹{l.nightDropPrice}{' '}
                    <span className="line-through">₹{l.referencePrice}</span> · Wave:{' '}
                    {l.wave === 'late_drop' ? 'Late Drop' : '10 PM'} · Stock:{' '}
                    <strong>
                      {l.remainingPortions} / {l.totalPortions}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {l.status === 'active' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(l.id, 'paused')}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </button>
                )}
                {l.status === 'paused' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(l.id, 'active')}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Resume
                  </button>
                )}
                {l.status !== 'withdrawn' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(l.id, 'withdrawn')}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
