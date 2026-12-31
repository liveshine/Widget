/**
 * Upgraded WidgetDesign schema & template metadata — mirrors the refactored
 * Android Kotlin `WidgetDesign.kt` 1:1 so previews match the APK renderer closely.
 */

import { ensureReadableText, normalizeHex } from './materialTheme';

export type WidgetKind =
  | 'text'
  | 'image'
  | 'metric'
  | 'progress'
  | 'list'
  | 'actions'
  | 'clock'
  | 'calendar'
  | 'media';

export type TemplateHint = 'auto' | WidgetKind;

export type WidgetSize = '2x1' | '2x2' | '4x2' | '4x3';

export type ColorMode = 'dynamic' | 'ai' | 'custom';

export type CornerStyle = 'system' | 'rounded' | 'compact';

export type VisualStyle = 'bento' | 'glass' | 'bold' | 'minimal';

export type LiveSource = 'none' | 'weather' | 'crypto' | 'fx' | 'quote';

export type CustomPropType = 'text' | 'number' | 'toggle' | 'choice' | 'color';

export interface CustomProperty {
  key: string;
  label: string;
  type: CustomPropType;
  value: string;
  options?: string[];
  field?: string;
}

export interface WidgetAction {
  label: string;
  url: string;
}

export interface WidgetDesign {
  id: string;
  url: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  imageUrl: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  colorMode: ColorMode;
  cornerStyle: CornerStyle;
  visualStyle: VisualStyle;
  sizePreset: WidgetSize;
  kind: WidgetKind;
  eyebrow: string;
  metricValue: string;
  metricLabel: string;
  progressPercent: number;
  currentValue: number;
  targetValue: number;
  stepSize: number;
  items: string[];
  checkedItems: boolean[];
  sparkline: number[];
  liveSource: LiveSource;
  liveCity: string;
  lastUpdated: string;
  actions: WidgetAction[];
  customProps?: CustomProperty[];
  designNotes?: string;
  createdByAi?: boolean;
  updatedAt: number;
}

export interface LinkMetadata {
  url: string;
  title: string;
  description: string;
  imageUrl: string;
}

export const SUPPORTED_KINDS: WidgetKind[] = [
  'text',
  'image',
  'metric',
  'progress',
  'list',
  'actions',
  'clock',
  'calendar',
  'media',
];

export const VISUAL_STYLES: { id: VisualStyle; label: string }[] = [
  { id: 'bento', label: 'Bento' },
  { id: 'glass', label: 'Glass' },
  { id: 'bold', label: 'Bold' },
  { id: 'minimal', label: 'Minimal' },
];

export const LIVE_SOURCES: { id: LiveSource; label: string }[] = [
  { id: 'none', label: 'Manual' },
  { id: 'weather', label: 'Weather' },
  { id: 'crypto', label: 'BTC' },
  { id: 'fx', label: 'EUR/USD' },
  { id: 'quote', label: 'Quote' },
];

export interface TemplateMeta {
  id: TemplateHint;
  label: string;
  defaultSize: WidgetSize;
  samplePrompt: string;
  summary: string;
}

export const TEMPLATE_CATALOG: TemplateMeta[] = [
  {
    id: 'auto',
    label: 'Auto',
    defaultSize: '4x2',
    samplePrompt: 'A Bento hydration habit ring widget targeting 8 glasses a day, starting at 5 glasses with +1/−1 step buttons.',
    summary: 'Let Gemini pick the best interactive layout.',
  },
  {
    id: 'progress',
    label: 'Progress',
    defaultSize: '4x2',
    samplePrompt: 'Daily hydration ring tracker: 5 of 8 glasses complete, step size 1, calm Bento emerald styling.',
    summary: 'Circular ring with live − / + tap buttons.',
  },
  {
    id: 'list',
    label: 'Checklist',
    defaultSize: '4x3',
    samplePrompt: 'Interactive daily focus checklist: Review morning plan, Deep work sprint (45m), Walk outside for 20 min, Read 15 pages.',
    summary: 'Tap any row to tick or untick.',
  },
  {
    id: 'metric',
    label: 'Live metric',
    defaultSize: '4x2',
    samplePrompt: 'Live weather Bento glass widget for Tokyo with crisp temperature, sparkline trend, and refresh button.',
    summary: 'Hero stat, sparkline chart, optional live feed.',
  },
  {
    id: 'clock',
    label: 'Clock',
    defaultSize: '4x2',
    samplePrompt: 'Calm Bento digital clock with focus chip "Deep work window" and clean rounded layout.',
    summary: 'Live clock with tonal focus tile.',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    defaultSize: '4x2',
    samplePrompt: 'Today agenda Bento card: 10:00 Design critique, 14:30 Lab meeting, 18:00 Run by the river.',
    summary: 'Accent date block with nested agenda rows.',
  },
  {
    id: 'actions',
    label: 'Shortcuts',
    defaultSize: '4x2',
    samplePrompt: 'Workspace Bento 2x2 shortcut grid: Docs (https://docs.google.com), Calendar (https://calendar.google.com), Mail (https://mail.google.com), Drive (https://drive.google.com).',
    summary: '2x2 Bento quick-launch grid.',
  },
];

