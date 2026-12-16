import { Component, type ReactNode } from 'react';
import { RotateCw } from 'lucide-react';

export class SafeSection extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[${this.props.name}]`, error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        data-testid={`section-error-${this.props.name}`}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4 text-sm text-ink-soft shadow-sm"
      >
        <span>Something went wrong here — your data is safe.</span>
        <button
          data-testid={`section-error-reload-${this.props.name}`}
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-sage-300 hover:text-sage-700"
        >
          <RotateCw size={13} /> Reload
        </button>
      </div>
    );
  }
}
