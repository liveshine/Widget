/**
 * Offline Visual Widget Maker Engine (`MakerDocument`).
 *
 * Pure, decoupled TypeScript module (zero DOM / React / server imports) so the
 * Studio UI, interactive WidgetRenderer, Express `/api/studio-assist` route,
 * and `node:test` share one single source of truth.
 *
 * All layer geometry (`x`, `y`, `w`, `h`) uses percentages (0..100) relative to
 * the padded widget inner box so every widget scales responsively across 1x1,
 * 2x1, 2x2, 3x2, 4x2, and 4x3 without clipping or losing elements.
 */

import type { OpenMode, WidgetDesign, WidgetKind, WidgetSize } from './widgetSchema';

export type MakerLayerType =
  | 'text'
  | 'clock'
  | 'shape'
  | 'icon'
  | 'progress'
  | 'checklist'
  | 'button'
  | 'countdown'
  | 'battery'
  | 'image';

export type MakerFontFamily = 'sans' | 'dot' | 'serif' | 'mono';
export type MakerTextAlign = 'left' | 'center' | 'right';
export type MakerShapeKind = 'rect' | 'pill' | 'circle' | 'ring' | 'line';
export type MakerProgressKind = 'ring' | 'bar' | 'segments';
export type MakerClockStyle = 'digital' | 'analog';
export type MakerActionType =
  | 'none'
  | 'url'
  | 'browser'
  | 'app'
  | 'increment'
  | 'decrement'
  | 'reset-progress'
  | 'cycle-quote'
  | 'refresh-weather';

export interface MakerChecklistRow {
  id: string;
  text: string;
  done: boolean;
}

export interface MakerLayerAction {
  type: MakerActionType;
  url?: string;
  targetPackage?: string;
  targetAppName?: string;
  targetActivity?: string;
  targetShortcutLabel?: string;
}

export interface MakerLayer {
  id: string;
  type: MakerLayerType;
  name: string;
  /** Position & size in percentage (0..100) of the padded widget inner frame. */
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number; // 0..1
  rotation: number; // -180..180 deg
  visible: boolean;
  locked: boolean;

  // Typography / shared color
  color: string;
  bgColor?: string;
  borderColor?: string;
  borderWidth?: number; // px
  radius?: number; // px
  fontFamily?: MakerFontFamily;
  fontSize?: number; // px at baseline
  fontWeight?: 400 | 500 | 600 | 700;
  letterSpacing?: number; // em * 100 (e.g. 8 => 0.08em)
  lineHeight?: number; // 0.8..2.2
  italic?: boolean;
  uppercase?: boolean;
  align?: MakerTextAlign;
  textShadow?: boolean;
  layerShadow?: 'none' | 'soft' | 'strong';
  flipX?: boolean;
  flipY?: boolean;
  borderStyle?: 'solid' | 'dashed';

  // Content fields
  text?: string;
  icon?: string;
  iconBadge?: boolean;
  shapeKind?: MakerShapeKind;
  gradientTo?: string;
  gradientAngle?: number;

  // Clock
  clockStyle?: MakerClockStyle;
  offsetMinutes?: number; // e.g. 330 for IST, 0 for GMT, 540 for Tokyo
  cityLabel?: string;
  use24Hour?: boolean;
  showSeconds?: boolean;
  accentColor?: string;

  // Progress / Battery / Counter
  progressKind?: MakerProgressKind;
  current?: number;
  target?: number;
  step?: number;
  unit?: string;
  trackColor?: string;
  strokeWidth?: number;
  showLabel?: boolean;
  showButtons?: boolean;
  segments?: number;
  batteryCharging?: boolean;

  // Checklist
  checklist?: MakerChecklistRow[];

  // Countdown
  eventTitle?: string;
  targetDate?: string; // YYYY-MM-DD

  // Image
  imageSrc?: string; // data URL or safe https://
  imageFit?: 'cover' | 'contain';
  scrimOpacity?: number; // 0..0.85

  // Quotes (for cycle-quote action)
  quotes?: string[];
  activeQuoteIndex?: number;

  // Tap action
  action?: MakerLayerAction;
}

export interface MakerSurface {
  bgType: 'solid' | 'gradient' | 'glass' | 'transparent';
  bgColor: string;
  gradientTo?: string;
  gradientAngle: number;
  radius: number; // px
  padding: number; // px
  borderColor: string;
  borderWidth: number; // px
  borderStyle?: 'solid' | 'dashed';
  shadow: boolean;
  shadowIntensity?: 'none' | 'soft' | 'deep';
  dotPattern: boolean;
  grain?: boolean;
  backdropBlur: boolean;
  blurAmount?: number; // px
  opacity?: number; // 0.15..1
}

export interface MakerDocument {
  version: 1;
  title: string;
  category: 'links' | 'clocks' | 'trackers' | 'weather' | 'media' | 'daily' | 'custom';
  defaultSize: WidgetSize;
  surface: MakerSurface;
  defaultAction?: MakerLayerAction;
  layers: MakerLayer[];
}

export interface MakerSizeDimensions {
  id: WidgetSize;
  label: string;
  width: number;
  height: number;
  cols: number;
  rows: number;
}

export const MAKER_SIZES: MakerSizeDimensions[] = [
  { id: '1x1', label: '1x1', width: 112, height: 112, cols: 1, rows: 1 },
  { id: '2x1', label: '2x1', width: 244, height: 108, cols: 2, rows: 1 },
  { id: '2x2', label: '2x2', width: 224, height: 224, cols: 2, rows: 2 },
  { id: '3x2', label: '3x2', width: 316, height: 196, cols: 3, rows: 2 },
  { id: '4x2', label: '4x2', width: 368, height: 184, cols: 4, rows: 2 },
  { id: '4x3', label: '4x3', width: 368, height: 272, cols: 4, rows: 3 },
];

export const MAKER_SIZE_MAP: Record<WidgetSize, MakerSizeDimensions> = Object.fromEntries(
  MAKER_SIZES.map((s) => [s.id, s])
) as Record<WidgetSize, MakerSizeDimensions>;

export interface MakerDynamicToken {
  token: string;
  label: string;
  example: string;
  group: 'time' | 'device' | 'weather';
}

export const MAKER_DYNAMIC_TOKENS: MakerDynamicToken[] = [
  { token: '{time}', label: 'Time (24h)', example: '14:30', group: 'time' },
  { token: '{time_12}', label: 'Time (12h)', example: '2:30', group: 'time' },
  { token: '{ampm}', label: 'AM / PM', example: 'PM', group: 'time' },
  { token: '{greeting}', label: 'Greeting', example: 'Good afternoon', group: 'time' },
  { token: '{date}', label: 'Short date', example: 'Jan 2', group: 'time' },
  { token: '{day}', label: 'Weekday', example: 'Saturday', group: 'time' },
  { token: '{day_short}', label: 'Day (3-letter)', example: 'SAT', group: 'time' },
  { token: '{month}', label: 'Month', example: 'JAN', group: 'time' },
  { token: '{day_num}', label: 'Day number', example: '02', group: 'time' },
  { token: '{year}', label: 'Year', example: '2027', group: 'time' },
  { token: '{battery}', label: 'Battery %', example: '86%', group: 'device' },
  { token: '{weather_temp}', label: 'Weather temp', example: '24°', group: 'weather' },
  { token: '{weather_city}', label: 'Weather city', example: 'Jaipur', group: 'weather' },
];

export const MAKER_SURFACE_PRESETS: {
  id: string;
  label: string;
  surface: MakerSurface;
  ink: string;
  muted: string;
  accent: string;
}[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    ink: '#FFFFFF',
    muted: '#A1A1AA',
    accent: '#D71921',
    surface: {
      bgType: 'solid',
      bgColor: '#1C1C1E',
      gradientAngle: 135,
      radius: 28,
      padding: 16,
      borderColor: 'rgba(255,255,255,0.09)',
      borderWidth: 1,
      shadow: true,
      dotPattern: false,
      backdropBlur: false,
    },
  },
  {
    id: 'void',
    label: 'Void',
    ink: '#F4F4F5',
    muted: '#9CA3AF',
    accent: '#D71921',
    surface: {
      bgType: 'solid',
      bgColor: '#0B0B0D',
      gradientAngle: 135,
      radius: 28,
      padding: 16,
      borderColor: 'rgba(255,255,255,0.12)',
      borderWidth: 1,
      shadow: true,
      dotPattern: true,
      backdropBlur: false,
    },
  },
  {
    id: 'chalk',
    label: 'Chalk',
    ink: '#141416',
    muted: '#52525B',
    accent: '#D71921',
    surface: {
      bgType: 'solid',
      bgColor: '#ECECE8',
      gradientAngle: 135,
      radius: 28,
      padding: 16,
      borderColor: 'rgba(20,20,22,0.1)',
      borderWidth: 1,
      shadow: false,
      dotPattern: false,
      backdropBlur: false,
    },
  },
  {
    id: 'glass',
    label: 'Glass',
    ink: '#FFFFFF',
    muted: '#D4D4D8',
    accent: '#38BDF8',
    surface: {
      bgType: 'glass',
      bgColor: '#18181B',
      gradientAngle: 135,
      radius: 28,
      padding: 16,
      borderColor: 'rgba(255,255,255,0.2)',
      borderWidth: 1,
      shadow: true,
      dotPattern: false,
      backdropBlur: true,
    },
  },
  {
    id: 'sage',
    label: 'Sage',
    ink: '#EDF5F0',
    muted: '#A8C3B5',
    accent: '#A5D0BC',
    surface: {
      bgType: 'gradient',
      bgColor: '#1C2B24',
      gradientTo: '#101814',
      gradientAngle: 145,
      radius: 28,
      padding: 16,
      borderColor: 'rgba(165,208,188,0.16)',
      borderWidth: 1,
      shadow: true,
      dotPattern: false,
      backdropBlur: false,
    },
  },
  {
    id: 'paper',
    label: 'Paper',
    ink: '#1D1A15',
    muted: '#6B6257',
    accent: '#B45309',
    surface: {
      bgType: 'solid',
      bgColor: '#F5EFE6',
      gradientAngle: 135,
      radius: 24,
      padding: 16,
      borderColor: 'rgba(29,26,21,0.12)',
      borderWidth: 1,
      shadow: false,
      dotPattern: false,
      backdropBlur: false,
    },
  },
];

