const DESKTOP_QUERY = "(min-width: 1024px)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FORCED_COLORS_QUERY = "(forced-colors: active)";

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
  if (!window.matchMedia(DESKTOP_QUERY).matches) return false;
  if (!window.matchMedia(FINE_POINTER_QUERY).matches) return false;
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return false;
  if (window.matchMedia(FORCED_COLORS_QUERY).matches) return false;

  const nav = navigator as ExtendedNavigator;
  if (nav.connection?.saveData) return false;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 4) return false;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency < 4) return false;

  return supportsWebGL();
}

export function initHeroScene(): void {
  const container = document.querySelector<HTMLElement>("[data-hero-scene]");
  if (!container) return;

  let unmount: (() => void) | null = null;
  let loading = false;

  const teardown = () => {
    unmount?.();
    unmount = null;
    container.classList.remove("is-live");
  };

  const start = async () => {
    if (loading || unmount) return;
    if (!canRenderScene()) return;
    loading = true;
    try {
      const { mountDeskScene } = await import("../components/island/mount");
      if (!canRenderScene()) return;
      unmount = mountDeskScene(container);
    } catch (error) {
      console.warn("Desk scene could not be loaded; keeping the static poster.", error);
      container.classList.remove("is-live");
    } finally {
      loading = false;
    }
  };

  const desktopQuery = window.matchMedia(DESKTOP_QUERY);
  const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  const forcedColorsQuery = window.matchMedia(FORCED_COLORS_QUERY);

  const onCapabilityChange = () => {
    if (!desktopQuery.matches || motionQuery.matches || forcedColorsQuery.matches) {
      teardown();
      return;
    }
    if (!unmount) void start();
  };

  desktopQuery.addEventListener?.("change", onCapabilityChange);
  motionQuery.addEventListener?.("change", onCapabilityChange);
  forcedColorsQuery.addEventListener?.("change", onCapabilityChange);

  const schedule = () => {
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
    };
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleWindow.requestIdleCallback(() => void start(), { timeout: 1800 });
    } else {
      window.setTimeout(() => void start(), 350);
    }
  };

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}
