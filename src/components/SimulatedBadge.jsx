import React from 'react';

// "Simulated" label. className goes on an outer wrapper so visibility utilities
// like "hidden sm:inline-flex" work (the badge's own inline-flex no longer overrides them).
export function SimulatedBadge({ label = 'Simulated', className = '' }) {
  return (
    <span className={className || 'inline-flex'}>
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        {label}
      </span>
    </span>
  );
}
