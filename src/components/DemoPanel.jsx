import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  GripHorizontal,
  RotateCcw,
  Sliders,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../store/AppStoreContext.jsx';
import { setSession } from '../auth/session.js';

export function DemoPanel() {
  const [open, setOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef(null);

  const { state, dispatch, clock, jumpToTime, resetClock } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isCustomerRoute = location.pathname.startsWith('/app');
  const hasCartBar =
    isCustomerRoute &&
    state.cart.items.length > 0 &&
    !location.pathname.startsWith('/app/cart') &&
    !location.pathname.startsWith('/app/checkout');

  // Keep collapsed pill clear of bottom tab bar and sticky cart bar on mobile
  // On laptops (lg+) the customer app has no bottom tabs or cart bar, so the pill sits low.
  const collapsedBottomClass = hasCartBar
    ? 'bottom-36 lg:bottom-4'
    : isCustomerRoute
      ? 'bottom-20 lg:bottom-4'
      : 'bottom-4';

  const quickLogin = (role) => {
    if (role === 'customer') {
      const cust = state.users.find((u) => u.phone === '9999900001');
      if (cust) {
        setSession(
          { role: 'customer', userId: cust.id, name: cust.name },
          { silentSwitch: true }
        );
        navigate('/app');
      }
    } else if (role === 'partner') {
      const partner = state.users.find((u) => u.email === 'owner@spiceroute.demo');
      if (partner) {
        setSession(
          {
            role: 'partner',
            userId: partner.id,
            name: partner.name,
            restaurantId: partner.restaurantId,
          },
          { silentSwitch: true }
        );
        navigate('/partner');
      }
    } else if (role === 'ops') {
      const ops = state.users.find((u) => u.role === 'ops');
      if (ops) {
        setSession(
          { role: 'ops', userId: ops.id, name: ops.name },
          { silentSwitch: true }
        );
        navigate('/ops');
      }
    }
  };

  const toggleSetting = (key) => {
    dispatch({
      type: 'SET_DEMO_SETTINGS',
      payload: { [key]: !state.demoSettings[key] },
    });
  };

  const handleReset = () => {
    resetClock();
    dispatch({ type: 'RESET_DEMO' });
  };

  const handlePointerDown = (e) => {
    if (window.innerWidth < 640) return;
    // Pointer capture on the header would swallow clicks on its buttons (the close X).
    if (e.target.closest('button')) return;
    dragStartRef.current = {
      startX: e.clientX - dragOffset.x,
      startY: e.clientY - dragOffset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current) return;
    setDragOffset({
      x: e.clientX - dragStartRef.current.startX,
      y: e.clientY - dragStartRef.current.startY,
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  // On the landing page, keep the pill in the top-right clear of the fold's Night Box cards.

  if (!open) {
    return (
      <div className={`fixed z-40 ${location.pathname === '/' ? 'top-5 right-[72px] md:top-24 md:right-6' : `right-3 sm:right-4 ${collapsedBottomClass}`}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-label={`Open demo controls. NightClock ${clock.timeLabel}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-night-3 bg-night px-3.5 text-xs font-bold text-white shadow-lg hover:bg-night-2"
        >
          <Sliders className="h-3.5 w-3.5 text-[#FC8019]" />
          <span>Demo</span>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
            {clock.timeLabel}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      style={
        typeof window !== 'undefined' && window.innerWidth >= 640
          ? { transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)` }
          : undefined
      }
      className={`fixed inset-x-0 z-50 mx-auto w-full max-w-[480px] px-2 sm:inset-x-auto sm:right-4 sm:mx-0 sm:w-80 sm:px-0 ${
        hasCartBar ? 'bottom-32 lg:bottom-4' : isCustomerRoute ? 'bottom-16 lg:bottom-4' : 'bottom-0 sm:bottom-4'
      }`}
    >
      <div className="overflow-hidden rounded-t-2xl border border-zinc-700 bg-night text-white shadow-2xl sm:rounded-2xl">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="flex cursor-grab items-center justify-between border-b border-zinc-800 px-3.5 py-2.5 text-xs font-semibold tracking-wide active:cursor-grabbing"
        >
          <span className="flex items-center gap-2">
            <GripHorizontal className="hidden h-3.5 w-3.5 text-zinc-500 sm:inline" />
            <Sliders className="h-3.5 w-3.5 text-[#FC8019]" />
            <span>Demo Controls</span>
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
              {clock.timeLabel} · {clock.phase}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close demo panel"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-3.5 text-xs">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <Clock className="h-3 w-3 text-[#FC8019]" />
              NightClock Time Jumps
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => jumpToTime(22, 5)}
                className="rounded-lg bg-[#FC8019] px-2 py-1.5 font-semibold text-night hover:bg-[#FF9A45]"
              >
                <Zap className="mr-1 inline h-3 w-3" />
                Go Live Now
              </button>
              <button
                type="button"
                onClick={() => jumpToTime(21, 55)}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 text-zinc-200 hover:bg-zinc-700"
              >
                Jump to 9:55 PM
              </button>
              <button
                type="button"
                onClick={() => jumpToTime(22, 0)}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 text-zinc-200 hover:bg-zinc-700"
              >
                Jump to 10:00 PM
              </button>
              <button
                type="button"
                onClick={() => jumpToTime(0, 30)}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 text-zinc-200 hover:bg-zinc-700"
              >
                Late Drop (12:30 AM)
              </button>
              <button
                type="button"
                onClick={() => jumpToTime(1, 0)}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 text-zinc-200 hover:bg-zinc-700"
              >
                Cutoff (1:00 AM)
              </button>
              <button
                type="button"
                onClick={() => jumpToTime(1, 5, { closedByDemo: true })}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 text-zinc-200 hover:bg-zinc-700"
              >
                Close for Night
              </button>
              {clock.hasOverride && (
                <button
                  type="button"
                  onClick={resetClock}
                  className="col-span-2 rounded-lg border border-zinc-600 bg-zinc-900 px-2 py-1.5 font-semibold text-zinc-200 hover:bg-zinc-800"
                >
                  Back to real time
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-zinc-800 pt-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Simulation Toggles
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-lg bg-zinc-800/70 px-2.5 py-1.5">
              <span>Simulate other traffic</span>
              <input
                type="checkbox"
                checked={state.demoSettings.trafficEnabled}
                onChange={() => toggleSetting('trafficEnabled')}
                className="accent-[#FC8019]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-lg bg-zinc-800/70 px-2.5 py-1.5">
              <span>Force payment failure</span>
              <input
                type="checkbox"
                checked={state.demoSettings.forcePaymentFailure}
                onChange={() => toggleSetting('forcePaymentFailure')}
                className="accent-[#FC8019]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-lg bg-zinc-800/70 px-2.5 py-1.5">
              <span>Auto-progress order status</span>
              <input
                type="checkbox"
                checked={state.demoSettings.autoProgressOrders}
                onChange={() => toggleSetting('autoProgressOrders')}
                className="accent-[#FC8019]"
              />
            </label>
          </div>

          <div className="space-y-1.5 border-t border-zinc-800 pt-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <UserCheck className="h-3 w-3 text-[#FC8019]" />
              Quick Sign-In
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => quickLogin('customer')}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 font-medium hover:bg-zinc-700"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => quickLogin('partner')}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 font-medium hover:bg-zinc-700"
              >
                Partner
              </button>
              <button
                type="button"
                onClick={() => quickLogin('ops')}
                className="rounded-lg bg-zinc-800 px-2 py-1.5 font-medium hover:bg-zinc-700"
              >
                Ops
              </button>
            </div>
            <div className="rounded-lg bg-zinc-900 p-2 text-[11px] text-zinc-400">
              <div>Customer: 9999900001 · OTP: 123456</div>
              <div>Partner: owner@spiceroute.demo · Night@123</div>
              <div>Ops: ops@nightdrop.demo · Ops@123</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 font-semibold text-red-300 hover:bg-red-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
