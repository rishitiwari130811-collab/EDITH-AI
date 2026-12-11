import React, { useState } from 'react';
import {
  Heart,
  ShieldAlert,
  CheckCircle2,
  Plus,
  Trash2,
  Moon,
  Activity,
  Award,
  Clock,
  Info,
} from 'lucide-react';
import {
  calculateDailyReadiness,
  ReadinessEvaluation,
  ReadinessInput,
} from '../../utils/apexEngine';
import {
  ApexAcademySessionLog,
  ApexDailyCheckinRecord,
} from '../../data/apexData';
import { sounds } from '../../data/initialData';

interface ApexRecoveryAcademyTabProps {
  todayEvaluation: ReadinessEvaluation;
  checkins: ApexDailyCheckinRecord[];
  onSaveCheckin: (input: ReadinessInput) => void;
  academyLogs: ApexAcademySessionLog[];
  onAddAcademyLog: (log: Omit<ApexAcademySessionLog, 'id'>) => void;
  onDeleteAcademyLog: (id: string) => void;
  defaultAcademyName: string;
}

const SORE_MUSCLE_OPTIONS = ['Calves', 'Shins (Tibialis)', 'Quads', 'Hamstrings', 'Glutes', 'Lats / Upper Back', 'Chest / Delts'];
const ACADEMY_DRILL_OPTIONS = ['High Knees', 'A-Skips', '9-ft Ditch Jump', 'Zig-Zag Balance Beam', 'Beam Pull-Ups', '100m Shuttle Sprints'];

