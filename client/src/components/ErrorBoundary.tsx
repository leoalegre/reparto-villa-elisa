import { Component, type ReactNode } from "react";
import styles from "./ErrorBoundary.module.css";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className={`${styles.wrap} app-route-fill`}>
          <h2 className={styles.title}>Algo salio mal</h2>
          <p className={styles.message}>
            {this.state.error?.message || "Error inesperado en la aplicacion."}
          </p>
          <button type="button" onClick={this.handleRetry} className={styles.retry}>
            Reintentar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