export const DEFAULT_MEDIA_COVER = '/src/assets/images/media_ambient_cover_1798698781411.jpg';

export const SEED_WIDGETS: WidgetDesign[] = [
  {
    id: 'sample-habit-water',
    url: '',
    title: 'Daily hydration',
    subtitle: 'Tap + or − right on your home screen',
    buttonLabel: 'Add',
    imageUrl: '',
    backgroundColor: '#142621',
    textColor: '#EAF6F1',
    accentColor: '#7AD9B3',
    colorMode: 'dynamic',
    cornerStyle: 'rounded',
    visualStyle: 'bento',
    sizePreset: '4x2',
    kind: 'progress',
    eyebrow: 'Habit ring',
    metricValue: '5/8',
    metricLabel: '5 of 8 glasses',
    progressPercent: 63,
    currentValue: 5,
    targetValue: 8,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'London',
    lastUpdated: '',
    actions: [],
    designNotes: 'Interactive ring widget: tap − and + directly from the home screen.',
    updatedAt: 1798710000000,
  },
  {
    id: 'sample-checklist-today',
    url: '',
    title: "Today's focus",
    subtitle: 'Tap any row to check it off',
    buttonLabel: 'Done',
    imageUrl: '',
    backgroundColor: '#18202B',
    textColor: '#EEF3FA',
    accentColor: '#8FB8FF',
    colorMode: 'custom',
    cornerStyle: 'rounded',
    visualStyle: 'bento',
    sizePreset: '4x3',
    kind: 'list',
    eyebrow: 'Checklist',
    metricValue: '',
    metricLabel: '1 of 4 done',
    progressPercent: 25,
    currentValue: 1,
    targetValue: 4,
    stepSize: 1,
    items: [
      'Review morning plan',
      'Deep work sprint (45m)',
      'Walk outside for 20 min',
      'Read 15 pages',
    ],
    checkedItems: [true, false, false, false],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'London',
    lastUpdated: '',
    actions: [],
    designNotes: 'Live interactive checklist — tap any task row to tick or untick.',
    updatedAt: 1798700000000,
  },
  {
    id: 'sample-live-weather',
    url: 'https://open-meteo.com',
    title: 'London',
    subtitle: 'Tap Refresh for live Open-Meteo data',
    buttonLabel: 'Refresh',
    imageUrl: '',
    backgroundColor: '#1F2633',
    textColor: '#EDF2FA',
    accentColor: '#92C5FD',
    colorMode: 'custom',
    cornerStyle: 'rounded',
    visualStyle: 'glass',
    sizePreset: '4x2',
    kind: 'metric',
    eyebrow: 'Live weather',
    metricValue: '18°C',
    metricLabel: 'London · Open-Meteo',
    progressPercent: 60,
    currentValue: 18,
    targetValue: 30,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [14, 15, 16, 18, 19, 17, 15],
    liveSource: 'weather',
    liveCity: 'London',
    lastUpdated: 'Tap refresh',
    actions: [],
    designNotes: 'Switch city or feed (Weather, BTC, EUR/USD, Quote) in Customize.',
    updatedAt: 1798690000000,
  },
  {
    id: 'sample-actions-hub',
    url: 'https://docs.google.com',
    title: 'Workspace hub',
    subtitle: 'Your everyday shortcuts in one Bento grid',
    buttonLabel: 'Open',
    imageUrl: '',
    backgroundColor: '#2A1E1B',
    textColor: '#FBF0EC',
    accentColor: '#F4AC8D',
    colorMode: 'custom',
    cornerStyle: 'rounded',
    visualStyle: 'bold',
    sizePreset: '4x2',
    kind: 'actions',
    eyebrow: 'Shortcuts',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 100,
    stepSize: 10,
    items: [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'London',
    lastUpdated: '',
    actions: [
      { label: 'Docs', url: 'https://docs.google.com' },
      { label: 'Calendar', url: 'https://calendar.google.com' },
      { label: 'Mail', url: 'https://mail.google.com' },
      { label: 'Drive', url: 'https://drive.google.com' },
    ],
    designNotes: '2x2 Bento shortcut grid with high-contrast bold styling.',
    updatedAt: 1798680000000,
  },
];

export function normalizedChecked(design: Pick<WidgetDesign, 'items' | 'checkedItems'>): boolean[] {
  const checked = Array.isArray(design.checkedItems) ? design.checkedItems : [];
  return design.items.map((_, idx) => Boolean(checked[idx]));
}

export function completedCount(design: Pick<WidgetDesign, 'items' | 'checkedItems'>): number {
  return normalizedChecked(design).filter(Boolean).length;
}

export function toggleChecklistItem(design: WidgetDesign, index: number): WidgetDesign {
  if (index < 0 || index >= design.items.length) return design;
  const next = normalizedChecked(design);
  next[index] = !next[index];
  const done = next.filter(Boolean).length;
  const total = design.items.length;
  return {
    ...design,
    checkedItems: next,
    progressPercent: total > 0 ? Math.round((done * 100) / total) : 0,
    metricLabel: `${done} of ${total} done`,
    updatedAt: Date.now(),
  };
}

export function adjustProgress(design: WidgetDesign, direction: number): WidgetDesign {
  const safeTarget = Math.max(1, Math.round(design.targetValue || 100));
  const safeStep = Math.max(1, Math.round(design.stepSize || (safeTarget <= 20 ? 1 : 10)));
  const baseCurrent =
    safeTarget >= 1 && safeTarget <= 999 && typeof design.currentValue === 'number' && design.currentValue >= 0
      ? Math.round(design.currentValue)
      : Math.round(((design.progressPercent || 0) / 100) * safeTarget);
  const nextCurrent = Math.max(0, Math.min(safeTarget, baseCurrent + direction * safeStep));
  const nextPct = Math.max(0, Math.min(100, Math.round((nextCurrent * 100) / safeTarget)));

  let updatedLabel: string;
  if (safeTarget !== 100) {
    const rawLast = (design.metricLabel || '').trim().split(/\s+/).pop() || '';
    const unit = /^[A-Za-z]+$/.test(rawLast) ? rawLast : 'done';
    updatedLabel = `${nextCurrent} of ${safeTarget} ${unit}`;
  } else {
    updatedLabel = `${nextPct}% complete`;
  }

  return {
    ...design,
    currentValue: nextCurrent,
    targetValue: safeTarget,
    stepSize: safeStep,
    progressPercent: nextPct,
    metricValue: safeTarget !== 100 ? `${nextCurrent}/${safeTarget}` : `${nextPct}%`,
    metricLabel: updatedLabel,
    updatedAt: Date.now(),
  };
}

const VALID_PROP_TYPES = new Set<CustomPropType>(['text', 'number', 'toggle', 'choice', 'color']);
const VALID_VISUAL_STYLES = new Set<VisualStyle>(['bento', 'glass', 'bold', 'minimal']);
const VALID_CORNER_STYLES = new Set<CornerStyle>(['system', 'rounded', 'compact']);
const VALID_SIZES = new Set<WidgetSize>(['2x1', '2x2', '4x2', '4x3']);

export function sanitizeCustomProps(raw: unknown): CustomProperty[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CustomProperty[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const rawKey = typeof obj.key === 'string' ? obj.key.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
    const key = rawKey.slice(0, 32);
    const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 32) : '';
    if (!key || !label || seen.has(key)) continue;
    const rawType = typeof obj.type === 'string' ? obj.type.toLowerCase() : 'text';
    const type: CustomPropType = VALID_PROP_TYPES.has(rawType as CustomPropType)
      ? (rawType as CustomPropType)
      : 'text';
    let options: string[] | undefined;
    if (type === 'choice' && Array.isArray(obj.options)) {
      const cleaned = obj.options
        .map((o) => (typeof o === 'string' ? o.trim().slice(0, 24) : ''))
        .filter(Boolean)
        .slice(0, 6);
      if (cleaned.length >= 2) options = cleaned;
    }
    let value =
      typeof obj.value === 'string'
        ? obj.value.trim().slice(0, 96)
        : typeof obj.value === 'number' || typeof obj.value === 'boolean'
          ? String(obj.value)
          : '';
    if (type === 'toggle') {
      value = value.toLowerCase() === 'false' || value === '0' ? 'false' : 'true';
    } else if (type === 'color') {
      value = normalizeHex(value, '#A5D0BC');
    } else if (type === 'choice' && options && !options.includes(value)) {
      value = options[0];
    }
    const field = typeof obj.field === 'string' ? obj.field.trim().slice(0, 28) : '';
    seen.add(key);
    out.push({
      key,
      label,
      type,
      value,
      ...(options ? { options } : {}),
      ...(field ? { field } : {}),
    });
    if (out.length >= 10) break;
  }
  return out;
}

