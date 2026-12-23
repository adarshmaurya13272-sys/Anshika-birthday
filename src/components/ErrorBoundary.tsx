import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Scene boundary caught error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="glass-card mx-auto max-w-md rounded-3xl p-6 text-center text-ink-muted">
            This delicate interactive piece couldn&apos;t load on this device, but the rest of
            Anshika&apos;s birthday world is ready to enjoy below.
          </div>
        )
      );
    }
    return this.props.children;
  }
}
