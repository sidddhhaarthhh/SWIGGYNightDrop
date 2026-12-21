import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAppStore } from '../store/AppStoreContext.jsx';
import { SimulatedBadge } from './SimulatedBadge.jsx';
import { GuardBanner } from './GuardBanner.jsx';
import { Wordmark } from './Brand.jsx';

const PHASE_LABEL = {
  PRE_DROP: 'Before the drop',
  WAITING_ROOM: 'Waiting room',
  LIVE: 'Live',
  ENDED: 'Ended for tonight',
};

// Shared desktop-first shell for the restaurant partner and Swiggy ops dashboards.
// Laptop: dark sidebar. Phone: a scrollable tab row under the header, always visible.
export function DashboardShell({
  nav,
  workspaceLabel,
  title,
  titleBadge,
  subtitle,
  badgeLabel,
  sidebarFooter,
  onLogout,
  children,
}) {
  const { clock } = useAppStore();
  const location = useLocation();
  const guardMessage = location.state?.guardMessage;
  const isActive = (item) =>
    item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);

  const clockChip = (
    <span
      className={`tabular inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
        clock.isLive ? 'bg-orange-wash text-orange-ink' : 'bg-zinc-100 text-zinc-700'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${clock.isLive ? 'bg-[#FC8019] animate-pulse-soft' : 'bg-zinc-400'}`} />
      {clock.timeLabel} · {PHASE_LABEL[clock.phase]}
      {clock.isLateDrop ? ' (Late Drop)' : ''}
    </span>
  );

  return (
    <div className="flex min-h-[100dvh] bg-paper text-night">
      <aside className="sticky top-0 hidden h-[100dvh] w-64 shrink-0 flex-col bg-night text-white md:flex">
        <div className="border-b border-night-3 px-5 py-5">
          <Link to="/" aria-label="Night Drop home">
            <Wordmark tone="dark" sub={workspaceLabel} />
          </Link>
        </div>

        <nav aria-label={`${workspaceLabel} navigation`} className="flex-1 space-y-1 overflow-y-auto p-3">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                  active ? 'bg-[#FC8019] text-night' : 'text-zinc-300 hover:bg-night-2 hover:text-white'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-night-3 p-4 text-xs leading-relaxed text-zinc-400">{sidebarFooter}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link to="/" aria-label="Night Drop home" className="md:hidden">
                  <Wordmark tone="light" size="sm" />
                </Link>
                <h1 className="hidden truncate font-display text-xl font-extrabold md:block">{title}</h1>
                {titleBadge}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                <span className="font-semibold text-night md:hidden">{title}</span>
                {subtitle && <span className="hidden sm:inline">{subtitle}</span>}
                {clockChip}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <SimulatedBadge label={badgeLabel} className="hidden sm:inline-flex" />
              <button
                type="button"
                onClick={onLogout}
                aria-label="Logout"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Phone & tablet: section tabs */}
          <nav
            aria-label={`${workspaceLabel} sections`}
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-zinc-100 px-3 py-2 md:hidden"
          >
            {nav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ${
                    active ? 'bg-night text-white' : 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.short || item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <GuardBanner message={guardMessage} className="mx-4 mt-4 sm:mx-6" />

        <main className="flex-1 overflow-x-hidden p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
