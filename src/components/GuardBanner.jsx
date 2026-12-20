import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export function GuardBanner({ message, className = '' }) {
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    if (!message) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const id = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(id);
  }, [message]);

  if (!message || !visible) return null;

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 ${className}`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss notice"
        className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg text-amber-800 hover:bg-amber-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
