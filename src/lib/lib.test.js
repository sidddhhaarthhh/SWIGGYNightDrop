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
  canOrderListing,
} from './validators.js';
import { calculateOrderContribution } from './contribution.js';
import { calculateWasteAvoidedKg } from './wasteAvoided.js';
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
    const liveClock = { phase: 'live' };
    const closedClock = { phase: 'closed' };
    const config = { maxPerCustomer: 2 };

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
    const clock = { phase: 'live', nowMs: Date.now() };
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
