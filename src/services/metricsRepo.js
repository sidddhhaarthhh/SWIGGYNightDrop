import { calculateTotalWasteAvoidedKg } from '../lib/wasteAvoided.js';
import { evaluateGuardrails } from '../lib/guardrails.js';
import { selectActiveListings, selectParticipatingRestaurants } from '../lib/selectors.js';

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
    const participatingRestaurants = selectParticipatingRestaurants(
      state.listings,
      state.restaurants
    ).length;

    const validOrders = state.orders.filter(
      (o) => o.status !== 'rejected' && o.status !== 'cancelled'
    );

    const portionsListed = state.listings.reduce((s, l) => s + l.totalPortions, 0);
    // Derive portionsSold and GMV directly from validOrders so sold, sales, and GMV always agree
    const portionsSold = validOrders.reduce(
      (s, o) => s + (o.lines || []).reduce((ls, l) => ls + (l.qty || 0), 0),
      0
    );
    const sellThroughPct =
      portionsListed > 0 ? Math.round((portionsSold / portionsListed) * 100) : 0;

    const gmv = validOrders.reduce(
      (s, o) =>
        s +
        (o.lines || []).reduce(
          (ls, l) => ls + (Number(l.price) || 0) * (Number(l.qty) || 0),
          0
        ),
      0
    );
    const wasteAvoidedKg = calculateTotalWasteAvoidedKg(validOrders, state.listings, p);

    const customerCounts = {};
    for (const o of validOrders) {
      customerCounts[o.customerId] = (customerCounts[o.customerId] || 0) + 1;
    }
    const repeatCustomers = Object.values(customerCounts).filter((c) => c > 1).length;
    const totalCustomers = Object.keys(customerCounts).length;
    const repeatRatePct =
      totalCustomers > 0 ? Math.round((repeatCustomers / totalCustomers) * 100) : 0;

    // Consistent NightClock wall-clock time base: use createdAtLocalTime (HH:MM) for live orders,
    // or the wall-clock HH:MM encoded in seeded ISO timestamps.
    const slots = { s1: 0, s2: 0, s3: 0, s4: 0 };
    for (const o of validOrders) {
      let hr = 22;
      let min = 0;
      if (o.createdAtLocalTime) {
        const [hStr, mStr] = o.createdAtLocalTime.split(':');
        hr = Number(hStr);
        min = Number(mStr);
      } else if (typeof o.createdAt === 'string' && o.createdAt.length >= 16) {
        hr = Number(o.createdAt.slice(11, 13));
        min = Number(o.createdAt.slice(14, 16));
      }
      if (hr === 22) slots.s1 += 1;
      else if (hr === 23) slots.s2 += 1;
      else if (hr === 0 && min < 30) slots.s3 += 1;
      else if ((hr === 0 && min >= 30) || (hr >= 1 && hr < 4)) slots.s4 += 1;
      else slots.s1 += 1;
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
      rejectedCount: state.orders.filter(
        (o) => o.status === 'rejected' || o.status === 'cancelled'
      ).length,
      openIssueCount: state.issueLogs.length,
      guardrails,
    };
  },
};
