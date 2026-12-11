import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useOfficer } from '../context/OfficerContext';
import { sounds } from '../data/initialData';
import {
  Clock,
  CheckCircle2,
  MapPin,
  Flame,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

interface Milestone {
  id: string;
  time: string;
  duration: string;
  title: string;
  category: 'PT' | 'ACADEMIC' | 'DIAGNOSTIC' | 'FAMILY' | 'REVISION';
  location: string;
  threshold: number; // 0 to 1 scroll threshold
  accentColor: string;
  lightColor: string;
  description: string;
  keyTarget: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  avatarInitials: string;
}

const MILESTONES: Milestone[] = [
  {
    id: 'pt-morning',
    time: '05:00 - 07:30',
    duration: '2h 30m',
    title: 'Rewa Ground Battle PT',
    category: 'PT',
    location: 'Rewa Stadium / Track',
    threshold: 0.12,
    accentColor: '#FF9500', // Amber
    lightColor: 'bg-amber-500/15 text-amber-700 border-amber-300',
    description: '2.4 km tempo run (target <10:30m), 40 push-ups, 12 strict pull-ups, core cadence.',
    keyTarget: 'Pace: 4:22/km • Pushups: 42 reps • Fatigue: Level 2',
    status: 'completed',
    avatarInitials: 'PT',
  },
  {
    id: 'library-math',
    time: '09:30 - 14:00',
    duration: '4h 30m',
    title: 'Library Deep Work (Mathematics)',
    category: 'ACADEMIC',
    location: 'District Central Library, Rewa',
    threshold: 0.35,
    accentColor: '#FF3B70', // Coral/Pink (from Image 2 Project card)
    lightColor: 'bg-rose-500/15 text-rose-700 border-rose-300',
    description: 'Commerce-to-Maths Pedagogy. Determinants & Matrices from zero foundation.',
    keyTarget: '4 Pomodoro Blocks • 25 practice questions solved without skipping steps',
    status: 'in_progress',
    avatarInitials: 'M1',
  },
  {
    id: 'pyq-diagnostic',
    time: '14:00 - 16:30',
    duration: '2h 30m',
    title: 'UPSC PYQ Diagnostic Lab',
    category: 'DIAGNOSTIC',
    location: 'Quiet Study Desk',
    threshold: 0.58,
    accentColor: '#06B6D4', // Cyan
    lightColor: 'bg-cyan-500/15 text-cyan-700 border-cyan-300',
    description: '10-Question timed NDA drill. Real UPSC marking (+2.5, -0.83 deduction).',
    keyTarget: '80% minimum accuracy • Root causes logged to Mistake Vault',
    status: 'upcoming',
    avatarInitials: 'Q1',
  },
  {
    id: 'family-creative',
    time: '17:00 - 19:00',
    duration: '2h 00m',
    title: 'Family Duty & Creative Studio',
    category: 'FAMILY',
    location: 'Rewa Home & Storefront',
    threshold: 0.78,
    accentColor: '#10B981', // Emerald
    lightColor: 'bg-emerald-500/15 text-emerald-700 border-emerald-300',
    description: 'Family support responsibilities & cinematic video storyboard script drafting.',
    keyTarget: 'Storefront inventory assistance • 1 Cinematic Hook storyboarded',
    status: 'upcoming',
    avatarInitials: 'CS',
  },
  {
    id: 'night-revision',
    time: '20:30 - 22:30',
    duration: '2h 00m',
    title: 'Night Desk Revision & Box Breathing',
    category: 'REVISION',
    location: 'Cadet Study Room',
    threshold: 0.95,
    accentColor: '#8B5CF6', // Violet
    lightColor: 'bg-purple-500/15 text-purple-700 border-purple-300',
    description: 'Spaced repetition formula recall, Mistake Vault review, 4x4 box breathing.',
    keyTarget: '3 pending mistake records cleared • 5-minute parasympathetic reset',
    status: 'upcoming',
    avatarInitials: 'NB',
  },
];

export const JourneyTimeline: React.FC = () => {
  const { profile } = useOfficer();
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  // Scroll tracking state
  const [scrollProgress, setScrollProgress] = useState(0.25);
  const [pathLength, setPathLength] = useState(1000);
  const [tracerCoords, setTracerCoords] = useState<{ x: number; y: number }>({ x: 32, y: 40 });

  const isLight = profile.theme === 'light';

  // Measure path length on mount & resize
  useEffect(() => {
    if (pathRef.current) {
      try {
        const len = pathRef.current.getTotalLength();
        if (len > 0) {
          setPathLength(len);
        }
      } catch {
        setPathLength(1000);
      }
    }
  }, []);

  // Update tracer coordinate along path whenever scrollProgress changes
  useEffect(() => {
    if (pathRef.current && pathLength > 0) {
      try {
        const distance = Math.max(0, Math.min(pathLength, pathLength * scrollProgress));
        const point = pathRef.current.getPointAtLength(distance);
        setTracerCoords({ x: point.x, y: point.y });
      } catch {
        setTracerCoords({ x: 32, y: 40 + scrollProgress * 840 });
      }
    }
  }, [scrollProgress, pathLength]);

  // Window scroll listener to update journey line dynamically based on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Starts drawing as section enters viewport, completes as it scrolls past
      const startOffset = windowHeight * 0.75;
      const endOffset = windowHeight * 0.25;
      const totalDist = rect.height + (startOffset - endOffset);
      const scrolled = startOffset - rect.top;

      const progress = Math.max(0, Math.min(1, scrolled / totalDist));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Determine active milestone based on progress
  const activeMilestone = useMemo(() => {
    let current = MILESTONES[0];
    for (const m of MILESTONES) {
      if (scrollProgress >= m.threshold) {
        current = m;
      }
    }
    return current;
  }, [scrollProgress]);

  return (
    <div
      ref={containerRef}
      className={`relative rounded-3xl p-5 sm:p-7 border transition-all duration-300 overflow-hidden ${
        isLight
          ? 'bg-white/90 border-slate-200/80 shadow-[0_15px_40px_rgba(0,0,0,0.03)] text-slate-900'
          : 'bg-[#0B0F19]/90 border-slate-800/80 shadow-[0_20px_50px_rgba(0,0,0,0.6)] text-slate-100'
      }`}
    >
      {/* Background ambient lighting */}
      {isLight ? (
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-100/40 via-purple-50/30 to-transparent rounded-full blur-3xl pointer-events-none" />
      ) : (
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-blue-900/20 via-cyan-900/15 to-transparent rounded-full blur-3xl pointer-events-none" />
      )}

      {/* Header section with clean, elegant title */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-200/60 dark:border-slate-800/80">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className={isLight ? 'text-indigo-600 font-bold' : 'text-cyan-400 font-bold'}>
              DAILY BATTLE RHYTHM & TIMELINE
            </span>
          </div>
          <h2
            className={`text-xl sm:text-2xl font-bold tracking-tight mt-1 ${
              isLight ? 'font-serif text-slate-900' : 'text-white'
            }`}
          >
            Cadet Daily Journey
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Scroll down to track today's physical training, library blocks, and evening review.
          </p>
        </div>

        {/* Current rhythm status pill */}
        <div
          className={`self-start sm:self-auto px-3 py-1.5 rounded-2xl text-xs font-semibold border flex items-center space-x-2 ${
            isLight
              ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
              : 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Active Window: {activeMilestone.category}</span>
        </div>
      </div>

      {/* MAIN JOURNEY TIMELINE CANVAS WITH SVG CONNECTOR */}
      <div className="relative z-10 pt-5">
        {/* SVG Container: absolute overlay on left gutter */}
        <div className="absolute left-0 top-6 bottom-6 w-16 pointer-events-none z-10">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 64 880"
            preserveAspectRatio="none"
          >
            <defs>
              {/* Dark mode neon gradient */}
              <linearGradient id="journeyDarkGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="35%" stopColor="#6366F1" />
                <stop offset="70%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#A855F7" />
              </linearGradient>

              {/* Light mode editorial indigo gradient */}
              <linearGradient id="journeyLightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="40%" stopColor="#4F46E5" />
                <stop offset="75%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#DB2777" />
              </linearGradient>

              {/* Filter for glowing laser trail */}
              <filter id="laserGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* 1. Inactive background track path (subtle guide line) */}
            <path
              d="M 32 30 C 32 120, 32 160, 32 210 C 32 300, 32 350, 32 400 C 32 490, 32 540, 32 590 C 32 680, 32 730, 32 780 L 32 850"
              fill="none"
              stroke={isLight ? 'rgba(203, 213, 225, 0.6)' : 'rgba(51, 65, 85, 0.5)'}
              strokeWidth="3"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />

            {/* 2. THE ANIMATED SVG DRAWN LINE (Draws forward based on user scroll percentage) */}
            <path
              ref={pathRef}
              d="M 32 30 C 32 120, 32 160, 32 210 C 32 300, 32 350, 32 400 C 32 490, 32 540, 32 590 C 32 680, 32 730, 32 780 L 32 850"
              fill="none"
              stroke={isLight ? 'url(#journeyLightGradient)' : 'url(#journeyDarkGradient)'}
              strokeWidth="5"
              strokeLinecap="round"
              style={{
                strokeDasharray: pathLength,
                strokeDashoffset: Math.max(0, pathLength * (1 - scrollProgress)),
                filter: isLight ? 'none' : 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.75))',
                transition: 'stroke-dashoffset 0.15s ease-out',
              }}
            />

            {/* 3. Glowing Tracer Head at the exact leading point */}
            {scrollProgress > 0.01 && (
              <g
                style={{
                  transform: `translate(${tracerCoords.x}px, ${tracerCoords.y}px)`,
                  transition: 'transform 0.15s ease-out',
                }}
              >
                {/* Outer pulsing ring */}
                <circle
                  r="12"
                  fill={isLight ? 'rgba(79, 70, 229, 0.2)' : 'rgba(56, 189, 248, 0.3)'}
                  className="animate-ping"
                />
                {/* Medium glowing circle */}
                <circle
                  r="7"
                  fill={isLight ? '#4F46E5' : '#38BDF8'}
                  filter="url(#laserGlow)"
                />
                {/* Core bright white center */}
                <circle r="3.5" fill="#FFFFFF" />
              </g>
            )}
          </svg>
        </div>

        {/* Milestone Cards Stacked in Order */}
        <div className="space-y-6 sm:space-y-7 pl-14 sm:pl-16">
          {MILESTONES.map((m, idx) => {
            const isReached = scrollProgress >= m.threshold;
            const isCurrentlyActive = activeMilestone.id === m.id;

            return (
              <div
                key={m.id}
                className={`relative rounded-2xl p-4 sm:p-5 border transition-all duration-300 ${
                  isCurrentlyActive
                    ? isLight
                      ? 'bg-gradient-to-r from-indigo-50/90 to-purple-50/90 border-indigo-400 shadow-md scale-[1.01]'
                      : 'bg-gradient-to-r from-slate-900/95 via-[#13192B]/95 to-slate-900/95 border-cyan-400/80 shadow-[0_0_25px_rgba(56,189,248,0.2)] scale-[1.01]'
                    : isReached
                    ? isLight
                      ? 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                      : 'bg-[#0E1322]/80 border-slate-800 hover:border-slate-700'
                    : isLight
                    ? 'bg-slate-50/60 border-slate-200/50 opacity-60'
                    : 'bg-slate-950/40 border-slate-900 opacity-50'
                }`}
              >
                {/* Node Milestone Circle on the SVG line */}
                <div
                  className={`absolute -left-14 sm:-left-16 top-5 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                    isReached
                      ? isLight
                        ? 'bg-indigo-600 border-white text-white shadow-md scale-110'
                        : 'bg-cyan-500 border-[#070A12] text-black font-bold shadow-[0_0_15px_rgba(56,189,248,0.8)] scale-110'
                      : isLight
                      ? 'bg-slate-200 border-slate-300 text-slate-400'
                      : 'bg-slate-900 border-slate-700 text-slate-600'
                  }`}
                  style={{
                    backgroundColor: isReached ? m.accentColor : undefined,
                    color: isReached ? '#FFFFFF' : undefined,
                  }}
                >
                  {isReached ? (
                    <CheckCircle2 className="w-4 h-4 text-white stroke-[2.5]" />
                  ) : (
                    <span className="text-[10px] font-bold">{idx + 1}</span>
                  )}
                </div>

                {/* Left Colored Stripe Indicator (Matching Image 2 Project Card style) */}
                <div
                  className="absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full transition-all"
                  style={{
                    backgroundColor: isReached ? m.accentColor : 'transparent',
                    boxShadow: isReached && !isLight ? `0 0 10px ${m.accentColor}` : undefined,
                  }}
                />

                {/* Card Content Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pl-2">
                  <div className="flex items-center space-x-2 flex-wrap">
                    {/* Time pill */}
                    <span
                      className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1.5 ${
                        isLight
                          ? 'bg-slate-100 text-slate-700 border border-slate-200'
                          : 'bg-slate-950/80 text-cyan-300 border border-slate-800'
                      }`}
                    >
                      <Clock className="w-3 h-3 text-cyan-400" />
                      <span>{m.time}</span>
                    </span>

                    {/* Category badge */}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        isLight
                          ? m.lightColor
                          : 'bg-slate-800/80 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {m.category}
                    </span>

                    {/* Active/Passed status */}
                    {isCurrentlyActive && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 animate-pulse">
                        CURRENT ACTIVE
                      </span>
                    )}
                  </div>

                  {/* Location badge */}
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-rose-400" />
                    <span>{m.location}</span>
                  </div>
                </div>

                {/* Card Title & Description */}
                <div className="mt-2.5 pl-2">
                  <h3
                    className={`text-base sm:text-lg font-bold tracking-tight ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {m.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 mt-1 leading-relaxed">
                    {m.description}
                  </p>
                </div>

                {/* Key Target Pill & Action Shortcut */}
                <div className="mt-3.5 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pl-2">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center space-x-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="text-[11px] sm:text-xs">{m.keyTarget}</span>
                  </div>

                  <div className="flex items-center space-x-2 self-end sm:self-auto">
                    {/* Cadet Avatar thumbnail pill */}
                    <div className="flex items-center space-x-1.5 px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold">
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] text-white"
                        style={{ backgroundColor: m.accentColor }}
                      >
                        {m.avatarInitials}
                      </div>
                      <span className="text-slate-600 dark:text-slate-400">Rishi</span>
                    </div>

                    <button
                      onClick={() => {
                        sounds.playClick();
                      }}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center space-x-1 transition active:scale-95 ${
                        isLight
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                          : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40'
                      }`}
                    >
                      <span>Focus</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
