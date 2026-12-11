import React from 'react';
import { useOfficer } from '../context/OfficerContext';
import { sounds } from '../data/initialData';
import { Settings as SettingsIcon, Sun, Moon } from 'lucide-react';

export const HeaderHUD: React.FC = () => {
  const { profile, updateProfile, setActiveTab } = useOfficer();

  const isLight = profile.theme === 'light';

  const toggleTheme = () => {
    sounds.playClick();
    const nextTheme = isLight ? 'dark' : 'light';
    updateProfile({ theme: nextTheme });
  };

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-xl px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between transition-colors duration-300 border-b ${
        isLight
          ? 'bg-white/90 border-slate-200/80 text-slate-800 shadow-[0_2px_10px_rgba(0,0,0,0.02)]'
          : 'bg-[#070A12]/85 border-slate-800/60 text-slate-100'
      }`}
    >
      {/* Brand, Cadet Avatar & Subtle AI Connection Indicator */}
      <div className="flex items-center space-x-3">
        <div
          onClick={() => {
            sounds.playClick();
            setActiveTab('mission_control');
          }}
          className="cursor-pointer group flex items-center space-x-2.5"
        >
          {/* Avatar with subtle glowing golden/cyan ring */}
          <div className="relative">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-amber-400 via-cyan-400 to-blue-600 shadow-[0_0_10px_rgba(251,191,36,0.3)] transition-transform group-hover:scale-105 flex items-center justify-center">
              <div
                className={`w-full h-full rounded-full flex items-center justify-center font-bold text-xs ${
                  isLight
                    ? 'bg-gradient-to-tr from-indigo-50 to-white text-indigo-700'
                    : 'bg-[#090D18] text-cyan-300'
                }`}
              >
                RD
              </div>
            </div>
            {/* Subtle green indicator showing AI service is connected */}
            <span
              className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border-2 border-white dark:border-[#090D18]"
              title="AI Companion Online"
            />
          </div>

          <div>
            <div className="flex items-center space-x-1.5">
              <span
                className={`text-sm font-extrabold tracking-tight transition-colors ${
                  isLight ? 'text-slate-900 group-hover:text-indigo-600' : 'text-white group-hover:text-cyan-400'
                }`}
              >
                OFFICER OS
              </span>
              <span className="hidden sm:inline-block text-[10px] text-slate-400">• Rishi</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle AI Companion Status (Desktop) */}
      <div
        className={`hidden md:flex items-center space-x-2 px-3 py-1 rounded-full border text-xs ${
          isLight
            ? 'bg-slate-100/90 border-slate-200 text-slate-600'
            : 'bg-slate-900/60 border-cyan-500/20 text-slate-300'
        }`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
        </span>
        <span className="font-mono font-medium text-[11px] text-cyan-300">E.D.I.T.H. Active</span>
        <span className="opacity-40">•</span>
        <span className={isLight ? 'text-indigo-600 font-mono text-[11px]' : 'text-cyan-400 font-mono text-[11px]'}>
          NDA I 2027
        </span>
      </div>

      {/* Right Minimal Controls: Theme Switcher + Profile/Settings */}
      <div className="flex items-center space-x-2">
        {/* ONE-CLICK THEME SWITCHER */}
        <button
          onClick={toggleTheme}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all active:scale-95 ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
              : 'bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border-slate-700/80 shadow-[0_0_10px_rgba(56,189,248,0.15)]'
          }`}
          title={`Switch to ${isLight ? 'Midnight Luxe (Dark)' : 'Pastel Editorial (Light)'}`}
          aria-label="Toggle visual theme"
        >
          {isLight ? (
            <>
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
              <span className="text-[11px]">Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px]">Light</span>
            </>
          )}
        </button>

        {/* Minimal Profile / Settings */}
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('settings');
          }}
          className={`p-2 rounded-xl border transition ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
              : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border-slate-700/60'
          }`}
          title="Settings & Profile"
          aria-label="Officer Settings"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
