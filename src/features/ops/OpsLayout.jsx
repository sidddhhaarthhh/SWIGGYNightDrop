import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Activity, Calculator, ShieldAlert, Store } from 'lucide-react';
import { clearSession } from '../../auth/session.js';
import { DashboardShell } from '../../components/DashboardShell.jsx';

const NAV = [
  { to: '/ops', label: 'Command View', short: 'Command', icon: Activity, exact: true },
  { to: '/ops/listings', label: 'Restaurants & Kill Switch', short: 'Kill switch', icon: Store },
  { to: '/ops/economics', label: 'Economics', icon: Calculator },
  { to: '/ops/reliability', label: 'Reliability & Guardrails', short: 'Guardrails', icon: ShieldAlert },
];

export function OpsLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // logout: true tells the route guard to go to the landing page, not /login.
    clearSession({ logout: true });
    navigate('/');
  };

  return (
    <DashboardShell
      nav={NAV}
      workspaceLabel="Swiggy operations"
      title="Night Drop Command"
      subtitle="Campus zone pilot"
      badgeLabel="Illustrative data"
      sidebarFooter="All metrics and thresholds are illustrative, not Swiggy data."
      onLogout={handleLogout}
    >
      <Outlet />
    </DashboardShell>
  );
}
