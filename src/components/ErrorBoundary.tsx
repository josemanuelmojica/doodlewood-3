import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = error?.message || 'Something unexpected happened on the craft desk.';
    try {
      const parsed = JSON.parse(friendly) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        friendly = `Cloud sync issue (${parsed.operationType ?? 'sync'} on ${parsed.path ?? 'studio'}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error) {
    console.error('Doodlewood ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="dw-desk-shell flex min-h-screen items-center justify-center p-6">
          <div className="dw-dotted-sheet max-w-lg p-6 text-center space-y-4">
            <h1 className="m-0 text-2xl font-bold text-[#2b2a33]">Paper Crumple on the Desk</h1>
            <p className="m-0 text-sm text-[#5d5560] break-words">{this.state.message}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="dw-btn dw-btn-leaf"
              >
                Return to Studio
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="dw-btn"
              >
                Reload Page
              </button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
