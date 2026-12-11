import {
  EdithAttachment,
  EdithClassifiedError,
  EdithLifecycleState,
  EdithTelemetry,
  EdithToolConfig,
  EdithWebCitation,
  buildCompactConversationContext,
  classifyEdithError,
  normalizeWebCitations,
  validateEdithAttachment,
} from '../utils/edithEngine';

export interface EdithStreamRequest {
  userMessage: string;
  conversationMessages: Array<{ role: 'user' | 'assistant'; content: string }>;
  tools: EdithToolConfig;
  attachments?: EdithAttachment[];
  userName?: string;
  language?: string;
  background?: string;
  activeTabContext?: string;
  topic?: string;
  subject?: string;
  memories?: any[];
  weakTopics?: any[];
  activeGoals?: any[];
  attachedDocument?: { title?: string; filename?: string; text?: string } | null;
  signal?: AbortSignal;
  onStatus?: (state: EdithLifecycleState, toolsUsed: string[]) => void;
  onDelta?: (deltaText: string, accumulatedText: string, firstTokenMs?: number) => void;
  onCitations?: (citations: EdithWebCitation[]) => void;
}

export interface EdithStreamResult {
  text: string;
  citations: EdithWebCitation[];
  telemetry: EdithTelemetry;
}

/**
 * Reads a browser File into a validated EdithAttachment with base64 or extracted text
 */
