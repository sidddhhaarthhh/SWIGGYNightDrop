import React from 'react';
import { AlertCircle, CheckCircle2, Clock, PauseCircle, XCircle } from 'lucide-react';

const VARIANTS = {
  active: {
    bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,
  },
  paused: {
    bg: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: PauseCircle,
  },
  sold_out: {
    bg: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  withdrawn: {
    bg: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    icon: XCircle,
  },
  warning: {
    bg: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: AlertCircle,
  },
  info: {
    bg: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    icon: Clock,
  },
};

export function StatusPill({ status, label }) {
  const cfg = VARIANTS[status] || VARIANTS.info;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.bg}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{label || status}</span>
    </span>
  );
}
