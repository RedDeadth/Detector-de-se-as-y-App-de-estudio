// Efecto de brillo amarillo al crecer
export const triggerGrowthGlow = () => {
  const duration = 1500;
  const particleCount = 50;
  
  for (let i = 0; i < particleCount; i++) {
    setTimeout(() => {
      createGlowParticle();
    }, (i * duration) / particleCount);
  }
};

function createGlowParticle() {
  const particle = document.createElement('div');
  
  // Posición aleatoria alrededor del centro
  const startX = window.innerWidth / 2 + (Math.random() - 0.5) * 400;
  const startY = window.innerHeight / 2 + (Math.random() - 0.5) * 400;
  
  particle.style.position = 'fixed';
  particle.style.left = startX + 'px';
  particle.style.top = startY + 'px';
  particle.style.width = (Math.random() * 8 + 4) + 'px';
  particle.style.height = particle.style.width;
  particle.style.borderRadius = '50%';
  particle.style.background = `radial-gradient(circle, #ffd700, #ffed4e)`;
  particle.style.boxShadow = '0 0 20px #ffd700, 0 0 40px #ffed4e';
  particle.style.pointerEvents = 'none';
  particle.style.zIndex = '9999';
  particle.style.opacity = '1';
  
  document.body.appendChild(particle);
  
  // Animación
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * 150 + 50;
  const endX = startX + Math.cos(angle) * distance;
  const endY = startY + Math.sin(angle) * distance - 100; // Hacia arriba
  
  const animation = particle.animate([
    { 
      transform: 'translate(0, 0) scale(1)',
      opacity: 1
    },
    { 
      transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0)`,
      opacity: 0
    }
  ], {
    duration: 1500,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  });
  
  animation.onfinish = () => {
    particle.remove();
  };
}

// Efecto de explosión de partículas negras al decrecer
export const triggerShrinkExplosion = () => {
  const particleCount = 80;
  
  for (let i = 0; i < particleCount; i++) {
    createShrinkParticle();
  }
};

function createShrinkParticle() {
  const particle = document.createElement('div');
  
  // Posición central
  const startX = window.innerWidth / 2;
  const startY = window.innerHeight / 2;
  
  // Tamaño aleatorio grande
  const size = Math.random() * 20 + 10;
  
  particle.style.position = 'fixed';
  particle.style.left = startX + 'px';
  particle.style.top = startY + 'px';
  particle.style.width = size + 'px';
  particle.style.height = size + 'px';
  particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%'; // Círculos y cuadrados
  
  // Colores oscuros variados
  const colors = [
    '#1a1a1a',
    '#2d2d2d',
    '#404040',
    '#0f0f0f',
    '#262626'
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  particle.style.background = color;
  particle.style.boxShadow = `0 0 10px ${color}`;
  particle.style.pointerEvents = 'none';
  particle.style.zIndex = '9999';
  particle.style.opacity = '1';
  
  document.body.appendChild(particle);
  
  // Explosión en todas direcciones
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * 300 + 100;
  const endX = startX + Math.cos(angle) * distance;
  const endY = startY + Math.sin(angle) * distance;
  
  // Rotación aleatoria
  const rotation = Math.random() * 720 - 360;
  
  const animation = particle.animate([
    { 
      transform: 'translate(-50%, -50%) scale(1) rotate(0deg)',
      opacity: 1
    },
    { 
      transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0.5) rotate(${rotation}deg)`,
      opacity: 0.5
    },
    { 
      transform: `translate(${endX - startX}px, ${endY - startY + 100}px) scale(0) rotate(${rotation}deg)`,
      opacity: 0
    }
  ], {
    duration: 1200,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  });
  
  animation.onfinish = () => {
    particle.remove();
  };
}

// Efecto de pulso de luz al crecer (adicional)
export const triggerGrowthPulse = () => {
  const pulse = document.createElement('div');
  
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  
  pulse.style.position = 'fixed';
  pulse.style.left = centerX + 'px';
  pulse.style.top = centerY + 'px';
  pulse.style.width = '100px';
  pulse.style.height = '100px';
  pulse.style.borderRadius = '50%';
  pulse.style.background = 'radial-gradient(circle, rgba(255, 215, 0, 0.6), transparent)';
  pulse.style.pointerEvents = 'none';
  pulse.style.zIndex = '9998';
  pulse.style.transform = 'translate(-50%, -50%)';
  
  document.body.appendChild(pulse);
  
  const animation = pulse.animate([
    { 
      transform: 'translate(-50%, -50%) scale(0)',
      opacity: 0.8
    },
    { 
      transform: 'translate(-50%, -50%) scale(4)',
      opacity: 0
    }
  ], {
    duration: 800,
    easing: 'ease-out'
  });
  
  animation.onfinish = () => {
    pulse.remove();
  };
};
