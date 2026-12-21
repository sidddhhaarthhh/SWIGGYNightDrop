import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { metricsRepo } from '../../services/metricsRepo.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

// Note: KPIs derived from live state (listings, orders, issueLogs) update immediately
// when orders are placed or listings paused. Only heuristic estimates (Ingredient Value
// Recovered 45% factor, Waste Avoided p-factor, and guardrail thresholds) are illustrative.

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
    {
      label: 'Ingredient Value Recovered',
      value: `₹${summary.ingredientValueRecovered}`,
      illustrative: true,
    },
    {
      label: 'Waste Avoided (p=50%)',
      value: `${summary.wasteAvoidedKg} kg`,
      illustrative: true,
    },
    { label: 'Repeat-Order Rate', value: `${summary.repeatRatePct}%` },
  ];

  const maxSlot = Math.max(...summary.slotCounts.map((s) => s.count), 1);

  const listingMap = new Map(state.listings.map((l) => [l.id, l]));
  const catCounts = {};
  for (const o of state.orders) {
    if (o.status === 'rejected' || o.status === 'cancelled') continue;
    for (const line of o.lines || []) {
      const cat = listingMap.get(line.listingId)?.category || 'Other';
      catCounts[cat] = (catCounts[cat] || 0) + (line.qty || 0);
    }
  }
  const topCategories = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-extrabold">Command View</h2>
          <p className="text-xs text-zinc-600">
            Live campus-zone metrics derived from current orders &amp; listings
          </p>
        </div>
        <SimulatedBadge label="Simulated prototype" />
      </div>

      {summary.guardrails.filter((g) => g.status !== 'insufficient_data').length > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>
                {summary.guardrails.filter((g) => g.status !== 'insufficient_data').length} guardrail alert(s)
              </strong>{' '}
              active (illustrative thresholds).
            </span>
          </div>
          <Link to="/ops/reliability" className="font-bold text-orange-ink hover:underline">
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
            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-600">
              <span>{k.label}</span>
              {k.illustrative && (
                <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                  Illustrative
                </span>
              )}
            </div>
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
          <h3 className="font-display text-sm font-bold">
            Orders by Time Slot{' '}
            <span className="text-[11px] font-normal text-zinc-600">
              (includes simulated history)
            </span>
          </h3>
          <div className="mt-4 space-y-3">
            {summary.slotCounts.map((s) => (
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
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl bg-zinc-50 p-3">
            <div className="text-zinc-600">Sold-out Night Boxes</div>
            <div className="mt-1 font-display text-lg font-extrabold">
              {summary.soldOutCount}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-3">
            <div className="text-zinc-600">Rejected / Cancelled Orders</div>
            <div className="mt-1 font-display text-lg font-extrabold text-red-700">
              {summary.rejectedCount}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-3">
            <div className="text-zinc-600">Open Issue Logs</div>
            <div className="mt-1 font-display text-lg font-extrabold">
              {summary.openIssueCount}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
