import { Component, Suspense, useMemo, useRef, type MutableRefObject, type ReactNode } from "react";
import { Html, useGLTF, useProgress } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// const MODEL_URL = "/models/navy-jacket-portrait.gltf";
const MODEL_URL = "/models/navy-jacket-portrait-optimized.glb";
const TARGET_MODEL_HEIGHT = 2.15;

function ModelLoading() {
  const { progress } = useProgress();
  const percent = Math.round(progress);

  return (
    <Html center>
      <div
        role="status"
        aria-live="polite"
        style={{
          width: "min(180px, 38vw)",
          color: "#77736a",
          fontFamily: "DM Sans, sans-serif",
          fontSize: "10px",
          letterSpacing: ".16em",
          textAlign: "center",
        }}
      >
        <div style={{ whiteSpace: "nowrap" }}>LOADING THE LOOK</div>
        <div
          role="progressbar"
          aria-label="Loading 3D outfit"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          style={{
            height: "2px",
            marginTop: "12px",
            background: "rgba(119, 115, 106, .18)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${percent}%`,
              height: "100%",
              background: "#77736a",
              transition: "width 180ms ease-out",
            }}
          />
        </div>
        <div style={{ marginTop: "8px", fontSize: "9px", letterSpacing: ".12em" }}>
          {percent}%
        </div>
      </div>
    </Html>
  );
}

class ModelErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div style={{ maxWidth: "230px", padding: "14px 16px", background: "rgba(243,241,235,.94)", color: "#514d45", fontFamily: "DM Sans, sans-serif", fontSize: "11px", lineHeight: 1.6, textAlign: "center" }}>
            Check that <strong>navy-jacket-portrait-optimized.glb</strong> exists in <strong>apps/web/public/models</strong> and is accessible.
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

function OutfitModel() {
  const gltf = useGLTF(MODEL_URL);

  // Work on a clone: fit the scanned asset to the scene without mutating Drei's cached GLTF.
  const fittedScene = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(scene);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());

    if (!Number.isFinite(size.y) || size.y <= 0.001) {
      return scene;
    }

    const scale = TARGET_MODEL_HEIGHT / size.y;
    scene.scale.setScalar(scale);
    scene.position.set(
      -center.x * scale,
      -bounds.min.y * scale,
      -center.z * scale
    );

    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return scene;
  }, [gltf.scene]);

  return <primitive object={fittedScene} />;
}

export default function Mannequin({ progress }: { progress: MutableRefObject<number> }) {
  const root = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!root.current) return;

    const scrollRotation = progress.current * Math.PI * 2;
    const subtleMotion = Math.sin(state.clock.elapsedTime * 0.45) * 0.012;

    root.current.rotation.y = THREE.MathUtils.damp(
      root.current.rotation.y,
      scrollRotation + subtleMotion,
      4.5,
      delta
    );
  });

  return (
    <group ref={root} position={[0.08, 0.04, 0]}>
      <ModelErrorBoundary>
        <Suspense fallback={<ModelLoading />}>
          <OutfitModel />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
