import { Component, type ReactNode } from 'react';

interface LoadBoundaryProps {
  children: ReactNode;
  /** Shown instead of the children when they failed to load. */
  fallback?: ReactNode;
  /** Called once each time loading fails. */
  onError?: () => void;
  /** Clears the failure when this changes, for example to another page. */
  resetKey?: unknown;
  /** Clears the failure each time this turns true, for example when a panel opens again. */
  retryWhen?: boolean;
}

interface LoadBoundaryState {
  failed: boolean;
  resetKey: unknown;
  retryWhen: boolean;
}

/**
 * Keeps the rest of the page working when a part loaded on demand cannot be
 * downloaded, for example on a dropped connection.
 */
export class LoadBoundary extends Component<LoadBoundaryProps, LoadBoundaryState> {
  state: LoadBoundaryState = {
    failed: false,
    resetKey: this.props.resetKey,
    retryWhen: this.props.retryWhen ?? false,
  };

  static getDerivedStateFromError(): Partial<LoadBoundaryState> {
    return { failed: true };
  }

  static getDerivedStateFromProps(
    props: LoadBoundaryProps,
    state: LoadBoundaryState,
  ): Partial<LoadBoundaryState> | null {
    const retryWhen = props.retryWhen ?? false;
    const retry =
      props.resetKey !== state.resetKey || (retryWhen && !state.retryWhen);
    if (retry) return { failed: false, resetKey: props.resetKey, retryWhen };
    if (retryWhen !== state.retryWhen) return { retryWhen };
    return null;
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
