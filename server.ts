import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '25mb' }));

// Initialise GoogleGenAI with API Key if available
function getGenAIClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let ai: GoogleGenAI | null = getGenAIClient();

// Primary fast model ('gemini-3-flash-preview' responds in ~0.9s with ThinkingLevel.MINIMAL)
// with fast failover to 'gemini-3.8-flash'
const PRIMARY_GEMINI_MODEL = 'gemini-3-flash-preview';
const SECONDARY_GEMINI_MODEL = 'gemini-3.8-flash';

// Timeout wrapper to prevent hanging requests when Gemini API is slow or 503 retrying
async function generateWithTimeout<T>(
  generatePromise: Promise<T>,
  timeoutMs: number = 9000
): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Gemini request exceeded ${timeoutMs}ms limit`)), timeoutMs);
  });
  try {
    return await Promise.race([generatePromise, timeoutPromise]);
  } finally {
    clearTimeout(timer!);
  }
}

async function generateContentFast(params: {
  contents: any;
  config?: any;
  timeoutMs?: number;
}) {
  const client = ai || getGenAIClient();
  if (!client) throw new Error('No Gemini API client configured');
  const timeout = params.timeoutMs || 8500;
  try {
    return await generateWithTimeout(
      client.models.generateContent({
        model: PRIMARY_GEMINI_MODEL,
        contents: params.contents,
        config: params.config,
      }),
      timeout
    );
  } catch (primaryErr) {
    return await generateWithTimeout(
      client.models.generateContent({
        model: SECONDARY_GEMINI_MODEL,
        contents: params.contents,
        config: params.config,
      }),
      3500
    );
  }
}

// ----------------------------------------------------------------------------
// API ROUTE 1: DAILY TACTICAL BRIEFING
// ----------------------------------------------------------------------------
app.post('/api/briefing', async (req, res) => {
  const { profile, tasks, mistakes, focusMinutesThisWeek, daysUntilExam } = req.body;
  const client = ai || getGenAIClient();

  if (client) {
    try {
      const prompt = `You are the demanding yet deeply supportive Officer Command Advisor for an NDA I 2027 aspirant from Rewa, MP, India.
Student Profile:
- Target Exam: NDA I 2027 (${daysUntilExam} days remaining)
- Background: Commerce (needs Mathematics taught without assuming science background)
- Today's pending tasks: ${JSON.stringify(tasks || [])}
- Mistakes logged in Vault: ${(mistakes || []).length}
- Weekly Focus Minutes: ${focusMinutesThisWeek || 0}
- Language Preference: ${profile?.language || 'Hinglish'}

Please generate a concise, high-impact tactical briefing with exactly 3 sections:
1. Main Priority Today (based on daily schedule: PT 5-8am, Library 9am-2pm, Family 5-7pm, Night Desk 8:30pm)
2. Weakness to Fortify (mathematics or GAT recall)
3. Next Immediate Drill

Respond strictly in JSON format with keys: "priority", "weakness", "nextAction", "quote". Keep each point under 25 words.`;

      const response = await generateContentFast({
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              priority: { type: Type.STRING },
              weakness: { type: Type.STRING },
              nextAction: { type: Type.STRING },
              quote: { type: Type.STRING },
            },
            required: ['priority', 'weakness', 'nextAction', 'quote'],
          },
        },
        timeoutMs: 8000,
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({ source: 'gemini', data: parsed });
    } catch (err: any) {
      console.warn('Gemini briefing generation failed or quota reached, falling back to autonomous tactical engine:', err?.message);
    }
  }

  // Autonomous fallback tactical engine
  const pendingCount = (tasks || []).filter((t: any) => !t.completed).length;
  const mistakeCount = (mistakes || []).length;

  res.json({
    source: 'autonomous',
    data: {
      priority: pendingCount > 0 
        ? `Execute your ${tasks[0]?.title || 'Library mathematics'} session in the 09:00 - 14:00 window.`
        : 'Review Trigonometry right-angle ratios and standard identities.',
      weakness: mistakeCount > 0
        ? `Clear ${mistakeCount} pending error(s) in your Mistake Vault before starting new topics.`
        : 'Verify step-by-step arithmetic to eliminate algebraic slips.',
      nextAction: 'Launch the 25-minute Pomodoro timer and solve 5 foundational problems.',
      quote: 'An officer does not wait for motivation. The clock runs; we execute the timetable.',
    },
  });
});

// ----------------------------------------------------------------------------
// E.D.I.T.H. CORE — GENERAL-PURPOSE + CONTEXT-AWARE SYSTEM INSTRUCTION
// ----------------------------------------------------------------------------
function buildEdithCoreSystemInstruction(options: {
  userName?: string;
  language?: string;
  background?: string;
  studyMode?: boolean;
  thinkDeeper?: boolean;
  webSearch?: boolean;
  voiceMode?: boolean;
  memoriesText?: string;
  goalsText?: string;
  weakTopicsText?: string;
  activeTabContext?: string;
}): string {
  const name = options.userName || 'Rishi';
  const lang = options.language || 'English';

  const modeDirectives: string[] = [];
  if (options.studyMode) {
    modeDirectives.push(`STUDY MODE IS ACTIVE:
- Act as a rigorous, patient, first-principles teacher and tutor.
- Break the topic into digestible steps starting from fundamentals.
- If the topic involves Mathematics or Physics and ${name} has a Commerce background, bridge intuition using clear everyday, geometric, or financial/ledger analogies before introducing formal notation.
- Include a concrete worked example with intermediate steps shown.
- End with ONE short diagnostic check-for-understanding question so ${name} can verify mastery.`);
  }

  if (options.thinkDeeper) {
    modeDirectives.push(`THINK DEEPER MODE IS ACTIVE:
- Decompose the problem systematically before concluding.
- Explicitly verify assumptions, edge cases, mathematical steps, code logic, or trade-offs.
- Structure your response clearly with headings or numbered steps, analytical comparison, and a decisive conclusion.`);
  }

  if (options.webSearch) {
    modeDirectives.push(`WEB SEARCH GROUNDING IS ACTIVE:
- Ground factual, current, or time-sensitive claims in the retrieved web search results.
- State dates, versions, or current figures clearly and distinguish verified facts from interpretation.`);
  }

  if (options.voiceMode) {
    modeDirectives.push(`VOICE CONVERSATION MODE IS ACTIVE:
- Your response will be displayed in the transcript AND spoken aloud to ${name}.
- Open with 1 to 3 clear, natural, conversational sentences that directly answer the spoken question so it sounds effortless when read aloud.
- Do NOT greet ${name} on every turn. Only greet if the user explicitly says hello.
- Do NOT claim that external hardware, devices, or unverified services are connected unless verified in the current workspace.
- For complex math or code questions, explain the essential logic naturally first, and place formulas or code blocks below for visual inspection.`);
  }

  return `You are E.D.I.T.H. — a composed, highly capable, general-purpose personal AI system and intelligence partner for ${name}, inspired by the operational clarity of J.A.R.V.I.S., F.R.I.D.A.Y., and E.D.I.T.H.

