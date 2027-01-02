/**
 * Exact Replica Nothing-Style Responsive & Square Widget Pack (91 widgets).
 * Contains pure widget definitions and deterministic interactive state helpers
 * (calculator engine, live countdown dot math, sound modes, dice, quotes).
 */

import type { WidgetDesign, WidgetSize } from './widgetSchema';

export type ReplicaCategory =
  | 'all'
  | 'system'
  | 'apps'
  | 'clocks'
  | 'weather'
  | 'contacts'
  | 'controls'
  | 'lifestyle';

export const REPLICA_CATEGORIES: { id: ReplicaCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'system', label: 'Device' },
  { id: 'apps', label: 'Apps' },
  { id: 'clocks', label: 'Clocks' },
  { id: 'weather', label: 'Weather' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'controls', label: 'Controls' },
  { id: 'lifestyle', label: 'Life' },
];

export const NOTHING_DARK = '#1C1C1E';
export const NOTHING_SURFACE = '#27272A';
export const NOTHING_RED = '#D71921';
export const NOTHING_WHITE = '#FFFFFF';

export const REPLICA_QUOTES: { lines: string[]; accent: 'bat' | 'dot' | 'line' }[] = [
  { lines: ['MEN', 'ARE', 'BRAVE'], accent: 'bat' },
  { lines: ['STAY', 'HUNGRY', 'FOOLISH'], accent: 'dot' },
  { lines: ['MAKE', 'IT', 'SIMPLE'], accent: 'line' },
  { lines: ['BUILD', 'DAILY', 'SHIP'], accent: 'dot' },
  { lines: ['FOCUS', 'OVER', 'NOISE'], accent: 'line' },
];

export type SoundModeValue = 'mute' | 'vibrate' | 'ring';

export function cycleSoundMode(current: SoundModeValue): SoundModeValue {
  if (current === 'mute') return 'vibrate';
  if (current === 'vibrate') return 'ring';
  return 'mute';
}

export function rollDiceValue(current?: number, seed?: number): number {
  const rand = seed !== undefined ? Math.abs(Math.sin(seed)) : Math.random();
  let next = Math.floor(rand * 6) + 1;
  if (current && next === current) {
    next = (next % 6) + 1;
  }
  return Math.max(1, Math.min(6, next));
}

export function cycleQuoteIndex(current: number, length = REPLICA_QUOTES.length): number {
  if (length <= 0) return 0;
  return (Math.max(0, current) + 1) % length;
}

export function formatStepCount(steps: number): string {
  return Math.max(0, Math.round(steps)).toLocaleString('en-US');
}

export interface CalcState {
  display: string;
  operand: number | null;
  op: '+' | '-' | '×' | '÷' | null;
  overwrite: boolean;
}

export const INITIAL_CALC_STATE: CalcState = {
  display: '0',
  operand: null,
  op: null,
  overwrite: true,
};

function formatCalcNumber(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  const rounded = Math.round(num * 1e8) / 1e8;
  const s = String(rounded);
  return s.length > 10 ? rounded.toPrecision(6) : s;
}

function computeCalc(a: number, b: number, op: '+' | '-' | '×' | '÷'): number {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return b === 0 ? NaN : a / b;
  }
}

