import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Leaf, Plus, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { metricsRepo } from '../../services/metricsRepo.js';
import { calculateOrderContribution } from '../../lib/contribution.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

export function ReliabilityPage() {
  const { state, dispatch, clock } = useAppStore();
  const [pFactor, setPFactor] = useState(0.5);
  const [summary, setSummary] = useState(null);
  const [logMsg, setLogMsg] = useState('');
  const [logRestId, setLogRestId] = useState(state.restaurants[0]?.id || 'rest-1');

  useEffect(() => {
    metricsRepo.getOpsSummary(state, pFactor).then(setSummary);
  }, [state, pFactor]);

  const contrib = calculateOrderContribution(state.commercialTerms);
  const sellThrough = summary?.sellThroughPct ?? 0;
  const newOrderShare = 44; // Illustrative pilot share of new/reactivated orders
  const platformOk = contrib.platformContribution >= 0;

  const pilotDecision =
    sellThrough >= 60 && newOrderShare >= 40 && platformOk
      ? 'Scale'
      : sellThrough >= 45
        ? 'Adjust'
        : 'Stop';

  const addIssueLog = (e) => {
    e.preventDefault();
    if (!logMsg.trim()) return;
    const entry = {
      id: `log-${Date.now().toString().slice(-4)}`,
      restaurantId: logRestId,
      type: 'ops_note',
      severity: 'warning',
      message: logMsg.trim(),
      actionTaken: 'Partner notified by Ops.',
      createdAt: new Date(clock.nowMs).toISOString(),
    };
    dispatch({
      type: 'UPDATE_STATE',
      payload: { issueLogs: [entry, ...state.issueLogs] },
    });
    setLogMsg('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-extrabold">
            Reliability, Waste Avoided &amp; Guardrails
          </h2>
          <p className="text-xs text-zinc-500">
            All thresholds and pilot metrics are illustrative.
          </p>
        </div>
        <SimulatedBadge label="Illustrative data" />
      </div>

      {/* Waste Avoided Calculator */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-emerald-900">
              <Leaf className="h-4 w-4 text-[#1BA672]" />
              Waste Avoided (Owner-Declared Surplus Only)
            </h3>
            <p className="mt-1 font-mono text-xs text-zinc-600">
              kg avoided = portions sold × declared surplus kg/portion × p
            </p>
          </div>
          <div className="flex gap-1.5">
            {[0.3, 0.5, 0.8].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPFactor(p)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  pFactor === p
                    ? 'bg-[#1BA672] text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                p = {Math.round(p * 100)}%
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 font-display text-3xl font-extrabold text-[#1BA672]">
          {summary?.wasteAvoidedKg ?? 0} kg avoided
        </div>
      </div>

      {/* Weekly Decision Card */}
      <div className="rounded-2xl border border-zinc-200 bg-[#1B1B1F] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Weekly Pilot Decision Card (Illustrative)
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#FC8019]">
              Recommendation: {pilotDecision}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="rounded-lg bg-zinc-800 px-3 py-1.5">
              Sell-through: <strong>{sellThrough}%</strong> (target ≥60%)
            </span>
            <span className="rounded-lg bg-zinc-800 px-3 py-1.5">
              New orders: <strong>{newOrderShare}%</strong> (target ≥40%)
            </span>
            <span className="rounded-lg bg-zinc-800 px-3 py-1.5">
              Platform margin: <strong>₹{contrib.platformContribution}</strong> (target ≥₹0 · {state.commercialTerms.cannibalisationPct}% cannibalisation)
            </span>
          </div>
        </div>
      </div>

      {/* Guardrails Panel */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold">
          <ShieldAlert className="h-4 w-4 text-[#FC8019]" />
          Live Guardrails (All thresholds illustrative)
        </h3>
        {summary?.guardrails?.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            All guardrails within illustrative thresholds.
          </div>
        ) : (
          <div className="space-y-2.5">
            {summary?.guardrails.map((g) => {
              const isNeutral = g.status === 'insufficient_data' || g.severity === 'neutral';
              const isCritical = g.severity === 'critical';
              return (
                <div
                  key={g.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                    isNeutral
                      ? 'border-zinc-200 bg-zinc-50'
                      : isCritical
                        ? 'border-red-200 bg-red-50/70'
                        : 'border-amber-200 bg-amber-50/70'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isNeutral
                          ? 'text-zinc-500'
                          : isCritical
                            ? 'text-red-600'
                            : 'text-amber-600'
                      }`}
                    />
                    <div>
                      <div className="font-bold text-zinc-900">
                        {g.restaurantName ? `${g.restaurantName} · ` : ''}
                        {g.rule}
                      </div>
                      <div className="text-zinc-600">
                        {g.detail} → <strong>Action:</strong> {g.action}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      isNeutral
                        ? 'bg-zinc-200 text-zinc-700'
                        : isCritical
                          ? 'bg-red-200 text-red-900'
                          : 'bg-amber-200 text-amber-900'
                    }`}
                  >
                    {isNeutral ? 'Not enough data' : g.severity}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Issue Log */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="font-display text-sm font-bold">Issue &amp; Partner Comms Log</h3>
        <form onSubmit={addIssueLog} className="mt-3 flex flex-wrap gap-2">
          <select
            value={logRestId}
            onChange={(e) => setLogRestId(e.target.value)}
            className="rounded-xl border border-zinc-200 px-3 py-2 text-xs"
          >
            {state.restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={logMsg}
            onChange={(e) => setLogMsg(e.target.value)}
            placeholder="Log an issue or partner warning..."
            className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#1B1B1F] px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Log Issue
          </button>
        </form>

        <div className="mt-4 space-y-2">
          {state.issueLogs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-zinc-100 bg-zinc-50 p-3 text-xs"
            >
              <div className="font-bold text-zinc-900">{log.message}</div>
              <div className="mt-0.5 text-[11px] text-zinc-500">
                {log.actionTaken} · {log.restaurantId}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
