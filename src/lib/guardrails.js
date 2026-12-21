import { calculateOrderContribution } from './contribution.js';

// Illustrative guardrails for Swiggy Operations dashboard.
// Rate-based guardrails enforce minimum sample sizes before triggering automatic actions:
//   - Cancellation rate: min 10 orders
//   - Night Box rating: min 20 orders
//   - Sell-through: min 5 nights

export function evaluateGuardrails({
  restaurants = [],
  listings = [],
  orders = [],
  terms = {},
  nightsCount = 1,
}) {
  const alerts = [];

  for (const r of restaurants) {
    if (r.lateEveningOrderShare > 15) {
      alerts.push({
        id: `gr-share-${r.id}`,
        restaurantId: r.id,
        restaurantName: r.name,
        rule: 'Late-evening share > 15% (Illustrative)',
        status: 'triggered',
        severity: 'warning',
        action: 'Pause new listings for the night',
        detail: `${r.lateEveningOrderShare}% of late-evening orders are Night Drop.`,
      });
    }

    const restOrders = orders.filter((o) => o.restaurantId === r.id);
    const rejectedOrders = restOrders.filter(
      (o) => o.status === 'rejected' || o.status === 'cancelled'
    ).length;

    if (restOrders.length > 0 && restOrders.length < 10) {
      if (rejectedOrders > 0) {
        alerts.push({
          id: `gr-cancel-sample-${r.id}`,
          restaurantId: r.id,
          restaurantName: r.name,
          rule: 'Cancellation rate (min 10 orders · Illustrative)',
          status: 'insufficient_data',
          severity: 'neutral',
          action: 'No automatic action',
          detail: `Not enough data (${rejectedOrders} of ${restOrders.length} orders rejected; need 10 orders).`,
        });
      }
    } else if (restOrders.length >= 10) {
      const liveCancelRate = Math.round((rejectedOrders / restOrders.length) * 1000) / 10;
      if (liveCancelRate > 10) {
        alerts.push({
          id: `gr-cancel-high-${r.id}`,
          restaurantId: r.id,
          restaurantName: r.name,
          rule: 'Cancellation rate > 10% (Live orders vs Illustrative threshold)',
          status: 'triggered',
          severity: 'critical',
          action: 'Suspend restaurant from Night Drop',
          detail: `Live cancellation rate is ${liveCancelRate}% (${rejectedOrders}/${restOrders.length} orders rejected).`,
        });
      } else if (liveCancelRate > 5) {
        alerts.push({
          id: `gr-cancel-warn-${r.id}`,
          restaurantId: r.id,
          restaurantName: r.name,
          rule: 'Cancellation rate > 5% (Live orders vs Illustrative threshold)',
          status: 'warning',
          severity: 'warning',
          action: 'Warn restaurant partner',
          detail: `Live cancellation rate is ${liveCancelRate}% (${rejectedOrders}/${restOrders.length} orders rejected).`,
        });
      }
    }

    if (r.safetyComplaints24h >= 2) {
      alerts.push({
        id: `gr-safety-${r.id}`,
        restaurantId: r.id,
        restaurantName: r.name,
        rule: '2+ safety complaints in 24h (Illustrative)',
        status: 'triggered',
        severity: 'critical',
        action: 'Pause all restaurant listings immediately',
        detail: `${r.safetyComplaints24h} complaints in last 24h.`,
      });
    }
  }

  for (const l of listings) {
    if (l.rating < 4.0) {
      if ((l.ratingCount || 0) < 20) {
        alerts.push({
          id: `gr-rating-sample-${l.id}`,
          restaurantId: l.restaurantId,
          listingId: l.id,
          restaurantName: l.name,
          rule: 'Night Box rating < 4.0 (min 20 orders · Illustrative)',
          status: 'insufficient_data',
          severity: 'neutral',
          action: 'No automatic action',
          detail: `Not enough data (${l.ratingCount || 0} of 20 orders).`,
        });
      } else {
        alerts.push({
          id: `gr-rating-${l.id}`,
          restaurantId: l.restaurantId,
          listingId: l.id,
          restaurantName: l.name,
          rule: 'Night Box rating < 4.0 over 20+ orders (Illustrative)',
          status: 'warning',
          severity: 'warning',
          action: 'Pause listing for quality review',
          detail: `Rating ${l.rating} across ${l.ratingCount} orders.`,
        });
      }
    }
  }

  const contrib = calculateOrderContribution(terms);
  if (contrib.platformContribution < 0) {
    alerts.push({
      id: 'gr-platform-margin',
      rule: 'Platform contribution < ₹0 (Illustrative)',
      status: 'triggered',
      severity: 'critical',
      action: 'Switch off Swiggy-funded promotions',
      detail: `Current platform contribution is ₹${contrib.platformContribution}/order.`,
    });
  }

  const totalListed = listings.reduce((sum, l) => sum + l.totalPortions, 0);
  const validOrders = orders.filter((o) => o.status !== 'rejected' && o.status !== 'cancelled');
  const totalSold = validOrders.reduce(
    (s, o) => s + (o.lines || []).reduce((ls, l) => ls + (l.qty || 0), 0),
    0
  );
  const sellThrough = totalListed > 0 ? Math.round((totalSold / totalListed) * 100) : 0;

  if (sellThrough < 60 && orders.length > 0) {
    if (nightsCount < 5) {
      alerts.push({
        id: 'gr-sellthrough-sample',
        rule: 'Sell-through < 60% (min 5 nights · Illustrative)',
        status: 'insufficient_data',
        severity: 'neutral',
        action: 'No automatic action',
        detail: `Not enough data (${nightsCount} of 5 nights; current ${sellThrough}%).`,
      });
    } else {
      alerts.push({
        id: 'gr-sellthrough',
        rule: 'Sell-through < 60% over 5 nights (Illustrative)',
        status: 'warning',
        severity: 'info',
        action: 'Reduce suggested Night Box quantity',
        detail: `Current sell-through is ${sellThrough}%.`,
      });
    }
  }

  return alerts;
}
