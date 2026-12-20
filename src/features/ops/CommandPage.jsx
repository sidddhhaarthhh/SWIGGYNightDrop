import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { metricsRepo } from '../../services/metricsRepo.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

export function CommandPage() {
  const { state } = useAppStore();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    metricsRepo.getOpsSummary(state, 0.5).then(setSummary);
  }, [state]);

  if (!summary) return null;

  const kpis = [
    { label: 'Participating Restaurants', value: summary.participatingRestaurants },
    { label: 'Active Listings', value: summary.activeListings },
    { label: 'Portions Listed', value: summary.portionsListed },
    { label: 'Portions Sold', value: summary.portionsSold, accent: true },
    { label: 'Sell-Through', value: `${summary.sellThroughPct}%` },
    { label: 'Night Drop GMV', value: `₹${summary.gmv}` },
    { label: 'Ingredient Value Recovered', value: `₹${summary.ingredientValueRecovered}` },
    { label: 'Waste Avoided (p=50%)', value: `${summary.wasteAvoidedKg} kg` },
    { label: 'Repeat-Order Rate', value: `${summary.repeatRatePct}%` },
  ];

  const slotCounts = [
    { slot: '10:00 – 11:00 PM', count: Math.max(2, Math.round(state.orders.length * 0.45)) },
    { slot: '11:00 – 12:00 AM', count: Math.max(1, Math.round(state.orders.length * 0.3)) },
    { slot: '12:00 – 12:30 AM', count: Math.max(1, Math.round(state.orders.length * 0.15)) },
    { slot: 'Late Drop (12:30+)', count: Math.max(1, Math.round(state.orders.length * 0.1)) },
  ];
  const maxSlot = Math.max(...slotCounts.map((s) => s.count), 1);

  const catCounts = {};
  for (const l of state.listings) {
    const sold = l.totalPortions - l.remainingPortions;
    catCounts[l.category] = (catCounts[l.category] || 0) + sold;
  }
  const topCategories = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-extrabold">Command View</h2>
          <p className="text-xs text-zinc-500">
            Live campus-zone snapshot across all restaurants and Night Boxes
          </p>
        </div>
        <SimulatedBadge label="Illustrative data" />
      </div>

      {summary.guardrails.length > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>{summary.guardrails.length} guardrail alert(s)</strong> active right now.
            </span>
          </div>
          <Link to="/ops/reliability" className="font-bold text-[#FC8019] hover:underline">
            Review &amp; Act →
          </Link>
        </div>
      )}

      {/* 9-KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs"
          >
            <div className="text-[11px] font-medium text-zinc-500">{k.label}</div>
            <div
              className={`mt-1 font-display text-2xl font-extrabold ${
                k.accent ? 'text-[#FC8019]' : 'text-[#1B1B1F]'
              }`}
            >
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Orders by time slot */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <h3 className="font-display text-sm font-bold">Orders by Time Slot</h3>
          <div className="mt-4 space-y-3">
            {slotCounts.map((s) => (
              <div key={s.slot} className="space-y-1 text-xs">
                <div className="flex justify-between font-medium">
                  <span>{s.slot}</span>
                  <span className="font-bold">{s.count} orders</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-[#FC8019]"
                    style={{ width: `${Math.round((s.count / maxSlot) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Best categories */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <h3 className="font-display text-sm font-bold">Top Categories (Portions Sold)</h3>
          <div className="mt-4 space-y-2.5">
            {topCategories.map(([cat, sold]) => (
              <div
                key={cat}
                className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-zinc-800">{cat}</span>
                <span className="font-bold text-[#1BA672]">{sold} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cancellations & Stock-outs */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="font-display text-sm font-bold">
          Cancellations, Stock-outs &amp; Recent Issues
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-xl bg-zinc-50 p-3">
            <div className="text-zinc-500">Sold-out Night Boxes</div>
            <div className="mt-1 font-display text-lg font-extrabold">
              {state.listings.filter((l) => l.remainingPortions === 0).length}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-3">
            <div className="text-zinc-500">Rejected / Cancelled Orders</div>
            <div className="mt-1 font-display text-lg font-extrabold text-red-600">
              {state.orders.filter((o) => o.status === 'rejected').length}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-3">
            <div className="text-zinc-500">Open Issue Logs</div>
            <div className="mt-1 font-display text-lg font-extrabold">
              {state.issueLogs.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
