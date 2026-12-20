import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Home,
  MapPin,
  Search,
  ShoppingBag,
  Receipt,
  User,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { formatCountdown } from '../../clock/NightClock.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';
import { GuardBanner } from '../../components/GuardBanner.jsx';

const LOCATIONS = [
  'Hostel Block A, Campus',
  'North Campus Main Gate',
  'Hostel Block C, Campus',
  'Library Square',
];

export function CustomerLayout() {
  const { state, dispatch, clock } = useAppStore();
  const [selectedLoc, setSelectedLoc] = useState(LOCATIONS[0]);
  const [locOpen, setLocOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const guardMessage = location.state?.guardMessage;

  // Release cart hold after 3 minutes (using NightClock)
  useEffect(() => {
    if (!state.cart.items.length || !state.cart.heldUntilMs) return;
    if (clock.nowMs >= state.cart.heldUntilMs) {
      dispatch({
        type: 'SET_CART',
        payload: {
          items: [],
          heldUntilMs: null,
          expiredMessage:
            'Your 3-minute stock hold expired and portions were released back to Night Drop.',
        },
      });
    }
  }, [clock.nowMs, state.cart.items.length, state.cart.heldUntilMs, dispatch]);

  // Simulated other-customer traffic toggle
  useEffect(() => {
    if (!state.demoSettings.trafficEnabled || !clock.isLive) return;
    const id = setInterval(() => {
      const candidates = state.listings.filter(
        (l) => l.status === 'active' && l.remainingPortions > 1
      );
      if (!candidates.length) return;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const updated = state.listings.map((l) =>
        l.id === pick.id
          ? {
              ...l,
              remainingPortions: l.remainingPortions - 1,
              status: l.remainingPortions - 1 === 0 ? 'sold_out' : l.status,
            }
          : l
      );
      dispatch({ type: 'UPDATE_STATE', payload: { listings: updated } });
    }, 10000);
    return () => clearInterval(id);
  }, [state.demoSettings.trafficEnabled, clock.isLive, state.listings, dispatch]);

  const validCartItems = state.cart.items.filter((item) =>
    state.listings.some((l) => l.id === item.listingId)
  );
  const cartCount = validCartItems.reduce((s, item) => s + item.qty, 0);
  const cartItemCount = validCartItems.length;
  const cartTotal = validCartItems.reduce((s, item) => {
    const listing = state.listings.find((l) => l.id === item.listingId);
    return s + (listing ? listing.nightDropPrice * item.qty : 0);
  }, 0);

  const holdSecondsLeft = state.cart.heldUntilMs
    ? Math.max(0, Math.floor((state.cart.heldUntilMs - clock.nowMs) / 1000))
    : 0;

  const isCartOrCheckout =
    location.pathname.startsWith('/app/cart') ||
    location.pathname.startsWith('/app/checkout');

  const navItems = [
    { to: '/app', label: 'Night Drop', icon: Home, match: (p) => p === '/app' },
    { to: '/app/search', label: 'Search', icon: Search, match: (p) => p.startsWith('/app/search') },
    { to: '/app/cart', label: 'Cart', icon: ShoppingBag, match: (p) => p.startsWith('/app/cart'), badge: cartCount },
    { to: '/app/orders', label: 'Orders', icon: Receipt, match: (p) => p.startsWith('/app/orders') },
    { to: '/app/account', label: 'Account', icon: User, match: (p) => p.startsWith('/app/account') },
  ];

  return (
    <div className="min-h-screen bg-[#EAEAEF]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-[#F8F8FA] shadow-xl">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLocOpen(!locOpen)}
                className="flex items-center gap-1.5 text-left"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#FC8019]" />
                <div>
                  <div className="flex items-center gap-1 text-xs font-extrabold text-[#1B1B1F]">
                    <span className="max-w-[190px] truncate">{selectedLoc}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    Night Drop · Swiggy-inspired prototype
                  </div>
                </div>
              </button>

              {locOpen && (
                <div className="absolute left-0 top-10 z-40 w-60 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                  {LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setSelectedLoc(loc);
                        setLocOpen(false);
                      }}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium ${
                        loc === selectedLoc
                          ? 'bg-orange-50 font-bold text-[#FC8019]'
                          : 'text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SimulatedBadge className="hidden sm:inline-flex" />
              <button
                type="button"
                onClick={() => navigate('/app/account')}
                aria-label="Account"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-zinc-100 text-zinc-700 hover:bg-orange-50 hover:text-[#FC8019]"
              >
                <User className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <GuardBanner message={guardMessage} className="mx-4 mt-3" />

        {/* Main content */}
        <main className="flex-1 pb-32">
          <Outlet context={{ selectedLoc }} />
        </main>

        {/* Sticky cart bar */}
        {cartCount > 0 && !isCartOrCheckout && (
          <div className="fixed bottom-16 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 px-3">
            <Link
              to="/app/cart"
              className="flex items-center justify-between rounded-2xl bg-[#1BA672] px-4 py-3 text-white shadow-lg transition hover:bg-[#168F61]"
            >
              <div>
                <div className="text-xs font-extrabold">
                  {cartCount} {cartCount === 1 ? 'portion' : 'portions'} ({cartItemCount}{' '}
                  {cartItemCount === 1 ? 'item' : 'items'}) · ₹{cartTotal}
                </div>
                <div className="text-[10px] text-emerald-100">
                  Stock held for {formatCountdown(holdSecondsLeft)}
                </div>
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wide">
                View cart →
              </span>
            </Link>
          </div>
        )}

        {/* Bottom tab bar */}
        <nav
          aria-label="Customer navigation"
          className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-5 border-t border-zinc-200 bg-white py-1.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
                  active ? 'text-[#FC8019]' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {item.badge > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FC8019] px-1 text-[9px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
