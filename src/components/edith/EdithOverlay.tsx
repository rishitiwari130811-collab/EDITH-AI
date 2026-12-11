import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useOfficer } from '../../context/OfficerContext';
import { sounds } from '../../data/initialData';
import {
  EdithAttachment,
  EdithClassifiedError,
  EdithLifecycleState,
  EdithToolConfig,
  classifyEdithError,
  getEdithInstantGreeting,
} from '../../utils/edithEngine';
import {
  EDITH_LANGUAGE_OPTIONS,
  EDITH_VOICE_OPTIONS,
  EdithVoiceEvent,
  EdithVoiceLanguage,
  EdithVoiceOption,
  EdithVoiceState,
  getEdithVoiceSessionGreeting,
  getVoiceStateDescriptor,
  resolveOrbLifecycleState,
  sanitizeTextForSpeech,
  transitionVoiceState,
} from '../../utils/edithVoiceEngine';
import {
  readAttachmentFile,
  streamEdithResponse,
  synthesizeEdithSpeech,
  transcribeEdithAudio,
} from '../../services/edithProvider';
import { EdithParticleOrbCanvas } from './EdithParticleOrbCanvas';
import { EdithMarkdownRenderer } from './EdithMarkdownRenderer';
import { ConversationDrawer } from '../ConversationDrawer';
import {
  X,
  Send,
  Square,
  Globe,
  Cpu,
  GraduationCap,
  Paperclip,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  MessageSquare,
  Brain,
  RotateCcw,
  Copy,
  Check,
  RefreshCw,
  ArrowDownRight,
  AlertTriangle,
  Maximize2,
  Minimize2,
  Edit3,
  Clock,
  FileText,
  Image as ImageIcon,
  SlidersHorizontal,
  PhoneOff,
  Radio,
} from 'lucide-react';

