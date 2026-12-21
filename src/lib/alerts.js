// Saved meals & alerts (simulated notifications).
// A customer can save a Night Box or follow a restaurant. This turns tonight's
// listings into simple alerts: "upcoming" before the drop, "live" while it can be
// ordered, "sold_out" once it has gone. Nothing is sent anywhere: the app shows
// these inside the prototype only.
import { isListingActive } from './selectors.js';

// The night a drop belongs to. Times before 4 AM still count as the previous night.
export function nightKey(nowMs) {
  const d = new Date(nowMs);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function computeSavedAlerts({ saved, listings = [], restaurants = [], clock }) {
  if (!saved || !clock) return [];
  const savedListings = new Set(saved.listings || []);
  const followed = new Set(saved.restaurants || []);
  const restaurantMap = new Map(restaurants.map((r) => [r.id, r]));
  const night = nightKey(clock.nowMs);

  const alerts = [];
  listings.forEach((listing) => {
    if (listing.status === 'withdrawn') return;
    const viaListing = savedListings.has(listing.id);
    const viaRestaurant = followed.has(listing.restaurantId);
    if (!viaListing && !viaRestaurant) return;

    const restaurant = restaurantMap.get(listing.restaurantId);
    const reason = viaListing ? 'saved' : 'following';
    const lateLocked = listing.wave === 'late_drop' && !clock.isLateDrop;
    const soldOut = listing.status === 'sold_out' || (listing.remainingPortions ?? 0) <= 0;

    let type;
    if (soldOut) type = 'sold_out';
    else if (clock.isLive && !lateLocked) {
      // Live but paused by the kitchen or ops: no alert until it can be ordered.
      if (!isListingActive(listing, restaurantMap)) return;
      type = 'live';
    } else if (!clock.isClosed) type = 'upcoming';
    else return;

    const when = listing.wave === 'late_drop' ? '12:30 AM' : '10 PM';
    const text =
      type === 'live'
        ? `${listing.name} is live now. ${listing.remainingPortions} left at ₹${listing.nightDropPrice}.`
        : type === 'upcoming'
          ? `${listing.name} is in tonight's drop at ${when}.`
          : `${listing.name} sold out tonight.`;

    alerts.push({
      id: `${night}:${type}:${listing.id}`,
      type,
      reason,
      listingId: listing.id,
      restaurantId: listing.restaurantId,
      restaurantName: restaurant?.name || '',
      text,
    });
  });

  const order = { live: 0, upcoming: 1, sold_out: 2 };
  return alerts.sort((a, b) => order[a.type] - order[b.type]);
}
