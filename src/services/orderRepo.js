import { canOrderListing } from '../lib/validators.js';

export const orderRepo = {
  async getAll(state) {
    return state.orders;
  },

  async getByCustomer(state, customerId) {
    return state.orders.filter((o) => o.customerId === customerId);
  },

  async getByRestaurant(state, restaurantId) {
    return state.orders.filter((o) => o.restaurantId === restaurantId);
  },

  async placeOrder(state, dispatch, orderPayload, clockState) {
    // Atomic availability check on all lines before decrementing stock
    for (const line of orderPayload.lines) {
      const listing = state.listings.find((l) => l.id === line.listingId);
      const restaurant = state.restaurants.find((r) => r.id === listing?.restaurantId);
      const check = canOrderListing({
        listing,
        qty: line.qty,
        clockState,
        config: state.config,
        restaurant,
      });
      if (!check.ok) {
        throw new Error(`${line.name}: ${check.reason}`);
      }
    }

    // Decrement stock; mark sold_out if remaining reaches 0
    const updatedListings = state.listings.map((l) => {
      const line = orderPayload.lines.find((item) => item.listingId === l.id);
      if (!line) return l;
      const nextRemaining = Math.max(0, l.remainingPortions - line.qty);
      return {
        ...l,
        remainingPortions: nextRemaining,
        status: nextRemaining === 0 ? 'sold_out' : l.status,
      };
    });

    const newOrder = {
      id: `ord-${Date.now().toString().slice(-5)}`,
      ...orderPayload,
      status: 'placed',
      statusTimestamps: { placed: new Date(clockState.nowMs).toISOString() },
      createdAt: new Date(clockState.nowMs).toISOString(),
    };

    dispatch({
      type: 'UPDATE_STATE',
      payload: {
        listings: updatedListings,
        orders: [newOrder, ...state.orders],
      },
    });
    return newOrder;
  },

  async updateStatus(state, dispatch, orderId, nextStatus, clockState) {
    const nowIso = new Date(clockState.nowMs).toISOString();
    let targetOrder = null;
    const updatedOrders = state.orders.map((o) => {
      if (o.id !== orderId) return o;
      targetOrder = {
        ...o,
        status: nextStatus,
        statusTimestamps: { ...o.statusTimestamps, [nextStatus]: nowIso },
      };
      return targetOrder;
    });

    let updatedRestaurants = state.restaurants;
    if (nextStatus === 'rejected' && targetOrder) {
      updatedRestaurants = state.restaurants.map((r) =>
        r.id === targetOrder.restaurantId ? { ...r, strikes: (r.strikes || 0) + 1 } : r
      );
    }

    dispatch({
      type: 'UPDATE_STATE',
      payload: { orders: updatedOrders, restaurants: updatedRestaurants },
    });
    return targetOrder;
  },
};