export const EdithOverlay: React.FC = () => {
  const {
    isEdithOverlayOpen,
    setIsEdithOverlayOpen,
    edithOverlayMode,
    setEdithOverlayMode,
    initialEdithPrompt,
    clearInitialEdithPrompt,
    profile,
    activeTab,
    tasks,
    daysUntilExam,
    conversations,
    currentConversationId,
    messages,
    createConversation,
    startNewChatSession,
    addMessageToCurrentConversation,
    updateConversationMessage,
    clearCurrentConversationMessages,
    memories,
    weakTopics,
    goals,
    activeStudyDocument,
    setIsMemoryModalOpen,
  } = useOfficer();

  const [lifecycleState, setLifecycleState] = useState<EdithLifecycleState>('IDLE');
  const [voiceState, setVoiceState] = useState<EdithVoiceState>('IDLE');
  const [isVoiceSessionActive, setIsVoiceSessionActive] = useState<boolean>(false);
  const [voiceErrorMessage, setVoiceErrorMessage] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [lastSpokenQuestion, setLastSpokenQuestion] = useState<string>('');
  const [spokenResponseSnippet, setSpokenResponseSnippet] = useState<string>('');
  const [showVoiceSettings, setShowVoiceSettings] = useState<boolean>(false);

  // Voice synthesis & recognition preferences
  const [selectedVoice, setSelectedVoice] = useState<EdithVoiceOption['id']>('Kore');
  const [voiceLanguage, setVoiceLanguage] = useState<EdithVoiceLanguage>(
    String(profile.language) === 'Hindi' ? 'hi-IN' : 'en-IN'
  );
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechVolume, setSpeechVolume] = useState<number>(0.95);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);
  const [autoListenAfterReply, setAutoListenAfterReply] = useState<boolean>(false);

  const [tools, setTools] = useState<EdithToolConfig>({
    webSearch: false,
    thinkDeeper: false,
    studyMode: false,
    voiceResponseEnabled: true,
  });
  const [inputText, setInputText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<EdithAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [forceFullOrb, setForceFullOrb] = useState<boolean>(false);
  const [audioEnergy, setAudioEnergy] = useState<number>(0);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  // Refs for real-time audio analysis, MediaStream cleanup, and request cancellation
  const abortControllerRef = useRef<AbortController | null>(null);
  const ttsAbortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const liveAudioLevelRef = useRef<number>(0);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const interimTranscriptRef = useRef<string>('');
  const recordingCancelledRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<number | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micRafIdRef = useRef<number>(0);

  const activeAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputRafIdRef = useRef<number>(0);
  const speechSynthTimerRef = useRef<number | null>(null);
  const activeRequestIdRef = useRef<number>(0);
  const hasGreetedInSessionRef = useRef<boolean>(false);

  const dispatchVoiceEvent = useCallback((event: EdithVoiceEvent) => {
    setVoiceState((prev) => transitionVoiceState(prev, event));
  }, []);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === currentConversationId),
    [conversations, currentConversationId]
  );

  const hasUserMessages = useMemo(
    () => messages.some((m) => m.role === 'user'),
    [messages]
  );

  const instantGreeting = useMemo(
    () =>
      getEdithInstantGreeting({
        userName: profile.name,
        hasExistingUserMessages: hasUserMessages,
      }),
    [profile.name, hasUserMessages]
  );

  const voiceGreetingText = useMemo(
    () =>
      getEdithVoiceSessionGreeting({
        userName: profile.name,
        hasExistingUserMessages: hasUserMessages,
      }),
    [profile.name, hasUserMessages]
  );

  const voiceDescriptor = useMemo(
    () => getVoiceStateDescriptor(voiceState, voiceErrorMessage),
    [voiceState, voiceErrorMessage]
  );

  const effectiveOrbState = useMemo(
    () => resolveOrbLifecycleState(voiceState, lifecycleState),
    [voiceState, lifecycleState]
  );

  /**
   * Releases microphone tracks and stops any active mic analyser / recognition immediately.
   * Ensures microphone is never kept active in the background.
   */
  const releaseMicrophoneResources = useCallback(() => {
    if (silenceTimerRef.current) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (micRafIdRef.current) {
      cancelAnimationFrame(micRafIdRef.current);
      micRafIdRef.current = 0;
    }
    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore
    }
    recognitionRef.current = null;

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      mediaStreamRef.current = null;
    }

    micAnalyserRef.current = null;
    liveAudioLevelRef.current = 0;
    setAudioEnergy(0);
  }, []);

  /**
   * Stops any ongoing TTS audio playback (HTMLAudioElement or browser speechSynthesis)
   * and immediately zeroes the orb heartbeat envelope.
   */
  const stopSpeakingOutput = useCallback(
    (markInterrupted: boolean = false) => {
      if (ttsAbortControllerRef.current) {
        ttsAbortControllerRef.current.abort();
        ttsAbortControllerRef.current = null;
      }
      if (outputRafIdRef.current) {
        cancelAnimationFrame(outputRafIdRef.current);
        outputRafIdRef.current = 0;
      }
      if (speechSynthTimerRef.current) {
        window.clearInterval(speechSynthTimerRef.current);
        speechSynthTimerRef.current = null;
      }
      if (activeAudioElementRef.current) {
        try {
          activeAudioElementRef.current.pause();
          activeAudioElementRef.current.src = '';
        } catch {
          // Ignore
        }
        activeAudioElementRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      liveAudioLevelRef.current = 0;
      setAudioEnergy(0);
      setSpokenResponseSnippet('');

      if (markInterrupted) {
        dispatchVoiceEvent({ type: 'INTERRUPT' });
        setLifecycleState('IDLE');
      } else {
        dispatchVoiceEvent({ type: 'FINISH_SPEAKING' });
        setLifecycleState((prev) => (prev === 'SPEAKING' ? 'IDLE' : prev));
      }
    },
    [dispatchVoiceEvent]
  );

  // Smooth activation state when overlay opens; full cleanup when overlay closes
  useEffect(() => {
    if (isEdithOverlayOpen) {
      setLifecycleState('ACTIVATING');
      if (edithOverlayMode === 'voice') {
        setIsVoiceSessionActive(true);
        setTools((prev) => ({ ...prev, voiceResponseEnabled: true }));
      }
      const timer = setTimeout(() => {
        setLifecycleState((prev) => (prev === 'ACTIVATING' ? 'IDLE' : prev));
      }, 650);
      return () => clearTimeout(timer);
    } else {
      activeRequestIdRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      releaseMicrophoneResources();
      stopSpeakingOutput(false);
      setIsVoiceSessionActive(false);
      setVoiceState('IDLE');
      hasGreetedInSessionRef.current = false;
    }
  }, [isEdithOverlayOpen, edithOverlayMode, releaseMicrophoneResources, stopSpeakingOutput]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      releaseMicrophoneResources();
      stopSpeakingOutput(false);
    };
  }, [releaseMicrophoneResources, stopSpeakingOutput]);

  // Escape key closes the overlay without losing state
  useEffect(() => {
    if (!isEdithOverlayOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isHistoryDrawerOpen) {
        setIsEdithOverlayOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEdithOverlayOpen, isHistoryDrawerOpen, setIsEdithOverlayOpen]);

  // Scroll to bottom on new message or streaming update
  useEffect(() => {
    if (!isEdithOverlayOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isEdithOverlayOpen]);

  /**
   * Speaks text aloud using Gemini TTS (/api/edith/tts) with Web Audio AnalyserNode
   * synchronization, falling back cleanly to browser speechSynthesis if needed.
   */
  const speakResponseText = useCallback(
    async (
      rawText: string,
      options?: { isGreeting?: boolean; onComplete?: () => void }
    ) => {
      if (isVoiceMuted || (!tools.voiceResponseEnabled && !isVoiceSessionActive)) {
        options?.onComplete?.();
        return;
      }

      const cleanSpeech = options?.isGreeting
        ? rawText.trim()
        : sanitizeTextForSpeech(rawText, 900);

      if (!cleanSpeech) {
        options?.onComplete?.();
        return;
      }

      // Cancel any previous speech output first
      stopSpeakingOutput(false);

      const currentReqId = activeRequestIdRef.current;
      const ttsController = new AbortController();
      ttsAbortControllerRef.current = ttsController;

      setSpokenResponseSnippet(cleanSpeech);
      dispatchVoiceEvent({ type: 'START_SPEAKING' });
      setLifecycleState('SPEAKING');

      // Helper for browser speechSynthesis fallback with real boundary-driven envelope
      const playWithBrowserSpeechSynthesis = () => {
        if (
          typeof window === 'undefined' ||
          !('speechSynthesis' in window) ||
          currentReqId !== activeRequestIdRef.current
        ) {
          liveAudioLevelRef.current = 0;
          setAudioEnergy(0);
          dispatchVoiceEvent({ type: 'FINISH_SPEAKING' });
          setLifecycleState('IDLE');
          options?.onComplete?.();
          return;
        }

        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(cleanSpeech);
          utterance.rate = speechRate;
          utterance.pitch = selectedVoice === 'Fenrir' ? 0.92 : 1.0;
          utterance.volume = isVoiceMuted ? 0 : speechVolume;
          utterance.lang = voiceLanguage;

          const availableVoices = window.speechSynthesis.getVoices?.() || [];
          if (availableVoices.length > 0) {
            const langPrefix = voiceLanguage.split('-')[0].toLowerCase();
            const matchedVoice =
              availableVoices.find(
                (v) =>
                  v.lang.toLowerCase().startsWith(voiceLanguage.toLowerCase()) &&
                  (v.name.includes('Natural') || v.name.includes('Google'))
              ) ||
              availableVoices.find((v) =>
                v.lang.toLowerCase().startsWith(langPrefix)
              );
            if (matchedVoice) {
              utterance.voice = matchedVoice;
            }
          }

          let boundaryBoost = 0.65;

          utterance.onstart = () => {
            if (currentReqId !== activeRequestIdRef.current) {
              window.speechSynthesis.cancel();
              return;
            }
            dispatchVoiceEvent({ type: 'START_SPEAKING' });
            setLifecycleState('SPEAKING');
            liveAudioLevelRef.current = isVoiceMuted ? 0 : 0.62;
            setAudioEnergy(isVoiceMuted ? 0 : 0.62);

            // Track speaking state & syllabic envelope strictly while speechSynthesis.speaking is true
            if (speechSynthTimerRef.current) {
              window.clearInterval(speechSynthTimerRef.current);
            }
            speechSynthTimerRef.current = window.setInterval(() => {
              if (
                !window.speechSynthesis.speaking ||
                window.speechSynthesis.paused ||
                isVoiceMuted ||
                currentReqId !== activeRequestIdRef.current
              ) {
                liveAudioLevelRef.current = 0;
                return;
              }
              const t = performance.now() / 1000;
              const cadenceWave =
                0.42 +
                0.28 * Math.abs(Math.sin(t * 5.2)) +
                0.18 * Math.cos(t * 11.4);
              const level = Math.min(1, cadenceWave * boundaryBoost * speechVolume);
              liveAudioLevelRef.current = level;
              setAudioEnergy(level);
              boundaryBoost = Math.max(0.55, boundaryBoost * 0.94);
            }, 45);
          };

          utterance.onboundary = () => {
            if (!isVoiceMuted) {
              boundaryBoost = 0.92;
              liveAudioLevelRef.current = Math.min(1, 0.78 * speechVolume);
            }
          };

          const finishSpeech = () => {
            if (speechSynthTimerRef.current) {
              window.clearInterval(speechSynthTimerRef.current);
              speechSynthTimerRef.current = null;
            }
            liveAudioLevelRef.current = 0;
            setAudioEnergy(0);
            setSpokenResponseSnippet('');
            dispatchVoiceEvent({ type: 'FINISH_SPEAKING' });
            setLifecycleState((prev) => (prev === 'SPEAKING' ? 'IDLE' : prev));
            options?.onComplete?.();
          };

          utterance.onend = finishSpeech;
          utterance.onerror = finishSpeech;

          window.speechSynthesis.speak(utterance);
        } catch {
          liveAudioLevelRef.current = 0;
          setAudioEnergy(0);
          dispatchVoiceEvent({ type: 'FINISH_SPEAKING' });
          setLifecycleState('IDLE');
          options?.onComplete?.();
        }
      };

      // Try server-side Gemini TTS first for natural voice synthesis with Web Audio AnalyserNode
      const ttsResult = await synthesizeEdithSpeech({
        text: cleanSpeech,
        voiceName: selectedVoice,
        signal: ttsController.signal,
      });

      if (
        ttsController.signal.aborted ||
        currentReqId !== activeRequestIdRef.current
      ) {
        return;
      }

      if (!ttsResult.fallbackToBrowserTts && ttsResult.audioBase64) {
        try {
          const audioSrc = `data:${ttsResult.mimeType || 'audio/wav'};base64,${
            ttsResult.audioBase64
          }`;
          const audioEl = new Audio(audioSrc);
          audioEl.playbackRate = speechRate;
          audioEl.volume = isVoiceMuted ? 0 : speechVolume;
          activeAudioElementRef.current = audioEl;

          // Wire HTMLAudioElement to Web Audio AnalyserNode for real-time waveform RMS
          const AudioCtx =
            window.AudioContext || (window as any).webkitAudioContext;
          if (AudioCtx) {
            if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
              audioContextRef.current = new AudioCtx();
            }
            if (audioContextRef.current.state === 'suspended') {
              await audioContextRef.current.resume().catch(() => {});
            }
            const sourceNode =
              audioContextRef.current.createMediaElementSource(audioEl);
            const analyser = audioContextRef.current.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.65;
            sourceNode.connect(analyser);
            analyser.connect(audioContextRef.current.destination);
            outputAnalyserRef.current = analyser;

            const timeDomainBuf = new Uint8Array(analyser.fftSize);
            const updateOutputMeter = () => {
              if (
                !activeAudioElementRef.current ||
                activeAudioElementRef.current.paused ||
                activeAudioElementRef.current.ended
              ) {
                liveAudioLevelRef.current = 0;
                return;
              }
              analyser.getByteTimeDomainData(timeDomainBuf);
              let sumSq = 0;
              for (let i = 0; i < timeDomainBuf.length; i++) {
                const norm = (timeDomainBuf[i] - 128) / 128;
                sumSq += norm * norm;
              }
              const rms = Math.sqrt(sumSq / timeDomainBuf.length);
              const scaled = isVoiceMuted
                ? 0
                : Math.min(1, rms * 3.8 * speechVolume);
              liveAudioLevelRef.current = scaled;
              setAudioEnergy(scaled);
              outputRafIdRef.current = requestAnimationFrame(updateOutputMeter);
            };
            outputRafIdRef.current = requestAnimationFrame(updateOutputMeter);
          }

          const handlePlaybackEnded = () => {
            if (outputRafIdRef.current) {
              cancelAnimationFrame(outputRafIdRef.current);
              outputRafIdRef.current = 0;
            }
            activeAudioElementRef.current = null;
            liveAudioLevelRef.current = 0;
            setAudioEnergy(0);
            setSpokenResponseSnippet('');
            dispatchVoiceEvent({ type: 'FINISH_SPEAKING' });
            setLifecycleState((prev) => (prev === 'SPEAKING' ? 'IDLE' : prev));
            options?.onComplete?.();
          };

          audioEl.onended = handlePlaybackEnded;
          audioEl.onerror = () => {
            activeAudioElementRef.current = null;
            playWithBrowserSpeechSynthesis();
          };

          await audioEl.play();
          return;
        } catch {
          // If autoplay or decoding fails, fall back cleanly to browser speechSynthesis
          playWithBrowserSpeechSynthesis();
          return;
        }
      }

      playWithBrowserSpeechSynthesis();
    },
    [
      isVoiceMuted,
      tools.voiceResponseEnabled,
      isVoiceSessionActive,
      stopSpeakingOutput,
      dispatchVoiceEvent,
      speechRate,
      selectedVoice,
      speechVolume,
      voiceLanguage,
    ]
  );

  const handleStopGeneration = useCallback(() => {
    sounds.playClick();
    activeRequestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopSpeakingOutput(true);
    setLifecycleState('IDLE');
  }, [stopSpeakingOutput]);

  const handleSendPrompt = useCallback(
    async (overridePrompt?: string, fromVoiceInput: boolean = false) => {
      const promptToSend = (
        overridePrompt !== undefined ? overridePrompt : inputText
      ).trim();
      const isBusy =
        lifecycleState === 'SUBMITTING' ||
        lifecycleState === 'SEARCHING' ||
        lifecycleState === 'THINKING' ||
        lifecycleState === 'RESPONDING';

      if ((!promptToSend && pendingAttachments.length === 0) || isBusy) {
        return;
      }

      sounds.playClick();
      // Stop any ongoing speech before sending a new prompt
      stopSpeakingOutput(false);

      const requestId = activeRequestIdRef.current + 1;
      activeRequestIdRef.current = requestId;

      const currentAttachments = [...pendingAttachments];
      if (overridePrompt === undefined) {
        setInputText('');
        setPendingAttachments([]);
        setAttachmentError(null);
      }
      setLiveTranscript('');
      if (fromVoiceInput) {
        setLastSpokenQuestion(promptToSend);
      }
      setLastFailedPrompt(null);
      setVoiceErrorMessage(null);

      // 1. Append User Message immediately to the existing conversation
      const userDisplayContent =
        promptToSend ||
        `Attached ${currentAttachments.map((a) => a.name).join(', ')} for analysis.`;

      addMessageToCurrentConversation({
        role: 'user',
        content: userDisplayContent,
        status: 'sent',
        attachments: currentAttachments.map((a) => ({
          id: a.id,
          name: a.name,
          mimeType: a.mimeType,
          sizeBytes: a.sizeBytes,
          kind: a.kind,
          previewSnippet: a.previewSnippet,
          dataUrl: a.dataUrl,
        })),
      });

      // 2. Append Placeholder Assistant Message in streaming state
      const assistantPlaceholder = addMessageToCurrentConversation({
        role: 'assistant',
        content: '',
        status: 'streaming',
      });

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLifecycleState(tools.webSearch ? 'SEARCHING' : 'THINKING');
      dispatchVoiceEvent({ type: 'START_THINKING' });
      setAudioEnergy(0.32);

      try {
        const activeMemories = memories.filter((m) => m.enabled);

        const result = await streamEdithResponse({
          userMessage: userDisplayContent,
          conversationMessages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          tools: {
            ...tools,
            voiceResponseEnabled:
              tools.voiceResponseEnabled || isVoiceSessionActive || fromVoiceInput,
          },
          attachments: currentAttachments,
          userName: profile.name || 'Rishi',
          language:
            voiceLanguage === 'hi-IN'
              ? 'Hindi'
              : profile.language || 'English',
          background: profile.background,
          activeTabContext: activeTab,
          memories: activeMemories,
          weakTopics,
          activeGoals: goals,
          attachedDocument: activeStudyDocument
            ? {
                title: activeStudyDocument.title,
                text:
                  activeStudyDocument.extractedText ||
                  activeStudyDocument.notes ||
                  '',
              }
            : null,
          signal: controller.signal,
          onStatus: (st) => {
            setLifecycleState(st);
          },
          onDelta: (_piece, accumulated) => {
            setLifecycleState('RESPONDING');
            setAudioEnergy(0.22 + Math.random() * 0.25);
            updateConversationMessage(assistantPlaceholder.id, {
              content: accumulated,
              status: 'streaming',
            });
          },
          onCitations: (cits) => {
            updateConversationMessage(assistantPlaceholder.id, {
              citations: cits,
            });
          },
        });

        // Do not speak or finalize if request was replaced/cancelled
        if (requestId !== activeRequestIdRef.current) {
          return;
        }

        updateConversationMessage(assistantPlaceholder.id, {
          content: result.text || 'Response complete.',
          status: 'received',
          citations: result.citations.length > 0 ? result.citations : undefined,
          telemetry: result.telemetry,
        });

        setLifecycleState('SUCCESS');
        setAudioEnergy(0);
        sounds.playSuccess();

        const shouldSpeak =
          (tools.voiceResponseEnabled || isVoiceSessionActive || fromVoiceInput) &&
          !isVoiceMuted &&
          Boolean(result.text);

        if (shouldSpeak) {
          await speakResponseText(result.text, {
            onComplete: () => {
              if (autoListenAfterReply && isVoiceSessionActive) {
                // Trigger continuous follow-up listening turn if enabled
                startVoiceCaptureRef.current?.();
              }
            },
          });
        } else {
          dispatchVoiceEvent({ type: 'RESET_IDLE' });
          setTimeout(() => {
            setLifecycleState((prev) => (prev === 'SUCCESS' ? 'IDLE' : prev));
          }, 800);
        }
      } catch (err: any) {
        const classified: EdithClassifiedError =
          err && typeof err === 'object' && 'category' in err
            ? (err as EdithClassifiedError)
            : classifyEdithError(err);

        if (classified.category === 'cancelled') {
          updateConversationMessage(assistantPlaceholder.id, {
            content:
              assistantPlaceholder.content ||
              '*(Generation stopped by user.)*',
            status: 'cancelled',
            errorInfo: classified,
          });
          setLifecycleState('IDLE');
          dispatchVoiceEvent({ type: 'INTERRUPT' });
        } else {
          setLastFailedPrompt(userDisplayContent);
          updateConversationMessage(assistantPlaceholder.id, {
            content: `⚠️ **${classified.title}**: ${classified.message}`,
            status: 'error',
            errorInfo: classified,
          });
          setLifecycleState('ERROR');
          setVoiceErrorMessage(classified.message);
          dispatchVoiceEvent({ type: 'VOICE_ERROR', message: classified.message });
        }
        setAudioEnergy(0);
        liveAudioLevelRef.current = 0;
      } finally {
        abortControllerRef.current = null;
      }
    },
    [
      inputText,
      pendingAttachments,
      lifecycleState,
      stopSpeakingOutput,
      addMessageToCurrentConversation,
      tools,
      dispatchVoiceEvent,
      memories,
      messages,
      isVoiceSessionActive,
      profile.name,
      profile.language,
      profile.background,
      voiceLanguage,
      activeTab,
      weakTopics,
      goals,
      activeStudyDocument,
      updateConversationMessage,
      isVoiceMuted,
      speakResponseText,
      autoListenAfterReply,
    ]
  );

  const startVoiceCaptureRef = useRef<(() => Promise<void>) | null>(null);

  /**
   * Starts genuine microphone capture + live Web Speech recognition + MediaRecorder fallback
   * for server-side Gemini audio transcription (/api/edith/transcribe).
   */
  const startVoiceCapture = useCallback(async () => {
    setVoiceErrorMessage(null);
    setAttachmentError(null);
    recordingCancelledRef.current = false;
    interimTranscriptRef.current = '';
    recordedChunksRef.current = [];
    setLiveTranscript('');

    // Stop any ongoing speech output immediately (natural interruption)
    if (voiceState === 'SPEAKING' || lifecycleState === 'SPEAKING') {
      stopSpeakingOutput(true);
    }

    dispatchVoiceEvent({ type: 'REQUEST_MIC' });

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      const msg =
        'Microphone access API (getUserMedia) is unavailable in this browser context. You can type your question below.';
      setVoiceErrorMessage(msg);
      dispatchVoiceEvent({ type: 'MIC_PERMISSION_DENIED', message: msg });
      setLifecycleState('ERROR');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      mediaStreamRef.current = stream;
      setIsVoiceSessionActive(true);
      setTools((prev) => ({ ...prev, voiceResponseEnabled: true }));
      dispatchVoiceEvent({ type: 'MIC_READY' });
      setLifecycleState('LISTENING');

      // 1. Connect real Web Audio AnalyserNode to microphone stream for 60fps orb reactivity
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
          audioContextRef.current = new AudioCtx();
        }
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume().catch(() => {});
        }
        const micSource = audioContextRef.current.createMediaStreamSource(stream);
        const analyser = audioContextRef.current.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.55;
        micSource.connect(analyser);
        micAnalyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.fftSize);
        const pollMicLevel = () => {
          if (!micAnalyserRef.current) return;
          micAnalyserRef.current.getByteTimeDomainData(dataArray);
          let sumSq = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const norm = (dataArray[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / dataArray.length);
          const scaledLevel = Math.min(1, rms * 4.2);
          liveAudioLevelRef.current = scaledLevel;
          setAudioEnergy(scaledLevel);
          micRafIdRef.current = requestAnimationFrame(pollMicLevel);
        };
        micRafIdRef.current = requestAnimationFrame(pollMicLevel);
      }

      // 2. Start MediaRecorder so recorded audio can be transcribed via /api/edith/transcribe
      if (typeof MediaRecorder !== 'undefined') {
        try {
          const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';
          const recorder = preferredMime
            ? new MediaRecorder(stream, { mimeType: preferredMime })
            : new MediaRecorder(stream);

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              recordedChunksRef.current.push(ev.data);
            }
          };

          recorder.onstop = async () => {
            const wasCancelled = recordingCancelledRef.current;
            const capturedChunks = [...recordedChunksRef.current];
            const recognizedByBrowser = interimTranscriptRef.current.trim();

            // Always release microphone tracks as soon as recording stops
            releaseMicrophoneResources();

            if (wasCancelled) {
              setLiveTranscript('');
              dispatchVoiceEvent({ type: 'RESET_IDLE' });
              setLifecycleState('IDLE');
              return;
            }

            if (recognizedByBrowser) {
              setLiveTranscript(recognizedByBrowser);
              dispatchVoiceEvent({
                type: 'TRANSCRIPT_READY',
                transcript: recognizedByBrowser,
              });
              await handleSendPrompt(recognizedByBrowser, true);
              return;
            }

            // If browser SpeechRecognition returned nothing or is unsupported, transcribe via Gemini
            if (capturedChunks.length > 0) {
              const audioBlob = new Blob(capturedChunks, {
                type: recorder.mimeType || 'audio/webm',
              });
              if (audioBlob.size > 400) {
                dispatchVoiceEvent({ type: 'START_TRANSCRIBING' });
                setLifecycleState('SUBMITTING');

                const transRes = await transcribeEdithAudio({
                  audioBlob,
                  language: voiceLanguage,
                });

                if (transRes.transcript) {
                  setLiveTranscript(transRes.transcript);
                  dispatchVoiceEvent({
                    type: 'TRANSCRIPT_READY',
                    transcript: transRes.transcript,
                  });
                  await handleSendPrompt(transRes.transcript, true);
                  return;
                }
              }
            }

            const emptyMsg =
              'No clear speech was detected. Tap the microphone to try again or type below.';
            setVoiceErrorMessage(emptyMsg);
            dispatchVoiceEvent({ type: 'EMPTY_SPEECH' });
            setLifecycleState('IDLE');
          };

          recorder.start(250);
          mediaRecorderRef.current = recorder;
        } catch {
          // MediaRecorder fallback optional if SpeechRecognition is active
        }
      }

      // 3. Start live Browser SpeechRecognition for instant interim transcript preview
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = false;
          recognition.interimResults = true;
          recognition.lang = voiceLanguage;

          recognition.onresult = (event: any) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i++) {
              combined += event.results[i][0].transcript;
            }
            const cleaned = combined.trim();
            if (cleaned) {
              interimTranscriptRef.current = cleaned;
              setLiveTranscript(cleaned);
              setInputText(cleaned);

              // Reset silence auto-commit timer (1.8s after last spoken word)
              if (silenceTimerRef.current) {
                window.clearTimeout(silenceTimerRef.current);
              }
              silenceTimerRef.current = window.setTimeout(() => {
                finishVoiceCaptureAndSend();
              }, 1850);
            }
          };

          recognition.onerror = (ev: any) => {
            const errCode = String(ev?.error || '').toLowerCase();
            if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
              recordingCancelledRef.current = true;
              releaseMicrophoneResources();
              const msg =
                'Microphone permission was denied. Enable microphone access in browser settings or type below.';
              setVoiceErrorMessage(msg);
              dispatchVoiceEvent({ type: 'MIC_PERMISSION_DENIED', message: msg });
              setLifecycleState('ERROR');
            }
          };

          recognition.onend = () => {
            if (
              mediaRecorderRef.current &&
              mediaRecorderRef.current.state === 'recording' &&
              interimTranscriptRef.current.trim()
            ) {
              try {
                mediaRecorderRef.current.stop();
              } catch {
                // Ignore
              }
            }
          };

          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          // If Web Speech API fails to start, MediaRecorder + /api/edith/transcribe handles it
        }
      }
    } catch (err: any) {
      releaseMicrophoneResources();
      const errName = String(err?.name || '').toLowerCase();
      const isDenied =
        errName.includes('notallowed') ||
        errName.includes('permission') ||
        String(err?.message || '').toLowerCase().includes('permission');

      const friendlyMsg = isDenied
        ? 'Microphone permission was denied. Please allow microphone access or use the text input below.'
        : 'Could not access a microphone on this device. Verify your audio input or type your message below.';

      setVoiceErrorMessage(friendlyMsg);
      dispatchVoiceEvent({
        type: 'MIC_PERMISSION_DENIED',
        message: friendlyMsg,
      });
      setLifecycleState('ERROR');
    }
  }, [
    voiceState,
    lifecycleState,
    stopSpeakingOutput,
    dispatchVoiceEvent,
    releaseMicrophoneResources,
    voiceLanguage,
    handleSendPrompt,
  ]);

  useEffect(() => {
    startVoiceCaptureRef.current = startVoiceCapture;
  }, [startVoiceCapture]);

  /**
   * Stops active recording and submits the captured speech for transcription / AI response
   */
  const finishVoiceCaptureAndSend = useCallback(() => {
    if (silenceTimerRef.current) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      try {
        mediaRecorderRef.current.stop();
        return;
      } catch {
        // Fall through
      }
    }

    const transcript = (interimTranscriptRef.current || liveTranscript || inputText).trim();
    releaseMicrophoneResources();

    if (transcript) {
      dispatchVoiceEvent({ type: 'TRANSCRIPT_READY', transcript });
      handleSendPrompt(transcript, true);
    } else {
      const msg =
        'No speech detected. Tap the microphone to try again or type your question.';
      setVoiceErrorMessage(msg);
      dispatchVoiceEvent({ type: 'EMPTY_SPEECH' });
      setLifecycleState('IDLE');
    }
  }, [
    liveTranscript,
    inputText,
    releaseMicrophoneResources,
    dispatchVoiceEvent,
    handleSendPrompt,
  ]);

  /**
   * Cancels the current voice recording without sending
   */
  const cancelVoiceRecording = useCallback(() => {
    sounds.playClick();
    recordingCancelledRef.current = true;
    interimTranscriptRef.current = '';
    setLiveTranscript('');
    releaseMicrophoneResources();
    dispatchVoiceEvent({ type: 'RESET_IDLE' });
    setLifecycleState('IDLE');
  }, [releaseMicrophoneResources, dispatchVoiceEvent]);

  /**
   * Ends the entire voice session, stops speech/recording, and releases all audio tracks
   */
  const handleEndVoiceSession = useCallback(() => {
    sounds.playClick();
    recordingCancelledRef.current = true;
    interimTranscriptRef.current = '';
    setLiveTranscript('');
    releaseMicrophoneResources();
    stopSpeakingOutput(false);
    setIsVoiceSessionActive(false);
    setVoiceErrorMessage(null);
    hasGreetedInSessionRef.current = false;
    dispatchVoiceEvent({ type: 'STOP_SESSION' });
    setLifecycleState('IDLE');
  }, [releaseMicrophoneResources, stopSpeakingOutput, dispatchVoiceEvent]);

  /**
   * Primary Microphone Button Handler:
   * - If currently LISTENING -> finishes capture and processes speech
   * - If currently SPEAKING -> interrupts speech and begins listening
   * - Otherwise -> starts voice session (speaking brief greeting on first activation if appropriate, or immediately listening)
   */
  const toggleVoiceInput = useCallback(() => {
    sounds.playClick();
    if (voiceState === 'LISTENING') {
      finishVoiceCaptureAndSend();
      return;
    }

    if (!hasGreetedInSessionRef.current && !isVoiceSessionActive) {
      hasGreetedInSessionRef.current = true;
      setIsVoiceSessionActive(true);
      setTools((prev) => ({ ...prev, voiceResponseEnabled: true }));
    }

    startVoiceCapture();
  }, [
    voiceState,
    finishVoiceCaptureAndSend,
    isVoiceSessionActive,
    startVoiceCapture,
  ]);

  // Handle initial prompt passed when opening overlay from another card
  useEffect(() => {
    if (isEdithOverlayOpen && initialEdithPrompt) {
      const prompt = initialEdithPrompt;
      clearInitialEdithPrompt();
      handleSendPrompt(prompt);
    }
  }, [
    isEdithOverlayOpen,
    initialEdithPrompt,
    clearInitialEdithPrompt,
    handleSendPrompt,
  ]);

  if (!isEdithOverlayOpen) return null;

  const isGenerating =
    lifecycleState === 'SUBMITTING' ||
    lifecycleState === 'SEARCHING' ||
    lifecycleState === 'THINKING' ||
    lifecycleState === 'RESPONDING';

  const isVoiceOnlyStage = edithOverlayMode === 'voice';

  const isOrbCompact =
    !isVoiceOnlyStage &&
    !forceFullOrb &&
    messages.length > 2 &&
    voiceState !== 'LISTENING' &&
    voiceState !== 'SPEAKING' &&
    lifecycleState !== 'LISTENING' &&
    lifecycleState !== 'ACTIVATING';

  const handleOpenChatWithEdith = () => {
    sounds.playSuccess();
    stopSpeakingOutput(false);
    startNewChatSession(
      undefined,
      tools.studyMode ? 'study_mode' : 'free_time'
    );
    setEdithOverlayMode('chat');
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setAttachmentError(null);

    for (let i = 0; i < files.length; i++) {
      const { attachment, error } = await readAttachmentFile(files[i]);
      if (error) {
        setAttachmentError(error);
      } else if (attachment) {
        setPendingAttachments((prev) => [...prev.slice(-3), attachment]);
      }
    }
    e.target.value = '';
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const visibleMessages = messages.filter((m, idx) => {
    if (
      idx === 0 &&
      m.role === 'assistant' &&
      (m.id === 'msg_welcome' ||
        m.content.includes('There you are, Dear') ||
        m.content.includes('Systems are online. What are we working on today?') ||
        m.content.includes('Fresh workspace initialized'))
    ) {
      return false;
    }
    return true;
  });

  const pendingTasksCount = tasks.filter((t) => !t.completed).length;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#070A12]/92 backdrop-blur-2xl text-slate-100 animate-fade-in overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="EDITH Core AI Assistant Overlay"
      data-testid="edith-overlay"
      data-voice-state={voiceState}
    >
      {/* Translucent Liquid Glass Refractive Sheen */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(115%_75%_at_50%_18%,rgba(56,189,248,0.10)_0%,rgba(120,87,222,0.06)_38%,rgba(6,10,19,0.55)_100%)]" />

      {/* Main Responsive Liquid Glass Overlay Shell */}
      <div className="relative w-full h-[100dvh] max-w-4xl mx-auto flex flex-col justify-between pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] px-3 sm:px-6 bg-slate-950/35 sm:border-x sm:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)] overflow-hidden">
        {/* 1. TOP LIQUID GLASS HEADER BAR */}
        <header className="shrink-0 flex items-center justify-between gap-2 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-b from-white/[0.14] to-white/[0.06] backdrop-blur-2xl border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_24px_rgba(0,0,0,0.20)]">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                voiceState === 'ERROR' || lifecycleState === 'ERROR'
                  ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                  : voiceState === 'LISTENING'
                  ? 'bg-amber-400 shadow-[0_0_10px_#fbbf24] animate-ping'
                  : voiceState === 'SPEAKING' || isGenerating
                  ? 'bg-sky-400 shadow-[0_0_10px_#38bdf8] animate-ping'
                  : 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white drop-shadow-xs shrink-0 whitespace-nowrap">
                  E.D.I.T.H.<span className="hidden sm:inline"> CORE</span>
                </h2>
                <span
                  className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/[0.12] border border-white/20 text-sky-200 shrink-0 whitespace-nowrap"
                  data-testid="edith-header-voice-state"
                >
                  {voiceState === 'IDLE' ? 'READY' : voiceState}
                </span>
                <span className="hidden lg:inline-block text-[10px] font-mono px-2 py-0.5 rounded-lg bg-white/[0.08] border border-white/15 text-white/85 truncate max-w-[150px]">
                  {activeConv?.title || 'Active Session'}
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-200/80 truncate">
                {daysUntilExam}d to NDA I 2027 · {pendingTasksCount} tasks · {selectedVoice}
              </p>
            </div>
          </div>

          {/* Header Action Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {isVoiceOnlyStage ? (
              <button
                type="button"
                onClick={handleOpenChatWithEdith}
                title="Open Chat with EDITH"
                aria-label="Chat with EDITH"
                data-testid="edith-header-open-chat-btn"
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-sky-500/30 hover:bg-sky-500/45 backdrop-blur-xl border border-sky-300/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white transition-all flex items-center gap-1.5 text-xs font-mono font-semibold"
              >
                <MessageSquare className="w-3.5 h-3.5 text-sky-200" />
                <span className="hidden sm:inline">Chat with EDITH</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setIsVoiceSessionActive(true);
                    setEdithOverlayMode('voice');
                  }}
                  title="Switch to Voice Assistant Stage"
                  aria-label="Voice Assistant Stage"
                  data-testid="edith-switch-to-voice-btn"
                  className="p-1.5 sm:p-2 rounded-xl bg-white/[0.10] hover:bg-white/[0.18] backdrop-blur-xl border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white transition-all flex items-center gap-1 text-xs"
                >
                  <Mic className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden md:inline font-mono text-[11px]">Voice</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    stopSpeakingOutput(false);
                    startNewChatSession(
                      undefined,
                      tools.studyMode ? 'study_mode' : 'free_time'
                    );
                  }}
                  title="Start New Chat (Saves current chat to History)"
                  aria-label="New Chat"
                  data-testid="edith-new-chat-btn"
                  className="p-1.5 sm:p-2 rounded-xl bg-white/[0.10] hover:bg-white/[0.18] backdrop-blur-xl border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white transition-all flex items-center gap-1 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden md:inline font-mono text-[11px]">New Chat</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setIsHistoryDrawerOpen(true);
              }}
              title="Conversation History"
              aria-label="Conversation History"
              data-testid="edith-history-btn"
              className="p-1.5 sm:p-2 rounded-xl bg-white/[0.10] hover:bg-white/[0.18] backdrop-blur-xl border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white transition-all flex items-center gap-1 text-xs"
            >
              <Clock className="w-3.5 h-3.5 text-sky-300" />
              <span className="hidden md:inline font-mono text-[11px]">
                History ({conversations.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setIsMemoryModalOpen(true);
              }}
              title="Personal Memory Vault"
              aria-label="Personal Memory Vault"
              data-testid="edith-memory-btn"
              className="p-1.5 sm:p-2 rounded-xl bg-white/[0.10] hover:bg-white/[0.18] backdrop-blur-xl border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white transition-all flex items-center gap-1 text-xs"
            >
              <Brain className="w-3.5 h-3.5 text-purple-300" />
              <span className="hidden md:inline font-mono text-[11px]">
                Memory ({memories.filter((m) => m.enabled).length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowVoiceSettings((prev) => !prev);
              }}
              title="Voice Settings (Persona, Speed, Language)"
              aria-label="Voice Settings"
              aria-expanded={showVoiceSettings}
              data-testid="edith-voice-settings-btn"
              className={`p-1.5 sm:p-2 rounded-xl backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] ${
                showVoiceSettings
                  ? 'bg-sky-500/30 border-sky-300/60 text-sky-100'
                  : 'bg-white/[0.10] border-white/22 text-white/85 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                const nextMuted = !isVoiceMuted;
                setIsVoiceMuted(nextMuted);
                if (nextMuted) {
                  stopSpeakingOutput(false);
                } else {
                  setTools((prev) => ({ ...prev, voiceResponseEnabled: true }));
                }
              }}
              title={
                isVoiceMuted
                  ? 'Unmute EDITH Voice Output'
                  : 'Mute EDITH Voice Output'
              }
              aria-label={
                isVoiceMuted
                  ? 'Unmute EDITH Voice Output'
                  : 'Mute EDITH Voice Output'
              }
              data-testid="edith-mute-toggle-btn"
              className={`p-1.5 sm:p-2 rounded-xl backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] ${
                !isVoiceMuted && tools.voiceResponseEnabled
                  ? 'bg-sky-500/30 border-sky-300/60 text-sky-100'
                  : 'bg-white/[0.10] border-white/22 text-white/80 hover:text-white'
              }`}
            >
              {!isVoiceMuted && tools.voiceResponseEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                stopSpeakingOutput(false);
                setIsEdithOverlayOpen(false);
              }}
              title="Close EDITH Overlay (Esc)"
              aria-label="Close EDITH Overlay"
              data-testid="edith-close-btn"
              className="p-1.5 sm:p-2 rounded-xl bg-white/[0.14] hover:bg-rose-500/35 backdrop-blur-xl border border-white/25 hover:border-rose-300/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.32)] text-white transition-all ml-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* OPTIONAL VOICE CONFIGURATION PANEL (Voice Selector, Language, Speed, Volume) */}
        {showVoiceSettings && (
          <div
            className="shrink-0 mt-2 p-3 rounded-2xl bg-slate-900/80 backdrop-blur-2xl border border-white/22 shadow-lg space-y-2.5 text-xs"
            data-testid="edith-voice-settings-panel"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sky-300 font-semibold">
                EDITH Voice Core Settings
              </span>
              <button
                type="button"
                onClick={() =>
                  speakResponseText(voiceGreetingText, { isGreeting: true })
                }
                data-testid="edith-test-voice-btn"
                className="px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-300/40 font-mono text-[11px] text-sky-100 flex items-center gap-1"
              >
                <Volume2 className="w-3 h-3" />
                <span>Preview Voice Greeting</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              {/* Voice Selector */}
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-slate-300">
                  Voice Persona
                </span>
                <select
                  value={selectedVoice}
                  onChange={(e) =>
                    setSelectedVoice(e.target.value as EdithVoiceOption['id'])
                  }
                  aria-label="Voice Persona"
                  data-testid="edith-voice-select"
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono text-xs focus:outline-none"
                >
                  {EDITH_VOICE_OPTIONS.map((v) => (
                    <option
                      key={v.id}
                      value={v.id}
                      className="bg-slate-900 text-white"
                    >
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>

              {/* Speech Language Selector */}
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-slate-300">
                  Recognition Language
                </span>
                <select
                  value={voiceLanguage}
                  onChange={(e) =>
                    setVoiceLanguage(e.target.value as EdithVoiceLanguage)
                  }
                  aria-label="Recognition Language"
                  data-testid="edith-language-select"
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono text-xs focus:outline-none"
                >
                  {EDITH_LANGUAGE_OPTIONS.map((lang) => (
                    <option
                      key={lang.id}
                      value={lang.id}
                      className="bg-slate-900 text-white"
                    >
                      {lang.label}
                    </option>
                  ))}
                </select>
              </label>

              {/* Speech Speed Selector */}
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-slate-300">
                  Speech Speed ({speechRate.toFixed(2)}x)
                </span>
                <select
                  value={String(speechRate)}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  aria-label="Speech Speed"
                  data-testid="edith-speed-select"
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono text-xs focus:outline-none"
                >
                  <option value="0.85" className="bg-slate-900 text-white">
                    0.85x (Measured)
                  </option>
                  <option value="1" className="bg-slate-900 text-white">
                    1.00x (Natural Default)
                  </option>
                  <option value="1.12" className="bg-slate-900 text-white">
                    1.12x (Brisk Officer)
                  </option>
                  <option value="1.25" className="bg-slate-900 text-white">
                    1.25x (Rapid Briefing)
                  </option>
                </select>
              </label>

              {/* Volume & Auto-Listen */}
              <div className="flex flex-col justify-between gap-1">
                <label className="flex items-center justify-between text-[10px] font-mono text-slate-300">
                  <span>Volume ({Math.round(speechVolume * 100)}%)</span>
                  <input
                    type="range"
                    min="0.2"
                    max="1"
                    step="0.05"
                    value={speechVolume}
                    onChange={(e) => setSpeechVolume(Number(e.target.value))}
                    aria-label="Speech Volume"
                    className="w-20 accent-sky-400"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoListenAfterReply}
                    onChange={(e) => setAutoListenAfterReply(e.target.checked)}
                    className="rounded accent-sky-400"
                  />
                  <span>Continuous turn</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* 2. CENTRAL PARTICLE ORB STAGE + VOICE SESSION HUD + (IN CHAT MODE) SCROLLABLE CONVERSATION STREAM */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto custom-scrollbar py-2 space-y-4 px-1 ${
            isVoiceOnlyStage ? 'flex flex-col items-center justify-center' : ''
          }`}
        >
          {/* Procedural Particle Orb Stage ("Audio+data+code") */}
          <div className="relative flex flex-col items-center justify-center pt-1 pb-2 w-full">
            {!isVoiceOnlyStage && (
              <button
                type="button"
                onClick={() => setForceFullOrb((prev) => !prev)}
                title={isOrbCompact ? 'Expand Particle Orb' : 'Compact Particle Orb'}
                aria-label={isOrbCompact ? 'Expand Particle Orb' : 'Compact Particle Orb'}
                className="absolute right-1 top-1 p-1.5 rounded-xl bg-white/[0.10] hover:bg-white/[0.18] backdrop-blur-xl border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] text-white/85 hover:text-white text-[10px] font-mono flex items-center gap-1"
              >
                {isOrbCompact ? (
                  <>
                    <Maximize2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Expand Orb</span>
                  </>
                ) : (
                  <>
                    <Minimize2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Compact</span>
                  </>
                )}
              </button>
            )}

            <EdithParticleOrbCanvas
              state={effectiveOrbState}
              voiceState={voiceState}
              compact={isOrbCompact}
              audioEnergy={audioEnergy}
              liveAudioLevelRef={liveAudioLevelRef}
              isMuted={isVoiceMuted}
              statusSubtext={voiceDescriptor.subtitle}
              onClick={toggleVoiceInput}
            />

            {/* PROMINENT VOICE CORE CONTROL DECK */}
            <div
              className="mt-2 flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/55 backdrop-blur-2xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
              data-testid="edith-voice-control-deck"
            >
              {/* Primary Talk / Stop Listening Button */}
              <button
                type="button"
                onClick={toggleVoiceInput}
                data-testid="edith-primary-voice-btn"
                className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-semibold flex items-center gap-2 transition-all border ${
                  voiceState === 'LISTENING'
                    ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                    : voiceState === 'REQUESTING_PERMISSION' ||
                      voiceState === 'TRANSCRIBING'
                    ? 'bg-sky-500/35 text-white border-sky-300/60'
                    : 'bg-white/[0.14] hover:bg-white/[0.22] text-white border-white/25'
                }`}
              >
                {voiceState === 'LISTENING' ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />
                    <MicOff className="w-3.5 h-3.5" />
                    <span>Finish & Send Speech</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 text-sky-300" />
                    <span>
                      {voiceState === 'SPEAKING'
                        ? 'Interrupt & Speak'
                        : isVoiceSessionActive
                        ? 'Tap to Speak'
                        : 'Start Voice Conversation'}
                    </span>
                  </>
                )}
              </button>

              {/* Cancel Active Recording Button */}
              {voiceState === 'LISTENING' && (
                <button
                  type="button"
                  onClick={cancelVoiceRecording}
                  data-testid="edith-cancel-recording-btn"
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-mono text-xs text-slate-200 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}

              {/* Stop Speaking Button (Visible whenever EDITH is speaking) */}
              {voiceState === 'SPEAKING' && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    stopSpeakingOutput(true);
                  }}
                  data-testid="edith-stop-speaking-btn"
                  className="px-3 py-1.5 rounded-xl bg-rose-500/30 hover:bg-rose-500/45 border border-rose-300/50 font-mono text-xs text-rose-100 flex items-center gap-1.5 transition-all"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop Speaking</span>
                </button>
              )}

              {/* End Voice Session Button */}
              {(isVoiceSessionActive ||
                voiceState === 'LISTENING' ||
                voiceState === 'SPEAKING' ||
                voiceState === 'INTERRUPTED') && (
                <button
                  type="button"
                  onClick={handleEndVoiceSession}
                  data-testid="edith-end-voice-session-btn"
                  className="px-2.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-rose-500/30 border border-white/20 hover:border-rose-300/50 font-mono text-xs text-slate-200 hover:text-white flex items-center gap-1 transition-all"
                >
                  <PhoneOff className="w-3.5 h-3.5 text-rose-300" />
                  <span>End Voice</span>
                </button>
              )}
            </div>

            {/* VOICE-FIRST STAGE ACTIONS: PROMINENT "CHAT WITH EDITH" & "SAVED HISTORY" */}
            {isVoiceOnlyStage && (
              <div
                className="mt-4 flex flex-col items-center gap-3 w-full max-w-md px-3 animate-fade-in"
                data-testid="edith-voice-stage-actions"
              >
                <p className="font-serif text-sm sm:text-base text-slate-200/95 text-center leading-relaxed">
                  &ldquo;{voiceGreetingText}&rdquo;
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={handleOpenChatWithEdith}
                    data-testid="overlay-chat-with-edith-btn"
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-300 hover:from-sky-300 hover:to-cyan-200 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(56,189,248,0.45)] transition-all active:scale-95"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Chat with EDITH</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsHistoryDrawerOpen(true);
                    }}
                    data-testid="overlay-voice-history-btn"
                    className="px-4 py-2.5 rounded-2xl bg-white/[0.12] hover:bg-white/[0.20] backdrop-blur-xl border border-white/25 text-white font-mono text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <Clock className="w-4 h-4 text-sky-300" />
                    <span>Saved History ({conversations.length})</span>
                  </button>
                </div>
              </div>
            )}

            {/* LIVE / RECOGNIZED SPEECH TRANSCRIPT BANNER */}
            {(voiceState === 'LISTENING' ||
              voiceState === 'TRANSCRIBING' ||
              liveTranscript) && (
              <div
                className="w-full max-w-xl mt-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-900/75 backdrop-blur-2xl border border-amber-300/40 text-xs text-white shadow-lg space-y-1.5"
                data-testid="edith-live-transcript-card"
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-3 h-3 animate-pulse" />
                    {voiceState === 'TRANSCRIBING'
                      ? 'Transcribing Speech...'
                      : 'Live Microphone Transcript'}
                  </span>
                  <span>
                    {EDITH_LANGUAGE_OPTIONS.find((l) => l.id === voiceLanguage)
                      ?.shortLabel || 'EN / Hinglish'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/95 font-medium leading-relaxed">
                  {liveTranscript ||
                    'Listening for your voice… speak naturally into your microphone.'}
                </p>
                {liveTranscript && (
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEdithOverlayMode('chat');
                        setInputText(liveTranscript);
                        cancelVoiceRecording();
                        setTimeout(() => textareaRef.current?.focus(), 60);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono text-[11px] text-slate-200 flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit in Chat</span>
                    </button>
                    <button
                      type="button"
                      onClick={finishVoiceCaptureAndSend}
                      className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 font-mono text-[11px] text-slate-950 font-semibold flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send Now</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* SPOKEN RESPONSE INDICATOR BANNER */}
            {voiceState === 'SPEAKING' && spokenResponseSnippet && (
              <div
                className="w-full max-w-xl mt-2.5 px-3.5 py-2 rounded-2xl bg-sky-950/60 backdrop-blur-2xl border border-sky-300/40 text-xs text-sky-100 flex items-center justify-between gap-3"
                data-testid="edith-spoken-response-indicator"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Volume2 className="w-4 h-4 text-sky-300 shrink-0 animate-pulse" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-sky-300">
                      EDITH Speaking ({selectedVoice} · {speechRate}x)
                    </div>
                    <p className="text-xs text-white/90 truncate">
                      &ldquo;{spokenResponseSnippet}&rdquo;
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => stopSpeakingOutput(true)}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/45 border border-rose-300/50 font-mono text-[11px] text-rose-100 shrink-0"
                >
                  Stop
                </button>
              </div>
            )}

            {/* VOICE PERMISSION / ERROR RECOVERY BANNER */}
            {voiceState === 'ERROR' && voiceErrorMessage && (
              <div
                className="w-full max-w-xl mt-2.5 px-3.5 py-2.5 rounded-2xl bg-rose-950/65 backdrop-blur-2xl border border-rose-400/50 text-xs text-rose-100 space-y-2"
                data-testid="edith-voice-error-banner"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-200">
                        {voiceDescriptor.title}
                      </div>
                      <p className="text-xs text-rose-100/95 mt-0.5">
                        {voiceErrorMessage}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceErrorMessage(null);
                      dispatchVoiceEvent({ type: 'RESET_IDLE' });
                      setLifecycleState('IDLE');
                    }}
                    aria-label="Dismiss voice error"
                    className="text-rose-200 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={startVoiceCapture}
                    data-testid="edith-voice-retry-btn"
                    className="px-3 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/45 border border-rose-300/50 font-mono text-[11px] text-white flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry Microphone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceErrorMessage(null);
                      dispatchVoiceEvent({ type: 'RESET_IDLE' });
                      setLifecycleState('IDLE');
                      handleOpenChatWithEdith();
                      setTimeout(() => textareaRef.current?.focus(), 60);
                    }}
                    data-testid="edith-voice-fallback-text-btn"
                    className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-mono text-[11px] text-white"
                  >
                    Open Chat with EDITH Instead
                  </button>
                </div>
              </div>
            )}

            {/* Instant First-Open Greeting & Starter Prompts (ONLY in Chat Mode) */}
            {!isVoiceOnlyStage && !hasUserMessages && (
              <div className="max-w-xl mx-auto text-center space-y-3 mt-2 px-2">
                <p
                  className="font-serif text-base sm:text-lg text-white drop-shadow-xs tracking-tight"
                  data-testid="edith-instant-greeting"
                >
                  &ldquo;{instantGreeting}&rdquo;
                </p>

                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                  {[
                    {
                      label: '1,600m Pacing Plan',
                      prompt:
                        'Give me a lap-by-lap pacing and interval strategy to hit 5:30 in the 1,600m run.',
                    },
                    {
                      label: 'Teach Quadratic Equations',
                      prompt:
                        'Teach me Quadratic Equations and Discriminant from basics with a worked example.',
                    },
                    {
                      label: 'Explain Async/Await in JS',
                      prompt:
                        'Explain how Promises and async/await work in JavaScript with a clean code example.',
                    },
                    {
                      label: 'Today’s Tactical Priority',
                      prompt:
                        'Analyze my pending tasks and weak topics and give me a focused 2-hour execution plan.',
                    },
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendPrompt(chip.prompt)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.10] hover:bg-white/[0.18] backdrop-blur-xl border border-white/22 shadow-[inset_0_1px_1px_rgba(255,255,255,0.28)] text-xs text-white/95 hover:text-white transition-all"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Conversation Transcript (Rendered strictly when Chat Mode is active) */}
          {!isVoiceOnlyStage && (
          <div className="space-y-4 pb-2" data-testid="edith-messages-list">
            {visibleMessages.map((msg) => {
              const isUser = msg.role === 'user';
              const isStreamingMsg = msg.status === 'streaming';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[94%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm transition-all ${
                      isUser
                        ? 'bg-gradient-to-br from-sky-400/[0.25] via-white/[0.16] to-white/[0.08] backdrop-blur-2xl border border-sky-200/35 text-white rounded-br-xs shadow-[inset_0_1px_1px_rgba(255,255,255,0.40),0_8px_24px_rgba(0,0,0,0.18)]'
                        : msg.status === 'error'
                        ? 'bg-rose-950/55 backdrop-blur-2xl border border-rose-400/45 text-rose-100 rounded-bl-xs shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]'
                        : 'bg-gradient-to-br from-white/[0.16] via-white/[0.09] to-slate-900/[0.28] backdrop-blur-2xl border border-white/25 text-white rounded-bl-xs shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_12px_32px_rgba(0,0,0,0.22)]'
                    }`}
                  >
                    {isStreamingMsg && !msg.content ? (
                      <div className="flex items-center gap-2.5 py-1 text-xs font-mono text-sky-200">
                        <span className="w-2 h-2 rounded-full bg-sky-300 animate-ping" />
                        <span>
                          {tools.webSearch
                            ? 'Searching live web sources and synthesizing...'
                            : tools.thinkDeeper
                            ? 'Decomposing problem with deeper reasoning...'
                            : 'EDITH is responding...'}
                        </span>
                      </div>
                    ) : (
                      <EdithMarkdownRenderer
                        content={msg.content}
                        citations={msg.citations}
                        attachments={msg.attachments}
                        isUser={isUser}
                      />
                    )}

                    {/* Error Recovery Actions */}
                    {msg.status === 'error' && (
                      <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-rose-400/30">
                        <button
                          type="button"
                          onClick={() => {
                            if (lastFailedPrompt) {
                              handleSendPrompt(lastFailedPrompt);
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 border border-rose-300/40 text-xs font-mono text-rose-100 flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry Request</span>
                        </button>
                        {tools.thinkDeeper && (
                          <button
                            type="button"
                            onClick={() => {
                              setTools((prev) => ({
                                ...prev,
                                thinkDeeper: false,
                              }));
                              if (lastFailedPrompt) {
                                handleSendPrompt(lastFailedPrompt);
                              }
                            }}
                            className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/20 text-xs font-mono text-white"
                          >
                            Switch to Fast Mode
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Message Footer Metadata & Actions */}
                  <div className="flex flex-wrap items-center gap-2 mt-1 px-1 text-[10px] font-mono text-slate-200/80">
                    <span>
                      {isUser
                        ? `${profile.name || 'Rishi'}${
                            lastSpokenQuestion &&
                            msg.content === lastSpokenQuestion
                              ? ' (Spoken)'
                              : ''
                          }`
                        : 'E.D.I.T.H.'}
                    </span>
                    <span>·</span>
                    <span>
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>

                    {!isUser && msg.telemetry?.totalMs && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-0.5 text-slate-200/80">
                          <Clock className="w-2.5 h-2.5" />
                          {(msg.telemetry.totalMs / 1000).toFixed(1)}s
                        </span>
                      </>
                    )}

                    {/* Action buttons */}
                    {msg.content && !isStreamingMsg && (
                      <div className="flex items-center gap-1.5 ml-1">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="hover:text-white flex items-center gap-0.5 transition-colors"
                          title="Copy message"
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>

                        {isUser ? (
                          <button
                            type="button"
                            onClick={() => {
                              setInputText(msg.content);
                              textareaRef.current?.focus();
                            }}
                            className="hover:text-white flex items-center gap-0.5 transition-colors"
                            title="Edit and resend"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setIsVoiceMuted(false);
                                setTools((prev) => ({
                                  ...prev,
                                  voiceResponseEnabled: true,
                                }));
                                speakResponseText(msg.content);
                              }}
                              className="hover:text-sky-300 flex items-center gap-0.5 transition-colors"
                              title="Speak this response aloud"
                              data-testid="edith-speak-message-btn"
                            >
                              <Volume2 className="w-3 h-3" />
                              <span>Speak</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const lastUser = [...messages]
                                  .reverse()
                                  .find((m) => m.role === 'user');
                                if (lastUser) {
                                  handleSendPrompt(lastUser.content);
                                }
                              }}
                              className="hover:text-white flex items-center gap-0.5 transition-colors"
                              title="Regenerate response"
                            >
                              <RefreshCw className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleSendPrompt(
                                  'Continue and expand on the previous explanation with more detail or examples.'
                                )
                              }
                              className="hover:text-white flex items-center gap-0.5 transition-colors"
                              title="Continue / Expand answer"
                            >
                              <ArrowDownRight className="w-3 h-3" />
                              <span>Continue</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
          )}
        </div>

        {/* 3. BOTTOM LIQUID GLASS COMPOSER & INTEGRATED AI TOOLBAR (Rendered strictly when Chat Mode is active) */}
        {!isVoiceOnlyStage && (
        <div className="shrink-0 pt-2 space-y-2">
          {/* Attachment Error Banner */}
          {attachmentError && (
            <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-amber-500/20 backdrop-blur-xl border border-amber-300/45 text-xs text-amber-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{attachmentError}</span>
              </div>
              <button
                type="button"
                onClick={() => setAttachmentError(null)}
                className="text-amber-200 hover:text-white ml-2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Pending Attachments Preview Strip */}
          {pendingAttachments.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 px-1">
              {pendingAttachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 pl-2.5 pr-2 py-1 rounded-xl bg-white/[0.14] backdrop-blur-xl border border-white/25 text-xs text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                >
                  {att.kind === 'image' ? (
                    <ImageIcon className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  )}
                  <span className="truncate max-w-[160px] font-mono text-[11px]">
                    {att.name}
                  </span>
                  <span className="text-[10px] text-slate-300">
                    ({(att.sizeBytes / 1024).toFixed(0)}KB)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAttachments((prev) =>
                        prev.filter((item) => item.id !== att.id)
                      )
                    }
                    className="p-0.5 rounded hover:bg-white/20 text-slate-200 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Real AI Toolbar (Search Web, Think Deeper, Study Mode, Attach File) */}
          <div className="grid grid-cols-4 sm:flex sm:items-center gap-1 sm:gap-1.5 py-0.5">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTools((prev) => ({ ...prev, webSearch: !prev.webSearch }));
              }}
              data-testid="edith-tool-web-search"
              aria-pressed={tools.webSearch}
              className={`px-1.5 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-mono tracking-tight flex items-center justify-center gap-1 sm:gap-1.5 backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.26)] ${
                tools.webSearch
                  ? 'bg-sky-500/30 border-sky-300 text-white shadow-[0_0_16px_rgba(56,189,248,0.3)]'
                  : 'bg-white/[0.09] hover:bg-white/[0.16] border-white/22 text-white/90'
              }`}
            >
              <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-300 shrink-0" />
              <span className="whitespace-nowrap">Search web</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTools((prev) => ({
                  ...prev,
                  thinkDeeper: !prev.thinkDeeper,
                }));
              }}
              data-testid="edith-tool-think-deeper"
              aria-pressed={tools.thinkDeeper}
              className={`px-1.5 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-mono tracking-tight flex items-center justify-center gap-1 sm:gap-1.5 backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.26)] ${
                tools.thinkDeeper
                  ? 'bg-purple-500/30 border-purple-300 text-white shadow-[0_0_16px_rgba(192,132,252,0.3)]'
                  : 'bg-white/[0.09] hover:bg-white/[0.16] border-white/22 text-white/90'
              }`}
            >
              <Cpu className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-300 shrink-0" />
              <span className="whitespace-nowrap">Think deeper</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTools((prev) => ({ ...prev, studyMode: !prev.studyMode }));
              }}
              data-testid="edith-tool-study-mode"
              aria-pressed={tools.studyMode}
              className={`px-1.5 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-mono tracking-tight flex items-center justify-center gap-1 sm:gap-1.5 backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.26)] ${
                tools.studyMode
                  ? 'bg-emerald-500/30 border-emerald-300 text-white shadow-[0_0_16px_rgba(52,211,153,0.3)]'
                  : 'bg-white/[0.09] hover:bg-white/[0.16] border-white/22 text-white/90'
              }`}
            >
              <GraduationCap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
              <span className="whitespace-nowrap">Study mode</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                fileInputRef.current?.click();
              }}
              data-testid="edith-tool-attach-file"
              className={`px-1.5 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-mono tracking-tight flex items-center justify-center gap-1 sm:gap-1.5 backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.26)] ${
                pendingAttachments.length > 0
                  ? 'bg-amber-500/30 border-amber-300 text-white'
                  : 'bg-white/[0.09] hover:bg-white/[0.16] border-white/22 text-white/90'
              }`}
            >
              <Paperclip className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
              <span className="whitespace-nowrap">Attach file</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.md,.csv,.json,.ts,.tsx,.js,.py"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Multiline Liquid Glass Input Composer (Always Available Text Fallback) */}
          <div className="flex items-center gap-2 p-2 rounded-2xl bg-gradient-to-b from-white/[0.16] to-white/[0.08] backdrop-blur-2xl border border-white/28 focus-within:border-white/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.38),0_14px_36px_rgba(0,0,0,0.26)]">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendPrompt();
                }
              }}
              placeholder={
                voiceState === 'LISTENING'
                  ? 'Listening… speak naturally or type here'
                  : tools.studyMode
                  ? 'Ask a concept or math problem...'
                  : 'Ask EDITH anything (or tap Mic to speak)...'
              }
              aria-label="Message EDITH"
              data-testid="edith-composer-input"
              className="flex-1 max-h-32 min-h-[36px] bg-transparent border-0 px-2.5 py-2 text-xs sm:text-sm text-white placeholder-white/60 focus:outline-none resize-none leading-normal"
            />

            {/* Voice Input Mic Button */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={
                voiceState === 'LISTENING'
                  ? 'Finish & Send Speech'
                  : 'Voice Input (English / Hindi / Hinglish)'
              }
              aria-label={
                voiceState === 'LISTENING'
                  ? 'Finish and Send Speech'
                  : 'Activate Voice Input'
              }
              data-testid="edith-composer-mic-btn"
              className={`p-2.5 rounded-xl transition-all shrink-0 border ${
                voiceState === 'LISTENING'
                  ? 'bg-amber-400 border-amber-200 text-slate-950 animate-pulse'
                  : 'bg-white/[0.10] hover:bg-white/[0.18] border-white/22 text-white/90 hover:text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
              }`}
            >
              {voiceState === 'LISTENING' ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            {/* Send or Stop Button */}
            {isGenerating ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                data-testid="edith-stop-btn"
                title="Stop generating"
                className="px-3.5 py-2.5 rounded-xl bg-rose-500/90 hover:bg-rose-400 border border-rose-300/60 text-white text-xs font-mono font-semibold flex items-center gap-1.5 shrink-0 transition-all shadow-md"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!inputText.trim() && pendingAttachments.length === 0}
                onClick={() => handleSendPrompt()}
                data-testid="edith-send-btn"
                className="px-4 py-2.5 rounded-xl bg-white/95 hover:bg-white disabled:bg-white/[0.12] disabled:text-white/45 disabled:border-white/15 border border-white text-slate-950 text-xs font-mono font-bold flex items-center gap-1.5 shrink-0 transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_14px_rgba(0,0,0,0.18)] active:scale-95"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Persistent Conversation History Drawer */}
      <ConversationDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
      />
    </div>
  );
};