export async function readAttachmentFile(file: File): Promise<{
  attachment?: EdithAttachment;
  error?: string;
}> {
  const validation = validateEdithAttachment({
    name: file.name,
    type: file.type,
    size: file.size,
  });

  if (!validation.valid || !validation.kind) {
    return { error: validation.error || 'Unsupported file.' };
  }

  const id = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const mimeType = validation.normalizedMimeType || file.type || 'application/octet-stream';

  if (validation.kind === 'image' || validation.kind === 'pdf') {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Failed to read file "${file.name}"`));
      reader.readAsDataURL(file);
    });

    const commaIndex = dataUrl.indexOf(',');
    const base64Data = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;

    return {
      attachment: {
        id,
        name: file.name,
        mimeType,
        sizeBytes: file.size,
        kind: validation.kind,
        dataUrl: validation.kind === 'image' ? dataUrl : undefined,
        base64Data,
        previewSnippet:
          validation.kind === 'pdf'
            ? `PDF Document (${(file.size / 1024).toFixed(1)} KB)`
            : `Image (${(file.size / 1024).toFixed(1)} KB)`,
      },
    };
  }

  // Text or code file
  const textContent = await file.text();
  return {
    attachment: {
      id,
      name: file.name,
      mimeType,
      sizeBytes: file.size,
      kind: validation.kind,
      extractedText: textContent.slice(0, 30000),
      previewSnippet: textContent.replace(/\s+/g, ' ').trim().slice(0, 140),
    },
  };
}

/**
 * Streams an AI response from the backend /api/edith/stream SSE endpoint with clean fallback
 */
export async function streamEdithResponse(req: EdithStreamRequest): Promise<EdithStreamResult> {
  const { recentTurns, earlierSummary } = buildCompactConversationContext(
    req.conversationMessages,
    10
  );

  const payload = {
    userMessage: req.userMessage,
    chatHistory: recentTurns,
    earlierSummary,
    tools: req.tools,
    attachments: (req.attachments || []).map((a) => ({
      id: a.id,
      name: a.name,
      mimeType: a.mimeType,
      sizeBytes: a.sizeBytes,
      kind: a.kind,
      base64Data: a.base64Data,
      extractedText: a.extractedText,
    })),
    userName: req.userName || 'Rishi',
    language: req.language || 'English',
    background: req.background || 'Commerce',
    activeTabContext: req.activeTabContext || 'mission_control',
    topic: req.topic,
    subject: req.subject,
    mode: req.tools.studyMode ? 'study_mode' : 'free_time',
    memories: req.memories || [],
    weakTopics: req.weakTopics || [],
    activeGoals: req.activeGoals || [],
    attachedDocument: req.attachedDocument || null,
  };

  const startMs = Date.now();
  let accumulatedText = '';
  let citations: EdithWebCitation[] = [];
  let telemetry: EdithTelemetry = {
    toolsUsed: [],
    source: 'gemini',
  };

  const response = await fetch('/api/edith/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
    signal: req.signal,
  });

  if (!response.ok) {
    throw classifyEdithError(new Error(`Server responded with ${response.status}`), response.status);
  }

  if (!response.body) {
    // Fallback to JSON endpoint if ReadableStream is unavailable
    const fallbackRes = await fetch('/api/edith/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: req.signal,
    });
    const data = await fallbackRes.json();
    const text = data.text || '';
    const normCitations = normalizeWebCitations(data.groundingChunks || []);
    req.onDelta?.(text, text, Date.now() - startMs);
    if (normCitations.length > 0) req.onCitations?.(normCitations);
    return {
      text,
      citations: normCitations,
      telemetry: data.telemetry || {
        totalMs: Date.now() - startMs,
        toolsUsed: [],
        source: data.source === 'gemini' ? 'gemini' : 'fallback',
      },
    };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() || '';

    for (const block of blocks) {
      if (!block.trim()) continue;
      const lines = block.split('\n');
      let eventType = 'message';
      let dataStr = '';

      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataStr += line.slice(5).trim();
        }
      }

      if (!dataStr) continue;
      try {
        const parsed = JSON.parse(dataStr);
        if (eventType === 'status') {
          req.onStatus?.(parsed.state || 'THINKING', parsed.toolsUsed || []);
        } else if (eventType === 'delta') {
          const piece = parsed.text || '';
          if (piece) {
            accumulatedText += piece;
            req.onDelta?.(piece, accumulatedText, parsed.firstTokenMs);
          }
        } else if (eventType === 'citations') {
          citations = normalizeWebCitations(parsed.groundingChunks || []);
          if (citations.length > 0) {
            req.onCitations?.(citations);
          }
        } else if (eventType === 'done') {
          if (parsed.text && !accumulatedText) {
            accumulatedText = parsed.text;
          }
          if (parsed.telemetry) {
            telemetry = parsed.telemetry;
          }
        }
      } catch {
        // Ignore malformed SSE frame
      }
    }
  }

  return {
    text: accumulatedText.trim(),
    citations,
    telemetry,
  };
}

export interface EdithTranscribeResult {
  transcript: string;
  source: 'gemini' | 'fallback' | 'unavailable';
  latencyMs?: number;
  error?: string;
}

/**
 * Converts a recorded audio Blob into base64 and requests transcription from /api/edith/transcribe
 */
export async function transcribeEdithAudio(params: {
  audioBlob: Blob;
  language?: string;
  signal?: AbortSignal;
}): Promise<EdithTranscribeResult> {
  const { audioBlob, language = 'en-IN', signal } = params;
  if (!audioBlob || audioBlob.size === 0) {
    return { transcript: '', source: 'unavailable', error: 'Empty audio recording.' };
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read recorded audio blob.'));
    reader.readAsDataURL(audioBlob);
  });

  const commaIdx = dataUrl.indexOf(',');
  const audioBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;

  const res = await fetch('/api/edith/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64,
      mimeType: audioBlob.type || 'audio/webm',
      language,
    }),
    signal,
  });

  if (!res.ok) {
    return {
      transcript: '',
      source: 'fallback',
      error: `Transcription service returned ${res.status}`,
    };
  }

  const data = await res.json();
  return {
    transcript: typeof data.transcript === 'string' ? data.transcript.trim() : '',
    source: data.source || 'gemini',
    latencyMs: data.latencyMs,
    error: data.error,
  };
}

export interface EdithTtsResult {
  audioBase64?: string;
  mimeType?: string;
  fallbackToBrowserTts: boolean;
  source: 'gemini' | 'browser_fallback';
  latencyMs?: number;
}

/**
 * Requests natural speech audio from /api/edith/tts (Gemini TTS with seamless browser fallback)
 */
export async function synthesizeEdithSpeech(params: {
  text: string;
  voiceName?: string;
  signal?: AbortSignal;
}): Promise<EdithTtsResult> {
  const { text, voiceName = 'Kore', signal } = params;
  try {
    const res = await fetch('/api/edith/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceName }),
      signal,
    });

    if (!res.ok) {
      return { fallbackToBrowserTts: true, source: 'browser_fallback' };
    }

    const data = await res.json();
    if (data && data.audioBase64) {
      return {
        audioBase64: data.audioBase64,
        mimeType: data.mimeType || 'audio/wav',
        fallbackToBrowserTts: false,
        source: 'gemini',
        latencyMs: data.latencyMs,
      };
    }
  } catch {
    // Network or abort error -> fallback to browser TTS unless aborted
  }

  return { fallbackToBrowserTts: true, source: 'browser_fallback' };
}

export type { EdithClassifiedError };

