import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Lock, MapPin, PauseCircle, Star, Sparkles, XCircle } from 'lucide-react';
import { VegBadge } from './VegBadge.jsx';
import { FoodImage } from './FoodImage.jsx';
import { SaveButton } from './SaveButton.jsx';
import { calculateSavings } from '../lib/pricing.js';

export function ListingCard({ listing, restaurant, clock }) {
  const { amount: saveAmount } = calculateSavings(
    listing.referencePrice,
    listing.nightDropPrice
  );

  const isRestaurantPaused = restaurant?.isPaused;
  const isPaused = isRestaurantPaused || listing.status === 'paused';
  const isSoldOut = listing.status === 'sold_out' || listing.remainingPortions <= 0;
  const isLateDropLocked =
    listing.wave === 'late_drop' && !clock?.isLateDrop;
  const isLowStock =
    !isSoldOut && !isPaused && !isLateDropLocked && listing.remainingPortions <= 3;

  const stockPct =
    listing.totalPortions > 0
      ? Math.round((listing.remainingPortions / listing.totalPortions) * 100)
      : 0;

  return (
    <Link
      to={`/app/listing/${listing.id}`}
      className={`group flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(22,22,26,0.35)] ${
        isSoldOut || isPaused ? 'opacity-80' : ''
      }`}
    >
      <div className="relative h-44 w-full overflow-hidden bg-zinc-900 sm:h-48">
        <FoodImage
          src={listing.image}
          dishName={listing.name}
          alt={`${listing.name} with ${listing.ingredients?.join(', ') || 'fresh ingredients'}`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <SaveButton kind="listings" id={listing.id} label={listing.name} className="absolute right-3 top-3 z-10" />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pb-2.5 pt-8 text-white">
          <span className="rounded-lg bg-[#FC8019] px-2 py-0.5 text-xs font-extrabold tracking-tight text-night">
            Save ₹{saveAmount}
          </span>
          {listing.wave === 'late_drop' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold">
              <Sparkles className="h-3 w-3" />
              {clock?.isLateDrop ? 'Late Drop is live' : 'Late Drop · 12:30 AM'}
            </span>
          )}
        </div>

        {(isSoldOut || isPaused) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
              {isSoldOut ? (
                <>
                  <XCircle className="h-3.5 w-3.5 text-red-700" />
                  Sold out
                </>
              ) : (
                <>
                  <PauseCircle className="h-3.5 w-3.5 text-amber-700" />
                  Paused
                </>
              )}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <VegBadge isVeg={listing.isVeg} className="mt-0.5" />
            <div>
              <h3 className="font-display text-lg font-bold leading-snug text-night">
                {listing.name}
              </h3>
              <p className="text-sm text-zinc-600">
                {restaurant?.name} · {listing.category}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#1BA672] px-1.5 py-0.5 text-[11px] font-bold text-white">
            <Star className="h-3 w-3 fill-current" />
            {listing.rating}
          </span>
        </div>

        <div className="mb-3 mt-2.5 flex items-center gap-3 text-xs text-zinc-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {restaurant?.distanceKm} km
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {listing.prepTimeMins}m prep · {listing.deliveryEtaMins}m delivery
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="tabular font-display text-xl font-extrabold text-night">
              ₹{listing.nightDropPrice}
            </span>
            <span className="text-xs font-medium text-zinc-600 line-through">
              ₹{listing.referencePrice}
            </span>
          </div>

          <div className="text-right">
            {isSoldOut ? (
              <span className="text-xs font-bold text-red-700">Sold out</span>
            ) : isPaused ? (
              <span className="text-xs font-bold text-amber-800">Paused</span>
            ) : isLateDropLocked ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                <Lock className="h-3 w-3" />
                Opens 12:30 AM
              </span>
            ) : (
              <span
                className={`text-xs font-bold ${
                  isLowStock ? 'text-red-700' : 'text-zinc-700'
                }`}
              >
                {isLowStock
                  ? `Only ${listing.remainingPortions} left`
                  : `${listing.remainingPortions} left`}
              </span>
            )}
          </div>
        </div>

        {isLateDropLocked && !isSoldOut && !isPaused && (
          <div className="mt-2 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-800">
            Scheduled for Late Drop wave · Opens at 12:30 AM ({listing.remainingPortions} portions queued)
          </div>
        )}

        {!isSoldOut && !isPaused && !isLateDropLocked && (
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isLowStock ? 'bg-red-600' : 'bg-[#FC8019]'
              }`}
              style={{ width: `${Math.max(6, stockPct)}%` }}
            />
          </div>
        )}
      </div>
    </Link>
  );
}
