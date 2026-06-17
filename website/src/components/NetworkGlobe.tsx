import React, { useRef, useMemo, Suspense, useCallback, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// ─── Data: 108 simulated masternodes spread around the globe ─────────────────
const MASTERNODE_LOCATIONS = [
  // Asia-Pacific
  { lat: 35.6762, lng: 139.6503, label: 'Tokyo', region: 'APAC' },
  { lat: 22.3193, lng: 114.1694, label: 'Hong Kong', region: 'APAC' },
  { lat: 1.3521, lng: 103.8198, label: 'Singapore', region: 'APAC' },
  { lat: 37.5665, lng: 126.9780, label: 'Seoul', region: 'APAC' },
  { lat: 31.2304, lng: 121.4737, label: 'Shanghai', region: 'APAC' },
  { lat: 19.0760, lng: 72.8777, label: 'Mumbai', region: 'APAC' },
  { lat: -33.8688, lng: 151.2093, label: 'Sydney', region: 'APAC' },
  { lat: 13.7563, lng: 100.5018, label: 'Bangkok', region: 'APAC' },
  // Europe
  { lat: 51.5074, lng: -0.1278, label: 'London', region: 'EU' },
  { lat: 48.8566, lng: 2.3522, label: 'Paris', region: 'EU' },
  { lat: 52.5200, lng: 13.4050, label: 'Berlin', region: 'EU' },
  { lat: 41.9028, lng: 12.4964, label: 'Rome', region: 'EU' },
  { lat: 52.3676, lng: 4.9041, label: 'Amsterdam', region: 'EU' },
  { lat: 59.3293, lng: 18.0686, label: 'Stockholm', region: 'EU' },
  { lat: 55.7558, lng: 37.6173, label: 'Moscow', region: 'EU' },
  { lat: 48.2082, lng: 16.3738, label: 'Vienna', region: 'EU' },
  // Americas
  { lat: 40.7128, lng: -74.0060, label: 'New York', region: 'NA' },
  { lat: 37.7749, lng: -122.4194, label: 'San Francisco', region: 'NA' },
  { lat: 41.8781, lng: -87.6298, label: 'Chicago', region: 'NA' },
  { lat: 45.5051, lng: -73.5550, label: 'Montreal', region: 'NA' },
  { lat: -23.5505, lng: -46.6333, label: 'São Paulo', region: 'SA' },
  { lat: -34.6037, lng: -58.3816, label: 'Buenos Aires', region: 'SA' },
  // Middle East & Africa
  { lat: 25.2048, lng: 55.2708, label: 'Dubai', region: 'MEA' },
  { lat: 26.8206, lng: 30.8025, label: 'Cairo', region: 'MEA' },
  { lat: -26.2041, lng: 28.0473, label: 'Johannesburg', region: 'MEA' },
];

// Fill up to 108 nodes with extras
const EXTRA_NODES = 108 - MASTERNODE_LOCATIONS.length;
const allNodes = [...MASTERNODE_LOCATIONS];
for (let i = 0; i < EXTRA_NODES; i++) {
  const lat = (Math.random() - 0.5) * 160;
  const lng = (Math.random() - 0.5) * 360;
  allNodes.push({ lat, lng, label: `Node-${i + 100}`, region: 'OTHER' });
}

function latLngToVec3(lat: number, lng: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

const GLOBE_R = 2.0;
const regionColors: { [key: string]: string } = {
  APAC: '#38bdf8',
  EU: '#818cf8',
  NA: '#34d399',
  SA: '#fb923c',
  MEA: '#f472b6',
  OTHER: '#60a5fa',
};

// ─── Arcs: animated great-circle connections between masternodes ─────────────
function AnimatedArcs({ time }: { time: number }) {
  const arcsRef = useRef<THREE.Group>(null);

  const arcPairs = useMemo(() => {
    const pairs: Array<{ from: (typeof allNodes)[0]; to: (typeof allNodes)[0] }> = [];
    // Create 24 animated arcs between named nodes
    const named = allNodes.filter(n => n.region !== 'OTHER').slice(0, 20);
    for (let i = 0; i < 24; i++) {
      const from = named[i % named.length];
      const to = named[(i + 5) % named.length];
      if (from !== to) pairs.push({ from, to });
    }
    return pairs;
  }, []);

  return (
    <group ref={arcsRef}>
      {arcPairs.map((pair, i) => {
        const progressRef = { current: (time * 0.3 + i * 0.15) % 1 };
        return (
          <ArcLine
            key={i}
            from={latLngToVec3(pair.from.lat, pair.from.lng, GLOBE_R)}
            to={latLngToVec3(pair.to.lat, pair.to.lng, GLOBE_R)}
            progress={progressRef}
            color={regionColors[pair.from.region] || '#60a5fa'}
          />
        );
      })}
    </group>
  );
}

function ArcLine({
  from,
  to,
  progress,
  color,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: React.MutableRefObject<number>;
  color: string;
}) {
  const lineRef = useRef<THREE.Line>(null);

  const { geometry, fullPoints } = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const dist = from.distanceTo(to);
    mid.normalize().multiplyScalar(GLOBE_R + dist * 0.4);

    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    const pts = curve.getPoints(60);
    return {
      geometry: new THREE.BufferGeometry().setFromPoints(pts),
      fullPoints: pts,
    };
  }, [from, to]);

  const geoRef = useRef<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    geoRef.current = geometry;
    return () => {
      geoRef.current?.dispose();
    };
  }, [geometry]);

  useFrame(() => {
    if (!lineRef.current || !geoRef.current) return;
    const segLen = Math.floor(fullPoints.length * 0.2);
    const start = Math.floor(progress.current * fullPoints.length);
    const positions = new Float32Array(segLen * 3);
    for (let j = 0; j < segLen; j++) {
      const p = fullPoints[(start + j) % fullPoints.length];
      positions[j * 3] = p.x;
      positions[j * 3 + 1] = p.y;
      positions[j * 3 + 2] = p.z;
    }
    geoRef.current.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geoRef.current.attributes.position.needsUpdate = true;
  });

  const material = useMemo(
    () => new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55, linewidth: 1 }),
    [color]
  );

  return (
    <primitive ref={lineRef as any} object={new THREE.Line(geometry, material)} />
  );
}

