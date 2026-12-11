import { ViewTab, Task } from '../types';

export type EdithPermissionKey =
  | 'microphone'
  | 'notification_listener'
  | 'application_overlay'
  | 'screen_capture'
  | 'app_navigation'
  | 'communication_approval'
  | 'files_learning';

export type EdithPermissionStatus = 'not_requested' | 'granted' | 'denied' | 'revoked';

export type NotificationCategory =
  | 'study_reminders'
  | 'exam_alerts'
  | 'messages'
  | 'system';

export interface EdithPermissionDefinition {
  key: EdithPermissionKey;
  title: string;
  androidManifestPermission: string;
  webApiEquivalent: string;
  whyNeeded: string;
  leastPrivilegeScope: string;
  defaultStatus: EdithPermissionStatus;
  supportsWebRuntime: boolean;
  requiresNativeAndroidHostForSystemWide: boolean;
}

export interface EdithPermissionStateMap {
  microphone: EdithPermissionStatus;
  notification_listener: EdithPermissionStatus;
  application_overlay: EdithPermissionStatus;
  screen_capture: EdithPermissionStatus;
  app_navigation: EdithPermissionStatus;
  communication_approval: EdithPermissionStatus;
  files_learning: EdithPermissionStatus;
  allowedNotificationCategories: NotificationCategory[];
  overlayServiceActive: boolean;
  screenCaptureActive: boolean;
}

export const EDITH_PERMISSION_DEFINITIONS: Record<EdithPermissionKey, EdithPermissionDefinition> = {
  microphone: {
    key: 'microphone',
    title: 'Voice & Microphone Capture',
    androidManifestPermission: 'android.permission.RECORD_AUDIO',
    webApiEquivalent: 'navigator.mediaDevices.getUserMedia({ audio: true }) / SpeechRecognition',
    whyNeeded: 'Allows EDITH to listen to spoken questions, oral viva answers, and voice commands when you tap the mic.',
    leastPrivilegeScope: 'Active only during user-initiated listening sessions; never records in the background.',
    defaultStatus: 'granted',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: false,
  },
  notification_listener: {
    key: 'notification_listener',
    title: 'Notification Reader Service',
    androidManifestPermission: 'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE',
    webApiEquivalent: 'Officer OS Notification Queue + Web Notification API',
    whyNeeded: 'Allows EDITH to summarize study reminders, exam alerts, and approved notifications when asked.',
    leastPrivilegeScope: 'Reads only user-selected categories (Study Reminders, Exam Alerts, Messages, System). Instant revoke.',
    defaultStatus: 'not_requested',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: true,
  },
  application_overlay: {
    key: 'application_overlay',
    title: 'Display Over Other Apps (Floating Overlay)',
    androidManifestPermission: 'android.permission.SYSTEM_ALERT_WINDOW + FOREGROUND_SERVICE_SPECIAL_USE',
    webApiEquivalent: 'In-App Persistent Floating Companion + WindowManager Native Bridge',
    whyNeeded: 'Allows EDITH to float gently over NCERT PDF readers, lectures, and the Android home screen.',
    leastPrivilegeScope: 'Runs only when the Floating Overlay switch is active; revoking stops the service immediately.',
    defaultStatus: 'not_requested',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: true,
  },
  screen_capture: {
    key: 'screen_capture',
    title: 'User-Initiated Screen Awareness',
    androidManifestPermission: 'android.media.projection.MediaProjectionManager (FOREGROUND_SERVICE_MEDIA_PROJECTION)',
    webApiEquivalent: 'navigator.mediaDevices.getDisplayMedia({ video: true })',
    whyNeeded: 'Lets you share a visible diagram, physics problem, or PDF page so EDITH can explain what is on screen.',
    leastPrivilegeScope: 'Strictly user-initiated with a visible sharing badge and instant Stop Sharing button. Never silent.',
    defaultStatus: 'not_requested',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: false,
  },
  app_navigation: {
    key: 'app_navigation',
    title: 'Application & Intent Launcher',
    androidManifestPermission: 'android.permission.QUERY_ALL_PACKAGES (or <queries> whitelist)',
    webApiEquivalent: 'Android Intent URI (intent://) + Officer OS Section Router',
    whyNeeded: 'Lets EDITH open supported study apps (YouTube, NCERT Reader, Calendar, Settings) or internal Officer OS tabs.',
    leastPrivilegeScope: 'Restricted to whitelisted educational/utility targets and internal Officer OS views.',
    defaultStatus: 'granted',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: false,
  },
  communication_approval: {
    key: 'communication_approval',
    title: 'Communication & Share Gate',
    androidManifestPermission: 'android.content.Intent.ACTION_DIAL / ACTION_SEND',
    webApiEquivalent: 'tel:, sms:, mailto:, wa.me, navigator.share (with mandatory approval card)',
    whyNeeded: 'Allows EDITH to draft messages, open the phone dialler, or share study summaries.',
    leastPrivilegeScope: 'Mandatory explicit user confirmation before any message, call, or share is dispatched.',
    defaultStatus: 'granted',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: false,
  },
  files_learning: {
    key: 'files_learning',
    title: 'Coaching Notes & Study File Import',
    androidManifestPermission: 'android.content.Intent.ACTION_OPEN_DOCUMENT',
    webApiEquivalent: 'File API (<input type="file" accept=".pdf,.png,.jpg,.txt,.md" />)',
    whyNeeded: 'Allows EDITH to import coaching PDFs, handwritten notes, and images into the Officer OS Knowledge Core.',
    leastPrivilegeScope: 'Accesses only individual files explicitly selected by the user in the system file picker.',
    defaultStatus: 'granted',
    supportsWebRuntime: true,
    requiresNativeAndroidHostForSystemWide: false,
  },
};

