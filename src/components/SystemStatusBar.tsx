import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  Check,
  Layers,
  Maximize2,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  CHECK_IN_OPTIONS,
  HolographicFocusTier,
  ReadinessCheckInId,
  WEEKDAY_ORDER,
  WeekdayShort,
  computeHolographicFocusAura,
  computeSystemReadinessTelemetry,
} from '../utils/systemStatusEngine';

const SYSTEM_CHECKIN_STORAGE_KEY = 'officer_system_status_checkin_v1';

interface StoredCheckInState {
  checkInId: ReadinessCheckInId;
  checkedDays: WeekdayShort[];
  overrideTier?: HolographicFocusTier | 'AUTO';
}

const PULSE_SEQUENCE = [0, 1, 2, 1, 0, -1, 1, 2];

const FOCUS_TIER_BUTTONS: {
  id: HolographicFocusTier | 'AUTO';
  label: string;
  shortLabel: string;
}[] = [
  { id: 'AUTO', label: 'Auto Sync', shortLabel: 'AUTO' },
  { id: 'OVERDRIVE', label: 'Overdrive', shortLabel: 'OVERDRIVE' },
  { id: 'DEEP_LOCK', label: 'Deep Lock', shortLabel: 'DEEP LOCK' },
  { id: 'STEADY_SYNC', label: 'Steady', shortLabel: 'STEADY' },
  { id: 'RECOVERY_PULSE', label: 'Recovery', shortLabel: 'RECOVERY' },
];

export interface SystemStatusBarProps {
  masteryPercent?: number;
  hydrationPercent?: number;
  timerRunning?: boolean;
  focusMinutesThisWeek?: number;
}

