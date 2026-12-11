import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  Flag,
  CheckCircle2,
  Navigation,
  Volume2,
  VolumeX,
  Music,
  TrendingUp,
  Award,
  Timer,
  Flame,
  Plus,
  Trash2,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import {
  calculate1600mReferenceSplits,
  evaluateSplitPerformance,
  filterGpsSample,
  formatSplitTime,
  formatStopwatchMs,
  formatPaceMinPerKm,
  calculateRunSpeedKmh,
  calculatePaceSecondsPerKm,
  GpsPointSample,
} from '../../utils/apexEngine';
import {
  ApexRunSessionRecord,
  ApexRunLapSplit,
  APEX_WEEKLY_RUNNING_PLAN,
} from '../../data/apexData';
import { sounds } from '../../data/initialData';

interface ApexRunTrackerTabProps {
  target1600mSeconds: number;
  onUpdateTargetSeconds: (sec: number) => void;
  runSessions: ApexRunSessionRecord[];
  onSaveRunSession: (session: Omit<ApexRunSessionRecord, 'id'>) => void;
  onDeleteRunSession: (id: string) => void;
}

const WARMUP_STEPS = [
  'Ankle Circles & 20 Wall Tibialis Raises (Shin Protection)',
  'Dynamic Leg Swings (Front-to-Back & Lateral × 10)',
  'High Knees & A-Skips (2 × 20m Cadence Primer)',
  '2 × 60m Progressive Track Strides at 1,600m Race Pace',
];

