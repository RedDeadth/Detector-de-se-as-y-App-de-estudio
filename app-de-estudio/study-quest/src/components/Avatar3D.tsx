import { useEffect, useRef, Suspense, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, useAnimations, PerspectiveCamera } from '@react-three/drei';
import { useAppStore, MODEL_CONFIGS } from '@/lib/store';
import { SpeechBubble } from './SpeechBubble';
import { JungleEnvironment } from './JungleEnvironment';
import { SpaceEnvironment } from './SpaceEnvironment';
import * as THREE from 'three';

function CameraController() {
  const [shouldRotate, setShouldRotate] = useState(false);
  const [rotationProgress, setRotationProgress] = useState(0);
  const currentAnimation = useAppStore((state) => state.currentAnimation);
  const avatarScale = useAppStore((state) => state.avatarScale);
  const previousAnimation = useRef<string>('');

  useEffect(() => {
    if (currentAnimation !== previousAnimation.current && currentAnimation !== 'sitIdle') {
      setShouldRotate(true);
      setRotationProgress(0);
      previousAnimation.current = currentAnimation;
    }
  }, [currentAnimation]);

  useFrame((state) => {
    if (shouldRotate) {
      // Much faster rotation - increased speed significantly
      const speed = 0.25; // Increased from 0.08 to 0.25 for faster rotation
      const newProgress = rotationProgress + speed;

      if (newProgress >= Math.PI * 2) {
        setShouldRotate(false);
        setRotationProgress(0);
      } else {
        setRotationProgress(newProgress);
        const radius = 3;
        state.camera.position.x = Math.sin(newProgress) * radius;
        state.camera.position.z = Math.cos(newProgress) * radius;
        state.camera.lookAt(0, 0, 0);
      }
    }

    // Ajustar cámara según el tamaño del dinosaurio
    // Cuando llega a 150% (1.5), la cámara se aleja y sube
    let targetZ = 3;
    let targetY = 1;

    if (avatarScale >= 1.5) {
      // Alejarse más cuando el dinosaurio es grande
      const scaleRatio = avatarScale / 1.5;
      targetZ = 3 + (scaleRatio * 2); // Se aleja más
      targetY = 1 + (scaleRatio * 1); // Sube más
    }

    // Interpolación suave para la posición de la cámara
    if (!shouldRotate) {
      state.camera.position.z += (targetZ - state.camera.position.z) * 0.05;
      state.camera.position.y += (targetY - state.camera.position.y) * 0.05;
      state.camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

function AvatarModel() {
  const group = useRef<THREE.Group>(null);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const modelConfig = MODEL_CONFIGS[selectedModel];
  const { scene, animations } = useGLTF(modelConfig.path);
  const { actions } = useAnimations(animations, group);
  const currentAnimation = useAppStore((state) => state.currentAnimation);
  const avatarScale = useAppStore((state) => state.avatarScale);
  const previousAnimation = useRef<string>('');
  const targetScale = useRef(avatarScale);
  const currentScale = useRef(avatarScale);

  const previousScale = useRef(avatarScale);

  // Actualizar escala objetivo cuando cambia y disparar efectos de partículas
  useEffect(() => {
    const oldScale = previousScale.current;
    const newScale = avatarScale;

    if (oldScale !== newScale) {
      // Detectar si creció o decreció
      if (newScale > oldScale) {
        // Creció - efectos de brillo dorado
        setTimeout(() => {
          triggerGrowthParticles();
        }, 200);
      } else {
        // Decreció - efectos de partículas negras
        setTimeout(() => {
          triggerShrinkParticles();
        }, 200);
      }

      previousScale.current = newScale;
    }

    targetScale.current = avatarScale;
  }, [avatarScale]);

  // Función para crear partículas de crecimiento (doradas) desde el Avatar3D
  const triggerGrowthParticles = () => {
    const container = document.querySelector('.avatar-3d-container');
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Brillo dorado
    for (let i = 0; i < 30; i++) {
      setTimeout(() => {
        createGoldParticle(centerX, centerY);
      }, i * 50);
    }

    // Pulso de luz
    createGlowPulse(centerX, centerY);
  };

  // Función para crear partículas de decrecimiento (negras) desde el Avatar3D
  const triggerShrinkParticles = () => {
    const container = document.querySelector('.avatar-3d-container');
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Explosión de partículas negras
    for (let i = 0; i < 50; i++) {
      createDarkParticle(centerX, centerY);
    }
  };

  const createGoldParticle = (centerX: number, centerY: number) => {
    const particle = document.createElement('div');

    const offsetX = (Math.random() - 0.5) * 100;
    const offsetY = (Math.random() - 0.5) * 100;

    particle.style.position = 'fixed';
    particle.style.left = (centerX + offsetX) + 'px';
    particle.style.top = (centerY + offsetY) + 'px';
    particle.style.width = (Math.random() * 6 + 3) + 'px';
    particle.style.height = particle.style.width;
    particle.style.borderRadius = '50%';
    particle.style.background = 'radial-gradient(circle, #ffd700, #ffed4e)';
    particle.style.boxShadow = '0 0 15px #ffd700';
    particle.style.pointerEvents = 'none';
    particle.style.zIndex = '9999';
    particle.style.opacity = '1';

    document.body.appendChild(particle);

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 120 + 40;

    const animation = particle.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance - 80}px) scale(0)`, opacity: 0 }
    ], {
      duration: 1200,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    });

    animation.onfinish = () => particle.remove();
  };

  const createDarkParticle = (centerX: number, centerY: number) => {
    const particle = document.createElement('div');

    const size = Math.random() * 15 + 8;

    particle.style.position = 'fixed';
    particle.style.left = centerX + 'px';
    particle.style.top = centerY + 'px';
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';

    const colors = ['#1a1a1a', '#2d2d2d', '#404040', '#0f0f0f'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    particle.style.background = color;
    particle.style.boxShadow = `0 0 8px ${color}`;
    particle.style.pointerEvents = 'none';
    particle.style.zIndex = '9999';

    document.body.appendChild(particle);

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 200 + 80;
    const rotation = Math.random() * 720 - 360;

    const animation = particle.animate([
      { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0.5) rotate(${rotation}deg)`, opacity: 0.5 },
      { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance + 80}px) scale(0) rotate(${rotation}deg)`, opacity: 0 }
    ], {
      duration: 1000,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    });

    animation.onfinish = () => particle.remove();
  };

  const createGlowPulse = (centerX: number, centerY: number) => {
    const pulse = document.createElement('div');

    pulse.style.position = 'fixed';
    pulse.style.left = centerX + 'px';
    pulse.style.top = centerY + 'px';
    pulse.style.width = '80px';
    pulse.style.height = '80px';
    pulse.style.borderRadius = '50%';
    pulse.style.background = 'radial-gradient(circle, rgba(255, 215, 0, 0.6), transparent)';
    pulse.style.pointerEvents = 'none';
    pulse.style.zIndex = '9998';
    pulse.style.transform = 'translate(-50%, -50%)';

    document.body.appendChild(pulse);

    const animation = pulse.animate([
      { transform: 'translate(-50%, -50%) scale(0)', opacity: 0.8 },
      { transform: 'translate(-50%, -50%) scale(3)', opacity: 0 }
    ], {
      duration: 600,
      easing: 'ease-out'
    });

    animation.onfinish = () => pulse.remove();
  };

  // Handle animation changes based on user actions
  useEffect(() => {
    if (!actions || currentAnimation === previousAnimation.current) return;

    // Stop all current animations
    Object.values(actions).forEach(action => action?.stop());

    // Play the appropriate animation based on the action
    let animationToPlay: string | undefined;

    // Helper function to find animation from list of possible names
    const findAnimation = (possibleNames: string[]) => {
      for (const name of possibleNames) {
        const found = Object.keys(actions).find(key =>
          key.toLowerCase().includes(name.toLowerCase())
        );
        if (found) return found;
      }
      return undefined;
    };

    if (currentAnimation === 'jump') {
      // Find victory animation from model config
      animationToPlay = findAnimation(modelConfig.animations.victory);
    } else if (currentAnimation === 'sayHi') {
      // Find greeting animation from model config
      animationToPlay = findAnimation(modelConfig.animations.greeting);
    } else if (currentAnimation === 'sitIdle') {
      // Find idle animation from model config
      animationToPlay = findAnimation(modelConfig.animations.idle);
    }

    // If specific animation not found, try to play the first available animation or fallback
    if (!animationToPlay && Object.keys(actions).length > 0) {
      animationToPlay = Object.keys(actions)[0];
    }

    if (animationToPlay && actions[animationToPlay]) {
      actions[animationToPlay].reset().fadeIn(0.5).play();

      // For jump animation, play once and reset
      if (currentAnimation === 'jump') {
        actions[animationToPlay].setLoop(THREE.LoopOnce, 1);
        actions[animationToPlay].clampWhenFinished = true;
      }
    }

    previousAnimation.current = currentAnimation;
  }, [currentAnimation, actions, modelConfig]);

  // Gentle rotation animation for idle state + smooth scale transition
  useFrame((state) => {
    if (group.current) {
      // Rotación suave en idle
      if (currentAnimation === 'sitIdle') {
        group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
      }

      // Transición suave de escala
      const scaleDiff = targetScale.current - currentScale.current;
      if (Math.abs(scaleDiff) > 0.001) {
        // Interpolación más rápida para cambios grandes
        const speed = Math.abs(scaleDiff) > 1 ? 0.15 : 0.05;
        currentScale.current += scaleDiff * speed;
      }

      // SIEMPRE aplicar la escala correcta y mantener la posición Y
      const finalScale = 0.5 * currentScale.current;
      group.current.scale.set(finalScale, finalScale, finalScale);
      group.current.position.y = -1; // SIEMPRE pegado al suelo
    }
  });

  return (
    <group ref={group} position={[0, -1, 0]}>
      <primitive object={scene} position={[0, 0, 0]} />
    </group>
  );
}

// Preload both models
useGLTF.preload('/models/avatar.glb');
useGLTF.preload('/models/rover.glb');

// Selector de entorno según el tamaño del avatar
function EnvironmentSelector() {
  const avatarScale = useAppStore((state) => state.avatarScale);

  // Si el avatar es >= 5.0 (500%), mostrar el espacio
  // Si es < 5.0, mostrar la selva
  if (avatarScale >= 5.0) {
    return <SpaceEnvironment />;
  }

  return <JungleEnvironment />;
}

export function Avatar3D() {
  const currentAnimation = useAppStore((state) => state.currentAnimation);
  const lastFeedbackMessage = useAppStore((state) => state.lastFeedbackMessage);
  const avatarScale = useAppStore((state) => state.avatarScale);
  const [showBubble, setShowBubble] = useState(false);
  const [bubbleMessage, setBubbleMessage] = useState('');
  const previousAnimation = useRef<string>('');
  const previousMessage = useRef<string>('');

  // Mostrar mensaje cuando cambia lastFeedbackMessage
  useEffect(() => {
    if (lastFeedbackMessage && lastFeedbackMessage !== previousMessage.current) {
      setBubbleMessage(lastFeedbackMessage);
      setShowBubble(true);
      previousMessage.current = lastFeedbackMessage;
    }
  }, [lastFeedbackMessage]);

  // Mantener compatibilidad con animaciones sin mensaje específico
  useEffect(() => {
    if (currentAnimation !== previousAnimation.current && currentAnimation !== 'sitIdle') {
      // Solo mostrar mensaje si no hay uno del feedback
      if (!lastFeedbackMessage) {
        let message = '';

        if (currentAnimation === 'jump') {
          message = '¡Bien hecho! 💪';
        } else if (currentAnimation === 'sayHi') {
          message = '¡Presente! 👋';
        }

        if (message) {
          setBubbleMessage(message);
          setShowBubble(true);
        }
      }

      previousAnimation.current = currentAnimation;
    }
  }, [currentAnimation, lastFeedbackMessage]);

  // Cambiar fondo según el tamaño del avatar
  const backgroundStyle = avatarScale >= 5.0
    ? 'linear-gradient(to bottom, #000033 0%, #000066 50%, #000099 100%)' // Espacio oscuro
    : 'linear-gradient(to bottom, #87ceeb 0%, #b8e6d5 50%, #90c695 100%)'; // Selva

  return (
    <div className="avatar-3d-container w-full h-full rounded-lg border-2 border-primary/30 backdrop-blur-sm relative overflow-hidden"
      style={{
        background: backgroundStyle,
        transition: 'background 2s ease-in-out' // Transición suave
      }}>
      <SpeechBubble
        message={bubbleMessage}
        show={showBubble}
        onAnimationComplete={() => setShowBubble(false)}
      />
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 1, 3]} />

        {/* Iluminación natural tipo selva */}
        <ambientLight intensity={0.6} color="#fff5e6" />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.5}
          color="#fffacd"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-3, 3, -3]} intensity={0.5} color="#90ee90" />
        <pointLight position={[3, 2, 3]} intensity={0.4} color="#98fb98" />
        <hemisphereLight
          intensity={0.5}
          color="#87ceeb"
          groundColor="#3a6b1f"
        />

        <Suspense fallback={null}>
          <EnvironmentSelector />
          <AvatarModel />
          <CameraController />
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  );
}
