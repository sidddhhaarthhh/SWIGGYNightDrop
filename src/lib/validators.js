import { isReferencePriceLocked14Days, validateNightDropPrice } from './pricing.js';

export function validatePhone(phone) {
  return /^[6-9]\d{9}$/.test(String(phone || '').trim());
}

export function validateOtp(otp) {
  return String(otp || '').trim() === '123456';
}

export function isChecklistComplete(checklist) {
  if (!checklist) return false;
  return Boolean(
    checklist.storedCorrectly &&
      checklist.withinUseBy &&
      checklist.notPreviouslyServed &&
      checklist.withinPermittedPeriod
  );
}

export function getTonightCutoffMs(nowMs) {
  const d = new Date(nowMs);
  // Night Drop runs across midnight: if it is daytime (>= 06:00), tonight's 1:00 AM cutoff is tomorrow morning.
  if (d.getHours() >= 6) {
    d.setDate(d.getDate() + 1);
  }
  d.setHours(1, 0, 0, 0);
  return d.getTime();
}

function formatYmd(ms) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function resolveRelativeInventory(items = [], nowMs) {
  // Resolve seeded inventory dates relative to the simulated today so the demo never decays.
  const baseDay = new Date(nowMs);
  if (baseDay.getHours() < 4) {
    baseDay.setDate(baseDay.getDate() - 1);
  }
  baseDay.setHours(12, 0, 0, 0);
  const baseMs = baseDay.getTime();
  const DAY_MS = 24 * 60 * 60 * 1000;

  return items.map((item) => {
    const recOffset = typeof item.receivedOffsetDays === 'number' ? item.receivedOffsetDays : 0;
    const useOffset = typeof item.useByOffsetDays === 'number' ? item.useByOffsetDays : 2;
    if (item.receivedOffsetDays === undefined && item.useByOffsetDays === undefined) {
      return item;
    }
    return {
      ...item,
      receivedDate: formatYmd(baseMs + recOffset * DAY_MS),
      useByDate: formatYmd(baseMs + useOffset * DAY_MS),
    };
  });
}

// Pure eligibility evaluator: derives status from owner checklist + NightClock.
// Compares the end of the use-by day (23:59:59, or item.useByTime if set) against tonight's 1:00 AM listing cutoff.
// The owner's 4-point declaration is always required; the app validates and blocks on failures.
export function computeEligibility(item, checklist, nowMs) {
  const reasons = [];
  const cl = checklist || item?.checklist || {};

  if (item?.useByDate) {
    const timePart = item.useByTime || '23:59:59';
    const useByMs = new Date(`${item.useByDate}T${timePart}`).getTime();
    if (!Number.isNaN(useByMs)) {
      const cutoffMs = getTonightCutoffMs(nowMs);
      if (useByMs < nowMs) {
        reasons.push('Use-by date already passed');
      } else if (useByMs < cutoffMs) {
        reasons.push("Use-by too close (expires before tonight's 1:00 AM cutoff)");
      }
    }
  }

  if (item?.storageMismatch || !cl.storedCorrectly) {
    reasons.push(
      item?.storageMismatch
        ? `Storage mismatch (${item.storageType || 'unsafe storage'})`
        : 'Not confirmed as stored correctly'
    );
  }
  if (!cl.withinUseBy && !reasons.some((r) => r.includes('Use-by'))) {
    reasons.push('Not confirmed within use-by date');
  }
  if (!cl.notPreviouslyServed) {
    reasons.push('Previously served or returned — cannot be used');
  }
  if (!cl.withinPermittedPeriod) {
    reasons.push('Held beyond permitted period');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export function isWithinNightDropWindow(clockState) {
  return clockState?.phase === 'LIVE' || clockState?.isLive === true;
}

export function canOrderListing({ listing, qty = 1, clockState, config, restaurant }) {
  if (!listing) {
    return { ok: false, code: 'NOT_FOUND', reason: 'Listing not found.' };
  }
  if (clockState?.phase === 'PRE_DROP' || clockState?.phase === 'WAITING_ROOM') {
    return { ok: false, code: 'PRE_DROP', reason: 'Opens at 10 PM.' };
  }
  if (!isWithinNightDropWindow(clockState)) {
    return { ok: false, code: 'CLOSED', reason: 'Night Drop is currently closed.' };
  }
  if (listing.wave === 'late_drop' && !clockState?.isLateDrop) {
    return { ok: false, code: 'NOT_OPEN_YET', reason: 'Opens in Late Drop at 12:30 AM.' };
  }
  if (restaurant?.isPaused || listing.status === 'paused') {
    return { ok: false, code: 'PAUSED', reason: 'This listing is currently paused.' };
  }
  if (listing.status === 'withdrawn') {
    return { ok: false, code: 'WITHDRAWN', reason: 'This listing was withdrawn.' };
  }
  if (listing.status === 'sold_out' || listing.remainingPortions <= 0) {
    return { ok: false, code: 'SOLD_OUT', reason: 'Sold out for tonight.' };
  }
  const maxPerCustomer = config?.maxPerCustomer ?? 2;
  if (qty > maxPerCustomer) {
    return {
      ok: false,
      code: 'CAP_EXCEEDED',
      reason: `Maximum ${maxPerCustomer} portions per meal allowed.`,
    };
  }
  if (qty > listing.remainingPortions) {
    return {
      ok: false,
      code: 'INSUFFICIENT_STOCK',
      reason: `Only ${listing.remainingPortions} left.`,
    };
  }
  return { ok: true, code: 'OK', reason: null };
}

export function validatePublishNightBox({
  draft,
  restaurant,
  dish,
  selectedIngredients = [],
  nowMs,
  config,
}) {
  const reasons = [];
  const warnings = [];

  if (!draft.name?.trim()) reasons.push('Dish name is required.');
  if (!selectedIngredients.length) {
    reasons.push('Select at least one eligible ingredient from inventory.');
  }
  const failedIngredients = selectedIngredients
    .map((item) => ({
      item,
      evalResult: computeEligibility(item, item.checklist, nowMs),
    }))
    .filter((entry) => !entry.evalResult.eligible);

  if (failedIngredients.length > 0) {
    for (const { item, evalResult } of failedIngredients) {
      reasons.push(`${item.name}: ${evalResult.reasons.join('; ')}`);
    }
  }

  const portions = Number(draft.totalPortions);
  if (!portions || portions < 1) {
    reasons.push('Portions must be at least 1.');
  }

  if (dish && !isReferencePriceLocked14Days(dish.menuPriceLastChangedAt, nowMs)) {
    reasons.push('Reference menu price must be unchanged for at least 14 days.');
  }

  const priceCheck = validateNightDropPrice({
    nightDropPrice: draft.nightDropPrice,
    referencePrice: draft.referencePrice,
    minContributionFloor: config?.minContributionFloor ?? 15,
  });
  if (!priceCheck.valid) {
    reasons.push(priceCheck.reason);
  }

  if (!draft.safetyConfirmed || !restaurant?.fssaiNumber) {
    reasons.push('Complete the simulated FSSAI & safe-holding declaration.');
  }

  const declaredKg = (Number(draft.surplusKgPerPortion) || 0.35) * (portions || 0);
  if (restaurant && declaredKg > restaurant.avgSurplusKg * 3) {
    warnings.push(
      `Declared surplus (${declaredKg.toFixed(1)} kg) exceeds 3x your 7-day average (${restaurant.avgSurplusKg} kg). Flagged for Ops review.`
    );
  }

  return {
    valid: reasons.length === 0,
    reasons,
    warnings,
  };
}
