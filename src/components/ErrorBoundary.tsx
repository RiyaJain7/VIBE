import React from 'react';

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
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F4F5] px-6">
          <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-black/10 text-center">
            <h1 className="text-xl font-semibold text-[#101010] mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#52525B] mb-6 break-words">
              {this.state.message.slice(0, 200)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-medium hover:bg-[#202124] transition-colors cursor-pointer"
            >
              Reload VIBE
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