export function effectiveCustomProps(design: WidgetDesign): CustomProperty[] {
  const existing = sanitizeCustomProps(design.customProps);
  if (existing.length > 0) return existing;

  const base: CustomProperty[] = [
    { key: 'showEyebrow', label: 'Show eyebrow', type: 'toggle', value: 'true', field: 'showEyebrow' },
    { key: 'showSubtitle', label: 'Show subtitle', type: 'toggle', value: 'true', field: 'showSubtitle' },
    {
      key: 'density',
      label: 'Spacing',
      type: 'choice',
      value: 'cozy',
      options: ['cozy', 'compact'],
      field: 'density',
    },
    { key: 'accentColor', label: 'Accent color', type: 'color', value: design.accentColor, field: 'accentColor' },
  ];

  if (design.kind === 'progress') {
    base.push(
      { key: 'targetValue', label: 'Daily goal', type: 'number', value: String(design.targetValue || 8), field: 'targetValue' },
      { key: 'stepSize', label: '+/− step', type: 'number', value: String(design.stepSize || 1), field: 'stepSize' }
    );
  } else if (design.kind === 'metric') {
    if (design.liveSource === 'weather') {
      base.push({ key: 'liveCity', label: 'City', type: 'text', value: design.liveCity || 'London', field: 'liveCity' });
    } else {
      base.push(
        { key: 'metricValue', label: 'Main value', type: 'text', value: design.metricValue || '', field: 'metricValue' },
        { key: 'metricLabel', label: 'Unit label', type: 'text', value: design.metricLabel || '', field: 'metricLabel' }
      );
    }
  } else if (design.kind === 'actions') {
    base.push({ key: 'buttonLabel', label: 'Default button', type: 'text', value: design.buttonLabel || 'Open', field: 'buttonLabel' });
  }
  return base;
}

