import { describe, it, expect } from 'vitest';
import {
  calculateSavings,
  isReferencePriceLocked14Days,
  validateNightDropPrice,
} from './pricing.js';
import {
  validatePhone,
  validateOtp,
  isChecklistComplete,
  computeEligibility,
  resolveRelativeInventory,
  canOrderListing,
} from './validators.js';
import { calculateOrderContribution } from './contribution.js';
import { calculateTotalWasteAvoidedKg, calculateWasteAvoidedKg } from './wasteAvoided.js';
import { selectActiveListings, selectParticipatingRestaurants } from './selectors.js';
import { evaluateGuardrails } from './guardrails.js';
import { getClockState } from '../clock/NightClock.js';
import { removePurchasedFromCart, expireCartHold } from './cart.js';
import { safeGetItem, safeSetItem, safeRemoveItem } from './safeStorage.js';
import { metricsRepo } from '../services/metricsRepo.js';
import { orderRepo } from '../services/orderRepo.js';

describe('pricing rules', () => {
  it('calculates savings amount and percentage', () => {
    expect(calculateSavings(249, 149)).toEqual({ amount: 100, pct: 40 });
  });

  it('enforces 14-day reference price lock', () => {
    const now = new Date('2026-12-20T22:00:00Z').getTime();
    expect(isReferencePriceLocked14Days('2026-12-01', now)).toBe(true);
    expect(isReferencePriceLocked14Days('2026-12-15', now)).toBe(false);
  });

  it('enforces Night Drop price below reference and above contribution floor', () => {
    const valid = validateNightDropPrice({ nightDropPrice: 149, referencePrice: 249 });
    expect(valid.valid).toBe(true);

    const tooHigh = validateNightDropPrice({ nightDropPrice: 249, referencePrice: 249 });
    expect(tooHigh.valid).toBe(false);

    const belowFloor = validateNightDropPrice({
      nightDropPrice: 100,
      referencePrice: 249,
      minContributionFloor: 15,
    });
    expect(belowFloor.valid).toBe(false);
    expect(belowFloor.belowFloor).toBe(true);
  });
});

describe('validators and last-portion race', () => {
  it('validates phone and demo OTP', () => {
    expect(validatePhone('9999900001')).toBe(true);
    expect(validatePhone('12345')).toBe(false);
    expect(validateOtp('123456')).toBe(true);
    expect(validateOtp('000000')).toBe(false);
  });

  it('requires all 4 safety checklist boxes', () => {
    expect(
      isChecklistComplete({
        storedCorrectly: true,
        withinUseBy: true,
        notPreviouslyServed: true,
        withinPermittedPeriod: true,
      })
    ).toBe(true);

    expect(
      isChecklistComplete({
        storedCorrectly: true,
        withinUseBy: false,
        notPreviouslyServed: true,
        withinPermittedPeriod: true,
      })
    ).toBe(false);
  });

  it('blocks orders when closed, paused, over cap, or when last portion is gone', () => {
    const baseListing = {
      id: 'l-1',
      status: 'active',
      wave: '10pm',
      remainingPortions: 1,
    };
    const liveClock = { phase: 'LIVE', isLive: true, isLateDrop: false };
    const closedClock = { phase: 'ENDED', isLive: false };
    const preDropClock = { phase: 'PRE_DROP', isLive: false };
    const config = { maxPerCustomer: 2 };

    expect(
      canOrderListing({ listing: baseListing, qty: 1, clockState: preDropClock, config }).reason
    ).toBe('Opens at 10 PM.');

    expect(
      canOrderListing({ listing: baseListing, qty: 1, clockState: closedClock, config }).code
    ).toBe('CLOSED');

    expect(
      canOrderListing({
        listing: { ...baseListing, status: 'paused' },
        qty: 1,
        clockState: liveClock,
        config,
      }).code
    ).toBe('PAUSED');

    // First user can buy the last portion
    expect(
      canOrderListing({ listing: baseListing, qty: 1, clockState: liveClock, config }).ok
    ).toBe(true);

    // Second user sees SOLD_OUT once remainingPortions becomes 0
    expect(
      canOrderListing({
        listing: { ...baseListing, remainingPortions: 0, status: 'sold_out' },
        qty: 1,
        clockState: liveClock,
        config,
      }).code
    ).toBe('SOLD_OUT');
  });
});

