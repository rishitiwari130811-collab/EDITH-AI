/**
 * OFFICER OS — Design System Tokens
 * Primary Visual Reference: Premium pastel editorial learning app
 */

export const PALETTE = {
  // Surroundings & Surfaces
  bgLavender: '#E9E2FF',      // Main lavender background
  surfaceLavender: '#F3EFFF', // Soft lavender secondary surface
  surfaceWhite: '#FFFEFF',    // Primary white surface
  surfaceCard: '#FFFFFF',     // Clean white card surface
  panelDark: '#19171E',       // Striking dark editorial panel
  panelDarkSubtle: '#25232C', // Subtle dark surface inside panel

  // Text
  textPrimary: '#211F28',     // Deep charcoal black
  textSecondary: '#777382',   // Refined warm slate
  textTertiary: '#A29DB1',    // Soft slate for captions
  textMuted: '#BDB9C7',       // Disabled / placeholder

  // Accents & Pastels (from reference cards)
  pastelPink: '#F5B5DF',      // Featured subject / highlight
  pastelPinkDark: '#D47EBA',
  paleMint: '#CFF3E7',        // Science / mastery badge
  paleMintDark: '#44A08D',
  butterYellow: '#F7E7B2',    // History / alert badge
  butterYellowDark: '#9C7A14',
  lavenderAccent: '#B9A4F5',  // Focus & active states
  lavenderDark: '#7857DE',
  edithCyan: '#28C8E8',       // Controlled signature EDITH intelligence accent
  edithCyanDark: '#0E8DA8',

  // Semantic
  success: '#10B981',
  successSoft: '#D1FAE5',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  error: '#EF4444',
  errorSoft: '#FEE2E2',
};

export const SUBJECT_THEMES: Record<string, {
  bg: string;
  badgeBg: string;
  badgeText: string;
  accent: string;
  illustration: string;
}> = {
  Mathematics: {
    bg: '#F5B5DF', // Pastel Pink
    badgeBg: '#FCE7F3',
    badgeText: '#9D174D',
    accent: '#BE185D',
    illustration: 'math',
  },
  Physics: {
    bg: '#BAE6FD', // Sky Blue
    badgeBg: '#E0F2FE',
    badgeText: '#0369A1',
    accent: '#0284C7',
    illustration: 'physics',
  },
  Chemistry: {
    bg: '#DDD6FE', // Violet
    badgeBg: '#EDE9FE',
    badgeText: '#5B21B6',
    accent: '#7C3AED',
    illustration: 'chemistry',
  },
  Biology: {
    bg: '#A7F3D0', // Emerald Mint
    badgeBg: '#D1FAE5',
    badgeText: '#065F46',
    accent: '#059669',
    illustration: 'biology',
  },
  English: {
    bg: '#CFF3E7', // Pale Mint
    badgeBg: '#E6FFFA',
    badgeText: '#047857',
    accent: '#059669',
    illustration: 'english',
  },
  'General Science': {
    bg: '#E0E7FF', // Pale Indigo
    badgeBg: '#EEF2FF',
    badgeText: '#3730A3',
    accent: '#4F46E5',
    illustration: 'science',
  },
  'History & Polity': {
    bg: '#F7E7B2', // Soft Butter Yellow
    badgeBg: '#FEF9C3',
    badgeText: '#854D0E',
    accent: '#D97706',
    illustration: 'history',
  },
  'Geography & Current Affairs': {
    bg: '#B9A4F5', // Soft Lavender
    badgeBg: '#EDE9FE',
    badgeText: '#5B21B6',
    accent: '#7C3AED',
    illustration: 'geography',
  },
};
