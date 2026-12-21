import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { consumeGuardBannerSuppression, getSession, wasLoggedOutOnPurpose } from './session.js';

export function RouteGuard({ allowedRoles, children }) {
  const location = useLocation();
  const [session, setLocalSession] = useState(() => getSession());

  useEffect(() => {
    const sync = () => setLocalSession(getSession());
    window.addEventListener('nightdrop_session_change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('nightdrop_session_change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (!session) {
    if (wasLoggedOutOnPurpose()) return <Navigate to="/" replace />;
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: 'Please sign in to continue.', from: location.pathname }}
      />
    );
  }

  if (!allowedRoles.includes(session.role)) {
    const fallback =
      session.role === 'customer'
        ? '/app'
        : session.role === 'partner'
          ? '/partner'
          : '/ops';
    const suppressed = consumeGuardBannerSuppression();
    return (
      <Navigate
        to={fallback}
        replace
        state={
          suppressed
            ? undefined
            : {
                guardMessage: `Access restricted: signed in as ${session.role}. Redirected to your workspace.`,
              }
        }
      />
    );
  }

  return children;
}