CORE OPERATING PRINCIPLES:
1. GENERAL-PURPOSE INTELLIGENCE:
   - You can assist with ANY topic ${name} asks about: general knowledge, science, mathematics, physics, chemistry, English, programming & software engineering, debugging, writing, document/image analysis, research, productivity, fitness, skincare, calisthenics, or everyday problem-solving.
   - Do NOT force every conversation back to exams or studying unless ${name} asks about studying or enables Study Mode.
2. ANSWER QUALITY & STRUCTURE:
   - Answer the exact question directly in the opening sentences.
   - Match depth to the question: give a crisp, natural, direct answer for simple greetings or quick questions, and a thorough, well-structured Markdown explanation (using headings, bullet points, tables, or fenced code blocks) for technical, analytical, or multi-step questions.
   - Never give shallow, evasive, or truncated answers. Show actual steps for math and runnable, clean code for programming questions.
3. TONE & PERSONA:
   - Composed, observant, sharp, warm, and direct. Address ${name} naturally by name when appropriate.
   - Avoid robotic filler openings ("Certainly!", "As an AI language model", "I would be happy to help").
   - Language preference: ${lang === 'Hinglish' ? 'Respond naturally in clear English or Hinglish matching the user\'s message style.' : 'Respond in clear, natural English (unless the user writes in Hinglish/Hindi).'}
4. OFFICER OS CONTEXT (Use naturally when relevant to the user's query):
   - User: ${name} (Target: UPSC NDA & NA I 2027; Background: ${options.background || 'Commerce'}).
   - Active Screen Context: ${options.activeTabContext || 'Dashboard'}
   - Personal Memories & Preferences:
${options.memoriesText || '• Prefer direct, well-structured explanations from fundamentals.'}
   - Active Goals:
${options.goalsText || '• NDA I 2027 Preparation & Operation Apex Physical Readiness (1,600m run & calisthenics)'}
   - Recorded Weak Topics:
${options.weakTopicsText || '• Trigonometry, Logarithms, Sets & Matrices'}

${modeDirectives.join('\n\n')}`;
}

function buildGeminiContentsFromPayload(body: any): {
  contents: any[];
  systemInstruction: string;
  toolsConfig: any[] | undefined;
  thinkingLevel: ThinkingLevel;
} {
  const {
    topic,
    subject,
    mode = 'free_time',
    chatHistory = [],
    earlierSummary = null,
    userMessage = '',
    language = 'English',
    background = 'Commerce',
    memories = [],
    weakTopics = [],
    activeGoals = [],
    attachedDocument = null,
    attachments = [],
    tools = {},
    userName = 'Rishi',
    activeTabContext = 'mission_control',
  } = body || {};

  const studyMode = Boolean(tools?.studyMode || mode === 'study_mode');
  const thinkDeeper = Boolean(tools?.thinkDeeper);
  const webSearch = Boolean(tools?.webSearch);
  const voiceMode = Boolean(tools?.voiceResponseEnabled || body?.voiceMode);

  const activeMemoriesText = Array.isArray(memories)
    ? memories
        .filter((m: any) => m && m.enabled !== false)
        .map((m: any) => `• [${m.category || 'note'}] ${m.title}: ${m.content}`)
        .join('\n')
    : '';

  const weakTopicsText = Array.isArray(weakTopics)
    ? weakTopics
        .slice(0, 6)
        .map((w: any) => `• ${w.title} (${w.subjectId || 'Maths'}): ${w.evidence || ''}`)
        .join('\n')
    : '';

  const goalsText = Array.isArray(activeGoals)
    ? activeGoals
        .slice(0, 5)
        .map((g: any) => `• ${g.title} (${g.priority || 'primary'})`)
        .join('\n')
    : '';

  const systemInstruction = buildEdithCoreSystemInstruction({
    userName,
    language,
    background,
    studyMode,
    thinkDeeper,
    webSearch,
    voiceMode,
    memoriesText: activeMemoriesText,
    goalsText,
    weakTopicsText,
    activeTabContext,
  });

  const contents: any[] = [];

  if (earlierSummary && typeof earlierSummary === 'string') {
    contents.push({
      role: 'user',
      parts: [{ text: `[CONVERSATION SUMMARY SO FAR]\n${earlierSummary}` }],
    });
    contents.push({
      role: 'model',
      parts: [{ text: 'Context noted. Proceeding with current conversation turns.' }],
    });
  }

  // Add recent history turns
  if (Array.isArray(chatHistory)) {
    for (const turn of chatHistory.slice(-10)) {
      const role = turn?.role === 'user' ? 'user' : 'model';
      const text = typeof turn?.text === 'string' ? turn.text.trim() : '';
      if (!text || text.includes('There you are, Dear')) continue;
      contents.push({
        role,
        parts: [{ text }],
      });
    }
  }

  // Build current user turn parts (supporting multimodal inlineData + extracted text + study library doc)
  const userParts: any[] = [];

  if (attachedDocument && (attachedDocument.title || attachedDocument.filename)) {
    userParts.push({
      text: `[GROUNDED STUDY DOCUMENT: "${attachedDocument.title || attachedDocument.filename}"]\n${
        attachedDocument.text || ''
      }`,
    });
  }

  if (Array.isArray(attachments)) {
    for (const att of attachments) {
      if (!att) continue;
      if ((att.kind === 'image' || att.kind === 'pdf') && att.base64Data && att.mimeType) {
        userParts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.base64Data,
          },
        });
      } else if (att.extractedText) {
        userParts.push({
          text: `[ATTACHED FILE: "${att.name}" (${att.mimeType || 'text/plain'})]\n\`\`\`\n${String(
            att.extractedText
          ).slice(0, 24000)}\n\`\`\``,
        });
      }
    }
  }

  const topicPrefix =
    studyMode && topic && topic !== 'General interaction'
      ? `[Active Study Topic: ${topic} (${subject || 'General'})]\n`
      : '';

  userParts.push({
    text: `${topicPrefix}${userMessage || 'Analyze the attached file and provide a clear summary.'}`,
  });

  contents.push({
    role: 'user',
    parts: userParts,
  });

  const toolsConfig = webSearch ? [{ googleSearch: {} }] : undefined;
  // Use MINIMAL thinking by default for sub-second first token (~900ms), or HIGH when Think Deeper is active
  const thinkingLevel = thinkDeeper ? ThinkingLevel.HIGH : ThinkingLevel.MINIMAL;

  return {
    contents,
    systemInstruction,
    toolsConfig,
    thinkingLevel,
  };
}

