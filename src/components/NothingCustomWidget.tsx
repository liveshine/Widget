import { useEffect, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Calendar,
  Camera,
  Check,
  Code2,
  Compass,
  Folder,
  Globe,
  Heart,
  Link2,
  Mail,
  Minus,
  Music,
  Phone,
  Play,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Terminal,
  Video,
  Zap,
  RefreshCw,
} from 'lucide-react';
import type { WidgetDesign, WidgetSize } from '../utils/widgetSchema';
import {
  NOTHING_PALETTES,
  adjustNothingCounter,
  cycleNothingQuote,
  extractShortHost,
  toggleNothingAlarmDay,
  toggleNothingChecklist,
  type NothingLinkSlot,
  type NothingWidgetSpec,
} from '../utils/nothingAiSchema';
import { BrandGlyph, DotMoonIcon, DotSunIcon } from './NothingWidgetIcons';

const FONT_DOT = { fontFamily: 'var(--font-dot)' } as const;
const FONT_SERIF = { fontFamily: 'var(--font-serif-clock)' } as const;

const BRAND_SET = new Set([
  'youtube',
  'chrome',
  'google',
  'playstore',
  'gmail',
  'photos',
  'gemini',
  'sheets',
  'docs',
  'maps',
  'gpay',
  'claude',
  'openai',
  'perplexity',
  'copilot',
  'grok',
  'lens',
  'facebook',
  'snapchat',
  'netflix',
  'discord',
  'whatsapp',
  'telegram',
  'message',
  'alarm',
  'earbuds',
  'runner',
]);

export function NothingIconGlyph({
  icon = 'link',
  className = 'h-4 w-4',
}: {
  icon?: string;
  className?: string;
}) {
  const key = icon.toLowerCase();
  if (BRAND_SET.has(key)) {
    return <BrandGlyph brand={key} className={className} />;
  }
  switch (key) {
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'video':
      return <Video className={className} aria-hidden="true" />;
    case 'music':
      return <Music className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'bookmark':
      return <Bookmark className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} aria-hidden="true" />;
    case 'camera':
      return <Camera className={className} aria-hidden="true" />;
    case 'mail':
      return <Mail className={className} aria-hidden="true" />;
    case 'phone':
      return <Phone className={className} aria-hidden="true" />;
    case 'search':
      return <Search className={className} aria-hidden="true" />;
    case 'shopping':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'folder':
      return <Folder className={className} aria-hidden="true" />;
    case 'star':
      return <Star className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'heart':
      return <Heart className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'settings':
      return <Settings className={className} aria-hidden="true" />;
    default:
      return <Link2 className={className} aria-hidden="true" />;
  }
}

function onAccentColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.65 ? '#141416' : '#FFFFFF';
}

function useLiveNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function formatZonedTime(now: Date, offsetMinutes: number): { hhmm: string; period: string; day: string } {
  const shifted = new Date(now.getTime() + offsetMinutes * 60_000);
  const h24 = shifted.getUTCHours();
  const min = String(shifted.getUTCMinutes()).padStart(2, '0');
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return {
    hhmm: `${String(h12).padStart(2, '0')}:${min}`,
    period,
    day: days[shifted.getUTCDay()] ?? '',
  };
}

