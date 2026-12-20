// Shared listing selectors so Customer, Partner, and Ops screens agree on counts.

export function isListingActive(listing, restaurantMap) {
  if (!listing) return false;
  if (listing.status !== 'active') return false;
  if ((listing.remainingPortions ?? 0) <= 0) return false;
  const restaurant = restaurantMap?.get(listing.restaurantId);
  if (restaurant?.isPaused) return false;
  return true;
}

export function selectActiveListings(listings = [], restaurants = []) {
  const restaurantMap = new Map(restaurants.map((r) => [r.id, r]));
  return listings.filter((l) => isListingActive(l, restaurantMap));
}

export function selectParticipatingRestaurants(listings = [], restaurants = []) {
  const active = selectActiveListings(listings, restaurants);
  const activeIds = new Set(active.map((l) => l.restaurantId));
  return restaurants.filter((r) => activeIds.has(r.id));
}