export const MAKER_COLOR_SWATCHES = [
  '#FFFFFF',
  '#141416',
  '#D71921',
  '#A5D0BC',
  '#F59E0B',
  '#38BDF8',
  '#A1A1AA',
  '#ECECE8',
];

export const MAKER_LAYER_CATALOG: {
  type: MakerLayerType;
  label: string;
  hint: string;
}[] = [
  { type: 'text', label: 'Text', hint: 'Words or live time/date' },
  { type: 'clock', label: 'Clock', hint: 'Live digital or analog' },
  { type: 'icon', label: 'Icon', hint: 'Brand or utility glyph' },
  { type: 'button', label: 'Button', hint: 'Tap to open link or app' },
  { type: 'progress', label: 'Progress', hint: 'Ring, bar, or segments' },
  { type: 'checklist', label: 'Checklist', hint: 'Tap tasks offline' },
  { type: 'countdown', label: 'Countdown', hint: 'Days until any date' },
  { type: 'battery', label: 'Battery', hint: 'Power level gauge' },
  { type: 'shape', label: 'Shape', hint: 'Box, pill, circle, line' },
  { type: 'image', label: 'Photo', hint: 'Local image from device' },
];

export const MAKER_TIMEZONE_PRESETS: { label: string; city: string; offsetMinutes: number }[] = [
  { label: 'Local device', city: 'Local', offsetMinutes: 0 },
  { label: 'Jaipur / New Delhi (IST)', city: 'Jaipur', offsetMinutes: 330 },
  { label: 'London (GMT)', city: 'London', offsetMinutes: 0 },
  { label: 'New York (EST)', city: 'New York', offsetMinutes: -300 },
  { label: 'Tokyo (JST)', city: 'Tokyo', offsetMinutes: 540 },
  { label: 'Dubai (GST)', city: 'Dubai', offsetMinutes: 240 },
  { label: 'Singapore (SGT)', city: 'Singapore', offsetMinutes: 480 },
  { label: 'Paris (CET)', city: 'Paris', offsetMinutes: 60 },
];

const VALID_LAYER_TYPES = new Set<MakerLayerType>([
  'text',
  'clock',
  'shape',
  'icon',
  'progress',
  'checklist',
  'button',
  'countdown',
  'battery',
  'image',
]);

const VALID_ACTION_TYPES = new Set<MakerActionType>([
  'none',
  'url',
  'browser',
  'app',
  'increment',
  'decrement',
  'reset-progress',
  'cycle-quote',
  'refresh-weather',
]);

const VALID_FONTS = new Set<MakerFontFamily>(['sans', 'dot', 'serif', 'mono']);
const VALID_ALIGNS = new Set<MakerTextAlign>(['left', 'center', 'right']);
const VALID_SHAPES = new Set<MakerShapeKind>(['rect', 'pill', 'circle', 'ring', 'line']);
const VALID_PROGRESS = new Set<MakerProgressKind>(['ring', 'bar', 'segments']);
const VALID_SIZES = new Set<WidgetSize>(['1x1', '2x1', '2x2', '3x2', '4x2', '4x3']);

const BLOCKED_SCHEMES = new Set([
  'javascript',
  'data',
  'file',
  'vbscript',
  'content',
  'about',
  'blob',
  'filesystem',
  'jar',
  'view-source',
]);

export function makeLayerId(prefix = 'l'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function safeHex(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*[\d.]+)?\s*\)$/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function isSafeActionUrl(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const t = raw.trim();
  if (!t || t.length > 2048 || /\s/.test(t)) return false;
  const m = t.match(/^([a-zA-Z][a-zA-Z0-9+.-]{0,31}):(.*)$/);
  if (!m) return false;
  const scheme = m[1].toLowerCase();
  if (BLOCKED_SCHEMES.has(scheme)) return false;
  if (scheme === 'http' || scheme === 'https') {
    try {
      const u = new URL(t);
      return Boolean(u.hostname);
    } catch {
      return false;
    }
  }
  return Boolean(m[2] && m[2] !== '//');
}

export function normalizeMakerUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const t = raw.trim();
  if (!t) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(t)) return isSafeActionUrl(t) ? t : '';
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(t)) {
    const candidate = `https://${t}`;
    return isSafeActionUrl(candidate) ? candidate : '';
  }
  return '';
}

export function isSafeImageSrc(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const t = raw.trim();
  if (!t) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(t)) {
    return t.length < 400_000;
  }
  return isSafeActionUrl(t) && /^https?:\/\//i.test(t);
}

export function snapToGrid(value: number, grid = 4, enabled = true): number {
  if (!enabled || grid <= 0) return Math.round(value * 10) / 10;
  return Math.round(value / grid) * grid;
}

export function computeDaysUntilIso(targetDateStr: string, now = new Date()): {
  days: number;
  label: string;
} {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((targetDateStr || '').trim());
  if (!m) return { days: 0, label: 'Set date' };
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((target.getTime() - start.getTime()) / 86_400_000);
  if (diff === 0) return { days: 0, label: 'TODAY' };
  if (diff === 1) return { days: 1, label: '1 DAY' };
  if (diff > 1) return { days: diff, label: `${diff} DAYS` };
  return { days: diff, label: `${Math.abs(diff)}D AGO` };
}

export function resolveDynamicTokens(
  template: string,
  ctx: {
    now?: Date;
    battery?: number;
    weatherTemp?: string;
    weatherCity?: string;
  } = {}
): string {
  if (!template || !template.includes('{')) return template;
  const now = ctx.now ?? new Date();
  const h24 = now.getHours();
  const mins = String(now.getMinutes()).padStart(2, '0');
  const h12 = h24 % 12 || 12;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const greeting =
    h24 < 12 ? 'Good morning' : h24 < 17 ? 'Good afternoon' : h24 < 22 ? 'Good evening' : 'Good night';
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayShort = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const battery = Math.round(clampNum(ctx.battery ?? 86, 0, 100, 86));
  const temp = ctx.weatherTemp ?? '24°';
  const city = ctx.weatherCity ?? 'Jaipur';

  return template
    .replace(/\{time\}/gi, `${String(h24).padStart(2, '0')}:${mins}`)
    .replace(/\{time_hm\}/gi, `${String(h24).padStart(2, '0')}:${mins}`)
    .replace(/\{time_12\}/gi, `${h12}:${mins}`)
    .replace(/\{ampm\}/gi, ampm)
    .replace(/\{greeting\}/gi, greeting)
    .replace(/\{date\}/gi, `${months[now.getMonth()]} ${now.getDate()}`)
    .replace(/\{date_short\}/gi, `${dayShort[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`)
    .replace(/\{day\}/gi, days[now.getDay()])
    .replace(/\{day_short\}/gi, dayShort[now.getDay()])
    .replace(/\{month\}/gi, months[now.getMonth()])
    .replace(/\{day_num\}/gi, String(now.getDate()).padStart(2, '0'))
    .replace(/\{year\}/gi, String(now.getFullYear()))
    .replace(/\{battery\}/gi, `${battery}%`)
    .replace(/\{weather_temp\}/gi, temp)
    .replace(/\{weather_city\}/gi, city)
    .replace(/\{countdown:(\d{4}-\d{2}-\d{2})\}/gi, (_m, dt) => computeDaysUntilIso(dt, now).label);
}

