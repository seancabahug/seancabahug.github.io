import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";

const DeskScene = lazy(() => import("./DeskScene"));

type NetworkInformation = { saveData?: boolean };
type ExtendedNavigator = Navigator & {
  connection?: NetworkInformation;
  deviceMemory?: number;
};

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ??
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!context) return false;
    const loseContext = context.getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function canRenderScene(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (!window.matchMedia("(min-width: 1200px)").matches) return false;
  if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.matchMedia("(forced-colors: active)").matches) return false;

  const nav = navigator as ExtendedNavigator;
  if (nav.connection?.saveData) return false;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 4) return false;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency < 4) return false;

  return supportsWebGL();
}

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

function scheduleIdle(callback: () => void): () => void {
  const idleWindow = window as Window & {
    requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof idleWindow.requestIdleCallback === "function") {
    const id = idleWindow.requestIdleCallback(callback, { timeout: 1800 });
    return () => idleWindow.cancelIdleCallback?.(id);
  }

  const id = window.setTimeout(callback, 350);
  return () => window.clearTimeout(id);
}

export default function DeskTour() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "ready" | "failed">("idle");

  useEffect(() => {
    if (!canRenderScene()) return;

    let cancelled = false;
    const cancelIdle = scheduleIdle(() => {
      if (!cancelled) setState("ready");
    });

    return () => {
      cancelled = true;
      cancelIdle();
    };
  }, []);

  useEffect(() => {
    const stage = hostRef.current?.closest<HTMLElement>(".desk-stage");
    if (!stage) return;

    if (state === "ready") stage.classList.add("is-live");
    else stage.classList.remove("is-live");

    return () => {
      stage.classList.remove("is-live");
    };
  }, [state]);

  const handleReady = useCallback(() => {
    hostRef.current?.closest<HTMLElement>(".desk-stage")?.classList.add("is-live");
  }, []);

  const handleError = useCallback(() => {
    hostRef.current?.closest<HTMLElement>(".desk-stage")?.classList.remove("is-live");
    setState("failed");
  }, []);

  if (state !== "ready") return null;

  return (
    <div ref={hostRef} className="hero-scene__canvas" aria-hidden="true">
      <SceneBoundary onError={handleError}>
        <Suspense fallback={null}>
          <DeskScene onReady={handleReady} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}
