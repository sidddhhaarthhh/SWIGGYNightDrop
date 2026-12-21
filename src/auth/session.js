// Session persistence in sessionStorage so each new tab/visit starts at the role chooser.
import { safeGetItem, safeRemoveItem, safeSetItem } from '../lib/safeStorage.js';

const SESSION_KEY = 'nightdrop_session_v1';
let suppressNextGuardBanner = false;

export function consumeGuardBannerSuppression() {
  const val = suppressNextGuardBanner;
  suppressNextGuardBanner = false;
  return val;
}

export function getSession() {
  try {
    const raw = safeGetItem('session', SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(session, options = {}) {
  suppressNextGuardBanner = Boolean(options.silentSwitch);
  safeSetItem('session', SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event('nightdrop_session_change'));
}

export function clearSession() {
  safeRemoveItem('session', SESSION_KEY);
  window.dispatchEvent(new Event('nightdrop_session_change'));
}
