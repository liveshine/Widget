/**
 * Composable Blueprint Widget Schema — mirrors Android Kotlin `WidgetDesign.kt` 1:1.
 * Every widget is composed from 1–4 bespoke interactive `WidgetBlock`s arranged in a
 * distinct `layoutMode` and rendered with a distinct `surfaceFinish`.
 * Every widget exposes strictly widget-specific `customProps` tied to its own blocks.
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

export type WidgetSize = '1x1' | '2x1' | '2x2' | '3x2' | '4x2' | '4x3';

export type ColorMode = 'dynamic' | 'ai' | 'custom';

export type CornerStyle = 'system' | 'rounded' | 'compact';

export type VisualStyle = 'bento' | 'glass' | 'bold' | 'minimal';

export type LayoutMode =
  | 'editorial-stack'
  | 'split-hero'
  | 'bento-mosaic'
  | 'poster-card'
  | 'compact-bar';

export type SurfaceFinish =
  | 'layered-bento'
  | 'frosted-glass'
  | 'obsidian-bold'
  | 'dot-matrix'
  | 'editorial-paper'
  | 'matte-tonal';

export type LiveSource = 'none' | 'weather' | 'crypto' | 'fx' | 'quote';

export type OpenMode = 'auto' | 'browser' | 'app';

export type CustomPropType =
  | 'text'
  | 'multiline'
  | 'date'
  | 'number'
  | 'toggle'
  | 'choice'
  | 'color';

export interface CustomProperty {
  key: string;
  label: string;
  type: CustomPropType;
  value: string;
  options?: string[];
  field?: string;
  blockId?: string;
  propKey?: string;
}

export interface WidgetAction {
  label: string;
  url: string;
  targetPackage?: string;
  targetActivity?: string;
}

export interface ChecklistRow {
  text: string;
  done: boolean;
}

export interface StreakDay {
  label: string;
  done: boolean;
}

export type WidgetBlockType =
  | 'hero_stat'
  | 'countdown'
  | 'ring_gauge'
  | 'bar_meter'
  | 'streak_dots'
  | 'checklist'
  | 'sparkline'
  | 'live_clock'
  | 'flashcard'
  | 'action_tiles'
  | 'media_card'
  | 'quote_note';

export interface WidgetBlock {
  id: string;
  type: WidgetBlockType;
  label?: string;
  value?: string;
  caption?: string;
  trend?: 'up' | 'down' | 'flat';
  eventTitle?: string;
  targetDate?: string; // YYYY-MM-DD
  note?: string;
  current?: number;
  target?: number;
  step?: number;
  unit?: string;
  segments?: number;
  days?: StreakDay[];
  items?: ChecklistRow[];
  points?: number[];
  cityLabel?: string;
  offsetMinutes?: number;
  badgeText?: string;
  entries?: string[];
  activeIndex?: number;
  ctaLabel?: string;
  tiles?: WidgetAction[];
  subtitle?: string;
  badge?: string;
  text?: string;
  author?: string;
}

export interface WidgetDesign {
  id: string;
  url: string;
  openMode?: OpenMode;
  targetPackage?: string;
  targetAppName?: string;
  targetActivity?: string;
  targetShortcutLabel?: string;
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
  layoutMode: LayoutMode;
  surfaceFinish: SurfaceFinish;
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
  blocks: WidgetBlock[];
  customProps?: CustomProperty[];
  designNotes?: string;
  createdByAi?: boolean;
  replicaId?: string;
  replicaCategory?: string;
  replicaShape?: 'responsive' | 'square';
  replicaState?: Record<string, string | number | boolean>;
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

export const LAYOUT_MODES: { id: LayoutMode; label: string }[] = [
  { id: 'bento-mosaic', label: 'Bento mosaic' },
  { id: 'split-hero', label: 'Split hero' },
  { id: 'editorial-stack', label: 'Editorial' },
  { id: 'poster-card', label: 'Poster' },
  { id: 'compact-bar', label: 'Compact bar' },
];

export const SURFACE_FINISHES: { id: SurfaceFinish; label: string; visualStyle: VisualStyle }[] = [
  { id: 'layered-bento', label: 'Layered', visualStyle: 'bento' },
  { id: 'frosted-glass', label: 'Frosted', visualStyle: 'glass' },
  { id: 'obsidian-bold', label: 'Obsidian', visualStyle: 'bold' },
  { id: 'dot-matrix', label: 'Dot matrix', visualStyle: 'bold' },
  { id: 'editorial-paper', label: 'Paper', visualStyle: 'minimal' },
  { id: 'matte-tonal', label: 'Matte', visualStyle: 'minimal' },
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

export const OPEN_MODES: { id: OpenMode; label: string; hint: string }[] = [
  { id: 'auto', label: 'Auto', hint: 'Android decides based on the link' },
  { id: 'browser', label: 'Default browser', hint: 'Forces web links to open in your browser' },
  { id: 'app', label: 'Installed app', hint: 'Opens in a specific installed phone app' },
];

export interface CreativeSpark {
  id: string;
  label: string;
  prompt: string;
  layoutHint?: LayoutMode | 'auto';
  finishHint?: SurfaceFinish | 'auto';
  url?: string;
  openMode?: OpenMode;
  targetPackage?: string;
  targetAppName?: string;
  targetActivity?: string;
  targetShortcutLabel?: string;
}

export const CREATIVE_SPARKS: CreativeSpark[] = [
  {
    id: 'countdown-trip',
    label: 'Trip countdown',
    layoutHint: 'editorial-stack',
    finishHint: 'editorial-paper',
    prompt: 'Kyoto Flight countdown to a target date paired with a 4-item carry-on packing checklist on warm editorial paper.',
  },
  {
    id: 'streak-hydration',
    label: 'Streak + ring',
    layoutHint: 'bento-mosaic',
    finishHint: 'layered-bento',
    prompt: 'Bento mosaic widget pairing an interactive 8-glass hydration ring counter with a tappable 7-day habit streak tracker.',
  },
  {
    id: 'flashcard-vocab',
    label: 'Flashcard deck',
    layoutHint: 'poster-card',
    finishHint: 'obsidian-bold',
    prompt: 'Flippable Japanese travel phrase flashcard deck with 4 useful phrases and a daily study tip note in bold contrast.',
  },
  {
    id: 'world-clock',
    label: 'Dual timezone',
    layoutHint: 'bento-mosaic',
    finishHint: 'dot-matrix',
    prompt: 'Dual live world clock showing New Delhi (IST) and London (GMT) side-by-side.',
  },
  {
    id: 'pomodoro-bar',
    label: 'Reading meter',
    layoutHint: 'split-hero',
    finishHint: 'layered-bento',
    prompt: 'Segmented book reading meter tracking 0 of 300 pages in 20-page steps alongside a concise reading quote.',
  },
  {
    id: 'browser-playlist',
    label: 'Nothing playlist',
    layoutHint: 'split-hero',
    finishHint: 'dot-matrix',
    url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
    openMode: 'browser',
    prompt: 'Nothing Widgets dot-matrix playlist launcher card using the fetched video thumbnail, playlist title, channel author, and a direct Open Playlist button that launches in default browser (no invented progress counts).',
  },
  {
    id: 'in-app-shortcut',
    label: 'In-app screen',
    layoutHint: 'compact-bar',
    finishHint: 'obsidian-bold',
    url: '',
    openMode: 'app',
    targetPackage: 'com.android.settings',
    targetAppName: 'Settings',
    targetActivity: 'com.android.settings.Settings$WifiSettingsActivity',
    targetShortcutLabel: 'Wi-Fi & Internet',
    prompt: 'Quick Settings launcher with action tiles for Wi-Fi, Bluetooth, Battery, and Display (no invented status text).',
  },
  {
    id: 'live-weather',
    label: 'Live weather',
    layoutHint: 'split-hero',
    finishHint: 'frosted-glass',
    prompt: 'Frosted glass live weather dashboard for Jaipur with current temperature hero stat and hourly sparkline.',
  },
];

export interface InAppScreenPreset {
  label: string;
  activityName: string;
  kind?: 'screen' | 'shortcut';
  shortcutUri?: string;
}

export interface InstalledAppPreset {
  packageName: string;
  appName: string;
  category: string;
  exampleDeepLink: string;
  deepLinkHint: string;
  inAppScreens: InAppScreenPreset[];
}

export const SIMULATED_INSTALLED_APPS: InstalledAppPreset[] = [
  {
    packageName: 'com.android.settings',
    appName: 'Settings',
    category: 'System',
    exampleDeepLink: '',
    deepLinkHint: 'Jump straight to any Settings page without a link',
    inAppScreens: [
      { label: 'Wi-Fi & Internet', activityName: 'com.android.settings.Settings$WifiSettingsActivity', kind: 'screen' },
      { label: 'Bluetooth & Devices', activityName: 'com.android.settings.Settings$ConnectedDeviceDashboardActivity', kind: 'screen' },
      { label: 'Battery Usage', activityName: 'com.android.settings.Settings$PowerUsageSummaryActivity', kind: 'screen' },
      { label: 'Display & Brightness', activityName: 'com.android.settings.Settings$DisplaySettingsActivity', kind: 'screen' },
      { label: 'Apps & Notifications', activityName: 'com.android.settings.Settings$ManageApplicationsActivity', kind: 'screen' },
    ],
  },
  {
    packageName: 'com.google.android.youtube',
    appName: 'YouTube',
    category: 'Media',
    exampleDeepLink: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
    deepLinkHint: 'Paste playlist link or open an in-app screen directly',
    inAppScreens: [
      { label: 'Subscriptions Feed', activityName: 'com.google.android.apps.youtube.app.watchwhile.WatchWhileActivity', kind: 'shortcut', shortcutUri: 'vnd.youtube://www.youtube.com/feed/subscriptions' },
      { label: 'YouTube Search', activityName: 'com.google.android.apps.youtube.app.search.SearchActivity', kind: 'screen' },
      { label: 'Shorts Camera', activityName: 'com.google.android.libraries.youtube.edit.gallery.GalleryActivity', kind: 'screen' },
    ],
  },
  {
    packageName: 'com.spotify.music',
    appName: 'Spotify',
    category: 'Music',
    exampleDeepLink: 'spotify:collection:tracks',
    deepLinkHint: 'e.g. spotify:playlist:ID or open a screen directly',
    inAppScreens: [
      { label: 'Liked Songs (Shortcut)', activityName: 'com.spotify.music.MainActivity', kind: 'shortcut', shortcutUri: 'spotify:collection:tracks' },
      { label: 'Search Music', activityName: 'com.spotify.music.MainActivity', kind: 'shortcut', shortcutUri: 'spotify:search' },
      { label: 'Podcasts & Shows', activityName: 'com.spotify.music.MainActivity', kind: 'shortcut', shortcutUri: 'spotify:collection:podcasts' },
    ],
  },
  {
    packageName: 'com.whatsapp',
    appName: 'WhatsApp',
    category: 'Messaging',
    exampleDeepLink: 'https://wa.me/15551234567',
    deepLinkHint: 'Supports Android Direct Chat shortcut picker',
    inAppScreens: [
      { label: 'Pick a Direct Chat (Shortcut)', activityName: 'com.whatsapp.ShortcutCreateActivity', kind: 'shortcut', shortcutUri: 'intent:#Intent;package=com.whatsapp;action=android.intent.action.MAIN;end' },
      { label: 'New Camera / Status', activityName: 'com.whatsapp.camera.CameraActivity', kind: 'screen' },
      { label: 'WhatsApp Settings', activityName: 'com.whatsapp.settings.Settings', kind: 'screen' },
    ],
  },
  {
    packageName: 'org.telegram.messenger',
    appName: 'Telegram',
    category: 'Messaging',
    exampleDeepLink: 'tg://resolve?domain=telegram',
    deepLinkHint: 'Open Saved Messages, contacts, or channel shortcuts',
    inAppScreens: [
      { label: 'Saved Messages', activityName: 'org.telegram.ui.LaunchActivity', kind: 'shortcut', shortcutUri: 'tg://resolve?domain=me' },
      { label: 'Launch Screen', activityName: 'org.telegram.ui.LaunchActivity', kind: 'screen' },
    ],
  },
  {
    packageName: 'com.google.android.apps.maps',
    appName: 'Google Maps',
    category: 'Navigation',
    exampleDeepLink: 'geo:0,0?q=Coffee+near+me',
    deepLinkHint: 'Navigate or launch Driving / Directions screen',
    inAppScreens: [
      { label: 'Navigate Home', activityName: 'com.google.android.maps.MapsActivity', kind: 'shortcut', shortcutUri: 'google.navigation:q=Home' },
      { label: 'Offline Maps', activityName: 'com.google.android.maps.OfflineMapsActivity', kind: 'screen' },
    ],
  },
  {
    packageName: 'md.obsidian',
    appName: 'Obsidian',
    category: 'Notes',
    exampleDeepLink: 'obsidian://open?vault=Notes',
    deepLinkHint: 'Open Daily Note or Vault screen directly',
    inAppScreens: [
      { label: 'Today Daily Note', activityName: 'md.obsidian.MainActivity', kind: 'shortcut', shortcutUri: 'obsidian://daily' },
      { label: 'Vault Switcher', activityName: 'md.obsidian.MainActivity', kind: 'screen' },
    ],
  },
  {
    packageName: 'com.google.android.apps.docs',
    appName: 'Google Drive',
    category: 'Files',
    exampleDeepLink: '',
    deepLinkHint: 'Pick a Drive Folder shortcut or Scan document screen',
    inAppScreens: [
      { label: 'Scan Document', activityName: 'com.google.android.apps.docs.app.DocumentScannerActivity', kind: 'screen' },
      { label: 'Pick Drive Folder (Shortcut)', activityName: 'com.google.android.apps.docs.app.CreateShortcutActivity', kind: 'shortcut', shortcutUri: 'intent:#Intent;package=com.google.android.apps.docs;action=android.intent.action.MAIN;end' },
    ],
  },
  {
    packageName: 'com.android.chrome',
    appName: 'Chrome',
    category: 'Browser',
    exampleDeepLink: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
    deepLinkHint: 'Opens URLs directly in Chrome or Incognito tab',
    inAppScreens: [
      { label: 'New Incognito Tab', activityName: 'org.chromium.chrome.browser.incognito.IncognitoTabLauncher', kind: 'screen' },
      { label: 'Downloads', activityName: 'org.chromium.chrome.browser.download.DownloadActivity', kind: 'screen' },
      { label: 'Bookmarks', activityName: 'org.chromium.chrome.browser.app.bookmarks.BookmarkActivity', kind: 'screen' },
    ],
  },
  {
    packageName: 'com.instagram.android',
    appName: 'Instagram',
    category: 'Social',
    exampleDeepLink: 'instagram://direct-inbox',
    deepLinkHint: 'Jump straight to Direct Messages or Story Camera',
    inAppScreens: [
      { label: 'Direct Messages', activityName: 'com.instagram.mainactivity.InstagramMainActivity', kind: 'shortcut', shortcutUri: 'instagram://direct-inbox' },
      { label: 'Story Camera', activityName: 'com.instagram.mainactivity.InstagramMainActivity', kind: 'shortcut', shortcutUri: 'instagram://story-camera' },
    ],
  },
  {
    packageName: 'com.discord',
    appName: 'Discord',
    category: 'Community',
    exampleDeepLink: 'https://discord.com/channels/@me',
    deepLinkHint: 'Launch directly into DMs or app screen',
    inAppScreens: [
      { label: 'Direct Messages', activityName: 'com.discord.main.MainActivity', kind: 'shortcut', shortcutUri: 'discord://discord.com/channels/@me' },
      { label: 'Main Screen', activityName: 'com.discord.main.MainActivity', kind: 'screen' },
    ],
  },
];

export const DEFAULT_MEDIA_COVER = '/src/assets/images/media_ambient_cover_1798698781411.jpg';

function futureIsoDate(daysAhead: number): string {
  const dt = new Date(Date.now() + daysAhead * 86_400_000);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const SEED_WIDGETS: WidgetDesign[] = [
  {
    id: 'ai-rajasthan-playlist',
    url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
    openMode: 'browser',
    targetPackage: '',
    targetAppName: '',
    targetActivity: '',
    targetShortcutLabel: '',
    title: 'राजस्थान का इतिहास , कुलदीप सर',
    subtitle: 'By IAS Gaurav Budania',
    buttonLabel: 'Open',
    imageUrl: 'https://i.ytimg.com/vi/QdbgkCltQ4I/hqdefault.jpg',
    backgroundColor: '#111113',
    textColor: '#F5F5F4',
    accentColor: '#D71921',
    colorMode: 'ai',
    cornerStyle: 'rounded',
    visualStyle: 'bold',
    layoutMode: 'split-hero',
    surfaceFinish: 'dot-matrix',
    sizePreset: '4x2',
    kind: 'media',
    eyebrow: 'PLAYLIST',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 1,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'London',
    lastUpdated: '',
    actions: [
      {
        label: 'Open Playlist',
        url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
      },
    ],
    blocks: [
      {
        id: 'playlist_media',
        type: 'media_card',
        label: 'राजस्थान का इतिहास , कुलदीप सर',
        subtitle: 'By IAS Gaurav Budania',
        badge: 'PLAYLIST',
      },
      {
        id: 'playlist_action',
        type: 'action_tiles',
        label: 'Quick Launch',
        tiles: [
          {
            label: 'Open Playlist',
            url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
          },
        ],
      },
    ],
    customProps: [
      {
        key: 'mediaLabel',
        label: 'Playlist Title',
        type: 'text',
        value: 'राजस्थान का इतिहास , कुलदीप सर',
        blockId: 'playlist_media',
        propKey: 'label',
      },
      {
        key: 'mediaSubtitle',
        label: 'Channel Author',
        type: 'text',
        value: 'By IAS Gaurav Budania',
        blockId: 'playlist_media',
        propKey: 'subtitle',
      },
      {
        key: 'playlistUrl',
        label: 'Playlist URL',
        type: 'text',
        value: 'Open Playlist | https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
        blockId: 'playlist_action',
        propKey: 'tilesText',
      },
    ],
    designNotes:
      'A split-hero dot-matrix widget pairing real YouTube playlist artwork with a direct browser launcher.',
    createdByAi: true,
    updatedAt: 1798781828908,
  },
  {
    id: 'ai-nothing-clocks',
    url: '',
    openMode: 'auto',
    targetPackage: '',
    targetAppName: '',
    targetActivity: '',
    targetShortcutLabel: '',
    title: 'Dual Timezones',
    subtitle: 'New Delhi and London synchronized local time',
    buttonLabel: 'Details',
    imageUrl: '',
    backgroundColor: '#111113',
    textColor: '#F5F5F4',
    accentColor: '#D71921',
    colorMode: 'ai',
    cornerStyle: 'rounded',
    visualStyle: 'bold',
    layoutMode: 'bento-mosaic',
    surfaceFinish: 'dot-matrix',
    sizePreset: '4x2',
    kind: 'clock',
    eyebrow: 'WORLD TIME',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 1,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'New Delhi',
    lastUpdated: '',
    actions: [],
    blocks: [
      {
        id: 'delhi_clock',
        type: 'live_clock',
        label: 'New Delhi',
        cityLabel: 'New Delhi',
        offsetMinutes: 330,
        badgeText: 'IST',
      },
      {
        id: 'london_clock',
        type: 'live_clock',
        label: 'London',
        cityLabel: 'London',
        offsetMinutes: 0,
        badgeText: 'GMT',
      },
    ],
    customProps: [
      {
        key: 'delhiCity',
        label: 'Delhi City Label',
        type: 'text',
        value: 'New Delhi',
        blockId: 'delhi_clock',
        propKey: 'cityLabel',
      },
      {
        key: 'delhiOffset',
        label: 'Delhi Offset (mins)',
        type: 'number',
        value: '330',
        blockId: 'delhi_clock',
        propKey: 'offsetMinutes',
      },
      {
        key: 'londonCity',
        label: 'London City Label',
        type: 'text',
        value: 'London',
        blockId: 'london_clock',
        propKey: 'cityLabel',
      },
      {
        key: 'londonOffset',
        label: 'London Offset (mins)',
        type: 'number',
        value: '0',
        blockId: 'london_clock',
        propKey: 'offsetMinutes',
      },
    ],
    designNotes:
      'Clean dot-matrix dual timezone world clock widget featuring strictly two side-by-side live_clock blocks.',
    createdByAi: true,
    updatedAt: 1798781830942,
  },
  {
    id: 'ai-quick-settings',
    url: '',
    openMode: 'app',
    targetPackage: 'com.android.settings',
    targetAppName: 'Settings',
    targetActivity: 'com.android.settings.Settings$WifiSettingsActivity',
    targetShortcutLabel: 'Quick Settings',
    title: 'Quick Settings',
    subtitle: 'Direct shortcuts to core system preferences',
    buttonLabel: 'Open',
    imageUrl: '',
    backgroundColor: '#111216',
    textColor: '#F3F4F6',
    accentColor: '#60A5FA',
    colorMode: 'ai',
    cornerStyle: 'rounded',
    visualStyle: 'bold',
    layoutMode: 'compact-bar',
    surfaceFinish: 'obsidian-bold',
    sizePreset: '4x2',
    kind: 'actions',
    eyebrow: 'CONTROLS',
    metricValue: '',
    metricLabel: '',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 1,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'London',
    lastUpdated: '',
    actions: [],
    blocks: [
      {
        id: 'settings_tiles',
        type: 'action_tiles',
        label: 'System Toggles',
        tiles: [
          {
            label: 'Wi-Fi',
            url: '',
            targetPackage: 'com.android.settings',
            targetActivity: 'com.android.settings.Settings$WifiSettingsActivity',
          },
          {
            label: 'Bluetooth',
            url: '',
            targetPackage: 'com.android.settings',
            targetActivity: 'com.android.settings.Settings$ConnectedDeviceDashboardActivity',
          },
          {
            label: 'Battery',
            url: '',
            targetPackage: 'com.android.settings',
            targetActivity: 'com.android.settings.Settings$PowerUsageSummaryActivity',
          },
          {
            label: 'Display',
            url: '',
            targetPackage: 'com.android.settings',
            targetActivity: 'com.android.settings.Settings$DisplaySettingsActivity',
          },
        ],
      },
    ],
    customProps: [
      {
        key: 'widgetTitle',
        label: 'Widget Title',
        type: 'text',
        value: 'Quick Settings',
        field: 'title',
      },
      {
        key: 'tilesConfiguration',
        label: 'Shortcut Tiles',
        type: 'multiline',
        value: 'Wi-Fi\nBluetooth\nBattery\nDisplay',
        blockId: 'settings_tiles',
        propKey: 'tilesText',
      },
    ],
    designNotes:
      'Clean obsidian-bold compact bar providing direct access to core system settings via action tiles.',
    createdByAi: true,
    updatedAt: 1798781814669,
  },
  {
    id: 'ai-jaipur-weather',
    url: 'https://open-meteo.com/',
    openMode: 'auto',
    targetPackage: '',
    targetAppName: '',
    targetActivity: '',
    targetShortcutLabel: '',
    title: 'Jaipur Weather',
    subtitle: 'Current atmospheric conditions and 24-hour temperature trend',
    buttonLabel: 'Refresh',
    imageUrl: '',
    backgroundColor: '#13231F',
    textColor: '#E6F4EA',
    accentColor: '#66BB6A',
    colorMode: 'ai',
    cornerStyle: 'rounded',
    visualStyle: 'glass',
    layoutMode: 'split-hero',
    surfaceFinish: 'frosted-glass',
    sizePreset: '4x2',
    kind: 'metric',
    eyebrow: 'Live Forecast',
    metricValue: '28°C',
    metricLabel: 'Jaipur',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 1,
    stepSize: 1,
    items: [],
    checkedItems: [],
    sparkline: [22, 24, 27, 29, 28, 26, 24],
    liveSource: 'weather',
    liveCity: 'Jaipur',
    lastUpdated: 'Tap refresh',
    actions: [{ label: 'Open-Meteo', url: 'https://open-meteo.com/' }],
    blocks: [
      {
        id: 'jaipur_stat',
        type: 'hero_stat',
        label: 'Temperature',
        value: '28°C',
        caption: 'Jaipur, Rajasthan',
        trend: 'up',
      },
      {
        id: 'jaipur_trend',
        type: 'sparkline',
        label: '24h Trend',
        points: [22, 24, 27, 29, 28, 26, 24],
      },
    ],
    customProps: [
      {
        key: 'cityName',
        label: 'City Name',
        type: 'text',
        value: 'Jaipur',
        field: 'liveCity',
      },
      {
        key: 'statLabel',
        label: 'Stat Label',
        type: 'text',
        value: 'Temperature',
        blockId: 'jaipur_stat',
        propKey: 'label',
      },
      {
        key: 'statCaption',
        label: 'Weather Caption',
        type: 'text',
        value: 'Jaipur, Rajasthan',
        blockId: 'jaipur_stat',
        propKey: 'caption',
      },
    ],
    designNotes:
      'A split-hero frosted glass weather widget pairing a live hero stat and a 24-hour temperature sparkline for Jaipur.',
    createdByAi: true,
    updatedAt: 1798781816498,
  },
  {
    id: 'ai-daily-priorities',
    url: '',
    openMode: 'auto',
    targetPackage: '',
    targetAppName: '',
    targetActivity: '',
    targetShortcutLabel: '',
    title: 'Daily Priorities',
    subtitle: 'Quiet focus for the hours ahead',
    buttonLabel: 'Reset',
    imageUrl: '',
    backgroundColor: '#F5EFE6',
    textColor: '#1E1B16',
    accentColor: '#4A7C64',
    colorMode: 'ai',
    cornerStyle: 'rounded',
    visualStyle: 'minimal',
    layoutMode: 'editorial-stack',
    surfaceFinish: 'editorial-paper',
    sizePreset: '4x2',
    kind: 'list',
    eyebrow: 'Today',
    metricValue: '0/4',
    metricLabel: 'Completed',
    progressPercent: 0,
    currentValue: 0,
    targetValue: 4,
    stepSize: 1,
    items: [
      'Review morning correspondence',
      'Deep work session (90m)',
      'Afternoon walk outside',
      'Read chapter 3 of book',
    ],
    checkedItems: [false, false, false, false],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'London',
    lastUpdated: '',
    actions: [],
    blocks: [
      {
        id: 'priorities_checklist',
        type: 'checklist',
        label: "Today's Focus",
        items: [
          { text: 'Review morning correspondence', done: false },
          { text: 'Deep work session (90m)', done: false },
          { text: 'Afternoon walk outside', done: false },
          { text: 'Read chapter 3 of book', done: false },
        ],
      },
    ],
    customProps: [
      {
        key: 'checklistTitle',
        label: 'List Heading',
        type: 'text',
        value: "Today's Focus",
        blockId: 'priorities_checklist',
        propKey: 'label',
      },
      {
        key: 'taskItems',
        label: 'Task Items',
        type: 'multiline',
        value:
          'Review morning correspondence\nDeep work session (90m)\nAfternoon walk outside\nRead chapter 3 of book',
        blockId: 'priorities_checklist',
        propKey: 'itemsText',
      },
    ],
    designNotes:
      'Clean editorial paper layout featuring a single interactive checklist block for managing daily priorities with calm contrast.',
    createdByAi: true,
    updatedAt: 1798781845580,
  },
];

export function computeDaysUntil(targetDateStr: string | undefined): { days: number; badge: string } | null {
  if (!targetDateStr) return null;
  const match = targetDateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const target = new Date(y, m, d);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (diffDays === 0) return { days: 0, badge: 'Today' };
  if (diffDays === 1) return { days: 1, badge: 'Tomorrow' };
  if (diffDays > 1) return { days: diffDays, badge: `${diffDays}d left` };
  return { days: diffDays, badge: `${Math.abs(diffDays)}d ago` };
}

export function effectiveBlocks(design: WidgetDesign): WidgetBlock[] {
  if (Array.isArray(design.blocks) && design.blocks.length > 0) {
    return design.blocks;
  }
  switch (design.kind) {
    case 'progress':
      return [
        {
          id: 'main_ring',
          type: 'ring_gauge',
          label: design.title,
          current: design.currentValue,
          target: Math.max(1, design.targetValue || 100),
          step: Math.max(1, design.stepSize || 1),
          unit: design.metricLabel.split(' ').pop() || '',
        },
      ];
    case 'list':
      return [
        {
          id: 'main_list',
          type: 'checklist',
          label: design.title,
          items: design.items.map((text, idx) => ({
            text,
            done: Boolean(design.checkedItems?.[idx]),
          })),
        },
      ];
    case 'metric': {
      const blocks: WidgetBlock[] = [
        {
          id: 'main_stat',
          type: 'hero_stat',
          label: design.title,
          value: design.metricValue || '—',
          caption: design.metricLabel || design.subtitle,
          trend: 'flat',
        },
      ];
      if (design.sparkline.length >= 2) {
        blocks.push({
          id: 'main_spark',
          type: 'sparkline',
          label: 'Trend',
          points: design.sparkline,
        });
      }
      return blocks;
    }
    case 'clock':
      return [
        {
          id: 'main_clock',
          type: 'live_clock',
          cityLabel: design.liveCity || 'Local time',
          offsetMinutes: 0,
          badgeText: design.subtitle || 'Focus',
        },
      ];
    case 'calendar':
      return [
        {
          id: 'main_agenda',
          type: 'checklist',
          label: design.title,
          items: (design.items.length > 0 ? design.items : [design.subtitle || design.title]).map((text, idx) => ({
            text,
            done: Boolean(design.checkedItems?.[idx]),
          })),
        },
      ];
    case 'actions':
      return [
        {
          id: 'main_tiles',
          type: 'action_tiles',
          label: design.title,
          tiles:
            design.actions.length > 0
              ? design.actions
              : [{ label: design.buttonLabel || 'Open', url: design.url }],
        },
      ];
    case 'media':
    case 'image':
      return [
        {
          id: 'main_media',
          type: 'media_card',
          label: design.title,
          subtitle: design.subtitle,
          badge: design.eyebrow || design.buttonLabel,
        },
      ];
    default:
      return [
        {
          id: 'main_quote',
          type: 'quote_note',
          text: design.subtitle || design.title,
          author: design.subtitle ? design.title : '',
        },
      ];
  }
}

export function normalizedChecked(design: Pick<WidgetDesign, 'items' | 'checkedItems'>): boolean[] {
  const checked = Array.isArray(design.checkedItems) ? design.checkedItems : [];
  return design.items.map((_, idx) => Boolean(checked[idx]));
}

export function completedCount(design: Pick<WidgetDesign, 'items' | 'checkedItems'>): number {
  return normalizedChecked(design).filter(Boolean).length;
}

export function toggleBlockChecklistItem(design: WidgetDesign, blockId: string, index: number): WidgetDesign {
  const blocks = effectiveBlocks(design).map((b) => ({ ...b }));
  const bIdx = blocks.findIndex((b) => b.id === blockId && b.type === 'checklist');
  if (bIdx < 0) return toggleChecklistItem(design, index);
  const block = blocks[bIdx];
  const rows = (block.items ?? []).map((r) => ({ ...r }));
  if (index < 0 || index >= rows.length) return design;
  rows[index].done = !rows[index].done;
  blocks[bIdx] = { ...block, items: rows };
  const done = rows.filter((r) => r.done).length;
  const total = rows.length;
  return {
    ...design,
    blocks,
    items: rows.map((r) => r.text),
    checkedItems: rows.map((r) => r.done),
    progressPercent: total > 0 ? Math.round((done * 100) / total) : 0,
    metricLabel: `${done} of ${total} done`,
    updatedAt: Date.now(),
  };
}

export function toggleChecklistItem(design: WidgetDesign, index: number): WidgetDesign {
  const blocks = effectiveBlocks(design);
  const firstList = blocks.find((b) => b.type === 'checklist');
  if (firstList && (firstList.items?.length ?? 0) > index && design.blocks.length > 0) {
    return toggleBlockChecklistItem(design, firstList.id, index);
  }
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

export function adjustBlockProgress(design: WidgetDesign, blockId: string, direction: number): WidgetDesign {
  const blocks = effectiveBlocks(design).map((b) => ({ ...b }));
  const bIdx = blocks.findIndex(
    (b) => b.id === blockId && (b.type === 'ring_gauge' || b.type === 'bar_meter')
  );
  if (bIdx < 0) return adjustProgress(design, direction);
  const block = blocks[bIdx];
  const safeTarget = Math.max(1, Math.round(block.target || design.targetValue || 100));
  const safeStep = Math.max(1, Math.round(block.step || design.stepSize || (safeTarget <= 20 ? 1 : 10)));
  const cur = Math.max(0, Math.min(safeTarget, Math.round(block.current ?? design.currentValue ?? 0)));
  const nextCurrent = Math.max(0, Math.min(safeTarget, cur + direction * safeStep));
  const nextPct = Math.max(0, Math.min(100, Math.round((nextCurrent * 100) / safeTarget)));
  blocks[bIdx] = { ...block, current: nextCurrent, target: safeTarget, step: safeStep };

  const unit = (block.unit || '').trim();
  const metricLabel = unit
    ? `${nextCurrent} of ${safeTarget} ${unit}`
    : `${nextCurrent}/${safeTarget}`;

  return {
    ...design,
    blocks,
    currentValue: nextCurrent,
    targetValue: safeTarget,
    stepSize: safeStep,
    progressPercent: nextPct,
    metricValue: safeTarget !== 100 ? `${nextCurrent}/${safeTarget}` : `${nextPct}%`,
    metricLabel,
    updatedAt: Date.now(),
  };
}

export function adjustProgress(design: WidgetDesign, direction: number): WidgetDesign {
  const blocks = effectiveBlocks(design);
  const firstGauge = blocks.find((b) => b.type === 'ring_gauge' || b.type === 'bar_meter');
  if (firstGauge && design.blocks.length > 0) {
    return adjustBlockProgress(design, firstGauge.id, direction);
  }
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

export function toggleStreakDot(design: WidgetDesign, blockId: string, dayIndex: number): WidgetDesign {
  const blocks = effectiveBlocks(design).map((b) => ({ ...b }));
  const bIdx = blocks.findIndex((b) => b.id === blockId && b.type === 'streak_dots');
  if (bIdx < 0) return design;
  const block = blocks[bIdx];
  const days = (block.days ?? []).map((d) => ({ ...d }));
  if (dayIndex < 0 || dayIndex >= days.length) return design;
  days[dayIndex].done = !days[dayIndex].done;
  blocks[bIdx] = { ...block, days };
  return {
    ...design,
    blocks,
    updatedAt: Date.now(),
  };
}

export function cycleFlashcard(design: WidgetDesign, blockId: string, direction = 1): WidgetDesign {
  const blocks = effectiveBlocks(design).map((b) => ({ ...b }));
  const bIdx = blocks.findIndex((b) => b.id === blockId && b.type === 'flashcard');
  if (bIdx < 0) return design;
  const block = blocks[bIdx];
  const entries = block.entries ?? [];
  if (entries.length <= 1) return design;
  const cur = block.activeIndex ?? 0;
  const nextIdx = (cur + direction + entries.length) % entries.length;
  blocks[bIdx] = { ...block, activeIndex: nextIdx };
  return {
    ...design,
    blocks,
    metricValue: `${nextIdx + 1}/${entries.length}`,
    updatedAt: Date.now(),
  };
}

const VALID_PROP_TYPES = new Set<CustomPropType>([
  'text',
  'multiline',
  'date',
  'number',
  'toggle',
  'choice',
  'color',
]);
const VALID_VISUAL_STYLES = new Set<VisualStyle>(['bento', 'glass', 'bold', 'minimal']);
const VALID_LAYOUT_MODES = new Set<LayoutMode>([
  'editorial-stack',
  'split-hero',
  'bento-mosaic',
  'poster-card',
  'compact-bar',
]);
const VALID_SURFACE_FINISHES = new Set<SurfaceFinish>([
  'layered-bento',
  'frosted-glass',
  'obsidian-bold',
  'dot-matrix',
  'editorial-paper',
  'matte-tonal',
]);
const VALID_CORNER_STYLES = new Set<CornerStyle>(['system', 'rounded', 'compact']);
const VALID_SIZES = new Set<WidgetSize>(['2x1', '2x2', '4x2', '4x3']);
const VALID_OPEN_MODES = new Set<OpenMode>(['auto', 'browser', 'app']);
const VALID_BLOCK_TYPES = new Set<WidgetBlockType>([
  'hero_stat',
  'countdown',
  'ring_gauge',
  'bar_meter',
  'streak_dots',
  'checklist',
  'sparkline',
  'live_clock',
  'flashcard',
  'action_tiles',
  'media_card',
  'quote_note',
]);
const BLOCKED_URI_SCHEMES = new Set([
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

export function visualStyleForFinish(finish: SurfaceFinish): VisualStyle {
  switch (finish) {
    case 'frosted-glass':
      return 'glass';
    case 'obsidian-bold':
    case 'dot-matrix':
      return 'bold';
    case 'editorial-paper':
    case 'matte-tonal':
      return 'minimal';
    default:
      return 'bento';
  }
}

export function finishForVisualStyle(style: VisualStyle): SurfaceFinish {
  switch (style) {
    case 'glass':
      return 'frosted-glass';
    case 'bold':
      return 'obsidian-bold';
    case 'minimal':
      return 'matte-tonal';
    default:
      return 'layered-bento';
  }
}

export function sanitizeTargetPackage(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim().slice(0, 120);
  if (!clean) return '';
  return /^[a-zA-Z0-9._]{2,120}$/.test(clean) && clean.includes('.') ? clean : '';
}

export function sanitizeTargetActivity(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim().slice(0, 180);
  if (!clean) return '';
  return /^[a-zA-Z][a-zA-Z0-9_$]*(\.[a-zA-Z0-9_$]+)+$/.test(clean) ? clean : '';
}

export function sanitizeOpenMode(raw: unknown): OpenMode {
  if (typeof raw !== 'string') return 'auto';
  const lower = raw.trim().toLowerCase() as OpenMode;
  return VALID_OPEN_MODES.has(lower) ? lower : 'auto';
}

export function describeLinkTarget(
  design: Pick<
    WidgetDesign,
    'url' | 'openMode' | 'targetPackage' | 'targetAppName' | 'targetActivity' | 'targetShortcutLabel'
  >
): string {
  const mode = sanitizeOpenMode(design.openMode);
  const pkg = sanitizeTargetPackage(design.targetPackage);
  const act = sanitizeTargetActivity(design.targetActivity);
  const appLabel = (design.targetAppName || '').trim() || pkg;
  const screenLabel =
    (design.targetShortcutLabel || '').trim() ||
    (act ? act.split('.').pop()?.split('$').pop() || '' : '');
  if (mode === 'browser' && (!design.url || isSafeWebUrl(design.url))) {
    return 'Default browser';
  }
  if ((mode === 'app' || pkg) && screenLabel) {
    return appLabel ? `${appLabel} · ${screenLabel}` : screenLabel;
  }
  if (mode === 'app' || pkg) {
    return appLabel ? `App: ${appLabel}` : 'Installed app';
  }
  if (screenLabel) {
    return screenLabel;
  }
  if (design.url) {
    if (isSafeWebUrl(design.url)) {
      try {
        return new URL(design.url).hostname.replace(/^www\./, '');
      } catch {
        return design.url;
      }
    }
    const colon = design.url.indexOf(':');
    return colon > 0 ? `${design.url.slice(0, colon)} app` : design.url;
  }
  return '';
}

export function sanitizeBlocks(raw: unknown, allowedUrls?: Set<string>): WidgetBlock[] {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set<string>();
  const out: WidgetBlock[] = [];

  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const rawType = typeof obj.type === 'string' ? obj.type.trim().toLowerCase() : '';
    if (!VALID_BLOCK_TYPES.has(rawType as WidgetBlockType)) continue;
    const type = rawType as WidgetBlockType;

    const rawId =
      typeof obj.id === 'string' ? obj.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
    let id = rawId.slice(0, 32) || `blk_${i + 1}`;
    while (seenIds.has(id)) id = `${id}_${i}`;
    seenIds.add(id);

    const str = (key: string, max = 96) =>
      typeof obj[key] === 'string' ? (obj[key] as string).trim().slice(0, max) : '';

    const block: WidgetBlock = { id, type };
    if (str('label', 48)) block.label = str('label', 48);

    switch (type) {
      case 'hero_stat': {
        block.value = str('value', 20) || '—';
        if (str('caption', 64)) block.caption = str('caption', 64);
        const tr = str('trend', 8).toLowerCase();
        if (tr === 'up' || tr === 'down' || tr === 'flat') block.trend = tr;
        break;
      }
      case 'countdown': {
        block.eventTitle = str('eventTitle', 56) || block.label || 'Upcoming milestone';
        const dt = str('targetDate', 16);
        block.targetDate = /^\d{4}-\d{2}-\d{2}$/.test(dt) ? dt : futureIsoDate(14);
        if (str('note', 64)) block.note = str('note', 64);
        break;
      }
      case 'ring_gauge':
      case 'bar_meter': {
        const target = Math.max(1, Math.min(100000, Math.round(Number(obj.target ?? 100) || 100)));
        const current = Math.max(0, Math.min(target, Math.round(Number(obj.current ?? 0) || 0)));
        const step = Math.max(1, Math.min(1000, Math.round(Number(obj.step ?? (target <= 20 ? 1 : 10)) || 1)));
        block.target = target;
        block.current = current;
        block.step = step;
        if (str('unit', 20)) block.unit = str('unit', 20);
        if (type === 'bar_meter') {
          const seg = Math.round(Number(obj.segments ?? 0) || 0);
          if (seg >= 2 && seg <= 12) block.segments = seg;
        }
        break;
      }
      case 'streak_dots': {
        const rawDays = Array.isArray(obj.days) ? obj.days : [];
        const parsedDays: StreakDay[] = rawDays
          .slice(0, 7)
          .map((d, dIdx) => {
            if (typeof d === 'string') return { label: d.trim().slice(0, 4) || String(dIdx + 1), done: false };
            if (!d || typeof d !== 'object') return null;
            const dObj = d as Record<string, unknown>;
            const lbl = typeof dObj.label === 'string' ? dObj.label.trim().slice(0, 4) : '';
            if (!lbl) return null;
            return { label: lbl, done: Boolean(dObj.done) };
          })
          .filter((x): x is StreakDay => x !== null);
        block.days =
          parsedDays.length > 0
            ? parsedDays
            : ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, idx) => ({ label: l, done: idx < 3 }));
        break;
      }
      case 'checklist': {
        const rawItems = Array.isArray(obj.items) ? obj.items : [];
        const parsedItems: ChecklistRow[] = rawItems
          .slice(0, 6)
          .map((it) => {
            if (typeof it === 'string') {
              const t = it.trim().slice(0, 70);
              return t ? { text: t, done: false } : null;
            }
            if (!it || typeof it !== 'object') return null;
            const itObj = it as Record<string, unknown>;
            const t = typeof itObj.text === 'string' ? itObj.text.trim().slice(0, 70) : '';
            return t ? { text: t, done: Boolean(itObj.done) } : null;
          })
          .filter((x): x is ChecklistRow => x !== null);
        if (parsedItems.length === 0) continue;
        block.items = parsedItems;
        break;
      }
      case 'sparkline': {
        const pts = Array.isArray(obj.points)
          ? obj.points.map((n) => Number(n)).filter((n) => Number.isFinite(n)).map((n) => Math.round(n)).slice(0, 12)
          : [];
        if (pts.length < 2) continue;
        block.points = pts;
        if (str('caption', 48)) block.caption = str('caption', 48);
        break;
      }
      case 'live_clock': {
        block.cityLabel = str('cityLabel', 32) || block.label || 'Local';
        const off = Number(obj.offsetMinutes ?? 0);
        block.offsetMinutes = Number.isFinite(off)
          ? Math.max(-720, Math.min(840, Math.round(off)))
          : 0;
        if (str('badgeText', 32)) block.badgeText = str('badgeText', 32);
        break;
      }
      case 'flashcard': {
        const entries = Array.isArray(obj.entries)
          ? obj.entries
              .map((e) => (typeof e === 'string' ? e.trim().slice(0, 140) : ''))
              .filter(Boolean)
              .slice(0, 12)
          : [];
        if (entries.length === 0) continue;
        block.entries = entries;
        const activeRaw = Math.round(Number(obj.activeIndex ?? 0) || 0);
        block.activeIndex = Math.max(0, Math.min(entries.length - 1, activeRaw));
        block.ctaLabel = str('ctaLabel', 20) || 'Next';
        break;
      }
      case 'action_tiles': {
        const rawTiles = Array.isArray(obj.tiles) ? obj.tiles : [];
        const parsedTiles: WidgetAction[] = rawTiles
          .slice(0, 4)
          .map((t) => {
            if (!t || typeof t !== 'object') return null;
            const tObj = t as Record<string, unknown>;
            const lbl = typeof tObj.label === 'string' ? tObj.label.trim().slice(0, 22) : '';
            const rawTileUrl = typeof tObj.url === 'string' ? normalizeTargetUri(tObj.url) : '';
            const pkg = sanitizeTargetPackage(tObj.targetPackage);
            const act = sanitizeTargetActivity(tObj.targetActivity);
            if (!lbl) return null;
            if (rawTileUrl && !isSafeTargetUri(rawTileUrl)) return null;
            if (rawTileUrl && allowedUrls && allowedUrls.size > 0 && !allowedUrls.has(rawTileUrl)) {
              return { label: lbl, url: '', ...(pkg ? { targetPackage: pkg } : {}), ...(act ? { targetActivity: act } : {}) };
            }
            return {
              label: lbl,
              url: rawTileUrl,
              ...(pkg ? { targetPackage: pkg } : {}),
              ...(act ? { targetActivity: act } : {}),
            };
          })
          .filter((x): x is WidgetAction => x !== null);
        if (parsedTiles.length === 0) continue;
        block.tiles = parsedTiles;
        break;
      }
      case 'media_card': {
        block.label = str('label', 56) || 'Media';
        block.subtitle = str('subtitle', 96);
        if (str('badge', 24)) block.badge = str('badge', 24);
        break;
      }
      case 'quote_note': {
        const body = str('text', 180) || str('subtitle', 180) || str('label', 180);
        if (!body) continue;
        block.text = body;
        if (str('author', 48)) block.author = str('author', 48);
        break;
      }
    }

    out.push(block);
    if (out.length >= 4) break;
  }
  return out;
}

const GENERIC_BOILERPLATE_KEYS = new Set(['showeyebrow', 'showsubtitle', 'density']);

export function sanitizeCustomProps(raw: unknown): CustomProperty[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CustomProperty[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const rawKey = typeof obj.key === 'string' ? obj.key.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
    const key = rawKey.slice(0, 32);
    const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 36) : '';
    if (!key || !label || seen.has(key)) continue;
    const field = typeof obj.field === 'string' ? obj.field.trim().slice(0, 28) : '';
    if (GENERIC_BOILERPLATE_KEYS.has(key.toLowerCase()) || GENERIC_BOILERPLATE_KEYS.has(field.toLowerCase())) {
      continue;
    }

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
    const maxLen = type === 'multiline' ? 600 : 120;
    let value =
      typeof obj.value === 'string'
        ? obj.value.trim().slice(0, maxLen)
        : typeof obj.value === 'number' || typeof obj.value === 'boolean'
          ? String(obj.value)
          : '';
    if (type === 'toggle') {
      value = value.toLowerCase() === 'false' || value === '0' ? 'false' : 'true';
    } else if (type === 'color') {
      value = normalizeHex(value, '#A5D0BC');
    } else if (type === 'choice' && options && !options.includes(value)) {
      value = options[0];
    } else if (type === 'date' && value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      value = futureIsoDate(14);
    }

    const blockId = typeof obj.blockId === 'string' ? obj.blockId.trim().slice(0, 32) : '';
    const propKey = typeof obj.propKey === 'string' ? obj.propKey.trim().slice(0, 32) : '';
    seen.add(key);
    out.push({
      key,
      label,
      type,
      value,
      ...(options ? { options } : {}),
      ...(field ? { field } : {}),
      ...(blockId ? { blockId } : {}),
      ...(propKey ? { propKey } : {}),
    });
    if (out.length >= 10) break;
  }
  return out;
}

export function syncCustomPropsWithBlocks(
  props: CustomProperty[],
  blocks: WidgetBlock[]
): CustomProperty[] {
  const byId = new Map(blocks.map((b) => [b.id, b]));
  return props.map((p) => {
    if (!p.blockId || !p.propKey) return p;
    const b = byId.get(p.blockId);
    if (!b) return p;
    switch (p.propKey) {
      case 'eventTitle':
        return { ...p, value: b.eventTitle ?? p.value };
      case 'targetDate':
        return { ...p, value: b.targetDate ?? p.value };
      case 'note':
        return { ...p, value: b.note ?? p.value };
      case 'target':
        return b.target !== undefined ? { ...p, value: String(b.target) } : p;
      case 'current':
        return b.current !== undefined ? { ...p, value: String(b.current) } : p;
      case 'step':
        return b.step !== undefined ? { ...p, value: String(b.step) } : p;
      case 'unit':
        return b.unit !== undefined ? { ...p, value: b.unit } : p;
      case 'dayLabelsText':
        return b.days ? { ...p, value: b.days.map((d) => d.label).join(', ') } : p;
      case 'itemsText':
        return b.items ? { ...p, value: b.items.map((r) => r.text).join('\n') } : p;
      case 'entriesText':
        return b.entries ? { ...p, value: b.entries.join('\n') } : p;
      case 'ctaLabel':
        return b.ctaLabel !== undefined ? { ...p, value: b.ctaLabel } : p;
      case 'cityLabel':
        return b.cityLabel !== undefined ? { ...p, value: b.cityLabel } : p;
      case 'offsetMinutes':
        return b.offsetMinutes !== undefined ? { ...p, value: String(b.offsetMinutes) } : p;
      case 'badgeText':
        return b.badgeText !== undefined ? { ...p, value: b.badgeText } : p;
      case 'value':
        return b.value !== undefined ? { ...p, value: b.value } : p;
      case 'caption':
        return b.caption !== undefined ? { ...p, value: b.caption } : p;
      case 'text':
        return b.text !== undefined ? { ...p, value: b.text } : p;
      case 'author':
        return b.author !== undefined ? { ...p, value: b.author } : p;
      case 'label':
        return b.label !== undefined ? { ...p, value: b.label } : p;
      case 'subtitle':
        return b.subtitle !== undefined ? { ...p, value: b.subtitle } : p;
      case 'tilesText':
        return b.tiles
          ? {
              ...p,
              value: b.tiles
                .map((t) => (t.url ? `${t.label} | ${t.url}` : t.label))
                .join('\n'),
            }
          : p;
      default:
        return p;
    }
  });
}

/**
 * Generates strictly widget-specific customization properties from the widget's
 * actual blocks (when AI didn't supply them), with zero generic boilerplate.
 */
