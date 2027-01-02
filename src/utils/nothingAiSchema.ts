/**
 * Nothing OS-only Widget Schema, Zero-AI Custom Link Builder, AI Sanitizer,
 * and Gemini Interactions API Contract.
 *
 * Pure, decoupled module with zero DOM or server imports so both the React
 * client, Express `/api/generate-widget` route, and `node:test` share one
 * single source of truth.
 */

import type { CustomProperty, OpenMode, WidgetDesign, WidgetKind, WidgetSize } from './widgetSchema';

export type NothingArchetype =
  | 'icon-pill'
  | 'dot-pill'
  | 'watermark-pill'
  | 'combo-bar'
  | 'split-capsule'
  | 'square-tile'
  | 'alarm-card'
  | 'clock-card'
  | 'ring-gauge'
  | 'dot-counter'
  | 'weather-badge'
  | 'checklist-card'
  | 'quote-card'
  | 'event-card'
  | 'media-card';

export type NothingPaletteId = 'obsidian' | 'void' | 'chalk';

export interface NothingPalette {
  id: NothingPaletteId;
  label: string;
  bg: string;
  surface: string;
  pillInner: string;
  fg: string;
  muted: string;
  track: string;
  border: string;
}

export const NOTHING_PALETTES: Record<NothingPaletteId, NothingPalette> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    bg: '#1C1C1E',
    surface: '#27272A',
    pillInner: '#171719',
    fg: '#FFFFFF',
    muted: '#A1A1AA',
    track: '#3A3A3D',
    border: 'rgba(255,255,255,0.08)',
  },
  void: {
    id: 'void',
    label: 'Void',
    bg: '#0B0B0D',
    surface: '#161618',
    pillInner: '#101012',
    fg: '#F4F4F5',
    muted: '#A1A1AA',
    track: '#2E2E32',
    border: 'rgba(255,255,255,0.1)',
  },
  chalk: {
    id: 'chalk',
    label: 'Chalk',
    bg: '#ECECE8',
    surface: '#DFDFDA',
    pillInner: '#E2E2DC',
    fg: '#141416',
    muted: '#52525B',
    track: '#C7C7C1',
    border: 'rgba(20,20,22,0.1)',
  },
};

export const NOTHING_PALETTE_LIST: NothingPalette[] = [
  NOTHING_PALETTES.obsidian,
  NOTHING_PALETTES.void,
  NOTHING_PALETTES.chalk,
];

export const NOTHING_ACCENTS: { hex: string; label: string }[] = [
  { hex: '#D71921', label: 'Signal Red' },
  { hex: '#FFFFFF', label: 'Monochrome' },
  { hex: '#F59E0B', label: 'Amber' },
  { hex: '#38BDF8', label: 'Cyan' },
];

export const NOTHING_CUSTOM_LINK_STYLES: {
  id: Extract<
    NothingArchetype,
    'icon-pill' | 'dot-pill' | 'watermark-pill' | 'combo-bar' | 'split-capsule' | 'square-tile'
  >;
  label: string;
  defaultSize: WidgetSize;
  caption: string;
}[] = [
  { id: 'icon-pill', label: 'Icon Pill', defaultSize: '2x1', caption: 'Accent circle + dot label' },
  { id: 'dot-pill', label: 'Dot Pill', defaultSize: '2x1', caption: 'Centered dot-matrix pill' },
  { id: 'watermark-pill', label: 'Watermark', defaultSize: '2x1', caption: 'Label + faded icon edge' },
  { id: 'combo-bar', label: 'Icon Bar', defaultSize: '4x2', caption: '2–6 quick link buttons' },
  { id: 'split-capsule', label: 'Split Bar', defaultSize: '4x2', caption: '2 circles + dot pill' },
  { id: 'square-tile', label: 'Square', defaultSize: '2x2', caption: 'Full Nothing tile card' },
];

export interface NothingArchetypeMeta {
  id: NothingArchetype;
  label: string;
  defaultSize: WidgetSize;
  kind: WidgetKind;
  category: 'link' | 'utility' | 'tracker';
}

export const NOTHING_ARCHETYPES: NothingArchetypeMeta[] = [
  { id: 'icon-pill', label: 'Icon Pill', defaultSize: '2x1', kind: 'actions', category: 'link' },
  { id: 'dot-pill', label: 'Dot Pill', defaultSize: '2x1', kind: 'text', category: 'link' },
  { id: 'watermark-pill', label: 'Watermark', defaultSize: '2x1', kind: 'actions', category: 'link' },
  { id: 'combo-bar', label: 'Icon Bar', defaultSize: '4x2', kind: 'actions', category: 'link' },
  { id: 'split-capsule', label: 'Split Bar', defaultSize: '4x2', kind: 'actions', category: 'link' },
  { id: 'square-tile', label: 'Square Tile', defaultSize: '2x2', kind: 'actions', category: 'link' },
  { id: 'alarm-card', label: 'Alarm', defaultSize: '2x2', kind: 'clock', category: 'utility' },
  { id: 'clock-card', label: 'World Clock', defaultSize: '4x2', kind: 'clock', category: 'utility' },
  { id: 'weather-badge', label: 'Weather', defaultSize: '2x1', kind: 'metric', category: 'utility' },
  { id: 'media-card', label: 'Media Bar', defaultSize: '4x2', kind: 'media', category: 'utility' },
  { id: 'ring-gauge', label: 'Ring Gauge', defaultSize: '2x2', kind: 'progress', category: 'tracker' },
  { id: 'dot-counter', label: 'Dot Counter', defaultSize: '2x2', kind: 'progress', category: 'tracker' },
  { id: 'checklist-card', label: 'Checklist', defaultSize: '2x2', kind: 'list', category: 'tracker' },
  { id: 'quote-card', label: 'Quote Deck', defaultSize: '2x2', kind: 'text', category: 'tracker' },
  { id: 'event-card', label: 'Countdown', defaultSize: '2x2', kind: 'calendar', category: 'tracker' },
];

export const NOTHING_ARCHETYPE_MAP: Record<NothingArchetype, NothingArchetypeMeta> =
  Object.fromEntries(NOTHING_ARCHETYPES.map((a) => [a.id, a])) as Record<
    NothingArchetype,
    NothingArchetypeMeta
  >;

