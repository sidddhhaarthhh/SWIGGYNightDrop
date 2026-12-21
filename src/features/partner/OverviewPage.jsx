import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AlertTriangle, Box, ClipboardList, Package, PlusCircle } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';

export function OverviewPage() {
  const { state } = useAppStore();
  const { restaurant } = useOutletContext();
  const rid = restaurant?.id;

  const myInventory = state.inventory.filter((i) => i.restaurantId === rid);
  const eligibleCount = myInventory.filter((i) => i.eligibleForNightDrop).length;
  const myListings = state.listings.filter((l) => l.restaurantId === rid);
  const activeListings = myListings.filter((l) => l.status === 'active').length;
  const myOrders = state.orders.filter((o) => o.restaurantId === rid);
  const pendingOrders = myOrders.filter((o) => o.status === 'placed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">Tonight&apos;s Overview</h2>
          <p className="text-xs text-zinc-500">
            Publish by 9:30 PM · Night Drop goes live at 10:00 PM
          </p>
        </div>
        <Link
          to="/partner/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FC8019] px-4 py-2.5 text-xs font-bold text-night hover:bg-[#E66E0D]"
        >
          <PlusCircle className="h-4 w-4" />
          Create Night Box
        </Link>
      </div>

      {restaurant?.strikes > 0 && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>{restaurant.strikes} strike(s)</strong> recorded for rejected/cancelled Night Drop orders. Keep rejections low to avoid suspension.
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Eligible Ingredients</span>
            <Package className="h-4 w-4 text-[#FC8019]" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold">
            {eligibleCount} / {myInventory.length}
          </div>
          <Link to="/partner/inventory" className="mt-2 inline-block text-xs font-semibold text-orange-ink">
            Review checklist →
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Active Night Boxes</span>
            <Box className="h-4 w-4 text-[#1BA672]" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold">
            {activeListings}
          </div>
          <Link to="/partner/listings" className="mt-2 inline-block text-xs font-semibold text-orange-ink">
            Manage listings →
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>New Orders Waiting</span>
            <ClipboardList className="h-4 w-4 text-[#FC8019]" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold">
            {pendingOrders}
          </div>
          <Link to="/partner/orders" className="mt-2 inline-block text-xs font-semibold text-orange-ink">
            Open order queue →
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs text-zinc-500">Max Concurrent Capacity</div>
          <div className="mt-2 font-display text-2xl font-extrabold">
            {restaurant?.maxConcurrentOrders || 5}
          </div>
          <div className="mt-2 text-xs text-zinc-500">orders at once</div>
        </div>
      </div>
    </div>
  );
}