// ─── Globe sphere + grid ──────────────────────────────────────────────────────
function GlobeSphere({ isDark }: { isDark: boolean }) {
  return (
    <>
      {/* Translucent core */}
      <mesh>
        <sphereGeometry args={[GLOBE_R - 0.05, 64, 64]} />
        <meshBasicMaterial color={isDark ? '#000000' : '#172554'} transparent opacity={isDark ? 0.98 : 0.45} />
      </mesh>
      {/* Wireframe grid */}
      <mesh>
        <sphereGeometry args={[GLOBE_R, 32, 32]} />
        <meshBasicMaterial color={isDark ? '#1e90ff' : '#1e3a8a'} transparent opacity={isDark ? 0.7 : 0.75} wireframe />
      </mesh>
      {/* Outer glow ring */}
      <mesh>
        <sphereGeometry args={[GLOBE_R + 0.04, 64, 64]} />
        <meshBasicMaterial color="#1e90ff" transparent opacity={isDark ? 0.25 : 0.35} side={THREE.BackSide} />
      </mesh>
    </>
  );
}

// ─── Masternode dots on surface ───────────────────────────────────────────────
function MasternodePoints() {
  const { positions, colors, sizes } = useMemo(() => {
    const pos = new Float32Array(allNodes.length * 3);
    const col = new Float32Array(allNodes.length * 3);
    const sz = new Float32Array(allNodes.length);

    allNodes.forEach((node, i) => {
      const v = latLngToVec3(node.lat, node.lng, GLOBE_R + 0.01);
      pos[i * 3] = v.x;
      pos[i * 3 + 1] = v.y;
      pos[i * 3 + 2] = v.z;

      const c = new THREE.Color(regionColors[node.region] || '#1e90ff');
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      sz[i] = node.region !== 'OTHER' ? 0.065 : 0.04;
    });

    return { positions: pos, colors: col, sizes: sz };
  }, []);

  const geoRef = useRef<THREE.BufferGeometry>(null);

  return (
    <points>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" count={allNodes.length} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={allNodes.length} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-size" count={allNodes.length} array={sizes} itemSize={1} />
      </bufferGeometry>
      <pointsMaterial size={0.065} vertexColors sizeAttenuation transparent opacity={1} />
    </points>
  );
}

// ─── Floating flake particles around the globe ────────────────────────────────
function FloatingFlakes({ count = 180 }: { count?: number }) {
  const { positions, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = GLOBE_R + 0.4 + Math.random() * 1.6;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      sz[i] = 0.02 + Math.random() * 0.04;
    }
    return { positions: pos, sizes: sz };
  }, [count]);

  const geoRef = useRef<THREE.BufferGeometry>(null);

  useFrame((state) => {
    if (!geoRef.current) return;
    const positions = geoRef.current.attributes.position.array as Float32Array;
    const time = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      positions[idx + 1] += Math.sin(time * 0.5 + i) * 0.001;
      positions[idx] += Math.cos(time * 0.3 + i) * 0.0008;
    }
    geoRef.current.attributes.position.needsUpdate = true;
  });

  return (
    <points>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-size" count={count} array={sizes} itemSize={1} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#1e90ff" transparent opacity={0.95} sizeAttenuation />
    </points>
  );
}

// ─── Atmosphere halo ──────────────────────────────────────────────────────────
function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_R + 0.25, 64, 64]} />
      <meshBasicMaterial color="#1e90ff" transparent opacity={0.08} side={THREE.BackSide} />
    </mesh>
  );
}

// ─── Main rotating globe scene ────────────────────────────────────────────────
function GlobeScene({ isDark }: { isDark: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const { gl } = useThree();

  // Touch/mouse tilt
  const tiltRef = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      tiltRef.current = {
        x: ((e.clientY / window.innerHeight) - 0.5) * 0.3,
        y: ((e.clientX / window.innerWidth) - 0.5) * 0.3,
      };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;

    // Slow auto-rotate Y + gentle tilt tracking
    groupRef.current.rotation.y += delta * 0.06;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      tiltRef.current.x,
      0.04
    );
  });

  return (
    <>
      <ambientLight intensity={isDark ? 0.15 : 0.25} />
      <directionalLight position={[5, 5, 5]} intensity={isDark ? 0.6 : 0.9} color="#ffffff" />
      <directionalLight position={[-3, -3, -3]} intensity={0.2} color="#4090ff" />
      <pointLight position={[0, 0, 6]} intensity={isDark ? 0.4 : 0.6} color="#1e90ff" />

      <group ref={groupRef}>
        <GlobeSphere isDark={isDark} />
        <Atmosphere />
        <MasternodePoints />
        <AnimatedArcs time={Date.now() / 1000} />
      </group>
      <FloatingFlakes count={220} />
    </>
  );
}

// ─── Exported wrapper ─────────────────────────────────────────────────────────
export function NetworkGlobeHero({ className }: { className?: string }) {
  const isDark = typeof document !== 'undefined'
    ? document.documentElement.getAttribute('data-theme') === 'dark'
    : true;

  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <GlobeScene isDark={isDark} />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default NetworkGlobeHero;
