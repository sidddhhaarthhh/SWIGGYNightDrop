// NightClock: single source of time for cutoffs, countdowns, and live states.
// Demo mode overrides this clock with an offset on top of real time so judges can test any phase.
import { safeGetItem, safeRemoveItem, safeSetItem } from '../lib/safeStorage.js';

const STORAGE_KEY = 'nightdrop_clock_override';

function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function formatCountdown(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${mins}:${pad(secs)}`;
}

export function getClockState(override = null, realNowMs = Date.now(), options = {}) {
  const extendedHours = Boolean(options.extendedHours);
  const timeZone = options.timeZone || undefined;

  let virtualNowMs = realNowMs;
  if (override && typeof override.offsetMs === 'number') {
    virtualNowMs = realNowMs + override.offsetMs;
  }

  const d = new Date(virtualNowMs);
  let hour = d.getHours();
  let minute = d.getMinutes();
  let second = d.getSeconds();

  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).formatToParts(d);
      hour = Number(parts.find((p) => p.type === 'hour')?.value ?? hour) % 24;
      minute = Number(parts.find((p) => p.type === 'minute')?.value ?? minute);
      second = Number(parts.find((p) => p.type === 'second')?.value ?? second);
    } catch {
      // Fallback to device local time if invalid timeZone
    }
  }

  const totalMinutes = hour * 60 + minute;
  const closedByDemo = Boolean(override?.closedByDemo);

  // Nightly schedule (defined by the date the 10 PM drop starts):
  // 04:00 to 21:54 -> PRE_DROP (countdown to today's 22:00)
  // 21:55 to 21:59 -> WAITING_ROOM (countdown to today's 22:00)
  // 22:00 to 00:29 -> LIVE (countdown to cutoff: 01:00 or 04:00 if extendedHours)
  // 00:30 to 00:59 -> LIVE with isLateDrop: true
  // 01:00 to 03:59 -> ENDED (or LIVE with isLateDrop if extendedHours is enabled)

  let phase = 'PRE_DROP';
  let isLateDrop = false;
  let secondsToNext = 0;

  if (closedByDemo) {
    phase = 'ENDED';
    secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
    if (secondsToNext <= 0) secondsToNext += 24 * 3600;
  } else if (totalMinutes >= 4 * 60 && totalMinutes < 21 * 60 + 55) {
    phase = 'PRE_DROP';
    secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
  } else if (totalMinutes >= 21 * 60 + 55 && totalMinutes < 22 * 60) {
    phase = 'WAITING_ROOM';
    secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
  } else if (totalMinutes >= 22 * 60 || totalMinutes < 30) {
    phase = 'LIVE';
    const cutoffHour = extendedHours ? 4 : 1;
    if (totalMinutes >= 22 * 60) {
      secondsToNext = (24 * 60 - totalMinutes + cutoffHour * 60) * 60 - second;
    } else {
      secondsToNext = (cutoffHour * 60 - totalMinutes) * 60 - second;
    }
  } else if (totalMinutes >= 30 && totalMinutes < 60) {
    phase = 'LIVE';
    isLateDrop = true;
    const cutoffHour = extendedHours ? 4 : 1;
    secondsToNext = (cutoffHour * 60 - totalMinutes) * 60 - second;
  } else if (totalMinutes >= 60 && totalMinutes < 4 * 60) {
    if (extendedHours) {
      phase = 'LIVE';
      isLateDrop = true;
      secondsToNext = (4 * 60 - totalMinutes) * 60 - second;
    } else {
      phase = 'ENDED';
      secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
    }
  }

  return {
    nowMs: virtualNowMs,
    timeLabel: `${pad(hour)}:${pad(minute)}`,
    phase,
    isLive: phase === 'LIVE',
    isLateDrop,
    isClosed: phase === 'ENDED',
    closedByDemo,
    hasOverride: Boolean(override && typeof override.offsetMs === 'number'),
    secondsToNext,
    countdownText: formatCountdown(secondsToNext),
  };
}

export function createClockOverrideForTime(
  targetHour,
  targetMinute,
  realNowMs = Date.now(),
  extra = {}
) {
  const target = new Date(realNowMs);
  target.setHours(targetHour, targetMinute, 0, 0);
  // If jumping to 00:30 or 01:00 and it's currently evening, jump to next midnight+target
  if (targetHour < 6 && new Date(realNowMs).getHours() >= 18) {
    target.setDate(target.getDate() + 1);
  }
  const offsetMs = target.getTime() - realNowMs;
  const payload = { offsetMs, closedByDemo: Boolean(extra.closedByDemo) };
  safeSetItem('local', STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

export function loadClockOverride() {
  try {
    const raw = safeGetItem('local', STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearClockOverride() {
  safeRemoveItem('local', STORAGE_KEY);
  return null;
}

export function formatNightClockTime(ms) {
  return new Date(ms).toISOString();
}