export function effectiveCustomProps(design: WidgetDesign): CustomProperty[] {
  const existing = sanitizeCustomProps(design.customProps);
  if (existing.length > 0) return existing;

  const props: CustomProperty[] = [];
  const blocks = effectiveBlocks(design);
  const seenKeys = new Set<string>();
  const add = (p: CustomProperty) => {
    if (!seenKeys.has(p.key)) {
      seenKeys.add(p.key);
      props.push(p);
    }
  };

  for (const b of blocks) {
    switch (b.type) {
      case 'countdown':
        add({
          key: `${b.id}_event`,
          label: 'Countdown event',
          type: 'text',
          value: b.eventTitle || design.title,
          blockId: b.id,
          propKey: 'eventTitle',
        });
        add({
          key: `${b.id}_date`,
          label: 'Target date',
          type: 'date',
          value: b.targetDate || futureIsoDate(14),
          blockId: b.id,
          propKey: 'targetDate',
        });
        add({
          key: `${b.id}_note`,
          label: 'Countdown note',
          type: 'text',
          value: b.note || '',
          blockId: b.id,
          propKey: 'note',
        });
        break;
      case 'ring_gauge':
      case 'bar_meter':
        add({
          key: `${b.id}_target`,
          label: `${b.label || 'Goal'} target`,
          type: 'number',
          value: String(b.target ?? 8),
          blockId: b.id,
          propKey: 'target',
        });
        add({
          key: `${b.id}_step`,
          label: '+/− step size',
          type: 'number',
          value: String(b.step ?? 1),
          blockId: b.id,
          propKey: 'step',
        });
        add({
          key: `${b.id}_unit`,
          label: 'Unit label',
          type: 'text',
          value: b.unit || '',
          blockId: b.id,
          propKey: 'unit',
        });
        break;
      case 'streak_dots':
        add({
          key: `${b.id}_days`,
          label: 'Streak day labels',
          type: 'text',
          value: (b.days ?? []).map((d) => d.label).join(', '),
          blockId: b.id,
          propKey: 'dayLabelsText',
        });
        break;
      case 'checklist':
        add({
          key: `${b.id}_items`,
          label: b.label || 'Checklist items (one per line)',
          type: 'multiline',
          value: (b.items ?? []).map((i) => i.text).join('\n'),
          blockId: b.id,
          propKey: 'itemsText',
        });
        break;
      case 'flashcard':
        add({
          key: `${b.id}_entries`,
          label: 'Cards / entries (one per line)',
          type: 'multiline',
          value: (b.entries ?? []).join('\n'),
          blockId: b.id,
          propKey: 'entriesText',
        });
        add({
          key: `${b.id}_cta`,
          label: 'Cycle button label',
          type: 'text',
          value: b.ctaLabel || 'Next',
          blockId: b.id,
          propKey: 'ctaLabel',
        });
        break;
      case 'live_clock':
        add({
          key: `${b.id}_city`,
          label: 'City / zone label',
          type: 'text',
          value: b.cityLabel || 'Local',
          blockId: b.id,
          propKey: 'cityLabel',
        });
        add({
          key: `${b.id}_offset`,
          label: 'UTC offset (minutes)',
          type: 'number',
          value: String(b.offsetMinutes ?? 0),
          blockId: b.id,
          propKey: 'offsetMinutes',
        });
        add({
          key: `${b.id}_badge`,
          label: 'Clock status note',
          type: 'text',
          value: b.badgeText || '',
          blockId: b.id,
          propKey: 'badgeText',
        });
        break;
      case 'hero_stat':
        if (design.liveSource === 'weather') {
          add({
            key: 'liveCity',
            label: 'Weather city',
            type: 'text',
            value: design.liveCity || b.label || 'London',
            field: 'liveCity',
          });
        } else if (design.liveSource === 'none') {
          add({
            key: `${b.id}_value`,
            label: b.label || 'Hero value',
            type: 'text',
            value: b.value || '',
            blockId: b.id,
            propKey: 'value',
          });
        }
        add({
          key: `${b.id}_caption`,
          label: 'Stat caption',
          type: 'text',
          value: b.caption || '',
          blockId: b.id,
          propKey: 'caption',
        });
        break;
      case 'quote_note':
        add({
          key: `${b.id}_text`,
          label: 'Note / quote body',
          type: 'multiline',
          value: b.text || '',
          blockId: b.id,
          propKey: 'text',
        });
        add({
          key: `${b.id}_author`,
          label: 'Author / footer',
          type: 'text',
          value: b.author || '',
          blockId: b.id,
          propKey: 'author',
        });
        break;
      case 'media_card':
        add({
          key: `${b.id}_label`,
          label: 'Card heading',
          type: 'text',
          value: b.label || design.title,
          blockId: b.id,
          propKey: 'label',
        });
        add({
          key: `${b.id}_sub`,
          label: 'Artist / description',
          type: 'text',
          value: b.subtitle || design.subtitle,
          blockId: b.id,
          propKey: 'subtitle',
        });
        break;
      case 'action_tiles':
        add({
          key: `${b.id}_tiles`,
          label: 'Shortcut tiles (Label | URL per line)',
          type: 'multiline',
          value: (b.tiles ?? [])
            .map((t) => (t.url ? `${t.label} | ${t.url}` : t.label))
            .join('\n'),
          blockId: b.id,
          propKey: 'tilesText',
        });
        break;
    }
  }

  return props.slice(0, 8);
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
  } else if (target.type === 'multiline') {
    nextVal = rawValue.slice(0, 600);
  } else if (target.type === 'text' || target.type === 'date') {
    nextVal = rawValue.slice(0, 120);
  }
  target.value = nextVal;

  const patch: Partial<WidgetDesign> = {
    customProps: props,
    updatedAt: Date.now(),
  };

  // Block-targeted mutation
  if (target.blockId && target.propKey) {
    const blocks = effectiveBlocks(design).map((b) => ({ ...b }));
    const bIdx = blocks.findIndex((b) => b.id === target.blockId);
    if (bIdx >= 0) {
      const b = { ...blocks[bIdx] };
      switch (target.propKey) {
        case 'eventTitle':
          b.eventTitle = nextVal.trim().slice(0, 56) || b.eventTitle;
          break;
        case 'targetDate':
          if (/^\d{4}-\d{2}-\d{2}$/.test(nextVal.trim())) {
            b.targetDate = nextVal.trim();
            const dInfo = computeDaysUntil(b.targetDate);
            if (dInfo) patch.metricValue = dInfo.badge;
          }
          break;
        case 'note':
          b.note = nextVal.trim().slice(0, 64);
          break;
        case 'target': {
          const num = Math.max(1, Math.min(100000, Math.round(Number(nextVal) || 1)));
          const cur = Math.min(b.current ?? 0, num);
          b.target = num;
          b.current = cur;
          target.value = String(num);
          patch.targetValue = num;
          patch.currentValue = cur;
          patch.progressPercent = Math.round((cur * 100) / num);
          patch.metricValue = num !== 100 ? `${cur}/${num}` : `${patch.progressPercent}%`;
          break;
        }
        case 'current': {
          const safeT = Math.max(1, b.target ?? 100);
          const cur = Math.max(0, Math.min(safeT, Math.round(Number(nextVal) || 0)));
          b.current = cur;
          target.value = String(cur);
          patch.currentValue = cur;
          patch.progressPercent = Math.round((cur * 100) / safeT);
          patch.metricValue = safeT !== 100 ? `${cur}/${safeT}` : `${patch.progressPercent}%`;
          break;
        }
        case 'step': {
          const st = Math.max(1, Math.min(1000, Math.round(Number(nextVal) || 1)));
          b.step = st;
          target.value = String(st);
          patch.stepSize = st;
          break;
        }
        case 'unit':
          b.unit = nextVal.trim().slice(0, 20);
          break;
        case 'label':
          b.label = nextVal.trim().slice(0, 48);
          break;
        case 'value':
          b.value = nextVal.trim().slice(0, 20);
          patch.metricValue = b.value;
          break;
        case 'caption':
          b.caption = nextVal.trim().slice(0, 64);
          patch.metricLabel = b.caption.slice(0, 42);
          break;
        case 'text':
          b.text = nextVal.trim().slice(0, 180);
          break;
        case 'author':
          b.author = nextVal.trim().slice(0, 48);
          break;
        case 'subtitle':
          b.subtitle = nextVal.trim().slice(0, 96);
          patch.subtitle = b.subtitle;
          break;
        case 'badge':
          b.badge = nextVal.trim().slice(0, 24);
          break;
        case 'ctaLabel':
          b.ctaLabel = nextVal.trim().slice(0, 20) || 'Next';
          break;
        case 'cityLabel':
          b.cityLabel = nextVal.trim().slice(0, 32) || 'Local';
          break;
        case 'offsetMinutes': {
          const off = Math.max(-720, Math.min(840, Math.round(Number(nextVal) || 0)));
          b.offsetMinutes = off;
          target.value = String(off);
          break;
        }
        case 'badgeText':
          b.badgeText = nextVal.trim().slice(0, 32);
          break;
        case 'dayLabelsText': {
          const labels = nextVal
            .split(/[,|\n]/)
            .map((s) => s.trim().slice(0, 4))
            .filter(Boolean)
            .slice(0, 7);
          if (labels.length > 0) {
            const oldDays = b.days ?? [];
            b.days = labels.map((lbl, idx) => ({
              label: lbl,
              done: Boolean(oldDays[idx]?.done),
            }));
          }
          break;
        }
        case 'itemsText': {
          const lines = nextVal
            .split('\n')
            .map((s) => s.trim().slice(0, 70))
            .filter(Boolean)
            .slice(0, 6);
          const oldItems = b.items ?? [];
          b.items = lines.map((txt, idx) => ({
            text: txt,
            done: Boolean(oldItems[idx]?.done),
          }));
          patch.items = b.items.map((r) => r.text);
          patch.checkedItems = b.items.map((r) => r.done);
          break;
        }
        case 'entriesText': {
          const lines = nextVal
            .split('\n')
            .map((s) => s.trim().slice(0, 140))
            .filter(Boolean)
            .slice(0, 12);
          if (lines.length > 0) {
            b.entries = lines;
            b.activeIndex = Math.min(b.activeIndex ?? 0, lines.length - 1);
          }
          break;
        }
        case 'tilesText': {
          const oldTiles = b.tiles ?? [];
          const parsedTiles = nextVal
            .split('\n')
            .map((line, idx) => {
              const parts = line.split('|').map((s) => s.trim());
              const lbl = (parts[0] || '').slice(0, 22);
              if (!lbl) return null;
              const rawDest = parts[1] ? normalizeTargetUri(parts[1]) : oldTiles[idx]?.url || '';
              const safeDest = rawDest && isSafeTargetUri(rawDest) ? rawDest : '';
              return {
                label: lbl,
                url: safeDest,
                ...(oldTiles[idx]?.targetPackage ? { targetPackage: oldTiles[idx].targetPackage } : {}),
                ...(oldTiles[idx]?.targetActivity ? { targetActivity: oldTiles[idx].targetActivity } : {}),
              };
            })
            .filter((x): x is WidgetAction => x !== null)
            .slice(0, 4);
          if (parsedTiles.length > 0) {
            b.tiles = parsedTiles;
            patch.actions = parsedTiles;
          }
          break;
        }
      }
      blocks[bIdx] = b;
      patch.blocks = blocks;
      return { ...design, ...patch };
    }
  }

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
    case 'url': {
      const normalized = normalizeTargetUri(nextVal);
      if (!normalized || isSafeTargetUri(normalized)) {
        patch.url = normalized;
      }
      break;
    }
    case 'openMode':
      patch.openMode = sanitizeOpenMode(nextVal);
      break;
    case 'targetPackage':
      patch.targetPackage = sanitizeTargetPackage(nextVal);
      break;
    case 'targetActivity':
      patch.targetActivity = sanitizeTargetActivity(nextVal);
      break;
    case 'targetShortcutLabel':
      patch.targetShortcutLabel = nextVal.trim().slice(0, 48);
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
      if (VALID_VISUAL_STYLES.has(lowered)) {
        patch.visualStyle = lowered;
        patch.surfaceFinish = finishForVisualStyle(lowered);
      }
      break;
    }
    case 'surfaceFinish': {
      const lowered = nextVal.toLowerCase() as SurfaceFinish;
      if (VALID_SURFACE_FINISHES.has(lowered)) {
        patch.surfaceFinish = lowered;
        patch.visualStyle = visualStyleForFinish(lowered);
      }
      break;
    }
    case 'layoutMode': {
      const lowered = nextVal.toLowerCase() as LayoutMode;
      if (VALID_LAYOUT_MODES.has(lowered)) patch.layoutMode = lowered;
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

export function isSafeTargetUri(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /[\s\u0000-\u001f]/.test(trimmed)) return false;
  if (isSafeWebUrl(trimmed)) return true;
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]{1,24}):(.*)$/);
  if (!schemeMatch) return false;
  const scheme = schemeMatch[1].toLowerCase();
  const rest = schemeMatch[2];
  if (BLOCKED_URI_SCHEMES.has(scheme)) return false;
  if (scheme === 'http' || scheme === 'https') return false;
  return rest.replace(/^\/+/, '').length > 0;
}

