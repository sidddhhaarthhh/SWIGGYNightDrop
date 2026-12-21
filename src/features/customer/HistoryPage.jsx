import React from 'react';
import { Link } from 'react-router-dom';
import { Receipt, RotateCw } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { getSession } from '../../auth/session.js';
import { EmptyState } from '../../components/EmptyState.jsx';

export function HistoryPage() {
  const { state } = useAppStore();
  const session = getSession();

  const myOrders = state.orders.filter((o) => o.customerId === session?.userId);
  const restaurantMap = new Map(state.restaurants.map((r) => [r.id, r]));

  if (myOrders.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-5 lg:py-8">
        <EmptyState
          icon={Receipt}
          title="No Night Drop orders yet"
          description="Your tonight and past Night Drop orders will appear here."
          action={
            <Link
              to="/app"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FC8019] px-5 text-sm font-bold text-night hover:bg-[#E66E0D]"
            >
              Explore Night Drop
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-5 lg:py-8">
      <h1 className="font-display text-3xl font-extrabold text-night">
        Your Orders
      </h1>
      {myOrders.map((order) => {
        const rest = restaurantMap.get(order.restaurantId);
        const firstListingId = order.lines[0]?.listingId;
        const isActive =
          order.status !== 'delivered' && order.status !== 'rejected';
        return (
          <div
            key={order.id}
            className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-bold text-[#1B1B1F]">
                  {rest?.name || 'Kitchen'}
                </div>
                <div className="text-[11px] text-zinc-500">
                  Order #{order.id} · {order.mode.replace('_', ' ')}
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                  order.status === 'rejected'
                    ? 'bg-red-50 text-red-700'
                    : order.status === 'delivered'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-orange-wash text-orange-ink'
                }`}
              >
                {order.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="mt-2 text-xs text-zinc-600">
              {order.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5">
              <span className="tabular text-base font-extrabold">
                ₹{order.fees?.grandTotal}
              </span>
              <div className="flex gap-2">
                <Link
                  to={`/app/orders/${order.id}`}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-zinc-200 px-4 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                >
                  {isActive ? 'Track live' : 'View'}
                </Link>
                {firstListingId && (
                  <Link
                    to={`/app/listing/${firstListingId}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-wash px-4 text-sm font-bold text-orange-ink hover:bg-orange-100"
                  >
                    <RotateCw className="h-3 w-3" />
                    Next drop
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