export const ApexRecoveryAcademyTab: React.FC<ApexRecoveryAcademyTabProps> = ({
  todayEvaluation,
  checkins,
  onSaveCheckin,
  academyLogs,
  onAddAcademyLog,
  onDeleteAcademyLog,
  defaultAcademyName,
}) => {
  const latestCheckin = checkins[0];

  // < 1-Minute Daily Check-In form state
  const [sleepHours, setSleepHours] = useState(latestCheckin?.sleepHours ?? 7.5);
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3 | 4 | 5>(latestCheckin?.sleepQuality ?? 4);
  const [energyLevel, setEnergyLevel] = useState<1 | 2 | 3 | 4 | 5>(latestCheckin?.energyLevel ?? 4);
  const [moodState, setMoodState] = useState<ReadinessInput['moodState']>(latestCheckin?.moodState ?? 'focused');
  const [muscleSoreness, setMuscleSoreness] = useState<1 | 2 | 3 | 4 | 5>(latestCheckin?.muscleSoreness ?? 2);
  const [soreAreas, setSoreAreas] = useState<string[]>(latestCheckin?.soreAreas ?? ['Calves']);
  const [fatigueLevel, setFatigueLevel] = useState<1 | 2 | 3 | 4 | 5>(latestCheckin?.fatigueLevel ?? 2);
  const [motivationLevel, setMotivationLevel] = useState<1 | 2 | 3 | 4 | 5>(latestCheckin?.motivationLevel ?? 5);
  const [hydrationYesterday, setHydrationYesterday] = useState<ReadinessInput['hydrationYesterdayResult']>(
    latestCheckin?.hydrationYesterdayResult ?? 'met'
  );
  const [painWarning, setPainWarning] = useState<ReadinessInput['painOrIllnessWarning']>(
    latestCheckin?.painOrIllnessWarning ?? 'none'
  );
  const [painNotes, setPainNotes] = useState(latestCheckin?.painNotes ?? '');
  const [completedAcademyToday, setCompletedAcademyToday] = useState(latestCheckin?.completedAcademyToday ?? true);

  // Physical Academy Logbook state
  const [showAcademyForm, setShowAcademyForm] = useState(false);
  const [attended, setAttended] = useState(true);
  const [missedReason, setMissedReason] = useState('');
  const [startTime, setStartTime] = useState('05:30');
  const [endTime, setEndTime] = useState('07:15');
  const [acadRunMeters, setAcadRunMeters] = useState(2400);
  const [acadRunSeconds, setAcadRunSeconds] = useState(580);
  const [strengthSummary, setStrengthSummary] = useState('Beam pull-ups (4×8), Push-ups (3×25), Sit-ups (3×30)');
  const [selectedDrills, setSelectedDrills] = useState<string[]>(['High Knees', '9-ft Ditch Jump']);
  const [difficultyRating, setDifficultyRating] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [postSessionFatigue, setPostSessionFatigue] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [trainerFeedback, setTrainerFeedback] = useState('');

  // Live preview of readiness while editing sliders
  const livePreviewEval = calculateDailyReadiness({
    sleepHours,
    sleepQuality,
    energyLevel,
    moodState,
    muscleSoreness,
    soreAreas,
    fatigueLevel,
    motivationLevel,
    hydrationYesterdayResult: hydrationYesterday,
    painOrIllnessWarning: painWarning,
    painNotes,
    completedAcademyToday,
  });

  const handleSaveDailyCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playSuccess();
    onSaveCheckin({
      sleepHours,
      sleepQuality,
      energyLevel,
      moodState,
      muscleSoreness,
      soreAreas,
      fatigueLevel,
      motivationLevel,
      hydrationYesterdayResult: hydrationYesterday,
      painOrIllnessWarning: painWarning,
      painNotes: painNotes.trim() || undefined,
      completedAcademyToday,
    });
  };

  const handleCreateAcademyLog = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playSuccess();
    onAddAcademyLog({
      date: new Date().toISOString().slice(0, 10),
      academyName: defaultAcademyName,
      attended,
      missedReason: !attended ? missedReason.trim() || 'Rest / Recovery Day' : undefined,
      startTime,
      endTime,
      runningDistanceMeters: attended ? acadRunMeters : 0,
      runningTimeSeconds: attended ? acadRunSeconds : undefined,
      warmUpMobilityDone: attended,
      strengthWorkSummary: attended ? strengthSummary : 'Session missed',
      drillsDone: attended ? selectedDrills : [],
      difficultyRating,
      postSessionFatigue,
      trainerFeedback: trainerFeedback.trim() || 'Completed standard morning PT squad drill.',
    });
    setShowAcademyForm(false);
    setTrainerFeedback('');
  };

  const attendedCount = academyLogs.filter((l) => l.attended).length;
  const attendancePercent =
    academyLogs.length > 0 ? Math.round((attendedCount / academyLogs.length) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* 1. TRANSPARENT READINESS SCORE & ADAPTIVE DIRECTIVE BANNER */}
      <div className="rounded-3xl bg-gradient-to-br from-[#142925] via-[#11211E] to-[#0C1715] border border-teal-400/25 p-5 sm:p-6 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#BEF264]">
              <Heart className="w-3.5 h-3.5" />
              <span>OPERATION RECOVERY · ADAPTIVE READINESS ENGINE</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Directive: <span className="text-[#BEF264]">{todayEvaluation.directive}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{todayEvaluation.reason}</p>
          </div>

          <div className="lg:col-span-5 p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono uppercase text-slate-400">TRANSPARENT SCORE FORMULA</span>
              <span className="text-xl font-mono font-bold text-white tabular-nums">
                {todayEvaluation.score !== null ? `${todayEvaluation.score} / 100` : 'Not Logged'}
              </span>
            </div>
            {todayEvaluation.formulaBreakdown ? (
              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-300 pt-1 border-t border-white/10">
                <div>Sleep Duration: +{todayEvaluation.formulaBreakdown.sleepDurationPts}/30</div>
                <div>Sleep Quality: +{todayEvaluation.formulaBreakdown.sleepQualityPts}/20</div>
                <div>Energy Level: +{todayEvaluation.formulaBreakdown.energyPts}/20</div>
                <div>Soreness Inv: +{todayEvaluation.formulaBreakdown.sorenessPts}/15</div>
                <div>Fatigue Inv: +{todayEvaluation.formulaBreakdown.fatiguePts}/15</div>
                <div className="text-amber-300">
                  Academy Load: {todayEvaluation.formulaBreakdown.academyLoadAdjustment} pts
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">
                Submit your 45-second check-in below to calculate today’s readiness score from real inputs.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2. < 1-MINUTE DAILY READINESS CHECK-IN FORM */}
      <form
        onSubmit={handleSaveDailyCheckin}
        className="rounded-3xl bg-[#111E1B] border border-white/12 p-5 sm:p-6 space-y-5 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              45-Second Daily Readiness & Soreness Check-In
            </h3>
            <p className="text-slate-400">
              Updates your training recommendation immediately across Running and Calisthenics.
            </p>
          </div>
          <span className="font-mono text-xs text-[#28C8E8]">
            Live Preview: {livePreviewEval.score}/100 ({livePreviewEval.statusLabel})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Sleep Hours */}
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-2">
            <div className="flex justify-between">
              <label className="text-slate-300 font-semibold">Sleep Duration</label>
              <span className="font-mono font-bold text-[#BEF264]">{sleepHours} hrs</span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              step={0.5}
              value={sleepHours}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              className="w-full accent-[#BEF264]"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>3h</span>
              <span>Optimal 7.5–9h</span>
              <span>10h</span>
            </div>
          </div>

          {/* Sleep Quality */}
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-2">
            <div className="flex justify-between">
              <label className="text-slate-300 font-semibold">Sleep Quality (1–5)</label>
              <span className="font-mono font-bold text-[#28C8E8]">{sleepQuality} / 5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {([1, 2, 3, 4, 5] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSleepQuality(n)}
                  className={`min-h-[38px] rounded-xl font-mono font-bold ${
                    sleepQuality === n ? 'bg-[#28C8E8] text-slate-950' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Energy Level */}
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-2">
            <div className="flex justify-between">
              <label className="text-slate-300 font-semibold">Energy Level (1–5)</label>
              <span className="font-mono font-bold text-[#BEF264]">{energyLevel} / 5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {([1, 2, 3, 4, 5] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setEnergyLevel(n)}
                  className={`min-h-[38px] rounded-xl font-mono font-bold ${
                    energyLevel === n ? 'bg-[#BEF264] text-slate-950' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Soreness & Fatigue */}
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-2">
            <div className="flex justify-between">
              <label className="text-slate-300 font-semibold">Muscle Soreness (1=Fresh)</label>
              <span className="font-mono font-bold text-amber-300">{muscleSoreness} / 5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {([1, 2, 3, 4, 5] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMuscleSoreness(n)}
                  className={`min-h-[38px] rounded-xl font-mono font-bold ${
                    muscleSoreness === n ? 'bg-amber-400 text-slate-950' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sore Muscle Area Tags + Safety Pain Check + Academy Toggle */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-2">
            <span className="text-slate-300 font-semibold block">Localized Tightness / Soreness Areas</span>
            <div className="flex flex-wrap gap-1.5">
              {SORE_MUSCLE_OPTIONS.map((area) => {
                const active = soreAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() =>
                      setSoreAreas((prev) =>
                        prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition ${
                      active ? 'bg-amber-400/25 border border-amber-400/50 text-amber-200' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-2">
            <label className="text-slate-300 font-semibold block">Injury / Illness Safety Screen</label>
            <select
              value={painWarning}
              onChange={(e) => setPainWarning(e.target.value as any)}
              className="w-full p-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
            >
              <option value="none">No Pain or Illness — Clear to Train</option>
              <option value="mild_tightness">Mild Muscle Tightness (Warm up extra)</option>
              <option value="joint_pain">Sharp Joint / Shin / Tendon Pain (Safety Hold)</option>
              <option value="illness_dizziness">Fever, Dizziness, or Chest Discomfort (Stop)</option>
            </select>
            {painWarning !== 'none' && (
              <input
                type="text"
                placeholder="Describe symptom or joint location..."
                value={painNotes}
                onChange={(e) => setPainNotes(e.target.value)}
                className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-white"
              />
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold">Completed Academy PT Today?</span>
              <button
                type="button"
                onClick={() => setCompletedAcademyToday(!completedAcademyToday)}
                className={`px-3 py-1.5 rounded-xl font-mono font-bold ${
                  completedAcademyToday ? 'bg-[#BEF264] text-slate-950' : 'bg-white/10 text-slate-300'
                }`}
              >
                {completedAcademyToday ? 'YES (-8 Load Adj)' : 'NO'}
              </button>
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#BEF264] hover:bg-[#a3e635] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Daily Readiness Check-In</span>
            </button>
          </div>
        </div>
      </form>

      {/* 3. PHYSICAL ACADEMY LOGBOOK (LAKSHYAVEER PHYSICAL ACADEMY) */}
      <div className="rounded-3xl bg-[#111E1B] border border-white/12 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#28C8E8]">
              <Award className="w-3.5 h-3.5" />
              <span>PHYSICAL ACADEMY LOGBOOK · {defaultAcademyName.toUpperCase()}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
              Academy Attendance, Track Drills & Trainer Feedback ({attendancePercent}% Attendance)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAcademyForm(!showAcademyForm)}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#28C8E8] hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>Log Academy Session</span>
          </button>
        </div>

        {showAcademyForm && (
          <form
            onSubmit={handleCreateAcademyLog}
            className="p-4 rounded-2xl bg-black/30 border border-cyan-400/30 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">Log Lakshyaveer Physical Academy Session</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAttended(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    attended ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  Attended
                </button>
                <button
                  type="button"
                  onClick={() => setAttended(false)}
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    !attended ? 'bg-rose-500 text-white' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  Missed
                </button>
              </div>
            </div>

            {attended ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="text-slate-400 block mb-1">Start Time</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Finish Time</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Running Distance (m)</label>
                    <input
                      type="number"
                      step={100}
                      value={acadRunMeters}
                      onChange={(e) => setAcadRunMeters(Number(e.target.value))}
                      className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Post-Session Fatigue (1–5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={postSessionFatigue}
                      onChange={(e) => setPostSessionFatigue(Number(e.target.value) as any)}
                      className="w-full p-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Strength & Rally Drills Completed</label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {ACADEMY_DRILL_OPTIONS.map((drill) => {
                      const active = selectedDrills.includes(drill);
                      return (
                        <button
                          key={drill}
                          type="button"
                          onClick={() =>
                            setSelectedDrills((prev) =>
                              prev.includes(drill) ? prev.filter((d) => d !== drill) : [...prev, drill]
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] ${
                            active ? 'bg-[#28C8E8] text-slate-950 font-bold' : 'bg-white/5 text-slate-300'
                          }`}
                        >
                          {drill}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={strengthSummary}
                    onChange={(e) => setStrengthSummary(e.target.value)}
                    placeholder="Strength work (e.g. Beam pull-ups 4x8, knuckle push-ups)"
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
                  />
                </div>

                <input
                  type="text"
                  value={trainerFeedback}
                  onChange={(e) => setTrainerFeedback(e.target.value)}
                  placeholder="Trainer / Ustad remarks or personal notes..."
                  className="w-full p-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
                />
              </>
            ) : (
              <input
                type="text"
                value={missedReason}
                onChange={(e) => setMissedReason(e.target.value)}
                placeholder="Reason for missing Academy session (e.g. Scheduled recovery, rain, exam prep)"
                className="w-full p-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
              />
            )}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAcademyForm(false)} className="px-3 py-1.5 text-slate-400">
                Cancel
              </button>
              <button type="submit" className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#28C8E8] text-slate-950 font-bold">
                Save Academy Entry
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {academyLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-2xl bg-black/25 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-[#28C8E8]">{log.date}</span>
                  <span className="font-bold text-white text-sm">{log.academyName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase ${
                      log.attended ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {log.attended ? `Attended (${log.startTime}–${log.endTime})` : `Missed (${log.missedReason})`}
                  </span>
                </div>
                {log.attended && (
                  <>
                    <div className="text-slate-300">
                      Run: <strong>{log.runningDistanceMeters}m</strong> · Strength: {log.strengthWorkSummary}
                    </div>
                    {log.drillsDone.length > 0 && (
                      <div className="text-[11px] font-mono text-[#BEF264]">
                        Drills: {log.drillsDone.join(' · ')} · Fatigue {log.postSessionFatigue}/5
                      </div>
                    )}
                    {log.trainerFeedback && (
                      <div className="text-[11px] text-slate-400 italic">Trainer Note: “{log.trainerFeedback}”</div>
                    )}
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDeleteAcademyLog(log.id)}
                className="self-end sm:self-center text-slate-500 hover:text-rose-400 p-1.5"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
