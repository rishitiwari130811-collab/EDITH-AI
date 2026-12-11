import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Shield,
  CheckCircle2,
  Compass,
  Flame,
  Award,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  Radio,
} from 'lucide-react';
import {
  AffirmationPillar,
  AffirmationEnergyType,
  MilitaryAffirmation,
  MILITARY_AFFIRMATIONS,
  getRandomAffirmation,
  createRandomizedAffirmationDeck,
  resolveSwipeAction,
  computeCard3DTransform,
  getAffirmationEnergyProfile,
  getCardRotationDurationMs,
  shouldRotateCardByDuration,
  shouldAutoShowCreedOverlay,
  CockpitTransitionTrigger,
  COCKPIT_TRANSITION_DURATION_MS,
  getCockpitTransitionProfile,
} from '../utils/affirmationEngine';

const COMMITTED_AFFIRMATION_KEY = 'officer_committed_affirmation_v1';
const CARD_ROTATION_STORAGE_KEY = 'officer_affirmation_rotation_v1';

interface CommittedRecord {
  dateKey: string;
  affirmationId: string;
}

interface CardRotationState {
  affirmationId: string;
  rotatedAtMs: number;
  durationMs: number;
  shownInCurrentCycle?: boolean;
}

function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function loadOrCreateRotationState(
  initialDeck: MilitaryAffirmation[],
  skipAutoOpen: boolean
): {
  deck: MilitaryAffirmation[];
  rotation: CardRotationState;
  shouldAutoOpen: boolean;
} {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(CARD_ROTATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CardRotationState>;
      if (
        parsed &&
        typeof parsed.affirmationId === 'string' &&
        typeof parsed.rotatedAtMs === 'number' &&
        typeof parsed.durationMs === 'number'
      ) {
        const expired = shouldRotateCardByDuration(
          parsed.rotatedAtMs,
          now,
          parsed.durationMs
        );
        if (!expired) {
          const match = MILITARY_AFFIRMATIONS.find((a) => a.id === parsed.affirmationId);
          if (match) {
            const reordered = [
              match,
              ...initialDeck.filter((item) => item.id !== match.id),
            ];
            const shouldAutoOpen =
              !skipAutoOpen &&
              shouldAutoShowCreedOverlay(
                {
                  rotatedAtMs: parsed.rotatedAtMs,
                  durationMs: parsed.durationMs,
                  shownInCurrentCycle: Boolean(parsed.shownInCurrentCycle),
                },
                now
              );
            const updatedRotation: CardRotationState = {
              affirmationId: match.id,
              rotatedAtMs: parsed.rotatedAtMs,
              durationMs: parsed.durationMs,
              shownInCurrentCycle: true,
            };
            localStorage.setItem(
              CARD_ROTATION_STORAGE_KEY,
              JSON.stringify(updatedRotation)
            );
            return {
              deck: reordered,
              rotation: updatedRotation,
              shouldAutoOpen,
            };
          }
        } else {
          // 20-30 minute duration elapsed: pick a different affirmation card & show once for new cycle
          const nextCandidate =
            initialDeck.find((item) => item.id !== parsed.affirmationId) ||
            initialDeck[0];
          const reordered = [
            nextCandidate,
            ...initialDeck.filter((item) => item.id !== nextCandidate.id),
          ];
          const freshRotation: CardRotationState = {
            affirmationId: nextCandidate.id,
            rotatedAtMs: now,
            durationMs: getCardRotationDurationMs(),
            shownInCurrentCycle: true,
          };
          localStorage.setItem(CARD_ROTATION_STORAGE_KEY, JSON.stringify(freshRotation));
          return {
            deck: reordered,
            rotation: freshRotation,
            shouldAutoOpen: !skipAutoOpen,
          };
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  const first = initialDeck[0] || getRandomAffirmation({ pillar: 'All' });
  const freshRotation: CardRotationState = {
    affirmationId: first.id,
    rotatedAtMs: now,
    durationMs: getCardRotationDurationMs(),
    shownInCurrentCycle: true,
  };
  try {
    localStorage.setItem(CARD_ROTATION_STORAGE_KEY, JSON.stringify(freshRotation));
  } catch {
    // ignore storage quota errors
  }
  return {
    deck: initialDeck,
    rotation: freshRotation,
    shouldAutoOpen: !skipAutoOpen,
  };
}

interface EnergyThemeClasses {
  cardClass: string;
  backCardClass: string;
  spotlightClass: string;
  rimGradientClass: string;
  cornerBorderClass: string;
  accentTextClass: string;
  secondaryTextClass: string;
  energyDotClass: string;
  energyBarClass: string;
  quoteBladeClass: string;
  energyPillClass: string;
}

const ENERGY_THEME_CLASSES: Record<AffirmationEnergyType, EnergyThemeClasses> = {
  'inferno-assault': {
    cardClass: 'affirmation-card-inferno-assault',
    backCardClass: 'affirmation-back-inferno-assault',
    spotlightClass: 'affirmation-spotlight-inferno-assault',
    rimGradientClass: 'from-transparent via-rose-300 to-transparent',
    cornerBorderClass: 'border-rose-300/65',
    accentTextClass: 'text-rose-200',
    secondaryTextClass: 'text-amber-300',
    energyDotClass: 'bg-rose-400 shadow-[0_0_10px_#fb7185]',
    energyBarClass: 'bg-gradient-to-t from-rose-500 to-amber-300',
    quoteBladeClass: 'from-rose-400 via-orange-400 to-amber-300 shadow-[0_0_14px_rgba(251,113,133,0.75)]',
    energyPillClass: 'bg-rose-500/15 border-rose-300/35',
  },
  'sovereign-gold': {
    cardClass: 'affirmation-card-sovereign-gold',
    backCardClass: 'affirmation-back-sovereign-gold',
    spotlightClass: 'affirmation-spotlight-sovereign-gold',
    rimGradientClass: 'from-transparent via-amber-200 to-transparent',
    cornerBorderClass: 'border-amber-300/70',
    accentTextClass: 'text-amber-200',
    secondaryTextClass: 'text-amber-300',
    energyDotClass: 'bg-amber-400 shadow-[0_0_10px_#fbbf24]',
    energyBarClass: 'bg-gradient-to-t from-amber-500 to-yellow-200',
    quoteBladeClass: 'from-amber-300 via-yellow-400 to-orange-400 shadow-[0_0_14px_rgba(251,191,36,0.75)]',
    energyPillClass: 'bg-amber-500/15 border-amber-300/35',
  },
  'glacier-endurance': {
    cardClass: 'affirmation-card-glacier-endurance',
    backCardClass: 'affirmation-back-glacier-endurance',
    spotlightClass: 'affirmation-spotlight-glacier-endurance',
    rimGradientClass: 'from-transparent via-cyan-200 to-transparent',
    cornerBorderClass: 'border-cyan-300/70',
    accentTextClass: 'text-cyan-200',
    secondaryTextClass: 'text-sky-300',
    energyDotClass: 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]',
    energyBarClass: 'bg-gradient-to-t from-sky-500 to-cyan-200',
    quoteBladeClass: 'from-cyan-300 via-sky-400 to-blue-400 shadow-[0_0_14px_rgba(34,211,238,0.75)]',
    energyPillClass: 'bg-cyan-500/15 border-cyan-300/35',
  },
  'tactical-emerald': {
    cardClass: 'affirmation-card-tactical-emerald',
    backCardClass: 'affirmation-back-tactical-emerald',
    spotlightClass: 'affirmation-spotlight-tactical-emerald',
    rimGradientClass: 'from-transparent via-emerald-200 to-transparent',
    cornerBorderClass: 'border-emerald-300/70',
    accentTextClass: 'text-emerald-200',
    secondaryTextClass: 'text-teal-300',
    energyDotClass: 'bg-emerald-400 shadow-[0_0_10px_#34d399]',
    energyBarClass: 'bg-gradient-to-t from-emerald-500 to-teal-200',
    quoteBladeClass: 'from-emerald-300 via-teal-400 to-cyan-400 shadow-[0_0_14px_rgba(52,211,153,0.75)]',
    energyPillClass: 'bg-emerald-500/15 border-emerald-300/35',
  },
  'royal-plasma': {
    cardClass: 'affirmation-card-royal-plasma',
    backCardClass: 'affirmation-back-royal-plasma',
    spotlightClass: 'affirmation-spotlight-royal-plasma',
    rimGradientClass: 'from-transparent via-violet-200 to-transparent',
    cornerBorderClass: 'border-violet-300/70',
    accentTextClass: 'text-violet-200',
    secondaryTextClass: 'text-amber-300',
    energyDotClass: 'bg-violet-400 shadow-[0_0_10px_#a78bfa]',
    energyBarClass: 'bg-gradient-to-t from-violet-500 to-fuchsia-200',
    quoteBladeClass: 'from-violet-300 via-purple-400 to-fuchsia-400 shadow-[0_0_14px_rgba(167,139,250,0.75)]',
    energyPillClass: 'bg-violet-500/15 border-violet-300/35',
  },
};

export const DailyAffirmationWidget: React.FC = () => {
  // Initialize shuffled 3D card deck and 20-30 minute rotation tracker
  const [initialBundle] = useState(() => {
    const skipAutoOpen =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('skip3d') === '1';
    return loadOrCreateRotationState(
      createRandomizedAffirmationDeck('All'),
      skipAutoOpen
    );
  });

  const [deck, setDeck] = useState<MilitaryAffirmation[]>(initialBundle.deck);
  const [deckIndex, setDeckIndex] = useState<number>(0);
  const [rotationState, setRotationState] = useState<CardRotationState>(
    initialBundle.rotation
  );

  // Active chosen/displayed affirmation
  const [affirmation, setAffirmation] = useState<MilitaryAffirmation>(
    () => initialBundle.deck[0] || getRandomAffirmation({ pillar: 'All' })
  );

  // Show the 3D Swipeable Card ONCE per 20-30 minute refresh cycle (unless manually opened)
  const [is3DOverlayOpen, setIs3DOverlayOpen] = useState<boolean>(
    () => initialBundle.shouldAutoOpen
  );

  // Cockpit HUD Glitch & Radar-Sweep Transition State
  const [transitionTrigger, setTransitionTrigger] =
    useState<CockpitTransitionTrigger>('swipe-next');
  const [transitionPulseId, setTransitionPulseId] = useState<number>(1);
  const [isCockpitSweeping, setIsCockpitSweeping] = useState<boolean>(true);
  const sweepTimeoutRef = useRef<number | null>(null);

  const fireCockpitTransition = useCallback((trigger: CockpitTransitionTrigger) => {
    if (sweepTimeoutRef.current !== null) {
      window.clearTimeout(sweepTimeoutRef.current);
    }
    setTransitionTrigger(trigger);
    setTransitionPulseId((prev) => prev + 1);
    setIsCockpitSweeping(true);
    sweepTimeoutRef.current = window.setTimeout(() => {
      setIsCockpitSweeping(false);
      sweepTimeoutRef.current = null;
    }, COCKPIT_TRANSITION_DURATION_MS);
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      setIsCockpitSweeping(false);
    }, COCKPIT_TRANSITION_DURATION_MS);
    return () => {
      window.clearTimeout(initialTimer);
      if (sweepTimeoutRef.current !== null) {
        window.clearTimeout(sweepTimeoutRef.current);
      }
    };
  }, []);

  // Synchronous refs for zero-latency pointer/touch/mouse dragging & flick velocity
  const activeCardRef = useRef<HTMLDivElement | null>(null);
  const cardShellRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const pointerVelocityRef = useRef<{ lastX: number; lastTime: number; vx: number }>({
    lastX: 0,
    lastTime: 0,
    vx: 0,
  });
  const deckRef = useRef<MilitaryAffirmation[]>(deck);
  const deckIndexRef = useRef<number>(deckIndex);
  const exitLockRef = useRef<boolean>(false);

  useEffect(() => {
    deckRef.current = deck;
  }, [deck]);

  useEffect(() => {
    deckIndexRef.current = deckIndex;
  }, [deckIndex]);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragDelta, setDragDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);

  const [committedRecord, setCommittedRecord] = useState<CommittedRecord | null>(() => {
    try {
      const raw = localStorage.getItem(COMMITTED_AFFIRMATION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed.dateKey === 'string' &&
          typeof parsed.affirmationId === 'string'
        ) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  useEffect(() => {
    try {
      if (committedRecord) {
        localStorage.setItem(COMMITTED_AFFIRMATION_KEY, JSON.stringify(committedRecord));
      } else {
        localStorage.removeItem(COMMITTED_AFFIRMATION_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [committedRecord]);

  // Persist rotation state whenever card changes (keeping shownInCurrentCycle = true for current cycle)
  const recordCardRotation = useCallback((cardId: string) => {
    setRotationState((prev) => {
      const nextRotation: CardRotationState = {
        affirmationId: cardId,
        rotatedAtMs: prev.rotatedAtMs || Date.now(),
        durationMs: prev.durationMs || getCardRotationDurationMs(),
        shownInCurrentCycle: true,
      };
      try {
        localStorage.setItem(CARD_ROTATION_STORAGE_KEY, JSON.stringify(nextRotation));
      } catch {
        // ignore storage quota errors
      }
      return nextRotation;
    });
  }, []);

  // Auto-change card after 20-30 minutes duration with cockpit radar-sweep transition and show refreshed 3D card once
  useEffect(() => {
    const checkAndRotateIfExpired = () => {
      if (isDraggingRef.current || exitLockRef.current) return;
      const now = Date.now();
      if (
        shouldRotateCardByDuration(
          rotationState.rotatedAtMs,
          now,
          rotationState.durationMs
        )
      ) {
        const currentList = deckRef.current;
        const nextIdx = (deckIndexRef.current + 1) % currentList.length;
        const nextCard = currentList[nextIdx];
        if (nextCard) {
          deckIndexRef.current = nextIdx;
          setDeckIndex(nextIdx);
          setAffirmation(nextCard);
          const refreshedRotation: CardRotationState = {
            affirmationId: nextCard.id,
            rotatedAtMs: now,
            durationMs: getCardRotationDurationMs(),
            shownInCurrentCycle: true,
          };
          setRotationState(refreshedRotation);
          try {
            localStorage.setItem(
              CARD_ROTATION_STORAGE_KEY,
              JSON.stringify(refreshedRotation)
            );
          } catch {
            // ignore storage errors
          }
          setIs3DOverlayOpen(true);
          fireCockpitTransition('auto-rotate');
        }
      }
    };

    const remainingMs = Math.max(
      1000,
      rotationState.rotatedAtMs + rotationState.durationMs - Date.now()
    );
    const timeoutId = window.setTimeout(checkAndRotateIfExpired, remainingMs);
    const intervalId = window.setInterval(checkAndRotateIfExpired, 30_000);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [rotationState, fireCockpitTransition]);

  const currentDeckCard = deck[deckIndex % deck.length] || affirmation;
  const nextDeckCard = deck[(deckIndex + 1) % deck.length] || MILITARY_AFFIRMATIONS[0];
  const thirdDeckCard = deck[(deckIndex + 2) % deck.length] || MILITARY_AFFIRMATIONS[1];

  const activeEnergy = getAffirmationEnergyProfile(currentDeckCard);
  const nextEnergy = getAffirmationEnergyProfile(nextDeckCard);
  const thirdEnergy = getAffirmationEnergyProfile(thirdDeckCard);

  const activeTheme = ENERGY_THEME_CLASSES[activeEnergy.energyType];
  const nextTheme = ENERGY_THEME_CLASSES[nextEnergy.energyType];
  const thirdTheme = ENERGY_THEME_CLASSES[thirdEnergy.energyType];

  const cockpitProfile = getCockpitTransitionProfile(
    activeEnergy.energyType,
    transitionTrigger
  );
  const dashboardEnergy = getAffirmationEnergyProfile(affirmation);
  const dashboardCockpitProfile = getCockpitTransitionProfile(
    dashboardEnergy.energyType,
    transitionTrigger
  );

  // Apply live 3D transform during drag: translate outer card, tilt ONLY the card shell (keep text level!)
  const applyLiveCardTransform = useCallback(
    (dx: number, dy: number, exiting: 'left' | 'right' | null) => {
      const el = activeCardRef.current;
      const shellEl = cardShellRef.current;
      if (!el || !shellEl) return;
      if (exiting || (dx === 0 && dy === 0 && !isDraggingRef.current)) {
        el.style.transform = '';
        shellEl.style.transform = '';
        return;
      }
      const t = computeCard3DTransform(dx, dy, null);
      el.style.transform = `translate3d(${t.translateX}px, ${t.translateY}px, 0) scale(${t.scale})`;
      shellEl.style.transform = `rotate(${t.rotateZ}deg) scale(1.015)`;
    },
    []
  );

  useEffect(() => {
    applyLiveCardTransform(dragDelta.x, dragDelta.y, exitDirection);
  }, [dragDelta, isDragging, exitDirection, applyLiveCardTransform]);

  // Execute Swipe Left (Skip to next 3D card in stack + trigger cockpit glitch/sweep)
  const triggerSwipeLeft = useCallback(() => {
    if (exitLockRef.current) return;
    exitLockRef.current = true;
    isDraggingRef.current = false;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragDelta({ x: 0, y: 0 });
    setExitDirection('left');

    window.setTimeout(() => {
      const currentList = deckRef.current;
      const nextIdx = (deckIndexRef.current + 1) % currentList.length;
      const nextCard = currentList[nextIdx];
      deckIndexRef.current = nextIdx;
      setDeckIndex(nextIdx);
      if (nextCard) {
        setAffirmation(nextCard);
        recordCardRotation(nextCard.id);
      }
      setExitDirection(null);
      exitLockRef.current = false;
      fireCockpitTransition('swipe-next');
    }, 240);
  }, [recordCardRotation, fireCockpitTransition]);

  // Execute Swipe Right (Choose & Lock In this affirmation card and close 3D overlay)
  const triggerSwipeRight = useCallback(() => {
    if (exitLockRef.current) return;
    exitLockRef.current = true;
    const currentList = deckRef.current;
    const chosen = currentList[deckIndexRef.current % currentList.length];
    isDraggingRef.current = false;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragDelta({ x: 0, y: 0 });
    setExitDirection('right');
    if (chosen) {
      setAffirmation(chosen);
      recordCardRotation(chosen.id);
      setCommittedRecord({
        dateKey: getTodayDateKey(),
        affirmationId: chosen.id,
      });
    }

    window.setTimeout(() => {
      setExitDirection(null);
      exitLockRef.current = false;
      setIs3DOverlayOpen(false);
      fireCockpitTransition('lock-in');
    }, 240);
  }, [recordCardRotation, fireCockpitTransition]);

  // Cycle directive directly from the compact Mission Control bar with cockpit glitch/sweep
  const handleCycleDirectiveInDashboard = useCallback(() => {
    const currentList = deckRef.current;
    const nextIdx = (deckIndexRef.current + 1) % currentList.length;
    const nextCard =
      currentList[nextIdx] ||
      getRandomAffirmation({ excludeId: affirmation.id, pillar: 'All' });
    deckIndexRef.current = nextIdx;
    setDeckIndex(nextIdx);
    setAffirmation(nextCard);
    recordCardRotation(nextCard.id);
    fireCockpitTransition('manual-cycle');
  }, [affirmation.id, recordCardRotation, fireCockpitTransition]);

  // Keyboard navigation when 3D card is open
  useEffect(() => {
    if (!is3DOverlayOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        triggerSwipeLeft();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        triggerSwipeRight();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIs3DOverlayOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [is3DOverlayOpen, triggerSwipeLeft, triggerSwipeRight]);

  // Global window pointer move/up listeners for ultra-smooth 120fps hardware-accelerated dragging & flick detection
  useEffect(() => {
    if (!is3DOverlayOpen) return;

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || !pointerStartRef.current) return;
      const now = performance.now();
      const dx = e.clientX - pointerStartRef.current.x;
      const dy = e.clientY - pointerStartRef.current.y;

      const dt = Math.max(1, now - pointerVelocityRef.current.lastTime);
      const instantVx = (e.clientX - pointerVelocityRef.current.lastX) / dt;
      pointerVelocityRef.current = {
        lastX: e.clientX,
        lastTime: now,
        vx: pointerVelocityRef.current.vx * 0.35 + instantVx * 0.65,
      };

      // Synchronously update DOM transform for zero-latency tracking
      applyLiveCardTransform(dx, dy, null);
      setDragDelta({ x: dx, y: dy });
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!isDraggingRef.current || !pointerStartRef.current) return;
      const dx = e.clientX - pointerStartRef.current.x;
      const velocityX = pointerVelocityRef.current.vx;
      isDraggingRef.current = false;
      pointerStartRef.current = null;
      setIsDragging(false);

      const decision = resolveSwipeAction(dx, 50, velocityX);
      if (decision === 'left') {
        triggerSwipeLeft();
      } else if (decision === 'right') {
        triggerSwipeRight();
      } else {
        applyLiveCardTransform(0, 0, null);
        setDragDelta({ x: 0, y: 0 });
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, [is3DOverlayOpen, triggerSwipeLeft, triggerSwipeRight, applyLiveCardTransform]);

  // Pointer down handler on the active 3D card
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exitLockRef.current) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button')) return;
    e.preventDefault();
    const now = performance.now();
    isDraggingRef.current = true;
    pointerStartRef.current = { x: e.clientX, y: e.clientY, time: now };
    pointerVelocityRef.current = { lastX: e.clientX, lastTime: now, vx: 0 };
    setIsDragging(true);
    setDragDelta({ x: 0, y: 0 });
  };

  const handleOpen3DDeck = () => {
    const freshDeck = createRandomizedAffirmationDeck('All');
    const reordered = [
      affirmation,
      ...freshDeck.filter((item) => item.id !== affirmation.id),
    ];
    deckRef.current = reordered;
    deckIndexRef.current = 0;
    exitLockRef.current = false;
    setDeck(reordered);
    setDeckIndex(0);
    setDragDelta({ x: 0, y: 0 });
    setExitDirection(null);
    setIs3DOverlayOpen(true);
    fireCockpitTransition('swipe-next');
  };

  const getPillarIcon = (pillar: AffirmationPillar) => {
    switch (pillar) {
      case 'Courage & Resolve':
        return <Flame className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
      case 'Daily Consistency':
        return <Compass className="w-3.5 h-3.5 text-cyan-300 shrink-0" />;
      case 'Sense of Duty':
        return <Award className="w-3.5 h-3.5 text-emerald-300 shrink-0" />;
      case 'Composure Under Fire':
        return <Crosshair className="w-3.5 h-3.5 text-rose-300 shrink-0" />;
    }
  };

  const currentTransform = computeCard3DTransform(
    dragDelta.x,
    dragDelta.y,
    exitDirection
  );
  const swipeRightIntensity = Math.max(0, currentTransform.swipeProgress);
  const swipeLeftIntensity = Math.max(0, -currentTransform.swipeProgress);
  const rotationMinutes = Math.round(rotationState.durationMs / 60000);

  // Transparent 3D Card Overlay: ONLY the 3D card & its swipe mechanics over a transparent background
  const overlayModal =
    is3DOverlayOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="false"
            aria-label="Daily Military Affirmation 3D Card"
            data-testid="affirmation-3d-overlay"
            className="fixed inset-0 z-[100] flex items-center justify-center p-5 sm:p-8 bg-transparent pointer-events-none select-none overflow-hidden"
          >
            {/* 3D Perspective Card Stack Stage (pointer-events-auto only on the card stage) */}
            <div className="relative w-full max-w-[420px] flex items-center justify-center affirmation-3d-stage pointer-events-auto">
              {/* 3rd Stacked Depth Card (tilted +5.2deg behind, tints according to 3rd quote's energy) */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-[32px] border-2 shadow-2xl affirmation-3d-card-base affirmation-3d-stack-back-2 ${thirdTheme.backCardClass}`}
              />

              {/* 2nd Stacked Depth Card (tilted -4.6deg behind, tints according to next quote's energy) */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-[32px] border-2 shadow-2xl affirmation-3d-card-base affirmation-3d-stack-back-1 ${nextTheme.backCardClass}`}
              />

              {/* Active Front 3D Swipeable Card Container (keeps text horizontal while outer 3D card shell tilts) */}
              <div
                key={currentDeckCard.id}
                ref={activeCardRef}
                onPointerDown={handlePointerDown}
                data-testid="affirmation-3d-active-card"
                data-energy-type={activeEnergy.energyType}
                data-rotation-minutes={rotationMinutes}
                data-transition-mode={cockpitProfile.mode}
                className={`relative w-full p-2.5 sm:p-3 flex flex-col justify-between cursor-grab active:cursor-grabbing touch-none ${
                  isDragging
                    ? 'affirmation-3d-card-dragging'
                    : exitDirection === 'left'
                    ? 'affirmation-3d-card-base affirmation-3d-exit-left'
                    : exitDirection === 'right'
                    ? 'affirmation-3d-card-base affirmation-3d-exit-right'
                    : 'affirmation-3d-card-base affirmation-3d-front-neutral'
                }`}
              >
                {/* Tilted 3D Energy Armor Card Shell (ONLY the card body/plates tilt; text stays 0deg upright!) */}
                <div
                  ref={cardShellRef}
                  aria-hidden="true"
                  data-testid="affirmation-3d-card-shell"
                  className={`pointer-events-none absolute inset-0 rounded-[32px] overflow-hidden border-2 affirmation-3d-shell-tilt ${
                    activeTheme.cardClass
                  } ${
                    swipeRightIntensity > 0.35
                      ? '!border-emerald-400 !shadow-[0_32px_85px_rgba(16,185,129,0.6)]'
                      : swipeLeftIntensity > 0.35
                      ? '!border-amber-400 !shadow-[0_32px_85px_rgba(251,191,36,0.55)]'
                      : ''
                  }`}
                >
                  {/* Layered Tactical Grid + Radial Energy Spotlight + Holographic Foil Sheen */}
                  <div className="absolute inset-0 affirmation-tactical-grid opacity-80" />
                  <div className={`absolute inset-0 ${activeTheme.spotlightClass}`} />
                  <div className="absolute inset-0 affirmation-holo-foil" />

                  {/* Top Specular Metallic Rim Light on Tilted Armor Shell */}
                  <div
                    className={`absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r ${activeTheme.rimGradientClass}`}
                  />
                </div>

                {/* Live Swipe Stamp Badges (Left = NEXT QUOTE, Right = CHOOSE CREED) */}
                {swipeLeftIntensity > 0.15 && (
                  <div
                    data-testid="swipe-left-indicator"
                    className="pointer-events-none absolute top-5 right-5 z-30 px-3 py-1 rounded-xl bg-amber-400/25 border-2 border-amber-300 text-amber-100 font-mono text-[11px] font-extrabold uppercase tracking-wider rotate-6 shadow-lg"
                  >
                    NEXT QUOTE
                  </div>
                )}
                {swipeRightIntensity > 0.15 && (
                  <div
                    data-testid="swipe-right-indicator"
                    className="pointer-events-none absolute top-5 left-5 z-30 px-3 py-1 rounded-xl bg-emerald-400/25 border-2 border-emerald-300 text-emerald-100 font-mono text-[11px] font-extrabold uppercase tracking-wider -rotate-6 shadow-lg"
                  >
                    CHOOSE CREED
                  </div>
                )}

                {/* Upright Collector Creed Chamber (0deg rotation — never tilted, razor-sharp geometry) */}
                <div
                  data-testid="affirmation-3d-content-upright"
                  data-cockpit-sweeping={isCockpitSweeping ? 'true' : 'false'}
                  className={`relative z-10 rounded-[24px] bg-slate-950/92 backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_18px_42px_rgba(0,0,0,0.75)] px-5 py-5 sm:px-6 sm:py-6 flex flex-col justify-between gap-3.5 overflow-hidden ${
                    isCockpitSweeping ? 'cockpit-hud-glitch-active' : ''
                  }`}
                >
                  {/* Cockpit Radar-Sweep Laser Beam & Scanline Burst Overlay (fires on every card update) */}
                  <div
                    key={`sweep-${transitionPulseId}`}
                    aria-hidden="true"
                    data-testid="cockpit-transition-sweep"
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[24px]"
                  >
                    {/* High-Intensity Update Laser Sweep Beam */}
                    <div
                      className="absolute inset-y-0 -left-1/4 w-2/3 cockpit-laser-sweep-beam"
                      style={{ background: cockpitProfile.sweepBeamGradient }}
                    />
                    {/* Avionics CRT Scanline Interference Burst */}
                    <div className="absolute inset-0 cockpit-scanline-burst" />
                    {/* Continuous Subtle Ambient Cockpit Radar Shimmer */}
                    <div
                      className="absolute inset-y-0 -left-1/3 w-1/2 cockpit-ambient-radar-line"
                      style={{ background: cockpitProfile.sweepBeamGradient }}
                    />
                  </div>

                  {/* Ambient Energy Glow & Specular Rim inside Upright Chamber */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 opacity-85 ${activeTheme.spotlightClass}`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-12 top-0 h-[1.5px] bg-gradient-to-r ${activeTheme.rimGradientClass}`}
                  />

                  {/* 4 Precision Corner Reticles aligned 100% with Upright Typography */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 rounded-tl-sm ${activeTheme.cornerBorderClass}`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 rounded-tr-sm ${activeTheme.cornerBorderClass}`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 rounded-bl-sm ${activeTheme.cornerBorderClass}`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 rounded-br-sm ${activeTheme.cornerBorderClass}`}
                  />

                  {/* Top Telemetry Header: Academy Serial + Pillar & Energy Core Signature */}
                  <div className="relative z-10 flex items-start justify-between gap-2.5 pt-0.5">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase">
                        <span
                          data-testid="affirmation-3d-card-counter"
                          className={`font-extrabold ${activeTheme.secondaryTextClass}`}
                        >
                          {currentDeckCard.serialCode}
                        </span>
                        <span className="text-white/35">·</span>
                        <span className="inline-flex items-center gap-1 text-white/95 font-semibold">
                          {getPillarIcon(currentDeckCard.pillar)}
                          <span className="truncate">{currentDeckCard.pillar}</span>
                        </span>
                      </div>
                      <div className="font-mono text-[9px] text-white/60 uppercase tracking-widest truncate">
                        {currentDeckCard.olqCode}
                      </div>
                    </div>

                    {/* Quote Energy Signature Capsule */}
                    <div
                      data-testid="affirmation-energy-signature"
                      className={`flex flex-col items-end shrink-0 px-2.5 py-1.5 rounded-xl border ${activeTheme.energyPillClass}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full animate-pulse ${activeTheme.energyDotClass}`}
                        />
                        <span
                          className={`font-mono text-[10px] font-extrabold uppercase tracking-wider ${activeTheme.accentTextClass}`}
                        >
                          {activeEnergy.energyName}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="font-mono text-[8px] uppercase tracking-widest text-white/70">
                          {activeEnergy.intensityScore}% ENERGY
                        </span>
                        <div className="flex items-end gap-0.5 h-2.5" aria-hidden="true">
                          <span
                            className={`w-1 h-1.5 rounded-xs ${activeTheme.energyBarClass}`}
                          />
                          <span
                            className={`w-1 h-2 rounded-xs ${activeTheme.energyBarClass}`}
                          />
                          <span
                            className={`w-1 h-2.5 rounded-xs ${activeTheme.energyBarClass}`}
                          />
                          <span
                            className={`w-1 h-2.5 rounded-xs ${activeTheme.energyBarClass}`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Cockpit HUD Telemetry Sync Bar */}
                  <div
                    data-testid="cockpit-hud-telemetry"
                    className="relative z-10 flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 font-mono text-[9px] tracking-widest uppercase"
                  >
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${activeTheme.accentTextClass}`}>
                      <Radio className="w-3 h-3 shrink-0 animate-pulse" />
                      <span>{cockpitProfile.telemetryCode}</span>
                    </span>
                    <span className="text-white/65 truncate">
                      {isCockpitSweeping
                        ? cockpitProfile.hudStatusLabel
                        : `COCKPIT HUD LOCK · ${rotationMinutes}M CYCLE`}
                    </span>
                  </div>

                  {/* Center Quote Chamber with Glowing Vertical Energy Blade & Upright Typography */}
                  <div className="relative z-10 my-0.5 rounded-2xl bg-white/[0.04] border border-white/10 p-4 sm:p-5 overflow-hidden">
                    {/* Glowing Vertical Energy Blade */}
                    <div
                      aria-hidden="true"
                      className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b ${activeTheme.quoteBladeClass}`}
                    />

                    {/* Subtle Watermark Quote Mark */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 right-3 font-serif text-7xl leading-none text-white/[0.06] select-none"
                    >
                      &ldquo;
                    </div>

                    <blockquote
                      data-testid="affirmation-3d-quote-text"
                      className="relative z-10 pl-2.5 font-serif text-[19px] sm:text-[21px] text-white font-semibold leading-[1.42] tracking-tight"
                    >
                      &ldquo;{currentDeckCard.quote}&rdquo;
                    </blockquote>

                    {/* Officer Attribution Plaque */}
                    <div className="relative z-10 mt-3.5 pt-3 border-t border-white/12 pl-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span
                        data-testid="affirmation-3d-attribution"
                        className={`font-mono text-xs font-bold ${activeTheme.secondaryTextClass}`}
                      >
                        — {currentDeckCard.attribution}
                      </span>
                      <span className="font-mono text-[10px] text-white/70">
                        {currentDeckCard.unitOrContext}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Tactile Single-Line Swipe Action Dock */}
                  <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerSwipeLeft();
                      }}
                      data-testid="affirmation-swipe-left-btn"
                      className={`px-2.5 sm:px-3 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 inline-flex items-center justify-center gap-1 font-mono text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${activeTheme.accentTextClass} hover:text-white transition cursor-pointer`}
                    >
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Swipe Left · Next</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerSwipeRight();
                      }}
                      data-testid="affirmation-swipe-right-btn"
                      className="px-2.5 sm:px-3 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.25)] inline-flex items-center justify-center gap-1 font-mono text-[10px] sm:text-[11px] font-bold whitespace-nowrap text-emerald-200 hover:text-white transition cursor-pointer"
                    >
                      <span>Swipe Right · Lock</span>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {overlayModal}

      {/* Compact chosen-affirmation / tactical directive bar in Mission Control with Cockpit Sweep Animation */}
      <section
        aria-label="Active Daily Affirmation"
        data-testid="daily-affirmation-widget"
        data-transition-mode={dashboardCockpitProfile.mode}
        className={`relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 px-4 py-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isCockpitSweeping ? 'cockpit-hud-glitch-active' : ''
        }`}
      >
        {/* Cockpit Radar-Sweep Beam across the Mission Control Directive Card on Update */}
        <div
          key={`dashboard-sweep-${transitionPulseId}`}
          aria-hidden="true"
          data-testid="dashboard-directive-sweep"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-2xl"
        >
          <div
            className="absolute inset-y-0 -left-1/4 w-1/2 cockpit-laser-sweep-beam"
            style={{ background: dashboardCockpitProfile.sweepBeamGradient }}
          />
        </div>

        <div className="relative z-20 flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#7857DE]/10 border border-[#7857DE]/20 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <Shield className="w-4 h-4 text-[#7857DE]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
              <span className="font-bold uppercase tracking-wider text-[#7857DE]">
                {affirmation.serialCode} · {affirmation.pillar}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-600 font-semibold uppercase tracking-wider">
                {dashboardEnergy.energyName} Energy
              </span>
              <span className="text-slate-300">·</span>
              <span
                data-testid="affirmation-commit-btn"
                className="inline-flex items-center gap-1 text-emerald-700 font-semibold"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Discipline Locked In</span>
              </span>
            </div>
            <p
              data-testid="affirmation-quote-text"
              className="font-serif text-sm text-slate-900 font-medium truncate mt-0.5"
            >
              &ldquo;{affirmation.quote}&rdquo;{' '}
              <span className="font-mono text-xs text-slate-500 not-italic">
                — {affirmation.attribution}
              </span>
            </p>
          </div>
        </div>

        <div className="relative z-20 flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCycleDirectiveInDashboard}
            data-testid="cycle-directive-btn"
            title="Sweep to Next Tactical Creed"
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-mono text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#7857DE] ${
                isCockpitSweeping ? 'animate-spin' : ''
              }`}
            />
            <span>Sweep</span>
          </button>

          <button
            type="button"
            onClick={handleOpen3DDeck}
            data-testid="open-3d-deck-btn"
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300" />
            <span>3D Card</span>
          </button>
        </div>
      </section>
    </>
  );
};