describe('contribution and waste avoided', () => {
  it('computes default restaurant and platform contribution', () => {
    const res = calculateOrderContribution({
      defaultNightDropPrice: 149,
      defaultReferencePrice: 249,
      commissionPct: 20,
      ingredientCost: 70,
      extraPrepCost: 10,
      packagingCost: 8,
      deliveryFee: 25,
      riderPayout: 45,
      paymentSupportCost: 5,
      discountFunding: 'restaurant',
      cannibalisationPct: 0,
    });
    expect(res.commission).toBe(29.8);
    expect(res.restaurantContribution).toBe(31.2);
    expect(res.platformNetBeforeCannibalisation).toBe(4.8);
  });

  it('computes waste avoided kg with factor p', () => {
    expect(calculateWasteAvoidedKg(10, 0.4, 0.5)).toBe(2);
    expect(calculateWasteAvoidedKg(10, 0.4, 0.8)).toBe(3.2);
  });

  it('prevents two users from buying the last portion via orderRepo', async () => {
    let state = {
      listings: [
        {
          id: 'list-last',
          restaurantId: 'rest-1',
          name: 'Last Box',
          status: 'active',
          wave: '10pm',
          remainingPortions: 1,
        },
      ],
      restaurants: [{ id: 'rest-1', isPaused: false }],
      orders: [],
      config: { maxPerCustomer: 2 },
    };
    const dispatch = (action) => {
      if (action.type === 'UPDATE_STATE') {
        state = { ...state, ...action.payload };
      }
    };
    const clock = { phase: 'LIVE', isLive: true, nowMs: Date.now() };
    const payload = {
      customerId: 'cust-1',
      restaurantId: 'rest-1',
      lines: [{ listingId: 'list-last', name: 'Last Box', qty: 1, price: 149 }],
      mode: 'delivery',
    };

    const first = await orderRepo.placeOrder(state, dispatch, payload, clock);
    expect(first.status).toBe('placed');
    expect(state.listings[0].remainingPortions).toBe(0);
    expect(state.listings[0].status).toBe('sold_out');

    await expect(
      orderRepo.placeOrder(state, dispatch, { ...payload, customerId: 'cust-2' }, clock)
    ).rejects.toThrow(/Sold out/);
  });
});

describe('computeEligibility', () => {
  const nowMs = new Date('2026-12-20T22:00:00').getTime();
  const validChecklist = {
    storedCorrectly: true,
    withinUseBy: true,
    notPreviouslyServed: true,
    withinPermittedPeriod: true,
  };

  it('marks item eligible when all checks and use-by pass', () => {
    const res = computeEligibility(
      { useByDate: '2026-12-22' },
      validChecklist,
      nowMs
    );
    expect(res.eligible).toBe(true);
    expect(res.reasons).toEqual([]);
  });

  it('blocks when use-by date has already passed', () => {
    const res = computeEligibility(
      { useByDate: '2026-12-19' },
      validChecklist,
      nowMs
    );
    expect(res.eligible).toBe(false);
    expect(res.reasons[0]).toMatch(/already passed/i);
  });

  it('blocks with Use-by too close when use-by is before tonight 1 AM cutoff', () => {
    const res = computeEligibility(
      { useByDate: '2026-12-20', useByTime: '23:45' },
      validChecklist,
      nowMs
    );
    expect(res.eligible).toBe(false);
    expect(res.reasons[0]).toMatch(/Use-by too close/i);
  });

  it('blocks when a checklist box is unticked', () => {
    const res = computeEligibility(
      { useByDate: '2026-12-22' },
      { ...validChecklist, withinPermittedPeriod: false },
      nowMs
    );
    expect(res.eligible).toBe(false);
    expect(res.reasons[0]).toMatch(/permitted period/i);
  });

  it('blocks when notPreviouslyServed is false', () => {
    const res = computeEligibility(
      { useByDate: '2026-12-22' },
      { ...validChecklist, notPreviouslyServed: false },
      nowMs
    );
    expect(res.eligible).toBe(false);
    expect(res.reasons[0]).toMatch(/Previously served/i);
  });

  it('keeps 3 eligible and 1 ineligible item even if device date advances by 10 days', () => {
    const seed = [
      { id: '1', receivedOffsetDays: 0, useByOffsetDays: 3, checklist: validChecklist },
      { id: '2', receivedOffsetDays: 0, useByOffsetDays: 2, checklist: validChecklist },
      { id: '3', receivedOffsetDays: 0, useByOffsetDays: 4, checklist: validChecklist },
      { id: '4', receivedOffsetDays: -1, useByOffsetDays: 0, useByTime: '23:45', checklist: validChecklist },
    ];
    const tenDaysLater = nowMs + 10 * 24 * 60 * 60 * 1000;
    const resolved = resolveRelativeInventory(seed, tenDaysLater);
    const results = resolved.map((item) => computeEligibility(item, item.checklist, tenDaysLater));
    expect(results.filter((r) => r.eligible)).toHaveLength(3);
    expect(results[3].eligible).toBe(false);
    expect(results[3].reasons[0]).toMatch(/Use-by too close/i);
  });
});