export function createDefaultLayer(type: MakerLayerType, isLightSurface = false): MakerLayer {
  const fg = isLightSurface ? '#141416' : '#FFFFFF';
  const muted = isLightSurface ? '#52525B' : '#A1A1AA';
  const track = isLightSurface ? 'rgba(20,20,22,0.14)' : 'rgba(255,255,255,0.16)';
  const accent = '#D71921';
  const id = makeLayerId(type.slice(0, 3));

  switch (type) {
    case 'text':
      return {
        id,
        type: 'text',
        name: 'Text',
        x: 10,
        y: 35,
        w: 80,
        h: 26,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        fontFamily: 'dot',
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: 4,
        align: 'left',
        text: '{greeting}',
      };
    case 'clock':
      return {
        id,
        type: 'clock',
        name: 'Clock',
        x: 8,
        y: 22,
        w: 52,
        h: 56,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        accentColor: accent,
        clockStyle: 'digital',
        offsetMinutes: 330,
        cityLabel: 'JAIPUR',
        use24Hour: false,
        showSeconds: false,
        fontFamily: 'serif',
        fontSize: 34,
        align: 'left',
      };
    case 'icon':
      return {
        id,
        type: 'icon',
        name: 'Icon',
        x: 8,
        y: 28,
        w: 22,
        h: 44,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: '#FFFFFF',
        bgColor: accent,
        icon: 'youtube',
        iconBadge: true,
        radius: 999,
        action: { type: 'browser', url: 'https://youtube.com' },
      };
    case 'button':
      return {
        id,
        type: 'button',
        name: 'Button',
        x: 10,
        y: 62,
        w: 50,
        h: 28,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: '#FFFFFF',
        bgColor: accent,
        radius: 999,
        fontFamily: 'sans',
        fontSize: 12,
        fontWeight: 600,
        text: 'Open link',
        icon: 'link',
        action: { type: 'browser', url: 'https://youtube.com' },
      };
    case 'progress':
      return {
        id,
        type: 'progress',
        name: 'Progress',
        x: 56,
        y: 16,
        w: 36,
        h: 68,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: accent,
        trackColor: track,
        progressKind: 'ring',
        current: 5,
        target: 8,
        step: 1,
        unit: 'hrs',
        strokeWidth: 7,
        showLabel: true,
        showButtons: true,
        segments: 8,
      };
    case 'checklist':
      return {
        id,
        type: 'checklist',
        name: 'Checklist',
        x: 6,
        y: 24,
        w: 88,
        h: 68,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        accentColor: accent,
        fontFamily: 'sans',
        fontSize: 12,
        checklist: [
          { id: makeLayerId('chk'), text: 'Morning focus block', done: true },
          { id: makeLayerId('chk'), text: 'Review notes', done: false },
          { id: makeLayerId('chk'), text: 'Evening walk', done: false },
        ],
      };
    case 'countdown':
      return {
        id,
        type: 'countdown',
        name: 'Countdown',
        x: 8,
        y: 20,
        w: 84,
        h: 60,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        accentColor: accent,
        fontFamily: 'dot',
        fontSize: 30,
        align: 'left',
        eventTitle: 'Launch day',
        targetDate: defaultFutureDate(30),
      };
    case 'battery':
      return {
        id,
        type: 'battery',
        name: 'Battery',
        x: 10,
        y: 34,
        w: 80,
        h: 32,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        accentColor: '#4ADE80',
        trackColor: track,
        fontFamily: 'dot',
        fontSize: 18,
        current: 86,
        target: 100,
        batteryCharging: false,
      };
    case 'shape':
      return {
        id,
        type: 'shape',
        name: 'Shape',
        x: 6,
        y: 12,
        w: 42,
        h: 76,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: muted,
        bgColor: isLightSurface ? 'rgba(20,20,22,0.06)' : 'rgba(255,255,255,0.08)',
        borderColor: isLightSurface ? 'rgba(20,20,22,0.12)' : 'rgba(255,255,255,0.12)',
        borderWidth: 1,
        radius: 18,
        shapeKind: 'rect',
      };
    case 'image':
      return {
        id,
        type: 'image',
        name: 'Photo',
        x: 4,
        y: 8,
        w: 44,
        h: 84,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        bgColor: '#27272A',
        gradientTo: '#141416',
        radius: 18,
        imageFit: 'cover',
        scrimOpacity: 0.25,
      };
  }
}

export function defaultFutureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function cloneMakerDoc(doc: MakerDocument): MakerDocument {
  return {
    ...doc,
    surface: { ...doc.surface },
    ...(doc.defaultAction ? { defaultAction: { ...doc.defaultAction } } : {}),
    layers: doc.layers.map((l) => ({
      ...l,
      ...(l.checklist ? { checklist: l.checklist.map((r) => ({ ...r })) } : {}),
      ...(l.quotes ? { quotes: [...l.quotes] } : {}),
      ...(l.action ? { action: { ...l.action } } : {}),
    })),
  };
}

export function sanitizeMakerAction(raw: unknown): MakerLayerAction | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const rawType = typeof obj.type === 'string' ? obj.type.toLowerCase() : 'none';
  const type = (VALID_ACTION_TYPES.has(rawType as MakerActionType) ? rawType : 'none') as MakerActionType;
  const url = normalizeMakerUrl(obj.url);
  const pkg =
    typeof obj.targetPackage === 'string' && /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(obj.targetPackage.trim())
      ? obj.targetPackage.trim()
      : '';
  const act =
    typeof obj.targetActivity === 'string' && /^[a-zA-Z][a-zA-Z0-9_$]*(\.[a-zA-Z0-9_$]+)+$/.test(obj.targetActivity.trim())
      ? obj.targetActivity.trim()
      : '';
  const out: MakerLayerAction = { type };
  if (url) out.url = url;
  if (pkg) out.targetPackage = pkg;
  if (typeof obj.targetAppName === 'string' && obj.targetAppName.trim()) {
    out.targetAppName = obj.targetAppName.trim().slice(0, 48);
  }
  if (act) out.targetActivity = act;
  if (typeof obj.targetShortcutLabel === 'string' && obj.targetShortcutLabel.trim()) {
    out.targetShortcutLabel = obj.targetShortcutLabel.trim().slice(0, 48);
  }
  return out;
}

export function sanitizeMakerLayer(raw: unknown, idx = 0): MakerLayer | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawType = typeof obj.type === 'string' ? obj.type.toLowerCase() : '';
  if (!VALID_LAYER_TYPES.has(rawType as MakerLayerType)) return null;
  const type = rawType as MakerLayerType;
  const id =
    typeof obj.id === 'string' && /^[a-zA-Z0-9_-]{1,36}$/.test(obj.id.trim())
      ? obj.id.trim()
      : `l_${idx + 1}`;

  const layer: MakerLayer = {
    id,
    type,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim().slice(0, 28) : type,
    x: clampNum(obj.x, -10, 96, 8),
    y: clampNum(obj.y, -10, 96, 12),
    w: clampNum(obj.w, 4, 110, 40),
    h: clampNum(obj.h, 2, 110, 30),
    opacity: clampNum(obj.opacity, 0.05, 1, 1),
    rotation: clampNum(obj.rotation, -180, 180, 0),
    visible: typeof obj.visible === 'boolean' ? obj.visible : true,
    locked: Boolean(obj.locked),
    color: safeHex(obj.color, '#FFFFFF'),
  };

  if (obj.bgColor !== undefined) layer.bgColor = safeHex(obj.bgColor, '#1C1C1E');
  if (obj.borderColor !== undefined) layer.borderColor = safeHex(obj.borderColor, 'rgba(255,255,255,0.12)');
  if (obj.borderWidth !== undefined) layer.borderWidth = clampNum(obj.borderWidth, 0, 8, 1);
  if (obj.radius !== undefined) layer.radius = clampNum(obj.radius, 0, 999, 12);
  if (typeof obj.fontFamily === 'string' && VALID_FONTS.has(obj.fontFamily as MakerFontFamily)) {
    layer.fontFamily = obj.fontFamily as MakerFontFamily;
  }
  if (obj.fontSize !== undefined) layer.fontSize = clampNum(obj.fontSize, 8, 72, 16);
  if ([400, 500, 600, 700].includes(Number(obj.fontWeight))) {
    layer.fontWeight = Number(obj.fontWeight) as 400 | 500 | 600 | 700;
  }
  if (obj.letterSpacing !== undefined) layer.letterSpacing = clampNum(obj.letterSpacing, -5, 40, 0);
  if (obj.lineHeight !== undefined) layer.lineHeight = clampNum(obj.lineHeight, 0.8, 2.2, 1.15);
  if (typeof obj.italic === 'boolean') layer.italic = obj.italic;
  if (typeof obj.uppercase === 'boolean') layer.uppercase = obj.uppercase;
  if (typeof obj.align === 'string' && VALID_ALIGNS.has(obj.align as MakerTextAlign)) {
    layer.align = obj.align as MakerTextAlign;
  }
  if (typeof obj.textShadow === 'boolean') layer.textShadow = obj.textShadow;
  if (obj.layerShadow === 'none' || obj.layerShadow === 'soft' || obj.layerShadow === 'strong') {
    layer.layerShadow = obj.layerShadow;
  }
  if (typeof obj.flipX === 'boolean') layer.flipX = obj.flipX;
  if (typeof obj.flipY === 'boolean') layer.flipY = obj.flipY;
  if (obj.borderStyle === 'solid' || obj.borderStyle === 'dashed') {
    layer.borderStyle = obj.borderStyle;
  }

  if (typeof obj.text === 'string') layer.text = obj.text.slice(0, 180);
  if (typeof obj.icon === 'string' && obj.icon.trim()) layer.icon = obj.icon.trim().toLowerCase().slice(0, 24);
  if (typeof obj.iconBadge === 'boolean') layer.iconBadge = obj.iconBadge;
  if (typeof obj.shapeKind === 'string' && VALID_SHAPES.has(obj.shapeKind as MakerShapeKind)) {
    layer.shapeKind = obj.shapeKind as MakerShapeKind;
  }
  if (obj.gradientTo !== undefined) layer.gradientTo = safeHex(obj.gradientTo, '#141416');
  if (obj.gradientAngle !== undefined) layer.gradientAngle = clampNum(obj.gradientAngle, 0, 360, 135);

  if (obj.clockStyle === 'analog' || obj.clockStyle === 'digital') layer.clockStyle = obj.clockStyle;
  if (obj.offsetMinutes !== undefined) layer.offsetMinutes = clampNum(obj.offsetMinutes, -720, 840, 0);
  if (typeof obj.cityLabel === 'string') layer.cityLabel = obj.cityLabel.trim().slice(0, 24);
  if (typeof obj.use24Hour === 'boolean') layer.use24Hour = obj.use24Hour;
  if (typeof obj.showSeconds === 'boolean') layer.showSeconds = obj.showSeconds;
  if (obj.accentColor !== undefined) layer.accentColor = safeHex(obj.accentColor, '#D71921');

  if (typeof obj.progressKind === 'string' && VALID_PROGRESS.has(obj.progressKind as MakerProgressKind)) {
    layer.progressKind = obj.progressKind as MakerProgressKind;
  }
  if (obj.current !== undefined) layer.current = clampNum(obj.current, 0, 100000, 0);
  if (obj.target !== undefined) layer.target = clampNum(obj.target, 1, 100000, 100);
  if (obj.step !== undefined) layer.step = clampNum(obj.step, 1, 1000, 1);
  if (typeof obj.unit === 'string') layer.unit = obj.unit.trim().slice(0, 16);
  if (obj.trackColor !== undefined) layer.trackColor = safeHex(obj.trackColor, 'rgba(255,255,255,0.16)');
  if (obj.strokeWidth !== undefined) layer.strokeWidth = clampNum(obj.strokeWidth, 2, 18, 6);
  if (typeof obj.showLabel === 'boolean') layer.showLabel = obj.showLabel;
  if (typeof obj.showButtons === 'boolean') layer.showButtons = obj.showButtons;
  if (obj.segments !== undefined) layer.segments = Math.round(clampNum(obj.segments, 3, 20, 8));
  if (typeof obj.batteryCharging === 'boolean') layer.batteryCharging = obj.batteryCharging;

  if (Array.isArray(obj.checklist)) {
    layer.checklist = obj.checklist
      .slice(0, 10)
      .map((item, rIdx): MakerChecklistRow | null => {
        if (!item || typeof item !== 'object') return null;
        const r = item as Record<string, unknown>;
        const text = typeof r.text === 'string' ? r.text.trim().slice(0, 64) : '';
        if (!text) return null;
        return {
          id: typeof r.id === 'string' && r.id.trim() ? r.id.trim().slice(0, 24) : `c_${rIdx + 1}`,
          text,
          done: Boolean(r.done),
        };
      })
      .filter((r): r is MakerChecklistRow => r !== null);
  }

  if (typeof obj.eventTitle === 'string') layer.eventTitle = obj.eventTitle.trim().slice(0, 48);
  if (typeof obj.targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.targetDate.trim())) {
    layer.targetDate = obj.targetDate.trim();
  }

  if (isSafeImageSrc(obj.imageSrc)) layer.imageSrc = (obj.imageSrc as string).trim();
  if (obj.imageFit === 'cover' || obj.imageFit === 'contain') layer.imageFit = obj.imageFit;
  if (obj.scrimOpacity !== undefined) layer.scrimOpacity = clampNum(obj.scrimOpacity, 0, 0.85, 0.25);

  if (Array.isArray(obj.quotes)) {
    layer.quotes = obj.quotes
      .filter((q): q is string => typeof q === 'string' && Boolean(q.trim()))
      .map((q) => q.trim().slice(0, 160))
      .slice(0, 10);
  }
  if (obj.activeQuoteIndex !== undefined) {
    layer.activeQuoteIndex = Math.max(0, Math.round(clampNum(obj.activeQuoteIndex, 0, 20, 0)));
  }

  const action = sanitizeMakerAction(obj.action);
  if (action) layer.action = action;

  return layer;
}