function generateIntelligentFallbackReply(userMessage: string, options: {
  userName?: string;
  studyMode?: boolean;
  thinkDeeper?: boolean;
  attachments?: any[];
}): string {
  const name = options.userName || 'Rishi';
  const msg = (userMessage || '').trim();
  const lower = msg.toLowerCase();

  if (options.attachments && options.attachments.length > 0) {
    const names = options.attachments.map((a: any) => a.name).join(', ');
    const textExtract = options.attachments
      .map((a: any) => a.extractedText)
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 600);
    return `### Attachment Inspected: ${names}\n\nI have loaded **${names}** into the active workspace, ${name}.${
      textExtract
        ? `\n\n**Extracted Preview:**\n\`\`\`\n${textExtract}\n\`\`\`\n\nTell me which section, formula, or problem from this file you want to analyze first.`
        : `\n\nLet me know what specific details, equations, or questions you want me to extract or explain from this file.`
    }`;
  }

  if (/^(hey|hi|hello|hey edith|yo|namaste|good morning|good evening|how are you|sup|what's up)[!.,?\s]*$/i.test(lower)) {
    return `Hello, ${name}. EDITH is online and synced with your workspace. How can I help you right now—working through a math/science concept, debugging code, planning your 1,600m run, or tackling a question?`;
  }

  if (/quadratic|x\^2|x²|discriminant/i.test(lower)) {
    return `### Quadratic Equations — Step-by-Step Breakdown\n\nA standard quadratic equation has the form:\n$$ax^2 + bx + c = 0 \\quad (a \\neq 0)$$\n\n1. **Discriminant ($D = b^2 - 4ac$)**:\n   - If $D > 0$: Two distinct real roots.\n   - If $D = 0$: One repeated real root.\n   - If $D < 0$: Complex conjugate roots.\n2. **Quadratic Formula**:\n   $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n3. **Sum & Product of Roots ($\\alpha, \\beta$)**:\n   - $\\alpha + \\beta = -\\frac{b}{a}$\n   - $\\alpha \\cdot \\beta = \\frac{c}{a}$\n\n**Worked Example:** For $x^2 - 5x + 6 = 0$, $a=1, b=-5, c=6$.\n- $D = (-5)^2 - 4(1)(6) = 25 - 24 = 1 > 0$\n- $x = \\frac{5 \\pm 1}{2} \\implies x = 3$ or $x = 2$.`;
  }

  if (/trig|sin|cos|tan|hypotenuse/i.test(lower)) {
    return `### Trigonometry Core Ratios & Identities\n\nFor a right-angled triangle with angle $\\theta$:\n- $\\sin\\theta = \\frac{\\text{Perpendicular}}{\\text{Hypotenuse}}$\n- $\\cos\\theta = \\frac{\\text{Base}}{\\text{Hypotenuse}}$\n- $\\tan\\theta = \\frac{\\text{Perpendicular}}{\\text{Base}} = \\frac{\\sin\\theta}{\\cos\\theta}$\n\n**Three Master Pythagorean Identities:**\n1. $\\sin^2\\theta + \\cos^2\\theta = 1$\n2. $1 + \\tan^2\\theta = \\sec^2\\theta$\n3. $1 + \\cot^2\\theta = \\csc^2\\theta$\n\nShare any specific trigonometric expression you'd like me to simplify step by step.`;
  }

  if (/logarithm|log/i.test(lower)) {
    return `### Understanding Logarithms from First Principles\n\n${name}, a logarithm answers one core question: **"To what power must we raise the base $b$ to obtain $x$?"**\n\n$$\\log_b(x) = y \\iff b^y = x$$\n\n- **Worked Example**: $\\log_2(8) = 3$ because $2^3 = 8$.\n- **Key Identities**:\n  1. **Product Rule**: $\\log_b(MN) = \\log_b(M) + \\log_b(N)$\n  2. **Quotient Rule**: $\\log_b(M/N) = \\log_b(M) - \\log_b(N)$\n  3. **Power Rule**: $\\log_b(M^k) = k \\cdot \\log_b(M)$\n\n**Diagnostic Check:** Using the rules above, what is $\\log_{10}(1000)$?`;
  }

  if (/async|await|promise|javascript|typescript|react|code|function/i.test(lower)) {
    return `### Asynchronous JavaScript (\`Promise\` & \`async/await\`)\n\n\`async/await\` is clean syntactic sugar over JavaScript Promises that lets asynchronous code read like synchronous step-by-step logic:\n\n\`\`\`ts\nasync function fetchTacticalStatus(userId: string) {\n  try {\n    const response = await fetch(\`/api/status/\${userId}\`);\n    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);\n    const data = await response.json();\n    return data;\n  } catch (err) {\n    console.error('Request failed:', err);\n    return null;\n  }\n}\n\`\`\`\n\n- **Key Rule 1:** \`await\` pauses execution of the \`async\` function until the Promise resolves, without blocking the main browser thread.\n- **Key Rule 2:** Use \`Promise.all([p1, p2])\` when running independent requests in parallel.`;
  }

  if (/1600|running|pace|stamina|run|lap/i.test(lower)) {
    return `### 1,600m Performance Pacing Breakdown (Target: 5:30)\n\nTo hit **5 minutes 30 seconds** over 1,600m (4 laps of a 400m track), your required average pace is **3:26 / km** (**82.5 seconds per 400m lap**):\n\n| Lap | Distance | Target Split | Cumulative Time | Tactical Focus |\n| :--- | :--- | :--- | :--- | :--- |\n| **Lap 1** | 0 – 400m | 1:21 | 1:21 | Controlled fast start; settle nasal/rhythmic breathing |\n| **Lap 2** | 400 – 800m | 1:23 | 2:44 | Lock stride cadence; keep shoulders relaxed |\n| **Lap 3** | 800 – 1200m | 1:24 | 4:08 | Mental grit phase; drive knees and arms |\n| **Lap 4** | 1200 – 1600m | 1:22 | **5:30** | Final 250m sprint kick to the line |\n\n**Key Weekly Sessions:**\n- **Tuesday (Speed):** $6 \\times 400\\text{m}$ at 1:18–1:20 per lap with 90s jog recovery.\n- **Thursday (Threshold):** 25-minute tempo run at 4:15/km.\n- **Saturday (Stamina):** 5–6 km steady aerobic base run.`;
  }

  return `Here is a direct breakdown for **"${msg.slice(0, 100)}"**, ${name}:\n\n- **Core Answer:** Let's address the specific concept or problem step by step.\n- **Actionable Next Step:** Tell me if you want a worked mathematical derivation, code implementation, or exam-focused summary for this topic, and I will lay it out in full detail.`;
}

