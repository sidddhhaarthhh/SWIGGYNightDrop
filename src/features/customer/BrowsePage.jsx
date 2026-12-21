import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { ListingCard } from '../../components/ListingCard.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

const CATEGORIES = ['All', 'Rice Bowls', 'Rolls', 'Wraps', 'Pasta', 'Snacks', 'Desserts'];

export function BrowsePage() {
  const { state, clock } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const urlQuery = searchParams.get('q') || '';
  // The laptop header search sends ?q=; keep the box in step with it.
  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);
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
    if (restaurantFilter || urlQuery) setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <h1 className="font-display text-3xl font-extrabold">Find a Night Box</h1>
      <div className="flex min-h-[52px] items-center gap-2 rounded-2xl bg-white px-4 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-[#FC8019] lg:max-w-xl">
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
            onClick={() => {
              setQuery('');
              if (urlQuery) {
                const next = new URLSearchParams(searchParams);
                next.delete('q');
                setSearchParams(next);
              }
            }}
            aria-label="Clear search"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 text-sm lg:mx-0 lg:flex-wrap lg:px-0">
        <button
          type="button"
          onClick={() => setVegFilter(vegFilter === 'veg' ? 'all' : 'veg')}
          className={`min-h-[44px] shrink-0 rounded-full border-[1.5px] px-4 font-semibold ${
            vegFilter === 'veg'
              ? 'border-[#1BA672] bg-emerald-50 text-[#12805A]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Veg
        </button>
        <button
          type="button"
          onClick={() => setVegFilter(vegFilter === 'nonveg' ? 'all' : 'nonveg')}
          className={`min-h-[44px] shrink-0 rounded-full border-[1.5px] px-4 font-semibold ${
            vegFilter === 'nonveg'
              ? 'border-[#E43B4F] bg-rose-50 text-[#C02238]'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Non-veg
        </button>
        <button
          type="button"
          onClick={() => setUnder150(!under150)}
          className={`min-h-[44px] shrink-0 rounded-full border-[1.5px] px-4 font-semibold ${
            under150
              ? 'border-[#FC8019] bg-orange-wash text-orange-ink'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Under ₹150
        </button>
        <button
          type="button"
          onClick={() => setNearest(!nearest)}
          className={`min-h-[44px] shrink-0 rounded-full border-[1.5px] px-4 font-semibold ${
            nearest
              ? 'border-[#FC8019] bg-orange-wash text-orange-ink'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Nearest
        </button>
        <button
          type="button"
          onClick={() => setRating4Plus(!rating4Plus)}
          className={`min-h-[44px] shrink-0 rounded-full border-[1.5px] px-4 font-semibold ${
            rating4Plus
              ? 'border-[#FC8019] bg-orange-wash text-orange-ink'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          Rating 4.0+
        </button>
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 text-sm lg:mx-0 lg:flex-wrap lg:px-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            aria-pressed={category === cat}
            className={`min-h-[40px] shrink-0 rounded-xl px-3.5 font-semibold ${
              category === cat
                ? 'bg-night text-white'
                : 'bg-zinc-200/70 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {restaurantFilter && (
        <div className="flex items-center justify-between rounded-xl bg-orange-wash px-4 py-2 text-sm text-orange-900">
          <span>
            Showing kitchen:{' '}
            <strong>{restaurantMap.get(restaurantFilter)?.name}</strong>
          </span>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="min-h-[40px] font-bold text-orange-ink hover:underline"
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
              className="min-h-[44px] rounded-xl bg-[#FC8019] px-5 text-sm font-bold text-night hover:bg-[#E66E0D]"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
