import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, MapPin, User } from 'lucide-react';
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
    clearSession();
    navigate('/login');
  };

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-2xl bg-white p-4 shadow-2xs">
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

      <div className="rounded-2xl bg-white p-4 shadow-2xs">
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

      <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-2xs">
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
          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
            isReminded
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-zinc-100 text-zinc-700'
          }`}
        >
          {isReminded ? 'On' : 'Off'}
        </button>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-3 text-xs font-bold text-red-600 hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </div>
  );
}
