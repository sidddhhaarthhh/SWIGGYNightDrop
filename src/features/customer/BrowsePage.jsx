import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { ListingCard } from '../../components/ListingCard.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

const CATEGORIES = ['All', 'Rice Bowls', 'Rolls', 'Wraps', 'Pasta', 'Snacks', 'Desserts'];

export function BrowsePage() {
  const { state, clock } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [vegFilter, setVegFilter] = useState('all'); // all | veg | nonveg
  const [under150, setUnder150] = useState(false);
  const [nearest, setNearest] = useState(false);
  const [rating4Plus, setRating4Plus] = useState(false);
  const [category, setCategory] = useState('All');

  const restaurantFilter = searchParams.get('restaurant') || '';
  const restaurantMap = useMemo(
    () => new Map(state.restaurants.map((r) => [r.id, r])),
    [state.restaurants]
  );

  const filtered = useMemo(() => {
    let list = state.listings.filter((l) => l.status !== 'withdrawn');

    if (restaurantFilter) {
      list = list.filter((l) => l.restaurantId === restaurantFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((l) => {
        const rest = restaurantMap.get(l.restaurantId);
        return (
          l.name.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q) ||
          rest?.name.toLowerCase().includes(q)
        );
      });
    }
    if (vegFilter === 'veg') list = list.filter((l) => l.isVeg);
    if (vegFilter === 'nonveg') list = list.filter((l) => !l.isVeg);
    if (under150) list = list.filter((l) => l.nightDropPrice <= 150);
    if (rating4Plus) list = list.filter((l) => l.rating >= 4.0);
    if (category !== 'All') list = list.filter((l) => l.category === category);

    if (nearest) {
      list = [...list].sort((a, b) => {
        const ra = restaurantMap.get(a.restaurantId)?.distanceKm ?? 99;
        const rb = restaurantMap.get(b.restaurantId)?.distanceKm ?? 99;
        return ra - rb;
      });
    }
    return list;
  }, [
    state.listings,
    restaurantFilter,
    query,
    vegFilter,
    under150,
    rating4Plus,
    category,
    nearest,
    restaurantMap,
  ]);

  const clearAll = () => {
    setQuery('');
    setVegFilter('all');
    setUnder150(false);
    setNearest(false);
    setRating4Plus(false);
    setCategory('All');
    if (restaurantFilter) setSearchParams({});
  };

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3.5 py-2.5 shadow-2xs">
        <Search className="h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Night Boxes, bowls, rolls..."
          className="w-full text-sm outline-none"
          aria-label="Search Night Boxes"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-zinc-400 hover:text-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setVegFilter(vegFilter === 'veg' ? 'all' : 'veg')}
          className={`min-h-[44px] shrink-0 rounded-full border px-3.5 py-2 font-semibold ${
            vegFilter === 'veg'
              ? 'border-[#1BA672] bg-emerald-50 text-[#1BA672]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Veg
        </button>
        <button
          type="button"
          onClick={() => setVegFilter(vegFilter === 'nonveg' ? 'all' : 'nonveg')}
          className={`min-h-[44px] shrink-0 rounded-full border px-3.5 py-2 font-semibold ${
            vegFilter === 'nonveg'
              ? 'border-[#E43B4F] bg-rose-50 text-[#E43B4F]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Non-veg
        </button>
        <button
          type="button"
          onClick={() => setUnder150(!under150)}
          className={`min-h-[44px] shrink-0 rounded-full border px-3.5 py-2 font-semibold ${
            under150
              ? 'border-[#FC8019] bg-orange-50 text-[#FC8019]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Under ₹150
        </button>
        <button
          type="button"
          onClick={() => setNearest(!nearest)}
          className={`min-h-[44px] shrink-0 rounded-full border px-3.5 py-2 font-semibold ${
            nearest
              ? 'border-[#FC8019] bg-orange-50 text-[#FC8019]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Nearest
        </button>
        <button
          type="button"
          onClick={() => setRating4Plus(!rating4Plus)}
          className={`min-h-[44px] shrink-0 rounded-full border px-3.5 py-2 font-semibold ${
            rating4Plus
              ? 'border-[#FC8019] bg-orange-50 text-[#FC8019]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Rating 4.0+
        </button>
      </div>

      {/* Category chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-lg px-2.5 py-1 font-medium ${
              category === cat
                ? 'bg-[#1B1B1F] text-white'
                : 'bg-zinc-200/70 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {restaurantFilter && (
        <div className="flex items-center justify-between rounded-xl bg-orange-50 px-3 py-2 text-xs text-orange-900">
          <span>
            Showing kitchen:{' '}
            <strong>{restaurantMap.get(restaurantFilter)?.name}</strong>
          </span>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="font-bold text-[#FC8019] hover:underline"
          >
            Show all
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching Night Boxes"
          description="Try clearing a filter or searching another dish."
          action={
            <button
              type="button"
              onClick={clearAll}
              className="rounded-xl bg-[#FC8019] px-4 py-2 text-xs font-bold text-white"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              restaurant={restaurantMap.get(listing.restaurantId)}
              clock={clock}
            />
          ))}
        </div>
      )}
    </div>
  );
}
