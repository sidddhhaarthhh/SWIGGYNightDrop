// Pure cart helpers for clearing purchased lines and expiring stock holds

export function removePurchasedFromCart(cart, purchasedLines = []) {
  const purchasedIds = new Set(purchasedLines.map((l) => l.listingId));
  const remainingItems = (cart?.items || []).filter(
    (item) => !purchasedIds.has(item.listingId)
  );
  return {
    items: remainingItems,
    heldUntilMs: remainingItems.length > 0 ? cart?.heldUntilMs || null : null,
    expiredMessage: null,
  };
}

export function expireCartHold(cart, nowMs) {
  if (!cart?.items?.length || !cart?.heldUntilMs) return cart;
  if (nowMs < cart.heldUntilMs) return cart;
  return {
    items: [],
    heldUntilMs: null,
    expiredMessage:
      'Your 3-minute stock hold expired and portions were released back to Night Drop.',
  };
}
