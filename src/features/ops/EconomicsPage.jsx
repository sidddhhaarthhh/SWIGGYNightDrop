import React from 'react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { calculateOrderContribution } from '../../lib/contribution.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

export function EconomicsPage() {
  const { state, dispatch } = useAppStore();
  const terms = state.commercialTerms;

  const updateTerm = (key, value) => {
    dispatch({
      type: 'UPDATE_STATE',
      payload: {
        commercialTerms: {
          ...terms,
          [key]: key === 'discountFunding' ? value : Number(value),
        },
      },
    });
  };

  const result = calculateOrderContribution(terms);

  const fields = [
    { key: 'defaultNightDropPrice', label: 'Night Drop Price (₹)' },
    { key: 'defaultReferencePrice', label: 'Reference Menu Price (₹)' },
    { key: 'commissionPct', label: 'Commission (%)' },
    { key: 'ingredientCost', label: 'Ingredient Cost (₹)' },
    { key: 'extraPrepCost', label: 'Extra Prep Cost (₹)' },
    { key: 'packagingCost', label: 'Packaging Cost (₹)' },
    { key: 'deliveryFee', label: 'Customer Delivery Fee (₹)' },
    { key: 'riderPayout', label: 'Rider Payout (₹)' },
    { key: 'paymentSupportCost', label: 'Payment & Support (₹)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-extrabold">
            Unit Economics &amp; Cannibalisation
          </h2>
          <p className="text-xs text-zinc-500">
            Interactive per-order contribution model (Illustrative data)
          </p>
        </div>
        <SimulatedBadge label="Illustrative data" />
      </div>

      {/* Contribution outputs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="text-xs text-zinc-500">Restaurant Contribution / Order</div>
          <div
            className={`mt-1 font-display text-3xl font-extrabold ${
              result.restaurantContribution >= 0 ? 'text-[#1BA672]' : 'text-red-600'
            }`}
          >
            ₹{result.restaurantContribution}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="text-xs text-zinc-500">
            Platform Contribution (after cannibalisation)
          </div>
          <div
            className={`mt-1 font-display text-3xl font-extrabold ${
              result.platformContribution >= 0 ? 'text-[#1B1B1F]' : 'text-red-600'
            }`}
          >
            ₹{result.platformContribution}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            Before cannibalisation: ₹{result.platformNetBeforeCannibalisation}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="text-xs text-zinc-500">Swiggy Discount Share</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-[#FC8019]">
            ₹{result.swiggyDiscountShare}
          </div>
        </div>
      </div>

      {/* Editable assumptions */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="font-display text-sm font-bold">Editable Assumptions</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-xs font-medium text-zinc-600">
                {f.label}
              </label>
              <input
                type="number"
                value={terms[f.key]}
                onChange={(e) => updateTerm(f.key, e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold"
              />
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Who funds the discount?
            </label>
            <select
              value={terms.discountFunding}
              onChange={(e) => updateTerm('discountFunding', e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="restaurant">Restaurant (100%)</option>
              <option value="split">Split (50% Restaurant / 50% Swiggy)</option>
              <option value="swiggy">Swiggy (100%)</option>
            </select>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-bold text-zinc-700">
              <span>Cannibalisation Share</span>
              <span className="text-[#FC8019]">{terms.cannibalisationPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              value={terms.cannibalisationPct}
              onChange={(e) => updateTerm('cannibalisationPct', e.target.value)}
              className="w-full accent-[#FC8019]"
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              Share of Night Drop orders replacing a full-price order (drag: ₹{result.cannibalisationDrag}/order).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
