import { canOrderListing } from '../lib/validators.js';
import { removePurchasedFromCart } from '../lib/cart.js';

let orderSeq = 1;

export function generateOrderId(nowMs = 0) {
  const tsPart = String(nowMs || 0).slice(-4).padStart(4, '0');
  const seqPart = String(orderSeq++).padStart(2, '0');
  return `ord-${tsPart}${seqPart}`;
}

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

    // Generate order ID once before dispatching so reducer remains pure
    const orderId = generateOrderId(clockState.nowMs);
    const newOrder = {
      id: orderId,
      ...orderPayload,
      status: 'placed',
      statusTimestamps: { placed: new Date(clockState.nowMs).toISOString() },
      createdAt: new Date(clockState.nowMs).toISOString(),
      createdAtLocalTime: clockState.timeLabel,
    };

    const nextCart = removePurchasedFromCart(state.cart, orderPayload.lines);

    dispatch({
      type: 'UPDATE_STATE',
      payload: {
        listings: updatedListings,
        orders: [newOrder, ...state.orders],
        cart: nextCart,
      },
    });
    return newOrder;
  },

  async updateStatus(state, dispatch, orderId, nextStatus, clockState) {
    const nowIso = new Date(clockState.nowMs).toISOString();
    let targetOrder = null;
    let wasAlreadyCancelledOrRejected = false;

    const updatedOrders = state.orders.map((o) => {
      if (o.id !== orderId) return o;
      wasAlreadyCancelledOrRejected =
        o.status === 'rejected' || o.status === 'cancelled';
      targetOrder = {
        ...o,
        status: nextStatus,
        statusTimestamps: { ...o.statusTimestamps, [nextStatus]: nowIso },
      };
      return targetOrder;
    });

    const isCancelling = nextStatus === 'rejected' || nextStatus === 'cancelled';
    let updatedRestaurants = state.restaurants;
    let updatedListings = state.listings;

    if (isCancelling && targetOrder && !wasAlreadyCancelledOrRejected) {
      // Restore ordered portions and flip sold_out back to active (never override paused/withdrawn)
      updatedListings = state.listings.map((l) => {
        const line = targetOrder.lines?.find((item) => item.listingId === l.id);
        if (!line) return l;
        const restored = Math.min(l.totalPortions, l.remainingPortions + line.qty);
        const nextStatusForListing =
          l.status === 'sold_out' && restored > 0 ? 'active' : l.status;
        return {
          ...l,
          remainingPortions: restored,
          status: nextStatusForListing,
        };
      });

      updatedRestaurants = state.restaurants.map((r) =>
        r.id === targetOrder.restaurantId
          ? { ...r, strikes: (r.strikes || 0) + 1 }
          : r
      );
    }

    dispatch({
      type: 'UPDATE_STATE',
      payload: {
        orders: updatedOrders,
        restaurants: updatedRestaurants,
        listings: updatedListings,
      },
    });
    return targetOrder;
  },
};
