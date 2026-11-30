import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Portal ErrorBoundary caught error:', error, info);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyDetail = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed?.error) {
        friendlyDetail = `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
      }
    } catch {
      // Keep raw message if not JSON
    }

    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#F59E0B]/60 bg-white p-6 shadow-md text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-[#064E3B]">
            FIA 22/23 Portal • Connection Notice
          </h1>
          <p className="text-xs leading-relaxed text-[#4B5563]">
            Something interrupted syncing with the server. Please reload the portal and try again.
          </p>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E0D5] px-3 py-2 text-[11px] font-mono text-[#6B7280] break-words">
            {friendlyDetail}
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] py-2.5 text-sm font-bold text-white hover:bg-[#047857] transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Reload Portal</span>
          </button>
        </div>
      </div>
    );
  }
}
