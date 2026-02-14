import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error }>;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultFallback;
      return <FallbackComponent error={this.state.error} />;
    }

    return this.props.children;
  }
}

const DefaultFallback: React.FC<{ error?: Error }> = ({ error }) => (
  <div className="p-8 text-center bg-slate-900/30 rounded-[3rem] border border-slate-800">
    <h3 className="text-xl font-black uppercase italic mb-4 text-rose-500">Something went wrong</h3>
    <p className="text-slate-500 max-w-sm mx-auto mb-6 font-medium">
      {error?.message || 'An unexpected error occurred.'}
    </p>
    <button 
      onClick={() => window.location.reload()} 
      className="bg-orange-500 hover:bg-orange-400 text-black px-6 py-3 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors"
    >
      Reload Page
    </button>
  </div>
);

export default ErrorBoundary;