describe('selectActiveListings', () => {
  it('excludes paused, sold out, withdrawn, and killed-restaurant listings', () => {
    const restaurants = [
      { id: 'r1', isPaused: false },
      { id: 'r2', isPaused: true },
    ];
    const listings = [
      { id: 'l1', restaurantId: 'r1', status: 'active', remainingPortions: 3 },
      { id: 'l2', restaurantId: 'r1', status: 'paused', remainingPortions: 3 },
      { id: 'l3', restaurantId: 'r1', status: 'active', remainingPortions: 0 },
      { id: 'l4', restaurantId: 'r1', status: 'withdrawn', remainingPortions: 2 },
      { id: 'l5', restaurantId: 'r2', status: 'active', remainingPortions: 5 },
    ];
    expect(selectActiveListings(listings, restaurants).map((l) => l.id)).toEqual(['l1']);
    expect(selectParticipatingRestaurants(listings, restaurants).map((r) => r.id)).toEqual(['r1']);
  });

  it('uses the same platformContribution across Economics and Weekly Decision Card', () => {
    const terms = {
      defaultNightDropPrice: 149,
      defaultReferencePrice: 249,
      commissionPct: 20,
      ingredientCost: 70,
      extraPrepCost: 10,
      packagingCost: 8,
      deliveryFee: 25,
      riderPayout: 45,
      paymentSupportCost: 5,
      discountFunding: 'restaurant',
      cannibalisationPct: 25,
    };
    const contrib = calculateOrderContribution(terms);
    const alerts = evaluateGuardrails({ restaurants: [], listings: [], orders: [], terms });
    expect(contrib.platformContribution).toBeLessThan(4.8);
    expect(alerts.some((a) => a.id === 'gr-platform-margin')).toBe(contrib.platformContribution < 0);
  });

  it('requires minimum 10 orders before triggering critical cancellation alert', () => {
    const restaurants = [{ id: 'r1', name: 'Test Kitchen', lateEveningOrderShare: 5, safetyComplaints24h: 0 }];
    // 1 rejected out of 1 -> Not enough data (no critical alert)
    const smallOrders = [{ id: 'o1', restaurantId: 'r1', status: 'rejected' }];
    const smallAlerts = evaluateGuardrails({ restaurants, listings: [], orders: smallOrders, terms: {} });
    const sampleAlert = smallAlerts.find((a) => a.id === 'gr-cancel-sample-r1');
    expect(sampleAlert).toBeDefined();
    expect(sampleAlert.status).toBe('insufficient_data');
    expect(smallAlerts.find((a) => a.id === 'gr-cancel-high-r1')).toBeUndefined();

    // 10 orders with 2 rejected (20%) -> critical alert
    const tenOrders = [
      { id: 'o1', restaurantId: 'r1', status: 'rejected' },
      { id: 'o2', restaurantId: 'r1', status: 'rejected' },
      ...Array.from({ length: 8 }, (_, i) => ({
        id: `ok-${i}`,
        restaurantId: 'r1',
        status: 'delivered',
      })),
    ];
    const alerts = evaluateGuardrails({ restaurants, listings: [], orders: tenOrders, terms: {} });
    const cancelAlert = alerts.find((a) => a.id === 'gr-cancel-high-r1');
    expect(cancelAlert).toBeDefined();
    expect(cancelAlert.severity).toBe('critical');
    expect(cancelAlert.detail).toContain('2/10 orders rejected');
  });

  it('restores stock, flips sold_out back to active, and excludes rejected orders from metrics', async () => {
    let state = {
      restaurants: [{ id: 'r1', isPaused: false, strikes: 0 }],
      listings: [
        {
          id: 'l1',
          restaurantId: 'r1',
          name: 'Bowl',
          status: 'active',
          wave: '10pm',
          totalPortions: 1,
          remainingPortions: 1,
          surplusKgPerPortion: 0.4,
        },
      ],
      orders: [],
      issueLogs: [],
      commercialTerms: { cannibalisationPct: 15 },
      config: { maxPerCustomer: 2 },
    };
    const dispatch = (action) => {
      if (action.type === 'UPDATE_STATE') {
        state = { ...state, ...action.payload };
      }
    };
    const clock = { phase: 'LIVE', isLive: true, nowMs: Date.now(), timeLabel: '22:10' };

    const order = await orderRepo.placeOrder(
      state,
      dispatch,
      {
        customerId: 'c1',
        restaurantId: 'r1',
        lines: [{ listingId: 'l1', name: 'Bowl', qty: 1, price: 149 }],
        fees: { itemTotal: 149 },
        mode: 'delivery',
      },
      clock
    );
    expect(state.listings[0].remainingPortions).toBe(0);
    expect(state.listings[0].status).toBe('sold_out');

    await orderRepo.updateStatus(state, dispatch, order.id, 'rejected', clock);
    expect(state.listings[0].remainingPortions).toBe(1);
    expect(state.listings[0].status).toBe('active');
    expect(state.restaurants[0].strikes).toBe(1);

    const summary = await metricsRepo.getOpsSummary(state, 0.5);
    expect(summary.portionsSold).toBe(0);
    expect(summary.gmv).toBe(0);
    expect(summary.rejectedCount).toBe(1);
  });

  it('returns 0 participatingRestaurants in metricsRepo when all kitchens are paused', async () => {
    const state = {
      restaurants: [{ id: 'r1', isPaused: true }],
      listings: [
        { id: 'l1', restaurantId: 'r1', status: 'active', totalPortions: 5, remainingPortions: 3 },
      ],
      orders: [],
      issueLogs: [],
      commercialTerms: {},
    };
    const summary = await metricsRepo.getOpsSummary(state, 0.5);
    expect(summary.participatingRestaurants).toBe(0);
    expect(summary.activeListings).toBe(0);
  });
});

