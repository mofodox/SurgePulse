import { CrowdLevel } from '../types/crowd';

export const COLORS = {
  bg: '#090D16',
  surface: '#111827',
  surfaceElevated: '#1A2438',
  surfaceGlass: 'rgba(17, 24, 39, 0.92)',
  border: '#25324A',
  borderSubtle: '#1B2538',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: '#10B981', // Emerald green (Grab/earning vibe)
  primaryDark: '#059669',
  accent: '#38BDF8', // Electric cyan
  surge: '#EF4444', // Crimson red
  surgeSoft: 'rgba(239, 68, 68, 0.18)',
  high: '#F97316', // Vibrant orange
  highSoft: 'rgba(249, 115, 22, 0.18)',
  moderate: '#FACC15', // Amber yellow
  moderateSoft: 'rgba(250, 204, 21, 0.16)',
  quiet: '#22C55E', // Calm green
  quietSoft: 'rgba(34, 197, 94, 0.16)',
  rain: '#60A5FA',
  rainSoft: 'rgba(96, 165, 250, 0.18)',
  purple: '#A855F7',
  purpleSoft: 'rgba(168, 85, 247, 0.18)',
  waze: '#33CCFF',
  gmaps: '#34A853',
} as const;

export const LEVEL_META: Record<
  CrowdLevel,
  {
    label: string;
    shortLabel: string;
    color: string;
    softBg: string;
    description: string;
  }
> = {
  surge: {
    label: 'SURGE PEAK',
    shortLabel: 'SURGE',
    color: COLORS.surge,
    softBg: COLORS.surgeSoft,
    description: 'High demand & strong surge potential',
  },
  high: {
    label: 'BUSY CROWD',
    shortLabel: 'BUSY',
    color: COLORS.high,
    softBg: COLORS.highSoft,
    description: 'Steady back-to-back pings expected',
  },
  moderate: {
    label: 'MODERATE',
    shortLabel: 'MOD',
    color: COLORS.moderate,
    softBg: COLORS.moderateSoft,
    description: 'Normal flow, short waiting time',
  },
  quiet: {
    label: 'QUIET',
    shortLabel: 'QUIET',
    color: COLORS.quiet,
    softBg: COLORS.quietSoft,
    description: 'Low demand — consider repositioning',
  },
};

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'All Spots',
  surge: 'Surge Only',
  rain: 'Rain Boost',
  airport: 'Airport',
  cbd: 'CBD',
  mall: 'Malls',
  nightlife: 'Nightlife',
  event: 'Events',
  tourist: 'Tourist',
  hub: 'Heartland',
  checkpoint: 'Checkpoint',
};
