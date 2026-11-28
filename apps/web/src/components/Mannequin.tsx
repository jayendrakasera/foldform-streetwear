import { Component, Suspense, useEffect, useRef, type MutableRefObject, type ReactNode } from "react";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const MODEL_URL = "/models/man-in-hoodie.glb";
const MODEL_SCALE = 1.3;
const MODEL_BASE_Y = -1.16;

function ModelLoading() {
  return (
    <Html center>
      <div style={{ color: "#77736a", fontFamily: "DM Sans, sans-serif", fontSize: "10px", letterSpacing: ".18em", whiteSpace: "nowrap" }}>
        LOADING THE LOOK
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
            Add <strong>man-in-hoodie.glb</strong> to <strong>apps/web/public/models</strong> to display the 3D outfit.
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

function OutfitModel() {
  const modelRoot = useRef<THREE.Group>(null);
  const gltf = useGLTF(MODEL_URL);
  const { actions, names } = useAnimations(gltf.animations, modelRoot);

  useEffect(() => {
    const idleName = names.find((name) => /idle/i.test(name)) ?? names[0];
    const idleAction = idleName ? actions[idleName] : undefined;
    idleAction?.reset().fadeIn(0.45).play();

    return () => {
      idleAction?.fadeOut(0.2);
    };
  }, [actions, names]);

  return (
    <group ref={modelRoot}>
      <primitive object={gltf.scene} />
    </group>
  );
}

export default function Mannequin({ progress }: { progress: MutableRefObject<number> }) {
  const root = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!root.current) return;

    const scrollRotation = progress.current * Math.PI * 2;
    const idleMotion = Math.sin(state.clock.elapsedTime * 0.45) * 0.018;

    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, scrollRotation + idleMotion, 4.5, delta);
    root.current.position.y = THREE.MathUtils.damp(
      root.current.position.y,
      MODEL_BASE_Y + Math.sin(state.clock.elapsedTime * 0.8) * 0.018,
      3.5,
      delta
    );
  });

  return (
    <group ref={root} position={[0.08, MODEL_BASE_Y, 0]} scale={MODEL_SCALE}>
      <ModelErrorBoundary>
        <Suspense fallback={<ModelLoading />}>
          <OutfitModel />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
