// NightClock: single source of time for cutoffs, countdowns, and live states.
// Demo mode overrides this clock so judges can test any phase at any time of day.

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

export function getClockState(override = null, realNowMs = Date.now()) {
  let virtualNowMs = realNowMs;
  if (override && typeof override.offsetMs === 'number') {
    virtualNowMs = realNowMs + override.offsetMs;
  }

  const d = new Date(virtualNowMs);
  const hour = d.getHours();
  const minute = d.getMinutes();
  const second = d.getSeconds();
  const totalMinutes = hour * 60 + minute;

  // Timeline:
  // 21:55 (1315) to 22:00 (1320): waiting_room
  // 22:00 (1320) to 23:59 (1439) and 00:00 (0) to 00:30 (30): live
  // 00:30 (30) to 01:00 (60): late_drop
  // 01:00 (60) to 21:55 (1315): closed (or pre_955 from 18:00 to 21:55)

  let phase = 'closed';
  let secondsToNext = 0;

  if (totalMinutes >= 21 * 60 + 55 && totalMinutes < 22 * 60) {
    phase = 'waiting_room';
    secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
  } else if (totalMinutes >= 22 * 60 || totalMinutes < 30) {
    phase = 'live';
    if (totalMinutes >= 22 * 60) {
      secondsToNext = (24 * 60 - totalMinutes + 60) * 60 - second;
    } else {
      secondsToNext = (60 - totalMinutes) * 60 - second;
    }
  } else if (totalMinutes >= 30 && totalMinutes < 60) {
    phase = 'late_drop';
    secondsToNext = (60 - totalMinutes) * 60 - second;
  } else if (totalMinutes >= 18 * 60 && totalMinutes < 21 * 60 + 55) {
    phase = 'pre_955';
    secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
  } else {
    phase = 'closed';
    secondsToNext = (22 * 60 - totalMinutes) * 60 - second;
    if (secondsToNext < 0) secondsToNext += 24 * 3600;
  }

  return {
    nowMs: virtualNowMs,
    timeLabel: `${pad(hour)}:${pad(minute)}`,
    phase,
    isLive: phase === 'live' || phase === 'late_drop',
    isLateDrop: phase === 'late_drop',
    isClosed: phase === 'closed',
    secondsToNext,
    countdownText: formatCountdown(secondsToNext),
  };
}

export function createClockOverrideForTime(targetHour, targetMinute, realNowMs = Date.now()) {
  const target = new Date(realNowMs);
  target.setHours(targetHour, targetMinute, 0, 0);
  // If jumping to 00:30 or 01:00 and it's currently evening, jump to next midnight+target
  if (targetHour < 6 && new Date(realNowMs).getHours() >= 18) {
    target.setDate(target.getDate() + 1);
  }
  const offsetMs = target.getTime() - realNowMs;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ offsetMs }));
  return { offsetMs };
}

export function loadClockOverride() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearClockOverride() {
  localStorage.removeItem(STORAGE_KEY);
  return null;
}
