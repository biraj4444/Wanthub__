import { Component } from "react";
import { AlertTriangle, RefreshCw, Bug } from "lucide-react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null, errorCount: 0 };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    console.error("Component stack:", errorInfo.componentStack);
    
    this.setState(prevState => ({
      error: error,
      errorInfo: errorInfo,
      errorCount: prevState.errorCount + 1
    }));

    // Log error details for debugging
    if (typeof window !== 'undefined' && window.console) {
      console.group('🚨 Error Boundary - Component Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      const errorMessage = this.state.error?.message || "Unknown error occurred";
      const isTypeError = errorMessage.includes("Cannot read properties");
      const isNullError = errorMessage.includes("null") || errorMessage.includes("undefined");

      return (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="mb-4">
              <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto">
                {isTypeError || isNullError ? (
                  <Bug className="w-8 h-8 text-error" />
                ) : (
                  <AlertTriangle className="w-8 h-8 text-error" />
                )}
              </div>
            </div>
            
            <h3 className="text-lg font-medium mb-2">
              {isTypeError || isNullError ? "Data Loading Error" : "Something went wrong"}
            </h3>
            
            <p className="text-sm text-base-content/60 mb-4">
              {isTypeError || isNullError 
                ? "There was an issue loading the chat data. This usually happens when the group information is still loading."
                : "An unexpected error occurred. Please try refreshing the page."
              }
            </p>

            {this.state.errorCount > 1 && (
              <div className="mb-4 p-2 bg-warning/10 rounded-lg">
                <p className="text-xs text-warning">
                  This error has occurred {this.state.errorCount} times. Try refreshing the page.
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-center">
              <button 
                onClick={this.handleRetry}
                className="btn btn-primary btn-sm"
                disabled={this.state.errorCount > 2}
              >
                <RefreshCw size={16} className="mr-2" />
                Try Again {this.state.errorCount > 2 && "(Max retries)"}
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="btn btn-outline btn-sm"
              >
                Refresh Page
              </button>
            </div>
            
            {/* Show error details in development */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-4 text-left">
                <summary className="cursor-pointer text-sm text-error flex items-center gap-2">
                  <Bug size={14} />
                  Error Details (Development)
                </summary>
                <div className="mt-2 text-xs bg-base-200 p-2 rounded overflow-auto max-h-48">
                  <div className="mb-2">
                    <strong>Error:</strong> {this.state.error.toString()}
                  </div>
                  <div className="mb-2">
                    <strong>Message:</strong> {errorMessage}
                  </div>
                  {this.state.errorInfo?.componentStack && (
                    <div>
                      <strong>Component Stack:</strong>
                      <pre className="whitespace-pre-wrap mt-1">{this.state.errorInfo.componentStack}</pre>
                    </div>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;