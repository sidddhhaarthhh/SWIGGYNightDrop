import React from 'react';
import { Heart } from 'lucide-react';
import { useAppStore } from '../store/AppStoreContext.jsx';

// Save a Night Box (kind="listings") or follow a kitchen (kind="restaurants").
// Safe to place inside a <Link>: it stops the click from navigating.
export function SaveButton({ kind = 'listings', id, label, variant = 'overlay', className = '' }) {
  const { state, dispatch } = useAppStore();
  const saved = (state.saved?.[kind] || []).includes(id);
  const noun = kind === 'listings' ? 'meal' : 'kitchen';
  const actionLabel = saved
    ? kind === 'listings' ? `Remove ${label || 'meal'} from saved` : `Unfollow ${label || 'kitchen'}`
    : kind === 'listings' ? `Save ${label || 'meal'} and get alerts` : `Follow ${label || 'kitchen'} and get alerts`;

  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch({ type: 'TOGGLE_SAVED', payload: { kind, id } });
  };

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-label={actionLabel}
        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
          saved
            ? 'border-[#FC8019] bg-orange-wash text-orange-ink'
            : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400'
        } ${className}`}
      >
        <Heart className={`h-4 w-4 ${saved ? 'fill-[#FC8019] text-[#FC8019]' : ''}`} />
        {saved ? (kind === 'listings' ? 'Saved' : 'Following') : kind === 'listings' ? `Save ${noun}` : 'Follow'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={actionLabel}
      title={actionLabel}
      className={`flex items-center justify-center rounded-full transition hover:scale-105 ${
        variant === 'compact' ? 'h-11 w-11 bg-zinc-50 ring-1 ring-zinc-200' : 'h-11 w-11 bg-white/95 shadow-md'
      } ${className}`}
    >
      <Heart className={`h-5 w-5 ${saved ? 'fill-[#FC8019] text-[#FC8019]' : 'text-zinc-800'}`} />
    </button>
  );
}