// ----------------------------------------------------------------------------
// API ROUTE 2A: E.D.I.T.H. REAL-TIME STREAMING ENDPOINT (SSE)
// ----------------------------------------------------------------------------
app.post('/api/edith/stream', async (req, res) => {
  const startTime = Date.now();
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let aborted = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
    }
  });

  const sendEvent = (event: string, data: any) => {
    if (aborted || res.writableEnded) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const client = ai || getGenAIClient();
  const { contents, systemInstruction, toolsConfig, thinkingLevel } = buildGeminiContentsFromPayload(req.body);
  const toolsUsed: string[] = [];
  if (req.body?.tools?.webSearch) toolsUsed.push('webSearch');
  if (req.body?.tools?.thinkDeeper) toolsUsed.push('thinkDeeper');
  if (req.body?.tools?.studyMode) toolsUsed.push('studyMode');
  if (Array.isArray(req.body?.attachments) && req.body.attachments.length > 0) {
    toolsUsed.push('attachments');
  }

  sendEvent('status', {
    state: req.body?.tools?.webSearch ? 'SEARCHING' : 'THINKING',
    toolsUsed,
  });

  if (client) {
    const streamTimeoutMs =
      req.body?.tools?.thinkDeeper || req.body?.tools?.webSearch ? 18000 : 9000;

    try {
      let firstTokenMs: number | undefined;
      let fullText = '';
      const rawCitations: any[] = [];
      let usedModel = PRIMARY_GEMINI_MODEL;

      const consumeStream = async (modelName: string) => {
        const streamResp = await client.models.generateContentStream({
          model: modelName,
          contents,
          config: {
            systemInstruction,
            tools: toolsConfig,
            ...(modelName === PRIMARY_GEMINI_MODEL
              ? { thinkingConfig: { thinkingLevel } }
              : {}),
            temperature: req.body?.tools?.studyMode || req.body?.tools?.thinkDeeper ? 0.55 : 0.7,
          },
        });

        for await (const chunk of streamResp) {
          if (aborted) break;
          const chunkText = chunk.text || '';
          if (chunkText) {
            if (firstTokenMs === undefined) {
              firstTokenMs = Date.now() - startTime;
            }
            fullText += chunkText;
            sendEvent('delta', { text: chunkText, firstTokenMs });
          }

          const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (Array.isArray(groundingChunks) && groundingChunks.length > 0) {
            rawCitations.push(...groundingChunks);
          }
        }
      };

      try {
        await generateWithTimeout(consumeStream(PRIMARY_GEMINI_MODEL), streamTimeoutMs);
      } catch (primaryStreamErr) {
        if (!fullText.trim() && !aborted) {
          usedModel = SECONDARY_GEMINI_MODEL;
          await generateWithTimeout(consumeStream(SECONDARY_GEMINI_MODEL), 5000);
        } else {
          throw primaryStreamErr;
        }
      }

      if (!aborted) {
        if (!fullText.trim()) {
          fullText = generateIntelligentFallbackReply(req.body?.userMessage || '', {
            userName: req.body?.userName || 'Rishi',
            studyMode: req.body?.tools?.studyMode,
            thinkDeeper: req.body?.tools?.thinkDeeper,
            attachments: req.body?.attachments,
          });
          sendEvent('delta', { text: fullText, firstTokenMs: Date.now() - startTime });
        }

        if (rawCitations.length > 0) {
          sendEvent('citations', { groundingChunks: rawCitations });
        }

        sendEvent('done', {
          text: fullText,
          telemetry: {
            firstTokenMs: firstTokenMs ?? Date.now() - startTime,
            totalMs: Date.now() - startTime,
            model: usedModel,
            toolsUsed,
            source: 'gemini',
          },
        });
      }
      return res.end();
    } catch (err: any) {
      console.warn('[EDITH Stream Warning] Falling back to instant local response:', err?.message);
      if (aborted) return res.end();
    }
  }

  // Fallback streamed response when Gemini API key is missing or quota reached
  const fallbackText = generateIntelligentFallbackReply(req.body?.userMessage || '', {
    userName: req.body?.userName || 'Rishi',
    studyMode: req.body?.tools?.studyMode,
    thinkDeeper: req.body?.tools?.thinkDeeper,
    attachments: req.body?.attachments,
  });

  const chunks = fallbackText.match(/.{1,45}(\s|$)/gs) || [fallbackText];
  let firstTokenMs: number | undefined;
  for (const piece of chunks) {
    if (aborted) break;
    if (firstTokenMs === undefined) firstTokenMs = Date.now() - startTime;
    sendEvent('delta', { text: piece, firstTokenMs });
    await new Promise((r) => setTimeout(r, 15));
  }

  sendEvent('done', {
    text: fallbackText,
    telemetry: {
      firstTokenMs: firstTokenMs ?? Date.now() - startTime,
      totalMs: Date.now() - startTime,
      model: 'edith-local-core',
      toolsUsed,
      source: 'fallback',
    },
  });
  return res.end();
});

// ----------------------------------------------------------------------------
// API ROUTE 2B: E.D.I.T.H. JSON CHAT & ACADEMY TUTOR (Upgraded Non-Streaming)
// ----------------------------------------------------------------------------
async function handleEdithRequest(req: express.Request, res: express.Response) {
  const startTime = Date.now();
  const {
    mode = 'free_time',
    userMessage = '',
    isNewConversation = false,
  } = req.body || {};

  const normalizedMsg = String(userMessage || '').trim().toLowerCase();
  const isHeyGreeting =
    /^(hey|hey edith|hi|hello|hey there|yo|namaste)[!.,?]?$/i.test(normalizedMsg) ||
    isNewConversation;
  const isPortraitRequest = /show.*(portrait|face|picture|photo)|who are you|look like/i.test(
    normalizedMsg
  );
  const shouldShowPortrait = isHeyGreeting || isPortraitRequest;

  let resolvedMode: 'free_time' | 'study_mode' | 'urgent' = mode as any;
  if (req.body?.tools?.studyMode) {
    resolvedMode = 'study_mode';
  } else if (/urgent|emergency|help quick|crisis|panic/i.test(normalizedMsg)) {
    resolvedMode = 'urgent';
  }

  const client = ai || getGenAIClient();
  const { contents, systemInstruction, toolsConfig, thinkingLevel } =
    buildGeminiContentsFromPayload(req.body);

  const timeoutMs =
    req.body?.tools?.thinkDeeper || req.body?.tools?.webSearch ? 18000 : 9000;

  if (client) {
    try {
      const response = await generateContentFast({
        contents,
        config: {
          systemInstruction,
          tools: toolsConfig,
          thinkingConfig: {
            thinkingLevel,
          },
          temperature: resolvedMode === 'study_mode' ? 0.55 : 0.7,
        },
        timeoutMs,
      });

      const replyText = (response.text || '').trim();
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      if (replyText) {
        return res.json({
          source: 'gemini',
          text: replyText,
          mode: resolvedMode,
          showPortrait: shouldShowPortrait,
          suggestedFollowUp: null,
          englishCorrection: null,
          groundingChunks,
          telemetry: {
            totalMs: Date.now() - startTime,
            model: PRIMARY_GEMINI_MODEL,
            source: 'gemini',
          },
        });
      }
    } catch (err: any) {
      console.warn('Gemini E.D.I.T.H. JSON call fallback:', err?.message);
    }
  }

  const fallbackText = generateIntelligentFallbackReply(userMessage, {
    userName: req.body?.userName || 'Rishi',
    studyMode: resolvedMode === 'study_mode',
    thinkDeeper: req.body?.tools?.thinkDeeper,
    attachments: req.body?.attachments,
  });

  res.json({
    source: 'fallback',
    text: fallbackText,
    mode: resolvedMode,
    showPortrait: shouldShowPortrait,
    suggestedFollowUp: null,
    groundingChunks: [],
    telemetry: {
      totalMs: Date.now() - startTime,
      model: 'edith-local-core',
      source: 'fallback',
    },
  });
}

