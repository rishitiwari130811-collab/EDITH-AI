import React, { useState } from 'react';
import {
  Camera,
  Sun,
  Moon,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ShieldCheck,
  AlertCircle,
  Lock,
  Scale,
} from 'lucide-react';
import {
  ApexRoutineStep,
  ApexSkinConcernRecord,
  ApexProductItem,
} from '../../types';
import {
  ApexDetailedBodyMetric,
  ApexProgressPhotoRecord,
} from '../../data/apexData';

interface ApexTransformationTabProps {
  detailedMetrics: ApexDetailedBodyMetric[];
  onAddDetailedMetric: (metric: Omit<ApexDetailedBodyMetric, 'id'>) => void;
  onDeleteDetailedMetric: (id: string) => void;
  progressPhotos: ApexProgressPhotoRecord[];
  onAddProgressPhoto: (photo: Omit<ApexProgressPhotoRecord, 'id'>) => void;
  onDeleteProgressPhoto: (id: string) => void;
  routineSteps: ApexRoutineStep[];
  onToggleRoutineStep: (id: string) => void;
  onAddRoutineStep: (step: Omit<ApexRoutineStep, 'id' | 'completed'>) => void;
  onDeleteRoutineStep: (id: string) => void;
  skinConcerns: ApexSkinConcernRecord[];
  onAddSkinConcern: (concern: Omit<ApexSkinConcernRecord, 'id' | 'date'>) => void;
  onDeleteSkinConcern: (id: string) => void;
  products: ApexProductItem[];
  onAddProduct: (prod: Omit<ApexProductItem, 'id'>) => void;
  onDeleteProduct: (id: string) => void;
}

