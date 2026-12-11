import React, { useEffect, useRef } from 'react';
import {
  EdithLifecycleState,
  computeOrbFilamentVertex,
} from '../../utils/edithEngine';
import {
  EdithVoiceState,
  computeSpeakingHeartbeatEnvelope,
  getVoiceStateDescriptor,
  smoothAudioLevel,
} from '../../utils/edithVoiceEngine';

interface EdithParticleOrbCanvasProps {
  state: EdithLifecycleState;
  voiceState?: EdithVoiceState;
  compact?: boolean;
  audioEnergy?: number;
  liveAudioLevelRef?: React.MutableRefObject<number>;
  isMuted?: boolean;
  statusSubtext?: string;
  onClick?: () => void;
  showLabel?: boolean;
  className?: string;
}

export const EdithParticleOrbCanvas: React.FC<EdithParticleOrbCanvasProps> = ({
  state,
  voiceState = 'IDLE',
  compact = false,
  audioEnergy = 0,
  liveAudioLevelRef,
  isMuted = false,
  statusSubtext,
  onClick,
  showLabel = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<EdithLifecycleState>(state);
  const voiceStateRef = useRef<EdithVoiceState>(voiceState);
  const compactRef = useRef<boolean>(compact);
  const audioEnergyPropRef = useRef<number>(audioEnergy);
  const isMutedRef = useRef<boolean>(isMuted);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  useEffect(() => {
    compactRef.current = compact;
  }, [compact]);

  useEffect(() => {
    audioEnergyPropRef.current = audioEnergy;
  }, [audioEnergy]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animFrameId = 0;
    const startTime = performance.now();
    let currentScale = compactRef.current ? 0.68 : 1.0;
    let smoothedEnergy = 0;

    const resizeCanvas = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(160, Math.floor(rect.width));
      const h = Math.max(160, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
    };

    resizeCanvas();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => resizeCanvas())
        : null;
    observer?.observe(canvas);

    const renderFrame = (now: number) => {
      if (document.hidden) {
        animFrameId = requestAnimationFrame(renderFrame);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const elapsedSec = prefersReducedMotion ? 2.4 : (now - startTime) / 1000;
      const activeState = stateRef.current;
      const activeVoiceState = voiceStateRef.current;

      // Read real-time audio level from mutable ref (60fps AnalyserNode) or prop fallback
      const rawInputEnergy =
        liveAudioLevelRef && typeof liveAudioLevelRef.current === 'number'
          ? Math.max(liveAudioLevelRef.current, audioEnergyPropRef.current)
          : audioEnergyPropRef.current;

      // Smooth attack/release envelope so the orb never jitters on raw PCM spikes
      smoothedEnergy = smoothAudioLevel(
        smoothedEnergy,
        rawInputEnergy,
        0.38,
        0.14
      );

      const isCurrentlySpeaking =
        activeVoiceState === 'SPEAKING' || activeState === 'SPEAKING';
      const isCurrentlyListening =
        activeVoiceState === 'LISTENING' || activeState === 'LISTENING';
      const isThinkingOrTranscribing =
        activeVoiceState === 'THINKING' ||
        activeVoiceState === 'TRANSCRIBING' ||
        activeState === 'THINKING' ||
        activeState === 'SUBMITTING';

      // Dual-pulse heartbeat envelope strictly synchronized with real playback audio
      const { heartbeatPulse, effectiveEnergy } = prefersReducedMotion
        ? { heartbeatPulse: 0, effectiveEnergy: 0 }
        : computeSpeakingHeartbeatEnvelope({
            isSpeaking: isCurrentlySpeaking,
            isMuted: isMutedRef.current,
            rmsAmplitude: smoothedEnergy,
            timeSec: elapsedSec,
          });

      const activeEnergyForMesh = isCurrentlySpeaking
        ? effectiveEnergy
        : isCurrentlyListening
        ? smoothedEnergy
        : smoothedEnergy * 0.5;

      // Dynamic scale modulation:
      // - SPEAKING: expands on primary systolic & secondary diastolic heartbeat peaks
      // - LISTENING: expands proportionally to real microphone amplitude
      // - THINKING/TRANSCRIBING: slight inward focus contraction
      const baseCompactScale = compactRef.current ? 0.82 : 1.0;
      const audioScaleBoost = isCurrentlySpeaking
        ? heartbeatPulse * 0.13
        : isCurrentlyListening
        ? smoothedEnergy * 0.11
        : isThinkingOrTranscribing
        ? -0.04
        : 0;

      const targetScale = baseCompactScale * (1 + audioScaleBoost);
      currentScale += (targetScale - currentScale) * 0.14;

      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * 0.34 * currentScale;

      // 1. Acoustic Halo + Speaking Heartbeat / Listening Ripple Rings
      ctx.beginPath();
      const shadowSegments = 96;
      for (let i = 0; i <= shadowSegments; i++) {
        const angle = (i / shadowSegments) * Math.PI * 2;
        const freq =
          Math.sin(angle * 19 + elapsedSec * 1.6) *
          Math.cos(angle * 11 - elapsedSec * 1.1) *
          Math.sin(angle * 5 + elapsedSec * 0.5);
        const jag =
          freq > 0.25
            ? (freq - 0.25) * (0.26 + activeEnergyForMesh * 0.18)
            : freq * 0.05;
        const sr = baseRadius * (1.04 + jag);
        const sx = cx + Math.cos(angle) * sr;
        const sy = cy + Math.sin(angle) * sr;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();

      const shadowGrad = ctx.createRadialGradient(
        cx,
        cy,
        baseRadius * 0.08,
        cx,
        cy,
        baseRadius * (1.32 + heartbeatPulse * 0.22)
      );
      if (isCurrentlySpeaking && heartbeatPulse > 0.02) {
        shadowGrad.addColorStop(
          0,
          `rgba(56, 189, 248, ${(0.12 + heartbeatPulse * 0.18).toFixed(3)})`
        );
        shadowGrad.addColorStop(
          0.65,
          `rgba(255, 255, 255, ${(0.05 + heartbeatPulse * 0.07).toFixed(3)})`
        );
      } else if (isCurrentlyListening && smoothedEnergy > 0.02) {
        shadowGrad.addColorStop(
          0,
          `rgba(251, 191, 36, ${(0.1 + smoothedEnergy * 0.16).toFixed(3)})`
        );
        shadowGrad.addColorStop(
          0.65,
          `rgba(255, 255, 255, ${(0.05 + smoothedEnergy * 0.06).toFixed(3)})`
        );
      } else {
        shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
        shadowGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0.045)');
      }
      shadowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.fill();

      // 1B. Concentric Acoustic Ripple Ring when actively Listening or Speaking
      if (
        !prefersReducedMotion &&
        ((isCurrentlyListening && smoothedEnergy > 0.03) ||
          (isCurrentlySpeaking && heartbeatPulse > 0.03))
      ) {
        const rippleRadius =
          baseRadius *
          (1.12 +
            (isCurrentlySpeaking ? heartbeatPulse * 0.18 : smoothedEnergy * 0.2));
        const rippleAlpha = isCurrentlySpeaking
          ? heartbeatPulse * 0.28
          : smoothedEnergy * 0.32;
        ctx.beginPath();
        ctx.arc(cx, cy, rippleRadius, 0, Math.PI * 2);
        ctx.strokeStyle = isCurrentlySpeaking
          ? `rgba(125, 211, 252, ${rippleAlpha.toFixed(3)})`
          : `rgba(253, 224, 71, ${rippleAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // 2. Render 38 Layered Parametric Contour Filaments (Fine white/silver mesh ribbons)
      const numLayers = compactRef.current ? 28 : 38;
      const numSegments = compactRef.current ? 84 : 108;

      for (let l = 0; l < numLayers; l++) {
        const layerNorm = l / (numLayers - 1);
        ctx.beginPath();

        let avgAlpha = 0;
        for (let s = 0; s <= numSegments; s++) {
          const theta = (s / numSegments) * Math.PI * 2;
          const v = computeOrbFilamentVertex(
            theta,
            layerNorm,
            elapsedSec,
            activeState,
            activeEnergyForMesh
          );

          // Perspective projection
          const persp = 1 / (1 - v.z * 0.22);
          const px = cx + v.x * baseRadius * persp;
          const py = cy + v.y * baseRadius * persp;
          avgAlpha += v.alpha;

          if (s === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }

        avgAlpha =
          (avgAlpha / (numSegments + 1)) *
          (0.58 + (isCurrentlySpeaking ? heartbeatPulse * 0.16 : 0));

        // Subtle state-aware filament coloration while preserving the signature monochrome white/silver look
        if (activeState === 'ERROR' || activeVoiceState === 'ERROR') {
          ctx.strokeStyle =
            l % 4 === 0
              ? `rgba(251, 113, 133, ${avgAlpha.toFixed(3)})`
              : `rgba(241, 245, 249, ${(avgAlpha * 0.85).toFixed(3)})`;
        } else if (isCurrentlySpeaking && l % 4 === 0) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${Math.min(
            0.95,
            avgAlpha * (1.05 + heartbeatPulse * 0.25)
          ).toFixed(3)})`;
        } else if (activeState === 'SEARCHING' && l % 5 === 0) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${(avgAlpha * 1.1).toFixed(3)})`;
        } else if (isCurrentlyListening && l % 4 === 0) {
          ctx.strokeStyle = `rgba(254, 243, 199, ${Math.min(
            0.95,
            avgAlpha * (1.05 + smoothedEnergy * 0.28)
          ).toFixed(3)})`;
        } else {
          ctx.strokeStyle = `rgba(248, 250, 252, ${Math.min(
            0.95,
            avgAlpha
          ).toFixed(3)})`;
        }

        ctx.lineWidth = l % 6 === 0 ? 0.95 : 0.62;
        ctx.stroke();
      }

      // 3. Fine Caustic Micro-Particles along High-Curvature Vertices
      const particleCount = compactRef.current ? 24 : 42;
      for (let p = 0; p < particleCount; p++) {
        const pNorm = (p / particleCount + elapsedSec * 0.04) % 1;
        const pTheta = ((p * 1.6180339) % 1) * Math.PI * 2 + elapsedSec * 0.35;
        const v = computeOrbFilamentVertex(
          pTheta,
          pNorm,
          elapsedSec,
          activeState,
          activeEnergyForMesh
        );
        const persp = 1 / (1 - v.z * 0.22);
        const px = cx + v.x * baseRadius * persp;
        const py = cy + v.y * baseRadius * persp;
        const dotAlpha = Math.min(0.88, v.alpha * 0.9);

        ctx.fillStyle = `rgba(255, 255, 255, ${dotAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(
          px,
          py,
          v.spike > 0 ? 1.35 + heartbeatPulse * 0.45 : 0.85,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.restore();

      if (!prefersReducedMotion) {
        animFrameId = requestAnimationFrame(renderFrame);
      }
    };

    animFrameId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animFrameId);
      observer?.disconnect();
    };
  }, [liveAudioLevelRef]);

  const stateLabelMap: Record<EdithLifecycleState, string> = {
    IDLE: 'Ready',
    ACTIVATING: 'Initializing Core',
    LISTENING: 'Listening',
    SUBMITTING: 'Transcribing',
    SEARCHING: 'Searching Web',
    THINKING: 'Reasoning',
    RESPONDING: 'Streaming Response',
    SPEAKING: 'Speaking',
    SUCCESS: 'Synchronized',
    ERROR: 'Attention Required',
    CLOSING: 'Standby',
  };

  const voiceDescriptor =
    voiceState && voiceState !== 'IDLE'
      ? getVoiceStateDescriptor(voiceState)
      : null;

  const primaryBadgeLabel = voiceDescriptor
    ? voiceDescriptor.state.toLowerCase() === voiceDescriptor.title.toLowerCase()
      ? voiceDescriptor.title
      : `${voiceDescriptor.state} · ${voiceDescriptor.title}`
    : stateLabelMap[state];

  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center select-none transition-all duration-500 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
      data-testid="edith-particle-orb-container"
      data-voice-state={voiceState}
      data-orb-state={state}
    >
      {showLabel && (
        <div className="mb-1.5 text-center pointer-events-none">
          <div className="font-serif text-xs sm:text-sm tracking-wide text-white/90 font-medium">
            Audio+data+code
          </div>
          <div
            className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-300 mt-0.5"
            data-testid="edith-orb-state-label"
          >
            EDITH CORE · {primaryBadgeLabel}
          </div>
          {statusSubtext && (
            <div className="text-[10px] font-mono text-sky-200/85 mt-0.5 max-w-xs truncate">
              {statusSubtext}
            </div>
          )}
        </div>
      )}

      <div
        className={`relative transition-all duration-500 flex items-center justify-center ${
          compact
            ? 'w-32 h-32 sm:w-36 sm:h-36'
            : 'w-52 h-52 sm:w-64 sm:h-64'
        }`}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block pointer-events-none"
          aria-label={`EDITH Particle Orb — ${primaryBadgeLabel}`}
        />
      </div>
    </div>
  );
};
