import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { inventoryRepo } from '../../services/inventoryRepo.js';
import { computeEligibility, isChecklistComplete } from '../../lib/validators.js';
import { StatusPill } from '../../components/StatusPill.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

const CHECKLIST_LABELS = [
  { key: 'storedCorrectly', label: 'Stored at safe temperature & sealed properly' },
  { key: 'withinUseBy', label: 'Within manufacturer / prep use-by date' },
  { key: 'notPreviouslyServed', label: 'Unused ingredient — never served, plated, or returned' },
  { key: 'withinPermittedPeriod', label: 'Held within permitted safe holding period' },
];

export function InventoryPage() {
  const { state, dispatch, clock } = useAppStore();
  const { restaurant } = useOutletContext();
  const [editingItem, setEditingItem] = useState(null);
  const [draftChecklist, setDraftChecklist] = useState({});

  const items = state.inventory.filter((i) => i.restaurantId === restaurant?.id);

  const openChecklist = (item) => {
    setEditingItem(item);
    setDraftChecklist({ ...item.checklist });
  };

  const handleToggle = (item, currentlyEligible) => {
    if (!currentlyEligible) {
      // Turning on opens the owner 4-point safety checklist
      openChecklist(item);
    } else {
      // Turning off marks owner declaration incomplete
      inventoryRepo.updateEligibility(
        state,
        dispatch,
        item.id,
        { ...item.checklist, withinPermittedPeriod: false },
        clock.nowMs
      );
    }
  };

  const handleSave = async () => {
    if (!editingItem) return;
    await inventoryRepo.updateEligibility(
      state,
      dispatch,
      editingItem.id,
      draftChecklist,
      clock.nowMs
    );
    setEditingItem(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-extrabold">Kitchen Inventory</h2>
        <p className="text-xs text-zinc-600">
          Only ingredients you declare safe via the 4-point checklist (and valid past tonight&apos;s 1:00 AM cutoff) can be used in a Night Box.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No inventory items" description="Add stock items to declare eligibility." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-600">
              <tr>
                <th className="px-3 py-3">Ingredient</th>
                <th className="px-3 py-3">Qty</th>
                <th className="px-3 py-3">Unit Cost</th>
                <th className="px-3 py-3">Storage</th>
                <th className="px-3 py-3">Use-by</th>
                <th className="px-3 py-3">Status &amp; Reason</th>
                <th className="px-3 py-3 text-right">Eligible for Night Drop</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((item) => {
                const { eligible, reasons } = computeEligibility(
                  item,
                  item.checklist,
                  clock.nowMs
                );
                return (
                  <tr key={item.id} className="hover:bg-zinc-50/60">
                    <td className="px-3 py-3 font-semibold text-[#1B1B1F]">
                      <div>{item.name}</div>
                      <div className="text-[11px] font-normal text-zinc-500">
                        Rec: {item.receivedDate}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">₹{item.unitCost}</td>
                    <td className="px-3 py-3">{item.storageType}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {item.useByDate}
                      {item.useByTime ? ` ${item.useByTime}` : ''}
                    </td>
                    <td className="max-w-[240px] px-3 py-3">
                      <StatusPill
                        status={eligible ? 'active' : 'sold_out'}
                        label={eligible ? 'Eligible' : 'Not eligible'}
                      />
                      {!eligible && reasons.length > 0 && (
                        <div className="mt-1 text-[11px] font-medium text-red-700">
                          {reasons.join(' · ')}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={eligible}
                          aria-label={`Toggle Eligible for Night Drop for ${item.name}`}
                          onClick={() => handleToggle(item, eligible)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
                            eligible ? 'bg-[#1BA672]' : 'bg-zinc-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                              eligible ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => openChecklist(item)}
                          className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50"
                        >
                          Checklist
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editingItem && (() => {
        const autoCheck = computeEligibility(
          editingItem,
          { storedCorrectly: true, withinUseBy: true, notPreviouslyServed: true, withinPermittedPeriod: true },
          clock.nowMs
        );
        const liveEval = computeEligibility(editingItem, draftChecklist, clock.nowMs);
        const allBoxesTicked = isChecklistComplete(draftChecklist);
        const canSave = autoCheck.eligible && allBoxesTicked;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-extrabold">
                    Owner Safety Declaration
                  </h3>
                  <p className="text-xs text-zinc-600">{editingItem.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  aria-label="Close checklist"
                  className="text-zinc-500 hover:text-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[11px] text-amber-900">
                <ShieldAlert className="mr-1 inline h-3.5 w-3.5 text-amber-600" />
                The platform never decides eligibility. Every box must be ticked by the owner; any unchecked item becomes <strong>Not eligible</strong>.
              </div>

              {/* Automatic eligibility check result */}
              <div
                className={`mt-3 rounded-xl border p-3 text-xs ${
                  liveEval.eligible
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-red-200 bg-red-50 text-red-800'
                }`}
              >
                <div className="font-bold">
                  {liveEval.eligible
                    ? 'Eligible for Night Drop'
                    : 'Not eligible'}
                </div>
                {!autoCheck.eligible ? (
                  <div className="mt-1 text-[11px]">
                    Save disabled — automatic safety rule failed: {autoCheck.reasons.join(' · ')}
                  </div>
                ) : !allBoxesTicked ? (
                  <div className="mt-1 text-[11px]">
                    Tick all 4 owner declaration boxes to enable Save.
                  </div>
                ) : null}
              </div>

              <div className="mt-4 space-y-2.5">
                {CHECKLIST_LABELS.map((c) => (
                  <label
                    key={c.key}
                    className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-zinc-200 p-3 text-xs hover:bg-zinc-50"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(draftChecklist[c.key])}
                      onChange={(e) =>
                        setDraftChecklist({ ...draftChecklist, [c.key]: e.target.checked })
                      }
                      className="mt-0.5 accent-[#1BA672]"
                    />
                    <span className="font-medium text-zinc-800">{c.label}</span>
                  </label>
                ))}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!canSave}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1BA672] px-4 py-2 text-xs font-bold text-white hover:bg-[#168F61] disabled:cursor-not-allowed disabled:bg-zinc-300"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Save Declaration
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
