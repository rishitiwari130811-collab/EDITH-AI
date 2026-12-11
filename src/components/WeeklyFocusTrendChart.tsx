import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  TrendingUp,
  Plus,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import {
  DailyFocusTrendPoint,
  FocusTrendMetricMode,
  DEFAULT_WEEKLY_FOCUS_DATA,
  computeWeeklyFocusSummary,
  applyFocusSessionToTrendPoints,
} from '../utils/focusTrendEngine';
import { sounds } from '../data/initialData';

const STORAGE_KEY = 'officer_weekly_focus_trend_v1';

interface WeeklyFocusTrendChartProps {
  extraTodayMinutes?: number;
  extraTodayDistractionMinutes?: number;
  onSessionLogged?: (addedMinutes: number) => void;
  compact?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: DailyFocusTrendPoint;
  }>;
}

const CustomFocusTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="p-2.5 rounded-xl bg-[#19171E] border border-[#7857DE]/40 text-white shadow-lg text-[11px] font-mono tabular-nums min-w-[175px]">
      <div className="font-bold text-[#28C8E8] pb-1 mb-1 border-b border-white/10">
        {point.fullDateLabel}
      </div>
      <div className="flex justify-between">
        <span className="text-slate-300">Focus Score:</span>
        <span className="font-bold">{point.focusScore}%</span>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-300">Deep Work:</span>
        <span className="font-bold text-[#28C8E8]">{point.focusMinutes}m</span>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-300">Subject:</span>
        <span className="text-[#C4B5FD]">{point.dominantSubject}</span>
      </div>
    </div>
  );
};

