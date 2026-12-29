import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createMonitorTexture } from "./monitorTexture";

const TRANSITION_SECONDS = 0.75;

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision mediump float;

  uniform sampler2D uTexture1;
  uniform sampler2D uTexture2;
  uniform float uProgress;
  varying vec2 vUv;

  mat2 rotate(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vec2 uvDivided = fract(vUv * vec2(30., 1.));
    vec2 uvDisplaced1 = vUv + rotate(3.14) * uvDivided * vec2(uProgress * vUv.x / 4., 0.) * 0.5;
    vec2 uvDisplaced2 = vUv + rotate(3.14) * uvDivided * vec2((1. - uProgress) * vUv.x / 4., 0.) * 0.5;

    vec4 img1 = texture2D(uTexture1, uvDisplaced1);
    vec4 img2 = texture2D(uTexture2, uvDisplaced2);
    vec4 mixed = mix(img1, img2, uProgress);

    float gamma = 0.7;
    vec4 gammaCorrected = pow(mixed, vec4(1.0 / gamma));
    gl_FragColor = gammaCorrected;
  }
`;

type MonitorSource = { type: "image" | "video"; src: string };

interface VideoEntry {
  video: HTMLVideoElement;
  texture: THREE.VideoTexture;
}

interface ImageEntry {
  texture: THREE.Texture | null;
  loading: boolean;
}

interface MonitorState {
  current: THREE.Texture;
  previous: THREE.Texture;
  progress: number;
  animating: boolean;
  activeKey: string | null;
}

function sourceKey(source: MonitorSource | null): string | null {
  return source ? `${source.type}:${source.src}` : null;
}

function configureTexture(texture: THREE.Texture): THREE.Texture {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createVideoEntry(src: string): VideoEntry {
  const video = document.createElement("video");
  video.src = src;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";

  const texture = new THREE.VideoTexture(video);
  configureTexture(texture);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  return { video, texture };
}

export default function MonitorScreen() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const videosRef = useRef(new Map<string, VideoEntry>());
  const imagesRef = useRef(new Map<string, ImageEntry>());
  const loaderRef = useRef(new THREE.TextureLoader());
  const activeKeyRef = useRef<string | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const [active, setActive] = useState<MonitorSource | null>(null);

  const baseTexture = useMemo(() => createMonitorTexture(), []);
  const stateRef = useRef<MonitorState>({
    current: baseTexture,
    previous: baseTexture,
    progress: 1,
    animating: false,
    activeKey: null,
  });

  const uniforms = useMemo(
    () => ({
      uTexture1: { value: baseTexture as THREE.Texture },
      uTexture2: { value: baseTexture as THREE.Texture },
      uProgress: { value: 1 },
    }),
    [baseTexture]
  );

  const startTransition = (nextTexture: THREE.Texture) => {
    const state = stateRef.current;
    if (nextTexture === state.current) return;

    state.previous = state.current;
    state.current = nextTexture;
    state.progress = 0;
    state.animating = true;

    if (materialRef.current) {
      materialRef.current.uniforms.uTexture1.value = state.previous;
      materialRef.current.uniforms.uTexture2.value = state.current;
      materialRef.current.uniforms.uProgress.value = 0;
    }
    invalidate();
  };

  const ensureImageTexture = (src: string, key: string) => {
    const existing = imagesRef.current.get(src);
    if (existing?.texture) {
      if (activeKeyRef.current === key) startTransition(existing.texture);
      return;
    }
    if (existing?.loading) return;

    imagesRef.current.set(src, { texture: null, loading: true });
    loaderRef.current.load(
      src,
      (texture) => {
        configureTexture(texture);
        imagesRef.current.set(src, { texture, loading: false });
        if (activeKeyRef.current === key) startTransition(texture);
        invalidate();
      },
      undefined,
      () => {
        imagesRef.current.set(src, { texture: null, loading: false });
        if (activeKeyRef.current === key) startTransition(baseTexture);
        invalidate();
      }
    );
  };

  // Pick the project card nearest the viewport centre.
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-project-id]"));
      const centre = window.innerHeight * 0.5;
      let best: HTMLElement | null = null;
      let bestDistance = Infinity;

      for (const card of cards) {
        const type = card.dataset.monitorType;
        const src = card.dataset.monitorSrc;
        if (!src || (type !== "image" && type !== "video")) continue;

        const rect = card.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue;
        const distance = Math.abs((rect.top + rect.bottom) / 2 - centre);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = card;
        }
      }

      const type = best?.dataset.monitorType;
      const src = best?.dataset.monitorSrc;
      const next: MonitorSource | null =
        src && (type === "image" || type === "video") ? { type, src } : null;

      setActive((previous) => {
        if ((previous?.type ?? null) === (next?.type ?? null) && (previous?.src ?? null) === (next?.src ?? null)) {
          return previous;
        }
        return next;
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Swap the desired monitor source and start a wipe transition.
  useEffect(() => {
    const key = sourceKey(active);
    if (key === activeKeyRef.current) return;
    activeKeyRef.current = key;
    stateRef.current.activeKey = key;

    if (!active) {
      startTransition(baseTexture);
      return;
    }

    if (active.type === "video") {
      let entry = videosRef.current.get(active.src);
      if (!entry) {
        entry = createVideoEntry(active.src);
        videosRef.current.set(active.src, entry);
      }
      void entry.video.play().catch(() => {
        // Muted inline video normally autoplays; keep the last frame if blocked.
      });
      startTransition(entry.texture);
      return;
    }

    ensureImageTexture(active.src, key!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, baseTexture, invalidate]);

  // Animate the wipe and keep rendering while a video texture is playing.
  useFrame((_, delta) => {
    const state = stateRef.current;

    if (state.animating) {
      state.progress = Math.min(1, state.progress + Math.min(delta, 0.1) / TRANSITION_SECONDS);
      const eased = state.progress * state.progress * (3 - 2 * state.progress);

      if (materialRef.current) {
        materialRef.current.uniforms.uProgress.value = eased;
      }

      if (state.progress >= 1) {
        state.animating = false;
        state.previous = state.current;

        for (const entry of videosRef.current.values()) {
          if (entry.texture !== state.current && !entry.video.paused) {
            entry.video.pause();
          }
        }
      } else {
        invalidate();
      }
    }

    if (state.current instanceof THREE.VideoTexture && !document.hidden) {
      let playing = false;
      for (const entry of videosRef.current.values()) {
        if (entry.texture === state.current) {
          playing = !entry.video.paused;
          break;
        }
      }
      if (playing) invalidate();
    }
  });

  useEffect(() => {
    const videos = videosRef.current;
    const images = imagesRef.current;
    return () => {
      for (const entry of videos.values()) {
        entry.video.pause();
        entry.video.removeAttribute("src");
        entry.video.load();
        entry.texture.dispose();
      }
      videos.clear();
      for (const entry of images.values()) {
        entry.texture?.dispose();
      }
      images.clear();
      baseTexture.dispose();
    };
  }, [baseTexture]);

  return (
    <mesh position={[0.829, 1.231, -0.005]} rotation={[0, -Math.PI / 2, 0]} scale={[1.88, 1.05, 1]}>
      <planeGeometry />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
