// Session persistence in sessionStorage so each new tab/visit starts at the role chooser.
const SESSION_KEY = 'nightdrop_session_v1';
let memorySession = null;
let suppressNextGuardBanner = false;

export function consumeGuardBannerSuppression() {
  const val = suppressNextGuardBanner;
  suppressNextGuardBanner = false;
  return val;
}

export function getSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : memorySession;
  } catch {
    return memorySession;
  }
}

export function setSession(session, options = {}) {
  memorySession = session;
  suppressNextGuardBanner = Boolean(options.silentSwitch);
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Fallback to in-memory session when storage is blocked
  }
  window.dispatchEvent(new Event('nightdrop_session_change'));
}

export function clearSession() {
  memorySession = null;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
  window.dispatchEvent(new Event('nightdrop_session_change'));
}