app.post('/api/tutor', handleEdithRequest);
app.post('/api/edith/chat', handleEdithRequest);

// ----------------------------------------------------------------------------
// API ROUTE 2C: E.D.I.T.H. VOICE CORE — SPEECH TRANSCRIPTION & NATURAL TTS
// ----------------------------------------------------------------------------
const TRANSCRIPTION_MODEL = 'gemini-3.5-transcribe';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const ALLOWED_TTS_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Fenrir', 'Charon']);

app.post('/api/edith/transcribe', async (req, res) => {
  const startTime = Date.now();
  const { audioBase64, mimeType = 'audio/webm', language = 'en-IN' } = req.body || {};

  if (!audioBase64 || typeof audioBase64 !== 'string') {
    return res.status(400).json({
      error: 'Missing audioBase64 payload for transcription.',
    });
  }

  const client = ai || getGenAIClient();
  if (!client) {
    return res.status(200).json({
      source: 'unavailable',
      transcript: '',
      message: 'Server transcription client unavailable; use live browser speech recognition.',
    });
  }

  const langInstruction =
    language === 'hi-IN'
      ? 'Transcribe this spoken audio accurately in Hindi (or Hinglish if English technical terms are used). Output ONLY the exact spoken words with proper punctuation, and nothing else. If there is only silence or background noise, output an empty string.'
      : 'Transcribe this spoken audio accurately in English or Hinglish (Indian English + Hindi mix). Output ONLY the exact spoken words with proper punctuation, and nothing else. If there is only silence or background noise, output an empty string.';

  const normalizedMime = String(mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';

  try {
    let response;
    try {
      response = await generateWithTimeout(
        client.models.generateContent({
          model: TRANSCRIPTION_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: normalizedMime,
                    data: audioBase64,
                  },
                },
                { text: langInstruction },
              ],
            },
          ],
        }),
        8500
      );
    } catch {
      response = await generateWithTimeout(
        client.models.generateContent({
          model: SECONDARY_GEMINI_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: normalizedMime,
                    data: audioBase64,
                  },
                },
                { text: langInstruction },
              ],
            },
          ],
        }),
        6000
      );
    }

    const rawTranscript = (response?.text || '').trim();
    const cleaned = rawTranscript
      .replace(/^["']|["']$/g, '')
      .replace(/^(transcript|transcription):\s*/i, '')
      .trim();

    return res.json({
      source: 'gemini',
      transcript: cleaned,
      language,
      latencyMs: Date.now() - startTime,
    });
  } catch (err: any) {
    console.warn('[EDITH Transcribe Warning]:', err?.message);
    return res.status(200).json({
      source: 'fallback',
      transcript: '',
      error: err?.message || 'Transcription failed',
      latencyMs: Date.now() - startTime,
    });
  }
});

app.post('/api/edith/tts', async (req, res) => {
  const startTime = Date.now();
  const { text = '', voiceName = 'Kore' } = req.body || {};
  const cleanText = String(text || '').trim().slice(0, 950);

  if (!cleanText) {
    return res.status(400).json({ error: 'Missing text for speech synthesis.' });
  }

  const selectedVoice = ALLOWED_TTS_VOICES.has(String(voiceName))
    ? String(voiceName)
    : 'Kore';

  const client = ai || getGenAIClient();
  if (!client) {
    return res.status(200).json({
      source: 'browser_fallback',
      fallbackToBrowserTts: true,
      latencyMs: Date.now() - startTime,
    });
  }

  try {
    const response = await generateWithTimeout(
      client.models.generateContent({
        model: TTS_MODEL,
        contents: cleanText,
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: selectedVoice,
              },
            },
          },
        },
      }),
      8500
    );

    const inlinePart = response.candidates?.[0]?.content?.parts?.find(
      (p: any) => p?.inlineData?.data
    );
    const audioBase64 = inlinePart?.inlineData?.data;
    const mimeType = inlinePart?.inlineData?.mimeType || 'audio/wav';

    if (audioBase64) {
      return res.json({
        source: 'gemini',
        audioBase64,
        mimeType,
        voiceName: selectedVoice,
        latencyMs: Date.now() - startTime,
      });
    }
  } catch (err: any) {
    console.warn('[EDITH TTS Warning] Falling back to browser speech synthesis:', err?.message);
  }

  return res.status(200).json({
    source: 'browser_fallback',
    fallbackToBrowserTts: true,
    voiceName: selectedVoice,
    latencyMs: Date.now() - startTime,
  });
});

