import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PERMISSION_STATE_MAP,
  EDITH_TOOL_REGISTRY,
  INITIAL_APPROVED_NOTIFICATIONS,
  parseNaturalLanguageToolIntent,
  EdithAgentExecutionContext,
} from './edithAgentRegistry';
import { Task, ViewTab } from '../types';

function createMockAgentContext(
  overrides: Partial<EdithAgentExecutionContext> = {}
): {
  ctx: EdithAgentExecutionContext;
  addedTasks: Array<Omit<Task, 'id' | 'date'>>;
  navigatedTabs: ViewTab[];
  timerPresets: number[];
  timerToggledCount: number;
} {
  const addedTasks: Array<Omit<Task, 'id' | 'date'>> = [];
  const navigatedTabs: ViewTab[] = [];
  const timerPresets: number[] = [];
  let timerToggledCount = 0;

  const ctx: EdithAgentExecutionContext = {
    permissions: { ...DEFAULT_PERMISSION_STATE_MAP },
    activeTab: 'mission_control',
    setActiveTab: (tab) => navigatedTabs.push(tab),
    addTask: (task) => addedTasks.push(task),
    setTimerPreset: (mins) => timerPresets.push(mins),
    timerRunning: false,
    toggleTimer: () => {
      timerToggledCount += 1;
    },
    openCoachingUploadModal: () => {},
    notificationsQueue: INITIAL_APPROVED_NOTIFICATIONS,
    ...overrides,
  };

  return {
    ctx,
    addedTasks,
    navigatedTabs,
    timerPresets,
    get timerToggledCount() {
      return timerToggledCount;
    },
  };
}

test('parseNaturalLanguageToolIntent maps required natural language commands accurately', () => {
  const yt = parseNaturalLanguageToolIntent('EDITH, open YouTube');
  assert.ok(yt);
  assert.equal(yt.toolName, 'open_application');
  assert.equal(yt.args.appName, 'youtube');

  const timer = parseNaturalLanguageToolIntent('EDITH, set a 25-minute timer');
  assert.ok(timer);
  assert.equal(timer.toolName, 'set_timer_or_reminder');
  assert.equal(timer.args.durationMinutes, 25);

  const msg = parseNaturalLanguageToolIntent('EDITH, message my friend Arjun that I am studying');
  assert.ok(msg);
  assert.equal(msg.toolName, 'prepare_communication');
  assert.equal(msg.args.recipient, 'friend Arjun');

  const notif = parseNaturalLanguageToolIntent('EDITH, read my notifications');
  assert.ok(notif);
  assert.equal(notif.toolName, 'read_notifications');
});

test('set_timer_or_reminder validates duration and updates Officer OS timer and task planner', async () => {
  const spec = EDITH_TOOL_REGISTRY.set_timer_or_reminder;
  const invalid = spec.validateInput({ durationMinutes: 0 });
  assert.equal(invalid.valid, false);

  const valid = spec.validateInput({ durationMinutes: 25, title: 'NDA Trig Sprint' });
  assert.equal(valid.valid, true);

  const mock = createMockAgentContext();
  const res = await spec.execute(valid.sanitizedArgs!, mock.ctx);
  assert.equal(res.status, 'executed');
  assert.equal(res.verified, true);
  assert.deepEqual(mock.timerPresets, [25]);
  assert.equal(mock.timerToggledCount, 1);
  assert.equal(mock.addedTasks.length, 1);
  assert.equal(mock.addedTasks[0].title, 'NDA Trig Sprint');
});

test('prepare_communication enforces mandatory user confirmation before sending', async () => {
  const spec = EDITH_TOOL_REGISTRY.prepare_communication;
  const valid = spec.validateInput({
    channel: 'message',
    recipient: 'Arjun',
    body: 'Studying Physics now',
  });
  assert.equal(valid.valid, true);

  const mock = createMockAgentContext();
  const unconfirmed = await spec.execute(valid.sanitizedArgs!, mock.ctx, false);
  assert.equal(unconfirmed.status, 'awaiting_confirmation');
  assert.equal(unconfirmed.verified, false);
  assert.ok(unconfirmed.pendingConfirmation);

  const confirmed = await spec.execute(valid.sanitizedArgs!, mock.ctx, true);
  assert.equal(confirmed.status, 'executed');
  assert.equal(confirmed.verified, true);
  assert.ok(confirmed.data?.whatsappHref);
});

test('read_notifications blocks access when permission is not granted and filters by allowed categories when granted', async () => {
  const spec = EDITH_TOOL_REGISTRY.read_notifications;
  const valid = spec.validateInput({});
  assert.equal(valid.valid, true);

  // Blocked by default (notification_listener is not_requested)
  const mockBlocked = createMockAgentContext();
  const blockedRes = await spec.execute(valid.sanitizedArgs!, mockBlocked.ctx);
  assert.equal(blockedRes.status, 'blocked_permission');
  assert.equal(blockedRes.requiredPermission, 'notification_listener');

  // Granted with study_reminders & exam_alerts only
  const mockGranted = createMockAgentContext({
    permissions: {
      ...DEFAULT_PERMISSION_STATE_MAP,
      notification_listener: 'granted',
      allowedNotificationCategories: ['study_reminders'],
    },
  });
  const grantedRes = await spec.execute(valid.sanitizedArgs!, mockGranted.ctx);
  assert.equal(grantedRes.status, 'executed');
  assert.equal(grantedRes.data?.notifications.length, 1);
  assert.equal(grantedRes.data?.notifications[0].category, 'study_reminders');
});
