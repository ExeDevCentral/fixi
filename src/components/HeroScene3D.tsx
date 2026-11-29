import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { ErrorBoundary } from './ErrorBoundary';

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function FloatingScene({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mesh2Ref = useRef<THREE.Mesh>(null);

  useFrame((_state, delta) => {
    if (reducedMotion) return;
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.15;
      meshRef.current.rotation.y += delta * 0.2;
    }
    if (mesh2Ref.current) {
      mesh2Ref.current.rotation.x -= delta * 0.1;
      mesh2Ref.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.2} color="#22c55e" />

      <Float
        speed={reducedMotion ? 0 : 1.8}
        rotationIntensity={reducedMotion ? 0 : 1.2}
        floatIntensity={reducedMotion ? 0 : 1.5}
      >
        <mesh ref={meshRef} position={[2.5, 0.5, -2]}>
          <icosahedronGeometry args={[1.5, 2]} />
          <MeshDistortMaterial
            color="#22c55e"
            roughness={0.2}
            metalness={0.8}
            distort={reducedMotion ? 0 : 0.35}
            speed={reducedMotion ? 0 : 1.5}
            wireframe
          />
        </mesh>
      </Float>

      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={reducedMotion ? 0 : 1}
        floatIntensity={reducedMotion ? 0 : 1.2}
      >
        <mesh ref={mesh2Ref} position={[-2.8, -0.8, -3]}>
          <torusGeometry args={[1.1, 0.25, 16, 32]} />
          <meshStandardMaterial color="#10b981" roughness={0.1} metalness={0.9} wireframe />
        </mesh>
      </Float>
    </>
  );
}

const WebGLStaticFallback: React.FC = () => (
  <div
    aria-hidden="true"
    className="w-full h-full pointer-events-none"
    style={{
      background:
        'radial-gradient(circle at 75% 35%, rgba(16, 185, 129, 0.14), transparent 55%), radial-gradient(circle at 20% 70%, rgba(16, 185, 129, 0.08), transparent 50%)',
    }}
  />
);

export const HeroScene3D: React.FC = () => {
  const [webglReady, setWebglReady] = useState<boolean>(() => isWebGLAvailable());
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!webglReady) {
    return <WebGLStaticFallback />;
  }

  return (
    <ErrorBoundary label="HeroScene3D" fallback={<WebGLStaticFallback />}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        frameloop={reducedMotion ? 'demand' : 'always'}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            setWebglReady(false);
          });
        }}
      >
        <FloatingScene reducedMotion={reducedMotion} />
      </Canvas>
    </ErrorBoundary>
  );
};

export default HeroScene3D;