export function getCustomPropValue(design: WidgetDesign, key: string, fallback = ''): string {
  const found = (design.customProps ?? []).find((p) => p.key === key || p.field === key);
  return found ? found.value : fallback;
}

export function getCustomPropBool(design: WidgetDesign, key: string, fallback = true): boolean {
  const raw = getCustomPropValue(design, key, '');
  if (!raw) return fallback;
  return raw.toLowerCase() !== 'false' && raw !== '0';
}

export function applyCustomProperty(
  design: WidgetDesign,
  key: string,
  rawValue: string
): WidgetDesign {
  const props = effectiveCustomProps(design).map((p) => ({ ...p }));
  const target = props.find((p) => p.key === key);
  if (!target) return design;

  let nextVal = rawValue;
  if (target.type === 'toggle') {
    nextVal = rawValue.toLowerCase() === 'false' || rawValue === '0' ? 'false' : 'true';
  } else if (target.type === 'color') {
    nextVal = normalizeHex(rawValue, target.value || design.accentColor);
  } else if (target.type === 'text') {
    nextVal = rawValue.slice(0, 96);
  }
  target.value = nextVal;

  const patch: Partial<WidgetDesign> = {
    customProps: props,
    updatedAt: Date.now(),
  };

  const binding = (target.field || target.key).trim();
  switch (binding) {
    case 'title':
      patch.title = nextVal.slice(0, 46) || design.title;
      break;
    case 'subtitle':
      patch.subtitle = nextVal.slice(0, 96);
      break;
    case 'eyebrow':
      patch.eyebrow = nextVal.slice(0, 28);
      break;
    case 'buttonLabel':
      patch.buttonLabel = nextVal.slice(0, 18) || 'Open';
      break;
    case 'metricValue':
      patch.metricValue = nextVal.slice(0, 16);
      break;
    case 'metricLabel':
      patch.metricLabel = nextVal.slice(0, 42);
      break;
    case 'liveCity':
      patch.liveCity = nextVal.slice(0, 48) || 'London';
      break;
    case 'backgroundColor':
      patch.colorMode = 'custom';
      patch.backgroundColor = normalizeHex(nextVal, design.backgroundColor);
      break;
    case 'textColor':
      patch.colorMode = 'custom';
      patch.textColor = normalizeHex(nextVal, design.textColor);
      break;
    case 'accentColor':
      patch.colorMode = 'custom';
      patch.accentColor = normalizeHex(nextVal, design.accentColor);
      break;
    case 'visualStyle': {
      const lowered = nextVal.toLowerCase() as VisualStyle;
      if (VALID_VISUAL_STYLES.has(lowered)) patch.visualStyle = lowered;
      break;
    }
    case 'cornerStyle': {
      const lowered = nextVal.toLowerCase() as CornerStyle;
      if (VALID_CORNER_STYLES.has(lowered)) patch.cornerStyle = lowered;
      break;
    }
    case 'sizePreset': {
      const lowered = nextVal.toLowerCase() as WidgetSize;
      if (VALID_SIZES.has(lowered)) patch.sizePreset = lowered;
      break;
    }
    case 'targetValue': {
      const num = Math.max(1, Math.min(100000, Math.round(Number(nextVal) || 1)));
      const cur = Math.min(design.currentValue || 0, num);
      patch.targetValue = num;
      patch.currentValue = cur;
      patch.progressPercent = Math.round((cur * 100) / num);
      patch.metricValue = num !== 100 ? `${cur}/${num}` : `${patch.progressPercent}%`;
      target.value = String(num);
      break;
    }
    case 'currentValue': {
      const safeTarget = Math.max(1, design.targetValue || 100);
      const cur = Math.max(0, Math.min(safeTarget, Math.round(Number(nextVal) || 0)));
      patch.currentValue = cur;
      patch.progressPercent = Math.round((cur * 100) / safeTarget);
      patch.metricValue = safeTarget !== 100 ? `${cur}/${safeTarget}` : `${patch.progressPercent}%`;
      target.value = String(cur);
      break;
    }
    case 'stepSize': {
      const step = Math.max(1, Math.min(1000, Math.round(Number(nextVal) || 1)));
      patch.stepSize = step;
      target.value = String(step);
      break;
    }
    default:
      break;
  }

  return { ...design, ...patch };
}

