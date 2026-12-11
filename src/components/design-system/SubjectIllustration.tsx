import React from 'react';

interface SubjectIllustrationProps {
  type:
    | 'math'
    | 'physics'
    | 'chemistry'
    | 'biology'
    | 'english'
    | 'science'
    | 'history'
    | 'geography'
    | 'edith'
    | 'focus';
  className?: string;
}

export const SubjectIllustration: React.FC<SubjectIllustrationProps> = ({
  type,
  className = 'w-full h-full',
}) => {
  switch (type) {
    case 'math':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#FCE7F3" />
          {/* Pastel Pink & Rose Geometric Elements */}
          <circle cx="100" cy="110" r="64" fill="#F5B5DF" />
          <path d="M50 170 C80 120, 120 120, 150 170 Z" fill="#E879F9" opacity="0.6" />
          <line x1="40" y1="180" x2="160" y2="180" stroke="#831843" strokeWidth="3" strokeLinecap="round" />
          {/* Trigonometric sine wave & triangle */}
          <path d="M40 180 L160 180 L160 80 Z" stroke="#BE185D" strokeWidth="4" strokeLinejoin="round" fill="#FDF2F8" fillOpacity="0.7" />
          <circle cx="160" cy="80" r="7" fill="#BE185D" />
          <circle cx="40" cy="180" r="7" fill="#831843" />
          <circle cx="160" cy="180" r="7" fill="#831843" />
          <path d="M50 150 A30 30 0 0 1 76 180" stroke="#BE185D" strokeWidth="3" fill="none" />
          <text x="82" y="172" fill="#BE185D" fontSize="13" fontWeight="bold" fontFamily="serif">θ</text>
          {/* Float formula token */}
          <rect x="35" y="32" width="76" height="26" rx="13" fill="#FFFFFF" />
          <text x="47" y="49" fill="#9D174D" fontSize="11" fontWeight="700" fontFamily="sans-serif">sin²θ+cos²θ=1</text>
        </svg>
      );

    case 'physics':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#E0F2FE" />
          <circle cx="100" cy="115" r="64" fill="#BAE6FD" />
          {/* Convex lens + converging light rays */}
          <path d="M100 68 C114 95, 114 135, 100 162 C86 135, 86 95, 100 68 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          <line x1="42" y1="90" x2="100" y2="90" stroke="#0369A1" strokeWidth="2.5" />
          <line x1="42" y1="140" x2="100" y2="140" stroke="#0369A1" strokeWidth="2.5" />
          <line x1="100" y1="90" x2="154" y2="115" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="100" y1="140" x2="154" y2="115" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="154" cy="115" r="5.5" fill="#0369A1" />
          <rect x="35" y="32" width="84" height="26" rx="13" fill="#FFFFFF" />
          <text x="45" y="49" fill="#0369A1" fontSize="11" fontWeight="700" fontFamily="sans-serif">F=ma · 1/f</text>
        </svg>
      );

    case 'chemistry':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#EDE9FE" />
          <circle cx="100" cy="115" r="64" fill="#DDD6FE" />
          {/* Conical Flask & Molecular Ring */}
          <path d="M86 72 L114 72 L114 98 L142 156 C145 162 140 168 133 168 L67 168 C60 168 55 162 58 156 L86 98 Z" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="3" strokeLinejoin="round" />
          <path d="M68 140 L132 140 L139 156 C141 160 138 164 132 164 L68 164 C62 164 59 160 61 156 Z" fill="#A78BFA" opacity="0.7" />
          <circle cx="96" cy="126" r="4" fill="#7C3AED" />
          <circle cx="108" cy="114" r="3" fill="#7C3AED" />
          <rect x="35" y="32" width="90" height="26" rx="13" fill="#FFFFFF" />
          <text x="45" y="49" fill="#5B21B6" fontSize="11" fontWeight="700" fontFamily="sans-serif">OIL RIG · pH</text>
        </svg>
      );

    case 'biology':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#D1FAE5" />
          <circle cx="100" cy="115" r="64" fill="#A7F3D0" />
          {/* Eukaryotic Cell + Nucleus + DNA/Cristae */}
          <ellipse cx="100" cy="120" rx="52" ry="38" fill="#FFFFFF" stroke="#059669" strokeWidth="3.5" />
          <circle cx="88" cy="120" r="15" fill="#34D399" stroke="#065F46" strokeWidth="2.5" />
          <circle cx="88" cy="120" r="5" fill="#065F46" />
          <path d="M116 110 C124 105, 134 115, 126 125 C118 135, 130 140, 136 132" stroke="#047857" strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="35" y="32" width="92" height="26" rx="13" fill="#FFFFFF" />
          <text x="45" y="49" fill="#065F46" fontSize="11" fontWeight="700" fontFamily="sans-serif">ATP · Mitosis</text>
        </svg>
      );

    case 'english':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#E6FFFA" />
          <circle cx="100" cy="110" r="64" fill="#CFF3E7" />
          {/* Open editorial book with ink quill */}
          <path d="M44 140 C70 125, 95 130, 100 135 C105 130, 130 125, 156 140 L156 185 C130 170, 105 175, 100 180 C95 175, 70 170, 44 185 Z" fill="#FFFFFF" stroke="#047857" strokeWidth="3" strokeLinejoin="round" />
          <line x1="100" y1="135" x2="100" y2="180" stroke="#047857" strokeWidth="3" />
          {/* Quill feather */}
          <path d="M140 60 C155 75, 150 110, 120 145 C125 125, 135 95, 140 60 Z" fill="#34D399" />
          <line x1="140" y1="60" x2="115" y2="150" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" />
          {/* Quotation / Typography badge */}
          <rect x="35" y="32" width="70" height="26" rx="13" fill="#FFFFFF" />
          <text x="47" y="49" fill="#047857" fontSize="12" fontWeight="800" fontFamily="serif">A & B & C</text>
        </svg>
      );

    case 'science':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#EEF2FF" />
          <circle cx="100" cy="115" r="64" fill="#E0E7FF" />
          {/* Atom orbits */}
          <ellipse cx="100" cy="115" rx="55" ry="22" stroke="#4F46E5" strokeWidth="3" transform="rotate(-30 100 115)" />
          <ellipse cx="100" cy="115" rx="55" ry="22" stroke="#6366F1" strokeWidth="3" transform="rotate(30 100 115)" />
          <ellipse cx="100" cy="115" rx="55" ry="22" stroke="#818CF8" strokeWidth="3" transform="rotate(90 100 115)" />
          <circle cx="100" cy="115" r="14" fill="#4338CA" />
          <circle cx="60" cy="90" r="6" fill="#38BDF8" />
          <circle cx="140" cy="140" r="6" fill="#F472B6" />
          <circle cx="100" cy="60" r="6" fill="#FBBF24" />
          {/* Physics formula pill */}
          <rect x="35" y="32" width="60" height="26" rx="13" fill="#FFFFFF" />
          <text x="47" y="49" fill="#3730A3" fontSize="11" fontWeight="700" fontFamily="sans-serif">F = ma</text>
        </svg>
      );

    case 'history':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#FEF9C3" />
          <circle cx="100" cy="110" r="64" fill="#F7E7B2" />
          {/* Ashoka wheel / Pillars silhouette & Parchment */}
          <circle cx="100" cy="120" r="38" stroke="#854D0E" strokeWidth="3.5" strokeDasharray="3 3" fill="#FFFDF0" />
          <circle cx="100" cy="120" r="10" fill="#854D0E" />
          {/* Radiating 24 spokes */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="100"
              y1="120"
              x2={100 + 38 * Math.cos((deg * Math.PI) / 180)}
              y2={120 + 38 * Math.sin((deg * Math.PI) / 180)}
              stroke="#854D0E"
              strokeWidth="2"
            />
          ))}
          {/* Constitution 1857-1947 Pill */}
          <rect x="35" y="32" width="76" height="26" rx="13" fill="#FFFFFF" />
          <text x="43" y="49" fill="#854D0E" fontSize="11" fontWeight="700" fontFamily="serif">1857 — 1947</text>
        </svg>
      );

    case 'geography':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#EDE9FE" />
          <circle cx="100" cy="110" r="64" fill="#B9A4F5" />
          {/* Topographic contours & Mountain peaks */}
          <path d="M35 175 Q65 110 100 150 T165 175 Z" fill="#7C3AED" opacity="0.4" />
          <path d="M70 175 L115 105 L160 175 Z" fill="#6D28D9" />
          <polygon points="115,105 105,123 125,123" fill="#FFFFFF" />
          <path d="M45 175 L85 125 L125 175 Z" fill="#5B21B6" />
          <polygon points="85,125 78,138 92,138" fill="#FFFFFF" />
          {/* Compass Rose */}
          <rect x="35" y="32" width="60" height="26" rx="13" fill="#FFFFFF" />
          <text x="47" y="49" fill="#5B21B6" fontSize="11" fontWeight="700" fontFamily="sans-serif">N 24° E</text>
        </svg>
      );

    case 'focus':
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#19171E" />
          {/* Glowing central orb & audio waveform */}
          <circle cx="100" cy="100" r="48" fill="#28C8E8" fillOpacity="0.25" filter="blur(10px)" />
          <circle cx="100" cy="100" r="32" fill="url(#focusGradient)" />
          <defs>
            <linearGradient id="focusGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#28C8E8" />
              <stop offset="100%" stopColor="#B9A4F5" />
            </linearGradient>
          </defs>
          {/* Sound / focus waves */}
          <path d="M40 180 Q70 150 100 180 T160 180" stroke="#F5B5DF" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M50 195 Q80 175 100 195 T150 195" stroke="#28C8E8" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
        </svg>
      );

    case 'edith':
    default:
      return (
        <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
          <rect width="200" height="240" rx="24" fill="#EBF8FF" />
          <circle cx="100" cy="110" r="64" fill="#28C8E8" fillOpacity="0.25" />
          <circle cx="100" cy="110" r="40" fill="#28C8E8" fillOpacity="0.6" />
          <circle cx="100" cy="110" r="22" fill="#0E8DA8" />
          <circle cx="100" cy="110" r="10" fill="#FFFFFF" />
          <rect x="35" y="32" width="70" height="26" rx="13" fill="#FFFFFF" />
          <text x="47" y="49" fill="#0E8DA8" fontSize="11" fontWeight="700" fontFamily="sans-serif">EDITH AI</text>
        </svg>
      );
  }
};
