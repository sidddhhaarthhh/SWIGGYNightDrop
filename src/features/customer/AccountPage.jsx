import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Heart, LogOut, MapPin, User } from 'lucide-react';
import { clearSession, getSession } from '../../auth/session.js';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

export function AccountPage() {
  const session = getSession();
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();

  const user = state.users.find((u) => u.id === session?.userId);
  const isReminded = state.reminders.includes('next_drop');

  const handleLogout = () => {
    // logout: true tells the route guard to go to the landing page, not /login.
    clearSession({ logout: true });
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 lg:py-8">
      <div className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-[#FC8019]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-base font-extrabold">
                {user?.name || session?.name}
              </h1>
              <p className="text-xs text-zinc-500">
                +91 {user?.phone || '—'} · {user?.email || ''}
              </p>
            </div>
          </div>
          <SimulatedBadge />
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500">
          <MapPin className="h-3.5 w-3.5 text-[#FC8019]" />
          Saved Campus Addresses
        </h2>
        <ul className="mt-2 space-y-1.5 text-xs text-zinc-700">
          {(user?.savedAddresses || ['Hostel Block A, Campus']).map((addr) => (
            <li key={addr} className="rounded-lg bg-zinc-50 px-3 py-2">
              {addr}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#FC8019]" />
          <div>
            <div className="text-xs font-bold">9:55 PM Drop Reminder</div>
            <div className="text-[11px] text-zinc-500">Simulated notification</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_REMINDER', payload: 'next_drop' })}
          aria-pressed={isReminded}
          aria-label="9:55 PM drop reminder"
          className={`min-h-[44px] min-w-[64px] rounded-xl px-4 text-sm font-bold ${
            isReminded
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-zinc-100 text-zinc-700'
          }`}
        >
          {isReminded ? 'On' : 'Off'}
        </button>
      </div>

      <Link
        to="/app/saved"
        className="flex min-h-[64px] items-center justify-between rounded-3xl bg-white p-5 ring-1 ring-zinc-200 hover:ring-[#FC8019]"
      >
        <span className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-[#FC8019]" />
          <span>
            <span className="block text-sm font-bold">Saved meals &amp; alerts</span>
            <span className="block text-xs text-zinc-600">
              {(state.saved?.listings || []).length} saved · {(state.saved?.restaurants || []).length} kitchens followed
            </span>
          </span>
        </span>
        <ChevronRight className="h-5 w-5 text-zinc-400" />
      </Link>

      <button
        type="button"
        onClick={handleLogout}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-sm font-bold text-red-700 hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </div>
  );
}
