import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, X, CheckCircle2 } from 'lucide-react';
import { sounds } from '../data/initialData';
import { useOfficer } from '../context/OfficerContext';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { profile } = useOfficer();
  const [showGuide, setShowGuide] = useState(false);

  const isCockpit = profile.theme === 'cockpit_red';
  const isDark = profile.theme === 'dark';

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>App Installed (Standalone PWA)</span>
      </div>
    );
  }

  const handleClick = async () => {
    sounds.playClick();
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? `h-8 w-8 md:w-auto md:px-2.5 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                isCockpit
                  ? 'text-[#F5CACA] hover:bg-[#2A1212]'
                  : isDark
                  ? 'text-slate-200 hover:bg-white/10'
                  : 'text-[#393644] hover:bg-[#F3EFFF]'
              }`
            : 'px-4 py-2 rounded-2xl bg-gradient-to-r from-[#7857DE] to-[#28C8E8] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 transition shadow-md active:scale-95 whitespace-nowrap shrink-0'
        }
        title="Install OFFICER OS for offline standalone use"
        aria-label="Install OFFICER OS App"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden md:inline' : ''}>
          {isIOS ? 'Install' : 'Install App'}
        </span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-[#19171E] border border-[#7857DE]/40 p-6 text-white shadow-2xl space-y-4 relative">
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300"
              aria-label="Close install guide"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 text-[#28C8E8] text-xs font-mono uppercase tracking-wider font-bold">
              <Smartphone className="w-4 h-4" />
              <span>Install Standalone PWA</span>
            </div>
            <h3 className="font-serif font-bold text-lg text-white">
              Install OFFICER OS for Offline Access
            </h3>
            {isIOS ? (
              <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>Tap the <strong>Share</strong> button in your Safari toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Launch <strong>OfficerOS</strong> from your home screen for full-screen offline access.</li>
              </ol>
            ) : (
              <p className="text-xs text-slate-300 leading-relaxed">
                Open your browser menu (or click the install icon in the address bar) and select <strong>&ldquo;Install OFFICER OS&rdquo;</strong> or <strong>&ldquo;Add to Home Screen&rdquo;</strong>. All study modules, timers, and cached records work offline.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-2xl bg-[#7857DE] hover:bg-[#6646c9] text-white text-xs font-bold transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
