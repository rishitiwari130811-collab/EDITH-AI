import React from 'react';
import { useOfficer } from '../context/OfficerContext';
import { WifiOff, CloudOff, RefreshCw } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const { isOnline, pendingOfflineCount, syncStatus } = useOfficer();

  if (isOnline && syncStatus !== 'error') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full bg-[#19171E]/95 border border-amber-400/50 px-4 py-1.5 text-xs font-medium text-amber-200 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md animate-fade-in"
    >
      {!isOnline ? (
        <>
          <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
          <span>
            Offline Mode — All changes saved to local cache
            {pendingOfflineCount > 0 ? ` (${pendingOfflineCount} queued for cloud sync)` : ''}
          </span>
        </>
      ) : (
        <>
          <CloudOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span>Cloud sync paused — Local offline storage active</span>
        </>
      )}
    </div>
  );
};
