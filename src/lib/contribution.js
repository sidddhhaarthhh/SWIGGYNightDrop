// Unit economics and contribution margin calculations (illustrative/simulated)

export function calculateOrderContribution(terms) {
  const price = Number(terms.defaultNightDropPrice ?? 149);
  const refPrice = Number(terms.defaultReferencePrice ?? 249);
  const commissionPct = Number(terms.commissionPct ?? 20);
  const ingredientCost = Number(terms.ingredientCost ?? 70);
  const extraPrepCost = Number(terms.extraPrepCost ?? 10);
  const packagingCost = Number(terms.packagingCost ?? 8);
  const deliveryFee = Number(terms.deliveryFee ?? 25);
  const riderPayout = Number(terms.riderPayout ?? 45);
  const paymentSupportCost = Number(terms.paymentSupportCost ?? 5);
  const discountFunding = terms.discountFunding || 'restaurant';
  const cannibalisationPct = Number(terms.cannibalisationPct ?? 15);

  const discountAmount = Math.max(0, refPrice - price);
  let swiggyDiscountShare = 0;
  if (discountFunding === 'swiggy') {
    swiggyDiscountShare = discountAmount;
  } else if (discountFunding === 'split') {
    swiggyDiscountShare = discountAmount / 2;
  }

  const commission = (price * commissionPct) / 100;
  const restaurantContribution =
    price - commission - ingredientCost - extraPrepCost - packagingCost;

  const platformNetBeforeCannibalisation =
    commission + deliveryFee - riderPayout - paymentSupportCost - swiggyDiscountShare;

  // Full-price order platform margin for cannibalisation comparison
  const fullPriceCommission = (refPrice * commissionPct) / 100;
  const fullPricePlatformMargin =
    fullPriceCommission + deliveryFee - riderPayout - paymentSupportCost;

  const cannibalisationDrag =
    (cannibalisationPct / 100) * Math.max(0, fullPricePlatformMargin - platformNetBeforeCannibalisation);

  const platformContribution = platformNetBeforeCannibalisation - cannibalisationDrag;

  return {
    commission: Math.round(commission * 10) / 10,
    swiggyDiscountShare: Math.round(swiggyDiscountShare * 10) / 10,
    restaurantContribution: Math.round(restaurantContribution * 10) / 10,
    platformNetBeforeCannibalisation: Math.round(platformNetBeforeCannibalisation * 10) / 10,
    platformContribution: Math.round(platformContribution * 10) / 10,
    cannibalisationDrag: Math.round(cannibalisationDrag * 10) / 10,
  };
}
