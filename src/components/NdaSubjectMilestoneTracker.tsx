import React, { useState, useEffect, useMemo } from 'react';
import { Subject, SyllabusTopic } from '../types';
import {
  NdaPaperCategory,
  SubjectMilestoneTelemetry,
  computeRadialGaugeGeometry,
  computeMilestoneSummary,
  filterMilestoneSubjectsByPaper,
} from '../utils/milestoneTrackerEngine';
import { sounds } from '../data/initialData';
import {
  Compass,
  CheckCircle2,
  Plus,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';

const STORAGE_KEY = 'officer_nda_subject_milestones_v1';

interface NdaSubjectMilestoneTrackerProps {
  syllabus: SyllabusTopic[];
  onOpenSubjectInHq?: (subject: Subject) => void;
  onMilestoneLogged?: (subject: Subject) => void;
  compact?: boolean;
}

interface RadialCockpitGaugeProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  accentColor: string;
  shortCode: string;
}

const RadialCockpitGauge: React.FC<RadialCockpitGaugeProps> = ({
  percentage,
  size = 62,
  strokeWidth = 5.5,
  accentColor,
  shortCode,
}) => {
  const center = size / 2;
  const radius = center - strokeWidth - 3;
  const geom = computeRadialGaugeGeometry(percentage, radius);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label={`${shortCode} radial completion ${geom.clampedPct}%`}
      >
        <circle
          cx={center}
          cy={center}
          r={geom.radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={geom.radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={geom.circumference}
          strokeDashoffset={geom.strokeDashoffset}
          transform={`rotate(-90 ${center} ${center})`}
          className="transition-all duration-500 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-xs font-mono font-extrabold text-white tabular-nums leading-none">
          {geom.clampedPct}%
        </span>
      </div>
    </div>
  );
};

export const NdaSubjectMilestoneTracker: React.FC<NdaSubjectMilestoneTrackerProps> = ({
  syllabus,
  onOpenSubjectInHq,
  onMilestoneLogged,
}) => {
  const [bonusUnitsBySubject, setBonusUnitsBySubject] = useState<
    Partial<Record<Subject, number>>
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [paperFilter, setPaperFilter] = useState<NdaPaperCategory>('all');
  const [selectedSubject, setSelectedSubject] = useState<Subject>('Mathematics');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bonusUnitsBySubject));
    } catch {
      // ignore storage errors
    }
  }, [bonusUnitsBySubject]);

  const summary = useMemo(
    () => computeMilestoneSummary(syllabus, bonusUnitsBySubject),
    [syllabus, bonusUnitsBySubject]
  );

  const visibleSubjects = useMemo(
    () => filterMilestoneSubjectsByPaper(summary.subjects, paperFilter),
    [summary.subjects, paperFilter]
  );

  const activeSubjectTelemetry: SubjectMilestoneTelemetry = useMemo(
    () =>
      summary.subjects.find((s) => s.subject === selectedSubject) ||
      summary.subjects[0],
    [summary.subjects, selectedSubject]
  );

  const handleAdvanceSubjectMilestone = (subj: Subject) => {
    sounds.playSuccess();
    setBonusUnitsBySubject((prev) => ({
      ...prev,
      [subj]: (Number(prev[subj]) || 0) + 1,
    }));
    if (onMilestoneLogged) {
      onMilestoneLogged(subj);
    }
  };

  const handleResetMilestones = () => {
    sounds.playClick();
    setBonusUnitsBySubject({});
  };

  return (
    <section
      aria-label="NDA Subject Milestone Radial Tracker"
      data-testid="nda-subject-milestone-tracker"
      className="p-4 sm:p-5 rounded-[24px] bg-[#19171E] border border-[#2D2A3A] text-white shadow-sm space-y-3.5"
    >
      {/* Compact Header + Overall Summary + Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider font-bold text-[#28C8E8] flex-wrap tabular-nums">
            <Compass className="w-3.5 h-3.5 text-[#28C8E8]" />
            <span>SUBJECT MILESTONE RADIAL RINGS</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span data-testid="milestone-overall-pct" className="text-white">
              {summary.overallCompletionPct}% Overall
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span data-testid="milestone-unlocked-counter" className="text-emerald-300">
              {summary.milestonesUnlockedCount}/{summary.totalMilestonesCount} Milestones
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span data-testid="milestone-readiness-phase" className="text-slate-300">
              {summary.readinessDesignation}
            </span>
          </div>
          <h2 className="font-serif font-bold text-lg sm:text-xl text-white tracking-tight mt-0.5">
            NDA I 2027 Subject Completion &amp; Checkpoints
          </h2>
        </div>

        {/* Paper Category Filter Controls */}
        <div className="flex items-center gap-1 bg-[#23202B] p-1 rounded-xl border border-white/10 self-start lg:self-auto shrink-0 flex-wrap">
          {(
            [
              { id: 'all', label: 'All (7)' },
              { id: 'paper1_math', label: 'Math' },
              { id: 'gat_science', label: 'Science' },
              { id: 'gat_humanities', label: 'Humanities' },
            ] as Array<{ id: NdaPaperCategory; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sounds.playClick();
                setPaperFilter(tab.id);
              }}
              data-testid={`milestone-filter-${tab.id}`}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition whitespace-nowrap cursor-pointer ${
                paperFilter === tab.id
                  ? 'bg-[#28C8E8] text-[#15131D] font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Single-Row Radial Progress Strip Across All NDA Subjects */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {visibleSubjects.map((item) => {
          const isSelected = item.subject === activeSubjectTelemetry.subject;
          return (
            <button
              key={item.subject}
              type="button"
              onClick={() => {
                sounds.playClick();
                setSelectedSubject(item.subject);
              }}
              data-testid={`milestone-subject-card-${item.shortCode}`}
              className={`p-2.5 rounded-2xl text-center transition flex flex-col items-center justify-between gap-1.5 cursor-pointer border ${
                isSelected
                  ? 'bg-[#262235] border-[#28C8E8]'
                  : 'bg-[#211E2B] hover:bg-[#262235] border-white/10'
              }`}
            >
              <div className="w-full flex items-center justify-between text-[9px] font-mono text-slate-400 tabular-nums px-0.5">
                <span>{item.shortCode}</span>
                <span>{item.weightageMarks}M</span>
              </div>

              <RadialCockpitGauge
                percentage={item.completionPct}
                size={60}
                strokeWidth={5}
                accentColor={item.accentColor}
                shortCode={item.shortCode}
              />

              <div className="w-full">
                <div className="text-[11px] font-bold text-white truncate">
                  {item.subject}
                </div>
                <div className="text-[9px] font-mono text-slate-400 tabular-nums">
                  {item.completedUnits}/{item.totalUnits} Units
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Single-Row Selected Subject Checkpoint Bar */}
      <div
        data-testid="milestone-selected-subject-panel"
        className="p-3 rounded-xl bg-[#211E2B] border border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="milestone-selected-pct"
            className="text-xs font-mono font-bold text-white tabular-nums mr-1"
          >
            {activeSubjectTelemetry.subject}: {activeSubjectTelemetry.completionPct}% ({activeSubjectTelemetry.completedUnits}/{activeSubjectTelemetry.totalUnits}U)
          </span>

          {activeSubjectTelemetry.stages.map((stage) => (
            <div
              key={stage.code}
              data-testid={`milestone-stage-${stage.code}`}
              className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono flex items-center gap-1 tabular-nums ${
                stage.reached
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 font-bold'
                  : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              {stage.reached && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />}
              <span>
                {stage.code} ({stage.thresholdPct}%): {stage.label}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleAdvanceSubjectMilestone(activeSubjectTelemetry.subject)}
            data-testid="milestone-advance-btn"
            className="px-3 py-1.5 rounded-xl bg-[#28C8E8] hover:bg-[#38BDF8] text-[#15131D] text-[11px] font-bold flex items-center gap-1 transition active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+Log Unit ({activeSubjectTelemetry.shortCode})</span>
          </button>

          {onOpenSubjectInHq && (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onOpenSubjectInHq(activeSubjectTelemetry.subject);
              }}
              data-testid="milestone-open-hq-btn"
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[11px] font-semibold flex items-center gap-1 transition whitespace-nowrap cursor-pointer"
            >
              <span>Syllabus</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={handleResetMilestones}
            data-testid="milestone-reset-btn"
            title="Reset milestone increments"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition cursor-pointer"
            aria-label="Reset milestone increments"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
