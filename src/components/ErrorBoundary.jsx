import React from 'react';
import { AlertTriangle, RotateCcw, RefreshCw } from 'lucide-react';
import { safeRemoveItem } from '../lib/safeStorage.js';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetDemo = () => {
    safeRemoveItem('local', 'nightdrop_state_v1');
    safeRemoveItem('local', 'nightdrop_clock_override');
    safeRemoveItem('session', 'nightdrop_session_v1');
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#F4F4F6] p-6">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-3 font-display text-lg font-extrabold text-[#1B1B1F]">
              Something went wrong
            </h1>
            <p className="mt-1 text-xs text-zinc-600">
              Night Drop hit an unexpected error. You can reload the page or reset demo data.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#FC8019] px-4 py-2.5 text-xs font-bold text-night hover:bg-[#E66E0D]"
              >
                <RefreshCw className="h-4 w-4" />
                Reload
              </button>
              <button
                type="button"
                onClick={this.handleResetDemo}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-bold text-zinc-700"
              >
                <RotateCcw className="h-4 w-4" />
                Reset demo data
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
