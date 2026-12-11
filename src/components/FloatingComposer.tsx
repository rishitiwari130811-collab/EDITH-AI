import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Paperclip, Sparkles, X } from 'lucide-react';
import { sounds } from '../data/initialData';

interface FloatingComposerProps {
  onSend: (message: string) => Promise<void> | void;
  isProcessing: boolean;
  isListening: boolean;
  onListeningChange?: (listening: boolean) => void;
  placeholder?: string;
  className?: string;
  onFocusChange?: (focused: boolean) => void;
}

export const FloatingComposer: React.FC<FloatingComposerProps> = ({
  onSend,
  isProcessing,
  isListening,
  onListeningChange,
  placeholder = "Talk with E.D.I.T.H.…",
  className = '',
  onFocusChange,
}) => {
  const [text, setText] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          onListeningChange?.(true);
        };

        recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          if (currentTranscript) {
            setText(currentTranscript);
          }
        };

        recognition.onerror = () => {
          onListeningChange?.(false);
        };

        recognition.onend = () => {
          onListeningChange?.(false);
        };

        recognitionRef.current = recognition;
      } catch {
        // Speech API initialization handled gracefully
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [onListeningChange]);

  const toggleMic = () => {
    sounds.playClick();
    if (!recognitionRef.current) {
      // Fallback hint if speech recognition is unsupported in iframe/environment
      setText((prev) => (prev ? prev + ' ' : '') + 'Hey EDITH');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      onListeningChange?.(false);
    } else {
      try {
        recognitionRef.current.start();
      } catch {
        recognitionRef.current.stop();
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch {
            onListeningChange?.(false);
          }
        }, 150);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isProcessing) return;

    const message = text.trim();
    setText('');
    setAttachmentName(null);
    onSend(message);
  };

  const handleAttach = () => {
    sounds.playClick();
    if (attachmentName) {
      setAttachmentName(null);
    } else {
      setAttachmentName('NDA_Mathematics_Notes.pdf');
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Attachment Pill if active */}
      {attachmentName && (
        <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-xs text-cyan-300 w-fit backdrop-blur-md animate-in fade-in slide-in-from-bottom-1">
          <div className="flex items-center space-x-1.5">
            <Paperclip className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono text-[11px]">{attachmentName}</span>
          </div>
          <button
            type="button"
            onClick={() => setAttachmentName(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Floating 3D Glass Composer Container */}
      <form
        onSubmit={handleSubmit}
        className={`relative flex items-center p-1.5 sm:p-2 rounded-2xl sm:rounded-3xl border transition-all duration-300 ${
          isListening
            ? 'bg-slate-950/90 border-amber-400/60 shadow-[0_0_30px_rgba(245,158,11,0.25)]'
            : isProcessing
            ? 'bg-slate-950/90 border-cyan-400/50 shadow-[0_0_30px_rgba(6,182,212,0.2)]'
            : 'bg-slate-950/80 hover:bg-slate-950/90 border-cyan-500/25 focus-within:border-cyan-400/60 shadow-[0_12px_35px_rgba(0,0,0,0.45),0_0_20px_rgba(6,182,212,0.08)]'
        } backdrop-blur-2xl`}
      >
        {/* Subtle Ambient Reflection Behind Input */}
        <div className="absolute inset-0 rounded-2xl sm:rounded-3xl pointer-events-none bg-gradient-to-r from-cyan-500/[0.04] via-transparent to-amber-500/[0.04]" />

        {/* Action: Minimal Attachment Control */}
        <button
          type="button"
          onClick={handleAttach}
          title={attachmentName ? 'Remove context reference' : 'Attach context reference'}
          className={`p-2 rounded-xl text-slate-400 hover:text-cyan-300 transition-colors shrink-0 ${
            attachmentName ? 'text-cyan-400 bg-cyan-950/50' : ''
          }`}
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Input Text Area */}
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => onFocusChange?.(true)}
          onBlur={() => onFocusChange?.(false)}
          placeholder={isListening ? 'Listening… speak naturally' : placeholder}
          className="flex-1 min-w-0 bg-transparent border-0 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0 font-sans"
        />

        {/* Action: Voice Input Microphone Toggle */}
        <button
          type="button"
          onClick={toggleMic}
          title={isListening ? 'Stop listening' : 'Speak to E.D.I.T.H.'}
          className={`p-2 rounded-xl transition-all shrink-0 ${
            isListening
              ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-pulse'
              : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-900/60'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Action: Visually Distinctive Luminous Send Button */}
        <button
          type="submit"
          disabled={!text.trim() || isProcessing}
          className={`ml-1 px-3.5 sm:px-4 py-2 rounded-xl sm:rounded-2xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-md shrink-0 active:scale-95 ${
            text.trim() && !isProcessing
              ? 'bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)] cursor-pointer'
              : 'bg-slate-800/60 text-slate-500 border border-slate-700/50 cursor-not-allowed opacity-45'
          }`}
        >
          <span className="hidden sm:inline font-mono">Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
