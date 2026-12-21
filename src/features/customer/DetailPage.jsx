import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { VegBadge } from '../../components/VegBadge.jsx';
import { FoodImage } from '../../components/FoodImage.jsx';
import { calculateSavings } from '../../lib/pricing.js';
import { canOrderListing } from '../../lib/validators.js';
import { EmptyState } from '../../components/EmptyState.jsx';
import { SaveButton } from '../../components/SaveButton.jsx';

export function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, dispatch, clock } = useAppStore();
  const [feedback, setFeedback] = useState('');
  // Declared before any early return so hook order never changes between renders.
  const [capError, setCapError] = useState('');

  const listing = state.listings.find((l) => l.id === id);
  const restaurant = state.restaurants.find((r) => r.id === listing?.restaurantId);

  if (!listing) {
    return (
      <div className="p-4">
        <EmptyState
          title="Night Box not found"
          description="This listing may have been removed."
          action={
            <Link
              to="/app"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FC8019] px-5 text-sm font-bold text-night hover:bg-[#E66E0D]"
            >
              Back to Night Drop
            </Link>
          }
        />
      </div>
    );
  }

  const { amount: saveAmount, pct: savePct } = calculateSavings(
    listing.referencePrice,
    listing.nightDropPrice
  );

  const existingInCart = state.cart.items.find((i) => i.listingId === listing.id)?.qty || 0;
  const maxPerCustomer = state.config?.maxPerCustomer ?? 2;
  const atCap = existingInCart >= maxPerCustomer;

  const check = canOrderListing({
    listing,
    qty: existingInCart + 1,
    clockState: clock,
    config: state.config,
    restaurant,
  });

  // Check if item itself is available (ignoring the per-customer cap)
  const itemAvailable = canOrderListing({
    listing,
    qty: 1,
    clockState: clock,
    config: state.config,
    restaurant,
  });

  const otherDishes = state.listings.filter(
    (l) =>
      l.restaurantId === listing.restaurantId &&
      l.id !== listing.id &&
      l.status !== 'withdrawn'
  );

  const handleAddToCart = () => {
    if (atCap) {
      // The button reads "View or Checkout" at the cap, so take the customer to the cart.
      navigate('/app/cart');
      return;
    }
    if (!check.ok) {
      setFeedback(check.reason);
      return;
    }
    setCapError('');
    const nextItems = existingInCart
      ? state.cart.items.map((i) =>
          i.listingId === listing.id ? { ...i, qty: i.qty + 1 } : i
        )
      : [...state.cart.items, { listingId: listing.id, qty: 1 }];

    const heldUntilMs = clock.nowMs + state.config.cartHoldSeconds * 1000;
    dispatch({
      type: 'SET_CART',
      payload: { items: nextItems, heldUntilMs, expiredMessage: null },
    });
    setFeedback('Added! Stock held for 3 minutes.');
  };

  const handleRemind = () => {
    dispatch({ type: 'TOGGLE_REMINDER', payload: listing.id });
    setFeedback('Reminder saved for the next Night Drop.');
  };

  return (
    <div className="mx-auto max-w-6xl pb-6 lg:px-8 lg:py-8">
      <div className="lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-8">
      <div className="relative h-60 bg-zinc-900 sm:h-72 lg:sticky lg:top-24 lg:h-[520px] lg:overflow-hidden lg:rounded-3xl">
        <FoodImage
          src={listing.image}
          dishName={listing.name}
          alt={`${listing.name} with ${listing.ingredients?.join(', ') || 'fresh ingredients'}`}
          className="h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="absolute left-3 top-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <SaveButton kind="listings" id={listing.id} label={listing.name} className="absolute right-3 top-3" />
        <div className="absolute bottom-3 left-3 rounded-lg bg-[#FC8019] px-3 py-1.5 text-sm font-extrabold text-night">
          Save ₹{saveAmount} ({savePct}% off)
        </div>
      </div>

      <div className="space-y-4 p-4 lg:p-0">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <VegBadge isVeg={listing.isVeg} className="mt-1" />
              <div>
                <h1 className="font-display text-2xl font-extrabold text-night lg:text-3xl">
                  {listing.name}
                </h1>
                <p className="text-sm text-zinc-600">
                  {restaurant?.name} · {listing.category}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#1BA672] px-2 py-0.5 text-xs font-bold text-white">
              <Star className="h-3 w-3 fill-current" />
              {listing.rating} ({listing.ratingCount})
            </span>
          </div>

          <div className="mt-3 flex items-baseline justify-between border-t border-zinc-100 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="tabular font-display text-3xl font-extrabold text-night">
                ₹{listing.nightDropPrice}
              </span>
              <span className="text-sm font-medium text-zinc-600 line-through">
                ₹{listing.referencePrice}
              </span>
            </div>
            <span
              className={`text-xs font-bold ${
                listing.remainingPortions <= 3 ? 'text-red-600' : 'text-zinc-700'
              }`}
            >
              {listing.remainingPortions > 0
                ? `${listing.remainingPortions} portions left`
                : 'Sold out'}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {listing.prepTimeMins}m prep · {listing.deliveryEtaMins}m ETA
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {restaurant?.distanceKm} km away
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <SaveButton kind="listings" id={listing.id} label={listing.name} variant="pill" />
            {restaurant && (
              <SaveButton kind="restaurants" id={restaurant.id} label={restaurant.name} variant="pill" />
            )}
          </div>

          {feedback && (
            <div className="mt-3 rounded-xl bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-900">
              {feedback}
            </div>
          )}

          <div className="mt-4">
            {itemAvailable.ok ? (
              <div className="space-y-2">
                {atCap && (
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-center text-xs font-medium text-zinc-700">
                    Limit reached: {maxPerCustomer} portions per meal in your cart.
                  </div>
                )}
                {capError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-bold text-red-700">
                    {capError}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`min-h-[52px] w-full rounded-xl py-3 text-base font-bold transition ${
                    atCap
                      ? 'bg-zinc-700 text-white hover:bg-zinc-800'
                      : 'bg-[#FC8019] text-night hover:bg-[#E66E0D]'
                  }`}
                >
                  {atCap
                    ? `Max ${maxPerCustomer} in Cart · View or Checkout`
                    : `Add to Cart · ₹${listing.nightDropPrice}${
                        existingInCart > 0 ? ` (${existingInCart} in cart)` : ''
                      }`}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-bold text-red-700">
                  {check.reason}
                </div>
                {(!clock.isLive || listing.remainingPortions <= 0 || listing.status === 'paused') && (
                  <button
                    type="button"
                    onClick={handleRemind}
                    className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white py-2.5 text-xs font-bold text-zinc-800 hover:bg-zinc-50"
                  >
                    <Bell className="h-3.5 w-3.5 text-[#FC8019]" />
                    Remind me for next drop
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Ingredients, Allergens & Safety Declaration */}
        <div className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Ingredients used
            </h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {listing.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-3">
            <h2 className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-zinc-500">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Allergens
            </h2>
            <p className="mt-1 text-xs text-zinc-700">
              {listing.allergens?.length ? listing.allergens.join(', ') : 'None declared'}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-[#1BA672]" />
              Owner Safety Declaration (Simulated)
            </div>
            <p className="mt-1 text-xs text-emerald-800">
              {listing.safetyDeclaration} Made fresh from leftover ingredients only after your order is accepted.
            </p>
          </div>
        </div>

        {/* Restaurant other dishes */}
        {otherDishes.length > 0 && (
          <div className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
            <h2 className="font-display text-sm font-bold text-[#1B1B1F]">
              More from {restaurant?.name}
            </h2>
            <div className="mt-2.5 space-y-2">
              {otherDishes.map((d) => (
                <Link
                  key={d.id}
                  to={`/app/listing/${d.id}`}
                  className="flex items-center justify-between rounded-xl border border-zinc-100 p-2.5 hover:bg-zinc-50"
                >
                  <div className="flex items-center gap-2">
                    <VegBadge isVeg={d.isVeg} />
                    <div>
                      <div className="text-xs font-bold">{d.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        ₹{d.nightDropPrice}{' '}
                        <span className="line-through">₹{d.referencePrice}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-orange-ink">View</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
