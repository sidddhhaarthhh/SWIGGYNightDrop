import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Box,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Moon,
  Package,
  PlusCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { clearSession, getSession } from '../../auth/session.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

const NAV = [
  { to: '/partner', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/partner/inventory', label: 'Inventory', icon: Package },
  { to: '/partner/create', label: 'Create Night Box', icon: PlusCircle },
  { to: '/partner/listings', label: 'Listings', icon: Box },
  { to: '/partner/orders', label: 'Orders', icon: ClipboardList },
  { to: '/partner/performance', label: 'Performance', icon: BarChart3 },
];

export function PartnerLayout() {
  const { state, clock } = useAppStore();
  const session = getSession();
  const location = useLocation();
  const navigate = useNavigate();

  const restaurant = state.restaurants.find((r) => r.id === session?.restaurantId);
  const guardMessage = location.state?.guardMessage;

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F4F4F6] text-[#1B1B1F]">
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col bg-[#1B1B1F] text-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-zinc-800 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FC8019]">
            <Moon className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-display text-sm font-extrabold">Night Drop</div>
            <div className="text-[10px] text-zinc-400">Partner Kitchen</div>
          </div>
        </div>

        <nav aria-label="Partner navigation" className="flex-1 space-y-1 p-3">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#FC8019] text-white'
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 p-4 text-[11px] text-zinc-400">
          FSSAI: {restaurant?.fssaiNumber || '—'}
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-6 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-extrabold">
                {restaurant?.name || 'Restaurant Partner'}
              </h1>
              {restaurant?.isPaused && (
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                  Paused by Ops
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500">
              {restaurant?.area} · NightClock: {clock.timeLabel} ({clock.phase})
            </p>
          </div>

          <div className="flex items-center gap-3">
            <SimulatedBadge label="Simulated checks" />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        {/* Mobile/tablet nav */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-zinc-200 bg-white px-4 py-2 md:hidden">
          {NAV.map((item) => {
            const active = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  active ? 'bg-[#FC8019] text-white' : 'bg-zinc-100 text-zinc-700'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {guardMessage && (
          <div className="mx-6 mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
            {guardMessage}
          </div>
        )}

        <main className="flex-1 p-6">
          <Outlet context={{ restaurant }} />
        </main>
      </div>
    </div>
  );
}
