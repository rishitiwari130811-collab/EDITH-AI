export type EdithLifecycleState =
  | 'IDLE'
  | 'ACTIVATING'
  | 'LISTENING'
  | 'SUBMITTING'
  | 'SEARCHING'
  | 'THINKING'
  | 'RESPONDING'
  | 'SPEAKING'
  | 'SUCCESS'
  | 'ERROR'
  | 'CLOSING';

export interface EdithToolConfig {
  webSearch: boolean;
  thinkDeeper: boolean;
  studyMode: boolean;
  voiceResponseEnabled: boolean;
}

export interface EdithAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: 'image' | 'text' | 'pdf' | 'code';
  dataUrl?: string;
  base64Data?: string;
  extractedText?: string;
  previewSnippet?: string;
}

export interface EdithWebCitation {
  title: string;
  uri: string;
  domain: string;
  snippet?: string;
}

export type EdithErrorCategory =
  | 'network'
  | 'auth'
  | 'rate_limit'
  | 'timeout'
  | 'cancelled'
  | 'validation'
  | 'server';

export interface EdithClassifiedError {
  category: EdithErrorCategory;
  title: string;
  message: string;
  retryable: boolean;
}

export interface EdithTelemetry {
  firstTokenMs?: number;
  totalMs?: number;
  model?: string;
  toolsUsed: string[];
  source: 'gemini' | 'fallback';
}

export interface CompactHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

/**
 * Section 4: Instant First-Open Greeting (zero network wait)
 */
export function getEdithInstantGreeting(options: {
  userName?: string | null;
  hasExistingUserMessages: boolean;
}): string {
  const cleanName = (options.userName || '').trim();
  if (options.hasExistingUserMessages) {
    return 'EDITH here. Ready when you are.';
  }
  if (cleanName && cleanName.toLowerCase() !== 'cadet' && cleanName.toLowerCase() !== 'user') {
    return `Hello, ${cleanName}. EDITH here. Systems are online. What are we working on today?`;
  }
  return 'Hello. EDITH here. Systems are online. What are we working on today?';
}

/**
 * Section 5.6: Context Management & History Compaction
 */
export function buildCompactConversationContext(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  maxRecentTurns: number = 10,
  maxCharsPerTurn: number = 2400
): {
  recentTurns: CompactHistoryTurn[];
  earlierSummary: string | null;
} {
  const valid = messages.filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0);
  if (valid.length <= maxRecentTurns) {
    return {
      recentTurns: valid.map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.content.slice(0, maxCharsPerTurn),
      })),
      earlierSummary: null,
    };
  }

  const earlier = valid.slice(0, valid.length - maxRecentTurns);
  const recent = valid.slice(valid.length - maxRecentTurns);

  const summaryBullets = earlier
    .slice(-8)
    .map((m) => {
      const speaker = m.role === 'user' ? 'User' : 'EDITH';
      const snippet = m.content.replace(/\s+/g, ' ').trim().slice(0, 140);
      return `- ${speaker}: ${snippet}${m.content.length > 140 ? '...' : ''}`;
    })
    .join('\n');

  return {
    recentTurns: recent.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.content.slice(0, maxCharsPerTurn),
    })),
    earlierSummary: `Earlier conversation context (${earlier.length} messages compacted):\n${summaryBullets}`,
  };
}

/**
 * Section 7.4: File Attachment Validation
 */
const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024; // 8 MB