export const NOTHING_LINK_ICONS: { id: string; label: string; group: 'brand' | 'utility' }[] = [
  // Brands matching NothingWidgetIcons.BrandGlyph
  { id: 'youtube', label: 'YouTube', group: 'brand' },
  { id: 'chrome', label: 'Chrome', group: 'brand' },
  { id: 'google', label: 'Google', group: 'brand' },
  { id: 'gmail', label: 'Gmail', group: 'brand' },
  { id: 'maps', label: 'Maps', group: 'brand' },
  { id: 'photos', label: 'Photos', group: 'brand' },
  { id: 'gemini', label: 'Gemini', group: 'brand' },
  { id: 'sheets', label: 'Sheets', group: 'brand' },
  { id: 'docs', label: 'Docs', group: 'brand' },
  { id: 'gpay', label: 'GPay', group: 'brand' },
  { id: 'playstore', label: 'Play Store', group: 'brand' },
  { id: 'whatsapp', label: 'WhatsApp', group: 'brand' },
  { id: 'telegram', label: 'Telegram', group: 'brand' },
  { id: 'discord', label: 'Discord', group: 'brand' },
  { id: 'netflix', label: 'Netflix', group: 'brand' },
  { id: 'claude', label: 'Claude', group: 'brand' },
  { id: 'openai', label: 'ChatGPT', group: 'brand' },
  { id: 'perplexity', label: 'Perplexity', group: 'brand' },
  { id: 'copilot', label: 'Copilot', group: 'brand' },
  { id: 'grok', label: 'Grok', group: 'brand' },
  { id: 'facebook', label: 'Facebook', group: 'brand' },
  { id: 'snapchat', label: 'Snapchat', group: 'brand' },
  { id: 'alarm', label: 'Alarm', group: 'brand' },
  // Utility icons rendered via lucide-react
  { id: 'link', label: 'Link', group: 'utility' },
  { id: 'globe', label: 'Web', group: 'utility' },
  { id: 'video', label: 'Video', group: 'utility' },
  { id: 'music', label: 'Music', group: 'utility' },
  { id: 'book', label: 'Study', group: 'utility' },
  { id: 'bookmark', label: 'Saved', group: 'utility' },
  { id: 'code', label: 'Code', group: 'utility' },
  { id: 'terminal', label: 'Terminal', group: 'utility' },
  { id: 'calendar', label: 'Calendar', group: 'utility' },
  { id: 'camera', label: 'Camera', group: 'utility' },
  { id: 'mail', label: 'Mail', group: 'utility' },
  { id: 'phone', label: 'Phone', group: 'utility' },
  { id: 'search', label: 'Search', group: 'utility' },
  { id: 'shopping', label: 'Shop', group: 'utility' },
  { id: 'folder', label: 'Folder', group: 'utility' },
  { id: 'star', label: 'Star', group: 'utility' },
  { id: 'zap', label: 'Quick', group: 'utility' },
  { id: 'heart', label: 'Favorite', group: 'utility' },
  { id: 'compass', label: 'Explore', group: 'utility' },
  { id: 'settings', label: 'Settings', group: 'utility' },
];

export const VALID_NOTHING_ARCHETYPES = new Set<NothingArchetype>(
  NOTHING_ARCHETYPES.map((a) => a.id)
);
export const VALID_NOTHING_PALETTES = new Set<NothingPaletteId>(['obsidian', 'void', 'chalk']);
export const VALID_NOTHING_ICONS = new Set<string>(NOTHING_LINK_ICONS.map((i) => i.id));
export const VALID_SIZES = new Set<WidgetSize>(['1x1', '2x1', '2x2', '3x2', '4x2', '4x3']);

export interface NothingLinkSlot {
  label: string;
  url: string;
  icon: string;
  openMode?: OpenMode;
  targetPackage?: string;
  targetActivity?: string;
}

export interface NothingChecklistItem {
  text: string;
  done: boolean;
}

export interface NothingClockZone {
  city: string;
  offsetMinutes: number;
}

export interface NothingWidgetSpec {
  archetype: NothingArchetype;
  palette: NothingPaletteId;
  accent: string;
  label: string;
  dotText?: string;
  subLabel?: string;
  icon?: string;
  url?: string;
  openMode?: OpenMode;
  targetPackage?: string;
  targetAppName?: string;
  targetActivity?: string;
  targetShortcutLabel?: string;
  /** Used by `combo-bar` (2–6) and `split-capsule` (exactly 2: left, right). */
  links?: NothingLinkSlot[];
  /** `alarm-card` */
  alarmTime?: string; // e.g. "07:00"
  alarmMeridiem?: 'AM' | 'PM';
  alarmDays?: boolean[]; // length 7, Sunday..Saturday
  /** `clock-card` */
  clocks?: NothingClockZone[];
  /** `ring-gauge` / `dot-counter` / `media-card` */
  current?: number;
  target?: number;
  step?: number;
  unit?: string;
  /** `checklist-card` */
  checklist?: NothingChecklistItem[];
  /** `quote-card` */
  quotes?: string[];
  activeQuoteIndex?: number;
  /** `event-card` */
  targetDate?: string; // YYYY-MM-DD
  /** `weather-badge` */
  weatherCity?: string;
  weatherTemp?: string;
  weatherKind?: 'sun' | 'moon' | 'cloud';
  /** `media-card` */
  mediaProgress?: number; // 0..100
  /** Indicates whether created with zero-AI custom link builder. */
  isCustomLink?: boolean;
}

export interface NothingAiSpark {
  id: string;
  label: string;
  prompt: string;
  archetypeHint: NothingArchetype | 'auto';
  paletteHint: NothingPaletteId | 'auto';
  url?: string;
}

export const NOTHING_AI_SPARKS: NothingAiSpark[] = [
  {
    id: 'spark-yt-study',
    label: 'YouTube playlist bar',
    prompt: 'Make a Nothing OS media bar widget for my Rajasthan History YouTube lecture playlist with 16 lectures to track.',
    archetypeHint: 'media-card',
    paletteHint: 'obsidian',
    url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
  },
  {
    id: 'spark-world-clock',
    label: 'IST & Tokyo clock',
    prompt: 'Dual live world clock showing Jaipur IST and Tokyo JST in Nothing dot-matrix style.',
    archetypeHint: 'clock-card',
    paletteHint: 'obsidian',
  },
  {
    id: 'spark-morning-alarm',
    label: '6:30 AM study alarm',
    prompt: 'Nothing OS alarm card for 06:30 AM Monday to Friday morning revision.',
    archetypeHint: 'alarm-card',
    paletteHint: 'void',
  },
  {
    id: 'spark-ai-combo',
    label: 'AI tools combo bar',
    prompt: 'Horizontal Nothing icon combo bar with Gemini, Claude, ChatGPT, Perplexity, Chrome, and YouTube links.',
    archetypeHint: 'combo-bar',
    paletteHint: 'obsidian',
  },
  {
    id: 'spark-water-ring',
    label: '8-glass water ring',
    prompt: 'Minimal Nothing OS dot ring gauge tracking 8 glasses of daily water.',
    archetypeHint: 'ring-gauge',
    paletteHint: 'chalk',
  },
  {
    id: 'spark-daily-check',
    label: 'Daily checklist',
    prompt: 'Nothing OS checklist for morning walk, read 20 pages, revise history notes, drink water.',
    archetypeHint: 'checklist-card',
    paletteHint: 'obsidian',
  },
  {
    id: 'spark-exam-countdown',
    label: 'Exam countdown',
    prompt: 'Nothing OS countdown card to my next exam date in 45 days with red serif numerals.',
    archetypeHint: 'event-card',
    paletteHint: 'void',
  },
  {
    id: 'spark-jaipur-weather',
    label: 'Jaipur weather oval',
    prompt: 'Compact Nothing OS weather oval pill for Jaipur with live temperature.',
    archetypeHint: 'weather-badge',
    paletteHint: 'obsidian',
  },
];

