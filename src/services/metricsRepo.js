import { calculateTotalWasteAvoidedKg } from '../lib/wasteAvoided.js';
import { evaluateGuardrails } from '../lib/guardrails.js';

export const metricsRepo = {
  async getOpsSummary(state, p = 0.5) {
    const activeListings = state.listings.filter((l) => l.status === 'active').length;
    const participatingRestaurants = new Set(state.listings.map((l) => l.restaurantId)).size;
    const portionsListed = state.listings.reduce((s, l) => s + l.totalPortions, 0);
    const portionsSold = state.listings.reduce(
      (s, l) => s + (l.totalPortions - l.remainingPortions),
      0
    );
    const sellThroughPct =
      portionsListed > 0 ? Math.round((portionsSold / portionsListed) * 100) : 0;

    const validOrders = state.orders.filter((o) => o.status !== 'rejected');
    const gmv = validOrders.reduce((s, o) => s + (o.fees?.itemTotal || 0), 0);
    const wasteAvoidedKg = calculateTotalWasteAvoidedKg(state.orders, state.listings, p);

    const customerCounts = {};
    for (const o of validOrders) {
      customerCounts[o.customerId] = (customerCounts[o.customerId] || 0) + 1;
    }
    const repeatCustomers = Object.values(customerCounts).filter((c) => c > 1).length;
    const totalCustomers = Object.keys(customerCounts).length;
    const repeatRatePct =
      totalCustomers > 0 ? Math.round((repeatCustomers / totalCustomers) * 100) : 0;

    const guardrails = evaluateGuardrails({
      restaurants: state.restaurants,
      listings: state.listings,
      orders: state.orders,
      terms: state.commercialTerms,
    });

    return {
      participatingRestaurants,
      activeListings,
      portionsListed,
      portionsSold,
      sellThroughPct,
      gmv,
      ingredientValueRecovered: Math.round(gmv * 0.45),
      wasteAvoidedKg,
      repeatRatePct,
      guardrails,
    };
  },
};
