import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(): State {
    return {
      hasError: true,
      message: "Une erreur technique est survenue. Recharge la page pour continuer.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application Error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#F6F5F2] text-[#0E0E10] flex items-center justify-center p-6">
          <div className="card-solid max-w-md w-full p-8 text-center">
            <h2 className="text-xl font-semibold mb-3">Une erreur est survenue</h2>
            <p className="text-sm text-[#6B6B72] mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-touch rounded-full bg-[#3B5BFF] text-white text-sm font-semibold px-6 py-3 cursor-pointer"
            >
              Recharger la page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
