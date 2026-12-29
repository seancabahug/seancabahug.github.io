import { Component, type ErrorInfo, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import DeskScene from "./DeskScene";

interface BoundaryProps {
  onError: () => void;
  children: ReactNode;
}

class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("Desk scene failed to render; keeping the static poster.", error, info);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function mountDeskScene(container: HTMLElement): () => void {
  const host = document.createElement("div");
  host.className = "hero-scene__canvas";
  host.setAttribute("aria-hidden", "true");
  container.appendChild(host);

  const root = createRoot(host);
  let disposed = false;

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    container.classList.remove("is-live");
    queueMicrotask(() => {
      root.unmount();
      host.remove();
    });
  };

  const handleReady = () => {
    if (disposed) return;
    container.classList.add("is-live");
  };

  root.render(
    <SceneBoundary onError={cleanup}>
      <DeskScene onReady={handleReady} />
    </SceneBoundary>
  );

  return cleanup;
}