export function sanitizeMakerDoc(raw: unknown): MakerDocument | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawSurface = (obj.surface && typeof obj.surface === 'object' ? obj.surface : {}) as Record<
    string,
    unknown
  >;
  const bgTypeRaw = typeof rawSurface.bgType === 'string' ? rawSurface.bgType : 'solid';
  const bgType = ['solid', 'gradient', 'glass', 'transparent'].includes(bgTypeRaw)
    ? (bgTypeRaw as MakerSurface['bgType'])
    : 'solid';

  const surface: MakerSurface = {
    bgType,
    bgColor: safeHex(rawSurface.bgColor, '#1C1C1E'),
    ...(rawSurface.gradientTo ? { gradientTo: safeHex(rawSurface.gradientTo, '#0B0B0D') } : {}),
    gradientAngle: clampNum(rawSurface.gradientAngle, 0, 360, 135),
    radius: clampNum(rawSurface.radius, 0, 64, 28),
    padding: clampNum(rawSurface.padding, 0, 36, 16),
    borderColor: safeHex(rawSurface.borderColor, 'rgba(255,255,255,0.09)'),
    borderWidth: clampNum(rawSurface.borderWidth, 0, 6, 1),
    ...(rawSurface.borderStyle === 'dashed' || rawSurface.borderStyle === 'solid'
      ? { borderStyle: rawSurface.borderStyle }
      : {}),
    shadow: typeof rawSurface.shadow === 'boolean' ? rawSurface.shadow : true,
    ...(rawSurface.shadowIntensity === 'none' ||
    rawSurface.shadowIntensity === 'soft' ||
    rawSurface.shadowIntensity === 'deep'
      ? { shadowIntensity: rawSurface.shadowIntensity }
      : {}),
    dotPattern: Boolean(rawSurface.dotPattern),
    ...(typeof rawSurface.grain === 'boolean' ? { grain: rawSurface.grain } : {}),
    backdropBlur: Boolean(rawSurface.backdropBlur),
    ...(rawSurface.blurAmount !== undefined
      ? { blurAmount: clampNum(rawSurface.blurAmount, 0, 32, 16) }
      : {}),
    ...(rawSurface.opacity !== undefined
      ? { opacity: clampNum(rawSurface.opacity, 0.15, 1, 1) }
      : {}),
  };

  const layers: MakerLayer[] = Array.isArray(obj.layers)
    ? obj.layers
        .slice(0, 24)
        .map((l, idx) => sanitizeMakerLayer(l, idx))
        .filter((l): l is MakerLayer => l !== null)
    : [];

  const defaultSizeRaw = typeof obj.defaultSize === 'string' ? obj.defaultSize : '4x2';
  const defaultSize = (VALID_SIZES.has(defaultSizeRaw as WidgetSize) ? defaultSizeRaw : '4x2') as WidgetSize;
  const catRaw = typeof obj.category === 'string' ? obj.category : 'custom';
  const category = ['links', 'clocks', 'trackers', 'weather', 'media', 'daily', 'custom'].includes(catRaw)
    ? (catRaw as MakerDocument['category'])
    : 'custom';

  const defaultAction = sanitizeMakerAction(obj.defaultAction);

  return {
    version: 1,
    title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim().slice(0, 42) : 'Custom Widget',
    category,
    defaultSize,
    surface,
    ...(defaultAction ? { defaultAction } : {}),
    layers,
  };
}

// ---------------------------------------------------------------------------
// Layer operations (pure, immutable — perfect for undo/redo)
// ---------------------------------------------------------------------------

export function updateMakerLayer(
  doc: MakerDocument,
  layerId: string,
  patch: Partial<MakerLayer>
): MakerDocument {
  return {
    ...doc,
    layers: doc.layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l)),
  };
}

export function addMakerLayer(doc: MakerDocument, layer: MakerLayer): MakerDocument {
  return { ...doc, layers: [...doc.layers, layer] };
}

export function removeMakerLayer(doc: MakerDocument, layerId: string): MakerDocument {
  return { ...doc, layers: doc.layers.filter((l) => l.id !== layerId) };
}

export function duplicateMakerLayer(doc: MakerDocument, layerId: string): {
  doc: MakerDocument;
  newId: string | null;
} {
  const idx = doc.layers.findIndex((l) => l.id === layerId);
  if (idx < 0) return { doc, newId: null };
  const source = doc.layers[idx];
  const newId = makeLayerId(source.type.slice(0, 3));
  const copy: MakerLayer = {
    ...source,
    id: newId,
    name: `${source.name} copy`.slice(0, 28),
    x: Math.min(92, source.x + 4),
    y: Math.min(92, source.y + 4),
    locked: false,
    ...(source.checklist ? { checklist: source.checklist.map((r) => ({ ...r, id: makeLayerId('chk') })) } : {}),
    ...(source.quotes ? { quotes: [...source.quotes] } : {}),
    ...(source.action ? { action: { ...source.action } } : {}),
  };
  const next = [...doc.layers];
  next.splice(idx + 1, 0, copy);
  return { doc: { ...doc, layers: next }, newId };
}

