import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { inventoryRepo } from '../../services/inventoryRepo.js';
import { StatusPill } from '../../components/StatusPill.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

const CHECKLIST_LABELS = [
  { key: 'storedCorrectly', label: 'Stored at safe temperature & sealed properly' },
  { key: 'withinUseBy', label: 'Within manufacturer / prep use-by date' },
  { key: 'notPreviouslyServed', label: 'Unused ingredient — never served, plated, or returned' },
  { key: 'withinPermittedPeriod', label: 'Held within permitted safe holding period' },
];

export function InventoryPage() {
  const { state, dispatch } = useAppStore();
  const { restaurant } = useOutletContext();
  const [editingItem, setEditingItem] = useState(null);
  const [draftChecklist, setDraftChecklist] = useState({});

  const items = state.inventory.filter((i) => i.restaurantId === restaurant?.id);

  const openChecklist = (item) => {
    setEditingItem(item);
    setDraftChecklist({ ...item.checklist });
  };

  const handleSave = async () => {
    if (!editingItem) return;
    await inventoryRepo.updateEligibility(state, dispatch, editingItem.id, draftChecklist);
    setEditingItem(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-extrabold">Kitchen Inventory</h2>
        <p className="text-xs text-zinc-500">
          Only ingredients you declare safe via the 4-point checklist can be used in a Night Box.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No inventory items" description="Add stock items to declare eligibility." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-4 py-3">Ingredient</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Unit Cost</th>
                <th className="px-4 py-3">Storage</th>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3">Use-by</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Eligible for Night Drop</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50/60">
                  <td className="px-4 py-3 font-semibold text-[#1B1B1F]">{item.name}</td>
                  <td className="px-4 py-3">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="px-4 py-3">₹{item.unitCost}</td>
                  <td className="px-4 py-3">{item.storageType}</td>
                  <td className="px-4 py-3">{item.receivedDate}</td>
                  <td className="px-4 py-3">{item.useByDate}</td>
                  <td className="px-4 py-3">
                    <StatusPill
                      status={item.eligibleForNightDrop ? 'active' : 'sold_out'}
                      label={item.eligibleForNightDrop ? 'Eligible' : 'Not eligible'}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openChecklist(item)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        item.eligibleForNightDrop
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-[#FC8019] text-white hover:bg-[#E66E0D]'
                      }`}
                    >
                      {item.eligibleForNightDrop ? 'Declared Safe ✓' : 'Run Checklist'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-base font-extrabold">
                  Owner Safety Declaration
                </h3>
                <p className="text-xs text-zinc-500">{editingItem.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[11px] text-amber-900">
              <ShieldAlert className="mr-1 inline h-3.5 w-3.5 text-amber-600" />
              The platform never decides eligibility. Every box must be ticked by the owner; any unchecked item becomes <strong>Not eligible</strong>.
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
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1BA672] px-4 py-2 text-xs font-bold text-white hover:bg-[#168F61]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Save Declaration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
