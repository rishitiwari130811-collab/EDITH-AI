import React from 'react';
import { ApexExerciseGuide } from '../../data/apexData';

interface GymModel3DProps {
  pose: ApexExerciseGuide['poseSilhouette'];
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Sculpted 3D Volumetric Articulated Gym Mannequin
 * Renders a 3D-shaded humanoid athlete with volumetric capsule limbs,
 * torso musculature, 3D isometric gym equipment, floor shadow, and specular PBR gradients.
 */
export const GymModel3D: React.FC<GymModel3DProps> = ({ pose, size = 'md' }) => {
  const dimensions =
    size === 'lg'
      ? 'w-32 h-24 sm:w-36 sm:h-28'
      : size === 'sm'
      ? 'w-20 h-16'
      : 'w-24 h-20 sm:w-28 sm:h-22';

  return (
    <div
      className={`${dimensions} shrink-0 relative rounded-2xl bg-gradient-to-br from-[#F3EFFF] via-white to-[#E6FFFA] border border-[#D8CEF8] shadow-[inset_0_2px_8px_rgba(255,255,255,0.9),0_6px_16px_rgba(120,87,222,0.16)] overflow-hidden flex items-center justify-center select-none`}
      aria-label={`3D gym model demonstrating ${pose} exercise`}
    >
      {/* Subtle 3D Studio Ambient Halo */}
      <div className="pointer-events-none absolute -top-4 -left-4 w-16 h-16 rounded-full bg-[#B9A4F5]/35 blur-md" />
      <div className="pointer-events-none absolute -bottom-4 -right-4 w-16 h-16 rounded-full bg-[#28C8E8]/25 blur-md" />

      {/* 3D Badge */}
      <span className="absolute top-1 right-1.5 text-[8px] font-mono font-extrabold uppercase tracking-wider px-1.5 py-0.2 rounded-md bg-white/85 text-[#7857DE] border border-[#D8CEF8] shadow-2xs">
        3D
      </span>

      <svg viewBox="0 0 140 105" className="w-full h-full overflow-visible">
        <defs>
          {/* 3D Sculpted Chrome-Lavender Body Gradient (Primary Limbs & Torso) */}
          <linearGradient id="limb3D" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#C8B6FF" />
            <stop offset="70%" stopColor="#7857DE" />
            <stop offset="100%" stopColor="#3B2378" />
          </linearGradient>

          {/* 3D Torso Armor / Musculature Gradient */}
          <linearGradient id="torso3D" x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#F5EFFF" />
            <stop offset="35%" stopColor="#9D7BF0" />
            <stop offset="75%" stopColor="#5B37B8" />
            <stop offset="100%" stopColor="#2A1663" />
          </linearGradient>

          {/* 3D Active Target Muscle Highlight (Holographic Cyan-Mint) */}
          <linearGradient id="muscleActive3D" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="40%" stopColor="#28C8E8" />
            <stop offset="85%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          {/* 3D Head Sphere Radial Specular Shading */}
          <radialGradient id="headSphere3D" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#D8CEF8" />
            <stop offset="75%" stopColor="#7857DE" />
            <stop offset="100%" stopColor="#311B6B" />
          </radialGradient>

          {/* 3D Joint Sphere Radial Shading */}
          <radialGradient id="jointSphere3D" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#67E8F9" />
            <stop offset="100%" stopColor="#0E7490" />
          </radialGradient>

          {/* 3D Metallic Gym Rig / Bar Gradient */}
          <linearGradient id="steelBar3D" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="40%" stopColor="#F8FAFC" />
            <stop offset="80%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          {/* 3D Isometric Studio Platform Gradient */}
          <linearGradient id="platform3D" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EDE7FF" />
            <stop offset="50%" stopColor="#D8CEF8" />
            <stop offset="100%" stopColor="#B9A4F5" />
          </linearGradient>

          {/* Soft 3D Floor Shadow */}
          <radialGradient id="floorShadow3D" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(67, 40, 140, 0.35)" />
            <stop offset="65%" stopColor="rgba(67, 40, 140, 0.12)" />
            <stop offset="100%" stopColor="rgba(67, 40, 140, 0)" />
          </radialGradient>
        </defs>

        {/* 3D ISOMETRIC GYM PLATFORM BASE */}
        <polygon
          points="70,74 128,86 70,99 12,86"
          fill="url(#platform3D)"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <polygon
          points="12,86 70,99 70,103 12,90"
          fill="#9F85E8"
        />
        <polygon
          points="128,86 70,99 70,103 128,90"
          fill="#7857DE"
        />

        {/* Ambient Floor Shadow Under Mannequin */}
        <ellipse cx="70" cy="87" rx="36" ry="6.5" fill="url(#floorShadow3D)" />

        {/* ============================================================
            POSE 1: PULLUP (3D Overhead Pull-Up Rig + Sculpted Back/Lats)
           ============================================================ */}
        {pose === 'pullup' && (
          <g>
            {/* 3D Pull-Up Rig Uprights */}
            <line x1="30" y1="86" x2="30" y2="14" stroke="url(#steelBar3D)" strokeWidth="4" strokeLinecap="round" />
            <line x1="110" y1="86" x2="110" y2="14" stroke="url(#steelBar3D)" strokeWidth="4" strokeLinecap="round" />
            {/* 3D Horizontal Beam */}
            <line x1="24" y1="15" x2="116" y2="15" stroke="url(#steelBar3D)" strokeWidth="4.5" strokeLinecap="round" />

            {/* Animated 3D Mannequin Pulling Up */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 0,-5; 0,0"
                dur="2.4s"
                repeatCount="indefinite"
              />
              {/* Forearms gripping bar */}
              <line x1="47" y1="15" x2="43" y2="30" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="93" y1="15" x2="97" y2="30" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />
              {/* 3D Grip Gloves */}
              <circle cx="47" cy="15" r="3.2" fill="url(#jointSphere3D)" />
              <circle cx="93" cy="15" r="3.2" fill="url(#jointSphere3D)" />
              {/* Elbows */}
              <circle cx="43" cy="30" r="3.5" fill="url(#jointSphere3D)" />
              <circle cx="97" cy="30" r="3.5" fill="url(#jointSphere3D)" />
              {/* Biceps / Upper Arms (Active Cyan Muscle) */}
              <line x1="43" y1="30" x2="57" y2="32" stroke="url(#muscleActive3D)" strokeWidth="6.5" strokeLinecap="round" />
              <line x1="97" y1="30" x2="83" y2="32" stroke="url(#muscleActive3D)" strokeWidth="6.5" strokeLinecap="round" />
              {/* 3D Deltoid Shoulder Spheres */}
              <circle cx="57" cy="32" r="4.8" fill="url(#muscleActive3D)" />
              <circle cx="83" cy="32" r="4.8" fill="url(#muscleActive3D)" />
              {/* 3D V-Taper Lat & Torso Sculpt */}
              <path
                d="M 56 30 L 84 30 L 77 54 L 63 54 Z"
                fill="url(#muscleActive3D)"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              {/* Specular Spine Highlight */}
              <line x1="70" y1="32" x2="70" y2="52" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" />
              {/* 3D Pelvis / Core Capsule */}
              <rect x="62" y="52" width="16" height="8" rx="4" fill="url(#torso3D)" />
              {/* 3D Thighs */}
              <line x1="65" y1="58" x2="64" y2="73" stroke="url(#limb3D)" strokeWidth="6.5" strokeLinecap="round" />
              <line x1="75" y1="58" x2="76" y2="73" stroke="url(#limb3D)" strokeWidth="6.5" strokeLinecap="round" />
              {/* Knee Joints */}
              <circle cx="64" cy="73" r="3.2" fill="url(#jointSphere3D)" />
              <circle cx="76" cy="73" r="3.2" fill="url(#jointSphere3D)" />
              {/* 3D Calves */}
              <line x1="64" y1="73" x2="65" y2="85" stroke="url(#limb3D)" strokeWidth="5" strokeLinecap="round" />
              <line x1="76" y1="73" x2="75" y2="85" stroke="url(#limb3D)" strokeWidth="5" strokeLinecap="round" />
              {/* 3D Sculpted Head & Neck */}
              <circle cx="70" cy="20" r="7.5" fill="url(#headSphere3D)" />
              <ellipse cx="67.5" cy="17.5" rx="2.5" ry="1.5" fill="rgba(255,255,255,0.65)" />
            </g>
          </g>
        )}

        {/* ============================================================
            POSE 2: PUSHUP (3D Plank Push-Up with Sculpted Chest & Delts)
           ============================================================ */}
        {pose === 'pushup' && (
          <g>
            {/* Animated 3D Mannequin Pressing */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 0,4; 0,0"
                dur="2.2s"
                repeatCount="indefinite"
              />
              {/* Back Leg & Thigh in 3D Depth */}
              <line x1="26" y1="82" x2="50" y2="66" stroke="#5B37B8" strokeWidth="6" strokeLinecap="round" />
              {/* Front Foot on Platform */}
              <ellipse cx="26" cy="84" rx="4.5" ry="2.8" fill="url(#jointSphere3D)" />
              {/* 3D Legs / Quads */}
              <line x1="26" y1="83" x2="48" y2="69" stroke="url(#limb3D)" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="48" cy="69" r="3.5" fill="url(#jointSphere3D)" />
              <line x1="48" y1="69" x2="68" y2="57" stroke="url(#limb3D)" strokeWidth="7.5" strokeLinecap="round" />
              {/* 3D Hip Joint */}
              <circle cx="68" cy="57" r="4.5" fill="url(#torso3D)" />
              {/* 3D Torso & Pectoral Armor (Active Highlight) */}
              <path
                d="M 66 53 L 96 38 L 100 47 L 70 61 Z"
                fill="url(#muscleActive3D)"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              {/* 3D Shoulder Sphere */}
              <circle cx="96" cy="42" r="5.2" fill="url(#muscleActive3D)" />
              {/* Upper Arm & Forearm Pressing into Floor */}
              <line x1="96" y1="42" x2="88" y2="62" stroke="url(#muscleActive3D)" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="88" cy="62" r="3.6" fill="url(#jointSphere3D)" />
              <line x1="88" y1="62" x2="92" y2="84" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />
              {/* 3D Hand on Floor */}
              <ellipse cx="93" cy="85" rx="5" ry="2.5" fill="url(#jointSphere3D)" />
              {/* 3D Sculpted Head Looking Forward-Down */}
              <circle cx="109" cy="35" r="7.5" fill="url(#headSphere3D)" />
              <ellipse cx="107" cy="32.5" rx="2.5" ry="1.5" fill="rgba(255,255,255,0.65)" />
            </g>
          </g>
        )}

        {/* ============================================================
            POSE 3: DIP (3D Parallel Bars + Triceps & Lower Chest Dip)
           ============================================================ */}
        {pose === 'dip' && (
          <g>
            {/* 3D Parallel Dip Bars */}
            <line x1="36" y1="86" x2="36" y2="48" stroke="url(#steelBar3D)" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="100" y1="86" x2="100" y2="48" stroke="url(#steelBar3D)" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="30" y1="48" x2="108" y2="48" stroke="url(#steelBar3D)" strokeWidth="4.5" strokeLinecap="round" />

            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 0,5; 0,0"
                dur="2.3s"
                repeatCount="indefinite"
              />
              {/* 3D Torso Leaning Slightly Forward */}
              <path
                d="M 62 26 L 79 28 L 74 54 L 58 52 Z"
                fill="url(#muscleActive3D)"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              {/* 3D Shoulder Sphere */}
              <circle cx="72" cy="29" r="5" fill="url(#muscleActive3D)" />
              {/* Upper Arm & Triceps */}
              <line x1="72" y1="29" x2="58" y2="38" stroke="url(#muscleActive3D)" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="58" cy="38" r="3.6" fill="url(#jointSphere3D)" />
              {/* Forearm Vertical on Dip Bar */}
              <line x1="58" y1="38" x2="66" y2="48" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="66" cy="48" r="3.4" fill="url(#jointSphere3D)" />
              {/* 3D Hip & Bent Legs */}
              <circle cx="65" cy="53" r="4.5" fill="url(#torso3D)" />
              <line x1="65" y1="53" x2="62" y2="71" stroke="url(#limb3D)" strokeWidth="7" strokeLinecap="round" />
              <circle cx="62" cy="71" r="3.5" fill="url(#jointSphere3D)" />
              <line x1="62" y1="71" x2="50" y2="79" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />
              {/* 3D Head */}
              <circle cx="74" cy="17" r="7.2" fill="url(#headSphere3D)" />
              <ellipse cx="72" cy="14.5" rx="2.5" ry="1.5" fill="rgba(255,255,255,0.65)" />
            </g>
          </g>
        )}

        {/* ============================================================
            POSE 4: SQUAT / BULGARIAN SPLIT SQUAT (3D Leg & Glute Drive)
           ============================================================ */}
        {pose === 'squat' && (
          <g>
            {/* 3D Rear Elevation Box for Split Squat */}
            <polygon points="20,72 44,72 48,85 16,85" fill="url(#steelBar3D)" opacity="0.85" />

            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 0,4; 0,0"
                dur="2.2s"
                repeatCount="indefinite"
              />
              {/* Rear Leg Elevated on Bench */}
              <line x1="64" y1="52" x2="48" y2="69" stroke="#5B37B8" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="48" cy="69" r="3.3" fill="url(#jointSphere3D)" />
              <line x1="48" y1="69" x2="32" y2="72" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />

              {/* Front Active Quad & Glute Drive (Highlighted in 3D Cyan) */}
              <circle cx="67" cy="51" r="5" fill="url(#muscleActive3D)" />
              <line x1="67" y1="51" x2="88" y2="57" stroke="url(#muscleActive3D)" strokeWidth="8" strokeLinecap="round" />
              <circle cx="88" cy="57" r="4" fill="url(#jointSphere3D)" />
              {/* Front Shin */}
              <line x1="88" y1="57" x2="88" y2="84" stroke="url(#limb3D)" strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="90" cy="85" rx="5.5" ry="2.5" fill="url(#jointSphere3D)" />

              {/* 3D Upright Athletic Torso */}
              <path
                d="M 62 25 L 77 25 L 74 52 L 61 52 Z"
                fill="url(#torso3D)"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              {/* Arms Held in Athletic Balance Counterweight */}
              <circle cx="71" cy="28" r="4.2" fill="url(#jointSphere3D)" />
              <line x1="71" y1="28" x2="84" y2="40" stroke="url(#limb3D)" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="84" y1="40" x2="95" y2="33" stroke="url(#limb3D)" strokeWidth="5" strokeLinecap="round" />
              {/* 3D Head */}
              <circle cx="71" cy="15" r="7.2" fill="url(#headSphere3D)" />
              <ellipse cx="69" cy="12.5" rx="2.5" ry="1.5" fill="rgba(255,255,255,0.65)" />
            </g>
          </g>
        )}

        {/* ============================================================
            POSE 5: L-SIT / CORE / HANDSTAND / MOBILITY (3D Parallettes)
           ============================================================ */}
        {(pose === 'lsit' || pose === 'plank' || pose === 'mobility' || pose === 'handstand') && (
          <g>
            {/* 3D Parallette Bars on Platform */}
            <path
              d="M 42 85 L 42 72 L 68 72 L 68 85"
              fill="none"
              stroke="url(#steelBar3D)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 0,-3; 0,0"
                dur="2.5s"
                repeatCount="indefinite"
              />
              {/* 3D Vertical Torso Compressed */}
              <path
                d="M 47 32 L 63 32 L 61 60 L 49 60 Z"
                fill="url(#torso3D)"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              {/* 3D Locked Straight Arms on Parallettes */}
              <circle cx="55" cy="34" r="4.5" fill="url(#muscleActive3D)" />
              <line x1="55" y1="34" x2="55" y2="72" stroke="url(#limb3D)" strokeWidth="6" strokeLinecap="round" />
              <circle cx="55" cy="72" r="3.5" fill="url(#jointSphere3D)" />
              {/* 3D Compressed Core & Horizontal L-Sit Legs */}
              <circle cx="55" cy="59" r="4.8" fill="url(#muscleActive3D)" />
              <line x1="55" y1="59" x2="104" y2="59" stroke="url(#muscleActive3D)" strokeWidth="7.5" strokeLinecap="round" />
              <circle cx="80" cy="59" r="3.5" fill="url(#jointSphere3D)" />
              <circle cx="105" cy="59" r="3.2" fill="url(#jointSphere3D)" />
              {/* 3D Head */}
              <circle cx="55" cy="21" r="7.2" fill="url(#headSphere3D)" />
              <ellipse cx="53" cy="18.5" rx="2.5" ry="1.5" fill="rgba(255,255,255,0.65)" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
