// Waste avoided formula: kg avoided = portions sold * declared surplus kg per portion * p
// Only owner-declared surplus counts.

export function calculateWasteAvoidedKg(portionsSold, surplusKgPerPortion, p = 0.5) {
  const sold = Math.max(0, Number(portionsSold) || 0);
  const kg = Math.max(0, Number(surplusKgPerPortion) || 0);
  const factor = Math.max(0, Math.min(1, Number(p) || 0));
  return Math.round(sold * kg * factor * 100) / 100;
}

export function calculateTotalWasteAvoidedKg(orders, listings, p = 0.5) {
  const listingMap = new Map((listings || []).map((l) => [l.id, l]));
  let total = 0;
  for (const order of orders || []) {
    if (order.status === 'rejected' || order.status === 'cancelled') continue;
    for (const line of order.lines || []) {
      const listing = listingMap.get(line.listingId);
      const surplusKg = listing?.surplusKgPerPortion ?? 0.35;
      total += calculateWasteAvoidedKg(line.qty, surplusKg, p);
    }
  }
  return Math.round(total * 100) / 100;
}
