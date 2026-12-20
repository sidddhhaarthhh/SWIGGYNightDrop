import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Calculator,
  LogOut,
  Moon,
  ShieldAlert,
  Store,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { clearSession } from '../../auth/session.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

const NAV = [
  { to: '/ops', label: 'Command View', icon: Activity, exact: true },
  { to: '/ops/listings', label: 'Restaurants & Kill Switch', icon: Store },
  { to: '/ops/economics', label: 'Economics', icon: Calculator },
  { to: '/ops/reliability', label: 'Reliability & Guardrails', icon: ShieldAlert },
];

export function OpsLayout() {
  const { clock } = useAppStore();
  const location = useLocation();
  const navigate = useNavigate();
  const guardMessage = location.state?.guardMessage;

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F4F4F6] text-[#1B1B1F]">
      <aside className="hidden w-64 shrink-0 flex-col bg-[#1B1B1F] text-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-zinc-800 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FC8019]">
            <Moon className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-display text-sm font-extrabold">Night Drop Ops</div>
            <div className="text-[10px] text-zinc-400">Swiggy-inspired prototype</div>
          </div>
        </div>

        <nav aria-label="Operations navigation" className="flex-1 space-y-1 p-3">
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
          All metrics &amp; thresholds are illustrative.
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-6 py-3.5">
          <div>
            <h1 className="font-display text-base font-extrabold">
              Swiggy Operations Command
            </h1>
            <p className="text-xs text-zinc-500">
              NightClock: {clock.timeLabel} ({clock.phase}) · Campus Zone
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SimulatedBadge label="Illustrative data" />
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
          <Outlet />
        </main>
      </div>
    </div>
  );
}
