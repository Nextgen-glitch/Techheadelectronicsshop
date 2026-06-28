import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in ProductsPage:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="bg-white border border-dashed border-brand-error/20 rounded-[32px] p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center text-brand-error mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-brand-primary-text font-display">Something went wrong</h3>
          <p className="text-xs text-brand-secondary-text leading-relaxed">
            A critical error occurred while rendering the products. Our engineers have been notified.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-brand-luxury text-white text-xs font-bold rounded-full hover:bg-black/95 active:scale-95 transition-all inline-block"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