describe('NightClock nightly schedule', () => {
  const atTime = (dateStr, extendedHours = false) =>
    getClockState(null, new Date(dateStr).getTime(), { extendedHours });

  it('returns PRE_DROP at 14:17 and 21:54', () => {
    expect(atTime('2026-12-21T14:17:00').phase).toBe('PRE_DROP');
    expect(atTime('2026-12-21T21:54:00').phase).toBe('PRE_DROP');
  });

  it('returns WAITING_ROOM from 21:55 to 21:59', () => {
    expect(atTime('2026-12-21T21:55:00').phase).toBe('WAITING_ROOM');
    expect(atTime('2026-12-21T21:59:00').phase).toBe('WAITING_ROOM');
  });

  it('returns LIVE from 22:00 to 00:29 and LIVE with isLateDrop from 00:30 to 00:59', () => {
    const c2200 = atTime('2026-12-21T22:00:00');
    expect(c2200.phase).toBe('LIVE');
    expect(c2200.isLateDrop).toBe(false);

    const c0029 = atTime('2026-12-22T00:29:00');
    expect(c0029.phase).toBe('LIVE');
    expect(c0029.isLateDrop).toBe(false);

    const c0030 = atTime('2026-12-22T00:30:00');
    expect(c0030.phase).toBe('LIVE');
    expect(c0030.isLateDrop).toBe(true);

    const c0059 = atTime('2026-12-22T00:59:00');
    expect(c0059.phase).toBe('LIVE');
    expect(c0059.isLateDrop).toBe(true);
  });

  it('returns ENDED from 01:00 to 03:59 (unless extendedHours), and PRE_DROP at 04:00', () => {
    expect(atTime('2026-12-22T01:00:00').phase).toBe('ENDED');
    expect(atTime('2026-12-22T03:59:00').phase).toBe('ENDED');
    expect(atTime('2026-12-22T02:00:00', true).phase).toBe('LIVE');
    expect(atTime('2026-12-22T04:00:00').phase).toBe('PRE_DROP');
  });
});

describe('orderRepo unique IDs', () => {
  it('generates two distinct order IDs when placing two orders quickly', async () => {
    let state = {
      restaurants: [{ id: 'r1', isPaused: false }],
      listings: [
        {
          id: 'l1',
          restaurantId: 'r1',
          name: 'Bowl',
          status: 'active',
          wave: '10pm',
          totalPortions: 5,
          remainingPortions: 5,
        },
      ],
      orders: [],
      config: { maxPerCustomer: 2 },
    };
    const dispatch = (action) => {
      if (action.type === 'UPDATE_STATE') {
        state = { ...state, ...action.payload };
      }
    };
    const clock = { phase: 'LIVE', isLive: true, nowMs: 1766335200000, timeLabel: '22:10' };
    const payload = {
      customerId: 'c1',
      restaurantId: 'r1',
      lines: [{ listingId: 'l1', name: 'Bowl', qty: 1, price: 149 }],
      fees: { itemTotal: 149 },
      mode: 'delivery',
    };

    const o1 = await orderRepo.placeOrder(state, dispatch, payload, clock);
    const o2 = await orderRepo.placeOrder(state, dispatch, payload, clock);
    expect(o1.id).not.toBe(o2.id);
    expect(state.orders).toHaveLength(2);
    expect(new Set(state.orders.map((o) => o.id)).size).toBe(2);
  });
});

