import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Planeta Tierra vista desde el espacio
export function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (earthRef.current) {
      // Rotación lenta de la Tierra
      earthRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group position={[0, -50, -100]}>
      {/* Tierra */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[40, 64, 64]} />
        <meshStandardMaterial
          color="#2E7D32"
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>
      
      {/* Océanos (capa azul semi-transparente) */}
      <mesh>
        <sphereGeometry args={[40.1, 64, 64]} />
        <meshStandardMaterial
          color="#1976D2"
          transparent
          opacity={0.6}
          roughness={0.3}
        />
      </mesh>
      
      {/* Atmósfera */}
      <mesh>
        <sphereGeometry args={[42, 64, 64]} />
        <meshBasicMaterial
          color="#87CEEB"
          transparent
          opacity={0.2}
          side={THREE.BackSide}
        />
      </mesh>
      
      {/* Nubes */}
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <sphereGeometry args={[40.5, 32, 32]} />
        <meshStandardMaterial
          color="#FFFFFF"
          transparent
          opacity={0.3}
          roughness={1}
        />
      </mesh>
    </group>
  );
}

// Estrellas en el espacio
export function Stars() {
  const starsRef = useRef<THREE.Points>(null);
  const starCount = 1000;
  
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 400;
  }

  useFrame((state) => {
    if (starsRef.current) {
      starsRef.current.rotation.y += 0.0001;
    }
  });

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={starCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.5}
        color="#FFFFFF"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

// Luna
export function Moon() {
  const moonRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (moonRef.current) {
      // Órbita alrededor de la Tierra
      const time = state.clock.elapsedTime * 0.1;
      moonRef.current.position.x = Math.cos(time) * 80;
      moonRef.current.position.z = Math.sin(time) * 80 - 100;
      moonRef.current.rotation.y += 0.002;
    }
  });

  return (
    <mesh ref={moonRef} position={[80, -40, -100]}>
      <sphereGeometry args={[8, 32, 32]} />
      <meshStandardMaterial
        color="#CCCCCC"
        roughness={0.9}
      />
    </mesh>
  );
}

// Sol (fuente de luz)
export function Sun() {
  return (
    <group position={[200, 100, -200]}>
      <mesh>
        <sphereGeometry args={[20, 32, 32]} />
        <meshBasicMaterial color="#FDB813" />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={2}
        distance={500}
        color="#FDB813"
      />
    </group>
  );
}

// Satélites orbitando
export function Satellites() {
  const satelliteRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (satelliteRef.current) {
      satelliteRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <group ref={satelliteRef} position={[0, -50, -100]}>
      {/* Satélite 1 */}
      <mesh position={[50, 0, 0]}>
        <boxGeometry args={[2, 1, 1]} />
        <meshStandardMaterial color="#888888" metalness={0.8} />
      </mesh>
      
      {/* Satélite 2 */}
      <mesh position={[-50, 5, 0]}>
        <boxGeometry args={[1.5, 1, 1]} />
        <meshStandardMaterial color="#666666" metalness={0.8} />
      </mesh>
    </group>
  );
}

// Componente principal del entorno espacial
export function SpaceEnvironment() {
  return (
    <group>
      <Stars />
      <Earth />
      <Moon />
      <Sun />
      <Satellites />
      
      {/* Luz ambiental del espacio */}
      <ambientLight intensity={0.3} color="#FFFFFF" />
      
      {/* Niebla espacial oscura */}
      <fog attach="fog" args={['#000033', 50, 300]} />
    </group>
  );
}