export function isSafeWebUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function extractAllowedUrls(sourceUrl: string, instruction: string): Set<string> {
  const allowed = new Set<string>();
  if (isSafeWebUrl(sourceUrl)) allowed.add(sourceUrl.trim());
  const matches = instruction.match(/https?:\/\/[^\s<>"')]+/gi) ?? [];
  for (const m of matches) {
    const cleaned = m.replace(/[.,;)\]]+$/, '');
    if (isSafeWebUrl(cleaned)) allowed.add(cleaned);
  }
  return allowed;
}

export function sanitizeWidgetDesign(
  raw: Partial<WidgetDesign>,
  options: {
    sourceUrl?: string;
    instruction?: string;
    fallbackImageUrl?: string;
    requestedKind?: TemplateHint;
    sizePreset?: WidgetSize;
    colorMode?: ColorMode;
    id?: string;
    createdByAi?: boolean;
  } = {}
): WidgetDesign {
  const sourceUrl = (options.sourceUrl ?? raw.url ?? '').trim();
  const safeUrl = isSafeWebUrl(sourceUrl) ? sourceUrl : '';
  const allowedUrls = extractAllowedUrls(safeUrl, options.instruction ?? '');

  const requested = options.requestedKind ?? 'auto';
  const rawKind = typeof raw.kind === 'string' ? raw.kind.toLowerCase() : 'progress';
  const validRawKind = SUPPORTED_KINDS.includes(rawKind as WidgetKind)
    ? (rawKind as WidgetKind)
    : 'progress';
  const kind: WidgetKind = requested === 'auto' ? validRawKind : requested;

  const sizePreset: WidgetSize =
    options.sizePreset ??
    (['2x1', '2x2', '4x2', '4x3'].includes(raw.sizePreset ?? '')
      ? (raw.sizePreset as WidgetSize)
      : '4x2');

  const colorMode: ColorMode =
    options.colorMode ??
    (['dynamic', 'ai', 'custom'].includes(raw.colorMode ?? '')
      ? (raw.colorMode as ColorMode)
      : 'dynamic');

  const cornerStyle: CornerStyle = ['system', 'rounded', 'compact'].includes(raw.cornerStyle ?? '')
    ? (raw.cornerStyle as CornerStyle)
    : 'rounded';

  const visualStyle: VisualStyle = ['bento', 'glass', 'bold', 'minimal'].includes(raw.visualStyle ?? '')
    ? (raw.visualStyle as VisualStyle)
    : 'bento';

  const liveSource: LiveSource = ['none', 'weather', 'crypto', 'fx', 'quote'].includes(raw.liveSource ?? '')
    ? (raw.liveSource as LiveSource)
    : 'none';

  const backgroundColor = normalizeHex(raw.backgroundColor ?? '#1C2521', '#1C2521');
  const textColor = ensureReadableText(
    backgroundColor,
    normalizeHex(raw.textColor ?? '#EAF2EE', '#EAF2EE'),
    4.5
  );
  const accentColor = ensureReadableText(
    backgroundColor,
    normalizeHex(raw.accentColor ?? '#A5D0BC', '#A5D0BC'),
    3.0
  );

  const items = Array.isArray(raw.items)
    ? raw.items
        .map((it) => (typeof it === 'string' ? it.trim().slice(0, 70) : ''))
        .filter(Boolean)
        .slice(0, 5)
    : [];

  const checkedItems = items.map((_, idx) =>
    Array.isArray(raw.checkedItems) ? Boolean(raw.checkedItems[idx]) : false
  );

  const sparkline = Array.isArray(raw.sparkline)
    ? raw.sparkline
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n))
        .map((n) => Math.round(n))
        .slice(0, 12)
    : [];

  const actions = Array.isArray(raw.actions)
    ? raw.actions
        .map((a) => {
          if (!a || typeof a !== 'object') return null;
          const label = typeof a.label === 'string' ? a.label.trim().slice(0, 22) : '';
          const url = typeof a.url === 'string' ? a.url.trim() : '';
          if (!label || !isSafeWebUrl(url)) return null;
          if (allowedUrls.size > 0 && !allowedUrls.has(url)) return null;
          return { label, url };
        })
        .filter((x): x is WidgetAction => x !== null)
        .slice(0, 4)
    : [];

  const rawImage = typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : '';
  const safeImage =
    rawImage.startsWith('/src/assets/') || isSafeWebUrl(rawImage)
      ? rawImage
      : options.fallbackImageUrl ?? '';

  const progressRaw = Number(raw.progressPercent ?? 0);
  const progressPercent = Number.isFinite(progressRaw)
    ? Math.max(0, Math.min(100, Math.round(progressRaw)))
    : 0;

  const targetRaw = Number(raw.targetValue ?? 100);
  const targetValue = Number.isFinite(targetRaw)
    ? Math.max(1, Math.min(100000, Math.round(targetRaw)))
    : 100;

  const currentRaw =
    raw.currentValue !== undefined ? Number(raw.currentValue) : (progressPercent / 100) * targetValue;
  const currentValue = Number.isFinite(currentRaw)
    ? Math.max(0, Math.min(100000, Math.round(currentRaw)))
    : 0;

  const stepRaw = Number(raw.stepSize ?? (targetValue <= 20 ? 1 : 10));
  const stepSize = Number.isFinite(stepRaw)
    ? Math.max(1, Math.min(1000, Math.round(stepRaw)))
    : 10;

  return {
    id: options.id ?? raw.id ?? `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url: safeUrl,
    title: (raw.title ?? 'Your widget').trim().slice(0, 46) || 'Your widget',
    subtitle: (raw.subtitle ?? '').trim().slice(0, 96),
    buttonLabel: (raw.buttonLabel ?? 'Open').trim().slice(0, 18) || 'Open',
    imageUrl: safeImage,
    backgroundColor,
    textColor,
    accentColor,
    colorMode,
    cornerStyle,
    visualStyle,
    sizePreset,
    kind,
    eyebrow: (raw.eyebrow ?? '').trim().slice(0, 28),
    metricValue: (raw.metricValue ?? '').trim().slice(0, 16),
    metricLabel: (raw.metricLabel ?? '').trim().slice(0, 42),
    progressPercent,
    currentValue,
    targetValue,
    stepSize,
    items,
    checkedItems,
    sparkline,
    liveSource,
    liveCity: (raw.liveCity ?? 'London').trim().slice(0, 48) || 'London',
    lastUpdated: (raw.lastUpdated ?? '').trim().slice(0, 24),
    actions,
    customProps: sanitizeCustomProps(raw.customProps),
    designNotes: typeof raw.designNotes === 'string' ? raw.designNotes.trim().slice(0, 160) : undefined,
    createdByAi: options.createdByAi ?? Boolean(raw.createdByAi),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}
