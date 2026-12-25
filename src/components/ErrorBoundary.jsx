import { Component } from "react";

/** Keeps a crash in one module from blanking the whole app mid-lesson. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Module crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="m-auto flex max-w-xl flex-col items-center gap-4 text-center">
        <h1 className="font-heading text-3xl font-bold">Modulen stoppet</h1>
        <p className="text-lg text-ink-muted">
          Noe gikk galt i denne modulen. Lagrede data er ikke slettet.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => this.setState({ error: null })}
          >
            Prøv igjen
          </button>
          <button type="button" className="btn btn-lg" onClick={this.props.onHome}>
            Til dashbordet
          </button>
        </div>
      </div>
    );
  }
}
