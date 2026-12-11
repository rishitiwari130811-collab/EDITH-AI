import React from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import {
  Clock,
  SlidersHorizontal,
  Brain,
  Cloud,
  CloudOff,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { PWAInstallButton } from '../PWAInstallButton';
import { ViewTab } from '../../types';

interface AppHeaderProps {
  onOpenSettings?: () => void;
  onOpenFocus?: () => void;
}

const TAB_HEADER_META: Record<
  ViewTab,
  { title: string; subtitle: string }
> = {
  mission_control: {
    title: 'Officer OS',
    subtitle: 'UPSC NDA & NA (I) 2027',
  },
  ai_academy: {
    title: 'AI Academy',
    subtitle: 'Officer OS · Concept Mastery',
  },
  practice_lab: {
    title: 'Practice Lab',
    subtitle: 'Officer OS · UPSC Drill Engine',
  },
  study_planner: {
    title: 'Study Planner',
    subtitle: 'Officer OS · Daily Timetable',
  },
  fitness_tracker: {
    title: 'Physical Readiness',
    subtitle: 'Officer OS · Endurance & PT',
  },
  revision_vault: {
    title: 'Mistake Vault',
    subtitle: 'Officer OS · Error Recovery',
  },
  official_hq: {
    title: 'Official HQ',
    subtitle: 'Officer OS · UPSC Directives',
  },
  creative_studio: {
    title: 'Tactical Studio',
    subtitle: 'Officer OS · Visual Synthesis',
  },
  operation_apex: {
    title: 'Operation Apex',
    subtitle: 'Officer OS · 180-Day Command',
  },
  operation_iron_mind: {
    title: 'Operation Iron Mind',
    subtitle: 'Officer OS · SSB Psychology',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Officer OS · Cloud & Profile',
  },
};

export const AppHeader: React.FC<AppHeaderProps> = ({ onOpenSettings, onOpenFocus }) => {
  const {
    profile,
    activeTab,
    setActiveTab,
    timerRunning,
    timerSecondsLeft,
    setIsMemoryModalOpen,
    isOnline,
    authUser,
    syncStatus,
    pendingOfflineCount,
  } = useOfficer();

  const isCockpit = profile.theme === 'cockpit_red';
  const isDark = profile.theme === 'dark';

  const isWideOperation =
    activeTab === 'operation_apex' ||
    activeTab === 'fitness_tracker' ||
    activeTab === 'operation_iron_mind';

  const currentMeta = TAB_HEADER_META[activeTab] || TAB_HEADER_META.mission_control;

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <header
      className={`sticky top-0 z-30 px-3 sm:px-6 h-14 flex items-center backdrop-blur-xl border-b transition-colors ${
        isCockpit
          ? 'bg-[#0C0606]/90 border-[#3A1616]'
          : isDark
          ? 'bg-[#12131A]/88 border-white/10'
          : 'bg-[#F4F1FC]/88 border-[#E2DAF7]/80'
      }`}
    >
      <div className="w-full mx-auto max-w-md md:max-w-3xl lg:max-w-6xl xl:max-w-7xl flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Avatar + Dynamic Single-Line Tab Title */}
        <button
          type="button"
          onClick={() => {
            sounds.playClick();
            setActiveTab('mission_control');
          }}
          className="flex items-center gap-2.5 min-w-0 flex-1 lg:flex-initial text-left group select-none focus:outline-none"
          title="Return to Mission Control"
        >
          <div className="relative shrink-0">
            <div
              className={`w-9 h-9 rounded-full p-[2px] shadow-xs transition-transform duration-150 group-hover:scale-105 group-active:scale-95 ${
                isCockpit
                  ? 'bg-gradient-to-tr from-[#EF4444] via-[#991B1B] to-[#F87171]'
                  : 'bg-gradient-to-tr from-[#F5B5DF] via-[#B9A4F5] to-[#28C8E8]'
              }`}
            >
              <div
                className={`w-full h-full rounded-full flex items-center justify-center font-bold text-[11px] tracking-tight ${
                  isCockpit
                    ? 'bg-[#180A0A] text-[#F5CACA]'
                    : isDark
                    ? 'bg-[#19171E] text-white'
                    : 'bg-[#FFFEFF] text-[#211F28]'
                }`}
              >
                {profile.name?.slice(0, 2).toUpperCase() || 'RI'}
              </div>
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 ${
                isCockpit
                  ? 'border-[#0C0606]'
                  : isDark
                  ? 'border-[#19171E]'
                  : 'border-white'
              } ${isOnline ? 'bg-[#28C8E8]' : 'bg-amber-400'}`}
              title={isOnline ? 'E.D.I.T.H. Online & Synced' : 'Offline Cache Active'}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`font-serif font-bold text-[15px] sm:text-base leading-tight tracking-tight truncate whitespace-nowrap ${
                  isCockpit
                    ? 'text-[#F5CACA]'
                    : isDark
                    ? 'text-white'
                    : 'text-[#211F28]'
                }`}
              >
                {currentMeta.title}
              </span>
              {activeTab === 'mission_control' && profile.name && (
                <span
                  className={`hidden sm:inline text-[11px] font-medium whitespace-nowrap shrink-0 ${
                    isCockpit
                      ? 'text-[#CFA0A0]'
                      : isDark
                      ? 'text-slate-400'
                      : 'text-[#6E6A7C]'
                  }`}
                >
                  · {profile.name}
                </span>
              )}
            </div>
            <p
              className={`text-[11px] leading-tight font-medium truncate whitespace-nowrap ${
                isCockpit
                  ? 'text-[#B88686]'
                  : isDark
                  ? 'text-slate-400'
                  : 'text-[#6E6A7C]'
              }`}
            >
              {currentMeta.subtitle}
            </p>
          </div>
        </button>

        {/* Zone 2: Desktop Primary Navigation Links (Clean Typography per Top Bar Contract) */}
        <nav
          aria-label="Primary Desktop Navigation"
          className="hidden lg:flex items-center gap-6 text-xs font-medium"
        >
          {(
            [
              { id: 'mission_control', label: 'Command' },
              { id: 'ai_academy', label: 'Academy' },
              { id: 'practice_lab', label: 'Practice Lab' },
              { id: 'revision_vault', label: 'Mistake Vault' },
              { id: 'study_planner', label: 'Planner' },
              { id: 'fitness_tracker', label: 'Op. Run' },
              { id: 'operation_apex', label: 'Op. Apex' },
            ] as Array<{ id: ViewTab; label: string }>
          ).map((navItem) => {
            const isNavActive = activeTab === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setActiveTab(navItem.id);
                }}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isNavActive
                    ? isCockpit
                      ? 'border-[#EF4444] text-white font-semibold'
                      : isDark
                      ? 'border-[#28C8E8] text-white font-semibold'
                      : 'border-[#7857DE] text-[#211F28] font-semibold'
                    : isCockpit
                    ? 'border-transparent text-[#B88686] hover:text-white'
                    : isDark
                    ? 'border-transparent text-slate-400 hover:text-white'
                    : 'border-transparent text-[#6E6A7C] hover:text-[#211F28]'
                }`}
              >
                {navItem.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Unified Compact Icon-First Action Capsule */}
        <div
          className={`flex items-center gap-1 p-1 rounded-full border shadow-xs shrink-0 ${
            isCockpit
              ? 'bg-[#160A0A]/90 border-[#3A1616]'
              : isDark
              ? 'bg-[#23202B]/90 border-white/10'
              : 'bg-white/90 border-[#E0D8F7]'
          }`}
        >
          {/* 1. Real-Time Cloud & Offline Sync Status */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              if (onOpenSettings) onOpenSettings();
              else setActiveTab('settings');
            }}
            className={`h-8 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
              !isOnline
                ? 'px-2.5 bg-[#FEF3C7] text-[#92400E]'
                : syncStatus === 'synced' && authUser
                ? 'w-8 sm:w-auto sm:px-2.5 bg-[#D1FAE5] text-[#065F46]'
                : syncStatus === 'syncing'
                ? 'w-8 sm:w-auto sm:px-2.5 bg-[#E0F2FE] text-[#075985]'
                : isCockpit
                ? 'w-8 sm:w-auto sm:px-2.5 text-[#F5CACA] hover:bg-[#2A1212]'
                : isDark
                ? 'w-8 sm:w-auto sm:px-2.5 text-slate-200 hover:bg-white/10'
                : 'w-8 sm:w-auto sm:px-2.5 text-[#393644] hover:bg-[#F3EFFF]'
            }`}
            title={
              !isOnline
                ? `Offline Mode (${pendingOfflineCount} pending)`
                : authUser && syncStatus === 'synced'
                ? 'Cloud Synced'
                : 'Cloud Sync & Backup'
            }
            aria-label="Cloud Sync and Offline Status"
          >
            {!isOnline ? (
              <>
                <CloudOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="text-[10px] font-bold">
                  {pendingOfflineCount > 0 ? pendingOfflineCount : 'Off'}
                </span>
              </>
            ) : syncStatus === 'syncing' ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-sky-600 animate-spin shrink-0" />
                <span className="hidden sm:inline">Syncing</span>
              </>
            ) : authUser ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">Synced</span>
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5 text-[#7857DE] shrink-0" />
                <span className="hidden sm:inline">Sync</span>
              </>
            )}
          </button>

          {/* 2. PWA Standalone Install Trigger */}
          <PWAInstallButton compact />

          {/* 3. Focus Session Timer Trigger */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              if (onOpenFocus) onOpenFocus();
              else setActiveTab('study_planner');
            }}
            className={`h-8 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
              timerRunning
                ? 'px-2.5 bg-[#19171E] text-white shadow-xs'
                : isCockpit
                ? 'w-8 sm:w-auto sm:px-2.5 text-[#F5CACA] hover:bg-[#2A1212]'
                : isDark
                ? 'w-8 sm:w-auto sm:px-2.5 text-slate-200 hover:bg-white/10'
                : 'w-8 sm:w-auto sm:px-2.5 text-[#393644] hover:bg-[#F3EFFF]'
            }`}
            title="Focus Session Timer"
            aria-label="Focus session timer"
          >
            <Clock
              className={`w-3.5 h-3.5 shrink-0 ${
                timerRunning
                  ? 'text-[#28C8E8] animate-spin'
                  : isCockpit
                  ? 'text-[#F87171]'
                  : isDark
                  ? 'text-slate-300'
                  : 'text-[#6E6A7C]'
              }`}
            />
            <span
              className={`font-mono text-[11px] font-semibold tabular-nums ${
                timerRunning ? 'inline' : 'hidden sm:inline'
              }`}
            >
              {timerRunning ? formatTimer(timerSecondsLeft) : 'Focus'}
            </span>
          </button>

          {/* 4. Personal Memory Vault */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setIsMemoryModalOpen(true);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              isCockpit
                ? 'text-[#F87171] hover:bg-[#2A1212]'
                : isDark
                ? 'text-[#B9A4F5] hover:bg-white/10'
                : 'text-[#7857DE] hover:bg-[#F3EFFF]'
            }`}
            title="Personal Memory Vault"
            aria-label="Personal Memory Vault"
          >
            <Brain className="w-4 h-4 shrink-0" />
          </button>

          {/* 5. Settings & Configuration */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              if (onOpenSettings) onOpenSettings();
              else setActiveTab('settings');
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              activeTab === 'settings'
                ? isCockpit
                  ? 'bg-[#EF4444] text-white'
                  : 'bg-[#211F28] text-white'
                : isCockpit
                ? 'text-[#F5CACA] hover:bg-[#2A1212]'
                : isDark
                ? 'text-slate-300 hover:bg-white/10'
                : 'text-[#524E5E] hover:bg-[#F3EFFF]'
            }`}
            title="Settings & Data"
            aria-label="Settings and configuration"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </header>
  );
};
