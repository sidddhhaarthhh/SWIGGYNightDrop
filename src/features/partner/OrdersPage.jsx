import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Check, ChefHat, ClipboardList, KeyRound, PackageCheck, Truck, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { orderRepo } from '../../services/orderRepo.js';
import { EmptyState } from '../../components/EmptyState.jsx';

export function OrdersPage() {
  const { state, dispatch, clock } = useAppStore();
  const { restaurant } = useOutletContext();

  const myOrders = state.orders.filter((o) => o.restaurantId === restaurant?.id);
  const activeCount = myOrders.filter((o) =>
    ['accepted', 'preparing', 'ready'].includes(o.status)
  ).length;
  const maxConcurrent = restaurant?.maxConcurrentOrders || 5;
  const atCapacity = activeCount >= maxConcurrent;

  const updateCapacity = (nextVal) => {
    const updated = state.restaurants.map((r) =>
      r.id === restaurant.id
        ? { ...r, maxConcurrentOrders: Math.max(1, Number(nextVal) || 1) }
        : r
    );
    dispatch({ type: 'UPDATE_STATE', payload: { restaurants: updated } });
  };

  const handleStatus = (orderId, nextStatus) => {
    orderRepo.updateStatus(state, dispatch, orderId, nextStatus, clock);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">Live Order Queue</h2>
          <p className="text-xs text-zinc-500">
            Cooking starts only after you accept. Rejections trigger an automatic refund and a strike.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
          <span className="font-semibold text-zinc-600">Max concurrent:</span>
          <input
            type="number"
            min={1}
            max={20}
            value={maxConcurrent}
            onChange={(e) => updateCapacity(e.target.value)}
            className="w-14 rounded-lg border border-zinc-200 px-2 py-1 text-center font-bold"
          />
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              atCapacity
                ? 'bg-red-100 text-red-700'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {activeCount}/{maxConcurrent} active
          </span>
        </div>
      </div>

      {atCapacity && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          Kitchen at max concurrent capacity ({maxConcurrent} active). Complete or hand over an order before accepting more.
        </div>
      )}

      {myOrders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No Night Drop orders yet"
          description="Orders placed by customers will appear here in real time."
        />
      ) : (
        <div className="space-y-3">
          {myOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-extrabold">
                      Order #{order.id}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-zinc-700">
                      {order.mode.replace('_', ' ')}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        order.status === 'rejected'
                          ? 'bg-red-50 text-red-700'
                          : order.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-orange-50 text-orange-ink'
                      }`}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-600">
                    {order.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')} ·{' '}
                    <strong>₹{order.fees?.itemTotal}</strong>
                  </div>
                </div>

                {(order.gateOtp || order.pickupCode) && (
                  <div className="flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-xs text-white">
                    <KeyRound className="h-3.5 w-3.5 text-[#FC8019]" />
                    <span>{order.gateOtp ? `Gate OTP: ${order.gateOtp}` : `Code: ${order.pickupCode}`}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3">
                {order.status === 'placed' && (
                  <>
                    <button
                      type="button"
                      disabled={atCapacity}
                      onClick={() => handleStatus(order.id, 'accepted')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#1BA672] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#168F61] disabled:bg-zinc-300"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatus(order.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject (Auto-refund)
                    </button>
                  </>
                )}

                {order.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(order.id, 'preparing')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FC8019] px-3 py-1.5 text-xs font-bold text-night hover:bg-[#E66E0D]"
                  >
                    <ChefHat className="h-3.5 w-3.5" />
                    Start Cooking Fresh
                  </button>
                )}

                {order.status === 'preparing' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(order.id, 'ready')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FC8019] px-3 py-1.5 text-xs font-bold text-night hover:bg-[#E66E0D]"
                  >
                    <PackageCheck className="h-3.5 w-3.5" />
                    Mark Ready
                  </button>
                )}

                {order.status === 'ready' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(order.id, 'out_for_delivery')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1B1B1F] px-3 py-1.5 text-xs font-bold text-white hover:bg-zinc-800"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Handed Over ({order.mode === 'delivery' ? 'Rider' : 'Counter'})
                  </button>
                )}

                {order.status === 'out_for_delivery' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(order.id, 'delivered')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1BA672] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#168F61]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Confirm Delivered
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
