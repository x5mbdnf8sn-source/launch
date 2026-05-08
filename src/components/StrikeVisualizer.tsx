import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Stars, Text, Trail } from '@react-three/drei';
import * as THREE from 'three';

interface TrajectoryProps {
  start: THREE.Vector3;
  end: THREE.Vector3;
  active: boolean;
}

function Trajectory({ start, end, active }: TrajectoryProps) {
  const missileRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Group>(null);
  const time = useRef(0);

  const curve = useMemo(() => {
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    mid.y += 15; // Arc height
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [start, end]);

  useFrame((state, delta) => {
    if (!active) {
      time.current = 0;
      if (missileRef.current) missileRef.current.position.copy(start);
      return;
    }

    time.current += delta * 0.3;
    if (time.current > 1) {
      time.current = 1;
      return;
    }

    const pos = curve.getPoint(time.current);
    if (missileRef.current) {
        missileRef.current.position.copy(pos);
        // Look at next point
        const nextTime = Math.min(time.current + 0.01, 1);
        missileRef.current.lookAt(curve.getPoint(nextTime));
    }
  });

  return (
    <group>
      {/* Path Line */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.05, 8, false]} />
        <meshBasicMaterial color="#3182ce" opacity={0.2} transparent />
      </mesh>

      {/* Missile */}
      <mesh ref={missileRef} visible={active}>
        <cylinderGeometry args={[0, 0.1, 0.5, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Target House Marker */}
      <group position={end}>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshBasicMaterial color="#ffffff" wireframe />
        </mesh>
        <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.4, 0.3, 4]} />
          <meshBasicMaterial color="#ffffff" wireframe />
        </mesh>
        <Text
          position={[0, 1.2, 0]}
          fontSize={0.3}
          color="#ffffff"
          font="https://fonts.gstatic.com/s/jetbrainsmono/v18/t6nu27PSqS9p5N4O2DjsvX55.woff"
        >
          TARGET: JOHN ANIK'S HOUSE
        </Text>
      </group>

      {/* Impact Site */}
      <mesh position={end} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.6, 32]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

export default function StrikeVisualizer({ active, targetCoords }: { active: boolean, targetCoords: { lat: number, lng: number } }) {
  // Convert lat/lng to simple 3D coords for simulation
  // NJ center is roughly 40N, 74W. Scale it for visualization.
  const visualStart = useMemo(() => new THREE.Vector3(-10, 0, 0), []);
  const visualEnd = useMemo(() => {
    const x = (targetCoords.lng + 74.4) * 20; // Scale relative to NJ center
    const z = (targetCoords.lat - 40.0) * 20;
    return new THREE.Vector3(x, 0, z);
  }, [targetCoords]);

  return (
    <div className="w-full h-full bg-black rounded-lg overflow-hidden border border-red-900/30">
      <Canvas shadows>
        <color attach="background" args={['#050505']} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <PerspectiveCamera makeDefault position={[10, 15, 20]} />
        <OrbitControls enablePan={true} enableZoom={true} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        <Grid 
          infiniteGrid 
          cellSize={1} 
          sectionSize={5} 
          sectionThickness={1.5} 
          fadeDistance={50} 
          sectionColor="#2d3748" 
          cellColor="#1a202c" 
        />

        <Trajectory start={visualStart} end={visualEnd} active={active} />
        
        {/* Label NJ Area */}
        <Text
          position={[0, 0, 10]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={2}
          color="#2d3748"
          font="https://fonts.gstatic.com/s/jetbrainsmono/v18/t6nu27PSqS9p5N4O2DjsvX55.woff"
        >
          SECTOR: NJ-A
        </Text>
      </Canvas>
    </div>
  );
}
