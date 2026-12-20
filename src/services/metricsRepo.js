import { calculateTotalWasteAvoidedKg } from '../lib/wasteAvoided.js';
import { evaluateGuardrails } from '../lib/guardrails.js';
import { selectActiveListings } from '../lib/selectors.js';

// Derived from live store state:
//   participatingRestaurants, activeListings, portionsListed, portionsSold,
//   sellThroughPct, gmv, repeatRatePct, slotCounts, soldOutCount, rejectedCount, openIssueCount.
// Illustrative / heuristic figures (explicitly labelled in the UI):
//   - ingredientValueRecovered (45% of GMV heuristic)
//   - wasteAvoidedKg (uses selectable p factor on owner-declared surplus)
//   - guardrails (illustrative pilot thresholds)

export const metricsRepo = {
  async getOpsSummary(state, p = 0.5) {
    const active = selectActiveListings(state.listings, state.restaurants);
    const activeListings = active.length;
    const participatingRestaurants = new Set(
      state.listings.filter((l) => l.status !== 'withdrawn').map((l) => l.restaurantId)
    ).size;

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

    // Derive orders by time slot from actual order timestamps
    const slots = { s1: 0, s2: 0, s3: 0, s4: 0 };
    for (const o of validOrders) {
      const hr = new Date(o.createdAt).getHours();
      const min = new Date(o.createdAt).getMinutes();
      if (hr === 22) slots.s1 += 1;
      else if (hr === 23) slots.s2 += 1;
      else if (hr === 0 && min < 30) slots.s3 += 1;
      else slots.s4 += 1;
    }
    const slotCounts = [
      { slot: '10:00 – 11:00 PM', count: slots.s1 },
      { slot: '11:00 – 12:00 AM', count: slots.s2 },
      { slot: '12:00 – 12:30 AM', count: slots.s3 },
      { slot: 'Late Drop (12:30+)', count: slots.s4 },
    ];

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
      slotCounts,
      soldOutCount: state.listings.filter((l) => l.remainingPortions === 0).length,
      rejectedCount: state.orders.filter((o) => o.status === 'rejected').length,
      openIssueCount: state.issueLogs.length,
      guardrails,
    };
  },
};