// ---------------------------------------------------------------------------
// Safe URI, color, and host helpers (pure, zero external dependencies)
// ---------------------------------------------------------------------------

const ALLOWED_URI_SCHEMES = new Set([
  'https:',
  'http:',
  'mailto:',
  'tel:',
  'spotify:',
  'obsidian:',
  'tg:',
  'whatsapp:',
  'youtube:',
  'intent:',
  'market:',
  'geo:',
  'content:',
]);

export function sanitizeHexColor(raw: unknown, fallback = '#D71921'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

export function isSafeNothingUri(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_URI_SCHEMES.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

export function normalizeNothingUri(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return isSafeNothingUri(trimmed) ? trimmed : '';
  }
  // Host-like string without scheme (e.g. youtube.com/watch?v=...)
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/.test(trimmed)) {
    const candidate = `https://${trimmed}`;
    return isSafeNothingUri(candidate) ? candidate : '';
  }
  return '';
}

export function extractShortHost(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.hostname.replace(/^www\./i, '').replace(/^m\./i, '');
    }
    return parsed.protocol.replace(/:$/, '').toUpperCase();
  } catch {
    return '';
  }
}

export function inferIconFromUrl(url: string, fallback = 'link'): string {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('mail.google.com') || lower.includes('gmail')) return 'gmail';
  if (lower.includes('maps.google') || lower.includes('goo.gl/maps')) return 'maps';
  if (lower.includes('photos.google')) return 'photos';
  if (lower.includes('gemini.google')) return 'gemini';
  if (lower.includes('docs.google.com/spreadsheets')) return 'sheets';
  if (lower.includes('docs.google.com')) return 'docs';
  if (lower.includes('play.google.com')) return 'playstore';
  if (lower.includes('pay.google.com')) return 'gpay';
  if (lower.includes('wa.me') || lower.includes('whatsapp')) return 'whatsapp';
  if (lower.includes('t.me') || lower.includes('telegram')) return 'telegram';
  if (lower.includes('discord.com') || lower.includes('discord.gg')) return 'discord';
  if (lower.includes('netflix.com')) return 'netflix';
  if (lower.includes('claude.ai')) return 'claude';
  if (lower.includes('chatgpt.com') || lower.includes('openai.com')) return 'openai';
  if (lower.includes('perplexity.ai')) return 'perplexity';
  if (lower.includes('copilot.microsoft')) return 'copilot';
  if (lower.includes('grok.com') || lower.includes('x.ai')) return 'grok';
  if (lower.includes('github.com') || lower.includes('gitlab.com')) return 'code';
  if (lower.includes('spotify.com') || lower.startsWith('spotify:')) return 'music';
  if (lower.includes('facebook.com')) return 'facebook';
  if (lower.includes('snapchat.com')) return 'snapchat';
  if (lower.includes('calendar.google')) return 'calendar';
  if (lower.startsWith('mailto:')) return 'mail';
  if (lower.startsWith('tel:')) return 'phone';
  if (lower.startsWith('http://') || lower.startsWith('https://')) return 'globe';
  return VALID_NOTHING_ICONS.has(fallback) ? fallback : 'link';
}

function cleanOpenMode(raw: unknown, hasPkg: boolean): OpenMode {
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase();
    if (lower === 'browser') return 'browser';
    if (lower === 'app') return 'app';
    if (lower === 'auto') return 'auto';
  }
  return hasPkg ? 'app' : 'auto';
}

function cleanPkg(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(trimmed) ? trimmed.slice(0, 96) : '';
}

function cleanActivity(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return /^[a-zA-Z0-9_.$]+$/.test(trimmed) && trimmed.includes('.') ? trimmed.slice(0, 128) : '';
}

