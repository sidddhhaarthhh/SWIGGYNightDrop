import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { calculateOrderContribution } from '../../lib/contribution.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

export function PerformancePage() {
  const { state } = useAppStore();
  const { restaurant } = useOutletContext();
  const rid = restaurant?.id;

  const myListings = state.listings.filter((l) => l.restaurantId === rid);
  const portionsListed = myListings.reduce((s, l) => s + l.totalPortions, 0);

  const myOrders = state.orders.filter(
    (o) => o.restaurantId === rid && o.status !== 'rejected' && o.status !== 'cancelled'
  );
  const portionsSold = myOrders.reduce(
    (s, o) => s + (o.lines || []).reduce((ls, l) => ls + (l.qty || 0), 0),
    0
  );
  const sellThrough =
    portionsListed > 0 ? Math.round((portionsSold / portionsListed) * 100) : 0;

  const totalSales = myOrders.reduce(
    (s, o) =>
      s +
      (o.lines || []).reduce(
        (ls, l) => ls + (Number(l.price) || 0) * (Number(l.qty) || 0),
        0
      ),
    0
  );
  const contrib = calculateOrderContribution(state.commercialTerms);
  const ingredientRecovered = Math.round(totalSales * 0.45);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold">Night Performance</h2>
          <p className="text-xs text-zinc-500">
            Review tonight&apos;s sell-through, sales, and ingredient value recovered.
          </p>
        </div>
        <SimulatedBadge label="Simulated metrics" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">Portions Listed</div>
          <div className="mt-1 font-display text-2xl font-extrabold">{portionsListed}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">Portions Sold</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[#FC8019]">
            {portionsSold}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">Sell-Through</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[#1BA672]">
            {sellThrough}%
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">Night Drop Sales</div>
          <div className="mt-1 font-display text-2xl font-extrabold">₹{totalSales}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">Contribution / Portion</div>
          <div className="mt-1 font-display text-2xl font-extrabold">
            ₹{contrib.restaurantContribution}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Ingredient Value Recovered (Simulated)
        </div>
        <div className="mt-2 font-display text-3xl font-extrabold text-[#1BA672]">
          ₹{ingredientRecovered}
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Estimated value recovered from owner-declared safe ingredients that would otherwise go unused.
        </p>
      </div>
    </div>
  );
}
