import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Árbol simple con tronco y copa
function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const treeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (treeRef.current) {
      // Suave balanceo del árbol
      treeRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    }
  });

  return (
    <group ref={treeRef} position={position} scale={scale}>
      {/* Tronco */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1, 8]} />
        <meshStandardMaterial color="#4a3728" roughness={0.9} />
      </mesh>

      {/* Copa del árbol - 3 niveles */}
      <mesh position={[0, 1.3, 0]} castShadow>
        <coneGeometry args={[0.8, 1, 8]} />
        <meshStandardMaterial color="#2d5016" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <coneGeometry args={[0.6, 0.8, 8]} />
        <meshStandardMaterial color="#3a6b1f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2, 0]} castShadow>
        <coneGeometry args={[0.4, 0.6, 8]} />
        <meshStandardMaterial color="#4a8c2a" roughness={0.8} />
      </mesh>
    </group>
  );
}

// Arbusto/planta baja
function Bush({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#3d7c1f" roughness={0.9} />
      </mesh>
      <mesh position={[0.15, 0.15, 0.1]} castShadow>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial color="#4a8c2a" roughness={0.9} />
      </mesh>
      <mesh position={[-0.15, 0.15, -0.1]} castShadow>
        <sphereGeometry args={[0.25, 8, 8]} />
        <meshStandardMaterial color="#2d5016" roughness={0.9} />
      </mesh>
    </group>
  );
}

// Roca
function Rock({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <mesh position={position} scale={scale} rotation={[0, Math.random() * Math.PI, 0]} castShadow>
      <dodecahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial color="#6b6b6b" roughness={0.95} metalness={0.1} />
    </mesh>
  );
}

// Flores pequeñas
function Flower({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      {/* Tallo */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 6]} />
        <meshStandardMaterial color="#2d5016" />
      </mesh>
      {/* Flor */}
      <mesh position={[0, 0.25, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

// Hojas flotantes (efecto de viento)
function FloatingLeaf({ position }: { position: [number, number, number] }) {
  const leafRef = useRef<THREE.Mesh>(null);
  const offset = Math.random() * Math.PI * 2;

  useFrame((state) => {
    if (leafRef.current) {
      const time = state.clock.elapsedTime + offset;
      leafRef.current.position.y = position[1] + Math.sin(time * 0.5) * 0.3;
      leafRef.current.position.x = position[0] + Math.sin(time * 0.3) * 0.2;
      leafRef.current.rotation.z = Math.sin(time * 0.7) * 0.5;
    }
  });

  return (
    <mesh ref={leafRef} position={position}>
      <planeGeometry args={[0.1, 0.15]} />
      <meshStandardMaterial
        color="#4a8c2a"
        side={THREE.DoubleSide}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

// Suelo de hierba
function GrassGround() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
      <circleGeometry args={[6, 32]} />
      <meshStandardMaterial
        color="#3a6b1f"
        roughness={0.9}
      />
    </mesh>
  );
}

// Partículas de luz (luciérnagas/polen)
function LightParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 30;

  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 1] = Math.random() * 3;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;

      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.001;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#ffeb3b"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

// Componente principal del entorno selvático
export function JungleEnvironment() {
  return (
    <group>
      {/* Suelo */}
      <GrassGround />

      {/* Árboles alrededor */}
      <Tree position={[-3, -1, -2]} scale={1.2} />
      <Tree position={[3, -1, -2.5]} scale={1} />
      <Tree position={[-2.5, -1, 2]} scale={0.9} />
      <Tree position={[2.8, -1, 1.5]} scale={1.1} />
      <Tree position={[0, -1, -3.5]} scale={0.8} />

      {/* Arbustos */}
      <Bush position={[-1.5, -1, 1.5]} scale={1} />
      <Bush position={[1.8, -1, 1.2]} scale={0.8} />
      <Bush position={[-2, -1, -1]} scale={1.2} />
      <Bush position={[2.2, -1, -1.5]} scale={0.9} />
      <Bush position={[0.5, -1, 2]} scale={0.7} />
      <Bush position={[-1, -1, -1.8]} scale={1.1} />

      {/* Rocas */}
      <Rock position={[-1.2, -0.85, 0.8]} scale={0.8} />
      <Rock position={[1.5, -0.9, 0.5]} scale={0.6} />
      <Rock position={[-0.8, -0.88, -1.2]} scale={0.7} />
      <Rock position={[1, -0.87, -1]} scale={0.9} />

      {/* Flores */}
      <Flower position={[-0.5, -0.8, 1]} color="#ff6b9d" />
      <Flower position={[0.7, -0.8, 0.8]} color="#ffd93d" />
      <Flower position={[-1, -0.8, 0.3]} color="#6bcbff" />
      <Flower position={[0.3, -0.8, -0.5]} color="#ff6b9d" />
      <Flower position={[1.2, -0.8, 0.2]} color="#a78bfa" />
      <Flower position={[-0.8, -0.8, -0.7]} color="#ffd93d" />

      {/* Hojas flotantes */}
      <FloatingLeaf position={[-1, 1.5, 0.5]} />
      <FloatingLeaf position={[1.5, 1.8, -0.3]} />
      <FloatingLeaf position={[0.5, 2, 1]} />
      <FloatingLeaf position={[-0.8, 1.3, -1]} />

      {/* Partículas de luz */}
      <LightParticles />

      {/* Niebla ambiental */}
      <fog attach="fog" args={['#b8e6d5', 5, 15]} />
    </group>
  );
}