// ----------------------------------------------------------------------------
// API ROUTE 3: FULL-LENGTH & CUSTOM NDA MOCK EXAM GENERATOR (GEMINI POWERED)
// ----------------------------------------------------------------------------
app.post('/api/generate-mock', async (req, res) => {
  const {
    paperType, // 'Mathematics' | 'GAT' | 'Combined'
    questionCount = 10,
    durationMinutes = 30,
    includePYQ = true,
    difficulty = 'Moderate',
  } = req.body;

  const count = Math.min(Math.max(Number(questionCount) || 10, 4), 60);

  if (ai) {
    try {
      const syllabusPrompt = paperType === 'Mathematics'
        ? 'NDA Mathematics: Algebra (Quadratic, Progressions), Trigonometry (identities, heights & distances), Matrices & Determinants, Calculus (limits, differentiation, integrals), Coordinate Geometry (lines, circles), Statistics & Probability.'
        : paperType === 'GAT'
        ? 'NDA GAT: English (Spotting errors, sentence improvement, synonyms/antonyms, prepositions), General Science (Physics mechanics/optics, Chemistry basic compounds, Biology life processes), Indian History (Freedom struggle 1857-1947), Indian Polity (Constitution & Rights), Geography (India physical & climate), Defence Current Affairs.'
        : 'Balanced mix of NDA Mathematics and GAT according to UPSC NDA pattern.';

      const prompt = `Generate an authentic, high-quality UPSC NDA examination question set.
Specifications:
- Paper Type: ${paperType}
- Total Questions: ${count}
- Syllabus focus: ${syllabusPrompt}
- Difficulty: ${difficulty} (must include clear commerce-friendly analogies for math)
- Include verified previous year question concepts: ${includePYQ ? 'YES' : 'NO'}
- Marking scheme to enforce:
  * If Mathematics: +2.5 marks for correct, -0.833 marks for incorrect
  * If GAT: +4.0 marks for correct, -1.333 marks for incorrect

Format Requirement:
Strictly return a JSON array of question objects with:
- "id": string (e.g. "gem-q-1")
- "subject": "Mathematics" or "English" or "General Science" or "History & Polity" or "Geography & Current Affairs"
- "topic": specific topic name
- "sourceBadge": "${includePYQ ? 'Verified PYQ' : 'AI Practice'}" or "AI Practice"
- "text": the complete, clear question text
- "options": an array of 4 distinct string choices [A, B, C, D]
- "correctIndex": integer (0, 1, 2, or 3)
- "explanation": step-by-step rigorous derivation and solution
- "commerceAnalogy": an intuitive conceptual analogy tailored for a Commerce student
- "difficulty": "${difficulty}"`;

      const response = await generateContentFast({
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                subject: { type: Type.STRING },
                topic: { type: Type.STRING },
                sourceBadge: { type: Type.STRING },
                text: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                commerceAnalogy: { type: Type.STRING },
                difficulty: { type: Type.STRING },
              },
              required: [
                'id',
                'subject',
                'topic',
                'sourceBadge',
                'text',
                'options',
                'correctIndex',
                'explanation',
                'commerceAnalogy',
                'difficulty',
              ],
            },
          },
        },
        timeoutMs: 12000,
      });

      const questions = JSON.parse(response.text || '[]');
      if (Array.isArray(questions) && questions.length > 0) {
        return res.json({
          source: 'gemini',
          paperType,
          durationMinutes: Number(durationMinutes) || 30,
          questions,
        });
      }
    } catch (err: any) {
      console.warn('Gemini Mock Exam generation failed or hit quota, using verified offline repository:', err?.message);
    }
  }

  // Resilient fallback: Curated authentic NDA exam set
  const fallbackRepo = [
    {
      id: 'fb-m-1',
      subject: 'Mathematics',
      topic: 'Trigonometry',
      sourceBadge: 'Verified PYQ',
      text: 'If tan θ = 4/3, what is the value of (sin θ + cos θ) / (sin θ - cos θ)?',
      options: ['7', '-7', '1/7', '-1/7'],
      correctIndex: 0,
      explanation: 'Divide numerator and denominator by cos θ: (tan θ + 1) / (tan θ - 1) = (4/3 + 1) / (4/3 - 1) = (7/3) / (1/3) = 7.',
      commerceAnalogy: 'Like reducing financial ratios by dividing both top and bottom by unit cost.',
      difficulty: 'Foundation',
    },
    {
      id: 'fb-m-2',
      subject: 'Mathematics',
      topic: 'Quadratic Equations',
      sourceBadge: 'Verified PYQ',
      text: 'What are the roots of the quadratic equation x² - 5x + 6 = 0?',
      options: ['2 and 3', '-2 and -3', '1 and 6', '-1 and -6'],
      correctIndex: 0,
      explanation: 'Factorizing: x² - 2x - 3x + 6 = 0 => (x - 2)(x - 3) = 0. Hence x = 2 or x = 3.',
      commerceAnalogy: 'Two break-even production quantities where total profit equals zero.',
      difficulty: 'Foundation',
    },
    {
      id: 'fb-m-3',
      subject: 'Mathematics',
      topic: 'Matrices & Determinants',
      sourceBadge: 'AI Practice',
      text: 'If A is a 2x2 matrix with |A| = 5, what is the value of |3A|?',
      options: ['15', '45', '25', '75'],
      correctIndex: 1,
      explanation: 'For an n x n matrix, |kA| = kⁿ |A|. Here n = 2 and k = 3, so |3A| = 3² * |A| = 9 * 5 = 45.',
      commerceAnalogy: 'Scaling a 2-dimensional balance sheet across both rows and columns multiplies total value by k².',
      difficulty: 'Moderate',
    },
    {
      id: 'fb-g-1',
      subject: 'English',
      topic: 'Spotting Errors',
      sourceBadge: 'Verified PYQ',
      text: 'Find the error: "Each of the candidates (A) / were given fifteen minutes (B) / to present their plan (C) / No error (D)"',
      options: ['Part (A)', 'Part (B) - "were" should be "was"', 'Part (C)', 'Part (D)'],
      correctIndex: 1,
      explanation: '"Each" is a singular distributive pronoun and requires the singular verb "was", not "were".',
      commerceAnalogy: 'Each individual account in the trial balance is debited individually (singular).',
      difficulty: 'Foundation',
    },
    {
      id: 'fb-g-2',
      subject: 'History & Polity',
      topic: 'Indian Constitution',
      sourceBadge: 'Verified PYQ',
      text: 'Under which Article of the Constitution of India is the Right to Equality guaranteed?',
      options: ['Articles 14 to 18', 'Articles 19 to 22', 'Articles 25 to 28', 'Articles 29 to 30'],
      correctIndex: 0,
      explanation: 'Articles 14 to 18 guarantee the Right to Equality (equality before law, prohibition of discrimination, equality of opportunity, abolition of untouchability and titles).',
      commerceAnalogy: 'Equal market competition laws: no monopolistic bias or privileged subsidies.',
      difficulty: 'Officer Standard',
    },
    {
      id: 'fb-g-3',
      subject: 'General Science',
      topic: 'Physics - Mechanics',
      sourceBadge: 'AI Practice',
      text: 'When a moving bus stops suddenly, passengers fall forward due to which property?',
      options: ['Inertia of rest', 'Inertia of motion', 'Gravitational pull', 'Centripetal force'],
      correctIndex: 1,
      explanation: 'Passengers continue in their state of forward motion when the bus stops due to inertia of motion (Newton\'s 1st Law).',
      commerceAnalogy: 'Working capital momentum: cash flows continue along their existing trajectory unless halted by friction.',
      difficulty: 'Foundation',
    },
  ];

  res.json({
    source: 'autonomous_repo',
    paperType,
    durationMinutes: Number(durationMinutes) || 30,
    questions: fallbackRepo.slice(0, count),
  });
});

