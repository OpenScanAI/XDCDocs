import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * AntiGravity-style interactive particle mesh.
 * Thousands of particles floating in 3D space, connected by proximity lines,
 * with mouse repulsion and gentle ambient drift.
 * Inspired by premium fintech landing pages (antigravity, stripe, etc).
 */

const PARTICLE_COUNT_DESKTOP = 2200;
const PARTICLE_COUNT_MOBILE = 900;
const CONNECTION_DISTANCE = 2.8;
const MAX_CONNECTIONS = 3;
const MOUSE_RADIUS = 4.5;
const MOUSE_FORCE = 0.08;

interface ParticleFieldProps {
  reducedMotion: boolean;
  count: number;
}

function ParticleField({ reducedMotion, count }: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const mouseRef = useRef(new THREE.Vector3(0, 0, 100));
  const raycasterRef = useRef(new THREE.Raycaster());
  const planeRef = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
  const { viewport, pointer, size } = useThree();

    const { positions, velocities, originalPositions, colors, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const originalPositions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const width = viewport.width * 1.4;
    const height = viewport.height * 1.4;
    const depth = 12;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = (Math.random() - 0.5) * width;
      const y = (Math.random() - 0.5) * height;
      const z = (Math.random() - 0.5) * depth;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      originalPositions[i3] = x;
      originalPositions[i3 + 1] = y;
      originalPositions[i3 + 2] = z;

      velocities[i3] = (Math.random() - 0.5) * 0.004;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.004;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.002;

      // Mix of XDC blue, cyan, and subtle white
      const colorChoice = Math.random();
      if (colorChoice > 0.92) {
        colors[i3] = 0.6; colors[i3 + 1] = 0.85; colors[i3 + 2] = 1.0;
      } else if (colorChoice > 0.75) {
        colors[i3] = 0.12; colors[i3 + 1] = 0.56; colors[i3 + 2] = 1.0;
      } else if (colorChoice > 0.55) {
        colors[i3] = 0.2; colors[i3 + 1] = 0.75; colors[i3 + 2] = 0.9;
      } else {
        colors[i3] = 0.85; colors[i3 + 1] = 0.9; colors[i3 + 2] = 1.0;
      }

      sizes[i] = 1.5 + Math.random() * 2.5;
    }

    return { positions, velocities, originalPositions, colors, sizes };
  }, [viewport.width, viewport.height]);

  const pointGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geometry;
  }, [positions, colors, sizes]);

  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(count * MAX_CONNECTIONS * 6);
    const lineColors = new Float32Array(count * MAX_CONNECTIONS * 6);
    geometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
    geometry.setDrawRange(0, 0);
    return geometry;
  }, []);

  const pointMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * uPixelRatio * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
          gl_FragColor = vec4(vColor, alpha * 0.9);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });
  }, []);

  const lineMaterial = useMemo(() => {
    return new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      pointMaterial.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [pointMaterial]);

  useFrame((state) => {
    if (!pointsRef.current || !linesRef.current) return;

    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const positions = posAttr.array as Float32Array;
    const linePosAttr = linesRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const lineColAttr = linesRef.current.geometry.attributes.color as THREE.BufferAttribute;
    const linePositions = linePosAttr.array as Float32Array;
    const lineColors = lineColAttr.array as Float32Array;

    // Update mouse position in world space
    raycasterRef.current.setFromCamera(pointer, state.camera);
    const target = new THREE.Vector3();
    raycasterRef.current.ray.intersectPlane(planeRef.current, target);
    if (target) {
      mouseRef.current.lerp(target, 0.12);
    }

    const time = state.clock.elapsedTime;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    let lineIndex = 0;
    const tempLineIndices: number[] = [];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let px = positions[i3];
      let py = positions[i3 + 1];
      let pz = positions[i3 + 2];

      if (!reducedMotion) {
        // Ambient drift
        px += velocities[i3] + Math.sin(time * 0.3 + i * 0.1) * 0.002;
        py += velocities[i3 + 1] + Math.cos(time * 0.25 + i * 0.1) * 0.002;
        pz += velocities[i3 + 2] + Math.sin(time * 0.15 + i * 0.05) * 0.001;

        // Soft return to origin
        const ox = originalPositions[i3];
        const oy = originalPositions[i3 + 1];
        const oz = originalPositions[i3 + 2];
        px += (ox - px) * 0.003;
        py += (oy - py) * 0.003;
        pz += (oz - pz) * 0.003;

        // Mouse repulsion (anti-gravity field)
        const dx = px - mx;
        const dy = py - my;
        const dz = pz;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < MOUSE_RADIUS && dist > 0.01) {
          const force = (1 - dist / MOUSE_RADIUS) * MOUSE_FORCE;
          px += (dx / dist) * force;
          py += (dy / dist) * force;
          pz += (dz / dist) * force * 0.5;
        }
      }

      positions[i3] = px;
      positions[i3 + 1] = py;
      positions[i3 + 2] = pz;

      // Build proximity lines (limit connections per particle)
      let connections = 0;
      for (let j = i + 1; j < count && connections < MAX_CONNECTIONS; j++) {
        const j3 = j * 3;
        const dx = px - positions[j3];
        const dy = py - positions[j3 + 1];
        const dz = pz - positions[j3 + 2];
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < CONNECTION_DISTANCE * CONNECTION_DISTANCE) {
          const dist = Math.sqrt(distSq);
          const alpha = 1 - dist / CONNECTION_DISTANCE;
          const li = lineIndex * 6;

          linePositions[li] = px;
          linePositions[li + 1] = py;
          linePositions[li + 2] = pz;
          linePositions[li + 3] = positions[j3];
          linePositions[li + 4] = positions[j3 + 1];
          linePositions[li + 5] = positions[j3 + 2];

          const r = 0.12 * alpha;
          const g = 0.56 * alpha;
          const b = 1.0 * alpha;
          lineColors[li] = r; lineColors[li + 1] = g; lineColors[li + 2] = b;
          lineColors[li + 3] = r; lineColors[li + 4] = g; lineColors[li + 5] = b;

          lineIndex++;
          connections++;
        }
      }
    }

    posAttr.needsUpdate = true;
    linePosAttr.needsUpdate = true;
    lineColAttr.needsUpdate = true;
    linesRef.current.geometry.setDrawRange(0, lineIndex * 2);
  });

  return (
    <>
      <points ref={pointsRef} geometry={pointGeometry} material={pointMaterial} />
      <lineSegments ref={linesRef} geometry={lineGeometry} material={lineMaterial} />
    </>
  );
}

export function AntiGravityField({ className }: { className?: string }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    const mobileMq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mobileMq.matches);
    const mobileHandler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mobileMq.addEventListener('change', mobileHandler);

    return () => {
      mq.removeEventListener('change', handler);
      mobileMq.removeEventListener('change', mobileHandler);
    };
  }, []);

  if (!mounted) return null;

  const count = isMobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;

  return (
    <div className={className} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <Canvas
        camera={{ position: [0, 0, 18], fov: 60, near: 0.1, far: 100 }}
        dpr={Math.min(window.devicePixelRatio, 2)}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <ParticleField reducedMotion={reducedMotion} count={count} />
      </Canvas>
    </div>
  );
}

export default AntiGravityField;