describe('cart clearing and hold expiry', () => {
  it('clears purchased lines from cart on placeOrder and leaves cart intact on failure', async () => {
    let state = {
      restaurants: [{ id: 'r1', isPaused: false }],
      listings: [
        {
          id: 'l1',
          restaurantId: 'r1',
          name: 'Bowl',
          status: 'active',
          wave: '10pm',
          totalPortions: 5,
          remainingPortions: 5,
        },
      ],
      orders: [],
      cart: { items: [{ listingId: 'l1', qty: 1 }], heldUntilMs: 9999999999999, expiredMessage: null },
      config: { maxPerCustomer: 2 },
    };
    const dispatch = (action) => {
      if (action.type === 'UPDATE_STATE') {
        state = { ...state, ...action.payload };
      }
    };
    const clock = { phase: 'LIVE', isLive: true, nowMs: 1766335200000, timeLabel: '22:10' };
    await orderRepo.placeOrder(
      state,
      dispatch,
      {
        customerId: 'c1',
        restaurantId: 'r1',
        lines: [{ listingId: 'l1', name: 'Bowl', qty: 1, price: 149 }],
        fees: { itemTotal: 149 },
        mode: 'delivery',
      },
      clock
    );
    expect(state.cart.items).toEqual([]);
    expect(state.cart.heldUntilMs).toBeNull();
  });

  it('expires cart hold once NightClock passes heldUntilMs', () => {
    const cart = { items: [{ listingId: 'l1', qty: 1 }], heldUntilMs: 1000, expiredMessage: null };
    expect(expireCartHold(cart, 900)).toBe(cart);
    const expired = expireCartHold(cart, 1000);
    expect(expired.items).toEqual([]);
    expect(expired.expiredMessage).toMatch(/expired/i);
  });

  it('removePurchasedFromCart removes only purchased lines', () => {
    const cart = {
      items: [
        { listingId: 'l1', qty: 1 },
        { listingId: 'l2', qty: 2 },
      ],
      heldUntilMs: 5000,
    };
    const next = removePurchasedFromCart(cart, [{ listingId: 'l1', qty: 1 }]);
    expect(next.items).toEqual([{ listingId: 'l2', qty: 2 }]);
    expect(next.heldUntilMs).toBe(5000);
  });
});

describe('metrics consistency', () => {
  it('derives portionsSold and GMV identically from valid orders', async () => {
    const state = {
      restaurants: [{ id: 'r1', isPaused: false }],
      listings: [
        { id: 'l1', restaurantId: 'r1', status: 'active', totalPortions: 10, remainingPortions: 7, surplusKgPerPortion: 0.4 },
      ],
      orders: [
        {
          id: 'o1',
          customerId: 'c1',
          restaurantId: 'r1',
          status: 'delivered',
          createdAt: '2026-12-20T22:15:00Z',
          lines: [{ listingId: 'l1', name: 'Bowl', qty: 2, price: 149 }],
        },
        {
          id: 'o2',
          customerId: 'c2',
          restaurantId: 'r1',
          status: 'placed',
          createdAt: '2026-12-20T22:30:00Z',
          lines: [{ listingId: 'l1', name: 'Bowl', qty: 1, price: 149 }],
        },
        {
          id: 'o3',
          customerId: 'c3',
          restaurantId: 'r1',
          status: 'rejected',
          createdAt: '2026-12-20T22:45:00Z',
          lines: [{ listingId: 'l1', name: 'Bowl', qty: 2, price: 149 }],
        },
      ],
      issueLogs: [],
      commercialTerms: {},
    };
    const summary = await metricsRepo.getOpsSummary(state, 0.5);
    expect(summary.portionsSold).toBe(3);
    expect(summary.gmv).toBe(447);
    expect(summary.sellThroughPct).toBe(30);
    expect(summary.rejectedCount).toBe(1);
  });
});

describe('safeStorage fallback', () => {
  it('falls back to in-memory storage when browser storage throws', () => {
    const blocked = {
      getItem() {
        throw new Error('Blocked');
      },
      setItem() {
        throw new Error('Blocked');
      },
      removeItem() {
        throw new Error('Blocked');
      },
    };
    safeSetItem('session', 'test-key', 'abc', blocked);
    expect(safeGetItem('session', 'test-key', blocked)).toBe('abc');
    safeRemoveItem('session', 'test-key', blocked);
    expect(safeGetItem('session', 'test-key', blocked)).toBeNull();
  });
});
