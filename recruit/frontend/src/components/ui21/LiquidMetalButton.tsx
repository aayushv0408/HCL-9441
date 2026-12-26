import { liquidMetalFragmentShader, ShaderMount } from '@paper-design/shaders';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';

interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

/**
 * Adapted from 21st.dev @johuniq/liquid-metal-button (id: 10443).
 * Uses @paper-design/shaders WebGL liquidMetalFragmentShader with CSS metallic fallback.
 */
export function LiquidMetalButton({
  label = 'Get Started',
  onClick,
  type = 'button',
  disabled = false,
  icon,
  className = '',
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const shaderMount = useRef<any>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);

  useEffect(() => {
    const styleId = 'reshire-liquid-metal-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        .reshire-shader-container canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          inset: 0 !important;
          border-radius: 9999px !important;
        }
        @keyframes reshire-liquid-ripple {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0.7; }
          100% { transform: translate(-50%, -50%) scale(5); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    try {
      if (shaderRef.current) {
        shaderMount.current?.destroy?.();
        shaderMount.current = new ShaderMount(
          shaderRef.current,
          liquidMetalFragmentShader,
          {
            u_repetition: 4,
            u_softness: 0.5,
            u_shiftRed: 0.3,
            u_shiftBlue: 0.3,
            u_distortion: 0,
            u_contour: 0,
            u_angle: 45,
            u_scale: 8,
            u_shape: 1,
            u_offsetX: 0.1,
            u_offsetY: -0.1,
          },
          undefined,
          0.6
        );
      }
    } catch {
      // Graceful fallback to CSS metallic rim if WebGL context is unavailable
    }

    return () => {
      shaderMount.current?.destroy?.();
      shaderMount.current = null;
    };
  }, []);

  const handleMouseEnter = () => {
    if (disabled) return;
    setIsHovered(true);
    shaderMount.current?.setSpeed?.(1.1);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPressed(false);
    shaderMount.current?.setSpeed?.(0.6);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (shaderMount.current?.setSpeed) {
      shaderMount.current.setSpeed(2.4);
      setTimeout(() => {
        shaderMount.current?.setSpeed?.(isHovered ? 1.1 : 0.6);
      }, 300);
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const ripple = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        id: rippleId.current++,
      };
      setRipples((prev) => [...prev, ripple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 600);
    }

    onClick?.();
  };

  return (
    <div
      className={`relative inline-flex select-none ${disabled ? 'opacity-50 pointer-events-none' : ''} ${className}`}
      style={{ perspective: '900px' }}
    >
      {/* Metallic WebGL Rim Container */}
      <div
        className="relative rounded-full p-[2px] transition-transform duration-300"
        style={{
          transform: isPressed ? 'scale(0.97)' : isHovered ? 'scale(1.02)' : 'scale(1)',
          background: 'linear-gradient(120deg, #94a3b8, #ffffff, #38bdf8, #818cf8, #94a3b8)',
          boxShadow: isHovered
            ? '0 0 28px rgba(56, 189, 248, 0.38), 0 10px 25px rgba(0,0,0,0.45)'
            : '0 6px 20px rgba(0,0,0,0.45)',
        }}
      >
        <div
          ref={shaderRef}
          className="reshire-shader-container pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        />

        <button
          ref={buttonRef}
          type={type}
          disabled={disabled}
          onClick={handleClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          className="relative z-10 inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-zinc-800 via-zinc-950 to-black px-5 py-2.5 text-xs font-bold tracking-wide text-zinc-100 cursor-pointer"
        >
          {icon}
          <span>{label}</span>

          {ripples.map((ripple) => (
            <span
              key={ripple.id}
              style={{
                position: 'absolute',
                left: `${ripple.x}px`,
                top: `${ripple.y}px`,
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 70%)',
                pointerEvents: 'none',
                animation: 'reshire-liquid-ripple 0.6s ease-out',
              }}
            />
          ))}
        </button>
      </div>
    </div>
  );
}
