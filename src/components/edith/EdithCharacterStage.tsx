import React, { useState, useEffect } from 'react';
import { Mic, Volume2, Sparkles, BookOpen, HeartHandshake, Box, Image as ImageIcon } from 'lucide-react';
import { EdithCore } from '../EdithCore';
import { Edith3DCharacterCanvas, EdithViseme } from './Edith3DCharacterCanvas';
import {
  APPROVED_EDITH_ASSETS,
  EdithExpressionDescriptor,
  CompanionState,
  mapCompanionStateToOrbState,
} from '../../utils/edithCompanionEngine';

interface EdithCharacterStageProps {
  expressionDescriptor: EdithExpressionDescriptor;
  companionState: CompanionState;
  size?: 'avatar' | 'companion' | 'teaching' | 'fullscreen';
  reducedMotion?: boolean;
  onTapCharacterOrOrb?: () => void;
  showSecondaryOrb?: boolean;
  speechAmplitude?: number;
  activeViseme?: EdithViseme;
}

export const EdithCharacterStage: React.FC<EdithCharacterStageProps> = ({
  expressionDescriptor,
  companionState,
  size = 'companion',
  reducedMotion = false,
  onTapCharacterOrOrb,
  showSecondaryOrb = true,
  speechAmplitude = 0,
  activeViseme = 'rest',
}) => {
  const [renderMode, setRenderMode] = useState<'3d_rig' | 'studio_hd'>('3d_rig');
  const [showReferenceSheetModal, setShowReferenceSheetModal] = useState(false);

  // Cycle realistic viseme shapes while speaking if explicit phoneme stream is not provided
  const [cycledViseme, setCycledViseme] = useState<EdithViseme>('rest');
  useEffect(() => {
    if (companionState !== 'SPEAKING') {
      setCycledViseme('rest');
      return;
    }
    const visemeSequence: EdithViseme[] = ['A', 'E', 'O', 'I', 'U', 'A', 'E', 'rest'];
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % visemeSequence.length;
      setCycledViseme(visemeSequence[idx]);
    }, 115);
    return () => clearInterval(timer);
  }, [companionState]);

  const effectiveViseme = activeViseme !== 'rest' ? activeViseme : cycledViseme;
  const effectiveAmplitude =
    speechAmplitude > 0
      ? speechAmplitude
      : companionState === 'SPEAKING'
      ? 0.72
      : 0;

  const orbState = mapCompanionStateToOrbState(companionState);

  if (size === 'avatar') {
    return (
      <div className="relative inline-flex items-center justify-center shrink-0">
        <div
          className={`relative w-12 h-12 rounded-2xl overflow-hidden border transition-all duration-300 bg-[#231E38] ${
            companionState === 'LISTENING' || companionState === 'SPEAKING'
              ? 'border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.35)]'
              : 'border-violet-300/70 shadow-sm'
          }`}
        >
          <img
            src={APPROVED_EDITH_ASSETS.characterStudioRender}
            alt="EDITH AI Companion"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[50%_7%] scale-[2.1] origin-top"
          />
        </div>
        {showSecondaryOrb && (
          <div
            className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#131629] border border-cyan-400/50 flex items-center justify-center shadow-md pointer-events-none"
            title="Original EDITH Core Orb"
          >
            <div className="scale-[0.38]">
              <EdithCore size="sm" state={orbState} interactive={false} />
            </div>
          </div>
        )}
      </div>
    );
  }

  const stageHeightClass =
    size === 'fullscreen'
      ? 'h-64 sm:h-72 shrink-0'
      : size === 'teaching'
      ? 'h-36 sm:h-40 shrink-0'
      : 'h-48 sm:h-52 shrink-0';

  return (
    <div
      data-testid="edith-character-stage"
      data-expression={expressionDescriptor.expression}
      data-gesture={expressionDescriptor.gesture}
      data-render-mode={renderMode}
      className={`relative w-full ${stageHeightClass} rounded-2xl overflow-hidden select-none bg-gradient-to-b from-[#2A2442] via-[#3A3158] to-[#1A162B] border border-violet-300/60 dark:border-violet-500/30 shadow-[0_10px_28px_rgba(109,40,217,0.14)]`}
    >
      {/* Subtle Studio Reference Portrait Aura Behind 3D Rig */}
      <img
        src={APPROVED_EDITH_ASSETS.characterStudioRender}
        alt="EDITH Approved Character Identity"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-[50%_6%] scale-[1.45] origin-top transition-opacity duration-300 pointer-events-none ${
          renderMode === 'studio_hd' ? 'opacity-100' : 'opacity-25'
        }`}
      />

      {/* Interactive 3D WebGL Character Runtime Stage */}
      <button
        type="button"
        data-testid="edith-character-tap-target"
        onClick={onTapCharacterOrOrb}
        aria-label="Tap EDITH 3D character to start or toggle voice interaction"
        className="relative w-full h-full block focus:outline-none cursor-pointer overflow-hidden"
      >
        {renderMode === '3d_rig' && (
          <Edith3DCharacterCanvas
            expression={expressionDescriptor.expression}
            gesture={expressionDescriptor.gesture}
            companionState={companionState}
            speechAmplitude={effectiveAmplitude}
            activeViseme={effectiveViseme}
            reducedMotion={reducedMotion}
            cameraFraming={size === 'teaching' ? 'teaching' : 'bust'}
          />
        )}

        {/* Solid gradient scrim at bottom (no backdrop-blur over WebGL canvas) */}
        <div
          className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(16, 18, 35, 0.88) 0%, rgba(16, 18, 35, 0.35) 55%, transparent 100%)',
          }}
        />

        {/* Real-time Voice & Viseme Sync Badge */}
        {(companionState === 'SPEAKING' || companionState === 'LISTENING') && (
          <div
            data-testid="edith-voice-wave-indicator"
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131629] border border-cyan-400/60 text-cyan-300 text-[11px] font-medium shadow-md"
          >
            {companionState === 'LISTENING' ? (
              <>
                <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>Listening to you...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
                <span>Speaking · Lip-Sync ({effectiveViseme})</span>
              </>
            )}
          </div>
        )}
      </button>

      {/* Secondary Original EDITH Cyan Orb (Connected to real system state) */}
      {showSecondaryOrb && (
        <button
          type="button"
          data-testid="edith-secondary-orb-trigger"
          onClick={onTapCharacterOrOrb}
          title="Tap original EDITH Orb for voice interaction"
          aria-label="Tap original EDITH Orb for voice interaction"
          className="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-[#0F1426] border border-cyan-400/60 shadow-[0_6px_20px_rgba(6,182,212,0.32)] flex items-center justify-center hover:scale-105 transition-transform"
        >
          <div className="scale-[0.66] pointer-events-none">
            <EdithCore size="sm" state={orbState} interactive={false} />
          </div>
        </button>
      )}

      {/* Current Expression & Gesture Status Label (Bottom-Left) */}
      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#131629] border border-white/15 text-white shadow-sm pointer-events-none">
        {expressionDescriptor.expression === 'explaining' ? (
          <BookOpen className="w-3.5 h-3.5 text-violet-300" />
        ) : expressionDescriptor.expression === 'concern' ? (
          <HeartHandshake className="w-3.5 h-3.5 text-amber-300" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-violet-300" />
        )}
        <span
          data-testid="edith-expression-label"
          className="text-[11px] font-medium tracking-tight text-violet-100"
        >
          {expressionDescriptor.label}
        </span>
      </div>

      {/* Top Controls: 3D Rig / Studio HD Switch + Character Sheet */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          data-testid="edith-toggle-render-mode-btn"
          onClick={(e) => {
            e.stopPropagation();
            setRenderMode((prev) => (prev === '3d_rig' ? 'studio_hd' : '3d_rig'));
          }}
          className="pointer-events-auto flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131629] hover:bg-[#1E2340] border border-cyan-400/40 text-cyan-200 text-[10px] font-semibold shadow-sm transition-colors"
          title="Switch between Live Three.js 3D Rig and Studio Render"
        >
          {renderMode === '3d_rig' ? (
            <>
              <Box className="w-3 h-3 text-cyan-400" />
              <span>3D Rig Live</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-3 h-3 text-violet-300" />
              <span>Studio Reference</span>
            </>
          )}
        </button>

        <button
          type="button"
          data-testid="edith-character-sheet-btn"
          onClick={(e) => {
            e.stopPropagation();
            setShowReferenceSheetModal(true);
          }}
          className="pointer-events-auto px-2.5 py-1 rounded-lg bg-[#131629] hover:bg-[#1E2340] border border-white/20 text-white text-[10px] font-semibold shadow-sm transition-colors"
          title="View EDITH Character Sheet & Expressions"
        >
          Character Sheet
        </button>
      </div>

      {/* Full Character Turnaround & Expressions Reference Modal */}
      {showReferenceSheetModal && (
        <div
          data-testid="edith-character-sheet-modal"
          onClick={() => setShowReferenceSheetModal(false)}
          className="fixed inset-0 z-[80] bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full max-h-[88vh] rounded-3xl bg-[#131629] border border-violet-400/30 p-3 shadow-2xl overflow-y-auto text-white"
          >
            <div className="flex items-center justify-between px-2 py-1.5 mb-2">
              <div>
                <h4 className="text-sm font-bold text-white">
                  EDITH — Character Reference & Expressions
                </h4>
                <p className="text-[11px] text-violet-200/80">
                  Your study partner, coach and mission companion
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReferenceSheetModal(false)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium"
              >
                Close
              </button>
            </div>
            <img
              src={APPROVED_EDITH_ASSETS.characterReferenceSheet}
              alt="EDITH Character Turnaround, Face Expressions, and Idle Animations Reference"
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
};