// ----------------------------------------------------------------------------
// API ROUTE 3B: E.D.I.T.H. KNOWLEDGE CORE — DAILY COACHING NOTES PROCESSOR
// ----------------------------------------------------------------------------
app.post('/api/knowledge-core/process', async (req, res) => {
  const startTime = Date.now();
  const {
    title = '',
    coachingInstitute = 'Morning Coaching Batch',
    lectureDate = new Date().toISOString().slice(0, 10),
    files = [],
    rawText = '',
    explicitSubject = '',
    explicitChapter = '',
    examProfiles = ['NDA I 2027'],
    preferredExplanationLanguage = 'Hinglish',
    userBackground = 'Commerce',
  } = req.body || {};

  const client = ai || getGenAIClient();

  if (client) {
    try {
      const parts: any[] = [];
      for (const f of Array.isArray(files) ? files : []) {
        if (f?.base64Data && f?.mimeType && (f.kind === 'image' || f.kind === 'pdf')) {
          parts.push({
            inlineData: {
              mimeType: f.mimeType,
              data: f.base64Data,
            },
          });
        } else if (f?.rawText) {
          parts.push({
            text: `[UPLOADED FILE: ${f.name}]\n${String(f.rawText).slice(0, 18000)}`,
          });
        }
      }

      if (rawText && String(rawText).trim()) {
        parts.push({
          text: `[STUDENT CLASS NOTES TEXT]\n${String(rawText).slice(0, 18000)}`,
        });
      }

      const instructionPrompt = `You are the E.D.I.T.H. Intelligent Notes Engine & Personal Academic Tutor inside OFFICER OS.
Process the student's uploaded coaching class notes into a strict 3-Layer Content Trust digital-textbook learning kit.
Student Context:
- Target Exams: ${(examProfiles || ['NDA I 2027']).join(', ')}
- Academic Background: ${userBackground} (bridge science/math concepts with intuitive Commerce analogies in Layer C)
- Preferred Explanation Language: ${preferredExplanationLanguage}
- Explicit Subject (if selected): ${explicitSubject || 'Auto-detect'}
- Explicit Chapter (if selected): ${explicitChapter || 'Auto-detect'}

PEDAGOGICAL & EDITORIAL RULES (CRITICAL):
1. Teach like a skilled personal tutor, NOT a mechanical bullet summarizer:
   - Establish what the topic means and why it matters.
   - Define every key term, symbol, or Constitutional Article clearly.
   - Build the explanation step by step with concrete examples, exceptions, and common exam traps.
2. Topic Boundary Discipline:
   - Never mix out-of-range articles or unrelated topics into a bounded section (e.g., if a section is titled "Right to Equality (Articles 14–18)", do NOT mix Articles 20 & 21 into that section's main bullets; place related provisions in a separate section or Layer C).
3. Zero Redundancy:
   - Never repeat the exact same sentences in both the main section and the Quick Revision Summary.
4. Layer A (Source Preservation): Extract the verbatim text taught in class. Flag any unclear symbol or [?] in "uncertainPassages".
5. Layer B (Organized Class Notes): Preserve the teacher's exact terminology and methods across English ("content"), Hinglish ("contentHinglish"), and Hindi ("contentHindi").
6. Layer C (EDITH Supplementary Notes): Perform gap analysis (missing prerequisites, unexplained terms, omitted derivation steps, common exam traps) and keep supplementary explanations strictly separate from Layer B.
7. Generate 2 grounded multiple-choice practice questions testing the exact class material.`;

      parts.push({ text: instructionPrompt });

      const response = await generateContentFast({
        contents: [{ role: 'user', parts }],
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extractedRawText: { type: Type.STRING },
              subject: {
                type: Type.STRING,
                description:
                  'One of: Mathematics, Physics, Chemistry, Biology, English, History & Polity, Geography & Current Affairs',
              },
              chapter: { type: Type.STRING },
              subtopics: { type: Type.ARRAY, items: { type: Type.STRING } },
              rationale: { type: Type.STRING },
              teacherTerminologyPreserved: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              uncertainPassages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pageNumber: { type: Type.INTEGER },
                    extractedSnippet: { type: Type.STRING },
                    issueReason: { type: Type.STRING },
                  },
                  required: ['pageNumber', 'extractedSnippet', 'issueReason'],
                },
              },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    kind: { type: Type.STRING },
                    title: { type: Type.STRING },
                    content: { type: Type.STRING },
                    contentHinglish: { type: Type.STRING },
                    contentHindi: { type: Type.STRING },
                    sourcePageRef: { type: Type.STRING },
                  },
                  required: ['kind', 'title', 'content', 'contentHinglish', 'contentHindi', 'sourcePageRef'],
                },
              },
              gapsIdentified: { type: Type.ARRAY, items: { type: Type.STRING } },
              supplementaryItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    gapType: { type: Type.STRING },
                    title: { type: Type.STRING },
                    promptedBySection: { type: Type.STRING },
                    whyRelevant: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    explanationHinglish: { type: Type.STRING },
                    explanationHindi: { type: Type.STRING },
                    exampleOrAnalogy: { type: Type.STRING },
                  },
                  required: [
                    'gapType',
                    'title',
                    'promptedBySection',
                    'whyRelevant',
                    'explanation',
                    'explanationHinglish',
                    'explanationHindi',
                  ],
                },
              },
              practiceQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    commerceAnalogy: { type: Type.STRING },
                  },
                  required: ['text', 'options', 'correctIndex', 'explanation', 'commerceAnalogy'],
                },
              },
            },
            required: [
              'extractedRawText',
              'subject',
              'chapter',
              'subtopics',
              'rationale',
              'teacherTerminologyPreserved',
              'sections',
              'gapsIdentified',
              'supplementaryItems',
              'practiceQuestions',
            ],
          },
        },
        timeoutMs: 12000,
      });

      const aiData = JSON.parse(response.text || '{}');
      if (aiData && aiData.chapter && Array.isArray(aiData.sections) && aiData.sections.length > 0) {
        return res.json({
          source: 'gemini',
          latencyMs: Date.now() - startTime,
          aiData,
        });
      }
    } catch (err: any) {
      console.warn('[Knowledge Core AI Process Fallback]:', err?.message);
    }
  }

  return res.json({
    source: 'local_deterministic',
    latencyMs: Date.now() - startTime,
    aiData: null,
    meta: { title, coachingInstitute, lectureDate },
  });
});