export function normalizeTargetUri(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]{1,24}):/);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (BLOCKED_URI_SCHEMES.has(scheme)) return '';
    if (scheme === 'http' || scheme === 'https') {
      return `${scheme}${trimmed.slice(schemeMatch[1].length)}`;
    }
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function normalizeUrl(raw: string): string {
  return normalizeTargetUri(raw);
}

export function extractAllowedUrls(sourceUrl: string, instruction: string): Set<string> {
  const allowed = new Set<string>();
  if (isSafeTargetUri(sourceUrl)) allowed.add(sourceUrl.trim());
  const matches = instruction.match(/[a-zA-Z][a-zA-Z0-9+.-]{1,20}:(?:\/\/)?[^\s<>"')]+/gi) ?? [];
  for (const m of matches) {
    const cleaned = m.replace(/[.,;)\]]+$/, '');
    if (isSafeTargetUri(cleaned)) allowed.add(cleaned);
  }
  return allowed;
}

function inferKindFromBlocks(blocks: WidgetBlock[]): WidgetKind {
  const first = blocks[0]?.type;
  switch (first) {
    case 'ring_gauge':
    case 'bar_meter':
    case 'streak_dots':
      return 'progress';
    case 'checklist':
      return 'list';
    case 'countdown':
      return 'calendar';
    case 'live_clock':
      return 'clock';
    case 'action_tiles':
      return 'actions';
    case 'media_card':
      return 'media';
    case 'hero_stat':
    case 'sparkline':
      return 'metric';
    default:
      return 'text';
  }
}

