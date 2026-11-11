import { Component, type ReactNode } from "react";
import { ArrowLeft, RotateCw } from "lucide-react";

// A failed lazy import must not unmount the navigation or affect saved data.
export default class PageBoundary extends Component<
  { children: ReactNode; onBack: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="page-load-error" role="alert">
        <span className="eyebrow">LET’S OPEN THAT AGAIN</span>
        <h1>This page couldn’t open.</h1>
        <p>
          Your saved data is still here. Reload to fetch a fresh copy of the
          page.
        </p>
        <div>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            <RotateCw size={15} /> Reload app
          </button>
          <button className="button secondary" onClick={this.props.onBack}>
            <ArrowLeft size={15} /> Back to Overview
          </button>
        </div>
      </section>
    );
  }
}
