import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Vignette } from "@react-three/postprocessing";
import type { DepthOfFieldEffect } from "postprocessing";
import * as THREE from "three";
import MonitorScreen from "./MonitorScreen";

const MODEL_URL = "/scene-transformed.glb";
const DRACO_PATH = "/draco/";

const CAMERA_FOV = 40;
const MAX_DRIFT = THREE.MathUtils.degToRad(1.5);

interface CameraKeyframe {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
  focus: [number, number, number];
  bokeh: number;
}

// Camera stops for the full-page tour. The first stop is held at the top of
// the page; every following stop aligns with its matching section anchor.
const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  {
    id: "top",
    position: [-4.9, 2.5, 1.05],
    target: [0.35, 1.0, -0.45],
    focus: [-0.15, 0.82, -0.6],
    bokeh: 1.8,
  },
  {
    id: "experience",
    position: [-3.2, 1.42, -0.32],
    target: [-1.02, 0.72, -1.18],
    focus: [-1.03, 0.71, -1.2],
    bokeh: 2.8,
  },
  {
    id: "projects",
    position: [-2.65, 1.48, 0.48],
    target: [0.83, 1.23, -0.02],
    focus: [0.83, 1.23, -0.005],
    bokeh: 2.4,
  },
  {
    id: "awards",
    position: [-4.05, 2.05, 0.78],
    target: [0.25, 1.03, -0.45],
    focus: [0.2, 0.95, -0.2],
    bokeh: 1.8,
  },
  {
    id: "skills",
    position: [-3.5, 1.75, 0.15],
    target: [-0.15, 0.85, -0.55],
    focus: [-0.45, 0.55, -0.35],
    bokeh: 2.6,
  },
  {
    id: "education",
    position: [-4.5, 2.2, 1.0],
    target: [0.35, 1.0, -0.45],
    focus: [0.25, 0.98, -0.3],
    bokeh: 1.8,
  },
  {
    id: "contact",
    position: [-4.75, 2.35, 1.1],
    target: [0.35, 1.0, -0.45],
    focus: [0.25, 1.02, -0.25],
    bokeh: 1.6,
  },
];

const INTRO_POSITION = new THREE.Vector3(...CAMERA_KEYFRAMES[0]!.position);
const INTRO_TARGET = new THREE.Vector3(...CAMERA_KEYFRAMES[0]!.target);
const INTRO_FOCUS = new THREE.Vector3(...CAMERA_KEYFRAMES[0]!.focus);
const INTRO_BOKEH = CAMERA_KEYFRAMES[0]!.bokeh;

type DriftTarget = { x: number; y: number };
type Invalidate = () => void;

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

interface CameraDesire {
  position: THREE.Vector3;
  target: THREE.Vector3;
  focus: THREE.Vector3;
  bokeh: number;
}

function desireFromFrame(frame: CameraKeyframe): CameraDesire {
  return {
    position: new THREE.Vector3(...frame.position),
    target: new THREE.Vector3(...frame.target),
    focus: new THREE.Vector3(...frame.focus),
    bokeh: frame.bokeh,
  };
}

