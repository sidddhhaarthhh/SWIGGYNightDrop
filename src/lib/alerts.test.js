import { describe, it, expect } from 'vitest';
import { computeSavedAlerts, nightKey } from './alerts.js';

const restaurants = [
  { id: 'r1', name: 'Spice Route Kitchen', isPaused: false },
  { id: 'r2', name: 'Wok & Roll Express', isPaused: false },
];
const listings = [
  { id: 'l1', restaurantId: 'r1', name: 'Paneer Bowl', status: 'active', remainingPortions: 3, nightDropPrice: 149, wave: '10pm' },
  { id: 'l2', restaurantId: 'r2', name: 'Veg Wok', status: 'active', remainingPortions: 2, nightDropPrice: 129, wave: '10pm' },
  { id: 'l3', restaurantId: 'r2', name: 'Spring Rolls', status: 'sold_out', remainingPortions: 0, nightDropPrice: 99, wave: '10pm' },
  { id: 'l4', restaurantId: 'r2', name: 'Late Box', status: 'active', remainingPortions: 4, nightDropPrice: 119, wave: 'late_drop' },
];
const at = (h, m) => new Date(2026, 11, 21, h, m).getTime();

describe('saved meals & alerts', () => {
  it('counts times before 4 AM as the previous night', () => {
    expect(nightKey(new Date(2026, 11, 22, 0, 30).getTime())).toBe('2026-12-21');
    expect(nightKey(at(22, 0))).toBe('2026-12-21');
  });

  it('returns nothing when nothing is saved', () => {
    const clock = { nowMs: at(22, 10), isLive: true, isLateDrop: false, isClosed: false };
    expect(computeSavedAlerts({ saved: { listings: [], restaurants: [] }, listings, restaurants, clock })).toEqual([]);
  });

  it('marks saved listings upcoming before 10 PM', () => {
    const clock = { nowMs: at(18, 0), isLive: false, isLateDrop: false, isClosed: false };
    const alerts = computeSavedAlerts({ saved: { listings: ['l1'], restaurants: [] }, listings, restaurants, clock });
    expect(alerts).toHaveLength(1);
    expect(alerts[0].type).toBe('upcoming');
    expect(alerts[0].reason).toBe('saved');
  });

  it('turns followed restaurants into live, sold out and late-drop alerts while live', () => {
    const clock = { nowMs: at(22, 10), isLive: true, isLateDrop: false, isClosed: false };
    const alerts = computeSavedAlerts({ saved: { listings: [], restaurants: ['r2'] }, listings, restaurants, clock });
    expect(alerts.map((a) => `${a.type}:${a.listingId}`)).toEqual([
      'live:l2',
      'upcoming:l4',
      'sold_out:l3',
    ]);
    expect(alerts[0].reason).toBe('following');
  });

  it('skips paused kitchens from live alerts', () => {
    const clock = { nowMs: at(22, 10), isLive: true, isLateDrop: false, isClosed: false };
    const paused = restaurants.map((r) => (r.id === 'r1' ? { ...r, isPaused: true } : r));
    const alerts = computeSavedAlerts({ saved: { listings: ['l1'], restaurants: [] }, listings, restaurants: paused, clock });
    expect(alerts).toEqual([]);
  });
});
