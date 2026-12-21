import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Smartphone,
  Store,
  Truck,
  Wallet,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { getSession } from '../../auth/session.js';
import { orderRepo } from '../../services/orderRepo.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

const MODES = [
  { id: 'delivery', label: 'Hostel Delivery', sub: '₹25 fee · Doorstep', icon: Truck },
  { id: 'gate_pickup', label: 'Campus Gate Drop-off', sub: 'Free · Gate OTP', icon: MapPin },
  { id: 'pickup', label: 'Self Pickup', sub: 'Free · Kitchen counter', icon: Store },
];

export function CheckoutPage() {
  const { state, dispatch, clock } = useAppStore();
  const { selectedLoc } = useOutletContext() || {};
  const session = getSession();
  const navigate = useNavigate();

  const [mode, setMode] = useState('delivery');
  const [address, setAddress] = useState(selectedLoc || 'Hostel Block A, Campus');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [payError, setPayError] = useState('');
  const [orderError, setOrderError] = useState('');

  if (state.cart.items.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          title="Nothing to check out"
          description="Add a Night Box from the menu first."
          action={
            <Link
              to="/app"
              className="rounded-xl bg-[#FC8019] px-4 py-2 text-xs font-bold text-white"
            >
              Browse Night Drop
            </Link>
          }
        />
      </div>
    );
  }

  const lines = state.cart.items
    .map((item) => {
      const listing = state.listings.find((l) => l.id === item.listingId);
      if (!listing) return null;
      return {
        listingId: listing.id,
        restaurantId: listing.restaurantId,
        name: listing.name,
        qty: item.qty,
        price: listing.nightDropPrice,
        referencePrice: listing.referencePrice,
        discountFunding: listing.discountFunding || 'restaurant',
      };
    })
    .filter(Boolean);

  const primaryRestaurantId = lines[0]?.restaurantId;
  const restaurant = state.restaurants.find((r) => r.id === primaryRestaurantId);
  const discountFunding = lines[0]?.discountFunding || 'restaurant';

  const itemTotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const referenceTotal = lines.reduce((s, l) => s + l.referencePrice * l.qty, 0);
  const deliveryFee = mode === 'delivery' ? state.commercialTerms.deliveryFee : 0;
  const packagingFee = state.commercialTerms.packagingCost;
  const grandTotal = itemTotal + deliveryFee + packagingFee;

  const fundingLabel =
    discountFunding === 'swiggy'
      ? 'Swiggy-funded Night Drop discount'
      : discountFunding === 'split'
        ? 'Split 50/50 (Restaurant + Swiggy)'
        : 'Restaurant-funded surplus discount';

  const handleConfirmPayment = async () => {
    setPayError('');
    setOrderError('');

    if (state.demoSettings.forcePaymentFailure) {
      setPayError('Payment failed (Demo failure toggle is ON).');
      return;
    }

    try {
      const gateOtp =
        mode === 'gate_pickup' ? String(Math.floor(1000 + Math.random() * 9000)) : null;
      const pickupCode =
        mode === 'pickup' ? `ND-${Math.floor(10 + Math.random() * 89)}` : null;

      const finalAddress =
        mode === 'pickup'
          ? `${restaurant?.name || 'Kitchen'} Counter`
          : mode === 'gate_pickup'
            ? 'North Campus Main Gate'
            : address;

      const created = await orderRepo.placeOrder(
        state,
        dispatch,
        {
          customerId: session.userId,
          restaurantId: primaryRestaurantId,
          lines,
          mode,
          address: finalAddress,
          gateOtp,
          pickupCode,
          fees: { itemTotal, deliveryFee, packagingFee, grandTotal },
          discountFunding,
          paymentMethod,
        },
        clock
      );

      dispatch({
        type: 'SET_CART',
        payload: { items: [], heldUntilMs: null, expiredMessage: null },
      });
      setSheetOpen(false);
      navigate(`/app/orders/${created.id}`, {
        replace: true,
        state: { newOrder: created },
      });
    } catch (err) {
      setSheetOpen(false);
      setOrderError(err.message || 'Could not place order.');
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-zinc-700 shadow-2xs"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h1 className="font-display text-lg font-extrabold">Checkout</h1>
      </div>

      {orderError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <div>{orderError}</div>
            <Link to="/app" className="mt-1 inline-block underline">
              Back to Night Drop
            </Link>
          </div>
        </div>
      )}

      {/* Fulfilment Mode */}
      <div className="rounded-2xl bg-white p-4 shadow-2xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Choose handover mode
        </h2>
        <div className="mt-2.5 space-y-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-[#FC8019] bg-orange-50/50'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-[#FC8019]' : 'text-zinc-500'}`}
                  />
                  <div>
                    <div className="text-xs font-bold text-[#1B1B1F]">{m.label}</div>
                    <div className="text-[11px] text-zinc-500">{m.sub}</div>
                  </div>
                </div>
                {active && <CheckCircle2 className="h-4 w-4 text-[#FC8019]" />}
              </button>
            );
          })}
        </div>

        {mode === 'delivery' && (
          <div className="mt-3">
            <label
              htmlFor="delivery-address"
              className="mb-1 block text-xs font-medium text-zinc-600"
            >
              Delivery address
            </label>
            <input
              id="delivery-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-[#FC8019]"
            />
          </div>
        )}
      </div>

      {/* Bill summary */}
      <div className="space-y-2 rounded-2xl bg-white p-4 text-xs shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-bold uppercase tracking-wider text-zinc-500">
            Bill Details
          </h2>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
            {fundingLabel}
          </span>
        </div>
        <div className="flex justify-between pt-1 text-zinc-600">
          <span>Item Total (Menu ₹{referenceTotal})</span>
          <span className="font-semibold text-zinc-900">₹{itemTotal}</span>
        </div>
        <div className="flex justify-between text-zinc-600">
          <span>Delivery Fee</span>
          <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
        </div>
        <div className="flex justify-between text-zinc-600">
          <span>Packaging</span>
          <span>₹{packagingFee}</span>
        </div>
        <div className="flex justify-between border-t border-zinc-100 pt-2 text-sm font-extrabold text-[#1B1B1F]">
          <span>To Pay</span>
          <span>₹{grandTotal}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setPayError('');
          setSheetOpen(true);
        }}
        className="w-full rounded-xl bg-[#FC8019] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#E66E0D]"
      >
        Pay ₹{grandTotal}
      </button>

      {/* Simulated Payment Sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
          <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">
                Choose Payment Method
              </h2>
              <SimulatedBadge label="Simulated Payment" />
            </div>

            <div className="mt-3 space-y-2">
              {[
                { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
                { id: 'Card', label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'Cash', label: 'Cash on Handover', icon: Wallet },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(m.id);
                      setPayError('');
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs font-semibold ${
                      paymentMethod === m.id
                        ? 'border-[#FC8019] bg-orange-50'
                        : 'border-zinc-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#FC8019]" />
                      {m.label}
                    </span>
                    {paymentMethod === m.id && (
                      <CheckCircle2 className="h-4 w-4 text-[#FC8019]" />
                    )}
                  </button>
                );
              })}
            </div>

            {payError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <div className="font-bold">{payError}</div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmPayment}
                    className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white"
                  >
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayError('')}
                    className="rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-700"
                  >
                    Change method
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="w-1/3 rounded-xl border border-zinc-200 py-3 text-xs font-bold text-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="w-2/3 rounded-xl bg-[#1BA672] py-3 text-xs font-bold text-white hover:bg-[#168F61]"
              >
                Confirm &amp; Pay ₹{grandTotal}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