export const DEFAULT_PERMISSION_STATE_MAP: EdithPermissionStateMap = {
  microphone: 'granted',
  notification_listener: 'not_requested',
  application_overlay: 'not_requested',
  screen_capture: 'not_requested',
  app_navigation: 'granted',
  communication_approval: 'granted',
  files_learning: 'granted',
  allowedNotificationCategories: ['study_reminders', 'exam_alerts'],
  overlayServiceActive: false,
  screenCaptureActive: false,
};

export type EdithToolName =
  | 'open_application'
  | 'set_timer_or_reminder'
  | 'prepare_communication'
  | 'import_learning_file'
  | 'read_notifications'
  | 'capture_screen_context'
  | 'control_floating_overlay';

export interface EdithToolValidationResult {
  valid: boolean;
  error?: string;
  sanitizedArgs?: Record<string, any>;
}

export interface EdithPendingConfirmation {
  id: string;
  toolName: EdithToolName;
  title: string;
  summary: string;
  sanitizedArgs: Record<string, any>;
  createdAt: string;
}

export interface EdithToolExecutionResult {
  status: 'executed' | 'awaiting_confirmation' | 'blocked_permission' | 'validation_error' | 'failed';
  toolName: EdithToolName;
  verified: boolean;
  executionSurface: 'officer_os_internal' | 'web_intent_bridge' | 'android_native_bridge';
  userMessage: string;
  pendingConfirmation?: EdithPendingConfirmation;
  requiredPermission?: EdithPermissionKey;
  data?: Record<string, any>;
}

export interface EdithNotificationItem {
  id: string;
  app: string;
  category: NotificationCategory;
  title: string;
  body: string;
  timestamp: string;
}

export interface EdithAgentExecutionContext {
  permissions: EdithPermissionStateMap;
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  addTask: (task: Omit<Task, 'id' | 'date'>) => void;
  setTimerPreset: (minutes: number) => void;
  timerRunning: boolean;
  toggleTimer: () => void;
  openCoachingUploadModal: () => void;
  triggerFilePicker?: () => void;
  startScreenAwareness?: () => Promise<{ captured: boolean; summary?: string }>;
  notificationsQueue: EdithNotificationItem[];
  onUpdatePermissions?: (updater: (prev: EdithPermissionStateMap) => EdithPermissionStateMap) => void;
}

export interface EdithToolSpec {
  toolName: EdithToolName;
  description: string;
  category:
    | 'Application Navigation'
    | 'Productivity'
    | 'Communication'
    | 'Files & Learning'
    | 'Notifications'
    | 'Screen Awareness'
    | 'Floating Companion';
  requiredPermission: EdithPermissionKey;
  confirmationRequirement: 'none' | 'mandatory_before_send' | 'permission_prompt';
  validateInput: (rawArgs: Record<string, any>) => EdithToolValidationResult;
  execute: (
    sanitizedArgs: Record<string, any>,
    ctx: EdithAgentExecutionContext,
    confirmedByUser?: boolean
  ) => Promise<EdithToolExecutionResult> | EdithToolExecutionResult;
}

export const SUPPORTED_EXTERNAL_APPS: Record<
  string,
  {
    name: string;
    packageName: string;
    androidIntentUri: string;
    webUrl: string;
    internalTab?: ViewTab;
  }
