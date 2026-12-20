import { isChecklistComplete } from '../lib/validators.js';

export const inventoryRepo = {
  async getByRestaurant(state, restaurantId) {
    return state.inventory.filter((item) => item.restaurantId === restaurantId);
  },

  async updateEligibility(state, dispatch, itemId, checklist) {
    const eligible = isChecklistComplete(checklist);
    const updated = state.inventory.map((item) =>
      item.id === itemId
        ? { ...item, checklist, eligibleForNightDrop: eligible }
        : item
    );
    dispatch({ type: 'UPDATE_STATE', payload: { inventory: updated } });
    return updated.find((i) => i.id === itemId);
  },
};