export const WeeklyFocusTrendChart: React.FC<WeeklyFocusTrendChartProps> = ({
  extraTodayMinutes = 0,
  extraTodayDistractionMinutes = 0,
  onSessionLogged,
}) => {
  const [basePoints, setBasePoints] = useState<DailyFocusTrendPoint[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DailyFocusTrendPoint[];
        if (Array.isArray(parsed) && parsed.length === 7) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_WEEKLY_FOCUS_DATA;
  });

  const [metricMode, setMetricMode] = useState<FocusTrendMetricMode>('combined');
  const [selectedDayKey, setSelectedDayKey] = useState<DailyFocusTrendPoint['dayKey']>('Sun');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(basePoints));
    } catch {
      // ignore storage errors
    }
  }, [basePoints]);

  const summary = useMemo(
    () =>
      computeWeeklyFocusSummary(
        basePoints,
        extraTodayMinutes,
        extraTodayDistractionMinutes
      ),
    [basePoints, extraTodayMinutes, extraTodayDistractionMinutes]
  );

  const selectedDayPoint = useMemo(
    () =>
      summary.points.find((p) => p.dayKey === selectedDayKey) ||
      summary.points[summary.points.length - 1],
    [summary.points, selectedDayKey]
  );

  const handleLogFocusBlock = () => {
    sounds.playSuccess();
    setBasePoints((prev) =>
      applyFocusSessionToTrendPoints(prev, selectedDayKey, 25, selectedDayPoint.dominantSubject)
    );
    if (onSessionLogged) {
      onSessionLogged(25);
    }
  };

  const handleResetWeek = () => {
    sounds.playClick();
    setBasePoints(DEFAULT_WEEKLY_FOCUS_DATA);
    setSelectedDayKey('Sun');
  };

  const deltaPositive = summary.weekOverWeekDeltaPct >= 0;

  return (
    <section
      aria-label="Weekly Focus Level Trend"
      data-testid="weekly-focus-trend-chart"
      className="p-4 sm:p-5 rounded-[24px] bg-[#FFFEFF] border border-[#E5DDF9] shadow-[0_4px_18px_rgba(120,87,222,0.06)] flex flex-col justify-between gap-3 h-full"
    >
      {/* Compact Header + Inline Metrics + Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#7857DE]">
            <TrendingUp className="w-3.5 h-3.5 text-[#7857DE]" />
            <span>7-DAY FOCUS PROGRESS</span>
            <span className="text-[#A29DB1]" aria-hidden="true">·</span>
            <span
              data-testid="focus-trend-delta-badge"
              className={`tabular-nums ${
                deltaPositive ? 'text-[#059669]' : 'text-[#B45309]'
              }`}
            >
              {deltaPositive ? `+${summary.weekOverWeekDeltaPct}%` : `${summary.weekOverWeekDeltaPct}%`} vs Early Week
            </span>
          </div>
          <h2 className="font-serif font-bold text-lg text-[#211F28] tracking-tight">
            Weekly Focus &amp; Deep Work Trend
          </h2>
        </div>

        {/* Compact Single-Row Mode Switcher */}
        <div className="flex items-center gap-1 bg-[#FAF8FF] p-1 rounded-xl border border-[#DFD6F7] shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setMetricMode('focusScore');
            }}
            data-testid="focus-trend-mode-score"
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition whitespace-nowrap cursor-pointer ${
              metricMode === 'focusScore'
                ? 'bg-[#7857DE] text-white'
                : 'text-[#6E6A7C] hover:text-[#211F28]'
            }`}
          >
            Focus %
          </button>
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setMetricMode('focusMinutes');
            }}
            data-testid="focus-trend-mode-minutes"
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition whitespace-nowrap cursor-pointer ${
              metricMode === 'focusMinutes'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#6E6A7C] hover:text-[#211F28]'
            }`}
          >
            Minutes
          </button>
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setMetricMode('combined');
            }}
            data-testid="focus-trend-mode-combined"
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition whitespace-nowrap cursor-pointer ${
              metricMode === 'combined'
                ? 'bg-[#19171E] text-white'
                : 'text-[#6E6A7C] hover:text-[#211F28]'
            }`}
          >
            Dual
          </button>
        </div>
      </div>

      {/* Compact Inline Tabular KPI Strip (1 Row, minimal height) */}
      <div className="grid grid-cols-4 gap-2 py-2 px-3 rounded-xl bg-[#FAF8FF] border border-[#EDE8FA] text-center sm:text-left tabular-nums">
        <div>
          <span className="text-[9px] font-mono uppercase text-[#6E6A7C] block">7d Avg</span>
          <span
            data-testid="focus-trend-avg-score"
            className="text-sm sm:text-base font-mono font-extrabold text-[#211F28]"
          >
            {summary.avgFocusScore}%
          </span>
        </div>
        <div>
          <span className="text-[9px] font-mono uppercase text-[#6E6A7C] block">Peak ({summary.peakDayLabel})</span>
          <span
            data-testid="focus-trend-peak-score"
            className="text-sm sm:text-base font-mono font-extrabold text-[#0D9488]"
          >
            {summary.peakFocusScore}%
          </span>
        </div>
        <div>
          <span className="text-[9px] font-mono uppercase text-[#6E6A7C] block">Deep Work</span>
          <span
            data-testid="focus-trend-total-minutes"
            className="text-sm sm:text-base font-mono font-extrabold text-[#211F28]"
          >
            {summary.totalWeeklyMinutes}m
          </span>
        </div>
        <div>
          <span className="text-[9px] font-mono uppercase text-[#6E6A7C] block">&ge;85% Target</span>
          <span
            data-testid="focus-trend-consistency-days"
            className="text-sm sm:text-base font-mono font-extrabold text-[#059669]"
          >
            {summary.consistencyDaysCount}/7d
          </span>
        </div>
      </div>

      {/* Compact Recharts Trend Line (148px height so it never dominates the screen) */}
      <div className="w-full h-[148px]" data-testid="recharts-focus-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={summary.points}
            margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="focusScoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7857DE" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#7857DE" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDE8FA" />

            <XAxis
              dataKey="dayKey"
              tick={{ fill: '#211F28', fontSize: 11, fontWeight: 600 }}
              axisLine={{ stroke: '#DFD6F7' }}
              tickLine={false}
            />

            <YAxis
              yAxisId="left"
              domain={[50, 100]}
              ticks={[50, 75, 100]}
              tick={{ fill: '#6E6A7C', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              unit="%"
              hide={metricMode === 'focusMinutes'}
            />

            <YAxis
              yAxisId="right"
              orientation={metricMode === 'focusMinutes' ? 'left' : 'right'}
              domain={[40, 220]}
              ticks={[60, 140, 220]}
              tick={{ fill: '#0D9488', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              unit="m"
              hide={metricMode === 'focusScore'}
            />

            <Tooltip content={<CustomFocusTooltip />} />

            {(metricMode === 'focusScore' || metricMode === 'combined') && (
              <ReferenceLine
                yAxisId="left"
                y={85}
                stroke="#10B981"
                strokeDasharray="4 4"
                strokeWidth={1.2}
              />
            )}

            {(metricMode === 'focusScore' || metricMode === 'combined') && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="focusScore"
                name="Focus Score (%)"
                stroke="#7857DE"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#focusScoreFill)"
                dot={{ r: 3, fill: '#FFFEFF', stroke: '#7857DE', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: '#7857DE', stroke: '#FFFEFF', strokeWidth: 2 }}
              />
            )}

            {(metricMode === 'focusMinutes' || metricMode === 'combined') && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="focusMinutes"
                name="Deep Focus (m)"
                stroke="#0D9488"
                strokeWidth={2}
                dot={{ r: 3, fill: '#0D9488', stroke: '#FFFEFF', strokeWidth: 1.5 }}
                activeDot={{ r: 5, fill: '#0D9488', stroke: '#FFFEFF', strokeWidth: 2 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Compact Day Selector & Quick +25m Action Footer */}
      <div className="pt-2 border-t border-[#F1ECFC] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 flex-wrap">
          {summary.points.map((pt) => {
            const isSelected = pt.dayKey === selectedDayKey;
            return (
              <button
                key={pt.dayKey}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setSelectedDayKey(pt.dayKey);
                }}
                data-testid={`focus-trend-day-${pt.dayKey}`}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer tabular-nums ${
                  isSelected
                    ? 'bg-[#7857DE] text-white'
                    : 'bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#6E6A7C] border border-[#E5DDF9]'
                }`}
              >
                {pt.dayKey}
              </button>
            );
          })}
          <span
            data-testid="focus-trend-selected-day-summary"
            className="text-[11px] text-[#6E6A7C] font-mono tabular-nums ml-1 flex items-center gap-1"
          >
            <CheckCircle2 className="w-3 h-3 text-[#059669]" />
            <span>
              {selectedDayPoint.focusScore}% · {selectedDayPoint.focusMinutes}m
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleLogFocusBlock}
            data-testid="focus-trend-log-block-btn"
            className="px-2.5 py-1.5 rounded-xl bg-[#19171E] hover:bg-[#2D2A37] text-white text-[11px] font-semibold flex items-center gap-1 transition active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3 h-3 text-[#28C8E8]" />
            <span>+25m ({selectedDayKey})</span>
          </button>

          <button
            type="button"
            onClick={handleResetWeek}
            data-testid="focus-trend-reset-btn"
            title="Reset weekly focus trend"
            className="p-1.5 rounded-xl bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#6E6A7C] hover:text-[#211F28] border border-[#DFD6F7] transition cursor-pointer"
            aria-label="Reset weekly focus trend"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