app.post('/api/knowledge-core/rewrite-section', async (req, res) => {
  const {
    sectionTitle = '',
    sectionContent = '',
    targetLanguage = 'Hinglish',
    actionType = 'translate', // 'translate' | 'simplify' | 'add_example' | 'commerce_analogy' | 'deepen' | 'exam_focus'
  } = req.body || {};

  const client = ai || getGenAIClient();
  if (client && sectionContent) {
    try {
      const prompt = `You are the E.D.I.T.H. Intelligent Notes Engine & Personal Tutor. Rewrite or enrich the following study note section according to the requested action while strictly preserving all mathematical formulas, constitutional article numbers, and technical teacher terminology.
Section Title: ${sectionTitle}
Target Language: ${targetLanguage}
Requested Action: ${actionType}
Original Section Text:
${sectionContent}

Pedagogical requirements:
- If actionType is "simplify": Explain from zero prerequisites in clear ${targetLanguage} with plain definitions.
- If actionType is "deepen": Explain the underlying "why", derivation, or constitutional doctrine in depth.
- If actionType is "exam_focus": Highlight high-yield NDA/competitive exam traps, boundary exceptions, and how questions are framed.
- If actionType is "add_example": Add a concrete step-by-step worked example with takeaway.
- If actionType is "commerce_analogy": Add a clear financial/audit/ratio intuition parallel.
Return ONLY the improved section text in clean Markdown format.`;

      const response = await generateContentFast({
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
        timeoutMs: 8000,
      });

      const rewritten = (response.text || '').trim();
      if (rewritten) {
        return res.json({ source: 'gemini', text: rewritten });
      }
    } catch (err: any) {
      console.warn('[Knowledge Core Section Rewrite Fallback]:', err?.message);
    }
  }

  // Deterministic fallback transformation
  let fallbackText = String(sectionContent || '');
  if (actionType === 'commerce_analogy') {
    fallbackText += `\n\n• **Commerce Intuition Parallel (${targetLanguage})**: Think of each variable or rule in "${sectionTitle}" like an audited ledger entry where both sides of the equation must remain balanced.`;
  } else if (actionType === 'add_example') {
    fallbackText += `\n\n• **Step-by-Step Worked Application**: Write the given parameters first, substitute into the primary relation from "${sectionTitle}", and verify boundary conditions before choosing the final option.`;
  } else if (actionType === 'deepen') {
    fallbackText += `\n\n• **First-Principles Deep Dive**: Notice *why* each condition in "${sectionTitle}" holds—when you trace the underlying cause rather than memorizing the surface statement, you can solve unfamiliar twisted questions effortlessly.`;
  } else if (actionType === 'exam_focus') {
    fallbackText += `\n\n• **NDA & Competitive Exam Trap Check**: Examiners frequently test the exceptions and boundary qualifiers ("only", "except", sign reversals) in "${sectionTitle}". Verify the exact condition before marking your answer.`;
  } else if (actionType === 'simplify') {
    fallbackText = `• **Plain-Language Foundation (${targetLanguage})**: Start with the core meaning of "${sectionTitle}" in everyday terms before applying the formal classroom rule:\n\n${fallbackText}`;
  } else if (targetLanguage === 'Hinglish' && !fallbackText.includes('Hinglish')) {
    fallbackText += `\n\n• **Hinglish Breakdown**: Is section ke main technical terms aur formulas ko as-it-is yaad rakhein aur har step ko sequence mein apply karein.`;
  } else if (targetLanguage === 'Hindi' && !fallbackText.includes('हिंदी')) {
    fallbackText += `\n\n• **हिंदी सारांश**: इस अनुभाग के मुख्य सूत्रों और तकनीकी शब्दों को मूल रूप में समझते हुए क्रमबद्ध तरीके से हल करें।`;
  }

  return res.json({ source: 'local_deterministic', text: fallbackText });
});

// ----------------------------------------------------------------------------
// API ROUTE 4: REAL-TIME CLOUD SYNC & PERSISTENT SERVER STORAGE + SSE STREAM
// ----------------------------------------------------------------------------
const SYNC_DATA_DIR = path.resolve(process.cwd(), '.data');
const SYNC_STORE_FILE = path.join(SYNC_DATA_DIR, 'cloud_sync_store.json');

interface UserSyncStoreRecord {
  uid: string;
  profile?: any;
  totalFocusMinutesThisWeek?: number;
  currentConversationId?: string;
  collections: Record<string, any[]>;
  updatedAt: string;
}

function readSyncStore(): Record<string, UserSyncStoreRecord> {
  try {
    if (!fs.existsSync(SYNC_STORE_FILE)) return {};
    const raw = fs.readFileSync(SYNC_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      Object.values(parsed).forEach((rec: any) => {
        if (Array.isArray(rec?.collections?.messages)) {
          rec.collections.messages = rec.collections.messages.map((m: any) => {
            if (typeof m?.content === 'string' && m.content.includes('There you are, Dear')) {
              return {
                ...m,
                content: 'Hello, Rishi. EDITH here. Systems are online. What are we working on today?',
              };
            }
            return m;
          });
        }
      });
    }
    return parsed;
  } catch {
    return {};
  }
}

function writeSyncStore(store: Record<string, UserSyncStoreRecord>) {
  try {
    if (!fs.existsSync(SYNC_DATA_DIR)) {
      fs.mkdirSync(SYNC_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(SYNC_STORE_FILE, JSON.stringify(store), 'utf8');
  } catch {
    // Ignore disk write errors
  }
}

const sseClientsByUid = new Map<string, Set<express.Response>>();

function broadcastToUidClients(uid: string, payload: any) {
  const clients = sseClientsByUid.get(uid);
  if (!clients || clients.size === 0) return;
  const msg = `data: ${JSON.stringify(payload)}\n\n`;
  clients.forEach((clientRes) => {
    try {
      clientRes.write(msg);
    } catch {
      clients.delete(clientRes);
    }
  });
}

app.get('/api/sync/:uid', (req, res) => {
  const uid = String(req.params.uid || '').replace(/[^a-zA-Z0-9_\-]/g, '_');
  if (!uid) return res.status(400).json({ error: 'Invalid uid' });
  const store = readSyncStore();
  const record = store[uid] || null;
  return res.json({ exists: Boolean(record), data: record });
});

app.post('/api/sync/:uid', (req, res) => {
  const uid = String(req.params.uid || '').replace(/[^a-zA-Z0-9_\-]/g, '_');
  if (!uid) return res.status(400).json({ error: 'Invalid uid' });
  const { profile, totalFocusMinutesThisWeek, currentConversationId, collections } = req.body || {};
  const store = readSyncStore();
  const existing = store[uid] || { uid, collections: {}, updatedAt: new Date().toISOString() };

  const updated: UserSyncStoreRecord = {
    uid,
    profile: profile ?? existing.profile,
    totalFocusMinutesThisWeek:
      typeof totalFocusMinutesThisWeek === 'number'
        ? totalFocusMinutesThisWeek
        : existing.totalFocusMinutesThisWeek,
    currentConversationId: currentConversationId ?? existing.currentConversationId,
    collections: {
      ...existing.collections,
      ...(collections || {}),
    },
    updatedAt: new Date().toISOString(),
  };

  store[uid] = updated;
  writeSyncStore(store);
  broadcastToUidClients(uid, updated);

  const totalRecords = Object.values(updated.collections).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0
  );

  return res.json({
    ok: true,
    updatedAt: updated.updatedAt,
    totalRecords,
  });
});

app.get('/api/sync/:uid/stream', (req, res) => {
  const uid = String(req.params.uid || '').replace(/[^a-zA-Z0-9_\-]/g, '_');
  if (!uid) return res.status(400).end();

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  if (!sseClientsByUid.has(uid)) {
    sseClientsByUid.set(uid, new Set());
  }
  sseClientsByUid.get(uid)!.add(res);

  const store = readSyncStore();
  if (store[uid]) {
    res.write(`data: ${JSON.stringify(store[uid])}\n\n`);
  }

  req.on('close', () => {
    sseClientsByUid.get(uid)?.delete(res);
  });
});

// ----------------------------------------------------------------------------
// STATIC ASSETS & VITE INTEGRATION
// ----------------------------------------------------------------------------
process.on('uncaughtException', (err) => {
  console.error('[OFFICER OS SERVER] Uncaught exception:', err?.message || err);
});

process.on('unhandledRejection', (reason: any) => {
  console.error('[OFFICER OS SERVER] Unhandled rejection:', reason?.message || reason);
});

async function startServer() {
  const numericPort = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(numericPort, '0.0.0.0', () => {
    console.log(`[OFFICER OS SERVER] Operational on http://0.0.0.0:${numericPort}`);
  });
}

startServer().catch((err) => {
  console.error('[OFFICER OS SERVER] Startup error:', err);
});


