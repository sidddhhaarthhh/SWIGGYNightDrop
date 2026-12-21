// Session persistence in sessionStorage so each new tab/visit starts at the role chooser.
const SESSION_KEY = 'nightdrop_session_v1';
let memorySession = null;

export function getSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : memorySession;
  } catch {
    return memorySession;
  }
}

export function setSession(session) {
  memorySession = session;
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