export function validateEdithAttachment(file: {
  name: string;
  type: string;
  size: number;
}): {
  valid: boolean;
  error?: string;
  kind?: EdithAttachment['kind'];
  normalizedMimeType?: string;
} {
  if (!file || !file.name) {
    return { valid: false, error: 'Invalid file selection.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: `File "${file.name}" is empty.` };
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File "${file.name}" (${mb} MB) exceeds the 8 MB limit.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  if (
    mime.startsWith('image/') ||
    /\.(png|jpg|jpeg|webp|gif)$/i.test(lowerName)
  ) {
    return {
      valid: true,
      kind: 'image',
      normalizedMimeType: mime || 'image/png',
    };
  }

  if (mime === 'application/pdf' || lowerName.endsWith('.pdf')) {
    return {
      valid: true,
      kind: 'pdf',
      normalizedMimeType: 'application/pdf',
    };
  }

  if (
    /\.(ts|tsx|js|jsx|py|java|cpp|c|cs|go|rs|html|css|sql|sh|yaml|yml|json)$/i.test(lowerName)
  ) {
    return {
      valid: true,
      kind: 'code',
      normalizedMimeType: 'text/plain',
    };
  }

  if (
    mime.startsWith('text/') ||
    /\.(txt|md|markdown|csv|log)$/i.test(lowerName)
  ) {
    return {
      valid: true,
      kind: 'text',
      normalizedMimeType: mime || 'text/plain',
    };
  }

  return {
    valid: false,
    error: `Unsupported file type for "${file.name}". Supported: PNG, JPG, WEBP, PDF, TXT, MD, CSV, JSON, and code files.`,
  };
}

/**
 * Extract domain cleanly from URL for Web Search citation cards
 */
export function extractDomainFromUri(uri: string): string {
  try {
    const parsed = new URL(uri);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'web.source';
  }
}

/**
 * Deduplicate and normalize grounding citations from Gemini response
 */
export function normalizeWebCitations(rawChunks: any[]): EdithWebCitation[] {
  if (!Array.isArray(rawChunks)) return [];
  const seen = new Set<string>();
  const citations: EdithWebCitation[] = [];

  for (const chunk of rawChunks) {
    const web = chunk?.web || chunk;
    const uri = typeof web?.uri === 'string' ? web.uri.trim() : '';
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    const title =
      typeof web?.title === 'string' && web.title.trim()
        ? web.title.trim()
        : extractDomainFromUri(uri);
    citations.push({
      title,
      uri,
      domain: extractDomainFromUri(uri),
      snippet: typeof web?.snippet === 'string' ? web.snippet : undefined,
    });
  }

  return citations.slice(0, 8);
}

/**
 * Section 5.8: Classify errors into structured, actionable categories
 */
export function classifyEdithError(err: unknown, statusCode?: number): EdithClassifiedError {
  const msg = err instanceof Error ? err.message : String(err || 'Unknown error');
  const lower = msg.toLowerCase();

  if (lower.includes('abort') || lower.includes('cancelled') || lower.includes('canceled')) {
    return {
      category: 'cancelled',
      title: 'Generation Stopped',
      message: 'Response generation was cancelled at your request.',
      retryable: true,
    };
  }

  if (statusCode === 401 || statusCode === 403 || lower.includes('api key') || lower.includes('unauthenticated')) {
    return {
      category: 'auth',
      title: 'Model Provider Authentication Issue',
      message: 'GEMINI_API_KEY is missing or unauthorized on the server. Check server configuration.',
      retryable: false,
    };
  }

  if (statusCode === 429 || lower.includes('quota') || lower.includes('rate limit') || lower.includes('429')) {
    return {
      category: 'rate_limit',
      title: 'Rate Limit Reached',
      message: 'The AI model provider is temporarily rate-limiting requests. Wait a moment and retry.',
      retryable: true,
    };
  }

  if (lower.includes('timeout') || lower.includes('exceeded') || statusCode === 504) {
    return {
      category: 'timeout',
      title: 'Request Timed Out',
      message: 'The model took too long to respond. Try again or disable Think Deeper for a faster reply.',
      retryable: true,
    };
  }

  if (lower.includes('failed to fetch') || lower.includes('network') || lower.includes('offline')) {
    return {
      category: 'network',
      title: 'Network Connection Interrupted',
      message: 'Unable to reach the EDITH backend server. Verify your connection and retry.',
      retryable: true,
    };
  }

  return {
    category: 'server',
    title: 'Response Interruption',
    message: msg || 'An unexpected error occurred while processing your request.',
    retryable: true,
  };
}

/**
 * Section 3: Procedural Particle & Filament Orb Mathematics ("Audio+data+code" Reference)
 * Computes 3D parametric point + radial spike displacement for a given ribbon contour and angle.
 * Morphs smoothly between the 4 signature formations seen in the user's attached video:
 *   0: Nested Toroidal / Orbital Rings
 *   1: Folded Origami / Lotus Ribbon Waves
 *   2: 5/6-Pointed Star / Rosette Harmonic Mesh
 *   3: Faceted Diamond / Biconic Axial Spire with Radial Data Spikes
 */
export interface OrbVertexResult {
  x: number;
  y: number;
  z: number;
  spike: number;
  alpha: number;
}

export function computeOrbFilamentVertex(
  theta: number, // 0 .. 2*PI
  layerNorm: number, // 0 .. 1 across the ~42 nested contour filaments
  timeSec: number,
  state: EdithLifecycleState,
  audioEnergy: number = 0
): OrbVertexResult {
  // Speed & energy multipliers by lifecycle state
  let speed = 1.0;
  let spikeIntensity = 0.08;
  let harmonicTwist = 1.0;

  switch (state) {
    case 'ACTIVATING':
      speed = 1.8;
      spikeIntensity = 0.14;
      break;
    case 'LISTENING':
      speed = 1.35;
      spikeIntensity = 0.22 + audioEnergy * 0.35;
      break;
    case 'SEARCHING':
      speed = 2.1;
      spikeIntensity = 0.26;
      harmonicTwist = 1.45;
      break;
    case 'THINKING':
    case 'SUBMITTING':
      speed = 1.65;
      spikeIntensity = 0.18;
      harmonicTwist = 1.3;
      break;
    case 'RESPONDING':
    case 'SPEAKING':
      speed = 1.4;
      spikeIntensity = 0.2 + audioEnergy * 0.25;
      harmonicTwist = 1.15;
      break;
    case 'ERROR':
      speed = 0.6;
      spikeIntensity = 0.32;
      break;
    default:
      speed = 0.85;
      spikeIntensity = 0.07;
      break;
  }

  const t = timeSec * speed;
  // Cycle smoothly across the 4 formations (each phase lasts ~3.8s, matching the 16s reference video)
  const cyclePos = (t * 0.26) % 4;
  const formIndex = Math.floor(cyclePos);
  const frac = cyclePos - formIndex;
  // Smoothstep interpolation
  const blend = frac * frac * (3 - 2 * frac);

  const phaseOffset = layerNorm * Math.PI * 1.65 * harmonicTwist;
  const layerRadius = 0.38 + 0.62 * Math.sin(layerNorm * Math.PI * 0.85 + 0.2);

  const evalFormation = (fIdx: number): [number, number, number] => {
    const mode = fIdx % 4;
    if (mode === 0) {
      // Formation 0: Nested Toroidal /Eccentric Orbital Loops (Video 0:00 - 0:01 & 0:10 - 0:12)
      const ecc = 0.18 * Math.sin(layerNorm * Math.PI * 2 + t * 0.7);
      const r = layerRadius * (1 + 0.14 * Math.cos(2 * theta + phaseOffset));
      const x = r * Math.cos(theta) + ecc * Math.cos(t * 0.5 + layerNorm * 3);
      const y = r * Math.sin(theta) + ecc * Math.sin(t * 0.5 + layerNorm * 3);
      const z = 0.45 * Math.sin(theta + phaseOffset + t * 0.4) * (0.4 + 0.6 * layerNorm);
      return [x, y, z];
    }
    if (mode === 1) {
      // Formation 1: Folded Origami / Lotus Ribbon Waves (Video 0:02 - 0:03 & 0:08 - 0:09)
      const lotusWave =
        0.34 * Math.sin(3 * theta + phaseOffset * 0.8 - t * 0.9) +
        0.18 * Math.cos(5 * theta - phaseOffset);
      const r = layerRadius * (0.78 + lotusWave);
      const x = r * Math.cos(theta + 0.22 * Math.sin(layerNorm * 4));
      const y =
        r * Math.sin(theta) * 0.75 +
        0.28 * Math.abs(Math.cos(2.5 * theta + phaseOffset)) -
        0.12;
      const z = 0.55 * Math.cos(3 * theta + phaseOffset + t * 0.6);
      return [x, y, z];
    }
    if (mode === 2) {
      // Formation 2: 5/6-Lobe Star / Rosette Harmonic Mesh (Video 0:04 - 0:07 & 0:16)
      const lobes = 5;
      const starEnv = 0.52 + 0.48 * Math.cos(lobes * theta + phaseOffset * 0.7 + t * 0.5);
      const sharp = Math.sign(Math.cos(lobes * theta + phaseOffset)) *
        Math.pow(Math.abs(Math.cos(lobes * theta + phaseOffset)), 0.55);
      const r = layerRadius * (0.62 + 0.46 * starEnv + 0.12 * sharp);
      const x = r * Math.cos(theta + layerNorm * 0.45);
      const y = r * Math.sin(theta + layerNorm * 0.45);
      const z = 0.6 * Math.sin(lobes * theta - phaseOffset + t * 0.8);
      return [x, y, z];
    }
    // Formation 3: Diamond / Biconic Axial Spire with Sharp Poles (Video 0:13 - 0:15)
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    // Superellipse / diamond envelope |cos|^p + |sin|^p
    const diamondR =
      layerRadius /
      Math.pow(Math.pow(Math.abs(cosT), 1.35) + Math.pow(Math.abs(sinT), 1.35) + 0.08, 0.68);
    const twist = 0.35 * Math.sin(2 * theta + phaseOffset + t);
    const x = diamondR * cosT * (0.65 + 0.35 * Math.cos(phaseOffset));
    const y = diamondR * sinT * (0.85 + 0.25 * Math.sin(layerNorm * Math.PI));
    const z = 0.65 * twist;
    return [x, y, z];
  };

  const [x0, y0, z0] = evalFormation(formIndex);
  const [x1, y1, z1] = evalFormation(formIndex + 1);

  let x = x0 + (x1 - x0) * blend;
  let y = y0 + (y1 - y0) * blend;
  const z = z0 + (z1 - z0) * blend;

  // High-frequency radial data/audio spikes (seen along the outer rim in Frames 2, 10, 14, 15, 16)
  const spikeSeed = Math.sin(theta * 29 + t * 4.5 + layerNorm * 19) *
    Math.cos(theta * 17 - t * 3.2 + layerNorm * 11);
  const spike =
    spikeSeed > 0.78 && layerNorm > 0.55
      ? (spikeSeed - 0.78) * 4.5 * spikeIntensity * (0.5 + layerNorm)
      : 0;

  if (spike > 0) {
    const len = Math.hypot(x, y) || 1;
    x += (x / len) * spike;
    y += (y / len) * spike;
  }

  // Slow 3D pitch/yaw rotation
  const rotY = t * 0.28;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const rx = x * cosY + z * sinY;
  const rz = -x * sinY + z * cosY;

  const alpha = Math.max(0.08, Math.min(0.92, 0.18 + (rz + 0.8) * 0.32 + (1 - layerNorm) * 0.15));

  return {
    x: rx,
    y,
    z: rz,
    spike,
    alpha,
  };
}

export type EdithOverlayViewMode = 'voice' | 'chat';

export interface MinimalConversationMeta {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  mode: string;
  messageCount: number;
}

export interface MinimalConversationMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  status?: 'sending' | 'sent' | 'received' | 'error' | 'streaming' | 'cancelled';
  [key: string]: any;
}

const DEFAULT_CONVERSATION_TITLES = new Set([
  'new chat',
  'new conversation',
  'tactical sync & nda i 2027 strategy',
  'untitled chat',
  'voice session',
]);

export function isDefaultConversationTitle(title: string): boolean {
  const normalized = (title || '').trim().toLowerCase();
  return !normalized || DEFAULT_CONVERSATION_TITLES.has(normalized);
}

/**
 * Derives a concise, human-readable conversation title from the user's first prompt
 * if the conversation currently has a generic default title.
 */
export function deriveConversationTitleFromMessage(
  currentTitle: string,
  userMessageContent: string,
  existingUserMessageCount: number = 0
): string {
  if (existingUserMessageCount > 0 && !isDefaultConversationTitle(currentTitle)) {
    return currentTitle;
  }
  if (!isDefaultConversationTitle(currentTitle)) {
    return currentTitle;
  }
  const cleaned = (userMessageContent || '')
    .replace(/\s+/g, ' ')
    .replace(/^[#>*\-\s]+/, '')
    .trim();
  if (!cleaned) {
    return currentTitle || 'New Chat';
  }
  if (cleaned.length <= 42) {
    return cleaned;
  }
  return `${cleaned.slice(0, 42)}...`;
}

/**
 * Pure state-transition helper that archives the previous conversation to History
 * (if it contains any user messages or custom title) and initializes a brand-new
 * conversation session so every new chat starts clean while preserving history.
 */
export function archiveAndStartNewConversation(params: {
  conversations: MinimalConversationMeta[];
  allMessages: Record<string, MinimalConversationMessage[]>;
  currentConversationId: string;
  userName?: string | null;
  mode?: string;
  customTitle?: string;
  nowMs?: number;
}): {
  conversations: MinimalConversationMeta[];
  allMessages: Record<string, MinimalConversationMessage[]>;
  currentConversationId: string;
  archivedConversationId: string | null;
  createdNew: boolean;
} {
  const {
    conversations,
    allMessages,
    currentConversationId,
    userName,
    mode = 'free_time',
    customTitle,
    nowMs = Date.now(),
  } = params;

  const currentMessages = allMessages[currentConversationId] || [];
  const userMessages = currentMessages.filter((m) => m.role === 'user' && m.content.trim().length > 0);
  const hasRealConversation = userMessages.length > 0;

  // If the current session already has 0 user messages and no custom title was requested,
  // reuse this clean session so we don't spam empty "New Chat" entries in History.
  if (!hasRealConversation && !customTitle && conversations.some((c) => c.id === currentConversationId)) {
    return {
      conversations,
      allMessages,
      currentConversationId,
      archivedConversationId: null,
      createdNew: false,
    };
  }

  const nowIso = new Date(nowMs).toISOString();
  const firstUserPrompt = userMessages[0]?.content || '';

  // Ensure the previous active conversation has an accurate title and message count in History
  const updatedExistingConversations = conversations.map((c) => {
    if (c.id !== currentConversationId) return c;
    const derivedTitle = firstUserPrompt
      ? deriveConversationTitleFromMessage(c.title, firstUserPrompt, 0)
      : c.title;
    return {
      ...c,
      title: derivedTitle,
      messageCount: currentMessages.length,
      updatedAt: c.updatedAt || nowIso,
    };
  });

  // Generate unique ID for the new conversation session
  let newId = `conv_${nowMs}`;
  if (updatedExistingConversations.some((c) => c.id === newId)) {
    newId = `conv_${nowMs}_${Math.random().toString(36).slice(2, 6)}`;
  }

  const greetingText = getEdithInstantGreeting({
    userName,
    hasExistingUserMessages: false,
  });

  const initialAssistantMessage: MinimalConversationMessage = {
    id: `msg_${nowMs}_welcome`,
    conversationId: newId,
    role: 'assistant',
    content: greetingText,
    createdAt: nowIso,
    status: 'received',
  };

  const newConversation: MinimalConversationMeta = {
    id: newId,
    title: customTitle?.trim() || 'New Chat',
    createdAt: nowIso,
    updatedAt: nowIso,
    mode,
    messageCount: 1,
  };

  return {
    conversations: [newConversation, ...updatedExistingConversations],
    allMessages: {
      ...allMessages,
      [newId]: [initialAssistantMessage],
    },
    currentConversationId: newId,
    archivedConversationId: hasRealConversation ? currentConversationId : null,
    createdNew: true,
  };
}