export function moveMakerLayerOrder(
  doc: MakerDocument,
  layerId: string,
  direction: 'up' | 'down' | 'front' | 'back'
): MakerDocument {
  const idx = doc.layers.findIndex((l) => l.id === layerId);
  if (idx < 0) return doc;
  const arr = [...doc.layers];
  const [item] = arr.splice(idx, 1);
  if (direction === 'up') arr.splice(Math.min(arr.length, idx + 1), 0, item);
  else if (direction === 'down') arr.splice(Math.max(0, idx - 1), 0, item);
  else if (direction === 'front') arr.push(item);
  else arr.unshift(item);
  return { ...doc, layers: arr };
}

export function alignMakerLayer(
  doc: MakerDocument,
  layerId: string,
  axis: 'left' | 'center-x' | 'right' | 'top' | 'center-y' | 'bottom'
): MakerDocument {
  const l = doc.layers.find((x) => x.id === layerId);
  if (!l || l.locked) return doc;
  const patch: Partial<MakerLayer> = {};
  if (axis === 'left') patch.x = 0;
  else if (axis === 'center-x') patch.x = Math.round(((100 - l.w) / 2) * 10) / 10;
  else if (axis === 'right') patch.x = Math.round((100 - l.w) * 10) / 10;
  else if (axis === 'top') patch.y = 0;
  else if (axis === 'center-y') patch.y = Math.round(((100 - l.h) / 2) * 10) / 10;
  else patch.y = Math.round((100 - l.h) * 10) / 10;
  return updateMakerLayer(doc, layerId, patch);
}

export type MakerAlign9 = 'tl' | 'tc' | 'tr' | 'ml' | 'mc' | 'mr' | 'bl' | 'bc' | 'br';

export function alignMakerLayer9(
  doc: MakerDocument,
  layerId: string,
  pos: MakerAlign9
): MakerDocument {
  const l = doc.layers.find((x) => x.id === layerId);
  if (!l || l.locked) return doc;
  const x =
    pos.endsWith('l')
      ? 0
      : pos.endsWith('c')
        ? Math.round(((100 - l.w) / 2) * 10) / 10
        : Math.round((100 - l.w) * 10) / 10;
  const y =
    pos.startsWith('t')
      ? 0
      : pos.startsWith('m')
        ? Math.round(((100 - l.h) / 2) * 10) / 10
        : Math.round((100 - l.h) * 10) / 10;
  return updateMakerLayer(doc, layerId, { x, y });
}

export type MakerFitPreset = 'full' | 'full-w' | 'full-h' | 'center-half' | 'square-center';

export function fitMakerLayerPreset(
  doc: MakerDocument,
  layerId: string,
  preset: MakerFitPreset
): MakerDocument {
  const l = doc.layers.find((x) => x.id === layerId);
  if (!l || l.locked) return doc;
  if (preset === 'full') return updateMakerLayer(doc, layerId, { x: 0, y: 0, w: 100, h: 100 });
  if (preset === 'full-w') return updateMakerLayer(doc, layerId, { x: 0, w: 100 });
  if (preset === 'full-h') return updateMakerLayer(doc, layerId, { y: 0, h: 100 });
  if (preset === 'square-center') return updateMakerLayer(doc, layerId, { x: 25, y: 18, w: 50, h: 64 });
  return updateMakerLayer(doc, layerId, { x: 25, y: 25, w: 50, h: 50 });
}

export const MAKER_QUICK_APP_URLS: { label: string; url: string }[] = [
  { label: 'YouTube', url: 'https://m.youtube.com' },
  { label: 'Gmail', url: 'https://mail.google.com' },
  { label: 'Maps', url: 'https://maps.google.com' },
  { label: 'Calendar', url: 'https://calendar.google.com' },
  { label: 'Spotify', url: 'https://open.spotify.com' },
  { label: 'GitHub', url: 'https://github.com' },
];

export function toggleMakerChecklistRow(
  doc: MakerDocument,
  layerId: string,
  rowId: string
): MakerDocument {
  return {
    ...doc,
    layers: doc.layers.map((l) => {
      if (l.id !== layerId || !l.checklist) return l;
      return {
        ...l,
        checklist: l.checklist.map((r) => (r.id === rowId ? { ...r, done: !r.done } : r)),
      };
    }),
  };
}

export function adjustMakerProgress(
  doc: MakerDocument,
  layerId: string | undefined,
  delta: number
): MakerDocument {
  const targetLayer = layerId
    ? doc.layers.find((l) => l.id === layerId && (l.type === 'progress' || l.type === 'battery'))
    : doc.layers.find((l) => l.type === 'progress');
  if (!targetLayer) return doc;
  const max = Math.max(1, targetLayer.target ?? 100);
  const step = Math.max(1, targetLayer.step ?? 1);
  const cur = clampNum(targetLayer.current ?? 0, 0, max, 0);
  const next = delta === 0 ? 0 : Math.max(0, Math.min(max, cur + delta * step));
  return updateMakerLayer(doc, targetLayer.id, { current: next });
}

// ---------------------------------------------------------------------------
// Offline Quick-Polish Helpers (zero AI required!)
// ---------------------------------------------------------------------------

export function applyMakerPolishPreset(
  doc: MakerDocument,
  preset: 'obsidian' | 'chalk' | 'void' | 'safe-padding' | 'center-all'
): MakerDocument {
  if (preset === 'safe-padding') {
    return {
      ...doc,
      surface: { ...doc.surface, padding: 18, radius: 28 },
      layers: doc.layers.map((l) => ({
        ...l,
        x: Math.max(0, Math.min(100 - l.w, l.x)),
        y: Math.max(0, Math.min(100 - l.h, l.y)),
      })),
    };
  }
  if (preset === 'center-all') {
    return {
      ...doc,
      layers: doc.layers.map((l) =>
        l.locked ? l : { ...l, x: Math.round(((100 - l.w) / 2) * 10) / 10, align: 'center' }
      ),
    };
  }
  const surfacePreset = MAKER_SURFACE_PRESETS.find((p) => p.id === preset);
  if (!surfacePreset) return doc;
  const isLight = preset === 'chalk';
  return {
    ...doc,
    surface: { ...surfacePreset.surface },
    layers: doc.layers.map((l) => {
      if (l.type === 'text' || l.type === 'clock' || l.type === 'countdown' || l.type === 'checklist') {
        const isMuted = l.color.toUpperCase() === '#A1A1AA' || l.color.toUpperCase() === '#52525B';
        const isAccent = l.color.toUpperCase() === '#D71921';
        return {
          ...l,
          color: isAccent ? surfacePreset.accent : isMuted ? surfacePreset.muted : surfacePreset.ink,
          accentColor: surfacePreset.accent,
        };
      }
      if (l.type === 'progress' || l.type === 'battery') {
        return {
          ...l,
          color: l.type === 'battery' ? (isLight ? '#16A34A' : '#4ADE80') : surfacePreset.accent,
          trackColor: isLight ? 'rgba(20,20,22,0.14)' : 'rgba(255,255,255,0.16)',
        };
      }
      return l;
    }),
  };
}

// ---------------------------------------------------------------------------
// Curated Beginner-Friendly Offline Templates (10 Ready-to-Edit Recipes)
// ---------------------------------------------------------------------------

export interface MakerTemplate {
  id: string;
  name: string;
  tagline: string;
  category: MakerDocument['category'];
  doc: MakerDocument;
}

