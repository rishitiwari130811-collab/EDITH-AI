import React, { useState } from 'react';
import {
  Droplets,
  Utensils,
  Plus,
  RotateCcw,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  APEX_MEAL_RECOMMENDATIONS,
  ApexFoodDiaryEntry,
  ApexMealSuggestion,
  ApexWaterEntry,
} from '../../data/apexData';
import { sounds } from '../../data/initialData';

interface ApexFuelWaterTabProps {
  dailyWaterGoalMl: number;
  onUpdateWaterGoal: (goalMl: number) => void;
  waterEntries: ApexWaterEntry[];
  onAddWaterEntry: (amountMl: number, note?: string) => void;
  onDeleteWaterEntry: (id: string) => void;
  onUndoLastWater: () => void;
  foodDiary: ApexFoodDiaryEntry[];
  onAddFoodEntry: (entry: Omit<ApexFoodDiaryEntry, 'id'>) => void;
  onUpdateFoodStatus: (id: string, status: ApexFoodDiaryEntry['status']) => void;
  onDeleteFoodEntry: (id: string) => void;
}

export const ApexFuelWaterTab: React.FC<ApexFuelWaterTabProps> = ({
  dailyWaterGoalMl,
  onUpdateWaterGoal,
  waterEntries,
  onAddWaterEntry,
  onDeleteWaterEntry,
  onUndoLastWater,
  foodDiary,
  onAddFoodEntry,
  onUpdateFoodStatus,
  onDeleteFoodEntry,
}) => {
  // Hydration state
  const [customWaterMl, setCustomWaterMl] = useState('300');
  const [waterNote, setWaterNote] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(dailyWaterGoalMl));

  // Meal guide filter
  const [selectedMealCategory, setSelectedMealCategory] = useState<string>('All');

  // Custom Food Diary form
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [mealTiming, setMealTiming] = useState<ApexFoodDiaryEntry['mealTiming']>('Post-Workout');
  const [mealTitle, setMealTitle] = useState('');
  const [foodsIncluded, setFoodsIncluded] = useState('');
  const [portionNote] = useState('1 standard home bowl / plate');
  const [caloriesInput, setCaloriesInput] = useState('');
  const [proteinInput, setProteinInput] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayWaterEntries = waterEntries.filter((w) => w.date === todayIso);
  const totalWaterTodayMl = todayWaterEntries.reduce((sum, w) => sum + w.amountMl, 0);
  const remainingWaterMl = Math.max(0, dailyWaterGoalMl - totalWaterTodayMl);
  const waterPercent = Math.min(100, Math.round((totalWaterTodayMl / Math.max(500, dailyWaterGoalMl)) * 100));

  const totalProteinToday = foodDiary
    .filter((f) => f.status === 'eaten')
    .reduce((sum, f) => sum + (f.proteinGrams || 0), 0);

  const totalCaloriesToday = foodDiary
    .filter((f) => f.status === 'eaten')
    .reduce((sum, f) => sum + (f.caloriesValue || 0), 0);

  const handleQuickLogSuggestion = (meal: ApexMealSuggestion) => {
    sounds.playSuccess();
    const mappedTiming: ApexFoodDiaryEntry['mealTiming'] = meal.timingCategory.startsWith('Pre-')
      ? 'Pre-Workout'
      : meal.timingCategory.startsWith('Post-')
      ? 'Post-Workout'
      : 'Dinner';

    onAddFoodEntry({
      date: todayIso,
      time: new Date().toTimeString().slice(0, 5),
      mealTiming: mappedTiming,
      title: meal.title,
      foodsIncluded: meal.ingredients.join(', '),
      portionNote: `${meal.prepMinutes}m prep · ${meal.digestionSpeed}`,
      status: 'eaten',
      caloriesValue: meal.approxCalories,
      proteinGrams: meal.approxProteinGrams,
      macroSource: 'indian_home_estimate',
    });
  };

  const handleCreateCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealTitle.trim()) return;
    onAddFoodEntry({
      date: todayIso,
      time: new Date().toTimeString().slice(0, 5),
      mealTiming,
      title: mealTitle.trim(),
      foodsIncluded: foodsIncluded.trim() || mealTitle.trim(),
      portionNote: portionNote.trim() || 'Home portion',
      status: 'eaten',
      caloriesValue: caloriesInput ? Number(caloriesInput) : undefined,
      proteinGrams: proteinInput ? Number(proteinInput) : undefined,
      macroSource: 'user_entered',
    });
    setMealTitle('');
    setFoodsIncluded('');
    setCaloriesInput('');
    setProteinInput('');
    setShowFoodModal(false);
  };

  const filteredMeals = APEX_MEAL_RECOMMENDATIONS.filter(
    (m) => selectedMealCategory === 'All' || m.timingCategory === selectedMealCategory
  );

  return (
    <div className="space-y-6">
      {/* 1. VISUAL HYDRATION & WATER INTAKE COMMAND PANEL */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 5 cols: Circular Hydration Ring */}
          <div className="lg:col-span-5 flex items-center gap-5 p-4 rounded-2xl bg-[#E6FFFA]/80 border border-[#A7F3D0]">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#D1FAE5"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#047857"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray="263.9"
                  strokeDashoffset={263.9 - (263.9 * waterPercent) / 100}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-mono font-extrabold text-[#211F28] tabular-nums">{waterPercent}%</span>
                <span className="text-[10px] font-mono font-bold text-[#047857]">HYDRATED</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono font-bold uppercase text-[#047857]">DAILY WATER TRACKER</div>
              <div className="text-2xl font-mono font-extrabold text-[#211F28] tabular-nums">
                {totalWaterTodayMl} <span className="text-xs font-normal text-[#6E6878]">/ {dailyWaterGoalMl} ml</span>
              </div>
              <div className="text-xs text-[#3F3B4B]">
                {remainingWaterMl > 0
                  ? `${remainingWaterMl} ml remaining today`
                  : 'Daily hydration target achieved!'}
              </div>
              <button
                type="button"
                onClick={() => {
                  setGoalInput(String(dailyWaterGoalMl));
                  setEditingGoal(!editingGoal);
                }}
                className="text-[11px] font-mono font-bold text-[#7857DE] hover:underline pt-1"
              >
                Edit Daily Goal ({dailyWaterGoalMl} ml)
              </button>
            </div>
          </div>

          {/* Right 7 cols: Quick-Add Hydration Buttons & Custom Input */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#211F28] uppercase font-mono">
                Quick-Log Water / Electrolyte Intake
              </span>
              {todayWaterEntries.length > 0 && (
                <button
                  type="button"
                  onClick={onUndoLastWater}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F3EFFF] hover:bg-[#E8DFFF] border border-[#D8CEF8] text-xs font-bold text-[#211F28] flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#7857DE]" />
                  <span>Undo Last</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { ml: 150, label: '+150 ml', sub: 'Small Cup' },
                { ml: 250, label: '+250 ml', sub: 'Standard Glass' },
                { ml: 500, label: '+500 ml', sub: 'PT Shaker Bottle' },
              ].map((btn) => (
                <button
                  key={btn.ml}
                  type="button"
                  onClick={() => onAddWaterEntry(btn.ml, btn.sub)}
                  className="min-h-[52px] p-3 rounded-2xl bg-[#E6FFFA] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-left transition flex flex-col justify-between"
                >
                  <span className="text-sm sm:text-base font-mono font-extrabold text-[#047857]">{btn.label}</span>
                  <span className="text-[11px] text-[#065F46] font-medium">{btn.sub}</span>
                </button>
              ))}
            </div>

            {/* Custom Water Entry Row */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const val = Number(customWaterMl);
                if (val > 0 && val <= 3000) {
                  onAddWaterEntry(val, waterNote.trim() || 'Custom hydration log');
                  setWaterNote('');
                }
              }}
              className="flex flex-wrap items-center gap-2 text-xs"
            >
              <input
                type="number"
                min={50}
                max={2500}
                step={50}
                value={customWaterMl}
                onChange={(e) => setCustomWaterMl(e.target.value)}
                className="w-24 min-h-[44px] p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28] font-mono text-center"
              />
              <input
                type="text"
                placeholder="Note (e.g. Nimbu pani with pinch of salt)"
                value={waterNote}
                onChange={(e) => setWaterNote(e.target.value)}
                className="flex-1 min-h-[44px] p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-[#211F28]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#19171E] text-white font-bold"
              >
                Add Custom ml
              </button>
            </form>

            {editingGoal && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const g = Math.max(1500, Math.min(6000, Number(goalInput) || 3250));
                  onUpdateWaterGoal(g);
                  setEditingGoal(false);
                }}
                className="p-3 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-[#211F28] font-bold">Daily Hydration Goal (ml):</span>
                <input
                  type="number"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-28 p-2 rounded-lg bg-white border border-[#D8CEF8] text-[#211F28] font-mono text-center"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#19171E] text-white font-bold">
                  Save Goal
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Today's Water Timeline */}
        {todayWaterEntries.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#E5E0F0] flex flex-wrap gap-2">
            {todayWaterEntries.map((w) => (
              <div
                key={w.id}
                className="px-3 py-1.5 rounded-xl bg-[#E6FFFA]/80 border border-[#A7F3D0] text-xs flex items-center gap-2"
              >
                <Droplets className="w-3.5 h-3.5 text-[#047857]" />
                <span className="font-mono font-extrabold text-[#211F28]">{w.amountMl}ml</span>
                <span className="text-[#6E6878] font-mono text-[11px]">{w.time}</span>
                {w.note && <span className="text-[#3F3B4B] text-[11px]">· {w.note}</span>}
                <button
                  type="button"
                  onClick={() => onDeleteWaterEntry(w.id)}
                  className="text-[#6E6878] hover:text-rose-600 ml-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. VEGETARIAN-FIRST INDIAN PRE/POST-WORKOUT MEAL PLANNER */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#7857DE]">
              <Utensils className="w-3.5 h-3.5" />
              <span>OPERATION FUEL · INDIAN VEGETARIAN PERFORMANCE NUTRITION</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#211F28] mt-1">
              Pre-Run, Post-Run & Calisthenics Meal Recommendations
            </h3>
            <p className="text-xs text-[#6E6878]">
              Practical home-kitchen fuel designed to prevent running stomach cramps and maximize muscle recovery.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              'All',
              'Pre-Run (30–60m)',
              'Pre-Run (1–2h)',
              'Post-Run Recovery',
              'Pre-Calisthenics',
              'Post-Calisthenics',
              'Rest & Evening',
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedMealCategory(cat)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition ${
                  selectedMealCategory === cat
                    ? 'bg-[#19171E] text-white shadow-xs'
                    : 'bg-[#F3EFFF] text-[#6E6878] hover:text-[#211F28] border border-[#D8CEF8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMeals.map((meal, idx) => {
            const cardTints = [
              'bg-[#F3EFFF]/75 border-[#D8CEF8]',
              'bg-[#E6FFFA]/75 border-[#A7F3D0]',
              'bg-[#FEF9C3]/70 border-[#FDE047]',
              'bg-[#FCE7F3]/70 border-[#FBCFE8]',
            ];
            return (
              <div
                key={meal.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${cardTints[idx % cardTints.length]}`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-extrabold text-[#7857DE]">{meal.timingCategory}</span>
                    <span className="font-mono font-bold text-[11px] text-[#047857]">
                      {meal.dietaryTag} · {meal.prepMinutes}m prep
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-[#211F28]">{meal.title}</h4>
                  <div className="text-xs text-[#6E6878]">{meal.hindiName} · Digestion: {meal.digestionSpeed}</div>
                  <p className="text-xs text-[#3F3B4B] pt-1">{meal.whyItWorks}</p>
                  <div className="text-[11px] text-[#6E6878] pt-1">
                    <strong className="text-[#211F28]">Ingredients:</strong> {meal.ingredients.join(' · ')}
                  </div>
                </div>

                <div className="pt-3 border-t border-black/5 flex items-center justify-between gap-2">
                  <div className="text-xs font-mono text-[#3F3B4B]">
                    Est. <strong className="text-[#211F28]">{meal.approxCalories} kcal</strong> ·{' '}
                    <strong className="text-[#047857]">{meal.approxProteinGrams}g protein</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickLogSuggestion(meal)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#19171E] hover:bg-[#2E2A38] text-white font-bold text-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#A7F3D0]" />
                    <span>Log as Eaten</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. DAILY FOOD DIARY & NUTRITION LOG */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#211F28]">
              Daily Food Diary & Meal Status
            </h3>
            <p className="text-xs text-[#6E6878]">
              Logged Today: <strong className="text-[#211F28] font-mono">{totalCaloriesToday} kcal</strong> ·{' '}
              <strong className="text-[#047857] font-mono">{totalProteinToday}g protein</strong> (Estimates & user entries clearly marked)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFoodModal(!showFoodModal)}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#F3EFFF] hover:bg-[#E8DFFF] border border-[#D8CEF8] text-xs font-bold text-[#211F28] flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-[#7857DE]" />
            <span>Log Custom Meal</span>
          </button>
        </div>

        {showFoodModal && (
          <form
            onSubmit={handleCreateCustomFood}
            className="p-4 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={mealTiming}
                onChange={(e) => setMealTiming(e.target.value as any)}
                className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
              >
                <option value="Pre-Workout">Pre-Workout</option>
                <option value="Post-Workout">Post-Workout</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Evening Snack">Evening Snack</option>
                <option value="Dinner">Dinner</option>
              </select>
              <input
                type="text"
                placeholder="Meal Name (e.g. Dal Chawal + Paneer)"
                value={mealTitle}
                onChange={(e) => setMealTitle(e.target.value)}
                className="sm:col-span-2 p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Foods & portions (e.g. 2 rotis, 1 bowl dal, 100g curd)"
                value={foodsIncluded}
                onChange={(e) => setFoodsIncluded(e.target.value)}
                className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
              />
              <input
                type="number"
                placeholder="Calories (optional)"
                value={caloriesInput}
                onChange={(e) => setCaloriesInput(e.target.value)}
                className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
              />
              <input
                type="number"
                placeholder="Protein grams (optional)"
                value={proteinInput}
                onChange={(e) => setProteinInput(e.target.value)}
                className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowFoodModal(false)} className="px-3 py-1.5 text-[#6E6878] font-semibold">
                Cancel
              </button>
              <button type="submit" className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#19171E] text-white font-bold">
                Save Meal
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {foodDiary.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl bg-[#F3EFFF]/65 border border-[#D8CEF8] flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-[#7857DE]">{item.time} · {item.mealTiming}</span>
                  <span className="font-extrabold text-[#211F28] text-sm">{item.title}</span>
                  <span className="text-[10px] font-mono text-[#6E6878]">
                    ({item.macroSource === 'user_entered' ? 'User-Entered' : 'Home Estimate'})
                  </span>
                </div>
                <div className="text-[#3F3B4B]">{item.foodsIncluded}</div>
                {(item.caloriesValue || item.proteinGrams) && (
                  <div className="font-mono font-bold text-[11px] text-[#047857]">
                    {item.caloriesValue ? `${item.caloriesValue} kcal` : ''}{' '}
                    {item.proteinGrams ? `· ${item.proteinGrams}g protein` : ''}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={item.status}
                  onChange={(e) => onUpdateFoodStatus(item.id, e.target.value as any)}
                  className="p-2 rounded-xl bg-white border border-[#D8CEF8] text-xs text-[#211F28] font-bold"
                >
                  <option value="eaten">Eaten</option>
                  <option value="substituted">Substituted</option>
                  <option value="skipped">Skipped</option>
                </select>
                <button
                  type="button"
                  onClick={() => onDeleteFoodEntry(item.id)}
                  className="text-[#6E6878] hover:text-rose-600 p-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
