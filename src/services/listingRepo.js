import { canOrderListing } from '../lib/validators.js';

export const listingRepo = {
  async getAll(state) {
    return state.listings;
  },

  async getById(state, id) {
    return state.listings.find((l) => l.id === id) || null;
  },

  async getByRestaurant(state, restaurantId) {
    return state.listings.filter((l) => l.restaurantId === restaurantId);
  },

  async createListing(state, dispatch, newListing) {
    const updated = [newListing, ...state.listings];
    dispatch({ type: 'UPDATE_STATE', payload: { listings: updated } });
    return newListing;
  },

  async updateListingStatus(state, dispatch, listingId, status) {
    const updated = state.listings.map((l) =>
      l.id === listingId ? { ...l, status } : l
    );
    dispatch({ type: 'UPDATE_STATE', payload: { listings: updated } });
    return updated.find((l) => l.id === listingId);
  },

  async toggleRestaurantPause(state, dispatch, restaurantId, isPaused) {
    const updatedRestaurants = state.restaurants.map((r) =>
      r.id === restaurantId ? { ...r, isPaused } : r
    );
    dispatch({ type: 'UPDATE_STATE', payload: { restaurants: updatedRestaurants } });
    return updatedRestaurants.find((r) => r.id === restaurantId);
  },

  async checkAvailability(state, listingId, qty, clockState) {
    const listing = state.listings.find((l) => l.id === listingId);
    const restaurant = state.restaurants.find((r) => r.id === listing?.restaurantId);
    return canOrderListing({
      listing,
      qty,
      clockState,
      config: state.config,
      restaurant,
    });
  },
};