export const MAKER_TEMPLATES: MakerTemplate[] = [
  {
    id: 'tpl-youtube-pill',
    name: 'YouTube Link Pill',
    tagline: 'Red icon + crisp label',
    category: 'links',
    doc: {
      version: 1,
      title: 'YouTube Shortcut',
      category: 'links',
      defaultSize: '2x1',
      surface: {
        bgType: 'solid',
        bgColor: '#1C1C1E',
        gradientAngle: 135,
        radius: 999,
        padding: 12,
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      defaultAction: { type: 'browser', url: 'https://youtube.com' },
      layers: [
        {
          id: 'yt_icon',
          type: 'icon',
          name: 'YouTube Badge',
          x: 2,
          y: 10,
          w: 26,
          h: 80,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: '#D71921',
          icon: 'youtube',
          iconBadge: true,
          radius: 999,
        },
        {
          id: 'yt_title',
          type: 'text',
          name: 'Title',
          x: 33,
          y: 22,
          w: 63,
          h: 34,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          fontFamily: 'dot',
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 4,
          align: 'left',
          text: 'YOUTUBE',
        },
        {
          id: 'yt_sub',
          type: 'text',
          name: 'Subtitle',
          x: 33,
          y: 56,
          w: 63,
          h: 26,
          opacity: 0.85,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A1A1AA',
          fontFamily: 'sans',
          fontSize: 11,
          fontWeight: 500,
          align: 'left',
          text: 'youtube.com',
        },
      ],
    },
  },
  {
    id: 'tpl-world-clock',
    name: 'Dual World Clock',
    tagline: 'Two live time zones',
    category: 'clocks',
    doc: {
      version: 1,
      title: 'Dual World Clock',
      category: 'clocks',
      defaultSize: '4x2',
      surface: {
        bgType: 'solid',
        bgColor: '#0B0B0D',
        gradientAngle: 135,
        radius: 28,
        padding: 16,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        shadow: true,
        dotPattern: true,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'wc_left_card',
          type: 'shape',
          name: 'Left Card',
          x: 0,
          y: 4,
          w: 47,
          h: 92,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: true,
          color: '#FFFFFF',
          bgColor: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          radius: 20,
          shapeKind: 'rect',
        },
        {
          id: 'wc_right_card',
          type: 'shape',
          name: 'Right Card',
          x: 53,
          y: 4,
          w: 47,
          h: 92,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: true,
          color: '#FFFFFF',
          bgColor: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          radius: 20,
          shapeKind: 'rect',
        },
        {
          id: 'wc_ist',
          type: 'clock',
          name: 'Jaipur Clock',
          x: 5,
          y: 18,
          w: 38,
          h: 64,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          accentColor: '#D71921',
          clockStyle: 'digital',
          offsetMinutes: 330,
          cityLabel: 'JAIPUR · IST',
          use24Hour: false,
          showSeconds: false,
          fontFamily: 'serif',
          fontSize: 32,
          align: 'center',
        },
        {
          id: 'wc_tyo',
          type: 'clock',
          name: 'Tokyo Clock',
          x: 58,
          y: 18,
          w: 38,
          h: 64,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          accentColor: '#D71921',
          clockStyle: 'digital',
          offsetMinutes: 540,
          cityLabel: 'TOKYO · JST',
          use24Hour: false,
          showSeconds: false,
          fontFamily: 'serif',
          fontSize: 32,
          align: 'center',
        },
      ],
    },
  },
  {
    id: 'tpl-habit-ring',
    name: 'Habit Progress Ring',
    tagline: 'Tap − / + to track daily goal',
    category: 'trackers',
    doc: {
      version: 1,
      title: 'Daily Hydration',
      category: 'trackers',
      defaultSize: '4x2',
      surface: {
        bgType: 'solid',
        bgColor: '#1C1C1E',
        gradientAngle: 135,
        radius: 28,
        padding: 16,
        borderColor: 'rgba(255,255,255,0.09)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'hr_kicker',
          type: 'text',
          name: 'Kicker',
          x: 2,
          y: 8,
          w: 50,
          h: 16,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FF4D54',
          fontFamily: 'dot',
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: 12,
          uppercase: true,
          align: 'left',
          text: 'DAILY GOAL',
        },
        {
          id: 'hr_title',
          type: 'text',
          name: 'Habit Name',
          x: 2,
          y: 26,
          w: 52,
          h: 28,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          fontFamily: 'sans',
          fontSize: 22,
          fontWeight: 700,
          align: 'left',
          text: 'Water intake',
        },
        {
          id: 'hr_sub',
          type: 'text',
          name: 'Day Date',
          x: 2,
          y: 56,
          w: 50,
          h: 18,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A1A1AA',
          fontFamily: 'mono',
          fontSize: 11,
          fontWeight: 500,
          align: 'left',
          text: '{day_short} · {date}',
        },
        {
          id: 'hr_ring',
          type: 'progress',
          name: 'Goal Ring',
          x: 56,
          y: 8,
          w: 42,
          h: 84,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#D71921',
          trackColor: 'rgba(255,255,255,0.14)',
          progressKind: 'ring',
          current: 6,
          target: 8,
          step: 1,
          unit: 'cups',
          strokeWidth: 8,
          showLabel: true,
          showButtons: true,
        },
      ],
    },
  },
  {
    id: 'tpl-analog-clock',
    name: 'Analog Watch Dial',
    tagline: 'Minimal red second hand',
    category: 'clocks',
    doc: {
      version: 1,
      title: 'Analog Dial',
      category: 'clocks',
      defaultSize: '2x2',
      surface: {
        bgType: 'solid',
        bgColor: '#1C1C1E',
        gradientAngle: 135,
        radius: 36,
        padding: 14,
        borderColor: 'rgba(255,255,255,0.09)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'ac_clock',
          type: 'clock',
          name: 'Analog Hands',
          x: 6,
          y: 6,
          w: 88,
          h: 88,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          accentColor: '#D71921',
          clockStyle: 'analog',
          offsetMinutes: 0,
          cityLabel: '',
          showSeconds: true,
        },
        {
          id: 'ac_date',
          type: 'text',
          name: 'Day Badge',
          x: 32,
          y: 72,
          w: 36,
          h: 16,
          opacity: 0.9,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A1A1AA',
          fontFamily: 'dot',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 10,
          align: 'center',
          text: '{day_short} {day_num}',
        },
      ],
    },
  },
  {
    id: 'tpl-quick-dock',
    name: 'Quick App Dock',
    tagline: '4 shortcut circles in a capsule',
    category: 'links',
    doc: {
      version: 1,
      title: 'Quick App Dock',
      category: 'links',
      defaultSize: '4x2',
      surface: {
        bgType: 'solid',
        bgColor: '#1C1C1E',
        gradientAngle: 135,
        radius: 34,
        padding: 16,
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'qd_label',
          type: 'text',
          name: 'Heading',
          x: 2,
          y: 8,
          w: 60,
          h: 18,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A1A1AA',
          fontFamily: 'dot',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 12,
          align: 'left',
          text: 'DAILY APPS',
        },
        {
          id: 'qd_time',
          type: 'text',
          name: 'Live Time',
          x: 68,
          y: 8,
          w: 30,
          h: 18,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          fontFamily: 'mono',
          fontSize: 12,
          fontWeight: 600,
          align: 'right',
          text: '{time}',
        },
        {
          id: 'qd_1',
          type: 'icon',
          name: 'YouTube',
          x: 2,
          y: 34,
          w: 21,
          h: 56,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: '#D71921',
          icon: 'youtube',
          iconBadge: true,
          radius: 999,
          action: { type: 'browser', url: 'https://youtube.com' },
        },
        {
          id: 'qd_2',
          type: 'icon',
          name: 'Gmail',
          x: 27,
          y: 34,
          w: 21,
          h: 56,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: '#27272A',
          icon: 'gmail',
          iconBadge: true,
          radius: 999,
          action: { type: 'browser', url: 'https://mail.google.com' },
        },
        {
          id: 'qd_3',
          type: 'icon',
          name: 'Maps',
          x: 52,
          y: 34,
          w: 21,
          h: 56,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: '#27272A',
          icon: 'maps',
          iconBadge: true,
          radius: 999,
          action: { type: 'browser', url: 'https://maps.google.com' },
        },
        {
          id: 'qd_4',
          type: 'icon',
          name: 'Chrome',
          x: 77,
          y: 34,
          w: 21,
          h: 56,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: '#27272A',
          icon: 'chrome',
          iconBadge: true,
          radius: 999,
          action: { type: 'browser', url: 'https://google.com' },
        },
      ],
    },
  },
  {
    id: 'tpl-daily-focus',
    name: 'Daily Focus Checklist',
    tagline: 'Check off tasks directly on screen',
    category: 'daily',
    doc: {
      version: 1,
      title: 'Daily Focus',
      category: 'daily',
      defaultSize: '2x2',
      surface: {
        bgType: 'solid',
        bgColor: '#ECECE8',
        gradientAngle: 135,
        radius: 26,
        padding: 16,
        borderColor: 'rgba(20,20,22,0.1)',
        borderWidth: 1,
        shadow: false,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'df_title',
          type: 'text',
          name: 'Heading',
          x: 2,
          y: 2,
          w: 72,
          h: 18,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#141416',
          fontFamily: 'dot',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 8,
          align: 'left',
          text: 'TODAY',
        },
        {
          id: 'df_day',
          type: 'text',
          name: 'Date Tag',
          x: 68,
          y: 4,
          w: 30,
          h: 16,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#D71921',
          fontFamily: 'mono',
          fontSize: 11,
          fontWeight: 600,
          align: 'right',
          text: '{day_short} {day_num}',
        },
        {
          id: 'df_list',
          type: 'checklist',
          name: 'Tasks',
          x: 2,
          y: 24,
          w: 96,
          h: 72,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#141416',
          accentColor: '#D71921',
          fontFamily: 'sans',
          fontSize: 12,
          checklist: [
            { id: 'c1', text: 'Plan top 3 priorities', done: true },
            { id: 'c2', text: 'Deep study session', done: false },
            { id: 'c3', text: 'Send project update', done: false },
            { id: 'c4', text: '20 min walk outside', done: false },
          ],
        },
      ],
    },
  },
  {
    id: 'tpl-countdown',
    name: 'Event Countdown',
    tagline: 'Track days to an exam or trip',
    category: 'daily',
    doc: {
      version: 1,
      title: 'Exam Countdown',
      category: 'daily',
      defaultSize: '2x2',
      surface: {
        bgType: 'gradient',
        bgColor: '#1C1C1E',
        gradientTo: '#0B0B0D',
        gradientAngle: 145,
        radius: 28,
        padding: 16,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'cd_card',
          type: 'countdown',
          name: 'Countdown',
          x: 4,
          y: 10,
          w: 92,
          h: 64,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          accentColor: '#D71921',
          fontFamily: 'dot',
          fontSize: 34,
          align: 'left',
          eventTitle: 'RAS EXAM',
          targetDate: defaultFutureDate(45),
        },
        {
          id: 'cd_bar',
          type: 'shape',
          name: 'Divider',
          x: 4,
          y: 78,
          w: 92,
          h: 2,
          opacity: 0.4,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: 'rgba(255,255,255,0.2)',
          shapeKind: 'line',
        },
        {
          id: 'cd_note',
          type: 'text',
          name: 'Footer Note',
          x: 4,
          y: 84,
          w: 92,
          h: 14,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A1A1AA',
          fontFamily: 'mono',
          fontSize: 10,
          fontWeight: 500,
          align: 'left',
          text: 'STAY CONSISTENT · {date}',
        },
      ],
    },
  },
  {
    id: 'tpl-weather-badge',
    name: 'Weather + Greeting',
    tagline: 'Clean daily overview',
    category: 'weather',
    doc: {
      version: 1,
      title: 'Weather Greeting',
      category: 'weather',
      defaultSize: '4x2',
      surface: {
        bgType: 'gradient',
        bgColor: '#1C2B24',
        gradientTo: '#0F1713',
        gradientAngle: 140,
        radius: 28,
        padding: 18,
        borderColor: 'rgba(165,208,188,0.18)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'wg_greet',
          type: 'text',
          name: 'Greeting',
          x: 2,
          y: 6,
          w: 64,
          h: 20,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A5D0BC',
          fontFamily: 'sans',
          fontSize: 13,
          fontWeight: 600,
          align: 'left',
          text: '{greeting}',
        },
        {
          id: 'wg_temp',
          type: 'text',
          name: 'Temperature',
          x: 2,
          y: 28,
          w: 58,
          h: 46,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          fontFamily: 'dot',
          fontSize: 42,
          fontWeight: 700,
          align: 'left',
          text: '{weather_temp}',
        },
        {
          id: 'wg_city',
          type: 'text',
          name: 'City & Date',
          x: 2,
          y: 78,
          w: 66,
          h: 16,
          opacity: 0.9,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#C7DBD0',
          fontFamily: 'mono',
          fontSize: 11,
          fontWeight: 500,
          align: 'left',
          text: '{weather_city} · {day_short} {day_num}',
        },
        {
          id: 'wg_icon',
          type: 'icon',
          name: 'Weather Badge',
          x: 70,
          y: 22,
          w: 28,
          h: 56,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: 'rgba(165,208,188,0.18)',
          icon: 'compass',
          iconBadge: true,
          radius: 999,
          action: { type: 'refresh-weather' },
        },
      ],
    },
  },
  {
    id: 'tpl-battery-bar',
    name: 'Power & Status',
    tagline: 'Segmented battery + time',
    category: 'trackers',
    doc: {
      version: 1,
      title: 'Device Status',
      category: 'trackers',
      defaultSize: '3x2',
      surface: {
        bgType: 'solid',
        bgColor: '#0B0B0D',
        gradientAngle: 135,
        radius: 26,
        padding: 16,
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [
        {
          id: 'bs_time',
          type: 'text',
          name: 'Time Readout',
          x: 2,
          y: 6,
          w: 60,
          h: 36,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          fontFamily: 'dot',
          fontSize: 32,
          fontWeight: 700,
          align: 'left',
          text: '{time}',
        },
        {
          id: 'bs_date',
          type: 'text',
          name: 'Date',
          x: 62,
          y: 16,
          w: 36,
          h: 20,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#A1A1AA',
          fontFamily: 'mono',
          fontSize: 11,
          fontWeight: 600,
          align: 'right',
          text: '{day_short} · {date}',
        },
        {
          id: 'bs_bat',
          type: 'battery',
          name: 'Battery Meter',
          x: 2,
          y: 52,
          w: 96,
          h: 38,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          accentColor: '#4ADE80',
          trackColor: 'rgba(255,255,255,0.14)',
          fontFamily: 'dot',
          fontSize: 16,
          current: 86,
          target: 100,
          batteryCharging: false,
        },
      ],
    },
  },
  {
    id: 'tpl-blank',
    name: 'Blank Canvas',
    tagline: 'Start fresh with your own layers',
    category: 'custom',
    doc: {
      version: 1,
      title: 'My Widget',
      category: 'custom',
      defaultSize: '4x2',
      surface: {
        bgType: 'solid',
        bgColor: '#1C1C1E',
        gradientAngle: 135,
        radius: 28,
        padding: 16,
        borderColor: 'rgba(255,255,255,0.09)',
        borderWidth: 1,
        shadow: true,
        dotPattern: false,
        backdropBlur: false,
      },
      layers: [],
    },
  },
];