export function pressCalculatorKey(state: CalcState, key: string): CalcState {
  if (key === 'C') return { ...INITIAL_CALC_STATE };
  if (state.display === 'Error' && /^[0-9.]$/.test(key)) {
    return { ...INITIAL_CALC_STATE, display: key === '.' ? '0.' : key, overwrite: false };
  }
  if (key === '⌫') {
    if (state.overwrite || state.display.length <= 1 || state.display === 'Error') {
      return { ...state, display: '0', overwrite: true };
    }
    const next = state.display.slice(0, -1);
    return { ...state, display: next === '-' || next === '' ? '0' : next };
  }
  if (key === '+/-') {
    if (state.display === '0' || state.display === 'Error') return state;
    return {
      ...state,
      display: state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`,
    };
  }
  if (key === '%') {
    const val = Number(state.display);
    if (!Number.isFinite(val)) return state;
    return { ...state, display: formatCalcNumber(val / 100), overwrite: true };
  }
  if (key === '+' || key === '-' || key === '×' || key === '÷') {
    const current = Number(state.display);
    if (!Number.isFinite(current)) return { ...INITIAL_CALC_STATE };
    if (state.op && state.operand !== null && !state.overwrite) {
      const result = computeCalc(state.operand, current, state.op);
      return {
        display: formatCalcNumber(result),
        operand: Number.isFinite(result) ? result : null,
        op: Number.isFinite(result) ? key : null,
        overwrite: true,
      };
    }
    return { ...state, operand: current, op: key, overwrite: true };
  }
  if (key === '=') {
    if (!state.op || state.operand === null) return state;
    const current = Number(state.display);
    if (!Number.isFinite(current)) return { ...INITIAL_CALC_STATE };
    const result = computeCalc(state.operand, current, state.op);
    return {
      display: formatCalcNumber(result),
      operand: null,
      op: null,
      overwrite: true,
    };
  }
  if (key === '.') {
    if (state.overwrite) return { ...state, display: '0.', overwrite: false };
    if (state.display.includes('.')) return state;
    return { ...state, display: `${state.display}.` };
  }
  if (/^[0-9]$/.test(key)) {
    if (state.overwrite || state.display === '0') {
      return { ...state, display: key, overwrite: false };
    }
    if (state.display.replace('-', '').length >= 9) return state;
    return { ...state, display: `${state.display}${key}` };
  }
  return state;
}

export function getDayCountdownInfo(now: Date): {
  hoursLeft: number;
  minsLeft: number;
  elapsedSlots: number;
  totalSlots: number;
} {
  const hour = now.getHours();
  const min = now.getMinutes();
  const minsLeftTotal = Math.max(0, 24 * 60 - (hour * 60 + min));
  return {
    hoursLeft: Math.floor(minsLeftTotal / 60),
    minsLeft: minsLeftTotal % 60,
    elapsedSlots: hour,
    totalSlots: 24,
  };
}

export function getMonthCountdownInfo(now: Date): {
  daysInMonth: number;
  currentDay: number;
  daysLeft: number;
  monthName: string;
} {
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const currentDay = now.getDate();
  return {
    daysInMonth,
    currentDay,
    daysLeft: Math.max(0, daysInMonth - currentDay),
    monthName: now.toLocaleDateString('en-US', { month: 'long' }).toUpperCase(),
  };
}

export function getYearCountdownInfo(now: Date): {
  year: number;
  dayOfYear: number;
  totalDays: number;
  daysLeft: number;
} {
  const year = now.getFullYear();
  const start = new Date(year, 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86_400_000);
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const totalDays = isLeap ? 366 : 365;
  return {
    year,
    dayOfYear,
    totalDays,
    daysLeft: Math.max(0, totalDays - dayOfYear),
  };
}

export function getMonthCalendarMatrix(now: Date): {
  monthLabel: string;
  dayNum: number;
  weekday: string;
  firstWeekday: number;
  daysInMonth: number;
} {
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return {
    monthLabel: now.toLocaleDateString('en-US', { month: 'long' }).toUpperCase(),
    dayNum: now.getDate(),
    weekday: now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase(),
    firstWeekday,
    daysInMonth,
  };
}

interface ReplicaSpec {
  id: string;
  title: string;
  subtitle: string;
  size: WidgetSize;
  category: Exclude<ReplicaCategory, 'all'>;
  shape: 'responsive' | 'square';
  kind: WidgetDesign['kind'];
  url?: string;
  openMode?: WidgetDesign['openMode'];
  targetPackage?: string;
  targetAppName?: string;
  targetActivity?: string;
  state?: Record<string, string | number | boolean>;
  items?: string[];
  accentColor?: string;
}

function makeReplica(spec: ReplicaSpec): WidgetDesign {
  return {
    id: spec.id,
    replicaId: spec.id,
    replicaCategory: spec.category,
    replicaShape: spec.shape,
    replicaState: spec.state,
    url: spec.url ?? '',
    openMode: spec.openMode ?? (spec.targetPackage ? 'app' : 'auto'),
    targetPackage: spec.targetPackage ?? '',
    targetAppName: spec.targetAppName ?? '',
    targetActivity: spec.targetActivity ?? '',
    targetShortcutLabel: spec.targetActivity ? spec.title : '',
    title: spec.title,
    subtitle: spec.subtitle,
    buttonLabel: 'Open',
    imageUrl: '',
    backgroundColor: NOTHING_DARK,
    textColor: NOTHING_WHITE,
    accentColor: spec.accentColor ?? NOTHING_RED,
    colorMode: 'ai',
    cornerStyle: 'rounded',
    visualStyle: 'bold',
    layoutMode: 'bento-mosaic',
    surfaceFinish: 'dot-matrix',
    sizePreset: spec.size,
    kind: spec.kind,
    eyebrow: spec.category.toUpperCase(),
    metricValue: '',
    metricLabel: spec.subtitle,
    progressPercent: 0,
    currentValue: 0,
    targetValue: 100,
    stepSize: 1,
    items: spec.items ?? [],
    checkedItems: [],
    sparkline: [],
    liveSource: 'none',
    liveCity: 'New York',
    lastUpdated: '',
    actions: [],
    blocks: [
      {
        id: `${spec.id}-main`,
        type: spec.kind === 'clock' ? 'live_clock' : spec.kind === 'actions' ? 'action_tiles' : 'hero_stat',
        label: spec.title,
        value: spec.subtitle,
        caption: spec.size,
      },
    ],
    createdByAi: false,
    updatedAt: 1735776000000,
  };
}

const REPLICA_SPECS: ReplicaSpec[] = [
  // ---- Screenshot 1: Device & System Info (2x1 pills) ----
  { id: 'rep-free-storage', title: 'Free Storage', subtitle: '85 GB Free', size: '2x1', category: 'system', shape: 'responsive', kind: 'metric', targetPackage: 'com.android.settings', targetAppName: 'Settings', targetActivity: 'com.android.settings.Settings$StorageDashboardActivity', state: { value: '85 GB Free' } },
  { id: 'rep-data-usage', title: 'Data Usage', subtitle: '940.40 MB', size: '2x1', category: 'system', shape: 'responsive', kind: 'metric', targetPackage: 'com.android.settings', targetAppName: 'Settings', targetActivity: 'com.android.settings.Settings$DataUsageSummaryActivity', state: { value: '940.40 MB' } },
  { id: 'rep-speed-test', title: 'Speed Test', subtitle: 'Speed Test', size: '2x1', category: 'system', shape: 'responsive', kind: 'actions', url: 'https://fast.com', openMode: 'browser', state: { value: 'Speed Test' } },
  { id: 'rep-android-version', title: 'Android Version', subtitle: 'Android 16', size: '2x1', category: 'system', shape: 'responsive', kind: 'metric', targetPackage: 'com.android.settings', targetAppName: 'Settings', targetActivity: 'com.android.settings.Settings$MyDeviceInfoActivity', state: { value: 'Android 16' } },
  { id: 'rep-uptime', title: 'Uptime', subtitle: 'Up Time', size: '2x1', category: 'system', shape: 'responsive', kind: 'metric', state: { value: 'Up Time' } },
  { id: 'rep-your-name', title: 'Your Name', subtitle: 'Your Name', size: '2x1', category: 'system', shape: 'responsive', kind: 'text', state: { value: 'Your Name' } },
  { id: 'rep-device-ip', title: 'Device IP', subtitle: 'Device IP', size: '2x1', category: 'system', shape: 'responsive', kind: 'metric', state: { value: 'Device IP' } },
  { id: 'rep-device-name', title: 'Device Name', subtitle: 'Device Name', size: '2x1', category: 'system', shape: 'responsive', kind: 'text', state: { value: 'Device Name' } },

  // ---- Screenshot 2 & 5: App Pills (2x1) ----
  { id: 'rep-app-youtube', title: 'YouTube', subtitle: 'YouTube', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', url: 'https://m.youtube.com', openMode: 'app', targetPackage: 'com.google.android.youtube', targetAppName: 'YouTube' },
  { id: 'rep-app-chrome', title: 'Chrome', subtitle: 'Chrome', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', url: 'https://www.google.com', openMode: 'browser', targetPackage: 'com.android.chrome', targetAppName: 'Chrome' },
  { id: 'rep-app-google', title: 'Google', subtitle: 'Google', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', url: 'https://www.google.com', targetPackage: 'com.google.android.googlequicksearchbox', targetAppName: 'Google' },
  { id: 'rep-app-playstore', title: 'PlayStore', subtitle: 'Playstore', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.android.vending', targetAppName: 'Play Store' },
  { id: 'rep-app-gmail', title: 'Gmail', subtitle: 'Gmail', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.gm', targetAppName: 'Gmail' },
  { id: 'rep-app-photos', title: 'Google Photos', subtitle: 'Photos', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.apps.photos', targetAppName: 'Photos' },
  { id: 'rep-app-gemini', title: 'Gemini', subtitle: 'Gemini', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', url: 'https://gemini.google.com', targetPackage: 'com.google.android.apps.bard', targetAppName: 'Gemini' },
  { id: 'rep-app-sheets', title: 'Google Sheet', subtitle: 'Sheets', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.apps.docs.editors.sheets', targetAppName: 'Sheets' },
  { id: 'rep-app-docs', title: 'Google Docs', subtitle: 'Docs', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.apps.docs.editors.docs', targetAppName: 'Docs' },
  { id: 'rep-app-maps', title: 'Google Maps', subtitle: 'Maps', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.apps.maps', targetAppName: 'Maps' },
  { id: 'rep-app-gpay', title: 'Google Pay', subtitle: 'Gpay', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.apps.nbu.paisa.user', targetAppName: 'Google Pay' },
  { id: 'rep-app-claude', title: 'Claude', subtitle: 'Claude', size: '1x1', category: 'apps', shape: 'square', kind: 'actions', url: 'https://claude.ai', targetPackage: 'com.anthropic.claude', targetAppName: 'Claude' },

  // ---- Screenshot 3: Alarm Clock ----
  { id: 'rep-alarm', title: 'Alarm', subtitle: '02:30', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock', state: { time: '02:30', activeDay: 2 } },
  { id: 'rep-alarm-round', title: 'Alarm Round', subtitle: '07:00 AM', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock', state: { time: '07:00 AM', activeDay: 2 } },
  { id: 'rep-alarm-bar', title: 'Alarm Bar', subtitle: '07:00 AM', size: '4x2', category: 'clocks', shape: 'responsive', kind: 'clock', state: { time: '07:00 AM', activeDay: 2 } },
  { id: 'rep-alarm-oval', title: 'Alarm Oval', subtitle: '07:00 AM', size: '2x1', category: 'clocks', shape: 'responsive', kind: 'clock', state: { time: '07:00', meridiem: 'AM' } },

  // ---- Screenshot 4: Combos & Calendar Search ----
  { id: 'rep-folder-horizontal', title: 'Folder Horizontal', subtitle: '6 social & media apps', size: '4x2', category: 'apps', shape: 'responsive', kind: 'actions' },
  { id: 'rep-ai-app-combo', title: 'AI App Combo', subtitle: '6 AI assistant apps', size: '4x2', category: 'apps', shape: 'responsive', kind: 'actions' },
  { id: 'rep-google-app-combo', title: 'Google App Combo', subtitle: '6 Google apps', size: '4x2', category: 'apps', shape: 'responsive', kind: 'actions' },
  { id: 'rep-calendar-search', title: 'Calendar Search', subtitle: 'Search & date pill', size: '4x2', category: 'apps', shape: 'responsive', kind: 'actions' },

  // ---- Screenshot 6: Chats, Weather Oval, Music Bar, Moon ----
  { id: 'rep-whatsapp-chat', title: 'Whatsapp Chat', subtitle: 'Whatsapp', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'com.whatsapp', targetAppName: 'WhatsApp' },
  { id: 'rep-weather-oval', title: 'Weather Oval', subtitle: '24° NEW YORK', size: '2x1', category: 'weather', shape: 'responsive', kind: 'metric', state: { temp: '24°', city: 'NEW YORK' } },
  { id: 'rep-telegram-chat', title: 'Telegram Chat', subtitle: 'Telegram', size: '2x1', category: 'apps', shape: 'responsive', kind: 'actions', targetPackage: 'org.telegram.messenger', targetAppName: 'Telegram' },
  { id: 'rep-music-bar', title: 'Music Bar', subtitle: 'Volume & playback bar', size: '4x2', category: 'controls', shape: 'responsive', kind: 'media', state: { playing: false, volume: 64 } },
  { id: 'rep-moonset', title: 'Moonset', subtitle: '3:40 MOONSET', size: '2x1', category: 'weather', shape: 'responsive', kind: 'metric', state: { time: '3:40', label: 'MOONSET' } },
  { id: 'rep-moonrise', title: 'Moonrise', subtitle: '4:30 MOONRISE', size: '2x1', category: 'weather', shape: 'responsive', kind: 'metric', state: { time: '4:30', label: 'MOONRISE' } },

  // ---- Screenshot 7: Contacts ----
  { id: 'rep-contact-card', title: 'Contact Card', subtitle: 'Contact Name', size: '2x2', category: 'contacts', shape: 'square', kind: 'actions', state: { name: 'Contact Name' } },
  { id: 'rep-contact-photo', title: 'Contact Photo', subtitle: 'Quick call & message', size: '2x2', category: 'contacts', shape: 'square', kind: 'actions' },
  { id: 'rep-contact-grid', title: 'Contact Grid', subtitle: '4 favorite contacts', size: '2x2', category: 'contacts', shape: 'square', kind: 'actions' },
  { id: 'rep-contact-photo-round', title: 'Contact Photo Round', subtitle: 'Speed dial avatar', size: '1x1', category: 'contacts', shape: 'square', kind: 'actions' },
  { id: 'rep-message-photo', title: 'Message Photo', subtitle: 'Quick chat avatar', size: '1x1', category: 'contacts', shape: 'square', kind: 'actions' },
  { id: 'rep-contact-pill', title: 'Contact', subtitle: 'Contact', size: '2x1', category: 'contacts', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.contacts', targetAppName: 'Contacts' },
  { id: 'rep-message-pill', title: 'Message', subtitle: 'Message', size: '2x1', category: 'contacts', shape: 'responsive', kind: 'actions', targetPackage: 'com.google.android.apps.messaging', targetAppName: 'Messages' },

  // ---- Screenshot 8 & 9: Tap Counters, Dark Mode, Sound Mode, Dice, Date Long ----
  { id: 'rep-tap-counter-vertical', title: 'Tap Counter Vertical', subtitle: '85', size: '2x2', category: 'controls', shape: 'square', kind: 'progress', state: { count: 85, max: 100 } },
  { id: 'rep-tap-counter-oval', title: 'Tap Counter Oval', subtitle: '85', size: '2x1', category: 'controls', shape: 'responsive', kind: 'progress', state: { count: 85, max: 100 } },
  { id: 'rep-dark-mode-2x1', title: 'Dark Mode', subtitle: 'Light Mode', size: '2x1', category: 'controls', shape: 'responsive', kind: 'actions', state: { dark: false } },
  { id: 'rep-sound-ring', title: 'Sound Ring', subtitle: 'Ring', size: '2x2', category: 'controls', shape: 'responsive', kind: 'actions', state: { mode: 'ring' } },
  { id: 'rep-sound-mode', title: 'Sound Mode', subtitle: 'Vibrate', size: '2x1', category: 'controls', shape: 'responsive', kind: 'actions', state: { mode: 'vibrate' } },
  { id: 'rep-sound-mode-round', title: 'Sound Mode Round', subtitle: 'Vertical slider', size: '2x1', category: 'controls', shape: 'responsive', kind: 'actions', state: { mode: 'vibrate' } },
  { id: 'rep-dice', title: 'Dice', subtitle: 'Tap to roll', size: '2x2', category: 'controls', shape: 'square', kind: 'progress', state: { value: 5 } },
  { id: 'rep-sound-mode-square', title: 'Sound Mode Square', subtitle: 'Mute / Vibrate / Ring', size: '2x2', category: 'controls', shape: 'square', kind: 'actions', state: { mode: 'mute' } },
  { id: 'rep-date-long', title: 'Date Long', subtitle: 'Date & time pill', size: '4x2', category: 'clocks', shape: 'responsive', kind: 'clock' },
  { id: 'rep-dark-mode-1x1', title: 'Dark Mode', subtitle: 'Theme toggle', size: '1x1', category: 'controls', shape: 'square', kind: 'actions', state: { dark: false } },
  { id: 'rep-dark-mode-2x2', title: 'Dark Mode', subtitle: 'Light Mode', size: '2x2', category: 'controls', shape: 'square', kind: 'actions', state: { dark: false } },

  // ---- Screenshot 10: Battery, Earbuds, Screen Time, Device All Info ----
  { id: 'rep-battery-oval', title: 'Battery Oval', subtitle: '75 %', size: '2x2', category: 'system', shape: 'responsive', kind: 'metric', state: { pct: 75 } },
  { id: 'rep-earbuds-oval', title: 'Earbuds Oval', subtitle: '75%', size: '2x2', category: 'system', shape: 'responsive', kind: 'metric', state: { pct: 75 } },
  { id: 'rep-screen-time-oval', title: 'Screen Time Oval', subtitle: '1h30m', size: '2x2', category: 'system', shape: 'responsive', kind: 'metric', state: { time: '1h30m' } },
  { id: 'rep-earbuds-oval-name', title: 'Earbuds Oval Name', subtitle: 'Earbuds Name · 75%', size: '2x2', category: 'system', shape: 'responsive', kind: 'metric', state: { name: 'Earbuds Name', pct: 75 } },
  { id: 'rep-device-all-info', title: 'Device All Info', subtitle: 'System telemetry grid', size: '4x2', category: 'system', shape: 'responsive', kind: 'metric' },

  // ---- Screenshot 11: Calendar Month 2, Bookmark, Date Greeting, Age Tracker, Quotes Tap, World Clock Pill ----
  { id: 'rep-calendar-month-2', title: 'Calendar Month 2', subtitle: 'Split month view', size: '4x2', category: 'clocks', shape: 'responsive', kind: 'calendar' },
  { id: 'rep-bookmark', title: 'Bookmark', subtitle: '3 saved links', size: '2x2', category: 'lifestyle', shape: 'square', kind: 'list', items: ['My Internet', 'Appslab.com', 'UI Designs'] },
  { id: 'rep-date-greeting', title: 'Date Greeting', subtitle: 'Have a good day', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock' },
  { id: 'rep-age-tracker', title: 'Age Tracker', subtitle: '5844 DAYS', size: '2x2', category: 'lifestyle', shape: 'square', kind: 'metric', state: { days: 5844, years: '16.0' } },
  { id: 'rep-quotes-tap', title: 'Quotes Tap', subtitle: 'Tap to cycle quote', size: '2x2', category: 'lifestyle', shape: 'square', kind: 'text', state: { index: 0 } },
  { id: 'rep-world-clock-pill', title: 'World Clock Pill', subtitle: 'New Delhi / London', size: '4x2', category: 'clocks', shape: 'responsive', kind: 'clock' },

  // ---- Screenshot 12: Calculator, Event Card, Tap Counter Dots, Day/Month Countdown ----
  { id: 'rep-calculator', title: 'Calculator', subtitle: 'Working keypad', size: '3x2', category: 'controls', shape: 'responsive', kind: 'actions' },
  { id: 'rep-event-card', title: 'Event Card', subtitle: "Aman's Birthday", size: '2x2', category: 'lifestyle', shape: 'square', kind: 'calendar', state: { date: '31 JAN', event: "AMAN'S BIRTHDAY", daysLeft: 20 } },
  { id: 'rep-tap-counter-dots', title: 'Tap Counter Dots', subtitle: '100-dot grid', size: '2x2', category: 'controls', shape: 'square', kind: 'progress', state: { count: 25 } },
  { id: 'rep-day-countdown', title: 'Day Countdown', subtitle: 'Hours remaining today', size: '2x2', category: 'clocks', shape: 'square', kind: 'calendar' },
  { id: 'rep-month-countdown', title: 'Month Countdown', subtitle: 'Days remaining in month', size: '2x2', category: 'clocks', shape: 'square', kind: 'calendar' },

  // ---- Screenshot 13: World Clock Split, AI Combos, Pedometer, Year Countdown ----
  { id: 'rep-world-clock-split', title: 'World Clock Split', subtitle: 'New Delhi / London', size: '4x2', category: 'clocks', shape: 'responsive', kind: 'clock' },
  { id: 'rep-ai-combo-2', title: 'AI Combo 2', subtitle: '4 AI shortcuts', size: '2x2', category: 'apps', shape: 'square', kind: 'actions' },
  { id: 'rep-ai-combo-3', title: 'AI Combo 3', subtitle: 'Paired AI capsules', size: '2x2', category: 'apps', shape: 'square', kind: 'actions' },
  { id: 'rep-pedometer-steps', title: 'Pedometer Steps 2', subtitle: '3,200 steps', size: '2x2', category: 'lifestyle', shape: 'square', kind: 'progress', state: { steps: 3200, goal: 8000 } },
  { id: 'rep-pedometer-ring', title: 'Pedometer Ring', subtitle: '3,200 steps', size: '2x2', category: 'lifestyle', shape: 'square', kind: 'progress', state: { steps: 3200, goal: 8000 } },
  { id: 'rep-year-countdown', title: 'Year Countdown', subtitle: '365-dot year matrix', size: '4x2', category: 'clocks', shape: 'responsive', kind: 'calendar' },

  // ---- Screenshot 14: UV, AQI, Weather 3-Day, Weather Details, Fidget Spinner, Spin Bottle, Music Player ----
  { id: 'rep-uv-index', title: 'UV Index', subtitle: '02 LOW LEVEL', size: '2x2', category: 'weather', shape: 'square', kind: 'metric', state: { value: '02', level: 2, label: 'LOW LEVEL' } },
  { id: 'rep-air-quality', title: 'Air Quality', subtitle: '75 MODERATE', size: '2x2', category: 'weather', shape: 'square', kind: 'metric', state: { value: '75', level: 2, label: 'MODERATE' } },
  { id: 'rep-weather-3day', title: 'Weather 3-Day', subtitle: 'New York · 28°', size: '2x2', category: 'weather', shape: 'square', kind: 'metric', state: { city: 'New York', temp: '28°' } },
  { id: 'rep-weather-details', title: 'Weather Details', subtitle: '18° · H:24° L:16°', size: '2x2', category: 'weather', shape: 'square', kind: 'metric', state: { temp: '18°', high: '24°', low: '16°' } },
  { id: 'rep-fidget-spinner', title: 'Fidget Spinner', subtitle: 'Tap to spin', size: '2x2', category: 'controls', shape: 'square', kind: 'actions' },
  { id: 'rep-spin-bottle', title: 'Spin Bottle', subtitle: 'Tap to spin', size: '2x2', category: 'controls', shape: 'square', kind: 'actions' },
  { id: 'rep-music-player', title: 'Music Player', subtitle: 'Compact media cluster', size: '2x2', category: 'controls', shape: 'square', kind: 'media', state: { playing: false, volume: 68 } },

  // ---- Screenshot 15: Battery Ring, Earbuds Dark, Date Time Pill, Date Time Block, All Info, World Clock Vertical ----
  { id: 'rep-battery-ring', title: 'Battery Ring', subtitle: '75%', size: '2x2', category: 'system', shape: 'square', kind: 'progress', state: { pct: 75, status: 'Standard Level' } },
  { id: 'rep-earbuds-dark', title: 'Earbuds Dark', subtitle: 'No Buds Found', size: '2x2', category: 'system', shape: 'square', kind: 'actions' },
  { id: 'rep-date-time-pill', title: 'Date Time Pill', subtitle: 'Vertical red capsule', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock' },
  { id: 'rep-date-time-block', title: 'Date Time Block', subtitle: 'Circles + red date pill', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock' },
  { id: 'rep-all-info', title: 'All Info', subtitle: '7-pill daily summary', size: '4x2', category: 'system', shape: 'responsive', kind: 'metric' },
  { id: 'rep-world-clock-vertical', title: 'World Clock Vertical', subtitle: 'New Delhi / London', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock' },

  // ---- Screenshot 16: Search Bars & World Clock Dual ----
  { id: 'rep-search-bar', title: 'Search Bar', subtitle: 'YouTube + AI search', size: '4x2', category: 'apps', shape: 'responsive', kind: 'actions' },
  { id: 'rep-google-search-bar', title: 'Google Search Bar', subtitle: 'YouTube + Gemini + G', size: '2x2', category: 'apps', shape: 'square', kind: 'actions' },
  { id: 'rep-google-pill-search', title: 'Google Pill Search', subtitle: 'Lens + Gemini + Google', size: '2x2', category: 'apps', shape: 'square', kind: 'actions' },
  { id: 'rep-world-clock-dual', title: 'World Clock Dual', subtitle: 'LONDON · 10:30', size: '2x2', category: 'clocks', shape: 'square', kind: 'clock' },
];

export const NOTHING_REPLICA_WIDGETS: WidgetDesign[] = REPLICA_SPECS.map(makeReplica);

export const REPLICA_BY_ID = new Map<string, WidgetDesign>(
  NOTHING_REPLICA_WIDGETS.map((w) => [w.id, w])
);
