import { Component } from 'react';

// Shows a message with a Reload button instead of a blank screen if a page crashes.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Page error:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
        <p className="text-gray-400 max-w-sm">Please reload the page. If you just opened PinkCut, a new version may have been released.</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary px-6 py-2.5 rounded-full font-bold"
        >
          Reload
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
