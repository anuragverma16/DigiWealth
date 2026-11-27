import { Component } from 'react';

/**
 * Catches render errors so one broken page shows a recovery screen
 * instead of a blank app. Clears itself when `resetKey` changes (e.g. on navigation).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  handleRetry() {
    this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-emerald-100">
        <h1 className="text-2xl font-bold">Something went wrong on this page</h1>
        <p className="text-emerald-100/70 max-w-md">
          Try again, or reload the page. Your other pages still work.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 font-semibold"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2 rounded-lg border border-emerald-500/50 text-emerald-100"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