function daysUntilIso(dateIso: string | undefined): number {
  if (!dateIso) return 0;
  const target = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function slotToDesignPatch(design: WidgetDesign, slot: NothingLinkSlot): WidgetDesign {
  return {
    ...design,
    title: slot.label,
    url: slot.url,
    openMode: slot.openMode ?? design.openMode ?? 'auto',
    targetPackage: slot.targetPackage ?? '',
    targetActivity: slot.targetActivity ?? '',
    targetAppName: slot.label,
  };
}

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export interface NothingCustomWidgetProps {
  design: WidgetDesign;
  size: WidgetSize;
  thumbnail?: boolean;
  onUpdate?: (patch: Partial<WidgetDesign>) => void;
  onLaunchTarget?: (target: WidgetDesign) => void;
  onRefreshLive?: () => void;
  refreshing?: boolean;
}

export function NothingCustomWidget({
  design,
  size,
  thumbnail = false,
  onUpdate,
  onLaunchTarget,
  onRefreshLive,
  refreshing = false,
}: NothingCustomWidgetProps) {
  const spec = design.nothingSpec as NothingWidgetSpec;
  const palette = NOTHING_PALETTES[spec.palette] ?? NOTHING_PALETTES.obsidian;
  const accent = spec.accent || '#D71921';
  const onAccent = onAccentColor(accent);
  const now = useLiveNow();

  const isWide = size === '4x2' || size === '3x2' || size === '4x3';
  const isCompact = size === '1x1' || size === '2x1';
  const padClass = thumbnail ? 'p-2.5' : isCompact ? 'p-2.5' : 'p-4';

  const handleLaunch = (targetDesign: WidgetDesign = design) => {
    if (thumbnail || !onLaunchTarget) return;
    onLaunchTarget(targetDesign);
  };

  const applySpecMutation = (next: WidgetDesign) => {
    if (thumbnail || !onUpdate) return;
    onUpdate({
      nothingSpec: next.nothingSpec,
      items: next.items,
      checkedItems: next.checkedItems,
      currentValue: next.currentValue,
      targetValue: next.targetValue,
      progressPercent: next.progressPercent,
      metricValue: next.metricValue,
    });
  };

  // Wrapper for tappable pills (avoids nested <button> when thumbnail=true)
  const renderPillWrapper = (
    content: React.ReactNode,
    className: string,
    style: React.CSSProperties,
    onClick: () => void,
    ariaLabel: string
  ) => {
    if (thumbnail) {
      return (
        <div className={className} style={style}>
          {content}
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className={`${className} transition-transform active:scale-[0.98] hover:brightness-110`}
        style={style}
      >
        {content}
      </button>
    );
  };

  // ---------------------------------------------------------------------------
  // 1. ICON PILL (2x1 Gmail / YouTube / Photos style)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'icon-pill') {
    const circleSize = thumbnail ? 'h-8 w-8' : size === '4x2' ? 'h-12 w-12' : 'h-10 w-10';
    const iconSize = thumbnail ? 'h-4 w-4' : size === '4x2' ? 'h-6 w-6' : 'h-5 w-5';
    return renderPillWrapper(
      <>
        <span
          className={`flex shrink-0 items-center justify-center rounded-full ${circleSize}`}
          style={{ backgroundColor: accent, color: onAccent }}
        >
          <NothingIconGlyph icon={spec.icon} className={iconSize} />
        </span>
        <div className="min-w-0 flex-1 text-left">
          <p
            className={`truncate font-semibold leading-tight tracking-tight ${
              thumbnail ? 'text-[11px]' : size === '4x2' ? 'text-base' : 'text-[13px]'
            }`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {spec.label}
          </p>
          {spec.subLabel && !thumbnail && (
            <p className="truncate text-[10px] leading-tight" style={{ color: palette.muted }}>
              {spec.subLabel}
            </p>
          )}
        </div>
      </>,
      `flex h-full w-full items-center gap-2.5 rounded-full border ${
        thumbnail ? 'px-2 py-1.5' : 'px-3 py-2'
      }`,
      { backgroundColor: palette.bg, borderColor: palette.border },
      () => handleLaunch(design),
      `Open ${spec.label}`
    );
  }

  // ---------------------------------------------------------------------------
  // 2. DOT PILL (2x1 centered dot-matrix text pill — "85 GB Free" / "Speed Test")
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'dot-pill') {
    const text = spec.dotText || spec.label;
    return renderPillWrapper(
      <div className="flex w-full flex-col items-center justify-center text-center">
        <span
          className={`max-w-full truncate font-semibold uppercase tracking-[0.06em] ${
            thumbnail ? 'text-[11px]' : size === '4x2' ? 'text-lg' : 'text-[13px]'
          }`}
          style={{ color: palette.fg, ...FONT_DOT }}
        >
          {text}
        </span>
        {spec.subLabel && !thumbnail && size !== '2x1' && size !== '1x1' && (
          <span className="mt-1 truncate text-[10px]" style={{ color: palette.muted }}>
            {spec.subLabel}
          </span>
        )}
      </div>,
      `flex h-full w-full items-center justify-center rounded-full border px-4 py-2`,
      { backgroundColor: palette.bg, borderColor: palette.border },
      () => handleLaunch(design),
      `Open ${spec.label}`
    );
  }

  // ---------------------------------------------------------------------------
  // 3. WATERMARK PILL (2x1 "Whatsapp Chat" / "Telegram Chat" style)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'watermark-pill') {
    return renderPillWrapper(
      <>
        <div
          className="pointer-events-none absolute -right-2 top-1/2 -translate-y-1/2 opacity-[0.22]"
          style={{ color: accent === '#D71921' ? palette.fg : accent }}
          aria-hidden="true"
        >
          <NothingIconGlyph
            icon={spec.icon}
            className={thumbnail ? 'h-12 w-12' : 'h-16 w-16'}
          />
        </div>
        <div className="relative z-10 min-w-0 flex-1 text-left">
          <p
            className={`truncate font-semibold leading-tight tracking-[0.02em] ${
              thumbnail ? 'text-[11px]' : size === '4x2' ? 'text-base' : 'text-[13px]'
            }`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {spec.label}
          </p>
          {spec.dotText && !thumbnail && (
            <p className="mt-0.5 truncate text-[10px] uppercase tracking-wider" style={{ color: palette.muted }}>
              {spec.dotText}
            </p>
          )}
        </div>
      </>,
      `relative flex h-full w-full items-center overflow-hidden rounded-full border ${
        thumbnail ? 'px-3 py-1.5' : 'px-4 py-2'
      }`,
      { backgroundColor: palette.bg, borderColor: palette.border },
      () => handleLaunch(design),
      `Open ${spec.label}`
    );
  }

  // ---------------------------------------------------------------------------
  // 4. COMBO BAR (4x2 horizontal 2–6 circular icon buttons)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'combo-bar') {
    const slots: NothingLinkSlot[] =
      spec.links && spec.links.length > 0
        ? spec.links.slice(0, 6)
        : [{ label: spec.label, url: spec.url ?? '', icon: spec.icon ?? 'link' }];
    const useGrid = !isWide && !thumbnail && size === '2x2' && slots.length > 3;
    const btnDim = thumbnail
      ? slots.length >= 5
        ? 'h-6 w-6'
        : 'h-7 w-7'
      : slots.length >= 5
        ? 'h-9 w-9'
        : 'h-11 w-11';
    const glyphDim = thumbnail ? 'h-3 w-3' : slots.length >= 5 ? 'h-4 w-4' : 'h-5 w-5';

    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center rounded-[28px] border ${
          thumbnail ? 'px-2 py-2' : 'px-3 py-2.5'
        }`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        <div
          className={`flex w-full items-center justify-center ${
            useGrid ? 'flex-wrap gap-2' : thumbnail ? 'gap-1.5' : 'gap-2.5'
          }`}
        >
          {slots.map((slot, idx) => {
            const inner = (
              <NothingIconGlyph icon={slot.icon} className={glyphDim} />
            );
            const circleStyle: React.CSSProperties = {
              backgroundColor: palette.surface,
              color: palette.fg,
              borderColor: palette.border,
            };
            const circleClass = `flex shrink-0 items-center justify-center rounded-full border ${btnDim}`;
            if (thumbnail) {
              return (
                <div key={`${slot.label}-${idx}`} className={circleClass} style={circleStyle}>
                  {inner}
                </div>
              );
            }
            return (
              <button
                key={`${slot.label}-${idx}`}
                type="button"
                title={slot.label}
                aria-label={`Open ${slot.label}`}
                onClick={() => handleLaunch(slotToDesignPatch(design, slot))}
                className={`${circleClass} transition-transform hover:scale-105 hover:brightness-125 active:scale-95`}
                style={circleStyle}
              >
                {inner}
              </button>
            );
          })}
        </div>
        {!thumbnail && !isCompact && spec.dotText && (
          <p
            className="mt-2 truncate text-[10px] uppercase tracking-[0.14em]"
            style={{ color: palette.muted, ...FONT_DOT }}
          >
            {spec.dotText}
          </p>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. SPLIT CAPSULE (4x2 Calendar Search style: left circle + dot pill + right circle)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'split-capsule') {
    const leftSlot = spec.links?.[0] ?? {
      label: spec.label,
      url: spec.url ?? '',
      icon: spec.icon ?? 'google',
    };
    const rightSlot = spec.links?.[1] ?? {
      label: 'Search',
      url: spec.url ?? '',
      icon: 'gemini',
    };
    const centerText = spec.dotText || spec.label.toUpperCase();
    const circleDim = thumbnail ? 'h-8 w-8' : 'h-11 w-11';
    const glyphDim = thumbnail ? 'h-4 w-4' : 'h-5 w-5';

    const makeCircle = (slot: NothingLinkSlot, key: string) => {
      const style: React.CSSProperties = { backgroundColor: accent, color: onAccent };
      const cls = `flex shrink-0 items-center justify-center rounded-full ${circleDim}`;
      if (thumbnail) {
        return (
          <div key={key} className={cls} style={style}>
            <NothingIconGlyph icon={slot.icon} className={glyphDim} />
          </div>
        );
      }
      return (
        <button
          key={key}
          type="button"
          title={slot.label}
          aria-label={`Open ${slot.label}`}
          onClick={() => handleLaunch(slotToDesignPatch(design, slot))}
          className={`${cls} transition-transform hover:scale-105 active:scale-95`}
          style={style}
        >
          <NothingIconGlyph icon={slot.icon} className={glyphDim} />
        </button>
      );
    };

    return (
      <div className="flex h-full w-full items-center justify-center gap-2 px-1">
        {makeCircle(leftSlot, 'left')}
        {renderPillWrapper(
          <span
            className={`truncate font-semibold uppercase tracking-[0.08em] ${
              thumbnail ? 'text-[9px]' : 'text-[13px]'
            }`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {centerText}
          </span>,
          `flex min-w-0 flex-1 items-center justify-center rounded-full border ${
            thumbnail ? 'h-8 px-2' : 'h-11 px-4'
          }`,
          { backgroundColor: palette.bg, borderColor: palette.border },
          () => handleLaunch(design),
          `Open ${spec.label}`
        )}
        {makeCircle(rightSlot, 'right')}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 6. SQUARE TILE (2x2 Nothing custom link card)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'square-tile') {
    const host = spec.subLabel || extractShortHost(spec.url ?? '') || '';
    return renderPillWrapper(
      <>
        <div className="flex w-full items-center justify-between gap-2">
          <span
            className={`truncate uppercase tracking-[0.14em] ${
              thumbnail ? 'text-[8px]' : 'text-[10px]'
            }`}
            style={{ color: palette.muted, ...FONT_DOT }}
          >
            {spec.dotText || 'LINK'}
          </span>
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-1 items-center justify-center py-1">
          <span
            className={`flex items-center justify-center rounded-full ${
              thumbnail ? 'h-9 w-9' : 'h-12 w-12'
            }`}
            style={{ backgroundColor: accent, color: onAccent }}
          >
            <NothingIconGlyph
              icon={spec.icon}
              className={thumbnail ? 'h-4 w-4' : 'h-6 w-6'}
            />
          </span>
        </div>
        <div className="w-full text-left">
          <p
            className={`truncate font-semibold leading-tight ${
              thumbnail ? 'text-[11px]' : 'text-sm'
            }`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {spec.label}
          </p>
          {host && !thumbnail && (
            <p className="mt-0.5 truncate text-[10px]" style={{ color: palette.muted }}>
              {host}
            </p>
          )}
        </div>
      </>,
      `flex h-full w-full flex-col justify-between rounded-[24px] border ${padClass}`,
      { backgroundColor: palette.bg, borderColor: palette.border },
      () => handleLaunch(design),
      `Open ${spec.label}`
    );
  }

  // ---------------------------------------------------------------------------
  // 7. ALARM CARD (2x2 / 4x2 serif red numerals + SMTWTFS toggles)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'alarm-card') {
    const days = spec.alarmDays ?? [false, true, true, true, true, true, false];
    const timeStr = spec.alarmTime ?? '07:00';
    const meridiem = spec.alarmMeridiem ?? 'AM';

    if (size === '2x1') {
      return (
        <div
          className="flex h-full w-full items-center gap-2.5 rounded-full border px-3 py-2"
          style={{ backgroundColor: palette.bg, borderColor: palette.border }}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            <NothingIconGlyph icon="alarm" className="h-4 w-4" />
          </span>
          <div className="min-w-0 leading-none">
            <p
              className="text-sm font-semibold"
              style={{ color: palette.fg, ...FONT_DOT }}
            >
              {timeStr}
            </p>
            <p className="text-[10px]" style={{ color: palette.muted, ...FONT_DOT }}>
              {meridiem}
            </p>
          </div>
        </div>
      );
    }

    if (isWide) {
      return (
        <div
          className={`flex h-full w-full items-center justify-between gap-3 rounded-full border ${
            thumbnail ? 'px-3 py-2' : 'px-5 py-3'
          }`}
          style={{ backgroundColor: palette.bg, borderColor: palette.border }}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex shrink-0 items-center justify-center rounded-full ${
                thumbnail ? 'h-8 w-8' : 'h-11 w-11'
              }`}
              style={{ backgroundColor: accent, color: onAccent }}
            >
              <NothingIconGlyph icon="alarm" className={thumbnail ? 'h-4 w-4' : 'h-5 w-5'} />
            </span>
            <span
              className={`font-semibold tracking-wider ${thumbnail ? 'text-xs' : 'text-lg'}`}
              style={{ color: palette.fg, ...FONT_DOT }}
            >
              {timeStr} {meridiem}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {DAY_LETTERS.map((letter, idx) => {
              const active = Boolean(days[idx]);
              if (thumbnail) {
                return (
                  <span
                    key={idx}
                    className={`font-semibold ${thumbnail ? 'text-[9px]' : 'text-xs'}`}
                    style={{ color: active ? accent : palette.muted, ...FONT_DOT }}
                  >
                    {letter}
                  </span>
                );
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applySpecMutation(toggleNothingAlarmDay(design, idx))}
                  className="px-0.5 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{ color: active ? accent : palette.muted, ...FONT_DOT }}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-between rounded-[24px] border ${padClass}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        <span
          className={`uppercase tracking-[0.16em] ${thumbnail ? 'text-[9px]' : 'text-xs'}`}
          style={{ color: palette.fg, ...FONT_DOT }}
        >
          {spec.label || 'ALARM'}
        </span>
        <span
          className={`font-bold leading-none tabular-nums ${
            thumbnail ? 'text-xl' : 'text-4xl'
          }`}
          style={{ color: accent, ...FONT_SERIF }}
        >
          {timeStr}
        </span>
        <div className="flex items-center gap-1.5">
          {DAY_LETTERS.map((letter, idx) => {
            const active = Boolean(days[idx]);
            if (thumbnail) {
              return (
                <span
                  key={idx}
                  className="text-[9px] font-semibold"
                  style={{ color: active ? accent : palette.muted, ...FONT_DOT }}
                >
                  {letter}
                </span>
              );
            }
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Toggle day ${idx + 1}`}
                onClick={() => applySpecMutation(toggleNothingAlarmDay(design, idx))}
                className="text-[11px] font-semibold transition-opacity hover:opacity-80"
                style={{ color: active ? accent : palette.muted, ...FONT_DOT }}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. CLOCK CARD (1 or 2 real live timezone clocks)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'clock-card') {
    const zones =
      spec.clocks && spec.clocks.length > 0
        ? spec.clocks.slice(0, 2)
        : [
            { city: 'Jaipur', offsetMinutes: 330 },
            { city: 'Tokyo', offsetMinutes: 540 },
          ];

    return (
      <div
        className={`flex h-full w-full ${
          isWide && zones.length >= 2 ? 'flex-row items-center gap-3' : 'flex-col justify-between gap-2'
        } rounded-[24px] border ${padClass}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        {zones.map((zone, idx) => {
          const z = formatZonedTime(now, zone.offsetMinutes);
          return (
            <div
              key={`${zone.city}-${idx}`}
              className={`flex flex-1 flex-col justify-between rounded-[18px] ${
                thumbnail ? 'p-2' : 'p-3'
              }`}
              style={{ backgroundColor: palette.surface }}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`truncate uppercase tracking-[0.12em] ${
                    thumbnail ? 'text-[8px]' : 'text-[10px]'
                  }`}
                  style={{ color: palette.muted, ...FONT_DOT }}
                >
                  {zone.city}
                </span>
                <span
                  className={`shrink-0 uppercase ${thumbnail ? 'text-[7px]' : 'text-[9px]'}`}
                  style={{ color: idx === 0 ? accent : palette.muted, ...FONT_DOT }}
                >
                  {z.day}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span
                  className={`font-semibold tabular-nums leading-none ${
                    thumbnail ? 'text-base' : isWide ? 'text-2xl' : 'text-lg'
                  }`}
                  style={{ color: palette.fg, ...FONT_DOT }}
                >
                  {z.hhmm}
                </span>
                <span
                  className={thumbnail ? 'text-[8px]' : 'text-[10px]'}
                  style={{ color: palette.muted, ...FONT_DOT }}
                >
                  {z.period}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 9. WEATHER BADGE (2x1 Weather Oval / Moonset / Moonrise style)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'weather-badge') {
    const city = spec.weatherCity || 'JAIPUR';
    const temp = spec.weatherTemp || '24°';
    const isMoon = spec.weatherKind === 'moon';

    const content = (
      <>
        <span
          className={`flex shrink-0 items-center justify-center rounded-full ${
            thumbnail ? 'h-8 w-8' : 'h-10 w-10'
          }`}
          style={{
            backgroundColor: isMoon ? palette.surface : accent,
            color: isMoon ? palette.fg : onAccent,
          }}
        >
          {isMoon ? (
            <DotMoonIcon className={thumbnail ? 'h-4 w-4' : 'h-5 w-5'} />
          ) : (
            <DotSunIcon className={thumbnail ? 'h-4 w-4' : 'h-5 w-5'} />
          )}
        </span>
        <div className="min-w-0 flex-1 text-left">
          <p
            className={`font-semibold leading-none ${thumbnail ? 'text-xs' : 'text-base'}`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {temp}
          </p>
          <p
            className={`mt-0.5 truncate uppercase tracking-[0.08em] ${
              thumbnail ? 'text-[7px]' : 'text-[10px]'
            }`}
            style={{ color: palette.muted, ...FONT_DOT }}
          >
            {city}
          </p>
        </div>
        {!thumbnail && onRefreshLive && (
          <RefreshCw
            className={`h-3.5 w-3.5 shrink-0 ${refreshing ? 'animate-spin' : 'opacity-50'}`}
            style={{ color: palette.muted }}
          />
        )}
      </>
    );

    if (thumbnail || !onRefreshLive) {
      return (
        <div
          className="flex h-full w-full items-center gap-2.5 rounded-full border px-3 py-2"
          style={{ backgroundColor: palette.bg, borderColor: palette.border }}
        >
          {content}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={onRefreshLive}
        aria-label={`Refresh weather for ${city}`}
        className="flex h-full w-full items-center gap-2.5 rounded-full border px-3 py-2 transition-transform active:scale-[0.98]"
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        {content}
      </button>
    );
  }

  // ---------------------------------------------------------------------------
  // 10. MEDIA CARD (4x2 segmented red/dark Nothing Music Bar / YouTube playlist)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'media-card') {
    const current = spec.current ?? 0;
    const target = Math.max(1, spec.target ?? 10);
    const pct = Math.max(0, Math.min(100, Math.round((current / target) * 100)));

    return (
      <div
        className={`flex h-full w-full flex-col justify-between gap-2 rounded-[26px] border ${padClass}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p
              className={`truncate font-semibold leading-tight ${
                thumbnail ? 'text-[10px]' : 'text-sm'
              }`}
              style={{ color: palette.fg, ...FONT_DOT }}
            >
              {spec.label}
            </p>
            <p
              className={`truncate ${thumbnail ? 'text-[8px]' : 'text-[10px]'}`}
              style={{ color: palette.muted }}
            >
              {spec.subLabel || `${current}/${target} ${spec.unit ?? 'items'}`}
            </p>
          </div>
          <span
            className="shrink-0 text-[10px] font-semibold tabular-nums"
            style={{ color: accent, ...FONT_DOT }}
          >
            {current}/{target}
          </span>
        </div>

        {/* Segmented Music Bar matching Screenshot 7 */}
        <div className="flex items-center gap-2">
          <div
            className={`relative flex min-w-0 flex-1 overflow-hidden rounded-full ${
              thumbnail ? 'h-7' : 'h-10'
            }`}
            style={{ backgroundColor: palette.surface }}
          >
            <div
              className="flex h-full items-center transition-all duration-300"
              style={{
                width: `${Math.max(18, pct)}%`,
                backgroundColor: accent,
                color: onAccent,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-2.5">
              {thumbnail ? (
                <Minus className="h-3 w-3 opacity-80" style={{ color: '#FFFFFF' }} />
              ) : (
                <button
                  type="button"
                  aria-label="Decrease progress"
                  onClick={() => applySpecMutation(adjustNothingCounter(design, -1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/15"
                  style={{ color: '#FFFFFF' }}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
              )}
              {thumbnail ? (
                <Plus className="h-3 w-3 opacity-80" style={{ color: palette.fg }} />
              ) : (
                <button
                  type="button"
                  aria-label="Increase progress"
                  onClick={() => applySpecMutation(adjustNothingCounter(design, 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15"
                  style={{ color: palette.fg }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {thumbnail ? (
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: accent, color: onAccent }}
            >
              <Play className="h-3 w-3 fill-current" />
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Open ${spec.label}`}
              onClick={() => handleLaunch(design)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
              style={{ backgroundColor: accent, color: onAccent }}
            >
              <Play className="h-4 w-4 fill-current" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 11. RING GAUGE (2x2 Nothing dot progress ring + −/+ controls)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'ring-gauge') {
    const current = spec.current ?? 0;
    const target = Math.max(1, spec.target ?? 8);
    const pct = Math.max(0, Math.min(100, Math.round((current / target) * 100)));
    const r = 34;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - pct / 100);

    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-between rounded-[24px] border ${padClass}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        <span
          className={`max-w-full truncate uppercase tracking-[0.12em] ${
            thumbnail ? 'text-[8px]' : 'text-[10px]'
          }`}
          style={{ color: palette.muted, ...FONT_DOT }}
        >
          {spec.label}
        </span>

        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 84 84"
            className={thumbnail ? 'h-12 w-12 -rotate-90' : 'h-20 w-20 -rotate-90'}
            aria-hidden="true"
          >
            <circle
              cx="42"
              cy="42"
              r={r}
              fill="none"
              stroke={palette.track}
              strokeWidth="6"
              strokeDasharray="4 4"
            />
            <circle
              cx="42"
              cy="42"
              r={r}
              fill="none"
              stroke={accent}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          <span
            className={`absolute font-semibold tabular-nums ${
              thumbnail ? 'text-[11px]' : 'text-base'
            }`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {current}/{target}
          </span>
        </div>

        {thumbnail ? (
          <span className="text-[8px] uppercase" style={{ color: palette.muted }}>
            {spec.unit ?? 'steps'}
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease"
              onClick={() => applySpecMutation(adjustNothingCounter(design, -1))}
              className="flex h-7 w-7 items-center justify-center rounded-full border"
              style={{ borderColor: palette.border, backgroundColor: palette.surface, color: palette.fg }}
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="text-[10px] uppercase" style={{ color: palette.muted, ...FONT_DOT }}>
              {spec.unit ?? 'steps'}
            </span>
            <button
              type="button"
              aria-label="Increase"
              onClick={() => applySpecMutation(adjustNothingCounter(design, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: accent, color: onAccent }}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 12. DOT COUNTER (2x2 big dot-matrix counter + −/+)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'dot-counter') {
    const current = spec.current ?? 0;
    const target = Math.max(1, spec.target ?? 10);
    return (
      <div
        className={`flex h-full w-full flex-col justify-between rounded-[24px] border ${padClass}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        <div className="flex items-center justify-between">
          <span
            className={`truncate uppercase tracking-[0.12em] ${
              thumbnail ? 'text-[8px]' : 'text-[10px]'
            }`}
            style={{ color: palette.muted, ...FONT_DOT }}
          >
            {spec.label}
          </span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-semibold leading-none tabular-nums ${
              thumbnail ? 'text-2xl' : 'text-4xl'
            }`}
            style={{ color: palette.fg, ...FONT_DOT }}
          >
            {current}
          </span>
          <span className="text-[10px]" style={{ color: palette.muted, ...FONT_DOT }}>
            /{target} {spec.unit ?? ''}
          </span>
        </div>
        {!thumbnail && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease counter"
              onClick={() => applySpecMutation(adjustNothingCounter(design, -1))}
              className="flex h-8 flex-1 items-center justify-center rounded-full border"
              style={{ borderColor: palette.border, backgroundColor: palette.surface, color: palette.fg }}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Increase counter"
              onClick={() => applySpecMutation(adjustNothingCounter(design, 1))}
              className="flex h-8 flex-1 items-center justify-center rounded-full"
              style={{ backgroundColor: accent, color: onAccent }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 13. CHECKLIST CARD (2x2 / 4x2 Nothing dot checklist)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'checklist-card') {
    const rows = (spec.checklist ?? []).slice(0, thumbnail ? 3 : 6);
    return (
      <div
        className={`flex h-full w-full flex-col justify-between gap-2 rounded-[24px] border ${padClass}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate uppercase tracking-[0.14em] ${
              thumbnail ? 'text-[8px]' : 'text-[10px]'
            }`}
            style={{ color: palette.muted, ...FONT_DOT }}
          >
            {spec.label}
          </span>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
        </div>
        <div className="flex flex-1 flex-col justify-center gap-1.5 overflow-hidden">
          {rows.map((row, idx) => {
            const inner = (
              <>
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    borderColor: row.done ? accent : palette.muted,
                    backgroundColor: row.done ? accent : 'transparent',
                    color: onAccent,
                  }}
                >
                  {row.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
                <span
                  className={`truncate text-left ${thumbnail ? 'text-[9px]' : 'text-xs'} ${
                    row.done ? 'line-through opacity-55' : ''
                  }`}
                  style={{ color: palette.fg }}
                >
                  {row.text}
                </span>
              </>
            );
            if (thumbnail) {
              return (
                <div key={`${row.text}-${idx}`} className="flex items-center gap-2">
                  {inner}
                </div>
              );
            }
            return (
              <button
                key={`${row.text}-${idx}`}
                type="button"
                onClick={() => applySpecMutation(toggleNothingChecklist(design, idx))}
                className="flex items-center gap-2 text-left transition-opacity hover:opacity-85"
              >
                {inner}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 14. QUOTE CARD (2x2 tap-to-cycle Nothing quote deck)
  // ---------------------------------------------------------------------------
  if (spec.archetype === 'quote-card') {
    const quotes = spec.quotes && spec.quotes.length > 0 ? spec.quotes : ['Less noise. More signal.'];
    const idx = Math.max(0, Math.min(quotes.length - 1, spec.activeQuoteIndex ?? 0));
    const currentQuote = quotes[idx];
    return renderPillWrapper(
      <>
        <div className="flex w-full items-center justify-between">
          <span
            className={`uppercase tracking-[0.14em] ${thumbnail ? 'text-[8px]' : 'text-[10px]'}`}
            style={{ color: palette.muted, ...FONT_DOT }}
          >
            {spec.label}
          </span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
        </div>
        <p
          className={`my-1 line-clamp-4 text-left leading-snug ${
            thumbnail ? 'text-[10px]' : 'text-sm'
          }`}
          style={{ color: palette.fg, ...FONT_SERIF }}
        >
          “{currentQuote}”
        </p>
        <div className="flex w-full items-center justify-between">
          <span className="text-[9px] uppercase tracking-widest" style={{ color: palette.muted, ...FONT_DOT }}>
            {idx + 1}/{quotes.length}
          </span>
          {!thumbnail && quotes.length > 1 && (
            <span className="text-[9px]" style={{ color: accent, ...FONT_DOT }}>
              TAP
            </span>
          )}
        </div>
      </>,
      `flex h-full w-full flex-col justify-between rounded-[24px] border ${padClass}`,
      { backgroundColor: palette.bg, borderColor: palette.border },
      () => applySpecMutation(cycleNothingQuote(design, 1)),
      `Next quote in ${spec.label}`
    );
  }

  // ---------------------------------------------------------------------------
  // 15. EVENT CARD (2x2 countdown in red serif numerals)
  // ---------------------------------------------------------------------------
  const remaining = daysUntilIso(spec.targetDate);
  const absDays = Math.abs(remaining);
  const caption =
    remaining > 0 ? 'DAYS LEFT' : remaining === 0 ? 'TODAY' : 'DAYS AGO';

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-between rounded-[24px] border ${padClass}`}
      style={{ backgroundColor: palette.bg, borderColor: palette.border }}
    >
      <span
        className={`max-w-full truncate uppercase tracking-[0.14em] ${
          thumbnail ? 'text-[8px]' : 'text-[10px]'
        }`}
        style={{ color: palette.muted, ...FONT_DOT }}
      >
        {spec.label}
      </span>
      <span
        className={`font-bold leading-none tabular-nums ${thumbnail ? 'text-2xl' : 'text-5xl'}`}
        style={{ color: accent, ...FONT_SERIF }}
      >
        {absDays}
      </span>
      <span
        className={`uppercase tracking-[0.12em] ${thumbnail ? 'text-[8px]' : 'text-[10px]'}`}
        style={{ color: palette.fg, ...FONT_DOT }}
      >
        {caption}
      </span>
    </div>
  );
}
