import React, { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react';
import restaurantsSeed from '../data/restaurants.json';
import usersSeed from '../data/users.json';
import inventorySeed from '../data/inventory.json';
import dishesSeed from '../data/dishes.json';
import listingsSeed from '../data/listings.json';
import ordersSeed from '../data/orders.json';
import issueLogsSeed from '../data/issueLogs.json';
import commercialTermsSeed from '../data/commercialTerms.json';
import configSeed from '../data/config.json';
import {
  clearClockOverride,
  createClockOverrideForTime,
  getClockState,
  loadClockOverride,
} from '../clock/NightClock.js';
import { resolveRelativeInventory } from '../lib/validators.js';
import { safeGetItem, safeRemoveItem, safeSetItem } from '../lib/safeStorage.js';

const STORAGE_KEY = 'nightdrop_state_v1';
const CHANNEL_NAME = 'nightdrop_sync_v1';

export function buildInitialState(nowMs = getClockState(loadClockOverride()).nowMs) {
  return {
    restaurants: restaurantsSeed,
    users: usersSeed,
    inventory: resolveRelativeInventory(inventorySeed, nowMs),
    dishes: dishesSeed,
    listings: listingsSeed,
    orders: ordersSeed,
    issueLogs: issueLogsSeed,
    commercialTerms: commercialTermsSeed,
    config: configSeed,
    cart: {
      items: [], // [{ listingId, qty }]
      heldUntilMs: null,
      expiredMessage: null,
    },
    reminders: [], // listingIds or 'next_drop'
    saved: {
      listings: [], // listing ids the customer saved
      restaurants: [], // restaurant ids the customer follows
    },
    seenAlertIds: [], // alert ids already shown as a toast / read in the alert list
    demoSettings: {
      trafficEnabled: false,
      forcePaymentFailure: false,
      autoProgressOrders: false,
    },
    updatedAt: Date.now(),
  };
}

function migrateInventory(savedInventory = [], nowMs) {
  const seedMap = new Map(resolveRelativeInventory(inventorySeed, nowMs).map((s) => [s.id, s]));
  return savedInventory.map((item) => {
    const seed = seedMap.get(item.id);
    if (!seed) return item;
    return {
      ...seed,
      ...item,
      receivedDate: seed.receivedDate,
      useByDate: seed.useByDate,
      useByTime: seed.useByTime,
      checklist: { ...seed.checklist, ...(item.checklist || {}) },
    };
  });
}

function migrateImages(savedList = [], seedList = []) {
  const seedMap = new Map(seedList.map((s) => [s.id, s]));
  return savedList.map((item) => {
    const seed = seedMap.get(item.id);
    if (!seed) return item;
    return { ...item, image: seed.image };
  });
}

function loadPersistedState() {
  const nowMs = getClockState(loadClockOverride()).nowMs;
  try {
    const raw = safeGetItem('local', STORAGE_KEY);
    if (!raw) return buildInitialState(nowMs);
    const parsed = JSON.parse(raw);
    const base = buildInitialState(nowMs);
    return {
      ...base,
      ...parsed,
      inventory: Array.isArray(parsed.inventory)
        ? migrateInventory(parsed.inventory, nowMs)
        : base.inventory,
      dishes: Array.isArray(parsed.dishes)
        ? migrateImages(parsed.dishes, dishesSeed)
        : base.dishes,
      listings: Array.isArray(parsed.listings)
        ? migrateImages(parsed.listings, listingsSeed)
        : base.listings,
    };
  } catch {
    return buildInitialState();
  }
}

function appReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload };
    case 'RESET_DEMO': {
      clearClockOverride();
      safeRemoveItem('local', STORAGE_KEY);
      const fresh = buildInitialState();
      return fresh;
    }
    case 'UPDATE_STATE':
      return {
        ...state,
        ...action.payload,
        updatedAt: Date.now(),
      };
    case 'SET_DEMO_SETTINGS':
      return {
        ...state,
        demoSettings: { ...state.demoSettings, ...action.payload },
        updatedAt: Date.now(),
      };
    case 'SET_CART':
      return {
        ...state,
        cart: action.payload,
        updatedAt: Date.now(),
      };
    case 'TOGGLE_REMINDER': {
      const key = action.payload;
      const exists = state.reminders.includes(key);
      return {
        ...state,
        reminders: exists
          ? state.reminders.filter((r) => r !== key)
          : [...state.reminders, key],
        updatedAt: Date.now(),
      };
    }
    case 'TOGGLE_SAVED': {
      // payload: { kind: 'listings' | 'restaurants', id }
      const { kind, id } = action.payload;
      const saved = state.saved || { listings: [], restaurants: [] };
      const list = saved[kind] || [];
      const nextList = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return {
        ...state,
        saved: { ...saved, [kind]: nextList },
        updatedAt: Date.now(),
      };
    }
    case 'MARK_ALERTS_SEEN': {
      const seen = new Set(state.seenAlertIds || []);
      action.payload.forEach((id) => seen.add(id));
      return {
        ...state,
        seenAlertIds: [...seen],
        updatedAt: Date.now(),
      };
    }
    default:
      return state;
  }
}

const AppStoreContext = createContext(null);

export function AppStoreProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, null, loadPersistedState);
  const [clockOverride, setClockOverride] = useState(() => loadClockOverride());
  const [tick, setTick] = useState(0);
  const tabIdRef = useRef(`tab_${Math.random().toString(36).slice(2)}_${Date.now()}`);

  // Tick every second for NightClock & cart hold countdowns
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Persist to localStorage (with safe in-memory fallback) and broadcast to other tabs
  useEffect(() => {
    try {
      safeSetItem('local', STORAGE_KEY, JSON.stringify(state));
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(CHANNEL_NAME);
        ch.postMessage({ type: 'SYNC', payload: state, senderId: tabIdRef.current });
        ch.close();
      }
    } catch {
      // Ignore storage quota / BroadcastChannel errors in prototype
    }
  }, [state]);

  // Listen for cross-tab updates via BroadcastChannel & storage event
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          dispatch({ type: 'HYDRATE', payload: JSON.parse(e.newValue) });
        } catch {
          // ignore
        }
      }
      if (e.key === 'nightdrop_clock_override') {
        setClockOverride(loadClockOverride());
      }
    };
    window.addEventListener('storage', handleStorage);

    let ch = null;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = (ev) => {
        if (ev.data?.senderId === tabIdRef.current) return;
        if (ev.data?.type === 'SYNC' && ev.data.payload) {
          dispatch({ type: 'HYDRATE', payload: ev.data.payload });
        }
        if (ev.data?.type === 'CLOCK_SYNC') {
          setClockOverride(loadClockOverride());
        }
      };
    }
    return () => {
      window.removeEventListener('storage', handleStorage);
      if (ch) ch.close();
    };
  }, []);

  const clock = getClockState(clockOverride, undefined, {
    extendedHours: state.config?.extendedHours,
  });

  const jumpToTime = (hour, minute, extra = {}) => {
    const next = createClockOverrideForTime(hour, minute, undefined, extra);
    setClockOverride(next);
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: 'CLOCK_SYNC', senderId: tabIdRef.current });
      ch.close();
    }
  };

  const resetClock = () => {
    clearClockOverride();
    setClockOverride(null);
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: 'CLOCK_SYNC', senderId: tabIdRef.current });
      ch.close();
    }
  };

  return (
    <AppStoreContext.Provider
      value={{
        state,
        dispatch,
        clock,
        tick,
        jumpToTime,
        resetClock,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider');
  return ctx;
}
