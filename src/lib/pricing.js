// Pure pricing and reference-price lock rules

export function calculateSavings(referencePrice, nightDropPrice) {
  const ref = Number(referencePrice) || 0;
  const nd = Number(nightDropPrice) || 0;
  const amount = Math.max(0, ref - nd);
  const pct = ref > 0 ? Math.round((amount / ref) * 100) : 0;
  return { amount, pct };
}

export function daysSince(dateStr, nowMs) {
  if (!dateStr) return 0;
  const then = new Date(dateStr).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.floor((nowMs - then) / (1000 * 60 * 60 * 24));
}

export function isReferencePriceLocked14Days(menuPriceLastChangedAt, nowMs) {
  return daysSince(menuPriceLastChangedAt, nowMs) >= 14;
}

export function validateNightDropPrice({
  nightDropPrice,
  referencePrice,
  commissionPct = 20,
  ingredientCost = 70,
  extraPrepCost = 10,
  packagingCost = 8,
  minContributionFloor = 15,
}) {
  const nd = Number(nightDropPrice);
  const ref = Number(referencePrice);
  if (!nd || nd <= 0) {
    return { valid: false, reason: 'Night Drop price must be greater than ₹0.' };
  }
  if (nd >= ref) {
    return {
      valid: false,
      reason: `Night Drop price (₹${nd}) must be below reference menu price (₹${ref}).`,
    };
  }
  const commission = (nd * commissionPct) / 100;
  const restaurantContribution = nd - commission - ingredientCost - extraPrepCost - packagingCost;
  if (restaurantContribution < minContributionFloor) {
    return {
      valid: false,
      belowFloor: true,
      restaurantContribution: Math.round(restaurantContribution),
      reason: `Projected restaurant contribution (₹${Math.round(restaurantContribution)}) is below the ₹${minContributionFloor} floor.`,
    };
  }
  return {
    valid: true,
    belowFloor: false,
    restaurantContribution: Math.round(restaurantContribution),
    reason: null,
  };
}
