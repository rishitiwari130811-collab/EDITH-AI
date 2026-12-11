import React from 'react';
import { useOfficer } from '../context/OfficerContext';
import {
  LayoutDashboard,
  GraduationCap,
  FileCheck2,
  Clock,
  Activity,
  BookmarkCheck,
  ShieldAlert,
  Film,
  Settings,
  Sparkles,
} from 'lucide-react';
import { ViewTab } from '../types';

interface NavItem {
  id: ViewTab;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, mistakes, profile } = useOfficer();

  const isLight = profile.theme === 'light';

  const navItems: NavItem[] = [
    {
      id: 'mission_control',
      label: 'AI Command Hub',
      icon: <LayoutDashboard className="w-4 h-4" />,
      badge: 'Home',
    },
    {
      id: 'ai_academy',
      label: 'E.D.I.T.H. Partner',
      icon: <Sparkles className="w-4 h-4 text-cyan-400" />,
      badge: 'AI',
      badgeColor: isLight
        ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
        : 'text-cyan-300 bg-cyan-950/70 border-cyan-800/60',
    },
    {
      id: 'practice_lab',
      label: 'Practice & Mocks',
      icon: <FileCheck2 className="w-4 h-4" />,
      badge: 'UPSC',
      badgeColor: isLight
        ? 'text-blue-700 bg-blue-50 border-blue-200'
        : 'text-blue-300 bg-blue-950/70 border-blue-800/60',
    },
    {
      id: 'study_planner',
      label: 'Planner & Focus',
      icon: <Clock className="w-4 h-4" />,
      badge: 'Focus',
    },
    {
      id: 'fitness_tracker',
      label: 'Defence Fitness',
      icon: <Activity className="w-4 h-4" />,
      badge: 'PT',
      badgeColor: isLight
        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
        : 'text-emerald-300 bg-emerald-950/70 border-emerald-800/60',
    },
    {
      id: 'revision_vault',
      label: 'Mistake Vault',
      icon: <BookmarkCheck className="w-4 h-4" />,
      badge: mistakes.length > 0 ? `${mistakes.length}` : undefined,
      badgeColor: isLight
        ? 'text-amber-700 bg-amber-50 border-amber-200'
        : 'text-amber-300 bg-amber-950/70 border-amber-800/60',
    },
    {
      id: 'official_hq',
      label: 'Official Notices & GAT',
      icon: <ShieldAlert className="w-4 h-4" />,
      badge: '2027',
    },
    {
      id: 'creative_studio',
      label: 'Creative Reel Lab',
      icon: <Film className="w-4 h-4" />,
      badge: 'Cine',
      badgeColor: isLight
        ? 'text-purple-700 bg-purple-50 border-purple-200'
        : 'text-purple-300 bg-purple-950/70 border-purple-800/60',
    },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col w-64 border-r p-3.5 space-y-1.5 select-none transition-colors duration-300 ${
        isLight
          ? 'bg-white/90 border-slate-200 text-slate-800 shadow-[2px_0_15px_rgba(0,0,0,0.02)]'
          : 'bg-[#090D18]/90 border-slate-800/70 text-slate-100 backdrop-blur-xl'
      }`}
    >
      <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
        <span>Navigation</span>
        <Sparkles className="w-3 h-3 text-cyan-400" />
      </div>

      <nav className="space-y-1.5 flex-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? isLight
                    ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 shadow-sm'
                    : 'bg-gradient-to-r from-blue-600/30 to-cyan-600/20 text-white font-semibold border border-cyan-500/30 shadow-[0_0_15px_rgba(56,189,248,0.15)]'
                  : isLight
                  ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span
                  className={`p-1.5 rounded-lg transition-colors ${
                    isActive
                      ? isLight
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-cyan-500 text-black shadow-sm'
                      : isLight
                      ? 'bg-slate-100 text-slate-500 group-hover:text-indigo-600'
                      : 'bg-slate-800/60 text-slate-400 group-hover:text-cyan-300'
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-xs">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                    item.badgeColor ||
                    (isActive
                      ? isLight
                        ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
                        : 'bg-cyan-400/20 text-cyan-200 border-cyan-400/40'
                      : isLight
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : 'bg-slate-800/60 text-slate-400 border-slate-700/60')
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Command Info Box */}
      <div className={`pt-3 border-t space-y-2.5 ${isLight ? 'border-slate-200' : 'border-slate-800/70'}`}>
        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${
            activeTab === 'settings'
              ? isLight
                ? 'bg-slate-100 text-slate-900 border border-slate-300'
                : 'bg-slate-800 text-white border border-slate-700'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>System Settings</span>
        </button>

        <div
          className={`p-3.5 rounded-2xl border text-xs ${
            isLight
              ? 'bg-gradient-to-br from-indigo-50 to-purple-50/70 border-indigo-100 text-slate-700'
              : 'bg-gradient-to-br from-blue-950/40 to-slate-900/60 border-blue-500/20 text-slate-300'
          }`}
        >
          <div className="font-semibold mb-1 flex items-center space-x-1.5 text-cyan-500 dark:text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Commerce Pedagogy</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Zero-assumed fundamentals. Mathematics taught through balance and financial intuition.
          </p>
        </div>
      </div>
    </aside>
  );
};
