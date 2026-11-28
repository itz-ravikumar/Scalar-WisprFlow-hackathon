import React from 'react';

/**
 * Top-level React Error Boundary so unexpected render errors show
 * a recoverable fallback UI instead of a blank screen.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error'
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Bol-Khata UI ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    try {
      localStorage.removeItem('bol_khata_customers');
      localStorage.removeItem('bol_khata_today_tx');
    } catch (e) {
      console.warn('Could not clear localStorage during recovery:', e);
    }
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#111316] text-[#e2e2e6] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#1e2023] border border-[#a81d24]/60 p-6 shadow-2xl text-center">
            <h2 className="text-lg font-extrabold text-[#f9bc53] mb-2">
              Bol-Khata Recovery Mode
            </h2>
            <p className="text-xs text-[#a98987] mb-4">
              {this.state.errorMessage}
            </p>
            <button
              onClick={this.handleReset}
              className="px-4 py-2 rounded-lg bg-[#a81d24] hover:bg-[#850d18] text-white text-xs font-bold"
            >
              Reset &amp; Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
