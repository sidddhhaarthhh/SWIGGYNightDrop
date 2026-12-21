import React, { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Heart,
  Home,
  MapPin,
  Receipt,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { formatCountdown } from '../../clock/NightClock.js';
import { expireCartHold } from '../../lib/cart.js';
import { computeSavedAlerts } from '../../lib/alerts.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';
import { GuardBanner } from '../../components/GuardBanner.jsx';
import { BrandMark, Wordmark } from '../../components/Brand.jsx';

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
  const [headerQuery, setHeaderQuery] = useState('');
  const locRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const guardMessage = location.state?.guardMessage;

  // Release cart hold after 3 minutes (using NightClock)
  useEffect(() => {
    const nextCart = expireCartHold(state.cart, clock.nowMs);
    if (nextCart !== state.cart) {
      dispatch({ type: 'SET_CART', payload: nextCart });
    }
  }, [clock.nowMs, state.cart, dispatch]);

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

  // Close the location menu on outside click or Escape
  useEffect(() => {
    if (!locOpen) return;
    const onDown = (e) => {
      if (locRef.current && !locRef.current.contains(e.target)) setLocOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setLocOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [locOpen]);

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

  // Saved meals & alerts (simulated)
  const alerts = computeSavedAlerts({
    saved: state.saved,
    listings: state.listings,
    restaurants: state.restaurants,
    clock,
  });
  const seen = new Set(state.seenAlertIds || []);
  const unread = alerts.filter((a) => !seen.has(a.id) && a.type !== 'sold_out');
  const onSavedPage = location.pathname.startsWith('/app/saved');
  const liveUnread = unread.filter((a) => a.type === 'live');
  const viewingListingId = location.pathname.startsWith('/app/listing/')
    ? location.pathname.split('/').pop()
    : null;
  const toast =
    !onSavedPage && !isCartOrCheckout && !liveUnread.some((a) => a.listingId === viewingListingId) ? liveUnread[0] : null;
  // One toast per batch: dismissing it marks every live alert in it as seen.
  const dismissToast = () => {
    if (liveUnread.length) dispatch({ type: 'MARK_ALERTS_SEEN', payload: liveUnread.map((a) => a.id) });
  };

  const navItems = [
    { to: '/app', label: 'Night Drop', icon: Home, match: (p) => p === '/app' || p.startsWith('/app/listing') },
    { to: '/app/search', label: 'Search', icon: Search, match: (p) => p.startsWith('/app/search') },
    { to: '/app/saved', label: 'Saved', icon: Heart, match: (p) => p.startsWith('/app/saved'), badge: unread.length, dot: true },
    { to: '/app/cart', label: 'Cart', icon: ShoppingBag, match: (p) => p.startsWith('/app/cart') || p.startsWith('/app/checkout'), badge: cartCount },
    { to: '/app/orders', label: 'Orders', icon: Receipt, match: (p) => p.startsWith('/app/orders') },
  ];

  const submitHeaderSearch = (e) => {
    e.preventDefault();
    const q = headerQuery.trim();
    navigate(q ? `/app/search?q=${encodeURIComponent(q)}` : '/app/search');
  };

  const locationPicker = (
    <div className="relative" ref={locRef}>
      <button
        type="button"
        onClick={() => setLocOpen(!locOpen)}
        aria-expanded={locOpen}
        aria-haspopup="listbox"
        className="flex min-h-[44px] items-center gap-2 rounded-xl text-left"
      >
        <MapPin className="h-5 w-5 shrink-0 text-[#FC8019]" />
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-sm font-extrabold text-night">
            <span className="max-w-[150px] truncate sm:max-w-[200px] lg:max-w-[150px] xl:max-w-[200px]">{selectedLoc}</span>
            <ChevronDown className={`h-4 w-4 text-zinc-500 transition ${locOpen ? 'rotate-180' : ''}`} />
          </span>
          <span className="block text-[11px] text-zinc-500">Deliver tonight to</span>
        </span>
      </button>

      {locOpen && (
        <div
          role="listbox"
          aria-label="Delivery location"
          className="absolute left-0 top-[52px] z-40 w-64 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl"
        >
          {LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              role="option"
              aria-selected={loc === selectedLoc}
              onClick={() => {
                setSelectedLoc(loc);
                setLocOpen(false);
              }}
              className={`flex min-h-[44px] w-full items-center rounded-xl px-3 text-left text-sm ${
                loc === selectedLoc ? 'bg-orange-wash font-bold text-orange-ink' : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const bellLink = (
    <Link
      to="/app/saved"
      aria-label={unread.length ? `Saved and alerts, ${unread.length} new` : 'Saved and alerts'}
      className="relative flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-800 hover:bg-orange-wash hover:text-orange-ink"
    >
      <Bell className="h-5 w-5" />
      {unread.length > 0 && (
        <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FC8019] px-1 text-[10px] font-bold text-night">
          {unread.length}
        </span>
      )}
    </Link>
  );

  return (
    <div className="min-h-[100dvh] bg-paper">
      {/* ===== Header ===== */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 lg:gap-4 lg:px-6 lg:py-3 xl:gap-6 xl:px-8">
          <Link to="/app" aria-label="Night Drop home" className="hidden shrink-0 lg:block xl:hidden">
            <BrandMark size={30} ground="#ffffff" />
          </Link>
          <Link to="/app" aria-label="Night Drop home" className="hidden shrink-0 xl:block">
            <Wordmark tone="light" />
          </Link>
          {locationPicker}

          <form onSubmit={submitHeaderSearch} className="hidden flex-1 xl:block" role="search">
            <label className="flex h-11 max-w-md items-center gap-2 rounded-xl bg-zinc-100 px-3.5 focus-within:ring-2 focus-within:ring-[#FC8019]">
              <Search className="h-4 w-4 text-zinc-500" />
              <input
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Search Night Boxes, kitchens, bowls"
                aria-label="Search Night Boxes"
                className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
              />
            </label>
          </form>

          <nav aria-label="Customer navigation" className="hidden items-center gap-0.5 lg:flex">
            {navItems
              .filter((i) => i.to !== '/app/cart')
              .map((item) => {
                const active = item.match(location.pathname);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center whitespace-nowrap rounded-xl px-3 text-sm font-semibold ${
                      item.to === '/app/search' ? 'xl:hidden ' : ''
                    }${
                      active ? 'bg-orange-wash text-orange-ink' : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <SimulatedBadge className="hidden xl:inline-flex" />
            {bellLink}
            <Link
              to="/app/cart"
              className={`hidden min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold lg:flex ${
                cartCount > 0 ? 'bg-[#1BA672] text-white hover:bg-[#168F61]' : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 ? (
                <span className="tabular">
                  {cartCount} · ₹{cartTotal} · {formatCountdown(holdSecondsLeft)}
                </span>
              ) : (
                'Cart'
              )}
            </Link>
            <Link
              to="/app/account"
              aria-label="Account"
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                location.pathname.startsWith('/app/account') ? 'bg-orange-wash text-orange-ink' : 'bg-zinc-100 text-zinc-800 hover:bg-orange-wash hover:text-orange-ink'
              }`}
            >
              <User className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      <GuardBanner message={guardMessage} className="mx-auto mt-3 max-w-6xl px-4" />

      {/* ===== Simulated alert toast ===== */}
      {toast && (
        <div
          role="status"
          className="animate-toast fixed left-1/2 top-[72px] z-40 w-[calc(100%-24px)] max-w-sm -translate-x-1/2 rounded-2xl bg-night p-4 text-white shadow-2xl lg:left-auto lg:right-6 lg:translate-x-0"
        >
          <div className="flex items-start gap-3">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#FC8019] animate-pulse-soft" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{toast.text}</div>
              <div className="mt-0.5 text-xs text-zinc-400">
                {toast.reason === 'saved' ? 'You saved this meal' : `You follow ${toast.restaurantName}`} · Simulated alert
              </div>
              <Link
                to={`/app/listing/${toast.listingId}`}
                onClick={dismissToast}
                className="mt-2.5 inline-flex min-h-[40px] items-center rounded-xl bg-[#FC8019] px-4 text-xs font-bold text-night hover:bg-[#FF9A45]"
              >
                View Night Box
              </Link>
              {liveUnread.length > 1 && (
                <Link
                  to="/app/saved"
                  onClick={dismissToast}
                  className="ml-2 mt-2.5 inline-flex min-h-[40px] items-center rounded-xl px-3 text-xs font-bold text-zinc-200 hover:bg-night-3"
                >
                  +{liveUnread.length - 1} more
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss alert"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-night-3 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ===== Main content ===== */}
      <main className="pb-36 lg:pb-16">
        <Outlet context={{ selectedLoc }} />
      </main>

      {/* ===== Phone: sticky cart bar ===== */}
      {cartCount > 0 && !isCartOrCheckout && (
        <div className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-0 right-0 z-30 px-3 lg:hidden">
          <Link
            to="/app/cart"
            className="mx-auto flex min-h-[52px] max-w-xl items-center justify-between rounded-2xl bg-[#1BA672] px-4 py-2.5 text-white shadow-lg transition hover:bg-[#168F61]"
          >
            <div>
              <div className="tabular text-sm font-extrabold">
                {cartCount} {cartCount === 1 ? 'portion' : 'portions'} ({cartItemCount}{' '}
                {cartItemCount === 1 ? 'item' : 'items'}) · ₹{cartTotal}
              </div>
              <div className="tabular text-[11px] text-emerald-50">
                Stock held for {formatCountdown(holdSecondsLeft)}
              </div>
            </div>
            <span className="text-sm font-extrabold">View cart →</span>
          </Link>
        </div>
      )}

      {/* ===== Phone: bottom tab bar ===== */}
      <nav
        aria-label="Customer tabs"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                  active ? 'text-orange-ink' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {active && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-[#FC8019]" />}
                <span className="relative">
                  <Icon className={`h-5 w-5 ${active && item.to === '/app/saved' ? 'fill-[#FC8019] text-[#FC8019]' : ''}`} />
                  {item.badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FC8019] px-1 text-[10px] font-bold text-night">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
