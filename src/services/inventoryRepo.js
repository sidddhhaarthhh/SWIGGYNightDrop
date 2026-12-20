import { computeEligibility } from '../lib/validators.js';

export const inventoryRepo = {
  async getByRestaurant(state, restaurantId) {
    return state.inventory.filter((item) => item.restaurantId === restaurantId);
  },

  async updateEligibility(state, dispatch, itemId, checklist, nowMs = Date.now()) {
    const updated = state.inventory.map((item) => {
      if (item.id !== itemId) return item;
      const { eligible } = computeEligibility(item, checklist, nowMs);
      return { ...item, checklist, eligibleForNightDrop: eligible };
    });
    dispatch({ type: 'UPDATE_STATE', payload: { inventory: updated } });
    return updated.find((i) => i.id === itemId);
  },
};