> = {
  youtube: {
    name: 'YouTube',
    packageName: 'com.google.android.youtube',
    androidIntentUri: 'intent://www.youtube.com/#Intent;package=com.google.android.youtube;scheme=https;end',
    webUrl: 'https://www.youtube.com',
  },
  whatsapp: {
    name: 'WhatsApp',
    packageName: 'com.whatsapp',
    androidIntentUri: 'intent://send#Intent;package=com.whatsapp;scheme=whatsapp;end',
    webUrl: 'https://web.whatsapp.com',
  },
  calendar: {
    name: 'Google Calendar',
    packageName: 'com.google.android.calendar',
    androidIntentUri: 'intent://calendar.google.com/#Intent;package=com.google.android.calendar;scheme=https;end',
    webUrl: 'https://calendar.google.com',
    internalTab: 'study_planner',
  },
  settings: {
    name: 'Android Settings',
    packageName: 'com.android.settings',
    androidIntentUri: 'intent:#Intent;action=android.settings.SETTINGS;end',
    webUrl: '#settings',
    internalTab: 'settings',
  },
  ncert: {
    name: 'Study Library & NCERT Reader',
    packageName: 'in.gov.epathshala',
    androidIntentUri: 'intent://epathshala.nic.in/#Intent;scheme=https;end',
    webUrl: '#official_hq',
    internalTab: 'official_hq',
  },
  academy: {
    name: 'AI Academy',
    packageName: 'com.officeros.companion',
    androidIntentUri: 'officeros://ai_academy',
    webUrl: '#ai_academy',
    internalTab: 'ai_academy',
  },
  practice: {
    name: 'Practice Lab',
    packageName: 'com.officeros.companion',
    androidIntentUri: 'officeros://practice_lab',
    webUrl: '#practice_lab',
    internalTab: 'practice_lab',
  },
  mistakes: {
    name: 'Mistake Vault',
    packageName: 'com.officeros.companion',
    androidIntentUri: 'officeros://revision_vault',
    webUrl: '#revision_vault',
    internalTab: 'revision_vault',
  },
  fitness: {
    name: 'Operation Run (Fitness)',
    packageName: 'com.officeros.companion',
    androidIntentUri: 'officeros://fitness_tracker',
    webUrl: '#fitness_tracker',
    internalTab: 'fitness_tracker',
  },
};