function computeDesiredCamera(): CameraDesire {
  const headerHeight = document.querySelector<HTMLElement>(".site-header")?.getBoundingClientRect().height ?? 72;
  const viewport = window.innerHeight;
  const scrollY = window.scrollY;

  const stops: Array<{ scroll: number; frame: CameraKeyframe }> = [];
  for (let index = 0; index < CAMERA_KEYFRAMES.length; index++) {
    const frame = CAMERA_KEYFRAMES[index]!;
    if (index === 0) {
      stops.push({ scroll: 0, frame });
      continue;
    }
    const section = document.getElementById(frame.id);
    if (!section) continue;
    const top = section.getBoundingClientRect().top + window.scrollY;
    stops.push({
      scroll: Math.max(0, top - headerHeight - viewport * 0.18),
      frame,
    });
  }

  if (stops.length === 0) {
    return {
      position: INTRO_POSITION.clone(),
      target: INTRO_TARGET.clone(),
      focus: INTRO_FOCUS.clone(),
      bokeh: INTRO_BOKEH,
    };
  }

  if (scrollY <= stops[0]!.scroll) return desireFromFrame(stops[0]!.frame);

  const last = stops[stops.length - 1]!;
  if (scrollY >= last.scroll) return desireFromFrame(last.frame);

  for (let index = 0; index < stops.length - 1; index++) {
    const from = stops[index]!;
    const to = stops[index + 1]!;
    if (scrollY < from.scroll || scrollY > to.scroll) continue;

    const span = to.scroll - from.scroll;
    const raw = span <= 0 ? 1 : (scrollY - from.scroll) / span;
    const t = smoothstep(THREE.MathUtils.clamp(raw, 0, 1));
    const a = desireFromFrame(from.frame);
    const b = desireFromFrame(to.frame);

    return {
      position: a.position.lerp(b.position, t),
      target: a.target.lerp(b.target, t),
      focus: a.focus.lerp(b.focus, t),
      bokeh: THREE.MathUtils.lerp(a.bokeh, b.bokeh, t),
    };
  }

  return desireFromFrame(last.frame);
}

function ScrollCameraRig({ dofRef }: { dofRef: RefObject<DepthOfFieldEffect | null> }) {
  const camera = useThree((state) => state.camera as THREE.PerspectiveCamera);
  const invalidate = useThree((state) => state.invalidate);
  const desiredPositionRef = useRef(INTRO_POSITION.clone());
  const desiredTargetRef = useRef(INTRO_TARGET.clone());
  const smoothTargetRef = useRef(INTRO_TARGET.clone());
  const desiredFocusRef = useRef(INTRO_FOCUS.clone());
  const smoothFocusRef = useRef(INTRO_FOCUS.clone());
  const desiredBokehRef = useRef(INTRO_BOKEH);

  useEffect(() => {
    const initial = computeDesiredCamera();
    camera.position.copy(initial.position);
    smoothTargetRef.current.copy(initial.target);
    camera.lookAt(smoothTargetRef.current);
    camera.updateMatrixWorld();

    if (dofRef.current) {
      smoothFocusRef.current.copy(initial.focus);
      dofRef.current.target = smoothFocusRef.current;
      dofRef.current.bokehScale = initial.bokeh;
    }

    const update = () => {
      const desired = computeDesiredCamera();
      desiredPositionRef.current.copy(desired.position);
      desiredTargetRef.current.copy(desired.target);
      desiredFocusRef.current.copy(desired.focus);
      desiredBokehRef.current = desired.bokeh;
      invalidate();
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);

    const observer = new ResizeObserver(update);
    observer.observe(document.body);

    update();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [camera, dofRef, invalidate]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    const smoothing = 1 - Math.exp(-step * 4.2);

    camera.position.lerp(desiredPositionRef.current, smoothing);
    smoothTargetRef.current.lerp(desiredTargetRef.current, smoothing);
    camera.lookAt(smoothTargetRef.current);

    const dof = dofRef.current;
    if (dof) {
      smoothFocusRef.current.lerp(desiredFocusRef.current, smoothing);
      dof.target = smoothFocusRef.current;
      dof.bokehScale = THREE.MathUtils.lerp(dof.bokehScale, desiredBokehRef.current, smoothing);
    }

    const positionSettled = camera.position.distanceToSquared(desiredPositionRef.current) < 0.0001;
    const targetSettled = smoothTargetRef.current.distanceToSquared(desiredTargetRef.current) < 0.0001;
    const focusSettled = smoothFocusRef.current.distanceToSquared(desiredFocusRef.current) < 0.001;
    const bokehSettled = Math.abs((dof?.bokehScale ?? 0) - desiredBokehRef.current) < 0.01;
    if (!positionSettled || !targetSettled || !focusSettled || !bokehSettled) invalidate();
  });

  return null;
}