export const ApexRunTrackerTab: React.FC<ApexRunTrackerTabProps> = ({
  target1600mSeconds,
  onUpdateTargetSeconds,
  runSessions,
  onSaveRunSession,
  onDeleteRunSession,
}) => {
  // Target editor state
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetMinsInput, setTargetMinsInput] = useState(Math.floor(target1600mSeconds / 60));
  const [targetSecsInput, setTargetSecsInput] = useState(target1600mSeconds % 60);

  const targetSummary = useMemo(
    () => calculate1600mReferenceSplits(target1600mSeconds),
    [target1600mSeconds]
  );

  // Session setup state
  const [sessionType, setSessionType] = useState<ApexRunSessionRecord['sessionType']>('Timed 1,600m Test');
  const [trackingMode, setTrackingMode] = useState<ApexRunSessionRecord['trackingMode']>('manual_track');
  const [surface, setSurface] = useState<ApexRunSessionRecord['surface']>('Dirt / Academy Ground');
  const [checkedWarmups, setCheckedWarmups] = useState<string[]>([WARMUP_STEPS[0], WARMUP_STEPS[1]]);

  // Drift-free stopwatch state
  const [runStatus, setRunStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const startPerfRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);

  // Distance, speed & splits state
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState<number | null>(null);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState(0);
  const [gpsStatus, setGpsStatus] = useState<'inactive' | 'searching' | 'locked' | 'unavailable'>('inactive');
  const [splits, setSplits] = useState<ApexRunLapSplit[]>([]);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const lastGpsSampleRef = useRef<GpsPointSample | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Post-run / Manual log state
  const [effortRpe] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [runNotes, setRunNotes] = useState('');
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualDistanceM, setManualDistanceM] = useState(1600);
  const [manualMins, setManualMins] = useState(5);
  const [manualSecs, setManualSecs] = useState(46);
  const [manualLap1, setManualLap1] = useState(83);
  const [manualLap2, setManualLap2] = useState(86);
  const [manualLap3, setManualLap3] = useState(90);
  const [manualLap4, setManualLap4] = useState(87);

  // Audio cue & local music player state
  const [voiceCuesEnabled, setVoiceCuesEnabled] = useState(true);
  const [audioTrackName, setAudioTrackName] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const speakCue = (text: string) => {
    if (!voiceCuesEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  // Drift-free timer loop
  useEffect(() => {
    if (runStatus !== 'running') return;
    startPerfRef.current = performance.now();
    const interval = setInterval(() => {
      if (startPerfRef.current !== null) {
        const now = performance.now();
        const total = accumulatedMsRef.current + (now - startPerfRef.current);
        setElapsedMs(total);

        // If demo simulation mode is explicitly selected, simulate realistic 17.2 km/h track progression
        if (trackingMode === 'demo_simulation') {
          const totalSec = total / 1000;
          const simSpeed = 17.2 + Math.sin(totalSec / 6) * 0.6;
          const simDist = Math.min(1600, Math.round((totalSec * (17.25 / 3.6)) * 10) / 10);
          setCurrentSpeedKmh(Math.round(simSpeed * 10) / 10);
          setMaxSpeedKmh((prev) => Math.max(prev, Math.round(simSpeed * 10) / 10));
          setDistanceMeters(simDist);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [runStatus, trackingMode]);

  // Geolocation watcher for Outdoor GPS mode
  useEffect(() => {
    if (runStatus === 'running' && trackingMode === 'gps_live') {
      if (!('geolocation' in navigator)) {
        setGpsStatus('unavailable');
        return;
      }
      setGpsStatus('searching');
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          setGpsStatus('locked');
          const nextSample: GpsPointSample = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracyMeters: pos.coords.accuracy,
            timestampMs: pos.timestamp || Date.now(),
            speedMps: pos.coords.speed,
          };
          const filtered = filterGpsSample(lastGpsSampleRef.current, nextSample);
          if (filtered.accepted) {
            lastGpsSampleRef.current = nextSample;
            setDistanceMeters((prev) => Math.round((prev + filtered.distanceDeltaMeters) * 10) / 10);
            setCurrentSpeedKmh(filtered.speedKmh);
            if (filtered.speedKmh > 0) {
              setMaxSpeedKmh((prev) => Math.max(prev, filtered.speedKmh));
            }
          }
        },
        () => {
          setGpsStatus('unavailable');
          setCurrentSpeedKmh(null);
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 8000 }
      );
      watchIdRef.current = id;
      return () => {
        navigator.geolocation.clearWatch(id);
      };
    } else {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }
  }, [runStatus, trackingMode]);

  const handleStartRun = () => {
    sounds.playClick();
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    setDistanceMeters(0);
    setSplits([]);
    setCurrentSpeedKmh(trackingMode === 'demo_simulation' ? 17.2 : null);
    setMaxSpeedKmh(0);
    setConfirmDiscard(false);
    lastGpsSampleRef.current = null;
    setRunStatus('running');
    speakCue(`Operation Run started. Target 1600 meters in ${targetSummary.formattedTargetTime}.`);
  };

  const handlePauseRun = () => {
    sounds.playClick();
    if (startPerfRef.current !== null) {
      accumulatedMsRef.current += performance.now() - startPerfRef.current;
      startPerfRef.current = null;
    }
    setRunStatus('paused');
    speakCue('Run paused.');
  };

  const handleResumeRun = () => {
    sounds.playClick();
    startPerfRef.current = performance.now();
    setRunStatus('running');
    speakCue('Resuming run.');
  };

  const handleRecord400mLap = () => {
    sounds.playSuccess();
    const currentTotalSec = Math.round((elapsedMs / 1000) * 10) / 10;
    const prevCumSec = splits.length > 0 ? splits[splits.length - 1].cumulativeSeconds : 0;
    const lapSec = Math.max(1, Math.round((currentTotalSec - prevCumSec) * 10) / 10);
    const nextLapNumber = splits.length + 1;
    const newDist = Math.max(distanceMeters, nextLapNumber * 400);
    const refSplit = targetSummary.splits[nextLapNumber - 1];
    const lapSpeedKmh = calculateRunSpeedKmh(400, lapSec);

    const newSplit: ApexRunLapSplit = {
      lapNumber: nextLapNumber,
      distanceMeters: nextLapNumber * 400,
      cumulativeSeconds: currentTotalSec,
      lapSeconds: lapSec,
      targetCumulativeSeconds: refSplit?.targetCumulativeSeconds,
    };

    const updatedSplits = [...splits, newSplit];
    setSplits(updatedSplits);
    setDistanceMeters(newDist);
    setCurrentSpeedKmh(lapSpeedKmh);
    setMaxSpeedKmh((prev) => Math.max(prev, lapSpeedKmh));

    if (refSplit) {
      const comp = evaluateSplitPerformance(newSplit.distanceMeters, currentTotalSec, refSplit.targetCumulativeSeconds);
      speakCue(`${newSplit.distanceMeters} meters. Split ${formatSplitTime(currentTotalSec, false)}. ${comp.formattedDelta}.`);
    } else {
      speakCue(`Lap ${nextLapNumber} recorded.`);
    }

    // Auto-finish if 4th lap (1600m) in Timed 1,600m Test
    if (sessionType === 'Timed 1,600m Test' && nextLapNumber === 4) {
      if (startPerfRef.current !== null) {
        accumulatedMsRef.current += performance.now() - startPerfRef.current;
        startPerfRef.current = null;
      }
      setRunStatus('completed');
    }
  };

  const handleFinishRun = () => {
    sounds.playCompleteChime();
    if (startPerfRef.current !== null) {
      accumulatedMsRef.current += performance.now() - startPerfRef.current;
      startPerfRef.current = null;
    }
    if (distanceMeters === 0 && splits.length === 0) {
      setDistanceMeters(1600);
    }
    setRunStatus('completed');
    speakCue('Run session finished. Review your performance report below.');
  };

  const handleSaveCompletedLiveRun = () => {
    const finalDurationSec = Math.max(1, Math.round((elapsedMs / 1000) * 10) / 10);
    const finalDistM = distanceMeters > 0 ? distanceMeters : splits.length > 0 ? splits[splits.length - 1].distanceMeters : 1600;
    const avgPace = calculatePaceSecondsPerKm(finalDistM, finalDurationSec);
    const avgSpeed = calculateRunSpeedKmh(finalDistM, finalDurationSec);

    const existingBest1600 = runSessions
      .filter((r) => r.distanceMeters === 1600 && r.trackingMode !== 'demo_simulation')
      .reduce((min, r) => Math.min(min, r.durationSeconds), Infinity);

    const isPb =
      finalDistM === 1600 &&
      trackingMode !== 'demo_simulation' &&
      finalDurationSec < existingBest1600;

    onSaveRunSession({
      date: new Date().toISOString().slice(0, 10),
      timestamp: new Date().toISOString(),
      sessionType,
      trackingMode,
      distanceMeters: finalDistM,
      durationSeconds: finalDurationSec,
      targetSeconds: target1600mSeconds,
      averagePaceSecondsPerKm: avgPace,
      averageSpeedKmh: avgSpeed,
      maxSpeedKmh: maxSpeedKmh || avgSpeed,
      splits,
      effortRpe,
      surface,
      warmUpCompleted: checkedWarmups.length >= 2,
      notes:
        runNotes.trim() ||
        `${sessionType} (${trackingMode === 'demo_simulation' ? 'Demo Preview' : surface}) logged via Operation Run.`,
      isPersonalBest1600m: isPb,
    });

    setRunStatus('idle');
    setElapsedMs(0);
    setDistanceMeters(0);
    setSplits([]);
    setRunNotes('');
  };

  const handleLogManual1600m = (e: React.FormEvent) => {
    e.preventDefault();
    const totalSec = manualMins * 60 + manualSecs;
    if (totalSec <= 0) return;

    const c1 = manualLap1;
    const c2 = manualLap1 + manualLap2;
    const c3 = c2 + manualLap3;
    const c4 = manualDistanceM === 1600 ? totalSec : c3 + manualLap4;

    const manualSplits: ApexRunLapSplit[] =
      manualDistanceM === 1600
        ? [
            { lapNumber: 1, distanceMeters: 400, cumulativeSeconds: c1, lapSeconds: manualLap1, targetCumulativeSeconds: targetSummary.splits[0].targetCumulativeSeconds },
            { lapNumber: 2, distanceMeters: 800, cumulativeSeconds: c2, lapSeconds: manualLap2, targetCumulativeSeconds: targetSummary.splits[1].targetCumulativeSeconds },
            { lapNumber: 3, distanceMeters: 1200, cumulativeSeconds: c3, lapSeconds: manualLap3, targetCumulativeSeconds: targetSummary.splits[2].targetCumulativeSeconds },
            { lapNumber: 4, distanceMeters: 1600, cumulativeSeconds: c4, lapSeconds: Math.max(1, totalSec - c3), targetCumulativeSeconds: targetSummary.splits[3].targetCumulativeSeconds },
          ]
        : [];

    const avgPace = calculatePaceSecondsPerKm(manualDistanceM, totalSec);
    const avgSpeed = calculateRunSpeedKmh(manualDistanceM, totalSec);
    const fastestLapSec = manualSplits.length > 0 ? Math.min(...manualSplits.map((s) => s.lapSeconds)) : totalSec / 4;
    const peakSpeed = calculateRunSpeedKmh(400, fastestLapSec);

    const existingBest1600 = runSessions
      .filter((r) => r.distanceMeters === 1600 && r.trackingMode !== 'demo_simulation')
      .reduce((min, r) => Math.min(min, r.durationSeconds), Infinity);

    onSaveRunSession({
      date: new Date().toISOString().slice(0, 10),
      timestamp: new Date().toISOString(),
      sessionType,
      trackingMode: 'manual_track',
      distanceMeters: manualDistanceM,
      durationSeconds: totalSec,
      targetSeconds: target1600mSeconds,
      averagePaceSecondsPerKm: avgPace,
      averageSpeedKmh: avgSpeed,
      maxSpeedKmh: peakSpeed,
      splits: manualSplits,
      effortRpe,
      surface,
      warmUpCompleted: checkedWarmups.length >= 2,
      notes: runNotes.trim() || `Manual ${manualDistanceM}m track run logged with 400m lap splits.`,
      isPersonalBest1600m: manualDistanceM === 1600 && totalSec < existingBest1600,
    });

    setRunNotes('');
    setShowManualModal(false);
  };

  // Best & Latest 1,600m statistics (strictly real runs)
  const real1600mRuns = useMemo(
    () => runSessions.filter((r) => r.distanceMeters === 1600 && r.trackingMode !== 'demo_simulation'),
    [runSessions]
  );

  const best1600mRun = useMemo(() => {
    if (real1600mRuns.length === 0) return null;
    return real1600mRuns.reduce((best, cur) => (cur.durationSeconds < best.durationSeconds ? cur : best), real1600mRuns[0]);
  }, [real1600mRuns]);

  const latest1600mRun = real1600mRuns[0] || null;

  const formattedStopwatch = formatStopwatchMs(elapsedMs);
  const elapsedSeconds = Math.max(0.1, elapsedMs / 1000);
  const liveEffectiveSpeedKmh =
    currentSpeedKmh !== null
      ? currentSpeedKmh
      : distanceMeters > 0
      ? calculateRunSpeedKmh(distanceMeters, elapsedSeconds)
      : 0;

  // Semicircular speedometer gauge calculation (0 to 24 km/h)
  const speedPercent = Math.min(100, Math.max(0, (liveEffectiveSpeedKmh / 24) * 100));
  const targetSpeedPercent = Math.min(100, (targetSummary.requiredAverageSpeedKmh / 24) * 100);

  return (
    <div className="space-y-6">
      {/* 1. 1,600M TARGET & REFERENCE SPLIT COMMAND HEADER */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5E0F0] pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#047857]">
              <Navigation className="w-3.5 h-3.5" />
              <span>OPERATION RUN · 1,600M PRECISION PACING ENGINE</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#211F28] mt-1">
              Target 1,600 m in{' '}
              <span className="font-mono text-[#7857DE]">{targetSummary.formattedTargetTime}</span>{' '}
              <span className="text-sm font-semibold text-[#6E6878]">
                ({targetSummary.requiredAverageSpeedKmh} km/h · {targetSummary.formattedRequiredPace})
              </span>
            </h2>
            <p className="text-xs text-[#6E6878] mt-1">
              {real1600mRuns.length === 1
                ? '1 recorded 1,600m run — Personal Best and Latest Result are currently the same baseline entry.'
                : `${real1600mRuns.length} verified 1,600m trials recorded. Compare live splits against your 400m reference markers.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setTargetMinsInput(Math.floor(target1600mSeconds / 60));
                setTargetSecsInput(target1600mSeconds % 60);
                setEditingTarget(!editingTarget);
              }}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#F3EFFF] hover:bg-[#E8DFFF] border border-[#D8CEF8] text-xs font-bold text-[#211F28] transition"
            >
              Edit Target ({targetSummary.formattedTargetTime})
            </button>
            <button
              onClick={() => setShowManualModal(!showManualModal)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#19171E] hover:bg-[#2E2A38] text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition"
            >
              <Plus className="w-4 h-4 text-[#A7F3D0]" />
              <span>Log Track / Ground Run</span>
            </button>
          </div>
        </div>

        {/* Editable Target Time Drawer */}
        {editingTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const newSec = Math.max(210, Math.min(900, targetMinsInput * 60 + targetSecsInput));
              onUpdateTargetSeconds(newSec);
              setEditingTarget(false);
            }}
            className="mt-4 p-4 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-3">
              <span className="text-[#211F28] font-bold">Set 1,600m Personal Target:</span>
              <input
                type="number"
                min={3}
                max={12}
                value={targetMinsInput}
                onChange={(e) => setTargetMinsInput(Number(e.target.value))}
                className="w-16 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono text-center"
                aria-label="Target minutes"
              />
              <span className="text-[#6E6878] font-mono">min</span>
              <input
                type="number"
                min={0}
                max={59}
                value={targetSecsInput}
                onChange={(e) => setTargetSecsInput(Number(e.target.value))}
                className="w-16 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono text-center"
                aria-label="Target seconds"
              />
              <span className="text-[#6E6878] font-mono">sec</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateTargetSeconds(330);
                  setEditingTarget(false);
                }}
                className="px-3 py-2 rounded-xl bg-white border border-[#D8CEF8] text-[#6E6878] hover:text-[#211F28] font-semibold"
              >
                Reset to 5:30
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#19171E] text-white font-bold"
              >
                Save Target
              </button>
            </div>
          </form>
        )}

        {/* 400M / 800M / 1200M / 1600M REFERENCE SPLIT STRIP (Responsive grid so mobile never overflows) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          {targetSummary.splits.map((sp, idx) => {
            const latestSplitSec = latest1600mRun?.splits?.[idx]?.cumulativeSeconds;
            const comparison =
              typeof latestSplitSec === 'number'
                ? evaluateSplitPerformance(sp.distanceMeters, latestSplitSec, sp.targetCumulativeSeconds)
                : null;
            const splitTints = [
              'bg-[#F3EFFF]/80 border-[#D8CEF8]',
              'bg-[#E6FFFA]/80 border-[#A7F3D0]',
              'bg-[#FEF9C3]/75 border-[#FDE047]',
              'bg-[#FCE7F3]/75 border-[#FBCFE8]',
            ];
            return (
              <div
                key={sp.distanceMeters}
                className={`p-3.5 rounded-2xl border flex flex-col justify-between min-w-0 ${splitTints[idx % splitTints.length]}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                  <span className="font-mono font-extrabold text-[#7857DE]">
                    Lap {idx + 1} · {sp.label}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#6E6878]">{sp.formattedLap}/lap</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6878]">Target Split</div>
                    <div className="text-lg sm:text-xl font-mono font-extrabold text-[#211F28] tabular-nums">
                      {sp.formattedCumulative}
                    </div>
                  </div>
                  {comparison && (
                    <div className="text-right">
                      <div className="text-[10px] text-[#6E6878]">Latest ({formatSplitTime(latestSplitSec!, false)})</div>
                      <div
                        className={`text-xs font-mono font-extrabold ${
                          comparison.status === 'ahead'
                            ? 'text-[#047857]'
                            : comparison.status === 'on_target'
                            ? 'text-[#7857DE]'
                            : 'text-amber-700'
                        }`}
                      >
                        {comparison.formattedDelta}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* PB vs Latest vs Target Comparison Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#E5E0F0] text-xs">
          <div className="p-3.5 rounded-2xl bg-[#E6FFFA]/85 border border-[#A7F3D0] flex items-center justify-between">
            <div>
              <div className="text-[#065F46] font-semibold">Personal Best (1,600m)</div>
              <div className="text-lg font-mono font-extrabold text-[#047857] mt-0.5 tabular-nums">
                {best1600mRun ? formatSplitTime(best1600mRun.durationSeconds, false) : 'Not tested yet'}
              </div>
            </div>
            <span className="text-[11px] font-mono font-bold text-[#047857]">
              {best1600mRun ? best1600mRun.date : 'Log trial'}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F3EFFF]/85 border border-[#D8CEF8] flex items-center justify-between">
            <div>
              <div className="text-[#5B43B6] font-semibold">Latest 1,600m Result</div>
              <div className="text-lg font-mono font-extrabold text-[#211F28] mt-0.5 tabular-nums">
                {latest1600mRun ? formatSplitTime(latest1600mRun.durationSeconds, false) : 'Not tested yet'}
              </div>
            </div>
            <span className="text-[11px] font-mono font-bold text-[#7857DE]">
              {latest1600mRun
                ? evaluateSplitPerformance(1600, latest1600mRun.durationSeconds, target1600mSeconds).formattedDelta
                : 'No gap yet'}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FEF9C3]/85 border border-[#FDE047] flex items-center justify-between">
            <div>
              <div className="text-[#854D0E] font-semibold">Gap to {targetSummary.formattedTargetTime} Goal</div>
              <div className="text-lg font-mono font-extrabold text-[#713F12] mt-0.5 tabular-nums">
                {best1600mRun
                  ? best1600mRun.durationSeconds <= target1600mSeconds
                    ? 'Goal Achieved!'
                    : `Need -${Math.round((best1600mRun.durationSeconds - target1600mSeconds) * 10) / 10}s`
                  : 'Log baseline'}
              </div>
            </div>
            <Award className="w-5 h-5 text-[#A16207]" />
          </div>
        </div>
      </div>

      {/* MANUAL LOG MODAL / DRAWER */}
      {showManualModal && (
        <form
          onSubmit={handleLogManual1600m}
          className="rounded-[30px] bg-white/90 backdrop-blur-2xl border-2 border-[#C4B5FD] p-5 space-y-4 text-xs shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#E5E0F0] pb-3">
            <h3 className="text-base font-extrabold text-[#211F28]">Log Measured Track or Ground Run</h3>
            <button
              type="button"
              onClick={() => setShowManualModal(false)}
              className="text-[#6E6878] hover:text-[#211F28] font-bold px-2 py-1"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#6E6878] font-semibold mb-1">Session Type</label>
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as any)}
                className="w-full p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28]"
              >
                <option value="Timed 1,600m Test">Timed 1,600m Test</option>
                <option value="Measured Ground / Track Run">Measured Ground / Track Run</option>
                <option value="Interval Training">Interval Training (4×400m)</option>
                <option value="Outdoor GPS Run">Outdoor GPS Run</option>
                <option value="Treadmill / Indoor Run">Treadmill / Indoor Run</option>
                <option value="Custom Distance / Time">Custom Distance / Time</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6E6878] font-semibold mb-1">Distance (meters)</label>
              <input
                type="number"
                min={100}
                max={42195}
                step={100}
                value={manualDistanceM}
                onChange={(e) => setManualDistanceM(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono"
              />
            </div>
            <div>
              <label className="block text-[#6E6878] font-semibold mb-1">Total Finish Time (min : sec)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={180}
                  value={manualMins}
                  onChange={(e) => setManualMins(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono text-center"
                />
                <span className="font-mono font-bold text-[#211F28]">:</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={manualSecs}
                  onChange={(e) => setManualSecs(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono text-center"
                />
              </div>
            </div>
          </div>

          {manualDistanceM === 1600 && (
            <div className="p-3.5 rounded-2xl bg-[#F3EFFF]/70 border border-[#D8CEF8] space-y-2">
              <div className="text-[#211F28] font-bold">
                400m Individual Lap Splits (seconds per lap — Target: 82.5s / lap)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-[11px] text-[#6E6878] font-semibold">Lap 1 (0–400m)</label>
                  <input
                    type="number"
                    value={manualLap1}
                    onChange={(e) => setManualLap1(Number(e.target.value))}
                    className="w-full mt-1 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6E6878] font-semibold">Lap 2 (400–800m)</label>
                  <input
                    type="number"
                    value={manualLap2}
                    onChange={(e) => setManualLap2(Number(e.target.value))}
                    className="w-full mt-1 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6E6878] font-semibold">Lap 3 (800–1200m)</label>
                  <input
                    type="number"
                    value={manualLap3}
                    onChange={(e) => setManualLap3(Number(e.target.value))}
                    className="w-full mt-1 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6E6878] font-semibold">Lap 4 (1200–1600m)</label>
                  <input
                    type="number"
                    value={manualLap4}
                    onChange={(e) => setManualLap4(Number(e.target.value))}
                    className="w-full mt-1 p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#6E6878] font-semibold mb-1">Surface</label>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value as any)}
                className="w-full p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28]"
              >
                <option value="Dirt / Academy Ground">Dirt / Academy Ground</option>
                <option value="Synthetic Track">Synthetic Track</option>
                <option value="Road / Tarmac">Road / Tarmac</option>
                <option value="Grass">Grass</option>
                <option value="Treadmill">Treadmill</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6E6878] font-semibold mb-1">Session Notes & Pacing Feel</label>
              <input
                type="text"
                placeholder="e.g. Strong first 800m, felt lactate on lap 3"
                value={runNotes}
                onChange={(e) => setRunNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowManualModal(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-[#6E6878] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#19171E] text-white font-bold"
            >
              Save Run & Generate Report
            </button>
          </div>
        </form>
      )}

      {/* 2. LIVE RUNNING INSTRUMENT COCKPIT & SPEEDOMETER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: Live Speedometer + Drift-Free Stopwatch + Controls */}
        <div className="lg:col-span-7 rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#7857DE]">
                LIVE COCKPIT · {sessionType}
              </span>
            </div>

            {/* Tracking Mode Selector */}
            <div className="flex flex-wrap items-center gap-1 bg-[#F3EFFF] p-1 rounded-xl border border-[#D8CEF8] text-[11px]">
              <button
                type="button"
                disabled={runStatus === 'running'}
                onClick={() => setTrackingMode('manual_track')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition ${
                  trackingMode === 'manual_track'
                    ? 'bg-[#19171E] text-white shadow-xs'
                    : 'text-[#6E6878] hover:text-[#211F28]'
                }`}
              >
                400m Track Laps
              </button>
              <button
                type="button"
                disabled={runStatus === 'running'}
                onClick={() => setTrackingMode('gps_live')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition ${
                  trackingMode === 'gps_live'
                    ? 'bg-[#047857] text-white shadow-xs'
                    : 'text-[#6E6878] hover:text-[#211F28]'
                }`}
              >
                Outdoor GPS
              </button>
              <button
                type="button"
                disabled={runStatus === 'running'}
                onClick={() => setTrackingMode('demo_simulation')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition ${
                  trackingMode === 'demo_simulation'
                    ? 'bg-[#7857DE] text-white shadow-xs'
                    : 'text-[#6E6878] hover:text-[#211F28]'
                }`}
              >
                Demo Preview
              </button>
            </div>
          </div>

          {trackingMode === 'demo_simulation' && (
            <div className="p-2.5 rounded-xl bg-[#FEF9C3]/85 border border-[#FDE047] text-[#713F12] text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                <strong>Demo Simulation Mode:</strong> Previews speedometer & split animations at ~17.2 km/h. Demo runs are never counted as real Personal Bests.
              </span>
            </div>
          )}

          {/* Circular / Semicircular Speedometer Gauge + Giant Stopwatch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center py-2">
            {/* Semicircular Speedometer SVG */}
            <div className="relative flex flex-col items-center justify-center p-4 rounded-2xl bg-gradient-to-b from-[#F3EFFF]/90 to-white border border-[#D8CEF8]">
              <svg viewBox="0 0 200 120" className="w-48 h-28 overflow-visible">
                <defs>
                  <linearGradient id="apexSpeedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7857DE" />
                    <stop offset="65%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
                {/* Background Arc */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="#E5E0F0"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Active Speed Arc */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="url(#apexSpeedGrad)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * speedPercent) / 100}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="-mt-10 text-center">
                <div className="text-3xl font-mono font-extrabold text-[#211F28] tabular-nums">
                  {trackingMode === 'gps_live' && gpsStatus === 'unavailable'
                    ? '--.-'
                    : liveEffectiveSpeedKmh.toFixed(1)}
                </div>
                <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#6E6878]">
                  km/h · Target {targetSummary.requiredAverageSpeedKmh}
                </div>
                <div className="text-[10px] font-mono font-bold text-[#7857DE] mt-1">
                  {trackingMode === 'gps_live'
                    ? `GPS Status: ${gpsStatus.toUpperCase()}`
                    : trackingMode === 'manual_track'
                    ? 'Speed derived from 400m laps'
                    : `Target Pace marker: ${Math.round(targetSpeedPercent)}% arc`}
                </div>
              </div>
            </div>

            {/* Drift-Free Primary Stopwatch & Dual Cards */}
            <div className="flex flex-col justify-between gap-3">
              <div className="grid grid-cols-2 gap-3">
                {/* Mint Glass Distance Card */}
                <div className="p-4 rounded-[26px] bg-gradient-to-br from-[#A7F3D0] to-[#E6FFFA] border border-[#6EE7B7] text-[#064E3B] flex flex-col justify-between shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#065F46]">
                      Distance
                    </span>
                    <Navigation className="w-4 h-4 text-[#047857]" />
                  </div>
                  <div className="mt-2">
                    <div className="text-2xl sm:text-3xl font-mono font-extrabold tracking-tight tabular-nums">
                      {(distanceMeters / 1000).toFixed(2)}
                    </div>
                    <div className="text-xs font-bold text-[#065F46]">
                      Km ({distanceMeters} m)
                    </div>
                  </div>
                </div>

                {/* Lavender Glass Stopwatch Card */}
                <div className="p-4 rounded-[26px] bg-gradient-to-br from-[#EDE5FF] to-white border border-[#C4B5FD] text-[#211F28] flex flex-col justify-between shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6E6878]">
                      Time
                    </span>
                    <Timer className="w-4 h-4 text-[#7857DE]" />
                  </div>
                  <div className="mt-2">
                    <div className="flex items-baseline font-mono font-extrabold tracking-tight tabular-nums">
                      <span className="text-2xl sm:text-3xl text-[#211F28]">{formattedStopwatch.main}</span>
                      <span className="text-base text-[#7857DE]">{formattedStopwatch.tenths}</span>
                    </div>
                    <div className="text-xs font-mono font-bold text-[#047857]">
                      {distanceMeters > 20
                        ? formatPaceMinPerKm(calculatePaceSecondsPerKm(distanceMeters, elapsedSeconds))
                        : `${targetSummary.formattedRequiredPace}`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Frosted Glass Telemetry Pills Row */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="py-2 px-2.5 rounded-2xl bg-[#F3EFFF]/80 border border-[#D8CEF8]">
                  <div className="text-xs font-mono font-extrabold text-[#211F28]">{targetSummary.requiredAverageSpeedKmh}</div>
                  <div className="text-[10px] text-[#6E6878]">km/h req</div>
                </div>
                <div className="py-2 px-2.5 rounded-2xl bg-[#E6FFFA]/80 border border-[#A7F3D0]">
                  <div className="text-xs font-mono font-extrabold text-[#047857]">{splits.length}/4</div>
                  <div className="text-[10px] text-[#6E6878]">400m Laps</div>
                </div>
                <div className="py-2 px-2.5 rounded-2xl bg-[#FEF9C3]/80 border border-[#FDE047]">
                  <div className="text-xs font-mono font-extrabold text-[#713F12]">1:22.5</div>
                  <div className="text-[10px] text-[#6E6878]">Target Lap</div>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Thumb-Zone Run Controls (48px+ Hitboxes) */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {runStatus === 'idle' && (
              <button
                type="button"
                onClick={handleStartRun}
                className="flex-1 min-h-[48px] py-3 px-6 rounded-2xl bg-[#19171E] hover:bg-[#2E2A38] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition"
              >
                <Play className="w-5 h-5 fill-current text-[#A7F3D0]" />
                <span>Start Run Tracker</span>
              </button>
            )}

            {runStatus === 'running' && (
              <>
                <button
                  type="button"
                  onClick={handleRecord400mLap}
                  className="flex-1 min-h-[48px] py-3 px-4 rounded-2xl bg-[#7857DE] hover:bg-[#6646C8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
                >
                  <Flag className="w-4 h-4" />
                  <span>Mark 400m Lap ({splits.length + 1}/4)</span>
                </button>
                <button
                  type="button"
                  onClick={handlePauseRun}
                  className="min-h-[48px] py-3 px-5 rounded-2xl bg-[#FEF9C3] border border-[#FDE047] text-[#713F12] font-bold text-sm flex items-center gap-1.5 transition"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </button>
                <button
                  type="button"
                  onClick={handleFinishRun}
                  className="min-h-[48px] py-3 px-5 rounded-2xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-sm flex items-center gap-1.5 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Finish</span>
                </button>
              </>
            )}

            {runStatus === 'paused' && (
              <>
                <button
                  type="button"
                  onClick={handleResumeRun}
                  className="flex-1 min-h-[48px] py-3 px-5 rounded-2xl bg-[#19171E] text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current text-[#A7F3D0]" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={handleFinishRun}
                  className="min-h-[48px] py-3 px-5 rounded-2xl bg-[#047857] text-white font-bold text-sm"
                >
                  Finish & Review
                </button>
                {!confirmDiscard ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(true)}
                    className="min-h-[48px] py-3 px-4 rounded-2xl bg-rose-100 border border-rose-300 text-rose-700 text-xs font-bold"
                  >
                    Discard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRunStatus('idle');
                      setElapsedMs(0);
                      setDistanceMeters(0);
                      setSplits([]);
                      setConfirmDiscard(false);
                    }}
                    className="min-h-[48px] py-3 px-4 rounded-2xl bg-rose-600 text-white text-xs font-bold"
                  >
                    Confirm Discard?
                  </button>
                )}
              </>
            )}

            {runStatus === 'completed' && (
              <div className="w-full p-4 rounded-2xl bg-[#E6FFFA] border border-[#A7F3D0] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#211F28]">
                    Session Complete — {formatSplitTime(elapsedMs / 1000, true)} ({distanceMeters || 1600}m)
                  </span>
                  <span className="text-xs font-mono font-bold text-[#047857]">
                    {evaluateSplitPerformance(1600, elapsedMs / 1000, target1600mSeconds).formattedDelta}
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="Add post-run pacing or breathing note..."
                  value={runNotes}
                  onChange={(e) => setRunNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white border border-[#A7F3D0] text-xs text-[#211F28]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCompletedLiveRun}
                    className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-[#19171E] text-white font-bold text-xs"
                  >
                    Save to Performance History
                  </button>
                  <button
                    type="button"
                    onClick={() => setRunStatus('idle')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#A7F3D0] text-[#6E6878] font-bold text-xs"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Live Recorded Lap Splits Table */}
          {splits.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-[#F3EFFF]/75 border border-[#D8CEF8] space-y-2 text-xs">
              <div className="font-mono font-bold uppercase text-[11px] text-[#6E6878]">Live Recorded 400m Splits</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {splits.map((s) => (
                  <div key={s.lapNumber} className="p-2.5 rounded-xl bg-white border border-[#D8CEF8]">
                    <div className="text-[11px] text-[#6E6878]">Lap {s.lapNumber} ({s.distanceMeters}m)</div>
                    <div className="font-mono font-extrabold text-[#211F28] text-sm mt-0.5">
                      {formatSplitTime(s.cumulativeSeconds, true)}
                    </div>
                    <div className="text-[10px] font-mono font-bold text-[#7857DE]">Lap: {s.lapSeconds.toFixed(1)}s</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 5 cols: Warm-up Checklist + Audio/Music Cue Panel */}
        <div className="lg:col-span-5 space-y-5">
          {/* Pre-Run Warm-up Checklist */}
          <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 space-y-3 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#211F28] flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#7857DE]" /> Pre-Run Warm-Up Protocol
              </span>
              <span className="text-xs font-mono font-bold text-[#047857] bg-[#E6FFFA] px-2.5 py-0.5 rounded-full border border-[#A7F3D0]">
                {checkedWarmups.length}/{WARMUP_STEPS.length} Ready
              </span>
            </div>
            <div className="space-y-2">
              {WARMUP_STEPS.map((step) => {
                const done = checkedWarmups.includes(step);
                return (
                  <button
                    key={step}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setCheckedWarmups((prev) =>
                        prev.includes(step) ? prev.filter((item) => item !== step) : [...prev, step]
                      );
                    }}
                    className={`w-full min-h-[44px] p-3 rounded-2xl border text-left text-xs flex items-center gap-2.5 transition ${
                      done
                        ? 'bg-[#E6FFFA]/85 border-[#A7F3D0] text-[#6E6878]'
                        : 'bg-[#F3EFFF]/70 border-[#D8CEF8] text-[#211F28] hover:bg-[#F3EFFF]'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${done ? 'text-[#047857]' : 'text-[#6E6878]'}`} />
                    <span className={done ? 'line-through text-[#6E6878]' : 'font-semibold text-[#211F28]'}>{step}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Running Music & Voice Split Cue Panel */}
          <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 space-y-3 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#211F28] flex items-center gap-2">
                <Music className="w-4 h-4 text-[#7857DE]" /> Audio Split Cues & Local Music
              </span>
              <button
                type="button"
                onClick={() => setVoiceCuesEnabled(!voiceCuesEnabled)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                  voiceCuesEnabled
                    ? 'bg-[#E6FFFA] border-[#A7F3D0] text-[#047857]'
                    : 'bg-[#F3EFFF] border-[#D8CEF8] text-[#6E6878]'
                }`}
              >
                {voiceCuesEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{voiceCuesEnabled ? '400m Voice Cues ON' : 'Muted'}</span>
              </button>
            </div>
            <p className="text-xs text-[#6E6878] leading-relaxed">
              Automatically announces your 400m split time and ahead/behind delta against {targetSummary.formattedTargetTime}. Load a local workout track below for offline cadence pacing.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F3EFFF] hover:bg-[#E8DFFF] border border-[#D8CEF8] text-xs text-[#211F28] font-bold cursor-pointer flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-[#7857DE]" />
                <span>{audioTrackName ? `Track: ${audioTrackName.slice(0, 22)}` : 'Select Device Audio File'}</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (audioUrl) URL.revokeObjectURL(audioUrl);
                      const url = URL.createObjectURL(file);
                      setAudioTrackName(file.name);
                      setAudioUrl(url);
                      setIsMusicPlaying(false);
                    }
                  }}
                />
              </label>

              {audioUrl && (
                <button
                  type="button"
                  onClick={() => {
                    if (!audioRef.current) return;
                    if (isMusicPlaying) {
                      audioRef.current.pause();
                      setIsMusicPlaying(false);
                    } else {
                      audioRef.current.play().catch(() => {});
                      setIsMusicPlaying(true);
                    }
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#19171E] text-white font-bold text-xs"
                >
                  {isMusicPlaying ? 'Pause Music' : 'Play Track'}
                </button>
              )}
              {audioUrl && <audio ref={audioRef} src={audioUrl} onEnded={() => setIsMusicPlaying(false)} />}
            </div>
          </div>
        </div>
      </div>

      {/* 3. WEEKLY 1,600M ADAPTIVE RUNNING PROGRAMME */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#211F28] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#7857DE]" /> 7-Day 1,600m Sub-5:30 Running Microcycle
            </h3>
            <p className="text-xs text-[#6E6878]">
              Balances 400m speed intervals, 800m lactate threshold stamina, and tibial/shin recovery.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#047857] bg-[#E6FFFA] px-3 py-1 rounded-full border border-[#A7F3D0]">
            Target Lap: 1:22.5 / 400m
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {APEX_WEEKLY_RUNNING_PLAN.map((plan, idx) => {
            const cardTints = [
              'bg-[#F3EFFF]/75 border-[#D8CEF8]',
              'bg-[#E6FFFA]/75 border-[#A7F3D0]',
              'bg-[#FEF9C3]/70 border-[#FDE047]',
            ];
            return (
              <div
                key={plan.day}
                className={`p-4 rounded-2xl border flex flex-col justify-between space-y-2 ${cardTints[idx % cardTints.length]}`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-extrabold text-[#7857DE] uppercase">{plan.day}</span>
                    <span className="text-[11px] font-mono font-bold text-[#047857]">{plan.sessionType}</span>
                  </div>
                  <div className="text-sm font-extrabold text-[#211F28] mt-1">{plan.sessionTitle}</div>
                  <div className="text-xs font-mono text-[#3F3B4B] mt-1">{plan.targetPaceOrSplits}</div>
                </div>
                <div className="pt-2 border-t border-black/5 text-[11px] text-[#6E6878] space-y-1">
                  <div><strong className="text-[#211F28]">Cue:</strong> {plan.focusCue}</div>
                  <div><strong className="text-[#047857]">Recovery:</strong> {plan.recoveryNote}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. RECORDED RUNNING SESSIONS & SPLIT ANALYTICS HISTORY */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-extrabold text-[#211F28] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#047857]" /> Recorded Run Sessions & Split Reports
          </h3>
          <span className="text-xs font-mono font-bold text-[#6E6878]">{runSessions.length} Total Entries</span>
        </div>

        <div className="space-y-3">
          {runSessions.map((run) => {
            const comp = evaluateSplitPerformance(run.distanceMeters, run.durationSeconds, run.targetSeconds);
            return (
              <div
                key={run.id}
                className="p-4 rounded-2xl bg-[#F3EFFF]/65 border border-[#D8CEF8] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-[#211F28]">{run.sessionType}</span>
                      <span className="text-xs font-mono text-[#6E6878]">· {run.date}</span>
                      {run.isPersonalBest1600m && (
                        <span className="text-[11px] font-mono font-bold text-[#047857] bg-[#E6FFFA] px-2 py-0.5 rounded-md border border-[#A7F3D0]">
                          1,600m Personal Best
                        </span>
                      )}
                      {run.trackingMode === 'demo_simulation' && (
                        <span className="text-[11px] font-mono font-bold text-[#713F12] bg-[#FEF9C3] px-2 py-0.5 rounded-md border border-[#FDE047]">
                          Demo Preview
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#3F3B4B] mt-1">{run.notes}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-lg font-mono font-extrabold text-[#211F28] tabular-nums">
                        {formatSplitTime(run.durationSeconds, false)}{' '}
                        <span className="text-xs font-normal text-[#6E6878]">({run.distanceMeters}m)</span>
                      </div>
                      <div className="text-[11px] font-mono font-bold text-[#7857DE]">
                        {run.averageSpeedKmh} km/h · {formatPaceMinPerKm(run.averagePaceSecondsPerKm)} · {comp.formattedDelta}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRunSession(run.id)}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E6878] hover:text-rose-600"
                      title="Delete run session"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {run.splits && run.splits.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#D8CEF8] text-xs">
                    {run.splits.map((s) => {
                      const lapDelta = s.targetCumulativeSeconds
                        ? Math.round((s.cumulativeSeconds - s.targetCumulativeSeconds) * 10) / 10
                        : 0;
                      return (
                        <div key={s.lapNumber} className="p-2.5 rounded-xl bg-white/85 border border-[#D8CEF8] flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-mono text-[#6E6878] block">{s.distanceMeters}m Split</span>
                            <span className="font-mono font-extrabold text-[#211F28]">{formatSplitTime(s.cumulativeSeconds, false)}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-mono text-[#6E6878] block">Lap {s.lapSeconds}s</span>
                            <span
                              className={`text-[10px] font-mono font-bold ${
                                lapDelta <= 0 ? 'text-[#047857]' : 'text-amber-700'
                              }`}
                            >
                              {lapDelta <= 0 ? `${lapDelta}s` : `+${lapDelta}s`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