// ---------------------------------------------------------------------------
// Wrap / Convert between MakerDocument and WidgetDesign
// ---------------------------------------------------------------------------

export function wrapMakerDocAsDesign(doc: MakerDocument, existingId?: string): WidgetDesign {
  const safe = sanitizeMakerDoc(doc) ?? MAKER_TEMPLATES[0].doc;
  const kindMap: Record<MakerDocument['category'], WidgetKind> = {
    links: 'actions',
    clocks: 'clock',
    trackers: 'progress',
    weather: 'metric',
    media: 'media',
    daily: 'list',
    custom: 'text',
  };
  const openMode: OpenMode =
    safe.defaultAction?.type === 'browser'
      ? 'browser'
      : safe.defaultAction?.type === 'app'
        ? 'app'
        : 'auto';

  return {
    id: existingId || `maker_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    url: safe.defaultAction?.url ?? '',
    openMode,
    targetPackage: safe.defaultAction?.targetPackage ?? '',
    targetAppName: safe.defaultAction?.targetAppName ?? '',
    targetActivity: safe.defaultAction?.targetActivity ?? '',
    targetShortcutLabel: safe.defaultAction?.targetShortcutLabel ?? '',
    title: safe.title.slice(0, 46),
    subtitle: `${safe.layers.length} layer${safe.layers.length === 1 ? '' : 's'} · Studio widget`,
    buttonLabel: 'Open',
    imageUrl: '',
    backgroundColor: safe.surface.bgColor.startsWith('#') ? safe.surface.bgColor : '#1C1C1E',
    textColor: safe.surface.bgColor.toUpperCase() === '#ECECE8' || safe.surface.bgColor.toUpperCase() === '#F5EFE6' ? '#141416' : '#FFFFFF',
    accentColor: '#D71921',
    colorMode: 'custom',
    cornerStyle: safe.surface.radius >= 32 ? 'rounded' : safe.surface.radius <= 16 ? 'compact' : 'system',
    visualStyle: 'bold',
    layoutMode: 'bento-mosaic',
    surfaceFinish: safe.surface.dotPattern ? 'dot-matrix' : 'obsidian-bold',
    sizePreset: safe.defaultSize,
    kind: kindMap[safe.category] ?? 'text',
    eyebrow: 'Studio',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 100,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'Jaipur',
    lastUpdated: '',
    actions: [],
    blocks: [],
    customProps: [],
    createdByAi: false,
    makerDoc: cloneMakerDoc(safe),
    updatedAt: Date.now(),
  };
}

/**
 * Converts ANY existing WidgetDesign (Nothing OS spec, replica, or starter)
 * into an editable `MakerDocument` so beginners can remix every widget visually.
 */
export function convertDesignToMakerDoc(design: WidgetDesign): MakerDocument {
  if (design.makerDoc) return cloneMakerDoc(design.makerDoc);

  const spec = design.nothingSpec;
  if (spec) {
    const isLight = spec.palette === 'chalk';
    const bg = spec.palette === 'void' ? '#0B0B0D' : isLight ? '#ECECE8' : '#1C1C1E';
    const fg = isLight ? '#141416' : '#FFFFFF';
    const muted = isLight ? '#52525B' : '#A1A1AA';
    const accent = spec.accent || '#D71921';
    const baseSurface: MakerSurface = {
      bgType: 'solid',
      bgColor: bg,
      gradientAngle: 135,
      radius: spec.archetype.endsWith('pill') ? 999 : 28,
      padding: 14,
      borderColor: isLight ? 'rgba(20,20,22,0.1)' : 'rgba(255,255,255,0.09)',
      borderWidth: 1,
      shadow: !isLight,
      dotPattern: spec.palette === 'void',
      backdropBlur: false,
    };

    const action: MakerLayerAction | undefined =
      spec.url || spec.targetPackage
        ? {
            type: spec.openMode === 'browser' ? 'browser' : spec.openMode === 'app' ? 'app' : 'url',
            url: spec.url,
            targetPackage: spec.targetPackage,
            targetAppName: spec.targetAppName,
            targetActivity: spec.targetActivity,
            targetShortcutLabel: spec.targetShortcutLabel,
          }
        : undefined;

    if (spec.archetype === 'clock-card' && spec.clocks && spec.clocks.length > 0) {
      const clocks = spec.clocks.slice(0, 2);
      const layers: MakerLayer[] = clocks.map((c, idx) => ({
        id: `clk_${idx + 1}`,
        type: 'clock',
        name: c.city,
        x: clocks.length === 1 ? 8 : idx === 0 ? 4 : 52,
        y: 16,
        w: clocks.length === 1 ? 84 : 44,
        h: 68,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: fg,
        accentColor: accent,
        clockStyle: 'digital',
        offsetMinutes: c.offsetMinutes,
        cityLabel: c.city.toUpperCase(),
        use24Hour: false,
        fontFamily: 'serif',
        fontSize: 30,
        align: 'center',
      }));
      return { version: 1, title: design.title, category: 'clocks', defaultSize: design.sizePreset, surface: baseSurface, layers };
    }

    if (spec.archetype === 'checklist-card' && spec.checklist) {
      return {
        version: 1,
        title: design.title,
        category: 'daily',
        defaultSize: design.sizePreset,
        surface: baseSurface,
        layers: [
          {
            id: 'chk_title',
            type: 'text',
            name: 'Title',
            x: 2,
            y: 2,
            w: 96,
            h: 18,
            opacity: 1,
            rotation: 0,
            visible: true,
            locked: false,
            color: fg,
            fontFamily: 'dot',
            fontSize: 15,
            fontWeight: 700,
            align: 'left',
            text: spec.label,
          },
          {
            id: 'chk_rows',
            type: 'checklist',
            name: 'Checklist',
            x: 2,
            y: 22,
            w: 96,
            h: 74,
            opacity: 1,
            rotation: 0,
            visible: true,
            locked: false,
            color: fg,
            accentColor: accent,
            fontFamily: 'sans',
            fontSize: 12,
            checklist: spec.checklist.map((r, i) => ({ id: `r_${i}`, text: r.text, done: r.done })),
          },
        ],
      };
    }

    if ((spec.archetype === 'ring-gauge' || spec.archetype === 'dot-counter')) {
      return {
        version: 1,
        title: design.title,
        category: 'trackers',
        defaultSize: design.sizePreset,
        surface: baseSurface,
        layers: [
          {
            id: 'rg_lbl',
            type: 'text',
            name: 'Label',
            x: 4,
            y: 6,
            w: 92,
            h: 18,
            opacity: 1,
            rotation: 0,
            visible: true,
            locked: false,
            color: muted,
            fontFamily: 'dot',
            fontSize: 12,
            fontWeight: 700,
            align: 'center',
            text: spec.label.toUpperCase(),
          },
          {
            id: 'rg_meter',
            type: 'progress',
            name: 'Progress',
            x: 10,
            y: 24,
            w: 80,
            h: 72,
            opacity: 1,
            rotation: 0,
            visible: true,
            locked: false,
            color: accent,
            trackColor: isLight ? 'rgba(20,20,22,0.14)' : 'rgba(255,255,255,0.14)',
            progressKind: spec.archetype === 'dot-counter' ? 'segments' : 'ring',
            current: spec.current ?? 0,
            target: spec.target ?? 10,
            step: spec.step ?? 1,
            unit: spec.unit ?? '',
            strokeWidth: 8,
            showLabel: true,
            showButtons: true,
          },
        ],
      };
    }

    if (spec.archetype === 'combo-bar' && spec.links && spec.links.length > 0) {
      const count = Math.min(6, spec.links.length);
      const gap = 3;
      const slotW = (100 - gap * (count - 1)) / count;
      return {
        version: 1,
        title: design.title,
        category: 'links',
        defaultSize: '4x2',
        surface: baseSurface,
        layers: spec.links.slice(0, count).map((link, idx) => ({
          id: `lnk_${idx + 1}`,
          type: 'icon',
          name: link.label || `Link ${idx + 1}`,
          x: Math.round((idx * (slotW + gap)) * 10) / 10,
          y: 22,
          w: Math.round(slotW * 10) / 10,
          h: 56,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: idx === 0 ? accent : '#27272A',
          icon: link.icon || 'link',
          iconBadge: true,
          radius: 999,
          action: { type: link.openMode === 'browser' ? 'browser' : 'url', url: link.url },
        })),
      };
    }

    // Default conversion for icon-pill, dot-pill, watermark-pill, square-tile, etc.
    return {
      version: 1,
      title: design.title,
      category: 'links',
      defaultSize: design.sizePreset,
      surface: baseSurface,
      defaultAction: action,
      layers: [
        {
          id: 'cv_icon',
          type: 'icon',
          name: 'Icon',
          x: 2,
          y: 12,
          w: 24,
          h: 76,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: '#FFFFFF',
          bgColor: accent,
          icon: spec.icon || 'link',
          iconBadge: true,
          radius: 999,
          action,
        },
        {
          id: 'cv_title',
          type: 'text',
          name: 'Label',
          x: 32,
          y: 20,
          w: 64,
          h: 34,
          opacity: 1,
          rotation: 0,
          visible: true,
          locked: false,
          color: fg,
          fontFamily: 'dot',
          fontSize: 16,
          fontWeight: 700,
          align: 'left',
          text: spec.label,
        },
        {
          id: 'cv_sub',
          type: 'text',
          name: 'Subtitle',
          x: 32,
          y: 56,
          w: 64,
          h: 24,
          opacity: 0.85,
          rotation: 0,
          visible: true,
          locked: false,
          color: muted,
          fontFamily: 'sans',
          fontSize: 11,
          fontWeight: 500,
          align: 'left',
          text: spec.subLabel || spec.dotText || '',
        },
      ],
    };
  }

  // Fallback for generic/replica widgets
  return {
    version: 1,
    title: design.title,
    category: 'custom',
    defaultSize: design.sizePreset,
    surface: {
      bgType: 'solid',
      bgColor: design.backgroundColor || '#1C1C1E',
      gradientAngle: 135,
      radius: 28,
      padding: 16,
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      shadow: true,
      dotPattern: design.surfaceFinish === 'dot-matrix',
      backdropBlur: false,
    },
    defaultAction: design.url ? { type: design.openMode === 'browser' ? 'browser' : 'url', url: design.url } : undefined,
    layers: [
      {
        id: 'fb_title',
        type: 'text',
        name: 'Title',
        x: 4,
        y: 18,
        w: 92,
        h: 34,
        opacity: 1,
        rotation: 0,
        visible: true,
        locked: false,
        color: design.textColor || '#FFFFFF',
        fontFamily: 'dot',
        fontSize: 20,
        fontWeight: 700,
        align: 'left',
        text: design.title,
      },
      {
        id: 'fb_sub',
        type: 'text',
        name: 'Subtitle',
        x: 4,
        y: 56,
        w: 92,
        h: 24,
        opacity: 0.85,
        rotation: 0,
        visible: true,
        locked: false,
        color: '#A1A1AA',
        fontFamily: 'sans',
        fontSize: 12,
        fontWeight: 500,
        align: 'left',
        text: design.subtitle || '{date}',
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Undo / Redo History Stack
// ---------------------------------------------------------------------------

export interface MakerHistoryState {
  past: MakerDocument[];
  present: MakerDocument;
  future: MakerDocument[];
}

export function createMakerHistory(initial: MakerDocument): MakerHistoryState {
  return { past: [], present: cloneMakerDoc(initial), future: [] };
}

export function pushMakerHistory(
  history: MakerHistoryState,
  next: MakerDocument,
  maxDepth = 50
): MakerHistoryState {
  const past = [...history.past, cloneMakerDoc(history.present)].slice(-maxDepth);
  return { past, present: cloneMakerDoc(next), future: [] };
}

export function undoMakerHistory(history: MakerHistoryState): MakerHistoryState {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: cloneMakerDoc(previous),
    future: [cloneMakerDoc(history.present), ...history.future].slice(0, 50),
  };
}

export function redoMakerHistory(history: MakerHistoryState): MakerHistoryState {
  if (history.future.length === 0) return history;
  const next = history.future[0];
  return {
    past: [...history.past, cloneMakerDoc(history.present)].slice(-50),
    present: cloneMakerDoc(next),
    future: history.future.slice(1),
  };
}

// ---------------------------------------------------------------------------
// Gemini Interactions API contract for Ask AI Copilot (`/api/studio-assist`)
// ---------------------------------------------------------------------------

export const STUDIO_ASSIST_SYSTEM_INSTRUCTION = `You are the friendly design assistant inside Widget Studio, an offline-first widget maker (inspired by Nothing OS, Widgetsmith, and KWGT).

Users may be total beginners with zero design or widget knowledge.
You receive:
- The user's question or design request.
- Their current MakerDocument JSON (layers use percentage coordinates x, y, w, h in 0..100).

Always reply with STRICT JSON matching the schema:
- "message": 1-3 friendly, plain-language sentences (no jargon, no code).
- "tips": 0-3 short actionable tips the user can try themselves.
- "shouldUpdate": true if the user asked to build, modify, restyle, add, remove, or improve the widget; false if they only asked a question.
- "docJson": When shouldUpdate is true, a JSON string containing the complete updated MakerDocument (version: 1, title, category, defaultSize, surface, layers). When shouldUpdate is false, "".

Rules for docJson:
- Keep every layer inside x: 0..95, y: 0..95, with x + w <= 100 and y + h <= 100 so nothing clips at any size.
- Use high contrast (white/light text on dark surfaces like #1C1C1E / #0B0B0D; dark #141416 text on light #ECECE8 / #F5EFE6 surfaces).
- Allowed layer types: text, clock, shape, icon, progress, checklist, button, countdown, battery, image.
- Allowed fontFamily: sans, dot, serif, mono.
- Allowed tokens inside text: {time}, {time_12}, {ampm}, {greeting}, {date}, {day}, {day_short}, {month}, {day_num}, {year}, {battery}, {weather_temp}, {weather_city}.
- Never use javascript:, data:, or file: URLs.
- Keep designs crisp, balanced, uncluttered (2-7 layers).`;

export const STUDIO_ASSIST_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    message: { type: 'string' },
    tips: { type: 'array', items: { type: 'string' } },
    shouldUpdate: { type: 'boolean' },
    docJson: { type: 'string' },
  },
  required: ['message', 'tips', 'shouldUpdate', 'docJson'],
};