export const ApexTransformationTab: React.FC<ApexTransformationTabProps> = ({
  detailedMetrics,
  onAddDetailedMetric,
  onDeleteDetailedMetric,
  progressPhotos,
  onAddProgressPhoto,
  onDeleteProgressPhoto,
  routineSteps,
  onToggleRoutineStep,
  onAddRoutineStep,
  onDeleteRoutineStep,
  skinConcerns,
  onAddSkinConcern,
  onDeleteSkinConcern,
  products,
  onAddProduct,
  onDeleteProduct,
}) => {
  // Body measurement form state
  const [showMetricForm, setShowMetricForm] = useState(false);
  const [weightKg, setWeightKg] = useState('64.5');
  const [chestCm, setChestCm] = useState('96.5');
  const [waistCm, setWaistCm] = useState('75.0');
  const [shouldersCm, setShouldersCm] = useState('115.5');
  const [armsCm, setArmsCm] = useState('34.2');
  const [thighsCm, setThighsCm] = useState('54.0');
  const [metricNotes, setMetricNotes] = useState('');

  // Private Progress Photo state
  const [photoPose, setPhotoPose] = useState<ApexProgressPhotoRecord['pose']>('Front Relaxed');
  const [photoWeight] = useState('64.5');
  const [photoNotes, setPhotoNotes] = useState('');

  // Skincare form state
  const [showAddStep, setShowAddStep] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepTime, setNewStepTime] = useState<'morning' | 'evening'>('morning');
  const [newStepCategory] = useState<ApexRoutineStep['category']>('cleanse');
  const [newStepPurpose, setNewStepPurpose] = useState('');

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodActive, setProdActive] = useState('');
  const [prodPurpose, setProdPurpose] = useState('Cleanser');

  const [showAddConcern, setShowAddConcern] = useState(false);
  const [concernText, setConcernText] = useState('');
  const [concernSeverity] = useState<'mild' | 'moderate' | 'severe'>('mild');
  const [concernTrigger, setConcernTrigger] = useState('');
  const [concernNotes, setConcernNotes] = useState('');

  const latestMetric = detailedMetrics[detailedMetrics.length - 1] || null;
  const baselineMetric = detailedMetrics[0] || null;

  const formatDelta = (latest?: number, base?: number, unit = 'cm') => {
    if (typeof latest !== 'number' || typeof base !== 'number') return 'Baseline';
    const diff = Math.round((latest - base) * 10) / 10;
    if (diff === 0) return `0.0 ${unit}`;
    return `${diff > 0 ? '+' : ''}${diff.toFixed(1)} ${unit}`;
  };

  const handleCreateMetric = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDetailedMetric({
      date: new Date().toISOString().slice(0, 10),
      weightKg: Number(weightKg) || undefined,
      chestCm: Number(chestCm) || undefined,
      waistCm: Number(waistCm) || undefined,
      shouldersCm: Number(shouldersCm) || undefined,
      armsCm: Number(armsCm) || undefined,
      thighsCm: Number(thighsCm) || undefined,
      notes: metricNotes.trim() || 'Logged physique measurement checkpoint',
    });
    setMetricNotes('');
    setShowMetricForm(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddProgressPhoto({
          date: new Date().toISOString().slice(0, 10),
          pose: photoPose,
          dataUrl: reader.result,
          weightKg: Number(photoWeight) || undefined,
          lightingNotes: 'Consistent natural/overhead check-in',
          notes: photoNotes.trim() || `${photoPose} physique check-in`,
        });
        setPhotoNotes('');
      }
    };
    reader.readAsDataURL(file);
  };

  const morningSteps = routineSteps.filter((s) => s.timeOfDay === 'morning');
  const eveningSteps = routineSteps.filter((s) => s.timeOfDay === 'evening');
  const morningDone = morningSteps.filter((s) => s.completed).length;
  const eveningDone = eveningSteps.filter((s) => s.completed).length;

  return (
    <div className="space-y-6">
      {/* 1. BODY MEASUREMENTS & AESTHETIC V-TAPER TRACKER */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#7857DE]">
              <Scale className="w-3.5 h-3.5" />
              <span>BODY TRANSFORMATION · ANTHROPOMETRIC JOURNAL</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#211F28] mt-1">
              Physique Proportions & V-Taper Measurements
            </h2>
            <p className="text-xs text-[#6E6878]">
              Shoulder-to-Waist Ratio:{' '}
              <strong className="text-[#047857] font-mono">
                {latestMetric?.shouldersCm && latestMetric?.waistCm
                  ? (latestMetric.shouldersCm / latestMetric.waistCm).toFixed(2)
                  : '1.54'}{' '}
                (Golden Aesthetic Target: 1.61)
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMetricForm(!showMetricForm)}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#19171E] hover:bg-[#2E2A38] text-white font-bold text-xs flex items-center gap-1.5 self-start sm:self-center shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#A7F3D0]" />
            <span>Log Measurements</span>
          </button>
        </div>

        {showMetricForm && (
          <form
            onSubmit={handleCreateMetric}
            className="p-4 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] space-y-3 text-xs"
          >
            <div className="font-extrabold text-[#211F28] text-sm">Record Body Measurements (Morning Fasted)</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <div>
                <label className="text-[#6E6878] font-semibold block mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                />
              </div>
              <div>
                <label className="text-[#6E6878] font-semibold block mb-1">Chest (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={chestCm}
                  onChange={(e) => setChestCm(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                />
              </div>
              <div>
                <label className="text-[#6E6878] font-semibold block mb-1">Waist (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                />
              </div>
              <div>
                <label className="text-[#6E6878] font-semibold block mb-1">Shoulders (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={shouldersCm}
                  onChange={(e) => setShouldersCm(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                />
              </div>
              <div>
                <label className="text-[#6E6878] font-semibold block mb-1">Arms (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={armsCm}
                  onChange={(e) => setArmsCm(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                />
              </div>
              <div>
                <label className="text-[#6E6878] font-semibold block mb-1">Thighs (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={thighsCm}
                  onChange={(e) => setThighsCm(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28] font-mono"
                />
              </div>
            </div>
            <input
              type="text"
              placeholder="Measurement notes (e.g. Post-morning run, waist visibly tighter)"
              value={metricNotes}
              onChange={(e) => setMetricNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowMetricForm(false)} className="px-3 py-2 text-[#6E6878] font-semibold">
                Cancel
              </button>
              <button type="submit" className="min-h-[40px] px-4 py-2 rounded-xl bg-[#19171E] text-white font-bold">
                Save Checkpoint
              </button>
            </div>
          </form>
        )}

        {/* 6-Card Current vs Baseline Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Body Weight', val: latestMetric?.weightKg, base: baselineMetric?.weightKg, unit: 'kg', tint: 'bg-[#F3EFFF]/80 border-[#D8CEF8]' },
            { label: 'Chest (Expanded)', val: latestMetric?.chestCm, base: baselineMetric?.chestCm, unit: 'cm', tint: 'bg-[#E6FFFA]/80 border-[#A7F3D0]' },
            { label: 'Waist (Navel)', val: latestMetric?.waistCm, base: baselineMetric?.waistCm, unit: 'cm', tint: 'bg-[#FCE7F3]/75 border-[#FBCFE8]' },
            { label: 'Shoulders', val: latestMetric?.shouldersCm, base: baselineMetric?.shouldersCm, unit: 'cm', tint: 'bg-[#F3EFFF]/80 border-[#D8CEF8]' },
            { label: 'Arms (Flexed)', val: latestMetric?.armsCm, base: baselineMetric?.armsCm, unit: 'cm', tint: 'bg-[#FEF9C3]/75 border-[#FDE047]' },
            { label: 'Thighs (Quad)', val: latestMetric?.thighsCm, base: baselineMetric?.thighsCm, unit: 'cm', tint: 'bg-[#E6FFFA]/80 border-[#A7F3D0]' },
          ].map((item) => (
            <div key={item.label} className={`p-3.5 rounded-2xl border ${item.tint}`}>
              <div className="text-[11px] font-semibold text-[#6E6878]">{item.label}</div>
              <div className="text-lg font-mono font-extrabold text-[#211F28] mt-1 tabular-nums">
                {item.val ?? '--'} <span className="text-xs font-normal text-[#6E6878]">{item.unit}</span>
              </div>
              <div className="text-[11px] font-mono font-bold text-[#047857] mt-0.5">
                {formatDelta(item.val, item.base, item.unit)} vs start
              </div>
            </div>
          ))}
        </div>

        {/* Measurement History Rows */}
        <div className="space-y-2 pt-2">
          {detailedMetrics.map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-2xl bg-[#F3EFFF]/55 border border-[#D8CEF8] flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono font-extrabold text-[#7857DE]">{m.date}</span>
                <span className="font-mono font-bold text-[#211F28]">Wt: {m.weightKg ?? '--'}kg</span>
                <span className="font-mono text-[#3F3B4B]">Chest: {m.chestCm ?? '--'}cm</span>
                <span className="font-mono text-[#3F3B4B]">Waist: {m.waistCm ?? '--'}cm</span>
                <span className="font-mono text-[#3F3B4B]">Shoulders: {m.shouldersCm ?? '--'}cm</span>
                <span className="font-mono text-[#3F3B4B]">Arms: {m.armsCm ?? '--'}cm</span>
                {m.notes && <span className="text-[#6E6878] italic">“{m.notes}”</span>}
              </div>
              <button
                type="button"
                onClick={() => onDeleteDetailedMetric(m.id)}
                className="text-[#6E6878] hover:text-rose-600 p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. PRIVATE PROGRESS PHOTO JOURNAL & BEFORE/CURRENT COMPARISON */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-4 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#047857]">
              <Lock className="w-3.5 h-3.5" />
              <span>PRIVATE LOCAL PROGRESS-PHOTO VAULT · NEVER UPLOADED PUBLICLY</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#211F28] mt-1">
              Visual Physique Check-Ins & Before/Current Comparison
            </h3>
            <p className="text-xs text-[#6E6878]">
              Framing Guide: Use consistent overhead lighting, tripod at chest height (1.5m distance), morning fasted state.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={photoPose}
              onChange={(e) => setPhotoPose(e.target.value as any)}
              className="min-h-[44px] p-2.5 rounded-xl bg-[#F3EFFF] border border-[#D8CEF8] text-xs font-semibold text-[#211F28]"
            >
              <option value="Front Relaxed">Front Relaxed</option>
              <option value="Front Flexed">Front Flexed</option>
              <option value="Side Profile">Side Profile</option>
              <option value="Back / V-Taper">Back / V-Taper</option>
            </select>

            <label className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#7857DE] hover:bg-[#6646C8] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-sm">
              <Camera className="w-4 h-4" />
              <span>Add Private Check-In Photo</span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>
        </div>

        {progressPhotos.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#F3EFFF]/65 border border-dashed border-[#C4B5FD] text-center space-y-2">
            <Camera className="w-8 h-8 text-[#7857DE] mx-auto" />
            <div className="text-sm font-extrabold text-[#211F28]">No Progress Photos Stored Yet</div>
            <p className="text-xs text-[#6E6878] max-w-md mx-auto">
              Select a pose above (Front, Side, or Back V-Taper) and add your first check-in photo. Photos stay strictly inside your browser’s local storage.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {progressPhotos.map((ph) => (
                <div key={ph.id} className="rounded-2xl bg-white border border-[#D8CEF8] overflow-hidden shadow-xs">
                  <img src={ph.dataUrl} alt={ph.pose} className="w-full h-52 object-cover" />
                  <div className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-extrabold text-[#211F28]">{ph.pose}</div>
                      <div className="font-mono text-[#6E6878]">{ph.date} · {ph.weightKg ?? '--'} kg</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteProgressPhoto(ph.id)}
                      className="text-[#6E6878] hover:text-rose-600 p-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. SKIN-CARE ROUTINE, USER PRODUCTS & BARRIER OBSERVATIONS */}
      <div className="rounded-[30px] bg-white/80 backdrop-blur-2xl border border-white/90 p-5 sm:p-6 space-y-5 shadow-[0_12px_36px_rgba(185,164,245,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#047857]">
              <Sun className="w-3.5 h-3.5" />
              <span>SKIN HEALTH & OUTDOOR PT BARRIER PROTECTION</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#211F28] mt-1">
              Morning Post-Track & Evening Repair Cadence ({morningDone + eveningDone}/{routineSteps.length} Today)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddStep(!showAddStep)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F3EFFF] hover:bg-[#E8DFFF] border border-[#D8CEF8] text-xs text-[#211F28] font-bold"
            >
              + Routine Step
            </button>
            <button
              type="button"
              onClick={() => setShowAddProduct(!showAddProduct)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#E6FFFA] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-xs text-[#047857] font-bold"
            >
              + Add Product
            </button>
          </div>
        </div>

        {showAddStep && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newStepTitle.trim()) return;
              onAddRoutineStep({
                title: newStepTitle.trim(),
                timeOfDay: newStepTime,
                category: newStepCategory,
                purpose: newStepPurpose.trim() || 'Daily skin barrier protection step',
              });
              setNewStepTitle('');
              setNewStepPurpose('');
              setShowAddStep(false);
            }}
            className="p-4 rounded-2xl bg-[#F3EFFF]/90 border border-[#D8CEF8] grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs"
          >
            <input
              type="text"
              placeholder="Step title (e.g. Broad-Spectrum SPF 50)"
              value={newStepTitle}
              onChange={(e) => setNewStepTitle(e.target.value)}
              className="sm:col-span-2 p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
              required
            />
            <select
              value={newStepTime}
              onChange={(e) => setNewStepTime(e.target.value as any)}
              className="p-2.5 rounded-xl bg-white border border-[#D8CEF8] text-[#211F28]"
            >
              <option value="morning">Morning (Post-Run)</option>
              <option value="evening">Evening (Night Repair)</option>
            </select>
            <button type="submit" className="min-h-[40px] rounded-xl bg-[#19171E] text-white font-bold">
              Save Step
            </button>
          </form>
        )}

        {showAddProduct && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!prodName.trim()) return;
              onAddProduct({
                name: prodName.trim(),
                brand: prodBrand.trim() || 'Personal Kit',
                activeIngredient: prodActive.trim() || 'Barrier Support',
                purpose: prodPurpose,
                toleratedWell: true,
              });
              setProdName('');
              setProdBrand('');
              setProdActive('');
              setShowAddProduct(false);
            }}
            className="p-4 rounded-2xl bg-[#E6FFFA]/90 border border-[#A7F3D0] grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs"
          >
            <input
              type="text"
              placeholder="Product Name (e.g. Gentle Gel Cleanser)"
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
              className="sm:col-span-2 p-2.5 rounded-xl bg-white border border-[#A7F3D0] text-[#211F28]"
              required
            />
            <input
              type="text"
              placeholder="Active Ingredient (e.g. Niacinamide 5%)"
              value={prodActive}
              onChange={(e) => setProdActive(e.target.value)}
              className="p-2.5 rounded-xl bg-white border border-[#A7F3D0] text-[#211F28]"
            />
            <select
              value={prodPurpose}
              onChange={(e) => setProdPurpose(e.target.value)}
              className="p-2.5 rounded-xl bg-white border border-[#A7F3D0] text-[#211F28]"
            >
              <option value="Cleanser">Cleanser</option>
              <option value="Moisturizer">Moisturizer</option>
              <option value="Sunscreen SPF">Sunscreen SPF</option>
              <option value="Treatment">Treatment</option>
            </select>
            <button type="submit" className="min-h-[40px] rounded-xl bg-[#047857] text-white font-bold">
              Save Product
            </button>
          </form>
        )}

        {/* Morning & Evening Checklist Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#FEF9C3]/55 border border-[#FDE047] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#211F28] pb-1 border-b border-amber-300/60">
              <span className="flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-amber-600" /> Morning Routine (Post-Academy Sweat)
              </span>
              <span className="font-mono text-[#047857]">{morningDone}/{morningSteps.length}</span>
            </div>
            {morningSteps.map((step) => (
              <div
                key={step.id}
                onClick={() => onToggleRoutineStep(step.id)}
                className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition ${
                  step.completed
                    ? 'bg-[#E6FFFA]/90 border-[#A7F3D0] text-[#6E6878]'
                    : 'bg-white/90 border-amber-200 text-[#211F28] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {step.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#6E6878] shrink-0" />
                  )}
                  <div>
                    <div className={step.completed ? 'line-through text-[#6E6878] font-medium' : 'font-bold text-[#211F28]'}>
                      {step.title}
                    </div>
                    <div className="text-[11px] text-[#6E6878]">{step.purpose}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteRoutineStep(step.id);
                  }}
                  className="text-[#6E6878] hover:text-rose-600 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#F3EFFF]/75 border border-[#D8CEF8] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#211F28] pb-1 border-b border-[#D8CEF8]">
              <span className="flex items-center gap-1.5">
                <Moon className="w-4 h-4 text-[#7857DE]" /> Evening Routine (Barrier Repair)
              </span>
              <span className="font-mono text-[#7857DE]">{eveningDone}/{eveningSteps.length}</span>
            </div>
            {eveningSteps.map((step) => (
              <div
                key={step.id}
                onClick={() => onToggleRoutineStep(step.id)}
                className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition ${
                  step.completed
                    ? 'bg-[#E6FFFA]/90 border-[#A7F3D0] text-[#6E6878]'
                    : 'bg-white/90 border-[#D8CEF8] text-[#211F28] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {step.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#7857DE] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#6E6878] shrink-0" />
                  )}
                  <div>
                    <div className={step.completed ? 'line-through text-[#6E6878] font-medium' : 'font-bold text-[#211F28]'}>
                      {step.title}
                    </div>
                    <div className="text-[11px] text-[#6E6878]">{step.purpose}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteRoutineStep(step.id);
                  }}
                  className="text-[#6E6878] hover:text-rose-600 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* User-Entered Skincare Products Shelf */}
        {products.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-mono font-bold uppercase text-[#6E6878]">Active Skincare Shelf (User-Entered)</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {products.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#E6FFFA]/70 border border-[#A7F3D0] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-[#211F28]">{p.name}</div>
                    <div className="text-[11px] text-[#6E6878]">{p.purpose} · {p.activeIngredient}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(p.id)}
                    className="text-[#6E6878] hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skin Observations & Non-Medical Advisory */}
        <div className="space-y-2 pt-2 border-t border-[#E5E0F0]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-[#211F28] flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Skin Observations (Acne, Sun Exposure, Irritation)
            </span>
            <button
              type="button"
              onClick={() => setShowAddConcern(!showAddConcern)}
              className="text-[#7857DE] font-bold hover:underline"
            >
              + Log Observation
            </button>
          </div>

          {showAddConcern && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!concernText.trim()) return;
                onAddSkinConcern({
                  concern: concernText.trim(),
                  severity: concernSeverity,
                  triggerObserved: concernTrigger.trim() || undefined,
                  notes: concernNotes.trim() || 'Logged for barrier monitoring',
                });
                setConcernText('');
                setConcernTrigger('');
                setConcernNotes('');
                setShowAddConcern(false);
              }}
              className="p-3 rounded-xl bg-[#FCE7F3]/70 border border-[#FBCFE8] grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
            >
              <input
                type="text"
                placeholder="Observation (e.g. Forehead sweat bumps)"
                value={concernText}
                onChange={(e) => setConcernText(e.target.value)}
                className="sm:col-span-2 p-2 rounded-lg bg-white border border-[#FBCFE8] text-[#211F28]"
                required
              />
              <input
                type="text"
                placeholder="Trigger (e.g. Dust on ground)"
                value={concernTrigger}
                onChange={(e) => setConcernTrigger(e.target.value)}
                className="p-2 rounded-lg bg-white border border-[#FBCFE8] text-[#211F28]"
              />
              <button type="submit" className="min-h-[38px] rounded-lg bg-[#19171E] text-white font-bold">
                Save Note
              </button>
            </form>
          )}

          {skinConcerns.map((c) => (
            <div key={c.id} className="p-3 rounded-xl bg-[#FCE7F3]/55 border border-[#FBCFE8] flex items-center justify-between text-xs">
              <div>
                <span className="font-extrabold text-[#211F28]">{c.concern}</span>
                <span className="ml-2 text-[10px] font-mono font-bold uppercase text-rose-700">{c.severity}</span>
                <p className="text-[11px] text-[#6E6878] mt-0.5">{c.notes}</p>
              </div>
              <button type="button" onClick={() => onDeleteSkinConcern(c.id)} className="text-[#6E6878] hover:text-rose-600">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          <div className="p-3 rounded-xl bg-[#E6FFFA]/80 border border-[#A7F3D0] text-[11px] text-[#065F46] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
            <span>
              <strong>Grooming & Safety Note:</strong> Wash sweat and track dust off with a gentle cleanser within 20 minutes of morning PT, and apply SPF before outdoor sun exposure. Consult a dermatologist if severe acne or irritation persists.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
