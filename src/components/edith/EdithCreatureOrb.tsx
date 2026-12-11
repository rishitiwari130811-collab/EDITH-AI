import React, { useId } from 'react';
import { EdithOrbExpressionState } from '../../utils/edithCreatureOrbEngine';
import { useEdithAnimation } from '../../hooks/useEdithAnimation';

export type OrbGlowLevel = 'off' | 'subtle' | 'balanced';

export interface EdithCreatureOrbProps {
  state: EdithOrbExpressionState;
  size?: 'compact' | 'floating' | 'panel' | 'stage' | 'large';
  customScale?: number;
  glowLevel?: OrbGlowLevel;
  gazeOffset?: { dx: number; dy: number };
  speechAmplitude?: number;
  playfulMovementEnabled?: boolean;
  pauseParticles?: boolean;
  reducedMotion?: boolean;
  isLongPressDragActive?: boolean;
  showFloorShadow?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<EdithCreatureOrbProps['size']>, number> = {
  compact: 42,
  floating: 68,
  panel: 88,
  stage: 124,
  large: 152,
};

export const EdithCreatureOrb: React.FC<EdithCreatureOrbProps> = ({
  state,
  size = 'floating',
  customScale = 1,
  glowLevel = 'subtle',
  gazeOffset = { dx: 0, dy: 0 },
  speechAmplitude = 0,
  playfulMovementEnabled = true,
  reducedMotion = false,
  isLongPressDragActive = false,
  showFloorShadow,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const basePixelSize = SIZE_MAP[size];
  const clampedScale = Math.max(0.65, Math.min(1.5, customScale));
  const pixelSize = Math.round(basePixelSize * clampedScale);

  const renderFloorShadow =
    showFloorShadow ?? (size === 'floating' || size === 'stage' || size === 'large');

  const {
    orbSpec: spec,
    isBlinking,
    isTransitioningExpression,
    effectiveGaze,
    speakingPulse,
    getOrbStyle,
  } = useEdithAnimation({
    controlledState: state,
    playfulMovementEnabled,
    reducedMotion,
    speechAmplitude,
    isLongPressDragActive,
    pixelSize,
    externalGazeOffset: gazeOffset,
  });

  const leftEyeHeight = isBlinking
    ? 2.2
    : spec.eyes.leftHeight * (1 + speakingPulse * 0.2);
  const rightEyeHeight = isBlinking
    ? 2.2
    : spec.eyes.rightHeight * (1 + speakingPulse * 0.2);

  // Foreground 3D Parallax for Eyes on the curved sphere surface
  const eyeCenterX = 48.5 + effectiveGaze.dx * 1.1;
  const eyeCenterY = 47.5 + spec.eyes.verticalOffsetPx + effectiveGaze.dy * 1.05;
  const halfGap = spec.eyes.horizontalSpacingPx / 2;

  const leftEyeX = eyeCenterX - halfGap - spec.eyes.leftWidth / 2;
  const leftEyeY = eyeCenterY - leftEyeHeight / 2;
  const rightEyeX = eyeCenterX + halfGap - spec.eyes.rightWidth / 2;
  const rightEyeY = eyeCenterY - rightEyeHeight / 2;

  // Subsurface 3D Parallax offsets for true spherical depth
  const innerCoreOffsetX = 50 + effectiveGaze.dx * 0.42;
  const innerCoreOffsetY = 50 + effectiveGaze.dy * 0.42;
  const specularHighlightX = 38 - effectiveGaze.dx * 0.28;
  const specularHighlightY = 31 - effectiveGaze.dy * 0.28;

  const orbStyle = getOrbStyle();
  const isHappyArc = spec.eyes.archMode === 'happy_arc' && !isBlinking;
  const isSleepingArc = spec.eyes.archMode === 'sleeping_closed';
  const showCapsuleEyes = !isHappyArc && !isSleepingArc;

  const glowMultiplier =
    glowLevel === 'off' ? 0 : glowLevel === 'subtle' ? 0.35 : 0.7;

  return (
    <div
      data-testid="edith-creature-orb"
      data-orb-state={state}
      data-orb-3d="true"
      data-glow-level={glowLevel}
      data-transitioning={isTransitioningExpression ? 'true' : 'false'}
      data-playful-enabled={playfulMovementEnabled ? 'true' : 'false'}
      style={{
        ...orbStyle,
        filter: 'none',
        transformStyle: 'preserve-3d',
        transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
    >
      {/* Sleek Low-Glow 3D Titanium-Obsidian Glass Sphere SVG */}
      <svg
        viewBox="0 0 100 104"
        className="w-full h-full overflow-visible"
        aria-label={`EDITH 3D Orb Companion (${spec.label})`}
      >
        <defs>
          {/* 1. Primary 3D Obsidian-Sapphire Sphere Base with Deep Spherical Falloff */}
          <radialGradient
            id={`orb-body-${uid}`}
            cx="34%"
            cy="28%"
            r="72%"
            fx="28%"
            fy="24%"
          >
            <stop
              offset="0%"
              stopColor={spec.bodyGradient.topLeftElectricBlue}
              stopOpacity="0.92"
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop
              offset="34%"
              stopColor={spec.bodyGradient.midIndigoViolet}
              stopOpacity="0.95"
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop
              offset="72%"
              stopColor={spec.bodyGradient.deepPurpleCore}
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop offset="92%" stopColor="#050811" />
            <stop offset="100%" stopColor="#020409" />
          </radialGradient>

          {/* 2. Subsurface 3D Inner Depth Core (Moves with Parallax) */}
          <radialGradient id={`orb-subsurface-core-${uid}`} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={spec.rimColors.outerCyan}
              stopOpacity={0.28 * glowMultiplier + 0.08}
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop
              offset="55%"
              stopColor={spec.bodyGradient.bottomRightMagentaGlow}
              stopOpacity={0.22 * glowMultiplier + 0.06}
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          {/* 3. Subtle Bottom-Right Rim Bounce Light */}
          <radialGradient id={`orb-inner-bounce-${uid}`} cx="76%" cy="78%" r="52%">
            <stop
              offset="0%"
              stopColor={spec.bodyGradient.bottomRightMagentaGlow}
              stopOpacity="0.48"
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop
              offset="55%"
              stopColor={spec.bodyGradient.midIndigoViolet}
              stopOpacity="0.16"
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          {/* 4. Precision Metallic-Glass 3D Rim Gradient */}
          <linearGradient id={`orb-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.88" />
            <stop
              offset="45%"
              stopColor={spec.rimColors.outerViolet}
              stopOpacity="0.65"
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop
              offset="82%"
              stopColor={spec.rimColors.outerCyan}
              stopOpacity="0.78"
              style={{ transition: 'stop-color 460ms ease' }}
            />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.9" />
          </linearGradient>

          {/* 5. Top-Left 3D Curved Glass Dome Specular Highlight */}
          <linearGradient id={`orb-glass-shine-${uid}`} x1="15%" y1="6%" x2="64%" y2="58%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
            <stop offset="38%" stopColor="#BAE6FD" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* 6. Soft Contact Shadow Underneath Sphere */}
          <radialGradient id={`orb-floor-shadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#020617" stopOpacity="0.55" />
            <stop
              offset="55%"
              stopColor={spec.bodyGradient.midIndigoViolet}
              stopOpacity={0.18 * glowMultiplier}
            />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft 3D Contact Shadow Underneath the Sphere */}
        {renderFloorShadow && (
          <ellipse
            cx={50 + effectiveGaze.dx * 0.2}
            cy="94"
            rx={isTransitioningExpression ? 23 : 21}
            ry="4"
            fill={`url(#orb-floor-shadow-${uid})`}
            style={{
              transition:
                'cx 340ms ease-out, rx 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
            }}
            opacity={state === 'SLEEPING' ? 0.35 : 0.72}
          />
        )}

        {/* Optional Subtle Rim Halo (Only when glowLevel !== 'off') */}
        {glowMultiplier > 0 && (
          <circle
            cx="50"
            cy="48"
            r="37.2"
            fill="none"
            stroke={spec.rimColors.outerCyan}
            strokeWidth="1.2"
            opacity={0.28 * glowMultiplier}
            style={{ transition: 'all 460ms ease' }}
          />
        )}

        {/* Core 3D Volumetric Sphere Body */}
        <circle cx="50" cy="48" r="36" fill={`url(#orb-body-${uid})`} />

        {/* Subsurface Parallax Core (Creates clean 3D interior depth without bloom) */}
        <circle
          cx={innerCoreOffsetX}
          cy={innerCoreOffsetY}
          r={21 + speakingPulse * 3.5}
          fill={`url(#orb-subsurface-core-${uid})`}
          style={{
            transition: 'cx 280ms ease-out, cy 280ms ease-out, r 240ms ease-out',
          }}
        />

        {/* Internal Bottom-Right Volumetric Bounce Light */}
        <circle cx="50" cy="48" r="36" fill={`url(#orb-inner-bounce-${uid})`} />

        {/* Top-Left 3D Curved Glass Specular Reflection */}
        <ellipse
          cx={specularHighlightX}
          cy={specularHighlightY}
          rx="20.5"
          ry="12.2"
          transform={`rotate(-20 ${specularHighlightX} ${specularHighlightY})`}
          fill={`url(#orb-glass-shine-${uid})`}
          style={{
            transition: 'cx 280ms ease-out, cy 280ms ease-out',
          }}
        />
        {/* Crisp 3D Lens Pinpoint Highlight */}
        <ellipse
          cx={specularHighlightX - 7.5}
          cy={specularHighlightY - 3.5}
          rx="3.6"
          ry="1.9"
          transform={`rotate(-28 ${specularHighlightX - 7.5} ${specularHighlightY - 3.5})`}
          fill="#FFFFFF"
          opacity="0.65"
          style={{
            transition: 'cx 280ms ease-out, cy 280ms ease-out',
          }}
        />

        {/* Precision 3D Outer Fresnel Bevel Rim */}
        <circle
          cx="50"
          cy="48"
          r="35.6"
          fill="none"
          stroke={`url(#orb-rim-${uid})`}
          strokeWidth="2.2"
          opacity={spec.rimColors.rimOpacity}
          style={{ transition: 'opacity 420ms ease' }}
        />
        {/* Inner 3D Glass Bevel Ring */}
        <circle
          cx="50"
          cy="48"
          r="33.8"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="0.55"
          opacity="0.24"
        />

        {/* Two Crisp Expressive Eyes — Mutually Exclusive Geometry (Zero Overlap / Zero Muddy Blur) */}
        {showCapsuleEyes && (
          <g>
            {/* Left Crisp Capsule Eye */}
            <rect
              x={leftEyeX}
              y={leftEyeY}
              width={spec.eyes.leftWidth}
              height={leftEyeHeight}
              rx={Math.min(spec.eyes.borderRadius, leftEyeHeight / 2)}
              fill={state === 'ERROR' ? '#FFE4E6' : '#F8FAFC'}
              transform={`rotate(${spec.eyes.leftTiltDeg} ${
                leftEyeX + spec.eyes.leftWidth / 2
              } ${leftEyeY + leftEyeHeight / 2})`}
              style={{
                transition:
                  'x 260ms cubic-bezier(0.22, 1, 0.36, 1), y 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 180ms cubic-bezier(0.22, 1, 0.36, 1), rx 220ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            {/* Right Crisp Capsule Eye */}
            <rect
              x={rightEyeX}
              y={rightEyeY}
              width={spec.eyes.rightWidth}
              height={rightEyeHeight}
              rx={Math.min(spec.eyes.borderRadius, rightEyeHeight / 2)}
              fill={state === 'ERROR' ? '#FFE4E6' : '#F8FAFC'}
              transform={`rotate(${spec.eyes.rightTiltDeg} ${
                rightEyeX + spec.eyes.rightWidth / 2
              } ${rightEyeY + rightEyeHeight / 2})`}
              style={{
                transition:
                  'x 260ms cubic-bezier(0.22, 1, 0.36, 1), y 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 180ms cubic-bezier(0.22, 1, 0.36, 1), rx 220ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </g>
        )}

        {isHappyArc && (
          <g>
            <path
              d={`M ${leftEyeX} ${eyeCenterY + 2.5} Q ${
                leftEyeX + spec.eyes.leftWidth / 2
              } ${eyeCenterY - 11} ${leftEyeX + spec.eyes.leftWidth} ${
                eyeCenterY + 2.5
              }`}
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d={`M ${rightEyeX} ${eyeCenterY + 2.5} Q ${
                rightEyeX + spec.eyes.rightWidth / 2
              } ${eyeCenterY - 11} ${rightEyeX + spec.eyes.rightWidth} ${
                eyeCenterY + 2.5
              }`}
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {isSleepingArc && (
          <g>
            <path
              d={`M ${leftEyeX} ${eyeCenterY} Q ${
                leftEyeX + spec.eyes.leftWidth / 2
              } ${eyeCenterY + 4.5} ${leftEyeX + spec.eyes.leftWidth} ${eyeCenterY}`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d={`M ${rightEyeX} ${eyeCenterY} Q ${
                rightEyeX + spec.eyes.rightWidth / 2
              } ${eyeCenterY + 4.5} ${rightEyeX + spec.eyes.rightWidth} ${eyeCenterY}`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
