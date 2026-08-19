import { Component } from "react";

/**
 * Catches render-time errors anywhere below it and shows a recovery screen
 * instead of unmounting the whole app into a blank page.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-green-50 px-6 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Something went wrong</h1>
        <p className="max-w-md text-gray-600">
          The page hit an unexpected error. Reloading usually fixes it.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-full hover:from-emerald-400 hover:to-green-400 transition-all"
        >
          Reload page
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
