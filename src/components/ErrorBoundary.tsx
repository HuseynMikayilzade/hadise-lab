"use client";

import { Component, type ReactNode } from "react";

/**
 * Bir eksperimentin xətası bütün səhifəni dağıtmasın: yalnız həmin sahə əvəz olunur,
 * təqdimatçı idarəsi işləməyə davam edir. `resetKey` dəyişəndə (başqa eksperiment) özü sıfırlanır.
 */
export class ErrorBoundary extends Component<{ resetKey: string; children: ReactNode }, { error: Error | null; key: string }> {
  state = { error: null as Error | null, key: this.props.resetKey };

  static getDerivedStateFromProps(props: { resetKey: string }, state: { error: Error | null; key: string }) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null;
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("[experiment] render failed", error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="lobby error-panel" role="alert">
        <h2>Bu ekranı göstərmək alınmadı</h2>
        <p>Məlumat yenilənir - bir neçə saniyə gözləyin və ya yenidən cəhd edin.</p>
        <button type="button" className="ctl ctl-primary" onClick={() => this.setState({ error: null })}>
          Yenidən cəhd et
        </button>
      </div>
    );
  }
}