export const SystemStatusBar: React.FC<SystemStatusBarProps> = ({
  masteryPercent = 72,
  hydrationPercent = 68,
  timerRunning = false,
  focusMinutesThisWeek = 185,
}) => {
  const [storedState, setStoredState] = useState<StoredCheckInState>(() => {
    try {
      const raw = localStorage.getItem(SYSTEM_CHECKIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredCheckInState>;
        if (
          parsed &&
          typeof parsed.checkInId === 'string' &&
          Array.isArray(parsed.checkedDays)
        ) {
          return {
            checkInId: parsed.checkInId as ReadinessCheckInId,
            checkedDays: parsed.checkedDays as WeekdayShort[],
            overrideTier: parsed.overrideTier || 'AUTO',
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return {
      checkInId: 'combat_ready',
      checkedDays: ['MO', 'TU', 'WE', 'TH', 'FR'],
      overrideTier: 'AUTO',
    };
  });

  const [pulseStep, setPulseStep] = useState<number>(0);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);
  const [isHoloOverlayOpen, setIsHoloOverlayOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(SYSTEM_CHECKIN_STORAGE_KEY, JSON.stringify(storedState));
    } catch {
      // ignore storage errors
    }
  }, [storedState]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setPulseStep((prev) => (prev + 1) % PULSE_SEQUENCE.length);
    }, 3500);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!isHoloOverlayOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsHoloOverlayOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isHoloOverlayOpen]);

  const handleSelectCheckIn = (id: ReadinessCheckInId) => {
    setStoredState((prev) => ({ ...prev, checkInId: id }));
  };

  const handleSelectFocusTier = (tier: HolographicFocusTier | 'AUTO') => {
    setStoredState((prev) => ({ ...prev, overrideTier: tier }));
  };

  const handleToggleWeekday = (day: WeekdayShort) => {
    setStoredState((prev) => {
      const exists = prev.checkedDays.includes(day);
      const nextDays = exists
        ? prev.checkedDays.filter((d) => d !== day)
        : [...prev.checkedDays, day];
      return {
        ...prev,
        checkedDays: nextDays.length > 0 ? nextDays : [day],
      };
    });
  };

  const livePulseOffset = PULSE_SEQUENCE[pulseStep] ?? 0;

  const telemetry = computeSystemReadinessTelemetry({
    checkInId: storedState.checkInId,
    checkedDays: storedState.checkedDays,
    livePulseOffset,
    masteryPercent,
    hydrationPercent,
    chartWidth: 220,
    chartHeight: 42,
  });

  const holoAura = computeHolographicFocusAura({
    readinessPercent: telemetry.readinessPercent,
    cognitiveSyncPct: telemetry.cognitiveSyncPct,
    staminaIndexPct: telemetry.staminaIndexPct,
    timerRunning,
    focusMinutesThisWeek,
    overrideTier: storedState.overrideTier || 'AUTO',
  });

  const { chartGeometry, checkIn } = telemetry;
  const activeCoord =
    selectedSlotIdx !== null && chartGeometry.coordinates[selectedSlotIdx]
      ? chartGeometry.coordinates[selectedSlotIdx]
      : chartGeometry.coordinates[chartGeometry.coordinates.length - 1];

  return (
    <>
      <section
        aria-label="System Status and Daily Mission Check-In"
        data-testid="system-status-bar"
        data-checkin-state={checkIn.id}
        data-holo-tier={holoAura.tier}
        className="rounded-2xl bg-[#FFFEFF] border border-[#E5DDF9] px-4 py-3 shadow-[0_2px_10px_rgba(120,87,222,0.05)] text-[#211F28]"
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          {/* LEFT: Compact Readiness Ring + Core Metrics (Zero Neon Glow) */}
          <div className="flex items-center justify-between sm:justify-start gap-3.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <div
                className="relative w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
                onClick={() => setIsHoloOverlayOpen(true)}
                title="Inspect Readiness Details"
              >
                <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
                  <circle
                    cx="54"
                    cy="54"
                    r={holoAura.coreRingRadius}
                    fill="none"
                    stroke="#EDE8FA"
                    strokeWidth="8"
                  />
                  <circle
                    cx="54"
                    cy="54"
                    r={holoAura.coreRingRadius}
                    fill="none"
                    stroke="#7857DE"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={holoAura.coreRingCircumference}
                    strokeDashoffset={holoAura.coreRingDashOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span
                  data-testid="system-readiness-score"
                  className="absolute font-mono font-bold text-xs text-[#211F28] tabular-nums"
                >
                  {telemetry.readinessScore10}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#7857DE]">
                  <span>DAILY READINESS</span>
                  <span className="text-[#A29DB1]" aria-hidden="true">·</span>
                  <span data-testid="system-status-code" className="text-[#059669]">
                    {checkIn.statusCode.replace(' // ', ' · ')}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#211F28] flex items-center gap-2 tabular-nums mt-0.5">
                  <span>{telemetry.readinessPercent}% Ready</span>
                  <span className="text-[#A29DB1]" aria-hidden="true">·</span>
                  <span className="text-[11px] font-mono text-[#059669]">
                    {telemetry.deltaVsYesterday}
                  </span>
                </div>
              </div>
            </div>

            {/* Compact 3-Metric Strip */}
            <div
              data-testid="holo-focus-glow-gauges"
              className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#EDE8FA]"
            >
              {holoAura.nodes.map((node) => (
                <div
                  key={node.id}
                  data-testid={`holo-focus-node-${node.id}`}
                  className="px-2.5 py-1 rounded-xl bg-[#FAF8FF] border border-[#E5DDF9] text-left"
                >
                  <div className="text-[9px] font-mono text-[#6E6A7C] uppercase">
                    {node.label}
                  </div>
                  <div className="text-xs font-mono font-bold text-[#211F28] tabular-nums">
                    {node.valuePct}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CENTER: Compact Daily Check-In + Weekday Cadence */}
          <div className="flex flex-wrap items-center gap-2.5 xl:border-x xl:border-[#EDE8FA] xl:px-3.5">
            <div className="flex items-center gap-1 flex-wrap">
              {CHECK_IN_OPTIONS.map((opt) => {
                const isSelected = opt.id === checkIn.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectCheckIn(opt.id)}
                    data-testid={`checkin-option-${opt.id}`}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#19171E] text-white shadow-2xs'
                        : 'bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#6E6A7C] hover:text-[#211F28] border border-[#E5DDF9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              {WEEKDAY_ORDER.map((day) => {
                const checked = storedState.checkedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleWeekday(day)}
                    data-testid={`checkin-day-${day}`}
                    aria-pressed={checked}
                    className={`w-6 h-6 rounded-full font-mono text-[9px] font-bold flex items-center justify-center transition cursor-pointer shrink-0 ${
                      checked
                        ? 'bg-[#7857DE] text-white'
                        : 'bg-[#FAF8FF] text-[#6E6A7C] hover:bg-[#F3EFFF] border border-[#DFD6F7]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
              <span className="text-[10px] font-mono font-semibold text-[#059669] ml-1 tabular-nums">
                {telemetry.checkedDaysCount}/7d
              </span>
            </div>
          </div>

          {/* RIGHT: Compact Sparkline SVG + Inspect Button */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div
              data-testid="system-status-chart-card"
              className="flex items-center gap-2.5 bg-[#FAF8FF] border border-[#E5DDF9] rounded-xl px-3 py-1.5"
            >
              <div className="text-left">
                <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-[#6E6A7C]">
                  <Activity className="w-3 h-3 text-[#7857DE]" />
                  <span>{activeCoord.slotLabel}</span>
                </div>
                <div
                  data-testid="system-status-active-point-readout"
                  className="text-xs font-mono font-bold text-[#211F28] tabular-nums"
                >
                  {activeCoord.readinessPct}% Ready
                </div>
              </div>

              <div className="w-[116px] h-[34px] relative">
                <svg
                  viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Mission readiness real-time SVG line chart"
                  data-testid="system-status-svg-chart"
                >
                  <defs>
                    <linearGradient id="readinessAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7857DE" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#7857DE" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  <path
                    d={chartGeometry.areaPathD}
                    fill="url(#readinessAreaGrad)"
                    data-testid="system-status-svg-area"
                  />

                  <path
                    d={chartGeometry.smoothPathD}
                    fill="none"
                    stroke="#7857DE"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    data-testid="system-status-svg-line"
                  />

                  {chartGeometry.coordinates.map((coord, idx) => {
                    const isLast = idx === chartGeometry.coordinates.length - 1;
                    const isHovered = selectedSlotIdx === idx;
                    return (
                      <circle
                        key={coord.slotLabel}
                        cx={coord.x}
                        cy={coord.y}
                        r={isLast || isHovered ? 3 : 2}
                        fill={isLast || isHovered ? '#7857DE' : '#FFFEFF'}
                        stroke="#7857DE"
                        strokeWidth="1.5"
                        className="cursor-pointer"
                        onMouseEnter={() => setSelectedSlotIdx(idx)}
                        onMouseLeave={() => setSelectedSlotIdx(null)}
                        onClick={() =>
                          setSelectedSlotIdx((prev) => (prev === idx ? null : idx))
                        }
                      />
                    );
                  })}
                </svg>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHoloOverlayOpen(true)}
              data-testid="toggle-holo-status-overlay-btn"
              className="px-2.5 py-2 rounded-xl bg-[#FAF8FF] hover:bg-[#F3EFFF] border border-[#DFD6F7] text-[11px] font-semibold text-[#211F28] flex items-center gap-1.5 transition cursor-pointer shrink-0"
              title="Open Detailed Readiness Inspector"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#7857DE]" />
              <span className="hidden sm:inline">Details</span>
            </button>
          </div>
        </div>
      </section>

      {/* CLEAN READINESS DETAILS MODAL (ON DEMAND ONLY) */}
      {isHoloOverlayOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Holographic System Status Focus Overlay"
            data-testid="holographic-system-status-overlay"
            className="fixed inset-0 z-[110] holo-hud-overlay-backdrop flex items-center justify-center p-4 sm:p-6 animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsHoloOverlayOpen(false);
              }
            }}
          >
            <div className="holo-hud-overlay-panel relative w-full max-w-2xl rounded-[28px] p-5 sm:p-6 text-white">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#28C8E8]">
                    <Layers className="w-3.5 h-3.5" />
                    <span>SYSTEM READINESS TELEMETRY</span>
                  </div>
                  <h2 className="font-serif font-bold text-xl text-white mt-0.5">
                    {holoAura.tierLabel} · {holoAura.focusLevelPct}% Focus Resonance
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">{holoAura.tierSubtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsHoloOverlayOpen(false)}
                  data-testid="close-holo-status-overlay-btn"
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono font-bold text-white flex items-center gap-1.5 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 py-5 items-center">
                <div className="sm:col-span-5 flex flex-col items-center text-center">
                  <div
                    data-testid="holo-overlay-concentric-core"
                    className="relative w-36 h-36 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 220 220" className="w-full h-full -rotate-90">
                      <circle
                        cx="110"
                        cy="110"
                        r="82"
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="110"
                        cy="110"
                        r="82"
                        fill="none"
                        stroke={holoAura.nodes[0].glowHex}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 82}
                        strokeDashoffset={
                          2 * Math.PI * 82 * (1 - holoAura.nodes[0].valuePct / 100)
                        }
                      />
                      <circle
                        cx="110"
                        cy="110"
                        r="64"
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="7"
                      />
                      <circle
                        cx="110"
                        cy="110"
                        r="64"
                        fill="none"
                        stroke={holoAura.nodes[1].glowHex}
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 64}
                        strokeDashoffset={
                          2 * Math.PI * 64 * (1 - holoAura.nodes[1].valuePct / 100)
                        }
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span
                        data-testid="holo-overlay-focus-pct"
                        className="font-mono font-bold text-2xl text-white tabular-nums"
                      >
                        {holoAura.focusLevelPct}%
                      </span>
                      <span className="font-mono text-[9px] text-slate-300 uppercase">
                        {holoAura.tier}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    {holoAura.nodes.map((node) => (
                      <div
                        key={node.id}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-center"
                      >
                        <div className="text-[10px] font-mono text-slate-300">
                          {node.label}
                        </div>
                        <div className="text-base font-mono font-bold text-white tabular-nums mt-0.5">
                          {node.valuePct}%
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 mb-2">
                      <span className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-[#28C8E8]" />
                        <span>FOCUS MODE CALIBRATION</span>
                      </span>
                      <span>{storedState.overrideTier || 'AUTO'}</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {FOCUS_TIER_BUTTONS.map((btn) => {
                        const isActive =
                          (storedState.overrideTier || 'AUTO') === btn.id;
                        return (
                          <button
                            key={btn.id}
                            type="button"
                            onClick={() => handleSelectFocusTier(btn.id)}
                            data-testid={`holo-tier-btn-${btn.id}`}
                            className={`px-2 py-1.5 rounded-lg font-mono text-[10px] font-bold transition cursor-pointer ${
                              isActive
                                ? 'bg-[#28C8E8] text-[#15131D]'
                                : 'bg-white/5 hover:bg-white/10 text-slate-300'
                            }`}
                          >
                            {btn.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
