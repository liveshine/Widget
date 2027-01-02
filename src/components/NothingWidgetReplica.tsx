import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Delete,
  MessageCircle,
  Moon,
  Pause,
  Pencil,
  Phone,
  Play,
  SkipBack,
  SkipForward,
  Smartphone,
  Sun,
  Vibrate,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  cycleQuoteIndex,
  cycleSoundMode,
  formatStepCount,
  getDayCountdownInfo,
  getMonthCalendarMatrix,
  getMonthCountdownInfo,
  getYearCountdownInfo,
  INITIAL_CALC_STATE,
  NOTHING_DARK,
  NOTHING_RED,
  NOTHING_SURFACE,
  pressCalculatorKey,
  REPLICA_QUOTES,
  rollDiceValue,
  type CalcState,
  type SoundModeValue,
} from '../utils/nothingPack';
import type { WidgetDesign, WidgetSize } from '../utils/widgetSchema';
import {
  BatAccent,
  BrandGlyph,
  DotBottleGraphic,
  DotMoonIcon,
  DotSpinnerGraphic,
  DotSunIcon,
  EarbudsGraphic,
  IllustratedAvatar,
  RedFootprints,
  RedMascot,
} from './NothingWidgetIcons';

interface NothingWidgetReplicaProps {
  design: WidgetDesign;
  size: WidgetSize;
  thumbnail?: boolean;
  onUpdate?: (next: WidgetDesign) => void;
  onLaunchTarget?: (
    design: WidgetDesign,
    overrideUrl?: string,
    overridePackage?: string,
    overrideActivity?: string
  ) => void;
}

const FONT_DOT = { fontFamily: 'var(--font-dot)' } as const;
const FONT_SERIF = { fontFamily: 'var(--font-serif-clock)' } as const;

function useNowTick(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function zonedHM(now: Date, offsetMins: number): { hh: string; mm: string; dateShort: string } {
  const d = new Date(now.getTime() + (offsetMins + now.getTimezoneOffset()) * 60_000);
  return {
    hh: String(d.getHours()).padStart(2, '0'),
    mm: String(d.getMinutes()).padStart(2, '0'),
    dateShort: d
      .toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })
      .toUpperCase()
      .replace(',', ''),
  };
}

function DicePips({ value, className = 'h-12 w-12' }: { value: number; className?: string }) {
  const map: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
  };
  const pips = map[Math.max(1, Math.min(6, value))] ?? map[5];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="20" fill="#F4F4F5" />
      {pips.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="9.5" fill="#18181B" />
      ))}
    </svg>
  );
}

function RedRingBadge({
  pct,
  icon,
  size = 86,
}: {
  pct: number;
  icon: React.ReactNode;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = size * 0.42;
  const circ = 2 * Math.PI * r;
  const angle = (clamped / 100) * 2 * Math.PI - Math.PI / 2;
  const dotX = size / 2 + Math.cos(angle) * r;
  const dotY = size / 2 + Math.sin(angle) * r;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#323236" strokeWidth="6" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={NOTHING_RED}
          strokeWidth="4.5"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - clamped / 100)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <circle cx={dotX} cy={dotY} r="3.5" fill="#FFFFFF" />
      </svg>
      <div
        className="absolute flex items-center justify-center rounded-full text-white"
        style={{ width: size * 0.56, height: size * 0.56, backgroundColor: NOTHING_RED }}
      >
        {icon}
      </div>
    </div>
  );
}

function HalfMoonIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M12 3a9 9 0 0 1 0 18V3z" fill="currentColor" />
    </svg>
  );
}

