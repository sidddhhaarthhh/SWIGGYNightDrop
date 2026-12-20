import { calculateOrderContribution } from './contribution.js';

// Illustrative guardrails for Swiggy Operations dashboard

export function evaluateGuardrails({ restaurants = [], listings = [], orders = [], terms = {} }) {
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
    if (r.cancellationRate > 10) {
      alerts.push({
        id: `gr-cancel-high-${r.id}`,
        restaurantId: r.id,
        restaurantName: r.name,
        rule: 'Cancellation rate > 10% (Illustrative)',
        status: 'triggered',
        severity: 'critical',
        action: 'Suspend restaurant from Night Drop',
        detail: `Cancellation rate is ${r.cancellationRate}%.`,
      });
    } else if (r.cancellationRate > 5) {
      alerts.push({
        id: `gr-cancel-warn-${r.id}`,
        restaurantId: r.id,
        restaurantName: r.name,
        rule: 'Cancellation rate > 5% (Illustrative)',
        status: 'warning',
        severity: 'warning',
        action: 'Warn restaurant partner',
        detail: `Cancellation rate is ${r.cancellationRate}%.`,
      });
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
    if (l.rating < 4.0 && l.ratingCount >= 20) {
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
  const totalSold = listings.reduce((sum, l) => sum + (l.totalPortions - l.remainingPortions), 0);
  const sellThrough = totalListed > 0 ? Math.round((totalSold / totalListed) * 100) : 0;

  if (sellThrough < 60 && orders.length > 0) {
    alerts.push({
      id: 'gr-sellthrough',
      rule: 'Sell-through < 60% (Illustrative)',
      status: 'warning',
      severity: 'info',
      action: 'Reduce suggested Night Box quantity',
      detail: `Current sell-through is ${sellThrough}%.`,
    });
  }

  return alerts;
}
