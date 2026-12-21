import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Box,
  ClipboardList,
  LayoutDashboard,
  Package,
  PlusCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { clearSession, getSession } from '../../auth/session.js';
import { DashboardShell } from '../../components/DashboardShell.jsx';

const NAV = [
  { to: '/partner', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/partner/inventory', label: 'Inventory', icon: Package },
  { to: '/partner/create', label: 'Create Night Box', short: 'Create', icon: PlusCircle },
  { to: '/partner/listings', label: 'Listings', icon: Box },
  { to: '/partner/orders', label: 'Orders', icon: ClipboardList },
  { to: '/partner/performance', label: 'Performance', icon: BarChart3 },
];

export function PartnerLayout() {
  const { state } = useAppStore();
  const session = getSession();
  const navigate = useNavigate();

  const restaurant = state.restaurants.find((r) => r.id === session?.restaurantId);
  const newOrders = state.orders.filter(
    (o) => o.restaurantId === restaurant?.id && o.status === 'placed'
  ).length;

  const nav = NAV.map((item) =>
    item.to === '/partner/orders' && newOrders > 0
      ? { ...item, label: `Orders (${newOrders} new)`, short: `Orders · ${newOrders}` }
      : item
  );

  const handleLogout = () => {
    // logout: true tells the route guard to go to the landing page, not /login.
    clearSession({ logout: true });
    navigate('/');
  };

  return (
    <DashboardShell
      nav={nav}
      workspaceLabel="Partner kitchen"
      title={restaurant?.name || 'Restaurant Partner'}
      titleBadge={
        restaurant?.isPaused && (
          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
            Paused by Ops
          </span>
        )
      }
      subtitle={restaurant?.area}
      badgeLabel="Simulated checks"
      sidebarFooter={<>FSSAI {restaurant?.fssaiNumber || '—'} · Safety checks are owner-declared and simulated.</>}
      onLogout={handleLogout}
    >
      <Outlet context={{ restaurant }} />
    </DashboardShell>
  );
}
