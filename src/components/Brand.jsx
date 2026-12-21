import React from 'react';

// Night Drop wordmark: an orange moon with a bite of night taken out of it.
// Our own mark. Never replace it with Swiggy's logo.
export function BrandMark({ size = 28, ground = '#16161A' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <circle cx="16" cy="16" r="14" fill="#FC8019" />
      <circle cx="22.5" cy="11" r="9.5" fill={ground} />
    </svg>
  );
}

export function Wordmark({ tone = 'dark', size = 'md', sub }) {
  const onDark = tone === 'dark';
  const text = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark size={size === 'lg' ? 34 : size === 'sm' ? 24 : 28} ground={onDark ? '#16161A' : '#F6F5F3'} />
      <span className="leading-none">
        <span className={`font-display font-extrabold ${text} ${onDark ? 'text-white' : 'text-[#16161A]'}`}>
          Night Drop
        </span>
        {sub && (
          <span className={`mt-1 block text-[11px] font-medium ${onDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            {sub}
          </span>
        )}
      </span>
    </span>
  );
}
