import React, { useState } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import {
  Settings,
  Download,
  RotateCcw,
  Shield,
  Save,
  CheckCircle2,
  Brain,
  FileJson,
  BookOpen,
  Volume2,
  VolumeX,
  Cloud,
  CloudOff,
  RefreshCw,
  LogIn,
  LogOut,
  Wifi,
  WifiOff,
  HardDrive,
  Upload,
} from 'lucide-react';
import { PWAInstallButton } from '../PWAInstallButton';

export const SettingsView: React.FC = () => {
  const {
    profile,
    updateProfile,
    tasks,
    fitnessLogs,
    mistakes,
    syllabus,
    projects,
    memories,
    learningMaterials,
    setIsMemoryModalOpen,
    setIsNdaImportModalOpen,
    setIsLibraryModalOpen,
    isOnline,
    authUser,
    syncStatus,
    lastSyncedAt,
    pendingOfflineCount,
    cloudRecordCount,
    loginWithGoogle,
    logoutFromCloud,
    forceCloudSync,
  } = useOfficer();

  const [callsign, setCallsign] = useState(profile.callsign);
  const [examDate, setExamDate] = useState(profile.examDate);
  const [location, setLocation] = useState(profile.location);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSave = () => {
    sounds.playCompleteChime();
    updateProfile({
      callsign,
      examDate,
      location,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleExportBackup = () => {
    sounds.playClick();
    const backupData = {
      profile,
      tasks,
      fitnessLogs,
      mistakes,
      syllabus,
      projects,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `officer-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setAuthError(err?.message || 'Sign-in popup was closed or blocked.');
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    sounds.playClick();
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (parsed.profile) localStorage.setItem('officer_profile', JSON.stringify(parsed.profile));
        if (Array.isArray(parsed.tasks)) localStorage.setItem('officer_tasks', JSON.stringify(parsed.tasks));
        if (Array.isArray(parsed.fitnessLogs)) localStorage.setItem('officer_fitness', JSON.stringify(parsed.fitnessLogs));
        if (Array.isArray(parsed.mistakes)) localStorage.setItem('officer_mistakes', JSON.stringify(parsed.mistakes));
        if (Array.isArray(parsed.syllabus)) localStorage.setItem('officer_syllabus', JSON.stringify(parsed.syllabus));
        if (Array.isArray(parsed.projects)) localStorage.setItem('officer_projects', JSON.stringify(parsed.projects));
        sounds.playCompleteChime();
        window.location.reload();
      } catch {
        setAuthError('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-2xl mx-auto pb-28 animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-2 border-b border-slate-800/80">
        <div className="flex items-center space-x-2 text-xs font-semibold text-cyan-400">
          <Settings className="w-4 h-4" />
          <span>COMMAND CENTER CONFIGURATION</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
          Cloud Sync, Offline Storage & Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Real-time Firebase Firestore synchronization with multi-tab IndexedDB offline persistence and PWA support.
        </p>
      </div>

      {/* Real-Time Cloud Sync & Offline Data Engine Card */}
      <div className="bg-slate-900/95 border border-cyan-500/30 rounded-3xl p-5 sm:p-7 space-y-5 text-xs shadow-xl backdrop-blur-xl text-white">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
              {isOnline ? <Cloud className="w-5 h-5" /> : <CloudOff className="w-5 h-5 text-amber-400" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Real-Time Cloud Sync & Offline Engine
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase whitespace-nowrap ${
                    !isOnline
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : syncStatus === 'synced' && authUser
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : syncStatus === 'syncing'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'bg-purple-500/20 text-purple-200 border border-purple-500/40'
                  }`}
                >
                  {!isOnline
                    ? 'Offline Cache Active'
                    : syncStatus === 'syncing'
                    ? 'Syncing...'
                    : authUser
                    ? 'Cloud Synced'
                    : 'Local + IndexedDB Ready'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                All tasks, study progress, E.D.I.T.H. memories, Apex, and Iron Mind logs persist offline and sync automatically.
              </p>
            </div>
          </div>

          <div className="shrink-0 self-start">
            <PWAInstallButton />
          </div>
        </div>

        {authError && (
          <div className="p-3 rounded-2xl bg-rose-950/60 border border-rose-700/60 text-rose-200 text-xs">
            {authError}
          </div>
        )}

        {/* Telemetry Status Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Network Link</span>
            <span className="text-xs font-bold text-white mt-1 flex items-center gap-1.5">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Online
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" /> Offline
                </>
              )}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Offline Storage</span>
            <span className="text-xs font-bold text-cyan-300 mt-1 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" /> IndexedDB + SW
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Cloud Records</span>
            <span className="text-xs font-mono font-bold text-emerald-300 mt-1 block">
              {authUser ? `${cloudRecordCount} synced` : `${pendingOfflineCount} local queued`}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Last Synced</span>
            <span className="text-xs font-mono font-bold text-slate-200 mt-1 block truncate">
              {lastSyncedAt
                ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Local Instant'}
            </span>
          </div>
        </div>

        {/* Account & Manual Sync Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          {authUser ? (
            <div className="flex items-center justify-between sm:justify-start gap-3 flex-1">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {authUser.displayName || profile.name}
                </div>
                <div className="text-[11px] font-mono text-cyan-300 truncate">
                  {authUser.email || 'Authenticated Cadet'}
                </div>
              </div>
              <button
                type="button"
                onClick={logoutFromCloud}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 transition shadow-md active:scale-95"
            >
              <LogIn className="w-4 h-4 text-[#7857DE]" />
              <span>Sign in with Google for Cross-Device Cloud Sync</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              forceCloudSync();
            }}
            disabled={syncStatus === 'syncing'}
            className="px-4 py-2.5 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span>{authUser ? 'Sync with Cloud Now' : 'Verify Local Cache'}</span>
          </button>
        </div>
      </div>

      {/* Main Configuration Card */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-7 space-y-4 text-xs shadow-xl backdrop-blur-xl">
        {saveSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center space-x-2 text-xs font-semibold animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile and schedule updated successfully.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Officer Callsign / Name
            </label>
            <input
              type="text"
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Home Operating Base
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Target Exam Date */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
            Target Examination Date
          </label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <span className="text-[11px] text-emerald-400 mt-1 block">
            ✓ 11-Apr-2027 (Official UPSC Calendar verified date for NDA & NA I 2027)
          </span>
        </div>

        {/* Language Selection */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
            Tutor Instruction Language
          </label>
          <select
            value={profile.language}
            onChange={(e) => updateProfile({ language: e.target.value as any })}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="Hinglish">Simple Hinglish (Recommended for Commerce foundation)</option>
            <option value="English">Formal English</option>
          </select>
        </div>

        {/* Visual Theme Selection */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
            Interface Theme Palette (Image 1 & Image 2 Inspirations)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'dark', label: '🌙 Midnight Luxe', desc: 'Obsidian glass & glowing accents' },
              { id: 'light', label: '☀️ Pastel Editorial', desc: 'Warm cream, serif & audio cards' },
              { id: 'cockpit_red', label: '🚨 Cockpit Red', desc: 'Tactical night vision protocol' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateProfile({ theme: t.id as any })}
                className={`py-3 px-3 rounded-2xl text-xs font-semibold border transition text-left ${
                  profile.theme === t.id
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 border-cyan-400 text-white shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="font-bold text-xs">{t.label}</div>
                <div className="text-[10px] opacity-75 mt-0.5">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Tactile Sound Feedback Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
          <div className="flex items-center space-x-2.5">
            {profile.soundEnabled !== false ? (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <div>
              <div className="text-xs font-semibold text-white">Tactile Audio Feedback</div>
              <div className="text-[10px] text-slate-400">Crisp, non-intrusive clicks and chimes for UI interaction</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const nextState = profile.soundEnabled === false;
              updateProfile({ soundEnabled: nextState });
              sounds.setEnabled(nextState);
              if (nextState) sounds.playClick();
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
              profile.soundEnabled !== false
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {profile.soundEnabled !== false ? 'Enabled' : 'Muted'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold rounded-2xl transition flex items-center justify-center space-x-2 shadow-lg active:scale-95"
        >
          <Save className="w-4 h-4" />
          <span>Save Configuration</span>
        </button>
      </div>

      {/* EDITH Intelligence & Knowledge Management */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-7 space-y-4 text-xs shadow-xl backdrop-blur-xl">
        <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
          <Brain className="w-4 h-4 text-cyan-400" />
          <span>EDITH Intelligence & Memory Vault</span>
        </div>
        <p className="text-slate-400 leading-relaxed">
          Manage stored preferences, communication rules, target goals, and verified facts dynamically injected into E.D.I.T.H.&apos;s reasoning core.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsMemoryModalOpen(true);
            }}
            className="p-3.5 rounded-2xl bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/40 text-left transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-cyan-200">Personal Memory</span>
              <Brain className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-[11px] text-slate-400">
              {memories.filter((m) => m.enabled).length} active memory rules
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsNdaImportModalOpen(true);
            }}
            className="p-3.5 rounded-2xl bg-amber-950/40 hover:bg-amber-900/40 border border-amber-500/40 text-left transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-amber-200">NDA Migration</span>
              <FileJson className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-[11px] text-slate-400">
              Import, preview, and resolve conflicts
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsLibraryModalOpen(true);
            }}
            className="p-3.5 rounded-2xl bg-teal-950/40 hover:bg-teal-900/40 border border-teal-500/40 text-left transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-teal-200">Study Library</span>
              <BookOpen className="w-4 h-4 text-teal-400" />
            </div>
            <p className="text-[11px] text-slate-400">
              {learningMaterials.length} references & upload status
            </p>
          </button>
        </div>
      </div>

      {/* Data Sovereignty & Portability */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-3.5 text-xs shadow-sm backdrop-blur-xl">
        <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-2">
          <Shield className="w-4 h-4 text-amber-400" />
          <span>Data Sovereignty & Offline Resilience</span>
        </div>
        <p className="text-slate-400 leading-relaxed">
          OFFICER OS is strictly single-user. Your study minutes, workout paces, quiz errors, and creative reels are stored directly in your local browser storage.
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExportBackup}
            className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-semibold flex items-center space-x-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <label className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 text-xs font-semibold flex items-center space-x-2 transition cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Restore JSON Backup</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="px-4 py-2.5 rounded-2xl bg-rose-950/40 hover:bg-rose-950/70 text-rose-300 border border-rose-900/40 text-xs font-semibold flex items-center space-x-2 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Progress to Default</span>
          </button>
        </div>

        {showResetConfirm && (
          <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-200 space-y-3 animate-in fade-in duration-200">
            <div className="font-bold text-white text-sm">Confirm Reset</div>
            <p className="text-xs text-rose-300">
              Are you sure? This will wipe local study stats and reload default sample data.
            </p>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Yes, Reset All Data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
