import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_URL = "/scene-transformed.glb";
const DRACO_PATH = "/draco/";

const CAMERA_POSITION: [number, number, number] = [-4.9, 2.5, 1.05];
const CAMERA_TARGET: [number, number, number] = [0.35, 1.0, -0.45];
const CAMERA_FOV = 40;

const MAX_DRIFT = THREE.MathUtils.degToRad(1.5);

type DriftTarget = { x: number; y: number };
type Invalidate = () => void;

function createMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  // Base screen
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Editor chrome
  ctx.fillStyle = "#151c25";
  ctx.fillRect(0, 0, canvas.width, 48);
  ctx.fillStyle = "#0f141b";
  ctx.fillRect(0, 48, 148, canvas.height - 48);
  ctx.fillStyle = "#1f2a35";
  ctx.fillRect(147, 48, 1, canvas.height - 48);

  const dots = ["#d9856c", "#d9ae72", "#7f9f8b"];
  dots.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(28 + index * 24, 24, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#5f6b78";
  ctx.font = "500 17px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillText("portfolio.ts", 108, 29);

  // Sidebar file list
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i === 2 ? "#d8a36a" : "#3c4856";
    const width = i === 2 ? 72 : 66 + ((i * 17) % 44);
    ctx.fillRect(24, 84 + i * 30, width, 6);
  }

  // Code gutter + lines
  const codeX = 190;
  const baseY = 100;
  const lineHeight = 32;
  ctx.font = "500 22px ui-monospace, SFMono-Regular, Consolas, monospace";

  const lines: Array<Array<{ text: string; color: string }>> = [
    [{ text: "const", color: "#c792ea" }, { text: " desk ", color: "#d8dee9" }, { text: "=", color: "#89ddff" }, { text: " {", color: "#d8dee9" }],
    [{ text: "  engineer: ", color: "#a7b4c2" }, { text: "\"Sean Cabahug\"", color: "#d9ae72" }, { text: ",", color: "#a7b4c2" }],
    [{ text: "  role: ", color: "#a7b4c2" }, { text: "\"Software Engineer\"", color: "#d9ae72" }, { text: ",", color: "#a7b4c2" }],
    [{ text: "  stack: ", color: "#a7b4c2" }, { text: "[", color: "#89ddff" }, { text: "\"TypeScript\"", color: "#d9ae72" }, { text: ", ", color: "#d8dee9" }, { text: "\"React\"", color: "#d9ae72" }, { text: ", ", color: "#d8dee9" }, { text: "\"Rust\"", color: "#d9ae72" }, { text: "],", color: "#89ddff" }],
    [{ text: "  focus: ", color: "#a7b4c2" }, { text: "\"thoughtful web experiences\"", color: "#8fae8b" }, { text: ",", color: "#a7b4c2" }],
    [{ text: "  location: ", color: "#a7b4c2" }, { text: "\"Arizona\"", color: "#d9ae72" }, { text: ",", color: "#a7b4c2" }],
    [{ text: "};", color: "#d8dee9" }],
    [],
    [{ text: "// always building", color: "#4f5d6b" }],
    [{ text: "export ", color: "#c792ea" }, { text: "default", color: "#c792ea" }, { text: " desk", color: "#d8dee9" }, { text: ";", color: "#a7b4c2" }],
  ];

  lines.forEach((line, index) => {
    const y = baseY + index * lineHeight;
    ctx.fillStyle = "#334050";
    ctx.font = "500 17px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillText(String(index + 1).padStart(2, " "), 168, y + 2);
    let x = codeX;
    ctx.font = "500 22px ui-monospace, SFMono-Regular, Consolas, monospace";
    line.forEach((segment) => {
      ctx.fillStyle = segment.color;
      ctx.fillText(segment.text, x, y);
      x += ctx.measureText(segment.text).width;
    });
  });

  // Warm terminal prompt at the bottom
  ctx.fillStyle = "#151c25";
  ctx.fillRect(148, 510, canvas.width - 148, 1);
  ctx.font = "500 19px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillStyle = "#d9856c";
  ctx.fillText("sean@desk", 190, 560);
  ctx.fillStyle = "#5f6b78";
  ctx.fillText(":", 316, 560);
  ctx.fillStyle = "#89ddff";
  ctx.fillText("~", 330, 560);
  ctx.fillStyle = "#d8dee9";
  ctx.fillText("$ npm run build", 356, 560);
  ctx.fillStyle = "#6f8f7d";
  ctx.fillText("✓ ready", 190, 598);

  // Restrained screen falloff/glare
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.035)");
  gradient.addColorStop(0.45, "rgba(255, 255, 255, 0)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0.18)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function DeskModel({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);
  const invalidate = useThree((state) => state.invalidate);
  const screenTexture = useMemo(() => createMonitorTexture(), []);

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

  useEffect(() => {
    return () => {
      screenTexture.dispose();
    };
  }, [screenTexture]);

  // The transformed GLB's baked monitor screen has rotated UVs. Hide it and
  // present a purpose-built plane with standard UVs at the same transform the
  // original scene used for its dynamic monitor display.
  return (
    <>
      <primitive object={scene} />
      <mesh position={[0.829, 1.231, -0.005]} rotation={[0, -Math.PI / 2, 0]} scale={[1.88, 1.05, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={screenTexture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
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

  const handleReady = useCallback(() => {
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onPointerMove = (event: PointerEvent) => {
      if (!visibleRef.current || document.hidden) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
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

    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((entry) => entry.isIntersecting);
        if (!visibleRef.current) {
          targetRef.current = { x: 0, y: 0 };
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) {
        targetRef.current = { x: 0, y: 0 };
      } else if (visibleRef.current) {
        invalidateRef.current?.();
      }
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div ref={containerRef} className="desk-scene">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.75]}
        camera={{ position: CAMERA_POSITION, fov: CAMERA_FOV, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(new THREE.Vector3(...CAMERA_TARGET));
          camera.updateMatrixWorld();
          gl.setClearColor(0x000000, 0);
        }}
        style={{ position: "absolute", inset: 0 }}
        aria-hidden="true"
      >
        <Suspense fallback={null}>
          <DriftGroup target={targetRef} invalidateRef={invalidateRef}>
            <DeskModel onReady={handleReady} />
          </DriftGroup>
        </Suspense>
      </Canvas>
    </div>
  );
}