function DeskModel({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const hiddenMeshes: THREE.Object3D[] = [];

    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = true;

      const sourceMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const isMonitorScreen = [mesh.name, ...sourceMaterials.map((material) => material?.name ?? "")]
        .join(" ")
        .toLowerCase()
        .includes("firstmonitorscreen");

      if (isMonitorScreen) {
        mesh.visible = false;
        hiddenMeshes.push(mesh);
      }
    });

    invalidate();
    onReady();

    return () => {
      hiddenMeshes.forEach((mesh) => {
        mesh.visible = true;
      });
    };
  }, [scene, invalidate, onReady]);

  return <primitive object={scene} />;
}

interface DriftGroupProps {
  target: RefObject<DriftTarget>;
  invalidateRef: RefObject<Invalidate | null>;
  children: ReactNode;
}

function DriftGroup({ target, invalidateRef, children }: DriftGroupProps) {
  const groupRef = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidateRef.current = invalidate;
    return () => {
      invalidateRef.current = null;
    };
  }, [invalidate, invalidateRef]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const pointer = target.current ?? { x: 0, y: 0 };
    const desiredX = -pointer.y * MAX_DRIFT * 0.6;
    const desiredY = pointer.x * MAX_DRIFT;
    const smoothing = 1 - Math.exp(-Math.min(delta, 0.1) * 5);

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, desiredX, smoothing);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, desiredY, smoothing);

    const settled =
      Math.abs(group.rotation.x - desiredX) < 0.0002 &&
      Math.abs(group.rotation.y - desiredY) < 0.0002;
    if (!settled) invalidate();
  });

  return <group ref={groupRef}>{children}</group>;
}

export interface DeskSceneProps {
  onReady?: () => void;
}

export default function DeskScene({ onReady }: DeskSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<DriftTarget>({ x: 0, y: 0 });
  const invalidateRef = useRef<Invalidate | null>(null);
  const visibleRef = useRef(true);
  const dofRef = useRef<DepthOfFieldEffect>(null);

  const handleReady = useCallback(() => {
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (!visibleRef.current || document.hidden) return;
      if (event.pointerType === "touch") return;

      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      targetRef.current = {
        x: THREE.MathUtils.clamp(x, -1, 1),
        y: THREE.MathUtils.clamp(y, -1, 1),
      };
      invalidateRef.current?.();
    };

    const onPointerLeave = () => {
      targetRef.current = { x: 0, y: 0 };
      invalidateRef.current?.();
    };

    const onVisibilityChange = () => {
      visibleRef.current = !document.hidden;
      if (document.hidden) {
        targetRef.current = { x: 0, y: 0 };
      } else {
        invalidateRef.current?.();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div ref={containerRef} className="desk-scene">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: INTRO_POSITION.toArray(), fov: CAMERA_FOV, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(INTRO_TARGET);
          camera.updateMatrixWorld();
          gl.setClearColor(0x000000, 0);
        }}
        style={{ position: "absolute", inset: 0 }}
        aria-hidden="true"
      >
        <ScrollCameraRig dofRef={dofRef} />
        <Suspense fallback={null}>
          <DriftGroup target={targetRef} invalidateRef={invalidateRef}>
            <DeskModel onReady={handleReady} />
            <MonitorScreen />
          </DriftGroup>
        </Suspense>
        <EffectComposer multisampling={4}>
          <DepthOfField
            ref={dofRef}
            focalLength={0.9}
            bokehScale={INTRO_BOKEH}
            target={INTRO_FOCUS}
          />
          <Bloom
            intensity={0.32}
            luminanceThreshold={0.84}
            luminanceSmoothing={0.22}
            mipmapBlur
          />
          <Vignette offset={0.32} darkness={0.48} eskil={false} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
