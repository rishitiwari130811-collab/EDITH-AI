import React, { useId } from 'react';

export type EdithCoreState = 'idle' | 'thinking' | 'responding' | 'listening' | 'error';

interface EdithCoreProps {
  state?: EdithCoreState;
  isThinking?: boolean;
  isListening?: boolean;
  isResponding?: boolean;
  hasError?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  className?: string;
  interactive?: boolean;
}

export const EdithCore: React.FC<EdithCoreProps> = ({
  state,
  isThinking = false,
  isListening = false,
  isResponding = false,
  hasError = false,
  size = 'lg',
  onClick,
  className = '',
  interactive = true,
}) => {
  const gradientId = useId();

  // Resolve effective visual state
  const effectiveState: EdithCoreState =
    state ||
    (hasError
      ? 'error'
      : isListening
      ? 'listening'
      : isThinking
      ? 'thinking'
      : isResponding
      ? 'responding'
      : 'idle');

  // Size mapping with mobile-friendly constraints
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-24 h-24 sm:w-28 sm:h-28',
    lg: 'w-40 h-40 sm:w-48 sm:h-48 md:w-52 md:h-52',
    xl: 'w-52 h-52 sm:w-64 sm:h-64',
  };

  const containerSize = sizeClasses[size] || sizeClasses.lg;

  return (
    <div
      onClick={interactive ? onClick : undefined}
      className={`relative flex items-center justify-center select-none ${containerSize} ${
        interactive ? 'cursor-pointer group' : ''
      } ${className}`}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={`EDITH Holographic Core — State: ${effectiveState}`}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* 1. Deep Atmospheric Outer Volumetric Bloom */}
      <div
        className={`absolute inset-[-15%] rounded-full pointer-events-none transition-all duration-700 blur-2xl sm:blur-3xl ${
          effectiveState === 'thinking'
            ? 'bg-gradient-to-tr from-cyan-400/35 via-blue-500/45 to-amber-400/25 scale-110 opacity-90 animate-pulse'
            : effectiveState === 'listening'
            ? 'bg-gradient-to-tr from-amber-400/40 via-cyan-400/35 to-rose-500/30 scale-115 opacity-90 animate-pulse'
            : effectiveState === 'responding'
            ? 'bg-gradient-to-tr from-cyan-300/40 via-teal-400/40 to-blue-600/30 scale-105 opacity-85'
            : effectiveState === 'error'
            ? 'bg-gradient-to-tr from-rose-500/35 via-amber-600/30 to-red-700/25 opacity-70'
            : 'bg-gradient-to-tr from-cyan-500/20 via-blue-600/25 to-amber-500/15 opacity-60 group-hover:opacity-85 transition-opacity'
        }`}
      />

      {/* 2. Secondary Ambient Aura with subtle warm amber highlight */}
      <div
        className={`absolute inset-0 rounded-full pointer-events-none transition-all duration-500 blur-xl ${
          effectiveState === 'listening'
            ? 'bg-amber-400/20 scale-105'
            : effectiveState === 'thinking'
            ? 'bg-cyan-400/25 scale-105'
            : 'bg-cyan-500/15 group-hover:bg-cyan-400/25'
        }`}
      />

      {/* 3. 3D Orbital Rings (Thin, luminous perspective rings) */}
      <div className="absolute inset-[-10%] pointer-events-none flex items-center justify-center">
        {/* Orbital Ring 1: Cyan Horizontal Tilt */}
        <div
          className={`absolute inset-0 rounded-full border border-cyan-400/30 transition-transform duration-1000 ${
            effectiveState === 'thinking'
              ? 'animate-spin'
              : effectiveState === 'listening'
              ? 'animate-pulse'
              : 'group-hover:scale-105'
          }`}
          style={{
            transform: 'rotateX(72deg) rotateY(15deg)',
            borderWidth: '1px',
            boxShadow: '0 0 12px rgba(6, 182, 212, 0.25)',
          }}
        >
          {/* Luminous orbital bead */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#38bdf8]" />
        </div>

        {/* Orbital Ring 2: Amber Diagonal Tilt */}
        <div
          className={`absolute inset-1 rounded-full border border-amber-400/25 transition-transform duration-1000 ${
            effectiveState === 'thinking'
              ? 'animate-spin'
              : effectiveState === 'listening'
              ? 'animate-pulse'
              : ''
          }`}
          style={{
            transform: 'rotateX(55deg) rotateY(-40deg)',
            borderWidth: '1px',
            animationDirection: 'reverse',
            animationDuration: effectiveState === 'thinking' ? '4s' : '18s',
          }}
        >
          {/* Amber orbital node */}
          <div className="absolute bottom-0 right-1/4 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#f59e0b]" />
        </div>
      </div>

      {/* 4. The Central Volumetric 3D Glass Sphere */}
      <div
        className={`relative w-full h-full rounded-full overflow-hidden transition-all duration-500 backdrop-blur-md ${
          effectiveState === 'thinking'
            ? 'scale-105 shadow-[inset_0_0_25px_rgba(56,189,248,0.6),0_0_40px_rgba(37,99,235,0.5)]'
            : effectiveState === 'listening'
            ? 'scale-105 shadow-[inset_0_0_25px_rgba(251,191,36,0.5),0_0_40px_rgba(245,158,11,0.4)]'
            : 'shadow-[inset_0_0_20px_rgba(56,189,248,0.4),0_0_35px_rgba(14,165,233,0.25)] group-hover:scale-105'
        }`}
        style={{
          border: '1px solid rgba(56, 189, 248, 0.35)',
          background:
            'radial-gradient(circle at 35% 30%, rgba(15, 23, 42, 0.95) 0%, rgba(8, 14, 28, 0.98) 60%, rgba(2, 6, 17, 1) 100%)',
        }}
      >
        {/* Layer A: Swirling Celestial Cyan-Teal Conic Plasma */}
        <div
          className={`absolute -inset-[20%] rounded-full opacity-85 pointer-events-none mix-blend-screen transition-opacity ${
            effectiveState === 'thinking' ? 'animate-spin' : 'animate-orb-swirl'
          }`}
          style={{
            background:
              'conic-gradient(from 180deg at 50% 50%, rgba(6,182,212,0) 0deg, rgba(6,182,212,0.85) 120deg, rgba(59,130,246,0.9) 210deg, rgba(245,158,11,0.65) 280deg, rgba(6,182,212,0) 360deg)',
            filter: 'blur(10px)',
            animationDuration: effectiveState === 'thinking' ? '3s' : '14s',
          }}
        />

        {/* Layer B: Counter-Swirling Luminous Core Flare */}
        <div
          className={`absolute -inset-[15%] rounded-full opacity-75 pointer-events-none mix-blend-screen ${
            effectiveState === 'thinking' ? 'animate-spin' : 'animate-orb-swirl-rev'
          }`}
          style={{
            background:
              effectiveState === 'listening'
                ? 'radial-gradient(ellipse at 65% 55%, rgba(251,191,36,0.9) 0%, rgba(236,72,153,0.5) 45%, transparent 75%)'
                : 'radial-gradient(ellipse at 65% 55%, rgba(34,211,238,0.9) 0%, rgba(37,99,235,0.6) 45%, transparent 75%)',
            filter: 'blur(8px)',
            animationDuration: effectiveState === 'thinking' ? '4s' : '16s',
          }}
        />

        {/* Layer C: Luminous Internal Singularity Center */}
        <div
          className={`absolute inset-[24%] rounded-full blur-[5px] mix-blend-screen transition-all duration-500 ${
            effectiveState === 'listening'
              ? 'bg-gradient-to-tr from-amber-300 via-rose-400 to-cyan-300 opacity-90'
              : effectiveState === 'thinking'
              ? 'bg-gradient-to-tr from-cyan-200 via-sky-300 to-blue-500 opacity-100 scale-110'
              : 'bg-gradient-to-tr from-cyan-300/80 via-sky-400/90 to-blue-600/70 opacity-80'
          }`}
        />

        {/* Layer D: Glass Specular Crescent Reflection (top-left 3D curvature) */}
        <div
          className="absolute top-[8%] left-[14%] w-[48%] h-[30%] rounded-full pointer-events-none -rotate-25"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, rgba(186, 230, 253, 0.2) 60%, transparent 100%)',
            filter: 'blur(1.5px)',
          }}
        />

        {/* Layer E: Warm Amber Rim Reflection (bottom-right 3D edge light) */}
        <div
          className="absolute bottom-[6%] right-[10%] w-[38%] h-[22%] rounded-full pointer-events-none rotate-15"
          style={{
            background:
              'linear-gradient(0deg, rgba(245, 158, 11, 0.45) 0%, rgba(251, 191, 36, 0.1) 70%, transparent 100%)',
            filter: 'blur(3.5px)',
          }}
        />

        {/* Layer F: Micro Sparkle Particle (Sparse Floating Node) */}
        <div className="absolute top-[38%] right-[28%] w-1 h-1 rounded-full bg-white shadow-[0_0_4px_#ffffff] animate-ping opacity-60 pointer-events-none" />
      </div>

      {/* 5. Waveform Pulse Rings during Thinking or Listening */}
      {(effectiveState === 'thinking' || effectiveState === 'listening') && (
        <>
          <div
            className={`absolute inset-[-8%] rounded-full border pointer-events-none animate-ping opacity-35 ${
              effectiveState === 'listening' ? 'border-amber-400' : 'border-cyan-400'
            }`}
          />
          <div
            className={`absolute inset-[-16%] rounded-full border pointer-events-none animate-ping opacity-20 delay-150 ${
              effectiveState === 'listening' ? 'border-amber-400' : 'border-cyan-400'
            }`}
          />
        </>
      )}
    </div>
  );
};

// Backwards-compatible alias for existing components
export const AIOrb = EdithCore;
