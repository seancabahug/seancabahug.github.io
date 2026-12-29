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

    float gamma = 0.6;
    vec4 gammaCorrected = pow(mixed, vec4(1.0 / gamma));
    gl_FragColor = gammaCorrected;
  }
`;

interface VideoEntry {
  video: HTMLVideoElement;
  texture: THREE.VideoTexture;
}

interface MonitorState {
  current: THREE.Texture;
  previous: THREE.Texture;
  progress: number;
  animating: boolean;
  activeSrc: string | null;
}

function createVideoEntry(src: string): VideoEntry {
  const video = document.createElement("video");
  video.src = src;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";

  const texture = new THREE.VideoTexture(video);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  return { video, texture };
}

export default function MonitorScreen() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const videosRef = useRef(new Map<string, VideoEntry>());
  const invalidate = useThree((state) => state.invalidate);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);

  const baseTexture = useMemo(() => createMonitorTexture(), []);
  const stateRef = useRef<MonitorState>({
    current: baseTexture,
    previous: baseTexture,
    progress: 1,
    animating: false,
    activeSrc: null,
  });

  // Pick the project card nearest the viewport centre. Only projects with a
  // demo video supply a data-demo-src value; everything else shows the code screen.
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-project-id]"));
      const centre = window.innerHeight * 0.5;
      let best: HTMLElement | null = null;
      let bestDistance = Infinity;

      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue;
        const distance = Math.abs((rect.top + rect.bottom) / 2 - centre);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = card;
        }
      }

      const next = best?.dataset.demoSrc || null;
      setActiveSrc((previous) => (previous === next ? previous : next));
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

  const uniforms = useMemo(
    () => ({
      uTexture1: { value: baseTexture as THREE.Texture },
      uTexture2: { value: baseTexture as THREE.Texture },
      uProgress: { value: 1 },
    }),
    [baseTexture]
  );

  // Swap the desired monitor source and start a wipe transition.
  useEffect(() => {
    const state = stateRef.current;
    if (activeSrc === state.activeSrc) return;
    state.activeSrc = activeSrc;

    let nextTexture: THREE.Texture = baseTexture;

    if (activeSrc) {
      let entry = videosRef.current.get(activeSrc);
      if (!entry) {
        entry = createVideoEntry(activeSrc);
        videosRef.current.set(activeSrc, entry);
      }
      void entry.video.play().catch(() => {
        // Muted inline video normally autoplays; keep the last frame if blocked.
      });
      nextTexture = entry.texture;
    }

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
  }, [activeSrc, baseTexture, invalidate]);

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
    return () => {
      for (const entry of videos.values()) {
        entry.video.pause();
        entry.video.removeAttribute("src");
        entry.video.load();
        entry.texture.dispose();
      }
      videos.clear();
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