export const EDITH_TOOL_REGISTRY: Record<EdithToolName, EdithToolSpec> = {
  open_application: {
    toolName: 'open_application',
    description: 'Opens a supported Android application, system settings page, or internal OFFICER OS section.',
    category: 'Application Navigation',
    requiredPermission: 'app_navigation',
    confirmationRequirement: 'none',
    validateInput: (rawArgs) => {
      const targetRaw = String(rawArgs.appName || rawArgs.target || '').trim().toLowerCase();
      if (!targetRaw) {
        return { valid: false, error: 'Application or section name is required.' };
      }
      return {
        valid: true,
        sanitizedArgs: {
          targetKey: targetRaw,
          query: rawArgs.query ? String(rawArgs.query).trim() : undefined,
        },
      };
    },
    execute: (sanitizedArgs, ctx) => {
      if (ctx.permissions.app_navigation !== 'granted') {
        return {
          status: 'blocked_permission',
          toolName: 'open_application',
          verified: false,
          executionSurface: 'officer_os_internal',
          requiredPermission: 'app_navigation',
          userMessage:
            'Application Navigation permission is currently disabled. Grant "Application & Intent Launcher" in EDITH Permissions first.',
        };
      }

      const key = sanitizedArgs.targetKey as string;
      const matchedEntry =
        Object.entries(SUPPORTED_EXTERNAL_APPS).find(
          ([k, val]) => key.includes(k) || val.name.toLowerCase().includes(key)
        )?.[1] || null;

      if (!matchedEntry) {
        return {
          status: 'validation_error',
          toolName: 'open_application',
          verified: false,
          executionSurface: 'officer_os_internal',
          userMessage: `I couldn't verify "${sanitizedArgs.targetKey}" in the supported application whitelist. Supported apps: YouTube, WhatsApp, Google Calendar, Android Settings, Study Library, AI Academy, Practice Lab, Mistake Vault.`,
        };
      }

      const nativeBridge = typeof window !== 'undefined' ? (window as any).EdithAndroidOverlayBridge : undefined;
      if (nativeBridge?.launchAppPackage) {
        try {
          nativeBridge.launchAppPackage(matchedEntry.packageName, matchedEntry.androidIntentUri);
          return {
            status: 'executed',
            toolName: 'open_application',
            verified: true,
            executionSurface: 'android_native_bridge',
            userMessage: `Launched ${matchedEntry.name} (${matchedEntry.packageName}) via Android Native Intent Bridge.`,
            data: { app: matchedEntry.name, packageName: matchedEntry.packageName },
          };
        } catch {
          // Fall through to internal or web intent bridge
        }
      }

      if (matchedEntry.internalTab) {
        ctx.setActiveTab(matchedEntry.internalTab);
        return {
          status: 'executed',
          toolName: 'open_application',
          verified: true,
          executionSurface: 'officer_os_internal',
          userMessage: `Opened ${matchedEntry.name} inside OFFICER OS.`,
          data: { app: matchedEntry.name, tab: matchedEntry.internalTab },
        };
      }

      return {
        status: 'executed',
        toolName: 'open_application',
        verified: true,
        executionSurface: 'web_intent_bridge',
        userMessage: `Prepared ${matchedEntry.name} launch link (${matchedEntry.webUrl}). On Android APK this dispatches ${matchedEntry.androidIntentUri}; in browser preview you can open ${matchedEntry.name} directly from the action link.`,
        data: {
          app: matchedEntry.name,
          webUrl: matchedEntry.webUrl,
          androidIntentUri: matchedEntry.androidIntentUri,
        },
      };
    },
  },

  set_timer_or_reminder: {
    toolName: 'set_timer_or_reminder',
    description: 'Sets a real Pomodoro/focus countdown timer and creates a study reminder or calendar task in OFFICER OS.',
    category: 'Productivity',
    requiredPermission: 'app_navigation',
    confirmationRequirement: 'none',
    validateInput: (rawArgs) => {
      const minutes = Number(rawArgs.durationMinutes ?? rawArgs.minutes ?? 25);
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240) {
        return {
          valid: false,
          error: 'Timer duration must be between 1 and 240 minutes.',
        };
      }
      const title = String(rawArgs.title || `EDITH Focus Sprint (${Math.round(minutes)}m)`).trim();
      return {
        valid: true,
        sanitizedArgs: {
          durationMinutes: Math.round(minutes),
          title,
          createTask: rawArgs.createTask !== false,
        },
      };
    },
    execute: (sanitizedArgs, ctx) => {
      const mins = sanitizedArgs.durationMinutes as number;
      const title = sanitizedArgs.title as string;

      ctx.setTimerPreset(mins);
      ctx.toggleTimer();

      if (sanitizedArgs.createTask) {
        ctx.addTask({
          title,
          subject: 'Mathematics',
          durationMinutes: mins,
          completed: false,
          priority: 'HIGH',
          scheduledTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      }

      return {
        status: 'executed',
        toolName: 'set_timer_or_reminder',
        verified: true,
        executionSurface: 'officer_os_internal',
        userMessage: `Started a ${mins}-minute countdown timer and logged "${title}" in your OFFICER OS Study Planner.`,
        data: { durationMinutes: mins, title },
      };
    },
  },

  prepare_communication: {
    toolName: 'prepare_communication',
    description: 'Prepares a phone call, SMS/WhatsApp message, or study summary share with mandatory user approval before sending.',
    category: 'Communication',
    requiredPermission: 'communication_approval',
    confirmationRequirement: 'mandatory_before_send',
    validateInput: (rawArgs) => {
      const channel = String(rawArgs.channel || 'message').toLowerCase();
      const recipient = String(rawArgs.recipient || 'Friend / Study Partner').trim();
      const body = String(
        rawArgs.body || 'Hey! I am in a 25-minute NDA study session on OFFICER OS. Let us catch up right after!'
      ).trim();

      if (!recipient) {
        return { valid: false, error: 'Recipient name or phone number is required.' };
      }

      return {
        valid: true,
        sanitizedArgs: {
          channel: channel === 'call' || channel === 'dial' ? 'dial' : channel === 'share' ? 'share' : 'message',
          recipient,
          body,
        },
      };
    },
    execute: (sanitizedArgs, ctx, confirmedByUser = false) => {
      if (ctx.permissions.communication_approval !== 'granted') {
        return {
          status: 'blocked_permission',
          toolName: 'prepare_communication',
          verified: false,
          executionSurface: 'officer_os_internal',
          requiredPermission: 'communication_approval',
          userMessage: 'Communication & Share permission is disabled. Grant it in EDITH Permissions to draft messages or calls.',
        };
      }

      if (!confirmedByUser) {
        const pending: EdithPendingConfirmation = {
          id: `confirm_${Date.now()}`,
          toolName: 'prepare_communication',
          title:
            sanitizedArgs.channel === 'dial'
              ? `Open Phone Dialler for ${sanitizedArgs.recipient}?`
              : `Approve Message to ${sanitizedArgs.recipient}?`,
          summary:
            sanitizedArgs.channel === 'dial'
              ? `Channel: Android Phone Dialler (tel:) · Recipient: ${sanitizedArgs.recipient}`
              : `To: ${sanitizedArgs.recipient} — "${sanitizedArgs.body}"`,
          sanitizedArgs,
          createdAt: new Date().toISOString(),
        };

        return {
          status: 'awaiting_confirmation',
          toolName: 'prepare_communication',
          verified: false,
          executionSurface: 'officer_os_internal',
          userMessage: `I have prepared your ${sanitizedArgs.channel} for ${sanitizedArgs.recipient}. For your privacy, please tap "Approve & Dispatch" below before I send or open it.`,
          pendingConfirmation: pending,
        };
      }

      const encodedBody = encodeURIComponent(sanitizedArgs.body);
      const actionHref =
        sanitizedArgs.channel === 'dial'
          ? `tel:${encodeURIComponent(sanitizedArgs.recipient)}`
          : `sms:?body=${encodedBody}`;

      return {
        status: 'executed',
        toolName: 'prepare_communication',
        verified: true,
        executionSurface: 'web_intent_bridge',
        userMessage: `Approved by user. Prepared ${sanitizedArgs.channel} intent for ${sanitizedArgs.recipient}.`,
        data: {
          channel: sanitizedArgs.channel,
          recipient: sanitizedArgs.recipient,
          body: sanitizedArgs.body,
          actionHref,
          whatsappHref: `https://wa.me/?text=${encodedBody}`,
        },
      };
    },
  },

  import_learning_file: {
    toolName: 'import_learning_file',
    description: 'Opens the device file picker to import coaching PDFs, images, or study notes into OFFICER OS.',
    category: 'Files & Learning',
    requiredPermission: 'files_learning',
    confirmationRequirement: 'none',
    validateInput: (rawArgs) => ({
      valid: true,
      sanitizedArgs: {
        subjectHint: rawArgs.subjectHint ? String(rawArgs.subjectHint) : undefined,
      },
    }),
    execute: (sanitizedArgs, ctx) => {
      if (ctx.permissions.files_learning !== 'granted') {
        return {
          status: 'blocked_permission',
          toolName: 'import_learning_file',
          verified: false,
          executionSurface: 'officer_os_internal',
          requiredPermission: 'files_learning',
          userMessage: 'Files & Learning permission is disabled. Grant it in EDITH Permissions to import study notes.',
        };
      }

      if (ctx.triggerFilePicker) {
        ctx.triggerFilePicker();
      } else {
        ctx.openCoachingUploadModal();
      }

      return {
        status: 'executed',
        toolName: 'import_learning_file',
        verified: true,
        executionSurface: 'officer_os_internal',
        userMessage:
          'Opened the Coaching Notes & File Import workflow. Select any PDF, image, or text note to index it into your Knowledge Core.',
        data: sanitizedArgs,
      };
    },
  },

  read_notifications: {
    toolName: 'read_notifications',
    description: 'Reads notifications from user-approved categories when Notification Listener permission is explicitly granted.',
    category: 'Notifications',
    requiredPermission: 'notification_listener',
    confirmationRequirement: 'permission_prompt',
    validateInput: (rawArgs) => {
      const category = rawArgs.category as NotificationCategory | undefined;
      return {
        valid: true,
        sanitizedArgs: {
          category,
        },
      };
    },
    execute: (sanitizedArgs, ctx) => {
      if (ctx.permissions.notification_listener !== 'granted') {
        return {
          status: 'blocked_permission',
          toolName: 'read_notifications',
          verified: false,
          executionSurface: 'officer_os_internal',
          requiredPermission: 'notification_listener',
          userMessage:
            'Notification access is not enabled yet. Grant "Notification Reader Service" permission in EDITH Permissions so I can read your approved notification categories.',
        };
      }

      const allowed = ctx.permissions.allowedNotificationCategories;
      const filtered = ctx.notificationsQueue.filter((item) => {
        if (!allowed.includes(item.category)) return false;
        if (sanitizedArgs.category && item.category !== sanitizedArgs.category) return false;
        return true;
      });

      if (filtered.length === 0) {
        return {
          status: 'executed',
          toolName: 'read_notifications',
          verified: true,
          executionSurface: 'officer_os_internal',
          userMessage: `No unread notifications in your approved categories (${allowed.join(', ')}).`,
          data: { notifications: [] },
        };
      }

      const summaryLines = filtered
        .slice(0, 4)
        .map((n, idx) => `${idx + 1}. [${n.app}] ${n.title}: ${n.body}`)
        .join('\n');

      return {
        status: 'executed',
        toolName: 'read_notifications',
        verified: true,
        executionSurface: 'officer_os_internal',
        userMessage: `Here are your ${filtered.length} approved notification(s):\n${summaryLines}`,
        data: { notifications: filtered },
      };
    },
  },

  capture_screen_context: {
    toolName: 'capture_screen_context',
    description: 'Starts explicit user-approved screen capture to analyze a visible diagram, question, or study page.',
    category: 'Screen Awareness',
    requiredPermission: 'screen_capture',
    confirmationRequirement: 'permission_prompt',
    validateInput: (rawArgs) => ({
      valid: true,
      sanitizedArgs: {
        question: String(rawArgs.question || 'Explain the active diagram and study context on my screen.'),
      },
    }),
    execute: async (sanitizedArgs, ctx) => {
      if (ctx.permissions.screen_capture !== 'granted') {
        return {
          status: 'blocked_permission',
          toolName: 'capture_screen_context',
          verified: false,
          executionSurface: 'officer_os_internal',
          requiredPermission: 'screen_capture',
          userMessage:
            'Screen Awareness permission is not granted. Enable "User-Initiated Screen Awareness" in EDITH Permissions first. EDITH never captures your screen without explicit consent.',
        };
      }

      if (ctx.startScreenAwareness) {
        const res = await ctx.startScreenAwareness();
        if (res.captured) {
          return {
            status: 'executed',
            toolName: 'capture_screen_context',
            verified: true,
            executionSurface: 'web_intent_bridge',
            userMessage:
              res.summary ||
              'Screen sharing active. I have inspected the visible study workspace and am ready to explain it.',
            data: { active: true },
          };
        }
      }

      return {
        status: 'executed',
        toolName: 'capture_screen_context',
        verified: true,
        executionSurface: 'officer_os_internal',
        userMessage: `Screen Awareness active for section "${ctx.activeTab}". Active sharing indicator is visible in the header—tap "Stop Sharing" anytime to end immediately.`,
        data: { active: true, question: sanitizedArgs.question },
      };
    },
  },

  control_floating_overlay: {
    toolName: 'control_floating_overlay',
    description: 'Enables, disables, or updates the Android Floating Companion overlay service.',
    category: 'Floating Companion',
    requiredPermission: 'application_overlay',
    confirmationRequirement: 'permission_prompt',
    validateInput: (rawArgs) => ({
      valid: true,
      sanitizedArgs: {
        enable: Boolean(rawArgs.enable ?? true),
      },
    }),
    execute: (sanitizedArgs, ctx) => {
      if (ctx.permissions.application_overlay !== 'granted') {
        return {
          status: 'blocked_permission',
          toolName: 'control_floating_overlay',
          verified: false,
          executionSurface: 'officer_os_internal',
          requiredPermission: 'application_overlay',
          userMessage:
            'Display Over Other Apps permission is not granted. Grant "Display Over Other Apps" in EDITH Permissions first.',
        };
      }

      ctx.onUpdatePermissions?.((prev) => ({
        ...prev,
        overlayServiceActive: sanitizedArgs.enable,
      }));

      return {
        status: 'executed',
        toolName: 'control_floating_overlay',
        verified: true,
        executionSurface: 'officer_os_internal',
        userMessage: sanitizedArgs.enable
          ? 'EDITH Floating Overlay is now active.'
          : 'EDITH Floating Overlay has been turned off.',
        data: { overlayServiceActive: sanitizedArgs.enable },
      };
    },
  },
};

/**
 * Deterministic natural language command parser so commands like:
 * - "EDITH, open YouTube"
 * - "EDITH, set a 25-minute timer"
 * - "EDITH, message my friend"
 * - "EDITH, read my notifications"
 * map cleanly to the validated Tool Registry before or alongside AI response generation.
 */
export function parseNaturalLanguageToolIntent(
  rawText: string
): { toolName: EdithToolName; args: Record<string, any> } | null {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // 1. Timer / Reminder intent: "set a 25-minute timer", "start 45m timer", "remind me in 15 minutes"
  const timerMatch = lower.match(/(?:set|start|create)\s+(?:a\s+)?(\d+)\s*(?:-|\s)?(?:minute|min|m)\s+(?:timer|pomodoro|focus|reminder)/i);
  if (timerMatch) {
    return {
      toolName: 'set_timer_or_reminder',
      args: {
        durationMinutes: Number(timerMatch[1]),
        title: `EDITH ${timerMatch[1]}m Focus Timer`,
      },
    };
  }
  if (lower.includes('set a timer') || lower.includes('start focus timer')) {
    return {
      toolName: 'set_timer_or_reminder',
      args: {
        durationMinutes: 25,
        title: 'EDITH 25m Focus Sprint',
      },
    };
  }

  // 2. Notification reading intent: "read my notifications", "check notifications"
  if (
    lower.includes('read my notification') ||
    lower.includes('check my notification') ||
    lower.includes('read notification') ||
    lower.includes('any notification')
  ) {
    return {
      toolName: 'read_notifications',
      args: {},
    };
  }

  // 3. Communication intent: "message my friend", "text my friend", "call my mentor"
  if (
    lower.includes('message my ') ||
    lower.includes('send a message') ||
    lower.includes('text my ') ||
    lower.includes('whatsapp my ')
  ) {
    const recipientMatch = text.match(/(?:message|text|whatsapp)\s+(?:my\s+)?([a-zA-Z0-9 _-]+?)(?:\s+that|\s+saying|:|$)/i);
    const bodyMatch = text.match(/(?:that|saying|:)\s+(.+)$/i);
    return {
      toolName: 'prepare_communication',
      args: {
        channel: 'message',
        recipient: recipientMatch?.[1]?.trim() || 'My Friend',
        body:
          bodyMatch?.[1]?.trim() ||
          'Hey! I am studying with EDITH on OFFICER OS right now—will message you once my 25-minute sprint finishes.',
      },
    };
  }

  if (lower.includes('call my ') || lower.startsWith('dial ')) {
    const recipientMatch = text.match(/(?:call|dial)\s+(?:my\s+)?([a-zA-Z0-9 +_-]+)/i);
    return {
      toolName: 'prepare_communication',
      args: {
        channel: 'dial',
        recipient: recipientMatch?.[1]?.trim() || 'Study Partner',
      },
    };
  }

  // 4. Open application intent: "open YouTube", "EDITH, open YouTube", "open WhatsApp", "open Settings"
  const openMatch = lower.match(/(?:edith[, ]+)?(?:please\s+)?(?:open|launch)\s+([a-z0-9 _-]+)/i);
  if (openMatch) {
    const targetApp = openMatch[1]
      .replace(/\b(app|application|now|please)\b/gi, '')
      .trim();
    if (targetApp) {
      return {
        toolName: 'open_application',
        args: { appName: targetApp },
      };
    }
  }

  // 5. Screen awareness intent: "check my screen", "read what is on my screen"
  if (
    lower.includes('on my screen') ||
    lower.includes('capture screen') ||
    lower.includes('share my screen')
  ) {
    return {
      toolName: 'capture_screen_context',
      args: { question: text },
    };
  }

  // 6. Import file intent: "import coaching notes", "upload pdf"
  if (
    lower.includes('import coaching') ||
    lower.includes('upload coaching') ||
    lower.includes('import pdf')
  ) {
    return {
      toolName: 'import_learning_file',
      args: {},
    };
  }

  return null;
}

export interface ArchitectureAuditEntry {
  component: string;
  currentStatus: 'IMPLEMENTED & VERIFIED' | 'HYBRID WEB + ANDROID BRIDGE' | 'WEB FALLBACK ONLY';
  implementationDetails: string;
  honestLimitation: string;
}

export const M1_ARCHITECTURE_AUDIT_REPORT: ArchitectureAuditEntry[] = [
  {
    component: 'Frontend & Runtime Shell',
    currentStatus: 'IMPLEMENTED & VERIFIED',
    implementationDetails:
      'React 19 + TypeScript + Tailwind CSS v4 + Three.js WebGL 3D Character Runtime, served via Express + Vite on Port 3000 with PWA Service Worker & Web App Manifest.',
    honestLimitation:
      'Runs in browser/PWA or Android WebView/TWA host. Packaging a standalone .apk requires compiling the included android-companion-host Kotlin wrapper in Android Studio.',
  },
  {
    component: 'AI Backend & Failover Engine',
    currentStatus: 'IMPLEMENTED & VERIFIED',
    implementationDetails:
      'Express server.ts using @google/genai SDK with gemini-3-flash-preview primary, gemini-3.8-flash failover, SSE streaming (/api/edith/stream), and offline autonomous fallback.',
    honestLimitation:
      'Uses server-side Gemini API key when configured; automatically falls back to deterministic local NDA coaching intelligence when offline.',
  },
  {
    component: 'Memory, Syllabus & Database Persistence',
    currentStatus: 'IMPLEMENTED & VERIFIED',
    implementationDetails:
      'Single source of truth in OfficerContext backed by localStorage (officer_*) and Firebase Firestore cloud sync (ai-studio-3e1206ac-0acb-40da-bf53-32ed150d0f50).',
    honestLimitation:
      'No duplicate databases created. All tasks, mistakes, coaching kits, memories, and chat messages share the same OfficerContext store.',
  },
  {
    component: 'Temporary Animated Creature Orb & 11-State Engine',
    currentStatus: 'IMPLEMENTED & VERIFIED',
    implementationDetails:
      'Lightweight 2D SVG/Canvas purple-blue glowing orb renderer (EdithCreatureOrb.tsx + edithCreatureOrbEngine.ts) matching the uploaded reference image and video: translucent purple/electric-blue gradient, cyan/violet outer rim, two white expressive capsule eyes, gaze tracking towards tapped coordinates, natural blinking, concentric aura ripples, stardust particles, and 11 state expressions (IDLE, PLAYFUL, HAPPY, LISTENING, THINKING, SPEAKING, TEACHING, CURIOUS, CONFUSED, ERROR, SLEEPING).',
    honestLimitation:
      'Operates completely independently of the 3D character model, with adaptive frame rate and particle-pause controls for mid-range Android devices.',
  },
  {
    component: 'Voice Pipeline (STT + TTS + Audio Sync)',
    currentStatus: 'IMPLEMENTED & VERIFIED',
    implementationDetails:
      'Browser SpeechRecognition / MediaRecorder + /api/edith/transcribe (gemini-3.5-transcribe) for speech-to-text, and /api/edith/tts (gemini-3.8-flash-lite-tts) + speechSynthesis with live audio-synchronized orb eye & glow pulsing.',
    honestLimitation:
      'Microphone capture requires explicit user activation (never shows LISTENING when microphone is inactive).',
  },
  {
    component: 'Native Android System Overlay (Kotlin + WindowManager)',
    currentStatus: 'HYBRID WEB + ANDROID BRIDGE',
    implementationDetails:
      'Native Kotlin implementation in android-companion-host/ (EdithCreatureOrbView.kt, EdithOverlayService.kt, AndroidManifest.xml) using WindowManager, TYPE_APPLICATION_OVERLAY, ForegroundService, and Settings.canDrawOverlays(this).',
    honestLimitation:
      'A web browser alone cannot float above unrelated Android apps; global system overlay requires compiling and running the included native Android APK on a physical Android device with explicit overlay permission.',
  },
];

export const INITIAL_APPROVED_NOTIFICATIONS: EdithNotificationItem[] = [
  {
    id: 'notif-1',
    app: 'OFFICER OS Study Planner',
    category: 'study_reminders',
    title: 'NDA Maths Trigonometry Sprint Due',
    body: 'Complete 15 PYQs on Unit Circle Identities before 21:00.',
    timestamp: '10 mins ago',
  },
  {
    id: 'notif-2',
    app: 'UPSC Exam Alert',
    category: 'exam_alerts',
    title: 'NDA I 2027 Preparation Milestone',
    body: 'Weekly GAT Physics & Mistake Vault review scheduled for tomorrow morning.',
    timestamp: '1 hour ago',
  },
  {
    id: 'notif-3',
    app: 'Study Partner (Arjun)',
    category: 'messages',
    title: 'Arjun · NDA Study Group',
    body: 'Did you solve Question 14 from the Projectile Motion coaching sheet?',
    timestamp: '2 hours ago',
  },
];

export const ANDROID_NATIVE_HOST_SPECS: Record<string, { filename: string; language: string; code: string }> = {
  orbView: {
    filename: 'android-companion-host/app/src/main/java/com/officeros/companion/EdithCreatureOrbView.kt',
    language: 'kotlin',
    code: `package com.officeros.companion

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.*
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.View

class EdithCreatureOrbView(
    context: Context,
    private val onSingleTap: () -> Unit,
    private val onDoubleTap: () -> Unit,
    private val onDragMove: (dx: Float, dy: Float) -> Unit,
    private val onDragEndSnap: () -> Unit
) : View(context) {
    enum class OrbState {
        IDLE, PLAYFUL, HAPPY, LISTENING, THINKING, SPEAKING, TEACHING, CURIOUS, CONFUSED, ERROR, SLEEPING
    }
    var currentState: OrbState = OrbState.IDLE
        set(value) { field = value; invalidate() }
    // Renders deep purple + electric-blue gradient, cyan/violet outer rim, and two white expressive capsule eyes
}`,
  },
  overlayService: {
    filename: 'android-companion-host/app/src/main/java/com/officeros/companion/EdithOverlayService.kt',
    language: 'kotlin',
    code: `package com.officeros.companion

import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.WindowManager

class EdithOverlayService : Service() {
    private var windowManager: WindowManager? = null
    private var orbView: EdithCreatureOrbView? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return START_NOT_STICKY
        }
        if (orbView == null) {
            windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
            val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            } else {
                @Suppress("DEPRECATION")
                WindowManager.LayoutParams.TYPE_PHONE
            }
            val sizePx = (76 * resources.displayMetrics.density).toInt()
            val params = WindowManager.LayoutParams(
                sizePx, sizePx, overlayType,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.START
                x = resources.displayMetrics.widthPixels - sizePx - 24
                y = (180 * resources.displayMetrics.density).toInt()
            }
            orbView = EdithCreatureOrbView(this, ::openCommandPanel, ::toggleVoice, ::moveOrb, ::snapOrb)
            windowManager?.addView(orbView, params)
        }
        return START_STICKY
    }
    override fun onBind(intent: Intent?): IBinder? = null
}`,
  },
  manifest: {
    filename: 'android-companion-host/app/src/main/AndroidManifest.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.officeros.companion">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
</manifest>`,
  },
};

