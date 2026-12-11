import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEdithInstantGreeting,
  buildCompactConversationContext,
  validateEdithAttachment,
  normalizeWebCitations,
  classifyEdithError,
  computeOrbFilamentVertex,
  deriveConversationTitleFromMessage,
  archiveAndStartNewConversation,
} from './edithEngine';

test('getEdithInstantGreeting returns personalized or resumed greeting immediately', () => {
  assert.equal(
    getEdithInstantGreeting({ userName: 'Rishi', hasExistingUserMessages: false }),
    'Hello, Rishi. EDITH here. Systems are online. What are we working on today?'
  );
  assert.equal(
    getEdithInstantGreeting({ userName: '', hasExistingUserMessages: false }),
    'Hello. EDITH here. Systems are online. What are we working on today?'
  );
  assert.equal(
    getEdithInstantGreeting({ userName: 'Rishi', hasExistingUserMessages: true }),
    'EDITH here. Ready when you are.'
  );
});

test('deriveConversationTitleFromMessage titles new chats from first user question and preserves custom titles', () => {
  const autoTitle = deriveConversationTitleFromMessage(
    'New Chat',
    'Explain quadratic equations for NDA exam with an example',
    0
  );
  assert.equal(autoTitle, 'Explain quadratic equations for NDA exam w...');

  const keptCustom = deriveConversationTitleFromMessage(
    'My Custom Physics Notes',
    'What is Newton second law?',
    0
  );
  assert.equal(keptCustom, 'My Custom Physics Notes');
});

test('archiveAndStartNewConversation archives non-empty previous chat to history and starts a fresh session', () => {
  const initialConvs = [
    {
      id: 'conv_1',
      title: 'Tactical Sync & NDA I 2027 Strategy',
      createdAt: '2026-10-27T01:00:00.000Z',
      updatedAt: '2026-10-27T01:00:00.000Z',
      mode: 'free_time' as const,
      messageCount: 3,
    },
  ];
  const initialMessages = {
    conv_1: [
      {
        id: 'm1',
        conversationId: 'conv_1',
        role: 'assistant' as const,
        content: 'Hello, Rishi. EDITH here.',
        createdAt: '2026-10-27T01:00:00.000Z',
      },
      {
        id: 'm2',
        conversationId: 'conv_1',
        role: 'user' as const,
        content: 'Give me a 1,600m running pace plan',
        createdAt: '2026-10-27T01:01:00.000Z',
      },
      {
        id: 'm3',
        conversationId: 'conv_1',
        role: 'assistant' as const,
        content: 'Target 82 seconds per 400m lap.',
        createdAt: '2026-10-27T01:01:05.000Z',
      },
    ],
  };

  const result = archiveAndStartNewConversation({
    conversations: initialConvs,
    allMessages: initialMessages,
    currentConversationId: 'conv_1',
    userName: 'Rishi',
    nowMs: 1761528000000,
  });

  assert.equal(result.createdNew, true);
  assert.equal(result.archivedConversationId, 'conv_1');
  assert.equal(result.currentConversationId, 'conv_1761528000000');
  assert.equal(result.conversations.length, 2);
  // New session is at index 0
  assert.equal(result.conversations[0].id, 'conv_1761528000000');
  assert.equal(result.allMessages['conv_1761528000000'].length, 1);
  // Previous session is saved in history at index 1 with derived title and all 3 messages intact
  assert.equal(result.conversations[1].id, 'conv_1');
  assert.equal(result.conversations[1].title, 'Give me a 1,600m running pace plan');
  assert.equal(result.allMessages['conv_1'].length, 3);

  // Starting another new chat immediately when the current chat has 0 user messages reuses the clean session
  const secondResult = archiveAndStartNewConversation({
    conversations: result.conversations,
    allMessages: result.allMessages,
    currentConversationId: result.currentConversationId,
    userName: 'Rishi',
    nowMs: 1761528005000,
  });
  assert.equal(secondResult.createdNew, false);
  assert.equal(secondResult.currentConversationId, 'conv_1761528000000');
  assert.equal(secondResult.conversations.length, 2);
});

test('buildCompactConversationContext compacts long threads while keeping recent turns intact', () => {
  const messages = Array.from({ length: 14 }, (_, idx) => ({
    role: (idx % 2 === 0 ? 'user' : 'assistant') as 'user' | 'assistant',
    content: `Message content number ${idx + 1}`,
  }));

  const compacted = buildCompactConversationContext(messages, 6);
  assert.equal(compacted.recentTurns.length, 6);
  assert.ok(compacted.earlierSummary && compacted.earlierSummary.includes('8 messages compacted'));
  assert.equal(compacted.recentTurns[5].text, 'Message content number 14');
});

test('validateEdithAttachment accepts valid images, PDFs, code, and text and rejects oversized/unsupported files', () => {
  const okImg = validateEdithAttachment({
    name: 'diagram.png',
    type: 'image/png',
    size: 250_000,
  });
  assert.equal(okImg.valid, true);
  assert.equal(okImg.kind, 'image');

  const okCode = validateEdithAttachment({
    name: 'solver.ts',
    type: 'text/plain',
    size: 4096,
  });
  assert.equal(okCode.valid, true);
  assert.equal(okCode.kind, 'code');

  const tooBig = validateEdithAttachment({
    name: 'huge.pdf',
    type: 'application/pdf',
    size: 10 * 1024 * 1024,
  });
  assert.equal(tooBig.valid, false);
  assert.match(tooBig.error || '', /8 MB limit/);

  const badExt = validateEdithAttachment({
    name: 'binary.exe',
    type: 'application/octet-stream',
    size: 2048,
  });
  assert.equal(badExt.valid, false);
});

test('normalizeWebCitations deduplicates and extracts domain names cleanly', () => {
  const chunks = [
    { web: { title: 'UPSC Official', uri: 'https://www.upsc.gov.in/examinations' } },
    { web: { title: 'UPSC Duplicate', uri: 'https://www.upsc.gov.in/examinations' } },
    { web: { title: 'MDN Web Docs', uri: 'https://developer.mozilla.org/en-US/' } },
  ];
  const citations = normalizeWebCitations(chunks);
  assert.equal(citations.length, 2);
  assert.equal(citations[0].domain, 'upsc.gov.in');
  assert.equal(citations[1].domain, 'developer.mozilla.org');
});

test('classifyEdithError maps abort, rate limit, and network errors accurately', () => {
  const aborted = classifyEdithError(new Error('The user aborted a request'));
  assert.equal(aborted.category, 'cancelled');

  const quota = classifyEdithError(new Error('Quota exceeded 429'), 429);
  assert.equal(quota.category, 'rate_limit');
  assert.equal(quota.retryable, true);
});

test('computeOrbFilamentVertex produces bounded finite coordinates across all formations and lifecycle states', () => {
  const states = ['IDLE', 'ACTIVATING', 'LISTENING', 'SEARCHING', 'THINKING', 'RESPONDING', 'ERROR'] as const;
  for (const st of states) {
    for (let t = 0; t <= 15; t += 3.5) {
      const v = computeOrbFilamentVertex(Math.PI / 3, 0.75, t, st, 0.4);
      assert.ok(Number.isFinite(v.x) && Math.abs(v.x) < 4);
      assert.ok(Number.isFinite(v.y) && Math.abs(v.y) < 4);
      assert.ok(Number.isFinite(v.z) && Math.abs(v.z) < 4);
      assert.ok(v.alpha >= 0.08 && v.alpha <= 0.95);
    }
  }
});