function cleanAlarmTime(raw: unknown): string {
  if (typeof raw !== 'string') return '07:00';
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return '07:00';
  const hh = Math.max(0, Math.min(23, Number(m[1])));
  const mm = Math.max(0, Math.min(59, Number(m[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function cleanDateIso(raw: unknown): string {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return raw.trim();
  }
  const future = new Date(Date.now() + 30 * 86_400_000);
  return future.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Sanitizer for NothingWidgetSpec
// ---------------------------------------------------------------------------

export function sanitizeNothingSpec(
  input: unknown,
  fallbackUrl = ''
): NothingWidgetSpec {
  const raw = input && typeof input === 'object' ? (input as Partial<NothingWidgetSpec>) : {};

  const archetype: NothingArchetype =
    typeof raw.archetype === 'string' && VALID_NOTHING_ARCHETYPES.has(raw.archetype as NothingArchetype)
      ? (raw.archetype as NothingArchetype)
      : 'icon-pill';

  const palette: NothingPaletteId =
    typeof raw.palette === 'string' && VALID_NOTHING_PALETTES.has(raw.palette as NothingPaletteId)
      ? (raw.palette as NothingPaletteId)
      : 'obsidian';

  const accent = sanitizeHexColor(raw.accent, '#D71921');
  const label = (typeof raw.label === 'string' ? raw.label.trim() : '').slice(0, 32) || 'Quick Link';
  const dotText = (typeof raw.dotText === 'string' ? raw.dotText.trim() : '').slice(0, 28);
  const subLabel = (typeof raw.subLabel === 'string' ? raw.subLabel.trim() : '').slice(0, 48);

  const normalizedFallback = normalizeNothingUri(fallbackUrl);
  const url = normalizeNothingUri(raw.url) || normalizedFallback;

  const targetPackage = cleanPkg(raw.targetPackage);
  const targetActivity = cleanActivity(raw.targetActivity);
  const targetAppName =
    typeof raw.targetAppName === 'string' ? raw.targetAppName.trim().slice(0, 40) : '';
  const targetShortcutLabel =
    typeof raw.targetShortcutLabel === 'string' ? raw.targetShortcutLabel.trim().slice(0, 40) : '';
  const openMode = cleanOpenMode(raw.openMode, Boolean(targetPackage || targetActivity));

  const rawIcon = typeof raw.icon === 'string' ? raw.icon.trim().toLowerCase() : '';
  const icon = VALID_NOTHING_ICONS.has(rawIcon)
    ? rawIcon
    : url
      ? inferIconFromUrl(url, 'link')
      : archetype === 'alarm-card'
        ? 'alarm'
        : archetype === 'weather-badge'
          ? 'sun'
          : 'link';

  const sanitizedLinks: NothingLinkSlot[] = Array.isArray(raw.links)
    ? raw.links
        .map((slot): NothingLinkSlot | null => {
          if (!slot || typeof slot !== 'object') return null;
          const s = slot as Partial<NothingLinkSlot>;
          const slotUrl = normalizeNothingUri(s.url);
          const slotPkg = cleanPkg(s.targetPackage);
          const slotAct = cleanActivity(s.targetActivity);
          if (!slotUrl && !slotPkg && !slotAct) return null;
          const slotLabel =
            (typeof s.label === 'string' ? s.label.trim() : '').slice(0, 20) ||
            extractShortHost(slotUrl) ||
            'Link';
          const rawSlotIcon = typeof s.icon === 'string' ? s.icon.trim().toLowerCase() : '';
          const slotIcon = VALID_NOTHING_ICONS.has(rawSlotIcon)
            ? rawSlotIcon
            : inferIconFromUrl(slotUrl, 'link');
          return {
            label: slotLabel,
            url: slotUrl,
            icon: slotIcon,
            openMode: cleanOpenMode(s.openMode, Boolean(slotPkg || slotAct)),
            ...(slotPkg ? { targetPackage: slotPkg } : {}),
            ...(slotAct ? { targetActivity: slotAct } : {}),
          } as NothingLinkSlot;
        })
        .filter((x): x is NothingLinkSlot => x !== null)
        .slice(0, 6)
    : [];

  const alarmDays: boolean[] = Array.isArray(raw.alarmDays) && raw.alarmDays.length === 7
    ? raw.alarmDays.map(Boolean)
    : [false, true, true, true, true, true, false];

  const clocks: NothingClockZone[] = Array.isArray(raw.clocks)
    ? raw.clocks
        .map((c) => {
          if (!c || typeof c !== 'object') return null;
          const zone = c as Partial<NothingClockZone>;
          const city = (typeof zone.city === 'string' ? zone.city.trim() : '').slice(0, 20);
          const offset = Number(zone.offsetMinutes);
          if (!city || !Number.isFinite(offset)) return null;
          return { city, offsetMinutes: Math.max(-720, Math.min(840, Math.round(offset))) };
        })
        .filter((x): x is NothingClockZone => x !== null)
        .slice(0, 2)
    : [];

  const targetNum = Number(raw.target);
  const target = Number.isFinite(targetNum) ? Math.max(1, Math.min(100000, Math.round(targetNum))) : 8;
  const currentNum = Number(raw.current);
  const current = Number.isFinite(currentNum)
    ? Math.max(0, Math.min(target, Math.round(currentNum)))
    : Math.min(3, target);
  const stepNum = Number(raw.step);
  const step = Number.isFinite(stepNum) ? Math.max(1, Math.min(1000, Math.round(stepNum))) : 1;

  const checklist: NothingChecklistItem[] = Array.isArray(raw.checklist)
    ? raw.checklist
        .map((row) => {
          if (!row || typeof row !== 'object') return null;
          const r = row as Partial<NothingChecklistItem>;
          const text = (typeof r.text === 'string' ? r.text.trim() : '').slice(0, 48);
          if (!text) return null;
          return { text, done: Boolean(r.done) };
        })
        .filter((x): x is NothingChecklistItem => x !== null)
        .slice(0, 6)
    : [];

  const quotes: string[] = Array.isArray(raw.quotes)
    ? raw.quotes
        .map((q) => (typeof q === 'string' ? q.trim().slice(0, 110) : ''))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const activeQuoteIndex = quotes.length > 0
    ? Math.max(0, Math.min(quotes.length - 1, Math.round(Number(raw.activeQuoteIndex ?? 0) || 0)))
    : 0;

  const mediaProgressRaw = Number(raw.mediaProgress);
  const mediaProgress = Number.isFinite(mediaProgressRaw)
    ? Math.max(0, Math.min(100, Math.round(mediaProgressRaw)))
    : Math.round((current / target) * 100);

  return {
    archetype,
    palette,
    accent,
    label,
    ...(dotText ? { dotText } : {}),
    ...(subLabel ? { subLabel } : {}),
    icon,
    ...(url ? { url } : {}),
    openMode,
    ...(targetPackage ? { targetPackage } : {}),
    ...(targetAppName ? { targetAppName } : {}),
    ...(targetActivity ? { targetActivity } : {}),
    ...(targetShortcutLabel ? { targetShortcutLabel } : {}),
    ...(sanitizedLinks.length > 0 ? { links: sanitizedLinks } : {}),
    ...(archetype === 'alarm-card'
      ? {
          alarmTime: cleanAlarmTime(raw.alarmTime),
          alarmMeridiem: raw.alarmMeridiem === 'PM' ? 'PM' : 'AM',
          alarmDays,
        }
      : {}),
    ...(archetype === 'clock-card'
      ? {
          clocks:
            clocks.length > 0
              ? clocks
              : [
                  { city: 'Jaipur', offsetMinutes: 330 },
                  { city: 'Tokyo', offsetMinutes: 540 },
                ],
        }
      : {}),
    ...(archetype === 'ring-gauge' || archetype === 'dot-counter' || archetype === 'media-card'
      ? {
          current,
          target,
          step,
          unit: (typeof raw.unit === 'string' ? raw.unit.trim() : '').slice(0, 16) || 'steps',
        }
      : {}),
    ...(archetype === 'media-card' ? { mediaProgress } : {}),
    ...(archetype === 'checklist-card'
      ? {
          checklist:
            checklist.length > 0
              ? checklist
              : [
                  { text: 'First task', done: false },
                  { text: 'Second task', done: false },
                ],
        }
      : {}),
    ...(archetype === 'quote-card'
      ? {
          quotes: quotes.length > 0 ? quotes : ['Less noise. More signal.'],
          activeQuoteIndex,
        }
      : {}),
    ...(archetype === 'event-card' ? { targetDate: cleanDateIso(raw.targetDate) } : {}),
    ...(archetype === 'weather-badge'
      ? {
          weatherCity:
            (typeof raw.weatherCity === 'string' ? raw.weatherCity.trim() : '').slice(0, 20) ||
            'JAIPUR',
          weatherTemp:
            (typeof raw.weatherTemp === 'string' ? raw.weatherTemp.trim() : '').slice(0, 8) || '24°',
          weatherKind:
            raw.weatherKind === 'moon' || raw.weatherKind === 'cloud' ? raw.weatherKind : 'sun',
        }
      : {}),
    ...(raw.isCustomLink ? { isCustomLink: true } : {}),
  };
}

// ---------------------------------------------------------------------------
// Wrap a NothingWidgetSpec into a full WidgetDesign for Library & Home Screen
// ---------------------------------------------------------------------------

export function wrapNothingSpecAsDesign(
  spec: NothingWidgetSpec,
  options: {
    id?: string;
    sizePreset?: WidgetSize;
    createdByAi?: boolean;
    liveSource?: WidgetDesign['liveSource'];
    liveCity?: string;
    designNotes?: string;
  } = {}
): WidgetDesign {
  const palette = NOTHING_PALETTES[spec.palette];
  const meta = NOTHING_ARCHETYPE_MAP[spec.archetype];
  const sizePreset: WidgetSize =
    options.sizePreset && VALID_SIZES.has(options.sizePreset)
      ? options.sizePreset
      : meta.defaultSize;

  const liveSource: WidgetDesign['liveSource'] =
    options.liveSource ?? (spec.archetype === 'weather-badge' ? 'weather' : 'none');

  const subtitle =
    spec.subLabel ||
    spec.dotText ||
    extractShortHost(spec.url ?? '') ||
    (spec.links && spec.links.length > 0 ? `${spec.links.length} links` : '');

  return {
    id: options.id ?? `nt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url: spec.url ?? spec.links?.[0]?.url ?? '',
    openMode: spec.openMode ?? 'auto',
    targetPackage: spec.targetPackage ?? '',
    targetAppName: spec.targetAppName ?? '',
    targetActivity: spec.targetActivity ?? '',
    targetShortcutLabel: spec.targetShortcutLabel ?? '',
    title: spec.label,
    subtitle,
    buttonLabel: 'Open',
    imageUrl: '',
    backgroundColor: palette.bg,
    textColor: palette.fg,
    accentColor: spec.accent,
    colorMode: 'custom',
    cornerStyle: 'rounded',
    visualStyle: 'bold',
    layoutMode: sizePreset === '4x2' || sizePreset === '2x1' ? 'compact-bar' : 'editorial-stack',
    surfaceFinish: 'dot-matrix',
    sizePreset,
    kind: meta.kind,
    eyebrow: spec.dotText ?? meta.label,
    metricValue:
      spec.archetype === 'weather-badge'
        ? spec.weatherTemp ?? '24°'
        : spec.archetype === 'alarm-card'
          ? spec.alarmTime ?? '07:00'
          : spec.archetype === 'ring-gauge' || spec.archetype === 'dot-counter'
            ? `${spec.current ?? 0}/${spec.target ?? 8}`
            : '',
    metricLabel: subtitle,
    progressPercent:
      spec.target && spec.target > 0
        ? Math.round(((spec.current ?? 0) / spec.target) * 100)
        : spec.mediaProgress ?? 0,
    currentValue: spec.current ?? 0,
    targetValue: spec.target ?? 8,
    stepSize: spec.step ?? 1,
    items: (spec.checklist ?? []).map((r) => r.text),
    checkedItems: (spec.checklist ?? []).map((r) => r.done),
    sparkline: [],
    liveSource,
    liveCity: options.liveCity ?? spec.weatherCity ?? 'Jaipur',
    lastUpdated: '',
    actions: (spec.links ?? []).map((l) => ({
      label: l.label,
      url: l.url,
      ...(l.targetPackage ? { targetPackage: l.targetPackage } : {}),
      ...(l.targetActivity ? { targetActivity: l.targetActivity } : {}),
    })),
    blocks: [],
    customProps: getNothingCustomProps(spec),
    designNotes:
      options.designNotes ??
      (spec.isCustomLink ? 'Nothing OS custom link widget' : `Nothing OS ${meta.label}`),
    createdByAi: options.createdByAi ?? false,
    nothingSpec: spec,
    updatedAt: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Zero-AI Custom Link Widget Builder
// ---------------------------------------------------------------------------

export interface CustomLinkBuilderInput {
  style: Extract<
    NothingArchetype,
    'icon-pill' | 'dot-pill' | 'watermark-pill' | 'combo-bar' | 'split-capsule' | 'square-tile'
  >;
  label: string;
  dotText?: string;
  subLabel?: string;
  url?: string;
  icon?: string;
  openMode?: OpenMode;
  targetPackage?: string;
  targetAppName?: string;
  targetActivity?: string;
  targetShortcutLabel?: string;
  palette?: NothingPaletteId;
  accent?: string;
  sizePreset?: WidgetSize;
  links?: NothingLinkSlot[];
}

export function buildCustomLinkWidget(input: CustomLinkBuilderInput): WidgetDesign {
  const safeUrl = normalizeNothingUri(input.url);
  const resolvedIcon =
    input.icon && VALID_NOTHING_ICONS.has(input.icon)
      ? input.icon
      : inferIconFromUrl(safeUrl, 'link');
  const label = input.label.trim().slice(0, 32) || extractShortHost(safeUrl) || 'Quick Link';
  const dotText = (input.dotText ?? '').trim().slice(0, 28);
  const subLabel = (input.subLabel ?? '').trim().slice(0, 48);

  const normalizedLinks: NothingLinkSlot[] = Array.isArray(input.links)
    ? input.links
        .map((l): NothingLinkSlot | null => {
          const lUrl = normalizeNothingUri(l.url);
          const lPkg = cleanPkg(l.targetPackage);
          const lAct = cleanActivity(l.targetActivity);
          if (!lUrl && !lPkg && !lAct) return null;
          return {
            label: (l.label || extractShortHost(lUrl) || 'Link').trim().slice(0, 20),
            url: lUrl,
            icon:
              l.icon && VALID_NOTHING_ICONS.has(l.icon)
                ? l.icon
                : inferIconFromUrl(lUrl, 'link'),
            openMode: cleanOpenMode(l.openMode, Boolean(lPkg || lAct)),
            ...(lPkg ? { targetPackage: lPkg } : {}),
            ...(lAct ? { targetActivity: lAct } : {}),
          } as NothingLinkSlot;
        })
        .filter((x): x is NothingLinkSlot => x !== null)
        .slice(0, 6)
    : [];

  // Fallback for combo-bar / split-capsule if user hasn't filled individual slots yet
  const effectiveLinks =
    (input.style === 'combo-bar' || input.style === 'split-capsule') && normalizedLinks.length === 0
      ? safeUrl || input.targetPackage
        ? [
            {
              label,
              url: safeUrl,
              icon: resolvedIcon,
              openMode: cleanOpenMode(input.openMode, Boolean(input.targetPackage)),
              ...(input.targetPackage ? { targetPackage: cleanPkg(input.targetPackage) } : {}),
              ...(input.targetActivity ? { targetActivity: cleanActivity(input.targetActivity) } : {}),
            },
          ]
        : []
      : normalizedLinks;

  const spec = sanitizeNothingSpec(
    {
      archetype: input.style,
      palette: input.palette ?? 'obsidian',
      accent: input.accent ?? '#D71921',
      label,
      dotText:
        dotText ||
        (input.style === 'split-capsule' ? label.toUpperCase().slice(0, 14) : undefined),
      subLabel: subLabel || extractShortHost(safeUrl) || undefined,
      icon: resolvedIcon,
      url: safeUrl,
      openMode: cleanOpenMode(input.openMode, Boolean(input.targetPackage || input.targetActivity)),
      targetPackage: input.targetPackage,
      targetAppName: input.targetAppName,
      targetActivity: input.targetActivity,
      targetShortcutLabel: input.targetShortcutLabel,
      links: effectiveLinks,
      isCustomLink: true,
    },
    safeUrl
  );

  const meta = NOTHING_ARCHETYPE_MAP[input.style];
  return wrapNothingSpecAsDesign(spec, {
    sizePreset: input.sizePreset ?? meta.defaultSize,
    createdByAi: false,
    designNotes: `Custom Nothing OS ${meta.label} link widget`,
  });
}

// ---------------------------------------------------------------------------
// Widget-Specific Custom Properties for Library Editor & Right Inspector
// ---------------------------------------------------------------------------

export function getNothingCustomProps(spec: NothingWidgetSpec): CustomProperty[] {
  const props: CustomProperty[] = [
    { key: 'label', label: 'Display label', type: 'text', value: spec.label },
    {
      key: 'palette',
      label: 'Nothing surface',
      type: 'choice',
      value: spec.palette,
      options: ['obsidian', 'void', 'chalk'],
    },
    { key: 'accent', label: 'Accent dot', type: 'color', value: spec.accent },
  ];

  if (spec.archetype === 'dot-pill' || spec.archetype === 'split-capsule' || spec.archetype === 'square-tile') {
    props.push({
      key: 'dotText',
      label: 'Dot-matrix text',
      type: 'text',
      value: spec.dotText ?? spec.label,
    });
  }

  if (
    spec.archetype === 'icon-pill' ||
    spec.archetype === 'watermark-pill' ||
    spec.archetype === 'square-tile'
  ) {
    props.push({
      key: 'icon',
      label: 'Icon glyph',
      type: 'choice',
      value: spec.icon ?? 'link',
      options: NOTHING_LINK_ICONS.map((i) => i.id),
    });
  }

  if (spec.archetype === 'alarm-card') {
    props.push(
      { key: 'alarmTime', label: 'Alarm time (HH:MM)', type: 'text', value: spec.alarmTime ?? '07:00' },
      {
        key: 'alarmMeridiem',
        label: 'AM / PM',
        type: 'choice',
        value: spec.alarmMeridiem ?? 'AM',
        options: ['AM', 'PM'],
      }
    );
  }

  if (spec.archetype === 'ring-gauge' || spec.archetype === 'dot-counter' || spec.archetype === 'media-card') {
    props.push(
      { key: 'current', label: 'Current count', type: 'number', value: String(spec.current ?? 0) },
      { key: 'target', label: 'Target', type: 'number', value: String(spec.target ?? 8) },
      { key: 'unit', label: 'Unit label', type: 'text', value: spec.unit ?? 'steps' }
    );
  }

  if (spec.archetype === 'checklist-card') {
    props.push({
      key: 'checklistText',
      label: 'Checklist items (one per line)',
      type: 'multiline',
      value: (spec.checklist ?? []).map((r) => r.text).join('\n'),
    });
  }

  if (spec.archetype === 'quote-card') {
    props.push({
      key: 'quotesText',
      label: 'Quotes (one per line)',
      type: 'multiline',
      value: (spec.quotes ?? []).join('\n'),
    });
  }

  if (spec.archetype === 'event-card') {
    props.push({
      key: 'targetDate',
      label: 'Event date',
      type: 'date',
      value: spec.targetDate ?? cleanDateIso(''),
    });
  }

  if (spec.archetype === 'weather-badge') {
    props.push(
      { key: 'weatherCity', label: 'City', type: 'text', value: spec.weatherCity ?? 'JAIPUR' },
      { key: 'weatherTemp', label: 'Temperature', type: 'text', value: spec.weatherTemp ?? '24°' },
      {
        key: 'weatherKind',
        label: 'Weather glyph',
        type: 'choice',
        value: spec.weatherKind ?? 'sun',
        options: ['sun', 'moon', 'cloud'],
      }
    );
  }

  return props;
}

export function applyNothingProp(
  design: WidgetDesign,
  key: string,
  value: string
): WidgetDesign {
  const base = design.nothingSpec;
  if (!base) return design;
  const next: NothingWidgetSpec = { ...base };

  switch (key) {
    case 'label':
      next.label = value.trim().slice(0, 32) || base.label;
      break;
    case 'dotText':
      next.dotText = value.trim().slice(0, 28);
      break;
    case 'subLabel':
      next.subLabel = value.trim().slice(0, 48);
      break;
    case 'palette':
      if (VALID_NOTHING_PALETTES.has(value as NothingPaletteId)) {
        next.palette = value as NothingPaletteId;
      }
      break;
    case 'accent':
      next.accent = sanitizeHexColor(value, base.accent);
      break;
    case 'icon':
      if (VALID_NOTHING_ICONS.has(value)) next.icon = value;
      break;
    case 'alarmTime':
      next.alarmTime = cleanAlarmTime(value);
      break;
    case 'alarmMeridiem':
      next.alarmMeridiem = value === 'PM' ? 'PM' : 'AM';
      break;
    case 'current': {
      const n = Number(value);
      if (Number.isFinite(n)) {
        next.current = Math.max(0, Math.min(next.target ?? 100000, Math.round(n)));
      }
      break;
    }
    case 'target': {
      const n = Number(value);
      if (Number.isFinite(n)) {
        next.target = Math.max(1, Math.min(100000, Math.round(n)));
        next.current = Math.min(next.current ?? 0, next.target);
      }
      break;
    }
    case 'unit':
      next.unit = value.trim().slice(0, 16);
      break;
    case 'checklistText': {
      const lines = value
        .split('\n')
        .map((l) => l.trim().slice(0, 48))
        .filter(Boolean)
        .slice(0, 6);
      const prevMap = new Map((base.checklist ?? []).map((r) => [r.text, r.done]));
      next.checklist = lines.map((text) => ({ text, done: prevMap.get(text) ?? false }));
      break;
    }
    case 'quotesText': {
      const lines = value
        .split('\n')
        .map((l) => l.trim().slice(0, 110))
        .filter(Boolean)
        .slice(0, 8);
      next.quotes = lines.length > 0 ? lines : ['Less noise. More signal.'];
      next.activeQuoteIndex = 0;
      break;
    }
    case 'targetDate':
      next.targetDate = cleanDateIso(value);
      break;
    case 'weatherCity':
      next.weatherCity = value.trim().toUpperCase().slice(0, 20) || 'JAIPUR';
      break;
    case 'weatherTemp':
      next.weatherTemp = value.trim().slice(0, 8) || '24°';
      break;
    case 'weatherKind':
      if (value === 'sun' || value === 'moon' || value === 'cloud') next.weatherKind = value;
      break;
    case 'url': {
      const normalized = normalizeNothingUri(value);
      next.url = normalized;
      if (normalized && !next.icon) next.icon = inferIconFromUrl(normalized, 'link');
      break;
    }
    default:
      break;
  }

  const palette = NOTHING_PALETTES[next.palette];
  return {
    ...design,
    title: next.label,
    subtitle: next.subLabel || next.dotText || extractShortHost(next.url ?? '') || design.subtitle,
    url: next.url ?? design.url,
    backgroundColor: palette.bg,
    textColor: palette.fg,
    accentColor: next.accent,
    liveCity: next.weatherCity ?? design.liveCity,
    nothingSpec: next,
    customProps: getNothingCustomProps(next),
    updatedAt: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Interactive Nothing OS Widget State Helpers (pure)
// ---------------------------------------------------------------------------

export function toggleNothingChecklist(design: WidgetDesign, index: number): WidgetDesign {
  const spec = design.nothingSpec;
  if (!spec || !spec.checklist || index < 0 || index >= spec.checklist.length) return design;
  const checklist = spec.checklist.map((item, i) =>
    i === index ? { ...item, done: !item.done } : item
  );
  return {
    ...design,
    items: checklist.map((r) => r.text),
    checkedItems: checklist.map((r) => r.done),
    nothingSpec: { ...spec, checklist },
    updatedAt: Date.now(),
  };
}

export function adjustNothingCounter(design: WidgetDesign, deltaSign: 1 | -1): WidgetDesign {
  const spec = design.nothingSpec;
  if (!spec) return design;
  const target = Math.max(1, spec.target ?? 8);
  const step = Math.max(1, spec.step ?? 1);
  const current = Math.max(0, Math.min(target, (spec.current ?? 0) + deltaSign * step));
  const progress = Math.round((current / target) * 100);
  return {
    ...design,
    currentValue: current,
    targetValue: target,
    progressPercent: progress,
    metricValue: `${current}/${target}`,
    nothingSpec: { ...spec, current, target, mediaProgress: progress },
    updatedAt: Date.now(),
  };
}

export function cycleNothingQuote(design: WidgetDesign, step: 1 | -1 = 1): WidgetDesign {
  const spec = design.nothingSpec;
  const quotes = spec?.quotes ?? [];
  if (!spec || quotes.length <= 1) return design;
  const nextIndex = ((spec.activeQuoteIndex ?? 0) + step + quotes.length) % quotes.length;
  return {
    ...design,
    nothingSpec: { ...spec, activeQuoteIndex: nextIndex },
    updatedAt: Date.now(),
  };
}

export function toggleNothingAlarmDay(design: WidgetDesign, dayIndex: number): WidgetDesign {
  const spec = design.nothingSpec;
  if (!spec || dayIndex < 0 || dayIndex > 6) return design;
  const days =
    spec.alarmDays && spec.alarmDays.length === 7
      ? [...spec.alarmDays]
      : [false, true, true, true, true, true, false];
  days[dayIndex] = !days[dayIndex];
  return {
    ...design,
    nothingSpec: { ...spec, alarmDays: days },
    updatedAt: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Sanitize AI Response strictly into a Nothing OS WidgetDesign
// ---------------------------------------------------------------------------

export function sanitizeNothingAiWidget(
  raw: unknown,
  options: {
    sourceUrl?: string;
    archetypeHint?: NothingArchetype | 'auto';
    paletteHint?: NothingPaletteId | 'auto';
    sizePreset?: WidgetSize;
    openMode?: OpenMode;
    targetPackage?: string;
    targetAppName?: string;
    targetActivity?: string;
    targetShortcutLabel?: string;
  } = {}
): WidgetDesign {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const hintedArchetype =
    options.archetypeHint && options.archetypeHint !== 'auto'
      ? options.archetypeHint
      : typeof obj.archetype === 'string' && VALID_NOTHING_ARCHETYPES.has(obj.archetype as NothingArchetype)
        ? (obj.archetype as NothingArchetype)
        : 'icon-pill';

  const hintedPalette =
    options.paletteHint && options.paletteHint !== 'auto'
      ? options.paletteHint
      : typeof obj.palette === 'string' && VALID_NOTHING_PALETTES.has(obj.palette as NothingPaletteId)
        ? (obj.palette as NothingPaletteId)
        : 'obsidian';

  const spec = sanitizeNothingSpec(
    {
      ...obj,
      archetype: hintedArchetype,
      palette: hintedPalette,
      openMode: options.openMode ?? obj.openMode,
      targetPackage: options.targetPackage ?? obj.targetPackage,
      targetAppName: options.targetAppName ?? obj.targetAppName,
      targetActivity: options.targetActivity ?? obj.targetActivity,
      targetShortcutLabel: options.targetShortcutLabel ?? obj.targetShortcutLabel,
    },
    options.sourceUrl ?? ''
  );

  const rawSize = typeof obj.sizePreset === 'string' ? (obj.sizePreset as WidgetSize) : undefined;
  const resolvedSize =
    options.sizePreset && VALID_SIZES.has(options.sizePreset)
      ? options.sizePreset
      : rawSize && VALID_SIZES.has(rawSize)
        ? rawSize
        : NOTHING_ARCHETYPE_MAP[spec.archetype].defaultSize;

  const liveSource: WidgetDesign['liveSource'] =
    obj.liveSource === 'weather' || spec.archetype === 'weather-badge' ? 'weather' : 'none';

  return wrapNothingSpecAsDesign(spec, {
    sizePreset: resolvedSize,
    createdByAi: true,
    liveSource,
    liveCity: spec.weatherCity ?? 'Jaipur',
    designNotes:
      typeof obj.designNotes === 'string' && obj.designNotes.trim()
        ? obj.designNotes.trim().slice(0, 140)
        : `AI Nothing OS ${NOTHING_ARCHETYPE_MAP[spec.archetype].label}`,
  });
}

// ---------------------------------------------------------------------------
// Single Source of Truth for Gemini Interactions API (`/api/generate-widget`)
// ---------------------------------------------------------------------------

export const NOTHING_RESPONSE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['archetype', 'palette', 'accent', 'label', 'sizePreset'],
  properties: {
    archetype: {
      type: 'string',
      enum: NOTHING_ARCHETYPES.map((a) => a.id),
    },
    palette: {
      type: 'string',
      enum: ['obsidian', 'void', 'chalk'],
    },
    accent: {
      type: 'string',
      description: 'Hex accent color: prefer #D71921 (Signal Red), #FFFFFF, #F59E0B, or #38BDF8.',
    },
    sizePreset: {
      type: 'string',
      enum: ['1x1', '2x1', '2x2', '3x2', '4x2', '4x3'],
    },
    label: {
      type: 'string',
      description: 'Short, punchy title (max 28 chars). Never gibberish or placeholder filler.',
    },
    dotText: {
      type: 'string',
      description: 'Optional short uppercase dot-matrix tag (max 20 chars), e.g. "THU, JAN 31" or "85 GB FREE".',
    },
    subLabel: {
      type: 'string',
      description: 'Optional concise subtitle (max 42 chars).',
    },
    icon: {
      type: 'string',
      enum: NOTHING_LINK_ICONS.map((i) => i.id),
    },
    url: {
      type: 'string',
      description: 'Only use a real URL supplied by the user prompt or well-known HTTPS homepages when requested.',
    },
    links: {
      type: 'array',
      description: 'For combo-bar (2-6 slots) or split-capsule (exactly 2 slots: left and right circles).',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['label', 'url', 'icon'],
        properties: {
          label: { type: 'string' },
          url: { type: 'string' },
          icon: { type: 'string', enum: NOTHING_LINK_ICONS.map((i) => i.id) },
        },
      },
    },
    alarmTime: { type: 'string', description: 'HH:MM 12-hour or 24-hour string for alarm-card.' },
    alarmMeridiem: { type: 'string', enum: ['AM', 'PM'] },
    alarmDays: {
      type: 'array',
      description: '7 booleans for Sunday..Saturday.',
      items: { type: 'boolean' },
    },
    clocks: {
      type: 'array',
      description: 'Up to 2 live timezone entries for clock-card.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['city', 'offsetMinutes'],
        properties: {
          city: { type: 'string' },
          offsetMinutes: { type: 'integer' },
        },
      },
    },
    current: { type: 'integer' },
    target: { type: 'integer' },
    step: { type: 'integer' },
    unit: { type: 'string' },
    checklist: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['text', 'done'],
        properties: {
          text: { type: 'string' },
          done: { type: 'boolean' },
        },
      },
    },
    quotes: {
      type: 'array',
      items: { type: 'string' },
    },
    targetDate: { type: 'string', description: 'YYYY-MM-DD for event-card.' },
    weatherCity: { type: 'string' },
    weatherTemp: { type: 'string' },
    weatherKind: { type: 'string', enum: ['sun', 'moon', 'cloud'] },
    liveSource: { type: 'string', enum: ['none', 'weather'] },
    mediaProgress: { type: 'integer' },
    designNotes: { type: 'string' },
  },
} as const;

export const NOTHING_SYSTEM_INSTRUCTION = `You are the Nothing OS Widget Designer for Widget Studio.
Design STRICTLY Nothing OS-inspired widgets matching the matte monochrome + Signal Red (#D71921) + dot-matrix (Doto) + serif-numeral aesthetic.
Never output Material 3 pastel cards, frosted glass, cream paper, random stats, or gibberish placeholder text.

Choose the SINGLE best archetype for the user's request:
- icon-pill (2x1): Single app/link shortcut with a red/accent circle icon + crisp label.
- dot-pill (2x1): Ultra-clean centered dot-matrix status/link pill (e.g., "Speed Test", "My Docs").
- watermark-pill (2x1): Chat/quick-link pill with a subtle giant icon watermark peeking on the right.
- combo-bar (4x2): Horizontal capsule of 2 to 6 circular icon shortcut buttons (e.g., AI App Combo, Study Tools).
- split-capsule (4x2): Left accent circle button + centered dot-matrix pill + right accent circle button.
- square-tile (2x2): Bold square Nothing tile with dot header, central circle icon, and clean subtitle.
- alarm-card (2x2 or 4x2): Alarm time in Signal Red serif numerals + interactive SMTWTFS day strip.
- clock-card (2x2 or 4x2): 1 or 2 real live timezone clocks using exact UTC offsetMinutes (e.g., Jaipur/IST = 330, Tokyo = 540, London = 0, New York = -300).
- weather-badge (2x1 or 2x2): Dot-matrix sun/moon/cloud icon + live temperature + city. Set liveSource="weather".
- media-card (4x2 or 2x2): Segmented red/dark Music Bar / YouTube playlist tracker with play launch button and −/+ episode/lecture progress.
- ring-gauge (2x2): Minimal circular progress ring with interactive −/+ buttons (water, pages, reps).
- dot-counter (2x2): Big dot-matrix counter with interactive −/+ buttons.
- checklist-card (2x2 or 4x2): Clean interactive checklist (2–6 short, actionable items).
- quote-card (2x2): Minimal tap-to-cycle quote or study flashcard deck.
- event-card (2x2): Countdown to a specific YYYY-MM-DD target date in red serif numerals.

Hard rules:
1. Palettes allowed: ONLY "obsidian" (#1C1C1E matte dark), "void" (#0B0B0D OLED black), or "chalk" (#ECECE8 light matte stone). Default "obsidian".
2. Default accent is "#D71921" (Nothing Signal Red). You may also use "#FFFFFF", "#F59E0B", or "#38BDF8" when explicitly fitting.
3. Never invent private URLs or fake metrics. For links, use the exact URL provided by the user, or well-known HTTPS homepages (like https://youtube.com, https://claude.ai, https://chatgpt.com, https://gemini.google.com, https://mail.google.com) for combo bars.
4. Keep every label concise, readable, and realistic. Every field must directly serve the user's request.`;

// ---------------------------------------------------------------------------
// 5 Authentic Nothing OS Starter Widgets (replaces old generic M3 seeds)
// ---------------------------------------------------------------------------

export const NOTHING_SEED_WIDGETS: WidgetDesign[] = [
  wrapNothingSpecAsDesign(
    sanitizeNothingSpec({
      archetype: 'media-card',
      palette: 'obsidian',
      accent: '#D71921',
      label: 'Rajasthan History',
      dotText: 'PLAYLIST',
      subLabel: 'YouTube Video Lectures',
      icon: 'youtube',
      url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
      openMode: 'browser',
      current: 4,
      target: 16,
      step: 1,
      unit: 'lec',
      mediaProgress: 25,
    }),
    {
      id: 'nt-rajasthan-playlist',
      sizePreset: '4x2',
      createdByAi: true,
      designNotes: 'Nothing OS segmented media bar for YouTube playlist lectures',
    }
  ),
  wrapNothingSpecAsDesign(
    sanitizeNothingSpec({
      archetype: 'combo-bar',
      palette: 'obsidian',
      accent: '#D71921',
      label: 'AI Quick Bar',
      dotText: '6 SHORTCUTS',
      links: [
        { label: 'Gemini', url: 'https://gemini.google.com', icon: 'gemini', openMode: 'browser' },
        { label: 'Claude', url: 'https://claude.ai', icon: 'claude', openMode: 'browser' },
        { label: 'ChatGPT', url: 'https://chatgpt.com', icon: 'openai', openMode: 'browser' },
        { label: 'Perplexity', url: 'https://perplexity.ai', icon: 'perplexity', openMode: 'browser' },
        { label: 'YouTube', url: 'https://youtube.com', icon: 'youtube', openMode: 'browser' },
        { label: 'Gmail', url: 'https://mail.google.com', icon: 'gmail', openMode: 'browser' },
      ],
      isCustomLink: true,
    }),
    {
      id: 'nt-ai-combo-bar',
      sizePreset: '4x2',
      createdByAi: false,
      designNotes: 'Custom Nothing OS horizontal link bar with 6 quick links',
    }
  ),
  wrapNothingSpecAsDesign(
    sanitizeNothingSpec({
      archetype: 'clock-card',
      palette: 'void',
      accent: '#D71921',
      label: 'World Clocks',
      dotText: 'LIVE TIME',
      clocks: [
        { city: 'Jaipur', offsetMinutes: 330 },
        { city: 'Tokyo', offsetMinutes: 540 },
      ],
    }),
    {
      id: 'nt-world-clocks',
      sizePreset: '4x2',
      createdByAi: true,
      designNotes: 'Live dual timezone Nothing OS clock card',
    }
  ),
  wrapNothingSpecAsDesign(
    sanitizeNothingSpec({
      archetype: 'alarm-card',
      palette: 'obsidian',
      accent: '#D71921',
      label: 'ALARM',
      alarmTime: '06:30',
      alarmMeridiem: 'AM',
      alarmDays: [false, true, true, true, true, true, false],
    }),
    {
      id: 'nt-morning-alarm',
      sizePreset: '2x2',
      createdByAi: true,
      designNotes: 'Nothing OS alarm card with red serif numerals and weekday toggles',
    }
  ),
  wrapNothingSpecAsDesign(
    sanitizeNothingSpec({
      archetype: 'checklist-card',
      palette: 'chalk',
      accent: '#D71921',
      label: 'DAILY FOCUS',
      dotText: 'TODAY',
      checklist: [
        { text: 'Revise Rajasthan notes', done: true },
        { text: 'Watch 2 lectures', done: false },
        { text: 'Evening walk', done: false },
        { text: '8 glasses water', done: false },
      ],
    }),
    {
      id: 'nt-daily-focus',
      sizePreset: '2x2',
      createdByAi: true,
      designNotes: 'Chalk stone Nothing OS checklist card',
    }
  ),
];