export function sanitizeWidgetDesign(
  raw: Partial<WidgetDesign>,
  options: {
    sourceUrl?: string;
    instruction?: string;
    fallbackImageUrl?: string;
    layoutHint?: LayoutMode;
    finishHint?: SurfaceFinish;
    sizePreset?: WidgetSize;
    visualStyle?: VisualStyle;
    openMode?: OpenMode;
    targetPackage?: string;
    targetAppName?: string;
    targetActivity?: string;
    targetShortcutLabel?: string;
    colorMode?: ColorMode;
    id?: string;
    createdByAi?: boolean;
  } = {}
): WidgetDesign {
  const rawSourceUrl = (options.sourceUrl ?? raw.url ?? '').trim();
  const normalizedSource = rawSourceUrl ? normalizeTargetUri(rawSourceUrl) : '';
  const safeUrl = isSafeTargetUri(normalizedSource) ? normalizedSource : '';
  const allowedUrls = extractAllowedUrls(safeUrl, options.instruction ?? '');

  const blocks = sanitizeBlocks(raw.blocks, allowedUrls);

  const rawKind = typeof raw.kind === 'string' ? raw.kind.toLowerCase() : '';
  const kind: WidgetKind = SUPPORTED_KINDS.includes(rawKind as WidgetKind)
    ? (rawKind as WidgetKind)
    : blocks.length > 0
      ? inferKindFromBlocks(blocks)
      : 'text';

  const sizePreset: WidgetSize =
    options.sizePreset ??
    (['1x1', '2x1', '2x2', '3x2', '4x2', '4x3'].includes(raw.sizePreset ?? '')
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

  const rawFinish = options.finishHint ?? raw.surfaceFinish;
  const rawVisual = options.visualStyle ?? raw.visualStyle;
  const surfaceFinish: SurfaceFinish = VALID_SURFACE_FINISHES.has(rawFinish as SurfaceFinish)
    ? (rawFinish as SurfaceFinish)
    : VALID_VISUAL_STYLES.has(rawVisual as VisualStyle)
      ? finishForVisualStyle(rawVisual as VisualStyle)
      : 'layered-bento';

  const visualStyle: VisualStyle = options.visualStyle
    ? options.visualStyle
    : options.finishHint
      ? visualStyleForFinish(surfaceFinish)
      : VALID_VISUAL_STYLES.has(rawVisual as VisualStyle)
        ? (rawVisual as VisualStyle)
        : visualStyleForFinish(surfaceFinish);

  const rawLayout = options.layoutHint ?? raw.layoutMode;
  const layoutMode: LayoutMode = VALID_LAYOUT_MODES.has(rawLayout as LayoutMode)
    ? (rawLayout as LayoutMode)
    : blocks.length >= 2
      ? 'split-hero'
      : 'editorial-stack';

  const targetPackage = sanitizeTargetPackage(options.targetPackage ?? raw.targetPackage ?? '');
  const targetAppName = (options.targetAppName ?? raw.targetAppName ?? '').trim().slice(0, 48);
  const targetActivity = sanitizeTargetActivity(options.targetActivity ?? raw.targetActivity ?? '');
  const targetShortcutLabel = (options.targetShortcutLabel ?? raw.targetShortcutLabel ?? '')
    .trim()
    .slice(0, 48);
  const resolvedOpenMode = sanitizeOpenMode(
    options.openMode ?? raw.openMode ?? (targetPackage || targetActivity ? 'app' : 'auto')
  );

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

  const checklistBlock = blocks.find((b) => b.type === 'checklist');
  const gaugeBlock = blocks.find((b) => b.type === 'ring_gauge' || b.type === 'bar_meter');

  const items = Array.isArray(raw.items) && raw.items.length > 0
    ? raw.items.map((it) => (typeof it === 'string' ? it.trim().slice(0, 70) : '')).filter(Boolean).slice(0, 6)
    : checklistBlock?.items?.map((r) => r.text) ?? [];

  const checkedItems = items.map((_, idx) =>
    Array.isArray(raw.checkedItems) && raw.checkedItems.length > 0
      ? Boolean(raw.checkedItems[idx])
      : Boolean(checklistBlock?.items?.[idx]?.done)
  );

  const sparkBlock = blocks.find((b) => b.type === 'sparkline');
  const sparkline = Array.isArray(raw.sparkline) && raw.sparkline.length >= 2
    ? raw.sparkline.map((n) => Number(n)).filter((n) => Number.isFinite(n)).map((n) => Math.round(n)).slice(0, 12)
    : sparkBlock?.points ?? [];

  const tilesBlock = blocks.find((b) => b.type === 'action_tiles');
  const actions = Array.isArray(raw.actions) && raw.actions.length > 0
    ? raw.actions
        .map((a) => {
          if (!a || typeof a !== 'object') return null;
          const label = typeof a.label === 'string' ? a.label.trim().slice(0, 22) : '';
          const url = typeof a.url === 'string' ? normalizeTargetUri(a.url) : '';
          if (!label || !isSafeTargetUri(url)) return null;
          if (allowedUrls.size > 0 && !allowedUrls.has(url)) return null;
          return { label, url };
        })
        .filter((x): x is WidgetAction => x !== null)
        .slice(0, 4)
    : (tilesBlock?.tiles ?? []).filter((t) => Boolean(t.url));

  const rawImage = typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : '';
  const safeImage =
    rawImage.startsWith('/src/assets/') || isSafeWebUrl(rawImage)
      ? rawImage
      : options.fallbackImageUrl ?? '';

  const targetRaw = Number(gaugeBlock?.target ?? raw.targetValue ?? 100);
  const targetValue = Number.isFinite(targetRaw)
    ? Math.max(1, Math.min(100000, Math.round(targetRaw)))
    : 100;

  const progressRaw = Number(raw.progressPercent ?? 0);
  const currentRaw =
    gaugeBlock?.current !== undefined
      ? gaugeBlock.current
      : raw.currentValue !== undefined
        ? Number(raw.currentValue)
        : (progressRaw / 100) * targetValue;
  const currentValue = Number.isFinite(currentRaw)
    ? Math.max(0, Math.min(100000, Math.round(currentRaw)))
    : 0;
  const progressPercent = Number.isFinite(progressRaw) && progressRaw > 0
    ? Math.max(0, Math.min(100, Math.round(progressRaw)))
    : Math.max(0, Math.min(100, Math.round((currentValue * 100) / targetValue)));

  const stepRaw = Number(gaugeBlock?.step ?? raw.stepSize ?? (targetValue <= 20 ? 1 : 10));
  const stepSize = Number.isFinite(stepRaw)
    ? Math.max(1, Math.min(1000, Math.round(stepRaw)))
    : 10;

  return {
    id: options.id ?? raw.id ?? `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url: safeUrl,
    openMode: resolvedOpenMode,
    targetPackage,
    targetAppName,
    targetActivity,
    targetShortcutLabel,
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
    layoutMode,
    surfaceFinish,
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
    blocks,
    customProps: syncCustomPropsWithBlocks(sanitizeCustomProps(raw.customProps), blocks),
    designNotes: typeof raw.designNotes === 'string' ? raw.designNotes.trim().slice(0, 160) : undefined,
    createdByAi: options.createdByAi ?? Boolean(raw.createdByAi),
    ...(typeof raw.replicaId === 'string' && raw.replicaId.trim()
      ? { replicaId: raw.replicaId.trim().slice(0, 64) }
      : {}),
    ...(typeof raw.replicaCategory === 'string' && raw.replicaCategory.trim()
      ? { replicaCategory: raw.replicaCategory.trim().slice(0, 32) }
      : {}),
    ...(raw.replicaShape === 'responsive' || raw.replicaShape === 'square'
      ? { replicaShape: raw.replicaShape }
      : {}),
    ...(raw.replicaState && typeof raw.replicaState === 'object' && !Array.isArray(raw.replicaState)
      ? { replicaState: raw.replicaState }
      : {}),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}
