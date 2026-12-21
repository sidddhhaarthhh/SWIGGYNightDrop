import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, KeyRound, PackageCheck, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { orderRepo } from '../../services/orderRepo.js';
import { EmptyState } from '../../components/EmptyState.jsx';

const STEPS = [
  { key: 'placed', label: 'Order Placed', sub: 'Waiting for kitchen to accept' },
  { key: 'accepted', label: 'Accepted', sub: 'Kitchen confirmed your Night Box' },
  { key: 'preparing', label: 'Preparing Fresh', sub: 'Cooked fresh after acceptance' },
  { key: 'ready', label: 'Ready', sub: 'Packed and sealed for handover' },
  { key: 'out_for_delivery', label: 'Out for Delivery / Ready for Pickup', sub: 'On the way to handover point' },
  { key: 'delivered', label: 'Delivered', sub: 'Enjoy your Night Box!' },
];

export function TrackingPage() {
  const { id } = useParams();
  const location = useLocation();
  const { state, dispatch, clock } = useAppStore();
  const [timedOut, setTimedOut] = useState(false);

  const order =
    state.orders.find((o) => o.id === id) ||
    (location.state?.newOrder?.id === id ? location.state.newOrder : null);
  const restaurant = state.restaurants.find((r) => r.id === order?.restaurantId);

  useEffect(() => {
    if (order) {
      setTimedOut(false);
      return;
    }
    const timer = setTimeout(() => setTimedOut(true), 2000);
    return () => clearTimeout(timer);
  }, [order, id]);

  const latestRef = useRef({ state, dispatch, clock });
  latestRef.current = { state, dispatch, clock };

  // Optional auto-progress demo toggle (use ref so 1s NightClock ticks don't reset the 3.5s timer)
  useEffect(() => {
    if (!state.demoSettings.autoProgressOrders || !order) return;
    if (order.status === 'delivered' || order.status === 'rejected') return;

    const idx = STEPS.findIndex((s) => s.key === order.status);
    if (idx < 0 || idx >= STEPS.length - 1) return;

    const timer = setTimeout(() => {
      const { state: s, dispatch: d, clock: c } = latestRef.current;
      orderRepo.updateStatus(s, d, order.id, STEPS[idx + 1].key, c);
    }, 3500);
    return () => clearTimeout(timer);
  }, [state.demoSettings.autoProgressOrders, order?.id, order?.status]);

  if (!order) {
    if (!timedOut) {
      return (
        <div className="p-6 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#FC8019] border-t-transparent" />
          <p className="mt-3 text-xs font-semibold text-zinc-600">
            Confirming your Night Drop order...
          </p>
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-5 lg:py-8">
        <EmptyState
          title="Order not found"
          description="We could not locate this order ID. Check your recent orders list."
          action={
            <Link
              to="/app/orders"
              className="rounded-xl bg-[#FC8019] px-4 py-2 text-xs font-bold text-night hover:bg-[#E66E0D]"
            >
              View orders
            </Link>
          }
        />
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === order.status);
  const isRejected = order.status === 'rejected';
  const currentStep = STEPS[currentIdx] || STEPS[0];

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 lg:py-8">
      {/* Large status hero */}
      <div
        className={`rounded-2xl p-5 text-white shadow-md ${
          isRejected ? 'bg-red-700' : 'bg-night'
        }`}
      >
        <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
          Order #{order.id} · {restaurant?.name}
        </div>
        <h1 className="mt-1 font-display text-2xl font-extrabold">
          {isRejected ? 'Order Rejected' : currentStep.label}
        </h1>
        <p className="mt-1 text-xs text-zinc-300">
          {isRejected
            ? 'Automatic refund has been issued to your payment method.'
            : currentStep.sub}
        </p>

        {(order.gateOtp || order.pickupCode) && !isRejected && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-zinc-800 px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 text-xs text-zinc-300">
              <KeyRound className="h-4 w-4 text-[#FC8019]" />
              {order.gateOtp ? 'Campus Gate OTP' : 'Pickup Code'}
            </span>
            <span className="font-mono text-lg font-extrabold text-[#FC8019]">
              {order.gateOtp || order.pickupCode}
            </span>
          </div>
        )}
      </div>

      {/* Vertical status timeline */}
      {!isRejected ? (
        <div className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
            Live Status Timeline
          </h2>
          <div className="space-y-4">
            {STEPS.map((step, idx) => {
              const done = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div key={step.key} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        done
                          ? 'bg-[#1BA672] text-white'
                          : 'border border-zinc-300 bg-white text-zinc-400'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                    </div>
                    {idx < STEPS.length - 1 && (
                      <div
                        className={`mt-1 h-5 w-0.5 ${
                          idx < currentIdx ? 'bg-[#1BA672]' : 'bg-zinc-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pt-0.5">
                    <div
                      className={`text-xs font-bold ${
                        isCurrent
                          ? 'text-[#FC8019]'
                          : done
                            ? 'text-[#1B1B1F]'
                            : 'text-zinc-400'
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="text-[11px] text-zinc-500">{step.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <XCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>
            The kitchen could not accept this order. Full refund (₹{order.fees?.grandTotal}) initiated.
          </span>
        </div>
      )}

      {/* Order items */}
      <div className="rounded-3xl bg-white p-5 text-sm ring-1 ring-zinc-200">
        <div className="flex items-center gap-1.5 font-bold text-[#1B1B1F]">
          <PackageCheck className="h-4 w-4 text-[#FC8019]" />
          <span>Order Summary</span>
        </div>
        <div className="mt-2 space-y-1 text-zinc-600">
          {order.lines.map((l) => (
            <div key={l.listingId} className="flex justify-between">
              <span>
                {l.qty} × {l.name}
              </span>
              <span className="font-semibold">₹{l.price * l.qty}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between border-t border-zinc-100 pt-2 font-bold text-[#1B1B1F]">
          <span>Paid ({order.paymentMethod})</span>
          <span>₹{order.fees?.grandTotal}</span>
        </div>
      </div>
    </div>
  );
}