function AppPill({
  brand,
  label,
  compact,
  onClick,
}: {
  brand: string;
  label: string;
  compact: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full w-full items-center gap-2.5 rounded-full px-2 text-left text-white transition-transform active:scale-[0.97]"
      style={{ backgroundColor: NOTHING_DARK }}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-full text-white ${
          compact ? 'h-8 w-8' : 'h-12 w-12'
        }`}
        style={{ backgroundColor: NOTHING_RED }}
      >
        <BrandGlyph brand={brand} className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
      </span>
      <span
        className={`truncate pr-2 font-medium tracking-tight text-white/95 ${
          compact ? 'text-[11px]' : 'text-[15px]'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function TextInfoPill({
  label,
  compact,
  dot = true,
  onClick,
}: {
  label: string;
  compact: boolean;
  dot?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full w-full items-center justify-center rounded-full px-4 text-center text-white transition-transform active:scale-[0.97]"
      style={{ backgroundColor: NOTHING_DARK }}
    >
      <span
        className={`truncate font-semibold tracking-wide text-white ${
          compact ? 'text-[10.5px]' : 'text-[15px]'
        }`}
        style={dot ? FONT_DOT : undefined}
      >
        {label}
      </span>
    </button>
  );
}

function WatermarkPill({
  label,
  icon,
  compact,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  compact: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex h-full w-full items-center overflow-hidden rounded-full px-5 text-left text-white transition-transform active:scale-[0.97]"
      style={{ backgroundColor: NOTHING_DARK }}
    >
      <span className="pointer-events-none absolute -right-1 top-1/2 -translate-y-1/2 text-white/[0.14]">
        {icon}
      </span>
      <span
        className={`relative z-10 truncate font-medium text-white ${
          compact ? 'text-[11px]' : 'text-[15px]'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function WeekdayStrip({ activeIdx = 2, compact }: { activeIdx?: number; compact?: boolean }) {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  return (
    <div
      className={`flex items-center justify-center gap-1 tracking-[0.14em] ${
        compact ? 'text-[8px]' : 'text-[11px]'
      }`}
      style={FONT_DOT}
    >
      {days.map((d, i) => (
        <span key={i} style={{ color: i === activeIdx ? NOTHING_RED : '#E4E4E7' }}>
          {d}
        </span>
      ))}
    </div>
  );
}

function SoundModeIcon({ mode, className = 'h-4 w-4' }: { mode: SoundModeValue; className?: string }) {
  if (mode === 'mute') return <VolumeX className={className} />;
  if (mode === 'vibrate') return <Vibrate className={className} />;
  return <Volume2 className={className} />;
}

export function NothingWidgetReplica({
  design,
  size,
  thumbnail = false,
  onUpdate,
  onLaunchTarget,
}: NothingWidgetReplicaProps) {
  const now = useNowTick();
  const id = design.replicaId || design.id;
  const rs = design.replicaState || {};

  // Local interactive states (calculator, spin rotation)
  const [calc, setCalc] = useState<CalcState>(INITIAL_CALC_STATE);
  const [spinDeg, setSpinDeg] = useState(0);
  const [bottleDeg, setBottleDeg] = useState(0);

  const patchState = (patch: Record<string, string | number | boolean>) => {
    if (!onUpdate) return;
    onUpdate({
      ...design,
      replicaState: { ...(design.replicaState || {}), ...patch },
      updatedAt: Date.now(),
    });
  };

  const launch = (url?: string, pkg?: string, act?: string) => {
    if (thumbnail || !onLaunchTarget) return;
    onLaunchTarget(design, url, pkg, act);
  };

  const compact = thumbnail;
  const delhi = zonedHM(now, 330);
  const london = zonedHM(now, 0);
  const localHH = String(now.getHours()).padStart(2, '0');
  const localMM = String(now.getMinutes()).padStart(2, '0');
  const localH12 = String(now.getHours() % 12 || 12).padStart(2, '0');
  const localAmPm = now.getHours() >= 12 ? 'PM' : 'AM';
  const dayShort = now.toLocaleDateString('en-US', { weekday: 'short' });
  const weekdayLong = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dateFull = now.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const dateDayMonth = now
    .toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
    .toUpperCase();
  const dayNum = now.getDate();

  // Outer responsive wrapper size for Home Screen vs Thumbnail
  const boxClass = thumbnail
    ? 'h-full w-full flex items-center justify-center'
    : size === '1x1'
      ? 'h-[86px] w-[86px]'
      : size === '2x1'
        ? 'h-[78px] w-full max-w-[240px]'
        : size === '2x2'
          ? 'h-[172px] w-[172px]'
          : size === '3x2'
            ? 'h-[264px] w-[208px]'
            : size === '4x2'
              ? 'h-[132px] w-full'
              : 'h-[224px] w-full';

  const renderContent = () => {
    // 1. Device & System Pills (2x1)
    if (
      id === 'rep-free-storage' ||
      id === 'rep-data-usage' ||
      id === 'rep-speed-test' ||
      id === 'rep-android-version' ||
      id === 'rep-uptime' ||
      id === 'rep-your-name' ||
      id === 'rep-device-ip' ||
      id === 'rep-device-name'
    ) {
      return (
        <div className={thumbnail ? 'h-9 w-[88%]' : 'h-full w-full'}>
          <TextInfoPill
            label={String(rs.value || design.subtitle || design.title)}
            compact={compact}
            onClick={() => launch()}
          />
        </div>
      );
    }

    // 2. App Launch Pills (2x1)
    const appPillMap: Record<string, { brand: string; label: string }> = {
      'rep-app-youtube': { brand: 'youtube', label: 'YouTube' },
      'rep-app-chrome': { brand: 'chrome', label: 'Chrome' },
      'rep-app-google': { brand: 'google', label: 'Google' },
      'rep-app-playstore': { brand: 'playstore', label: 'Playstore' },
      'rep-app-gmail': { brand: 'gmail', label: 'Gmail' },
      'rep-app-photos': { brand: 'photos', label: 'Photos' },
      'rep-app-gemini': { brand: 'gemini', label: 'Gemini' },
      'rep-app-sheets': { brand: 'sheets', label: 'Sheets' },
      'rep-app-docs': { brand: 'docs', label: 'Docs' },
      'rep-app-maps': { brand: 'maps', label: 'Maps' },
      'rep-app-gpay': { brand: 'gpay', label: 'Gpay' },
    };
    if (appPillMap[id]) {
      const cfg = appPillMap[id];
      return (
        <div className={thumbnail ? 'h-10 w-[88%]' : 'h-full w-full'}>
          <AppPill brand={cfg.brand} label={cfg.label} compact={compact} onClick={() => launch()} />
        </div>
      );
    }

    // 3. Claude 1x1 circle
    if (id === 'rep-app-claude') {
      return (
        <button
          type="button"
          onClick={() => launch()}
          className={`flex items-center justify-center rounded-full text-white transition-transform active:scale-95 ${
            thumbnail ? 'h-12 w-12' : 'h-full w-full'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <BrandGlyph brand="claude" className={thumbnail ? 'h-6 w-6' : 'h-9 w-9'} />
        </button>
      );
    }

    // 4. Watermark Chat / Contact / Message Pills
    if (id === 'rep-whatsapp-chat') {
      return (
        <div className={thumbnail ? 'h-10 w-[88%]' : 'h-full w-full'}>
          <WatermarkPill label="Whatsapp" icon={<BrandGlyph brand="whatsapp" className={thumbnail ? 'h-9 w-9' : 'h-14 w-14'} />} compact={compact} onClick={() => launch()} />
        </div>
      );
    }
    if (id === 'rep-telegram-chat') {
      return (
        <div className={thumbnail ? 'h-10 w-[88%]' : 'h-full w-full'}>
          <WatermarkPill label="Telegram" icon={<BrandGlyph brand="telegram" className={thumbnail ? 'h-9 w-9' : 'h-14 w-14'} />} compact={compact} onClick={() => launch()} />
        </div>
      );
    }
    if (id === 'rep-contact-pill') {
      return (
        <div className={thumbnail ? 'h-10 w-[88%]' : 'h-full w-full'}>
          <WatermarkPill label="Contact" icon={<Phone className={thumbnail ? 'h-9 w-9' : 'h-14 w-14'} />} compact={compact} onClick={() => launch()} />
        </div>
      );
    }
    if (id === 'rep-message-pill') {
      return (
        <div className={thumbnail ? 'h-10 w-[88%]' : 'h-full w-full'}>
          <WatermarkPill label="Message" icon={<MessageCircle className={thumbnail ? 'h-9 w-9' : 'h-14 w-14'} />} compact={compact} onClick={() => launch()} />
        </div>
      );
    }

    // 5. Horizontal App Combos (4x2)
    if (id === 'rep-folder-horizontal' || id === 'rep-ai-app-combo' || id === 'rep-google-app-combo') {
      const icons =
        id === 'rep-folder-horizontal'
          ? [
              { b: 'facebook', name: 'Facebook', pkg: 'com.facebook.katana' },
              { b: 'photos', name: 'Photos', pkg: 'com.google.android.apps.photos' },
              { b: 'snapchat', name: 'Snapchat', pkg: 'com.snapchat.android' },
              { b: 'netflix', name: 'Netflix', pkg: 'com.netflix.mediaclient' },
              { b: 'discord', name: 'Discord', pkg: 'com.discord' },
              { b: 'google', name: 'Google', pkg: 'com.google.android.googlequicksearchbox' },
            ]
          : id === 'rep-ai-app-combo'
            ? [
                { b: 'openai', name: 'ChatGPT', url: 'https://chatgpt.com' },
                { b: 'perplexity', name: 'Perplexity', url: 'https://perplexity.ai' },
                { b: 'claude', name: 'Claude', url: 'https://claude.ai' },
                { b: 'gemini', name: 'Gemini', url: 'https://gemini.google.com' },
                { b: 'copilot', name: 'Copilot', url: 'https://copilot.microsoft.com' },
                { b: 'grok', name: 'Grok', url: 'https://grok.com' },
              ]
            : [
                { b: 'chrome', name: 'Chrome', pkg: 'com.android.chrome' },
                { b: 'gemini', name: 'Gemini', url: 'https://gemini.google.com' },
                { b: 'youtube', name: 'YouTube', pkg: 'com.google.android.youtube' },
                { b: 'photos', name: 'Photos', pkg: 'com.google.android.apps.photos' },
                { b: 'gmail', name: 'Gmail', pkg: 'com.google.android.gm' },
                { b: 'playstore', name: 'Play Store', pkg: 'com.android.vending' },
              ];
      return (
        <div
          className={`flex w-full items-center justify-between gap-1.5 rounded-full ${
            thumbnail ? 'px-2.5 py-2' : 'px-3.5 py-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          {icons.map((ic) => (
            <button
              key={ic.b}
              type="button"
              onClick={() => launch((ic as { url?: string }).url, (ic as { pkg?: string }).pkg)}
              title={ic.name}
              className={`flex shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-90 ${
                thumbnail ? 'h-7 w-7' : 'h-10 w-10'
              }`}
              style={{ backgroundColor: '#2E2E32' }}
            >
              <BrandGlyph brand={ic.b} className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
            </button>
          ))}
        </div>
      );
    }

    // 6. Calendar Search (4x2 row)
    if (id === 'rep-calendar-search') {
      return (
        <div className="flex w-full items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => launch('https://www.google.com')}
            className={`flex shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95 ${
              thumbnail ? 'h-10 w-10' : 'h-14 w-14'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            <BrandGlyph brand="google" className={thumbnail ? 'h-5 w-5' : 'h-6 w-6'} />
          </button>
          <button
            type="button"
            onClick={() => launch('https://calendar.google.com')}
            className={`flex flex-1 items-center justify-center rounded-full px-3 text-white ${
              thumbnail ? 'h-10 text-[9px]' : 'h-14 text-[14px]'
            }`}
            style={{ backgroundColor: NOTHING_DARK, ...FONT_DOT }}
          >
            {dayShort.toUpperCase()}, {now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()} {dayNum}
          </button>
          <button
            type="button"
            onClick={() => launch('https://gemini.google.com')}
            className={`flex shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95 ${
              thumbnail ? 'h-10 w-10' : 'h-14 w-14'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            <BrandGlyph brand="gemini" className={thumbnail ? 'h-5 w-5' : 'h-6 w-6'} />
          </button>
        </div>
      );
    }

    // 7. Search Bars (4x2 / 2x2)
    if (id === 'rep-search-bar') {
      return (
        <div
          className={`flex w-full items-center gap-2 rounded-full ${thumbnail ? 'p-1.5' : 'p-2.5'}`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <button
            type="button"
            onClick={() => launch('https://m.youtube.com')}
            className={`flex flex-1 items-center justify-center rounded-full font-medium text-white ${
              thumbnail ? 'h-8 text-[10px]' : 'h-12 text-[14px]'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            YouTube
          </button>
          {[
            { b: 'gemini', url: 'https://gemini.google.com' },
            { b: 'google', url: 'https://www.google.com' },
            { b: 'lens', url: 'https://lens.google.com' },
          ].map((item) => (
            <button
              key={item.b}
              type="button"
              onClick={() => launch(item.url)}
              className={`flex shrink-0 items-center justify-center rounded-full text-white ${
                thumbnail ? 'h-8 w-8' : 'h-12 w-12'
              }`}
              style={{ backgroundColor: '#2E2E32' }}
            >
              <BrandGlyph brand={item.b} className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
            </button>
          ))}
        </div>
      );
    }
    if (id === 'rep-google-search-bar') {
      return (
        <div className={`flex flex-col items-center justify-center gap-1.5 ${thumbnail ? 'w-[82%]' : 'h-full w-full p-2'}`}>
          <button
            type="button"
            onClick={() => launch('https://m.youtube.com')}
            className={`flex w-full items-center justify-center rounded-full font-semibold text-white ${
              thumbnail ? 'h-8 text-[10px]' : 'h-14 text-[15px]'
            }`}
            style={{ backgroundColor: NOTHING_RED, ...FONT_DOT }}
          >
            YouTube
          </button>
          <div className="flex w-full items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => launch('https://gemini.google.com')}
              className={`flex aspect-square flex-1 items-center justify-center rounded-full text-white ${thumbnail ? 'max-h-9' : ''}`}
              style={{ backgroundColor: NOTHING_DARK }}
            >
              <BrandGlyph brand="gemini" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
            <button
              type="button"
              onClick={() => launch('https://www.google.com')}
              className={`flex aspect-square flex-1 items-center justify-center rounded-full text-white ${thumbnail ? 'max-h-9' : ''}`}
              style={{ backgroundColor: NOTHING_DARK }}
            >
              <BrandGlyph brand="google" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
          </div>
        </div>
      );
    }
    if (id === 'rep-google-pill-search') {
      return (
        <div className={`flex flex-col items-center justify-center gap-1.5 ${thumbnail ? 'w-[82%]' : 'h-full w-full p-2'}`}>
          <div className="flex w-full items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => launch('https://lens.google.com')}
              className={`flex aspect-square flex-1 items-center justify-center rounded-full text-white ${thumbnail ? 'max-h-9' : ''}`}
              style={{ backgroundColor: NOTHING_DARK }}
            >
              <BrandGlyph brand="lens" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
            <button
              type="button"
              onClick={() => launch('https://gemini.google.com')}
              className={`flex aspect-square flex-1 items-center justify-center rounded-full text-white ${thumbnail ? 'max-h-9' : ''}`}
              style={{ backgroundColor: NOTHING_DARK }}
            >
              <BrandGlyph brand="gemini" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => launch('https://www.google.com')}
            className={`flex w-full items-center justify-center rounded-full font-medium text-white ${
              thumbnail ? 'h-8 text-[10px]' : 'h-14 text-[15px]'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            Google
          </button>
        </div>
      );
    }

    // 8. AI Combo 2 & 3 (2x2 clusters)
    if (id === 'rep-ai-combo-2') {
      const cells = [
        { b: 'grok', red: false, url: 'https://grok.com' },
        { b: 'claude', red: true, url: 'https://claude.ai' },
        { b: 'openai', red: true, url: 'https://chatgpt.com' },
        { b: 'perplexity', red: false, url: 'https://perplexity.ai' },
      ];
      return (
        <div className={`grid grid-cols-2 gap-1.5 ${thumbnail ? 'h-[72px] w-[72px]' : 'h-full w-full p-2'}`}>
          {cells.map((c) => (
            <button
              key={c.b}
              type="button"
              onClick={() => launch(c.url)}
              className="flex items-center justify-center rounded-full text-white transition-transform active:scale-95"
              style={{ backgroundColor: c.red ? NOTHING_RED : NOTHING_DARK }}
            >
              <BrandGlyph brand={c.b} className={thumbnail ? 'h-4 w-4' : 'h-7 w-7'} />
            </button>
          ))}
        </div>
      );
    }
    if (id === 'rep-ai-combo-3') {
      return (
        <div className={`grid grid-cols-2 gap-1.5 ${thumbnail ? 'h-[78px] w-[72px]' : 'h-full w-full p-2'}`}>
          <div className="flex flex-col justify-between rounded-full p-1" style={{ backgroundColor: NOTHING_DARK }}>
            <button type="button" onClick={() => launch('https://grok.com')} className="flex aspect-square items-center justify-center rounded-full text-white">
              <BrandGlyph brand="grok" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
            <button type="button" onClick={() => launch('https://gemini.google.com')} className="flex aspect-square items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_RED }}>
              <BrandGlyph brand="gemini" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
          </div>
          <div className="flex flex-col justify-between rounded-full p-1" style={{ backgroundColor: NOTHING_DARK }}>
            <button type="button" onClick={() => launch('https://chatgpt.com')} className="flex aspect-square items-center justify-center rounded-full text-white">
              <BrandGlyph brand="openai" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
            <button type="button" onClick={() => launch('https://claude.ai')} className="flex aspect-square items-center justify-center rounded-full text-white">
              <BrandGlyph brand="claude" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
          </div>
        </div>
      );
    }

    // 9. Alarm Widgets
    if (id === 'rep-alarm') {
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={thumbnail ? 'text-[8px]' : 'text-[12px]'} style={FONT_DOT}>ALARM</span>
          <span
            className={`leading-none font-bold tabular-nums ${thumbnail ? 'text-[22px]' : 'text-[44px]'}`}
            style={{ color: NOTHING_RED, ...FONT_SERIF }}
          >
            {String(rs.time || '02:30')}
          </span>
          <WeekdayStrip activeIdx={Number(rs.activeDay ?? 2)} compact={thumbnail} />
        </div>
      );
    }
    if (id === 'rep-alarm-round') {
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={thumbnail ? 'text-[8px]' : 'text-[12px]'} style={FONT_DOT}>
            {String(rs.time || '07:00 AM')}
          </span>
          <button
            type="button"
            onClick={() => launch(undefined, 'com.google.android.deskclock')}
            className={`flex items-center justify-center rounded-full text-white ${
              thumbnail ? 'h-7 w-7' : 'h-14 w-14'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            <BrandGlyph brand="alarm" className={thumbnail ? 'h-4 w-4' : 'h-7 w-7'} />
          </button>
          <WeekdayStrip activeIdx={Number(rs.activeDay ?? 2)} compact={thumbnail} />
        </div>
      );
    }
    if (id === 'rep-alarm-bar') {
      return (
        <div
          className={`flex w-full items-center justify-between rounded-full text-white ${
            thumbnail ? 'px-2 py-1.5' : 'px-3.5 py-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`flex shrink-0 items-center justify-center rounded-full text-white ${
                thumbnail ? 'h-7 w-7' : 'h-12 w-12'
              }`}
              style={{ backgroundColor: NOTHING_RED }}
            >
              <BrandGlyph brand="alarm" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </span>
            <span className={thumbnail ? 'text-[10px]' : 'text-[18px]'} style={FONT_DOT}>
              {String(rs.time || '07:00 AM')}
            </span>
          </div>
          <WeekdayStrip activeIdx={Number(rs.activeDay ?? 2)} compact={thumbnail} />
        </div>
      );
    }
    if (id === 'rep-alarm-oval') {
      return (
        <div
          className={`flex items-center gap-2.5 rounded-full text-white ${
            thumbnail ? 'h-10 w-[86%] px-2' : 'h-full w-full px-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span
            className={`flex shrink-0 items-center justify-center rounded-full text-white ${
              thumbnail ? 'h-7 w-7' : 'h-12 w-12'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            <BrandGlyph brand="alarm" className={thumbnail ? 'h-3.5 w-3.5' : 'h-6 w-6'} />
          </span>
          <div className="flex flex-col leading-none" style={FONT_DOT}>
            <span className={thumbnail ? 'text-[10px]' : 'text-[17px]'}>{String(rs.time || '07:00')}</span>
            <span className={`text-white/75 ${thumbnail ? 'text-[7px]' : 'text-[11px]'}`}>
              {String(rs.meridiem || 'AM')}
            </span>
          </div>
        </div>
      );
    }

    // 10. World Clocks (Split / Pill / Vertical / Dual)
    if (id === 'rep-world-clock-split') {
      return (
        <div className={`grid grid-cols-2 overflow-hidden rounded-[22px] ${thumbnail ? 'h-[76px] w-[106px]' : 'h-full w-full'}`}>
          <div className="flex flex-col items-center justify-between p-2.5 text-white" style={{ backgroundColor: NOTHING_DARK }}>
            <span className={`text-white/70 ${thumbnail ? 'text-[6px]' : 'text-[10px]'}`}>NEW DELHI</span>
            <span className={`font-bold tabular-nums leading-none ${thumbnail ? 'text-[15px]' : 'text-[28px]'}`} style={{ color: NOTHING_RED, ...FONT_SERIF }}>
              {delhi.hh}:{delhi.mm}
            </span>
            <span className={`text-white/60 ${thumbnail ? 'text-[5.5px]' : 'text-[9.5px]'}`}>{delhi.dateShort}</span>
          </div>
          <div className="flex flex-col items-center justify-between p-2.5 text-white" style={{ backgroundColor: NOTHING_RED }}>
            <span className={`text-white/85 ${thumbnail ? 'text-[6px]' : 'text-[10px]'}`}>LONDON</span>
            <span className={`font-bold tabular-nums leading-none ${thumbnail ? 'text-[15px]' : 'text-[28px]'}`} style={FONT_SERIF}>
              {london.hh}:{london.mm}
            </span>
            <span className={`text-white/80 ${thumbnail ? 'text-[5.5px]' : 'text-[9.5px]'}`}>{london.dateShort}</span>
          </div>
        </div>
      );
    }
    if (id === 'rep-world-clock-pill') {
      return (
        <div
          className={`grid w-full grid-cols-2 overflow-hidden rounded-full ${
            thumbnail ? 'h-10 max-w-[92%]' : 'h-[76px]'
          }`}
        >
          <div className="flex flex-col items-center justify-center text-white" style={{ backgroundColor: NOTHING_DARK }}>
            <span className={thumbnail ? 'text-[7px] text-white/75' : 'text-[11px] text-white/75'}>New Delhi</span>
            <span className={`tabular-nums ${thumbnail ? 'text-[10px]' : 'text-[17px]'}`} style={FONT_DOT}>
              {delhi.hh}:{delhi.mm}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-l-full text-white" style={{ backgroundColor: NOTHING_RED }}>
            <span className={thumbnail ? 'text-[7px] text-white/90' : 'text-[11px] text-white/90'}>London</span>
            <span className={`tabular-nums ${thumbnail ? 'text-[10px]' : 'text-[17px]'}`} style={FONT_DOT}>
              {london.hh}:{london.mm}
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-world-clock-vertical') {
      return (
        <div className={`grid grid-rows-2 overflow-hidden rounded-[22px] ${thumbnail ? 'h-[78px] w-[78px]' : 'h-full w-full'}`}>
          <div className="flex flex-col items-center justify-center text-white" style={{ backgroundColor: NOTHING_DARK }}>
            <span className={thumbnail ? 'text-[7px] text-white/75' : 'text-[12px] text-white/75'}>New Delhi</span>
            <span className={`tabular-nums ${thumbnail ? 'text-[11px]' : 'text-[22px]'}`} style={FONT_DOT}>
              {delhi.hh}:{delhi.mm}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-t-[18px] text-white" style={{ backgroundColor: NOTHING_RED }}>
            <span className={thumbnail ? 'text-[7px] text-white/90' : 'text-[12px] text-white/90'}>London</span>
            <span className={`tabular-nums ${thumbnail ? 'text-[11px]' : 'text-[22px]'}`} style={FONT_DOT}>
              {london.hh}:{london.mm}
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-world-clock-dual') {
      return (
        <div
          className={`flex flex-col justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2.5' : 'h-full w-full p-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`text-white/80 ${thumbnail ? 'text-[7px]' : 'text-[12px]'}`} style={FONT_DOT}>
            LONDON
          </span>
          <span className={`tabular-nums leading-none ${thumbnail ? 'text-[17px]' : 'text-[34px]'}`} style={FONT_DOT}>
            {london.hh}:{london.mm}
          </span>
        </div>
      );
    }

    // 11. Date & Calendar Widgets
    if (id === 'rep-date-long') {
      return (
        <div
          className={`flex w-full items-center justify-between rounded-full text-white ${
            thumbnail ? 'px-3 py-2' : 'px-6 py-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex flex-col leading-tight">
            <span className={`font-bold ${thumbnail ? 'text-[10px]' : 'text-[18px]'}`}>{dayShort}</span>
            <span className={`text-white/60 ${thumbnail ? 'text-[7.5px]' : 'text-[13px]'}`}>{dateFull}</span>
          </div>
          <span
            className={`rounded-full font-semibold tabular-nums text-white ${
              thumbnail ? 'px-2.5 py-1 text-[9px]' : 'px-5 py-2 text-[18px]'
            }`}
            style={{ backgroundColor: NOTHING_RED, ...FONT_DOT }}
          >
            {localHH}:{localMM}
          </span>
        </div>
      );
    }
    if (id === 'rep-date-greeting') {
      const wd = weekdayLong.toUpperCase();
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-[22px] text-white overflow-hidden ${
            thumbnail ? 'h-[78px] w-[78px] p-1.5' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={thumbnail ? 'text-[6.5px] tracking-wider' : 'text-[10px] tracking-wider'} style={FONT_DOT}>
            HAVE A GOOD
          </span>
          <div className={`flex flex-col items-center leading-[0.86] ${thumbnail ? 'text-[9.5px]' : 'text-[19px]'}`} style={FONT_DOT}>
            <span className="text-white/15">{wd}</span>
            <span style={{ color: NOTHING_RED }}>{wd}</span>
            <span className="text-white/25">{wd}</span>
          </div>
          <span className={thumbnail ? 'text-[7px]' : 'text-[11px]'} style={FONT_DOT}>
            {localH12}:{localMM} {localAmPm}
          </span>
        </div>
      );
    }
    if (id === 'rep-date-time-pill') {
      return (
        <div className={`grid grid-cols-2 gap-1.5 ${thumbnail ? 'h-[78px] w-[72px]' : 'h-full w-full p-2'}`}>
          <div
            className="flex flex-col items-center justify-center rounded-full leading-tight text-white"
            style={{ backgroundColor: NOTHING_RED, ...FONT_DOT }}
          >
            <span className={thumbnail ? 'text-[15px]' : 'text-[30px]'}>{localHH}</span>
            <span className={thumbnail ? 'text-[15px]' : 'text-[30px]'}>{localMM}</span>
          </div>
          <div className="flex flex-col justify-between gap-1.5">
            <div className="flex aspect-square items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_DARK, ...FONT_DOT }}>
              <span className={thumbnail ? 'text-[9px]' : 'text-[16px]'}>{dayShort.toUpperCase()}</span>
            </div>
            <div className="flex aspect-square items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_DARK, ...FONT_DOT }}>
              <span className={thumbnail ? 'text-[11px]' : 'text-[20px]'}>{dayNum}</span>
            </div>
          </div>
        </div>
      );
    }
    if (id === 'rep-date-time-block') {
      return (
        <div className={`flex flex-col gap-1.5 ${thumbnail ? 'h-[78px] w-[78px]' : 'h-full w-full p-2'}`}>
          <div className="grid flex-1 grid-cols-2 gap-1.5">
            <div className="flex items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_DARK, ...FONT_DOT }}>
              <span className={thumbnail ? 'text-[12px]' : 'text-[24px]'}>{localHH}</span>
            </div>
            <div className="flex items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_DARK, ...FONT_DOT }}>
              <span className={thumbnail ? 'text-[12px]' : 'text-[24px]'}>{localMM}</span>
            </div>
          </div>
          <div
            className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-8 text-[10px]' : 'h-16 text-[20px]'}`}
            style={{ backgroundColor: NOTHING_RED, ...FONT_DOT }}
          >
            {dateDayMonth}
          </div>
        </div>
      );
    }
    if (id === 'rep-calendar-month-2') {
      const cal = getMonthCalendarMatrix(now);
      const slots: (number | null)[] = [
        ...Array.from({ length: cal.firstWeekday }, () => null),
        ...Array.from({ length: cal.daysInMonth }, (_, i) => i + 1),
      ];
      return (
        <div className={`grid w-full grid-cols-2 overflow-hidden rounded-[22px] ${thumbnail ? 'h-[80px] max-w-[144px]' : 'h-full'}`}>
          <div className="flex flex-col items-center justify-center text-white" style={{ backgroundColor: NOTHING_RED }}>
            <span className={`font-bold leading-none tabular-nums ${thumbnail ? 'text-[26px]' : 'text-[52px]'}`}>
              {cal.dayNum}
            </span>
            <span className={`mt-1 tracking-wider ${thumbnail ? 'text-[6.5px]' : 'text-[11px]'}`}>
              {cal.weekday}
            </span>
          </div>
          <div className={`flex flex-col justify-center text-white ${thumbnail ? 'gap-0.5 p-1.5' : 'gap-0.5 p-2'}`} style={{ backgroundColor: NOTHING_DARK }}>
            <span className={`text-center tracking-widest ${thumbnail ? 'text-[5.5px]' : 'text-[9.5px]'}`} style={FONT_DOT}>
              {cal.monthLabel}
            </span>
            <div className={`grid grid-cols-7 text-center font-mono leading-tight ${thumbnail ? 'gap-[0.5px] text-[4.5px]' : 'gap-px text-[7.5px]'}`}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i} className="text-white/45">{d}</span>
              ))}
              {slots.map((n, i) => (
                <span
                  key={i}
                  className={`flex items-center justify-center rounded-sm ${n === cal.dayNum ? 'font-bold text-white' : n ? 'text-white/80' : ''}`}
                  style={n === cal.dayNum ? { backgroundColor: NOTHING_RED } : undefined}
                >
                  {n ?? ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 12. Countdowns (Day / Month / Year)
    if (id === 'rep-day-countdown') {
      const info = getDayCountdownInfo(now);
      return (
        <div
          className={`flex flex-col justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex items-start justify-between">
            <span className={`font-bold ${thumbnail ? 'text-[8px]' : 'text-[12px]'}`} style={{ color: NOTHING_RED, ...FONT_DOT }}>
              DAY
            </span>
            <div className="flex flex-col items-end leading-none">
              <span className={`tabular-nums ${thumbnail ? 'text-[7px]' : 'text-[12px]'}`} style={FONT_DOT}>
                {info.hoursLeft}H {info.minsLeft}M
              </span>
              <span className={`text-white/45 ${thumbnail ? 'text-[4.5px]' : 'text-[8px]'}`}>REMAINING</span>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="aspect-square rounded-full"
                style={{
                  backgroundColor:
                    i < info.elapsedSlots
                      ? '#FFFFFF'
                      : i === info.elapsedSlots
                        ? NOTHING_RED
                        : '#3A3A3E',
                }}
              />
            ))}
          </div>
        </div>
      );
    }
    if (id === 'rep-month-countdown') {
      const info = getMonthCountdownInfo(now);
      return (
        <div
          className={`flex flex-col justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex items-start justify-between">
            <span className={`font-bold ${thumbnail ? 'text-[7.5px]' : 'text-[11px]'}`} style={{ color: NOTHING_RED, ...FONT_DOT }}>
              MONTH
            </span>
            <div className="flex flex-col items-end leading-none">
              <span className={`tabular-nums ${thumbnail ? 'text-[8px]' : 'text-[13px]'}`} style={FONT_DOT}>
                {info.daysLeft}
              </span>
              <span className={`text-white/45 ${thumbnail ? 'text-[4px]' : 'text-[7px]'}`}>DAYS LEFT</span>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: info.daysInMonth }).map((_, i) => (
              <span
                key={i}
                className="aspect-square rounded-full"
                style={{
                  backgroundColor:
                    i + 1 < info.currentDay
                      ? '#FFFFFF'
                      : i + 1 === info.currentDay
                        ? NOTHING_RED
                        : '#3A3A3E',
                }}
              />
            ))}
          </div>
        </div>
      );
    }
    if (id === 'rep-year-countdown') {
      const info = getYearCountdownInfo(now);
      const count = 210; // Crisp visual 30x7 matrix representing the full year ratio
      const elapsedDots = Math.round((info.dayOfYear / info.totalDays) * count);
      return (
        <div
          className={`flex w-full flex-col justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] p-2' : 'h-full p-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex items-start justify-between">
            <span className={`font-bold ${thumbnail ? 'text-[8px]' : 'text-[13px]'}`} style={{ color: NOTHING_RED, ...FONT_DOT }}>
              YEAR {info.year}
            </span>
            <div className="flex flex-col items-end leading-none">
              <span className={`tabular-nums ${thumbnail ? 'text-[8px]' : 'text-[14px]'}`} style={FONT_DOT}>
                {info.daysLeft}
              </span>
              <span className={`text-white/45 ${thumbnail ? 'text-[4.5px]' : 'text-[7.5px]'}`}>DAYS REMAINING</span>
            </div>
          </div>
          <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-[1.5px]">
            {Array.from({ length: count }).map((_, i) => (
              <span
                key={i}
                className="aspect-square rounded-full"
                style={{
                  backgroundColor:
                    i < elapsedDots
                      ? '#FFFFFF'
                      : i === elapsedDots
                        ? NOTHING_RED
                        : '#3A3A3E',
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    // 13. Weather, UV, AQI, Moon
    if (id === 'rep-weather-oval') {
      return (
        <div
          className={`flex items-center gap-2 rounded-full text-white ${
            thumbnail ? 'h-10 w-[86%] px-2' : 'h-full w-full px-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span
            className={`flex shrink-0 items-center justify-center rounded-full ${
              thumbnail ? 'h-7 w-7' : 'h-12 w-12'
            }`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            <DotSunIcon className={thumbnail ? 'h-4 w-4' : 'h-7 w-7'} />
          </span>
          <div className="flex flex-col leading-none">
            <span className={`font-bold tabular-nums ${thumbnail ? 'text-[10px]' : 'text-[18px]'}`} style={FONT_DOT}>
              {String(rs.temp || '24°')}
            </span>
            <span className={`text-white/75 ${thumbnail ? 'text-[6.5px]' : 'text-[10px]'}`}>
              {String(rs.city || 'NEW YORK')}
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-moonset' || id === 'rep-moonrise') {
      return (
        <div
          className={`flex items-center gap-2 rounded-full text-white ${
            thumbnail ? 'h-10 w-[86%] px-2' : 'h-full w-full px-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span
            className={`flex shrink-0 items-center justify-center rounded-full ${
              thumbnail ? 'h-7 w-7' : 'h-12 w-12'
            }`}
            style={{ backgroundColor: '#2E2E32' }}
          >
            <DotMoonIcon className={thumbnail ? 'h-4 w-4' : 'h-7 w-7'} />
          </span>
          <div className="flex flex-col leading-none">
            <span className={`tabular-nums ${thumbnail ? 'text-[9.5px]' : 'text-[16px]'}`} style={FONT_DOT}>
              {String(rs.time || (id === 'rep-moonset' ? '3:40' : '4:30'))}
            </span>
            <span className={`text-white/65 ${thumbnail ? 'text-[6px]' : 'text-[10px]'}`}>
              {String(rs.label || (id === 'rep-moonset' ? 'MOONSET' : 'MOONRISE'))}
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-uv-index' || id === 'rep-air-quality') {
      const level = Number(rs.level ?? 2);
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={thumbnail ? 'text-[8px]' : 'text-[12px]'} style={FONT_DOT}>
            {id === 'rep-uv-index' ? 'UV Index' : 'Air Quality'}
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className={`rounded-full ${thumbnail ? 'h-1 w-1' : 'h-2 w-2'}`}
                style={{ backgroundColor: i < level ? NOTHING_RED : '#4A4A4F' }}
              />
            ))}
          </div>
          <div className="flex flex-col items-center leading-tight">
            <span className={`tabular-nums ${thumbnail ? 'text-[11px]' : 'text-[22px]'}`} style={FONT_DOT}>
              {String(rs.value || (id === 'rep-uv-index' ? '02' : '75'))}
            </span>
            <span className={`text-white/50 ${thumbnail ? 'text-[5.5px]' : 'text-[9px]'}`}>
              {String(rs.label || (id === 'rep-uv-index' ? 'LOW LEVEL' : 'MODERATE'))}
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-weather-3day') {
      return (
        <div
          className={`flex flex-col justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex items-center justify-between">
            <div className="flex flex-col leading-none">
              <span className={`text-white/75 ${thumbnail ? 'text-[6px]' : 'text-[10px]'}`}>
                {String(rs.city || 'New York')}
              </span>
              <span className={`font-bold tabular-nums ${thumbnail ? 'text-[14px]' : 'text-[28px]'}`} style={{ color: NOTHING_RED, ...FONT_DOT }}>
                {String(rs.temp || '28°')}
              </span>
            </div>
            <DotSunIcon className={thumbnail ? 'h-6 w-6' : 'h-11 w-11'} />
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              { d: 'SAT', t: '27°' },
              { d: 'SUN', t: '28°' },
              { d: 'MON', t: '28°' },
            ].map((f) => (
              <div
                key={f.d}
                className="flex flex-col items-center rounded-xl py-1"
                style={{ backgroundColor: NOTHING_SURFACE }}
              >
                <span className={`text-white/60 ${thumbnail ? 'text-[4.5px]' : 'text-[8px]'}`}>{f.d}</span>
                <span className={`font-bold tabular-nums ${thumbnail ? 'text-[7px]' : 'text-[12px]'}`}>{f.t}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    if (id === 'rep-weather-details') {
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-full text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2.5' : 'h-full w-full p-5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`tabular-nums ${thumbnail ? 'text-[8px]' : 'text-[13px]'}`} style={FONT_DOT}>
            {String(rs.temp || '18°')}
          </span>
          <DotSunIcon className={thumbnail ? 'h-7 w-7' : 'h-14 w-14'} />
          <span className={`text-white/75 tabular-nums ${thumbnail ? 'text-[6px]' : 'text-[11px]'}`}>
            H:{String(rs.high || '24°')} L:{String(rs.low || '16°')}
          </span>
        </div>
      );
    }

    // 14. Battery, Earbuds, Screen Time & Device Dashboards
    if (id === 'rep-battery-oval') {
      return (
        <div className={thumbnail ? 'h-10 w-[84%]' : 'h-20 w-full'}>
          <TextInfoPill label={`${Number(rs.pct ?? 75)} %`} compact={compact} />
        </div>
      );
    }
    if (id === 'rep-battery-ring') {
      const pct = Number(rs.pct ?? 75);
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`text-white/60 ${thumbnail ? 'text-[6px]' : 'text-[10px]'}`}>
            {String(rs.status || 'Standard Level')}
          </span>
          <RedRingBadge pct={pct} size={thumbnail ? 40 : 88} icon={<Zap className={thumbnail ? 'h-3.5 w-3.5' : 'h-6 w-6'} fill="currentColor" />} />
          <span className={`font-semibold tabular-nums ${thumbnail ? 'text-[9px]' : 'text-[14px]'}`}>{pct}%</span>
        </div>
      );
    }
    if (id === 'rep-earbuds-oval') {
      return (
        <div
          className={`flex items-center gap-2 rounded-full text-white ${
            thumbnail ? 'h-10 w-[82%] px-2' : 'h-20 w-full px-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`flex shrink-0 items-center justify-center rounded-full text-white ${thumbnail ? 'h-7 w-7' : 'h-12 w-12'}`} style={{ backgroundColor: NOTHING_RED }}>
            <BrandGlyph brand="earbuds" className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
          </span>
          <span className={`tabular-nums ${thumbnail ? 'text-[10px]' : 'text-[18px]'}`} style={FONT_DOT}>
            {Number(rs.pct ?? 75)}%
          </span>
        </div>
      );
    }
    if (id === 'rep-earbuds-oval-name') {
      return (
        <div
          className={`flex items-center gap-2 rounded-full text-white ${
            thumbnail ? 'h-10 w-[86%] px-2.5' : 'h-20 w-full px-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <BrandGlyph brand="earbuds" className={thumbnail ? 'h-4 w-4 text-white' : 'h-7 w-7 text-white'} />
          <div className="flex flex-col leading-tight">
            <span className={thumbnail ? 'text-[6.5px] text-white/85' : 'text-[12px] text-white/85'}>
              {String(rs.name || 'Earbuds Name')}
            </span>
            <span className={`tabular-nums ${thumbnail ? 'text-[8px]' : 'text-[14px]'}`} style={FONT_DOT}>
              {Number(rs.pct ?? 75)}%
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-screen-time-oval') {
      return (
        <div
          className={`flex items-center gap-2 rounded-full text-white ${
            thumbnail ? 'h-10 w-[86%] px-2.5' : 'h-20 w-full px-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <Smartphone className={thumbnail ? 'h-4 w-4 text-white/80' : 'h-6 w-6 text-white/80'} />
          <div className="flex flex-col leading-tight">
            <span className={thumbnail ? 'text-[6px] text-white/70' : 'text-[11px] text-white/70'}>Screen Time</span>
            <span className={`tabular-nums ${thumbnail ? 'text-[8px]' : 'text-[14px]'}`} style={FONT_DOT}>
              {String(rs.time || '1h30m')}
            </span>
          </div>
        </div>
      );
    }
    if (id === 'rep-earbuds-dark') {
      return (
        <div
          className={`flex flex-col items-center justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`text-white/55 ${thumbnail ? 'text-[5.5px]' : 'text-[9.5px]'}`}>No Buds Found</span>
          <EarbudsGraphic className={thumbnail ? 'h-9 w-14' : 'h-20 w-28'} />
          <span className={`tracking-widest ${thumbnail ? 'text-[6.5px]' : 'text-[11px]'}`} style={FONT_DOT}>
            CONNECT
          </span>
        </div>
      );
    }
    if (id === 'rep-device-all-info') {
      return (
        <div
          className={`flex w-full flex-col gap-1.5 rounded-[20px] ${thumbnail ? 'p-2' : 'p-3'}`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex gap-1.5">
            <span className={`flex-[4] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>Android 16</span>
            <span className={`flex-[6] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: NOTHING_RED }}>RAM: 5.7/12 GB</span>
          </div>
          <div className="flex gap-1.5">
            <span className={`flex-1 truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>Device Name</span>
            <span className={`flex-1 truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>Device IP</span>
          </div>
          <div className="flex gap-1.5">
            <span className={`flex-[6] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: NOTHING_RED }}>Storage: 72.4/256 GB</span>
            <span className={`flex-[4] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>Uptime</span>
          </div>
        </div>
      );
    }
    if (id === 'rep-all-info') {
      return (
        <div
          className={`flex w-full flex-col gap-1.5 rounded-[20px] ${thumbnail ? 'p-2' : 'p-3'}`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex gap-1.5">
            <span className={`flex-[4] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>{localH12}:{localMM} {localAmPm}</span>
            <span className={`flex-[6] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5.5px]' : 'py-1.5 text-[10px]'}`} style={{ backgroundColor: NOTHING_RED }}>Your Name</span>
          </div>
          <div className="flex gap-1.5">
            <span className={`flex-1 truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5px]' : 'py-1.5 text-[9.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>{weekdayLong}</span>
            <span className={`flex-1 truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5px]' : 'py-1.5 text-[9.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>Battery 75%</span>
            <span className={`flex-1 truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5px]' : 'py-1.5 text-[9.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>New York</span>
          </div>
          <div className="flex gap-1.5">
            <span className={`flex-[4] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5px]' : 'py-1.5 text-[9.5px]'}`} style={{ backgroundColor: NOTHING_SURFACE }}>{now.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</span>
            <span className={`flex-[6] truncate rounded-full text-center text-white ${thumbnail ? 'py-1 text-[5px]' : 'py-1.5 text-[9.5px]'}`} style={{ backgroundColor: NOTHING_RED }}>Sunny, Feels like 26°</span>
          </div>
        </div>
      );
    }

    // 15. Contacts
    if (id === 'rep-contact-card') {
      return (
        <div
          className={`relative flex flex-col items-center justify-between overflow-hidden rounded-[22px] text-white ${
            thumbnail ? 'h-[86px] w-[86px] p-1.5' : 'h-full w-full p-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`max-w-full truncate font-medium text-white/90 ${thumbnail ? 'text-[6px] leading-tight' : 'text-[11px]'}`}>
            {String(rs.name || 'Contact Name')}
          </span>
          <div className={`shrink-0 overflow-hidden rounded-full ${thumbnail ? 'h-9 w-9' : 'h-24 w-24'}`}>
            <IllustratedAvatar variant={0} bg={NOTHING_DARK} shirtColor="#3F3F46" />
          </div>
          <div className="flex w-full shrink-0 items-center justify-between px-1">
            <button type="button" onClick={() => launch('tel:')} className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-4 w-4' : 'h-9 w-9'}`} style={{ backgroundColor: NOTHING_RED }}>
              <Phone className={thumbnail ? 'h-2 w-2' : 'h-4 w-4'} />
            </button>
            <button type="button" onClick={() => launch('sms:')} className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-4 w-4' : 'h-9 w-9'}`} style={{ backgroundColor: NOTHING_RED }}>
              <MessageCircle className={thumbnail ? 'h-2 w-2' : 'h-4 w-4'} />
            </button>
          </div>
        </div>
      );
    }
    if (id === 'rep-contact-photo') {
      return (
        <div className={`grid grid-cols-2 items-center gap-1.5 ${thumbnail ? 'h-[82px] w-[82px]' : 'h-full w-full p-2'}`}>
          <div className="aspect-square w-full overflow-hidden rounded-full">
            <IllustratedAvatar variant={1} bg={NOTHING_DARK} shirtColor={NOTHING_RED} />
          </div>
          <div className="flex h-full flex-col gap-1.5">
            <button type="button" onClick={() => launch('sms:')} className="flex flex-1 items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_DARK }}>
              <MessageCircle className={thumbnail ? 'h-3.5 w-3.5' : 'h-6 w-6'} />
            </button>
            <button type="button" onClick={() => launch('tel:')} className="flex flex-1 items-center justify-center rounded-full text-white" style={{ backgroundColor: NOTHING_RED }}>
              <Phone className={thumbnail ? 'h-3.5 w-3.5' : 'h-6 w-6'} />
            </button>
          </div>
        </div>
      );
    }
    if (id === 'rep-contact-grid') {
      return (
        <div className={`grid grid-cols-2 gap-1.5 rounded-[22px] ${thumbnail ? 'h-[78px] w-[78px] p-1.5' : 'h-full w-full p-3'}`} style={{ backgroundColor: NOTHING_DARK }}>
          {([2, 1, 3, 0] as const).map((v) => (
            <button key={v} type="button" onClick={() => launch('tel:')} className="overflow-hidden rounded-full transition-transform active:scale-95">
              <IllustratedAvatar variant={v} bg="#2E2E32" shirtColor={NOTHING_RED} />
            </button>
          ))}
        </div>
      );
    }
    if (id === 'rep-contact-photo-round' || id === 'rep-message-photo') {
      return (
        <button
          type="button"
          onClick={() => launch(id === 'rep-contact-photo-round' ? 'tel:' : 'sms:')}
          className={`overflow-hidden rounded-full transition-transform active:scale-95 ${
            thumbnail ? 'h-12 w-12' : 'h-full w-full'
          }`}
        >
          <IllustratedAvatar variant={id === 'rep-contact-photo-round' ? 0 : 1} bg="#2E2E32" shirtColor="#71717A" />
        </button>
      );
    }

    // 16. Controls: Sound Mode, Dark Mode, Music
    if (id === 'rep-dark-mode-1x1' || id === 'rep-dark-mode-2x1' || id === 'rep-dark-mode-2x2') {
      const isDark = Boolean(rs.dark);
      const toggle = () => patchState({ dark: !isDark });
      if (id === 'rep-dark-mode-1x1') {
        return (
          <button
            type="button"
            onClick={toggle}
            className={`flex items-center justify-center rounded-full text-white transition-transform active:scale-95 ${
              thumbnail ? 'h-12 w-12' : 'h-full w-full'
            }`}
            style={{ backgroundColor: NOTHING_DARK }}
          >
            <HalfMoonIcon className={thumbnail ? 'h-5 w-5' : 'h-9 w-9'} />
          </button>
        );
      }
      if (id === 'rep-dark-mode-2x1') {
        return (
          <button
            type="button"
            onClick={toggle}
            className={`flex items-center gap-2 rounded-full text-white transition-transform active:scale-95 ${
              thumbnail ? 'h-10 w-[86%] px-3' : 'h-full w-full px-5'
            }`}
            style={{ backgroundColor: NOTHING_DARK }}
          >
            <HalfMoonIcon className={thumbnail ? 'h-4 w-4 shrink-0' : 'h-6 w-6 shrink-0'} />
            <span className={`truncate font-medium ${thumbnail ? 'text-[9.5px]' : 'text-[14px]'}`}>
              {isDark ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>
        );
      }
      return (
        <button
          type="button"
          onClick={toggle}
          className={`flex flex-col items-center justify-center gap-2 rounded-[22px] text-white transition-transform active:scale-95 ${
            thumbnail ? 'h-[78px] w-[78px]' : 'h-full w-full'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <HalfMoonIcon className={thumbnail ? 'h-5 w-5' : 'h-9 w-9'} />
          <span className={thumbnail ? 'text-[7.5px]' : 'text-[13px]'}>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
        </button>
      );
    }

    if (id === 'rep-sound-ring') {
      const mode = (rs.mode as SoundModeValue) || 'ring';
      return (
        <button
          type="button"
          onClick={() => patchState({ mode: cycleSoundMode(mode) })}
          className={`flex items-center gap-2 rounded-full text-white transition-transform active:scale-95 ${
            thumbnail ? 'h-10 w-[84%] px-3' : 'h-20 w-full px-5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <SoundModeIcon mode={mode} className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
          <span className={`capitalize ${thumbnail ? 'text-[10px]' : 'text-[15px]'}`}>{mode}</span>
        </button>
      );
    }
    if (id === 'rep-sound-mode') {
      const mode = (rs.mode as SoundModeValue) || 'vibrate';
      return (
        <button
          type="button"
          onClick={() => patchState({ mode: cycleSoundMode(mode) })}
          className={`flex items-center justify-between rounded-full text-zinc-900 ${
            thumbnail ? 'h-10 w-[82%] px-3' : 'h-full w-full px-5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          {(['mute', 'vibrate', 'ring'] as SoundModeValue[]).map((m) =>
            m === mode ? (
              <span key={m} className={`flex items-center justify-center rounded-full bg-white text-zinc-900 ${thumbnail ? 'h-7 w-7' : 'h-12 w-12'}`}>
                <SoundModeIcon mode={m} className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
              </span>
            ) : (
              <span key={m} className="h-1.5 w-1.5 rounded-full bg-white/30" />
            )
          )}
        </button>
      );
    }
    if (id === 'rep-sound-mode-round') {
      const mode = (rs.mode as SoundModeValue) || 'vibrate';
      return (
        <button
          type="button"
          onClick={() => patchState({ mode: cycleSoundMode(mode) })}
          className={`flex flex-col items-center justify-between rounded-full text-zinc-900 ${
            thumbnail ? 'h-[82px] w-10 py-2.5' : 'h-40 w-16 py-4'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          {(['mute', 'vibrate', 'ring'] as SoundModeValue[]).map((m) =>
            m === mode ? (
              <span key={m} className={`flex items-center justify-center rounded-full bg-white text-zinc-900 ${thumbnail ? 'h-7 w-7' : 'h-12 w-12'}`}>
                <SoundModeIcon mode={m} className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
              </span>
            ) : (
              <span key={m} className="h-1.5 w-1.5 rounded-full bg-white/30" />
            )
          )}
        </button>
      );
    }
    if (id === 'rep-sound-mode-square') {
      const mode = (rs.mode as SoundModeValue) || 'mute';
      return (
        <div className={`grid grid-cols-2 gap-1.5 ${thumbnail ? 'h-[78px] w-[72px]' : 'h-full w-full p-2'}`}>
          <button
            type="button"
            onClick={() => patchState({ mode: 'mute' })}
            className="flex items-center justify-center rounded-full text-white transition-colors"
            style={{ backgroundColor: mode === 'mute' ? NOTHING_RED : NOTHING_DARK }}
          >
            <VolumeX className={thumbnail ? 'h-4 w-4' : 'h-7 w-7'} />
          </button>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => patchState({ mode: 'vibrate' })}
              className="flex flex-1 items-center justify-center rounded-full text-white transition-colors"
              style={{ backgroundColor: mode === 'vibrate' ? NOTHING_RED : NOTHING_DARK }}
            >
              <Vibrate className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
            <button
              type="button"
              onClick={() => patchState({ mode: 'ring' })}
              className="flex flex-1 items-center justify-center rounded-full text-white transition-colors"
              style={{ backgroundColor: mode === 'ring' ? NOTHING_RED : NOTHING_DARK }}
            >
              <Volume2 className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} />
            </button>
          </div>
        </div>
      );
    }

    if (id === 'rep-music-bar') {
      const playing = Boolean(rs.playing);
      const vol = Number(rs.volume ?? 64);
      return (
        <div className={`flex w-full items-center justify-center gap-1.5 ${thumbnail ? 'px-1' : 'px-2'}`}>
          <div className={`relative flex flex-[1.3] overflow-hidden rounded-full ${thumbnail ? 'h-10' : 'h-16'}`} style={{ backgroundColor: NOTHING_DARK }}>
            <div className="h-full transition-all" style={{ width: `${vol}%`, backgroundColor: NOTHING_RED }} />
            <button type="button" onClick={() => patchState({ volume: Math.max(0, vol - 12) })} className="absolute inset-y-0 left-0 flex w-1/2 items-center justify-start pl-3 font-bold text-white">−</button>
            <button type="button" onClick={() => patchState({ volume: Math.min(100, vol + 12) })} className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-end pr-3 font-bold text-white">+</button>
          </div>
          <button
            type="button"
            onClick={() => patchState({ playing: !playing })}
            className={`flex shrink-0 items-center justify-center rounded-full text-white ${thumbnail ? 'h-10 w-10' : 'h-16 w-16'}`}
            style={{ backgroundColor: NOTHING_RED }}
          >
            {playing ? <Pause className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} fill="currentColor" /> : <Play className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'} fill="currentColor" />}
          </button>
          <div className={`flex flex-1 items-center justify-around rounded-full text-white ${thumbnail ? 'h-10' : 'h-16'}`} style={{ backgroundColor: NOTHING_DARK }}>
            <SkipBack className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} fill="currentColor" />
            <span className="h-4 w-px bg-white/20" />
            <SkipForward className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} fill="currentColor" />
          </div>
        </div>
      );
    }
    if (id === 'rep-music-player') {
      const playing = Boolean(rs.playing);
      const vol = Number(rs.volume ?? 68);
      return (
        <div className={`flex flex-col justify-center gap-1.5 ${thumbnail ? 'w-[86%]' : 'h-full w-full p-2'}`}>
          <div className="flex items-center gap-1.5">
            <div className={`shrink-0 overflow-hidden rounded-full ${thumbnail ? 'h-9 w-9' : 'h-14 w-14'}`}>
              <IllustratedAvatar variant={1} bg="#3F3F46" shirtColor={NOTHING_RED} />
            </div>
            <div className={`relative flex flex-1 overflow-hidden rounded-full ${thumbnail ? 'h-9' : 'h-14'}`} style={{ backgroundColor: NOTHING_DARK }}>
              <div className="h-full transition-all" style={{ width: `${vol}%`, backgroundColor: NOTHING_RED }} />
              <button type="button" onClick={() => patchState({ volume: Math.max(0, vol - 12) })} className="absolute inset-y-0 left-0 flex w-1/2 items-center pl-2.5 text-white">−</button>
              <button type="button" onClick={() => patchState({ volume: Math.min(100, vol + 12) })} className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-end pr-2.5 text-white">+</button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" onClick={() => launch()} className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-8' : 'h-14'}`} style={{ backgroundColor: NOTHING_DARK }}>
              <SkipBack className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} fill="currentColor" />
            </button>
            <button type="button" onClick={() => launch()} className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-8' : 'h-14'}`} style={{ backgroundColor: NOTHING_DARK }}>
              <SkipForward className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} fill="currentColor" />
            </button>
            <button type="button" onClick={() => patchState({ playing: !playing })} className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-8' : 'h-14'}`} style={{ backgroundColor: NOTHING_RED }}>
              {playing ? <Pause className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} fill="currentColor" /> : <Play className={thumbnail ? 'h-3.5 w-3.5' : 'h-5 w-5'} fill="currentColor" />}
            </button>
          </div>
        </div>
      );
    }

    // 17. Tap Counters, Dice, Fidget Spinner, Spin Bottle
    if (id === 'rep-tap-counter-vertical') {
      const count = Number(rs.count ?? 85);
      const pct = Math.max(8, Math.min(100, count % 101));
      const str = String(count).padStart(2, '0');
      return (
        <button
          type="button"
          onClick={() => patchState({ count: count + 1 })}
          className={`relative flex flex-col items-center justify-end overflow-hidden rounded-full text-white ${
            thumbnail ? 'h-[82px] w-10' : 'h-full w-24'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="absolute inset-x-0 bottom-0 transition-all" style={{ height: `${pct}%`, backgroundColor: NOTHING_RED }} />
          <div className={`relative z-10 flex flex-col items-center pb-3 leading-none ${thumbnail ? 'text-[10px]' : 'text-[20px]'}`} style={FONT_DOT}>
            {str.split('').map((ch, i) => <span key={i}>{ch}</span>)}
          </div>
        </button>
      );
    }
    if (id === 'rep-tap-counter-oval') {
      const count = Number(rs.count ?? 85);
      const pct = Math.max(12, Math.min(100, count % 101));
      return (
        <button
          type="button"
          onClick={() => patchState({ count: count + 1 })}
          className={`relative flex items-center justify-center overflow-hidden rounded-full text-white ${
            thumbnail ? 'h-10 w-[84%]' : 'h-full w-full'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="absolute inset-y-0 left-0 transition-all" style={{ width: `${pct}%`, backgroundColor: NOTHING_RED }} />
          <span className={`relative z-10 tabular-nums ${thumbnail ? 'text-[11px]' : 'text-[22px]'}`} style={FONT_DOT}>
            {count}
          </span>
        </button>
      );
    }
    if (id === 'rep-tap-counter-dots') {
      const count = Math.max(0, Math.min(100, Number(rs.count ?? 25)));
      return (
        <button
          type="button"
          onClick={() => patchState({ count: count >= 100 ? 0 : count + 1 })}
          className={`grid grid-cols-10 gap-[2px] rounded-[22px] ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          {Array.from({ length: 100 }).map((_, i) => (
            <span
              key={i}
              className="aspect-square rounded-full"
              style={{
                backgroundColor:
                  i < count ? '#9CA3AF' : i === count ? NOTHING_RED : '#3F3F46',
              }}
            />
          ))}
        </button>
      );
    }
    if (id === 'rep-dice') {
      const value = Number(rs.value ?? 5);
      return (
        <button
          type="button"
          onClick={() => patchState({ value: rollDiceValue(value) })}
          className={`flex items-center justify-center rounded-[24px] transition-transform active:scale-95 ${
            thumbnail ? 'h-[78px] w-[78px]' : 'h-full w-full'
          }`}
          style={{ backgroundColor: NOTHING_RED }}
        >
          <DicePips value={value} className={thumbnail ? 'h-10 w-10' : 'h-24 w-24'} />
        </button>
      );
    }
    if (id === 'rep-fidget-spinner') {
      return (
        <button
          type="button"
          onClick={() => setSpinDeg((d) => d + 720 + Math.floor(Math.random() * 360))}
          className={`flex items-center justify-center rounded-full ${
            thumbnail ? 'h-[78px] w-[78px]' : 'h-full w-full'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div style={{ transform: `rotate(${spinDeg}deg)`, transition: 'transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
            <DotSpinnerGraphic className={thumbnail ? 'h-14 w-14' : 'h-36 w-36'} />
          </div>
        </button>
      );
    }
    if (id === 'rep-spin-bottle') {
      return (
        <button
          type="button"
          onClick={() => setBottleDeg((d) => d + 540 + Math.floor(Math.random() * 360))}
          className={`flex items-center justify-center rounded-full ${
            thumbnail ? 'h-[78px] w-[78px]' : 'h-full w-full'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div style={{ transform: `rotate(${bottleDeg}deg)`, transition: 'transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
            <DotBottleGraphic className={thumbnail ? 'h-14 w-12' : 'h-32 w-28'} />
          </div>
        </button>
      );
    }

    // 18. Working Calculator (3x2)
    if (id === 'rep-calculator') {
      const rows = [
        ['C', '+/-', '%', '÷'],
        ['7', '8', '9', '×'],
        ['4', '5', '6', '-'],
        ['1', '2', '3', '+'],
        ['0', '.', '⌫', '='],
      ];
      return (
        <div
          className={`flex flex-col gap-1.5 rounded-[26px] ${
            thumbnail ? 'h-[116px] w-[90px] p-1.5' : 'h-full w-full p-2.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div
            data-testid={thumbnail ? undefined : 'calc-display'}
            className={`flex items-center justify-end rounded-full bg-black px-3 font-semibold tabular-nums text-white ${
              thumbnail ? 'h-5 text-[9px]' : 'h-10 text-[20px]'
            }`}
          >
            {calc.display}
          </div>
          <div className="grid flex-1 grid-rows-5 gap-1">
            {rows.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-4 gap-1">
                {row.map((k) => {
                  const isRed = k === 'C' || k === '=';
                  const isOp = ['+/-', '%', '÷', '×', '-', '+'].includes(k);
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        if (thumbnail) return;
                        setCalc((prev) => pressCalculatorKey(prev, k));
                      }}
                      className={`flex items-center justify-center rounded-full font-semibold text-white transition-transform active:scale-90 ${
                        thumbnail ? 'text-[5.5px]' : 'text-[13px]'
                      }`}
                      style={{
                        backgroundColor: isRed ? NOTHING_RED : isOp ? '#3F3F46' : '#09090B',
                      }}
                    >
                      {k === '⌫' ? <Delete className={thumbnail ? 'h-2 w-2' : 'h-3.5 w-3.5'} /> : k}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 19. Lifestyle: Bookmark, Age Tracker, Event Card, Quotes Tap, Pedometer
    if (id === 'rep-bookmark') {
      const items = design.items.length > 0 ? design.items : ['My Internet', 'Appslab.com', 'UI Designs'];
      return (
        <div
          className={`flex flex-col justify-between rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex items-center justify-between">
            <span className={thumbnail ? 'text-[7.5px] font-semibold' : 'text-[12px] font-semibold'}>Bookmarks</span>
            <span className={`flex items-center justify-center rounded-full text-white ${thumbnail ? 'h-3.5 w-3.5' : 'h-6 w-6'}`} style={{ backgroundColor: NOTHING_RED }}>
              <Pencil className={thumbnail ? 'h-2 w-2' : 'h-3 w-3'} />
            </span>
          </div>
          <div className="flex flex-col gap-1">
            {items.slice(0, 3).map((label, i) => (
              <div key={i} className="flex items-center gap-1.5 border-b border-white/10 pb-0.5 last:border-b-0">
                <span className={`flex shrink-0 items-center justify-center rounded-full bg-white/15 font-bold ${thumbnail ? 'h-3 w-3 text-[5px]' : 'h-5 w-5 text-[9px]'}`}>
                  {i + 1}
                </span>
                <span className={`truncate text-white/85 ${thumbnail ? 'text-[6px]' : 'text-[11px]'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    if (id === 'rep-age-tracker') {
      return (
        <div
          className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex flex-col leading-tight">
            <span className={`tabular-nums ${thumbnail ? 'text-[8px]' : 'text-[14px]'}`} style={FONT_DOT}>
              {Number(rs.days ?? 5844)} DAYS
            </span>
            <span className={`font-semibold ${thumbnail ? 'text-[4.5px]' : 'text-[8.5px]'}`} style={{ color: NOTHING_RED }}>
              NOT AGING - LEVEL UP
            </span>
          </div>
          <span className={`text-white/60 ${thumbnail ? 'text-[5.5px]' : 'text-[10px]'}`}>
            {String(rs.years || '16.0')} YEAR
          </span>
          <RedMascot className={`absolute bottom-0 right-1 ${thumbnail ? 'h-9 w-8' : 'h-20 w-16'}`} />
        </div>
      );
    }
    if (id === 'rep-event-card') {
      return (
        <div
          className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] text-white ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className="flex flex-col leading-tight">
            <span className={`tabular-nums ${thumbnail ? 'text-[8.5px]' : 'text-[14px]'}`} style={FONT_DOT}>
              {String(rs.date || '31 JAN')}
            </span>
            <span className={`truncate text-white/55 ${thumbnail ? 'text-[4.5px]' : 'text-[8.5px]'}`}>
              {String(rs.event || "AMAN'S BIRTHDAY")}
            </span>
          </div>
          <div className="flex flex-col leading-none">
            <span className={`tabular-nums ${thumbnail ? 'text-[9px]' : 'text-[16px]'}`} style={FONT_DOT}>
              {Number(rs.daysLeft ?? 20)}
            </span>
            <span className={`font-semibold ${thumbnail ? 'text-[4.5px]' : 'text-[8.5px]'}`} style={{ color: NOTHING_RED }}>
              DAYS LEFT
            </span>
          </div>
          <RedMascot className={`absolute bottom-0 right-1 ${thumbnail ? 'h-9 w-8' : 'h-20 w-16'}`} />
        </div>
      );
    }
    if (id === 'rep-quotes-tap') {
      const idx = Number(rs.index ?? 0) % REPLICA_QUOTES.length;
      const q = REPLICA_QUOTES[idx];
      return (
        <button
          type="button"
          onClick={() => patchState({ index: cycleQuoteIndex(idx) })}
          className={`relative flex flex-col items-center justify-center overflow-hidden rounded-[22px] text-zinc-400 transition-transform active:scale-95 ${
            thumbnail ? 'h-[78px] w-[78px] p-1.5' : 'h-full w-full p-3'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <div className={`flex flex-col items-center font-black leading-[0.88] tracking-tight text-zinc-500 ${thumbnail ? 'text-[13px]' : 'text-[28px]'}`}>
            {q.lines.map((line, i) => <span key={i}>{line}</span>)}
          </div>
          {q.accent === 'bat' && (
            <BatAccent className={`absolute top-1/2 -translate-y-1/2 ${thumbnail ? 'h-7 w-14' : 'h-14 w-28'}`} />
          )}
          {q.accent === 'dot' && (
            <span className="absolute h-4 w-4 rounded-full" style={{ backgroundColor: NOTHING_RED }} />
          )}
          {q.accent === 'line' && (
            <span className="absolute inset-x-4 h-1 rounded-full" style={{ backgroundColor: NOTHING_RED }} />
          )}
        </button>
      );
    }
    if (id === 'rep-pedometer-steps') {
      const steps = Number(rs.steps ?? 3200);
      return (
        <button
          type="button"
          onClick={() => patchState({ steps: steps + 100 })}
          className={`relative flex flex-col items-start justify-end rounded-[22px] text-left text-white transition-transform active:scale-95 ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <RedFootprints className={`absolute right-2 top-2 ${thumbnail ? 'h-9 w-7' : 'h-20 w-16'}`} />
          <span className={`font-semibold tabular-nums leading-none ${thumbnail ? 'text-[9.5px]' : 'text-[18px]'}`}>
            {formatStepCount(steps)}
          </span>
          <span className={`text-white/55 ${thumbnail ? 'text-[4px]' : 'text-[8px]'}`}>
            TOTAL STEPS TODAY
          </span>
        </button>
      );
    }
    if (id === 'rep-pedometer-ring') {
      const steps = Number(rs.steps ?? 3200);
      const goal = Math.max(1, Number(rs.goal ?? 8000));
      return (
        <button
          type="button"
          onClick={() => patchState({ steps: steps + 250 })}
          className={`flex flex-col items-center justify-between rounded-[22px] text-white transition-transform active:scale-95 ${
            thumbnail ? 'h-[78px] w-[78px] p-2' : 'h-full w-full p-3.5'
          }`}
          style={{ backgroundColor: NOTHING_DARK }}
        >
          <span className={`text-white/60 ${thumbnail ? 'text-[5.5px]' : 'text-[10px]'}`}>Total Steps Today</span>
          <RedRingBadge
            pct={(steps / goal) * 100}
            size={thumbnail ? 38 : 84}
            icon={<BrandGlyph brand="runner" className={thumbnail ? 'h-3.5 w-3.5' : 'h-6 w-6'} />}
          />
          <span className={`font-semibold tabular-nums ${thumbnail ? 'text-[9px]' : 'text-[14px]'}`}>
            {formatStepCount(steps)}
          </span>
        </button>
      );
    }

    return (
      <div className={thumbnail ? 'h-10 w-[84%]' : 'h-full w-full'}>
        <TextInfoPill label={design.title} compact={compact} onClick={() => launch()} />
      </div>
    );
  };

  return (
    <div
      data-testid="nothing-replica-widget"
      data-replica-id={id}
      className={`flex items-center justify-center ${boxClass}`}
    >
      {renderContent()}
    </div>
  );
}
