import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Clock, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { formatCountdown } from '../../clock/NightClock.js';
import { canOrderListing } from '../../lib/validators.js';
import { VegBadge } from '../../components/VegBadge.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

export function CartPage() {
  const { state, dispatch, clock } = useAppStore();
  const navigate = useNavigate();

  const holdSecondsLeft = state.cart.heldUntilMs
    ? Math.max(0, Math.floor((state.cart.heldUntilMs - clock.nowMs) / 1000))
    : 0;

  const updateQty = (listingId, delta) => {
    const nextItems = state.cart.items
      .map((item) =>
        item.listingId === listingId ? { ...item, qty: item.qty + delta } : item
      )
      .filter((item) => item.qty > 0);

    dispatch({
      type: 'SET_CART',
      payload: {
        items: nextItems,
        heldUntilMs: nextItems.length
          ? state.cart.heldUntilMs || clock.nowMs + state.config.cartHoldSeconds * 1000
          : null,
        expiredMessage: null,
      },
    });
  };

  if (state.cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 lg:py-8">
        {state.cart.expiredMessage && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{state.cart.expiredMessage}</span>
          </div>
        )}
        <EmptyState
          icon={ShoppingBag}
          title="Your Night Drop cart is empty"
          description="Add freshly prepared Night Boxes before stock runs out."
          action={
            <Link
              to="/app"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FC8019] px-5 text-sm font-bold text-night hover:bg-[#E66E0D]"
            >
              Browse Night Drop
            </Link>
          }
        />
      </div>
    );
  }

  let allAvailable = true;
  const enriched = state.cart.items.map((item) => {
    const listing = state.listings.find((l) => l.id === item.listingId);
    const restaurant = state.restaurants.find((r) => r.id === listing?.restaurantId);
    const check = canOrderListing({
      listing,
      qty: item.qty,
      clockState: clock,
      config: state.config,
      restaurant,
    });
    if (!check.ok) allAvailable = false;
    return { ...item, listing, restaurant, check };
  });

  const itemTotal = enriched.reduce(
    (sum, i) => sum + (i.listing ? i.listing.nightDropPrice * i.qty : 0),
    0
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 lg:py-8">
      <h1 className="font-display text-3xl font-extrabold">Your cart</h1>
      <div className="flex items-center justify-between rounded-xl bg-night px-3.5 py-2.5 text-xs text-white">
        <span className="flex items-center gap-1.5 font-medium">
          <Clock className="h-4 w-4 text-[#FC8019]" />
          Stock held for you
        </span>
        <span className="font-mono font-bold text-[#FC8019]">
          {formatCountdown(holdSecondsLeft)}
        </span>
      </div>

      <div className="space-y-3">
        {enriched.map(({ listingId, qty, listing, restaurant, check }) => {
          if (!listing) return null;
          const maxCap = Math.min(state.config.maxPerCustomer, listing.remainingPortions);
          return (
            <div
              key={listingId}
              className="rounded-3xl bg-white p-4 ring-1 ring-zinc-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <VegBadge isVeg={listing.isVeg} className="mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-[#1B1B1F]">
                      {listing.name}
                    </div>
                    <div className="text-xs text-zinc-500">{restaurant?.name}</div>
                    <div className="mt-1 text-xs font-bold text-[#1B1B1F]">
                      ₹{listing.nightDropPrice} × {qty} = ₹{listing.nightDropPrice * qty}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(listingId, -1)}
                    aria-label="Decrease quantity"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  >
                    {qty === 1 ? <Trash2 className="h-4 w-4 text-red-600" /> : <Minus className="h-4 w-4" />}
                  </button>
                  <span className="w-6 text-center text-xs font-bold">{qty}</span>
                  <button
                    type="button"
                    disabled={qty >= maxCap}
                    onClick={() => updateQty(listingId, 1)}
                    aria-label="Increase quantity"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {!check.ok && (
                <div className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700">
                  Unavailable: {check.reason}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>Item Total</span>
          <span>₹{itemTotal}</span>
        </div>
        <p className="mt-1 text-[11px] text-zinc-500">
          Max {state.config.maxPerCustomer} portions per meal. Delivery &amp; packaging calculated at checkout.
        </p>

        <button
          type="button"
          disabled={!allAvailable}
          onClick={() => navigate('/app/checkout')}
          className="mt-4 min-h-[52px] w-full rounded-xl bg-[#FC8019] py-3 text-base font-bold text-night transition hover:bg-[#E66E0D] disabled:bg-zinc-300"
        >
          {allAvailable ? 'Proceed to Checkout' : 'Remove unavailable items to continue'}
        </button>
      </div>
    </div>
  );
}
