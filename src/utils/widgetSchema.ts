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
  sizePreset: WidgetSize;
  kind: WidgetKind;
  eyebrow: string;
  metricValue: string;
  metricLabel: string;
  progressPercent: number;
  items: string[];
  actions: WidgetAction[];
  designNotes?: string;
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
    label: 'Auto choose',
    defaultSize: '4x2',
    samplePrompt: 'A calm morning study card showing 68% exam syllabus complete, next focus: Linear Algebra, tap to open my notes.',
    summary: 'Let Gemini select the best Material 3 layout.',
  },
  {
    id: 'progress',
    label: 'Progress',
    defaultSize: '4x2',
    samplePrompt: 'CSIR-NET study tracker at 68% complete, focus chapter Real Analysis, button "Resume".',
    summary: 'Goal percentage with tonal progress bar.',
  },
  {
    id: 'metric',
    label: 'Metric',
    defaultSize: '2x2',
    samplePrompt: 'Weekly running distance stat: 24.8 km, label "This week", subtitle "4.2 km left to hit your goal".',
    summary: 'One expressive figure with crisp label.',
  },
  {
    id: 'clock',
    label: 'Clock',
    defaultSize: '4x2',
    samplePrompt: 'Minimal Material You digital clock with subtitle "Deep work window" and calm typography.',
    summary: 'Live TextClock synced with device time.',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    defaultSize: '2x2',
    samplePrompt: 'Today agenda widget with: 10:00 Design critique, 14:30 Lab meeting, 18:00 Run by the river.',
    summary: 'Current date plus concise agenda items.',
  },
  {
    id: 'list',
    label: 'List',
    defaultSize: '4x3',
    samplePrompt: 'Compact daily checklist: Review pull requests, Draft release notes, Send invoices, Water plants.',
    summary: 'Up to five scannable items.',
  },
  {
    id: 'actions',
    label: 'Shortcuts',
    defaultSize: '4x2',
    samplePrompt: 'Quick launch bar for my workspace with buttons Docs (https://docs.google.com), Calendar (https://calendar.google.com), and Mail (https://mail.google.com).',
    summary: 'Up to three direct pill shortcuts.',
  },
  {
    id: 'media',
    label: 'Media card',
    defaultSize: '4x2',
    samplePrompt: 'Podcast/album shortcut card for "Glass Horizon" by Coastal Drift, subtitle "Ambient morning playlist", button "Listen".',
    summary: 'Artwork-led shortcut card with rounded crop.',
  },
  {
    id: 'image',
    label: 'Photo card',
    defaultSize: '2x2',
    samplePrompt: 'Quiet photo card titled "Coastline notes" with caption "Morning walk across the dunes".',
    summary: 'Edge-to-edge rounded artwork with scrim.',
  },
  {
    id: 'text',
    label: 'Quick note',
    defaultSize: '2x1',
    samplePrompt: 'Pinned reminder note: "Ship clean small steps every afternoon" with button "Open".',
    summary: 'Focused headline and one clean action.',
  },
];

export const DEFAULT_MEDIA_COVER = '/src/assets/images/media_ambient_cover_1798698781411.jpg';

export const SEED_WIDGETS: WidgetDesign[] = [
  {
    id: 'seed-progress-study',
    url: 'https://developer.android.com/develop/ui/compose/glance',
    title: 'Glance Material 3',
    subtitle: 'Next module: Dynamic Color tokens and TextClock',
    buttonLabel: 'Resume',
    imageUrl: '',
    backgroundColor: '#1E2A25',
    textColor: '#EAF2EE',
    accentColor: '#9ED2B8',
    colorMode: 'dynamic',
    cornerStyle: 'system',
    sizePreset: '4x2',
    kind: 'progress',
    eyebrow: 'Build plan',
    metricValue: '68%',
    metricLabel: '17 of 25 screens migrated',
    progressPercent: 68,
    items: [],
    actions: [],
    designNotes: 'Uses Material 3 primaryContainer track and expressive tabular percentage.',
    updatedAt: 1798690000000,
  },
  {
    id: 'seed-media-coast',
    url: 'https://music.youtube.com',
    title: 'Glass Horizon',
    subtitle: 'Coastal Drift · Morning ambient mix',
    buttonLabel: 'Listen',
    imageUrl: DEFAULT_MEDIA_COVER,
    backgroundColor: '#1B2528',
    textColor: '#EEF3F4',
    accentColor: '#8FBAC4',
    colorMode: 'dynamic',
    cornerStyle: 'system',
    sizePreset: '4x2',
    kind: 'media',
    eyebrow: 'Featured audio',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    items: [],
    actions: [],
    designNotes: 'Artwork uses rounded 16dp center-crop framing paired with concise two-line hierarchy.',
    updatedAt: 1798680000000,
  },
  {
    id: 'seed-metric-run',
    url: 'https://fit.google.com',
    title: 'Weekly distance',
    subtitle: '4.2 km left to reach your target',
    buttonLabel: 'Open log',
    imageUrl: '',
    backgroundColor: '#2B1F1B',
    textColor: '#F5ECE8',
    accentColor: '#E8A58C',
    colorMode: 'ai',
    cornerStyle: 'system',
    sizePreset: '2x2',
    kind: 'metric',
    eyebrow: 'Running',
    metricValue: '24.8 km',
    metricLabel: 'This week',
    progressPercent: 86,
    items: [],
    actions: [],
    designNotes: 'Warm terracotta AI palette tuned for AA contrast with oversized Outfit numerals.',
    updatedAt: 1798670000000,
  },
  {
    id: 'seed-clock-focus',
    url: '',
    title: 'Quiet focus',
    subtitle: 'Local device time · Updates every minute',
    buttonLabel: 'Open studio',
    imageUrl: '',
    backgroundColor: '#181B24',
    textColor: '#E8ECF6',
    accentColor: '#A6B5F2',
    colorMode: 'dynamic',
    cornerStyle: 'system',
    sizePreset: '4x2',
    kind: 'clock',
    eyebrow: 'Now',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    items: [],
    actions: [],
    designNotes: 'Backed by Android TextClock via AndroidRemoteViews so time stays exact.',
    updatedAt: 1798660000000,
  },
];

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
  } = {}
): WidgetDesign {
  const sourceUrl = (options.sourceUrl ?? raw.url ?? '').trim();
  const safeUrl = isSafeWebUrl(sourceUrl) ? sourceUrl : '';
  const allowedUrls = extractAllowedUrls(safeUrl, options.instruction ?? '');

  const requested = options.requestedKind ?? 'auto';
  const rawKind = typeof raw.kind === 'string' ? raw.kind.toLowerCase() : 'text';
  const validRawKind = SUPPORTED_KINDS.includes(rawKind as WidgetKind)
    ? (rawKind as WidgetKind)
    : 'text';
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
    : 'system';

  const backgroundColor = normalizeHex(raw.backgroundColor ?? '#1C221F', '#1C221F');
  const textColor = ensureReadableText(
    backgroundColor,
    normalizeHex(raw.textColor ?? '#E8EDE9', '#E8EDE9'),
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
        .slice(0, 3)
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
    sizePreset,
    kind,
    eyebrow: (raw.eyebrow ?? '').trim().slice(0, 28),
    metricValue: (raw.metricValue ?? '').trim().slice(0, 16),
    metricLabel: (raw.metricLabel ?? '').trim().slice(0, 42),
    progressPercent,
    items,
    actions,
    designNotes: typeof raw.designNotes === 'string' ? raw.designNotes.trim().slice(0, 160) : undefined,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}
