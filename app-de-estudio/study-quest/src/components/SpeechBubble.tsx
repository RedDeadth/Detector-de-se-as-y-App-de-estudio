import { useEffect, useState } from 'react';

interface SpeechBubbleProps {
  message: string;
  show: boolean;
  onAnimationComplete?: () => void;
}

export function SpeechBubble({ message, show, onAnimationComplete }: SpeechBubbleProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Efecto typewriter - escribir letra por letra
  useEffect(() => {
    if (show && currentIndex < message.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + message[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 50); // 50ms por letra (ajustable)
      
      return () => clearTimeout(timeout);
    }
  }, [show, currentIndex, message]);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setIsAnimating(true);
      setDisplayedText('');
      setCurrentIndex(0);
      
      // Calcular duración basada en longitud del mensaje
      const typingDuration = message.length * 50; // 50ms por letra
      const displayDuration = 2000; // 2 segundos después de terminar de escribir
      const totalDuration = typingDuration + displayDuration;
      
      // Animation complete after typing + display time
      const timer = setTimeout(() => {
        setIsAnimating(false);
        setTimeout(() => {
          setIsVisible(false);
          onAnimationComplete?.();
        }, 500);
      }, totalDuration);
      
      return () => clearTimeout(timer);
    }
  }, [show, message, onAnimationComplete]);

  if (!isVisible) return null;

  return (
    <div 
      className={`
        absolute top-4 left-1/2 -translate-x-1/2 z-10 
        transition-all duration-500 ease-out
        ${isAnimating 
          ? 'opacity-100 scale-100 translate-y-0' 
          : 'opacity-0 scale-95 -translate-y-2'
        }
      `}
      style={{
        animation: isAnimating ? 'unfold 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none'
      }}
    >
      <div 
        className="relative rounded-2xl px-6 py-4 shadow-2xl border-4 max-w-[280px]"
        style={{
          background: 'linear-gradient(135deg, #f4e8d0 0%, #f9f3e3 50%, #f0e4c8 100%)',
          borderColor: '#8b6f47',
          boxShadow: '0 8px 16px rgba(139, 111, 71, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
        }}
      >
        {/* Texture overlay for aged paper effect */}
        <div 
          className="absolute inset-0 rounded-2xl opacity-20 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")`,
          }}
        />
        
        <p 
          className="font-bold text-sm text-center relative z-10"
          style={{ 
            color: '#5a4a3a',
            textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)',
            fontFamily: 'Georgia, serif'
          }}
        >
          {displayedText}
          {currentIndex < message.length && (
            <span 
              className="inline-block w-[2px] h-[1em] bg-current ml-[2px] animate-pulse"
              style={{ verticalAlign: 'middle' }}
            />
          )}
        </p>
        
        {/* Speech bubble tail */}
        <div 
          className="absolute -bottom-4 left-1/2 -translate-x-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: '16px solid transparent',
            borderRight: '16px solid transparent',
            borderTop: '16px solid #8b6f47',
          }}
        />
        <div 
          className="absolute -bottom-3 left-1/2 -translate-x-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: '14px solid transparent',
            borderRight: '14px solid transparent',
            borderTop: '14px solid #f4e8d0',
          }}
        />
      </div>
    </div>
  );
}
