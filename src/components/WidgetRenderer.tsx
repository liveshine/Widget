import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Disc3,
  Globe,
  Minus,
  Plus,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import { bestOnColor, ensureReadableText, type M3ColorScheme } from '../utils/materialTheme';
import {
  adjustBlockProgress,
  computeDaysUntil,
  cycleFlashcard,
  describeLinkTarget,
  effectiveBlocks,
  toggleBlockChecklistItem,
  toggleStreakDot,
  type LayoutMode,
  type SurfaceFinish,
  type WidgetBlock,
  type WidgetDesign,
  type WidgetSize,
} from '../utils/widgetSchema';
import { NothingWidgetReplica } from './NothingWidgetReplica';
import { NothingCustomWidget } from './NothingCustomWidget';
import { MakerWidgetRenderer } from './studio/MakerWidgetRenderer';

interface WidgetRendererProps {
  design: WidgetDesign;
  scheme: M3ColorScheme;
  sizeOverride?: WidgetSize;
  compactPreview?: boolean;
  onUpdate?: (next: WidgetDesign) => void;
  onRefreshLive?: (design: WidgetDesign) => void;
  onLaunchTarget?: (
    design: WidgetDesign,
    overrideUrl?: string,
    overridePackage?: string,
    overrideActivity?: string
  ) => void;
  refreshing?: boolean;
}

function useClockTick(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function formatZonedClock(now: Date, offsetMinutes = 0): { time: string; date: string; day: string } {
  const shifted =
    offsetMinutes === 0
      ? now
      : new Date(now.getTime() + (offsetMinutes + now.getTimezoneOffset()) * 60_000);
  const hours = String(shifted.getHours()).padStart(2, '0');
  const minutes = String(shifted.getMinutes()).padStart(2, '0');
  const date = shifted.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const day = shifted.toLocaleDateString(undefined, { weekday: 'long' });
  return { time: `${hours}:${minutes}`, date, day };
}

function mixHexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return `rgba(255,255,255,${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function ProgressRing({
  percent,
  label,
  accent,
  track,
  fg,
  size = 68,
  stroke = 7,
}: {
  percent: number;
  label: string;
  accent: string;
  track: string;
  fg: string;
  size?: number;
  stroke?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span
        className="absolute font-display text-[13px] font-bold tabular-nums leading-none"
        style={{ color: fg }}
      >
        {label}
      </span>
    </div>
  );
}

function SegmentedMeterBar({
  current,
  target,
  segments,
  accent,
  track,
  tall,
}: {
  current: number;
  target: number;
  segments?: number;
  accent: string;
  track: string;
  tall: boolean;
}) {
  const safeTarget = Math.max(1, target);
  const pct = Math.max(0, Math.min(100, (current / safeTarget) * 100));
  const count = segments && segments >= 4 ? Math.min(12, segments) : 0;

  if (count > 0) {
    const filled = Math.round((pct / 100) * count);
    return (
      <div className={`grid w-full gap-1`} style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className={`${tall ? 'h-3' : 'h-2.5'} rounded-full transition-colors duration-200`}
            style={{ backgroundColor: idx < filled ? accent : track }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={`w-full overflow-hidden rounded-full ${tall ? 'h-3' : 'h-2.5'}`} style={{ backgroundColor: track }}>
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${pct}%`, backgroundColor: accent }}
      />
    </div>
  );
}

function SparklineChart({
  values,
  accent,
  height = 44,
  idSuffix,
}: {
  values: number[];
  accent: string;
  height?: number;
  idSuffix: string;
}) {
  if (!values || values.length < 2) return null;
  const width = 124;
  const padY = 5;
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = padY + (1 - (v - minVal) / span) * (height - padY * 2);
    return { x, y };
  });
  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const last = pts[pts.length - 1];
  const gradId = `spark-${idSuffix.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full overflow-visible"
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={accent}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="3.4" fill={accent} />
    </svg>
  );
}

interface PaletteTokens {
  fg: string;
  muted: string;
  accent: string;
  onAccent: string;
  innerTileBg: string;
  trackBg: string;
}

function splitFlashcardEntry(raw: string): { front: string; back: string } {
  const cleaned = raw.trim().replace(/^Q\s*[:.]\s*/i, '');
  const qaMatch = cleaned.match(/\s+A\s*[:.]\s+/i);
  if (qaMatch && qaMatch.index !== undefined && qaMatch.index > 0) {
    return {
      front: cleaned.slice(0, qaMatch.index).trim(),
      back: cleaned.slice(qaMatch.index + qaMatch[0].length).trim(),
    };
  }
  const separators = [' — ', ' - ', ' | ', ': '];
  for (const sep of separators) {
    const idx = cleaned.indexOf(sep);
    if (idx > (sep === ': ' ? 2 : 0)) {
      return { front: cleaned.slice(0, idx).trim(), back: cleaned.slice(idx + sep.length).trim() };
    }
  }
  return { front: cleaned, back: '' };
}

export function WidgetRenderer({
  design,
  scheme,
  sizeOverride,
  compactPreview = false,
  onUpdate,
  onRefreshLive,
  onLaunchTarget,
  refreshing = false,
}: WidgetRendererProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const now = useClockTick();
  const size = sizeOverride ?? design.sizePreset;

  useEffect(() => {
    setImgFailed(false);
  }, [design.imageUrl]);

  if (design.makerDoc) {
    return (
      <MakerWidgetRenderer
        doc={design.makerDoc}
        size={size}
        fillContainer
        thumbnail={compactPreview}
        onUpdateDoc={
          onUpdate ? (nextDoc) => onUpdate({ ...design, makerDoc: nextDoc, title: nextDoc.title }) : undefined
        }
        onTriggerAction={(action) => {
          if (action.type === 'refresh-weather' && onRefreshLive) {
            onRefreshLive(design);
            return;
          }
          if (onLaunchTarget && (action.url || action.targetPackage || action.targetActivity)) {
            onLaunchTarget(design, action.url, action.targetPackage, action.targetActivity);
          }
        }}
      />
    );
  }

  if (design.replicaId) {
    return (
      <NothingWidgetReplica
        design={design}
        size={size}
        thumbnail={compactPreview}
        onUpdate={onUpdate}
        onLaunchTarget={onLaunchTarget}
      />
    );
  }

  if (design.nothingSpec) {
    return (
      <NothingCustomWidget
        design={design}
        size={size}
        thumbnail={compactPreview}
        onUpdate={onUpdate ? (patch) => onUpdate({ ...design, ...patch }) : undefined}
        onLaunchTarget={onLaunchTarget}
        onRefreshLive={onRefreshLive ? () => onRefreshLive(design) : undefined}
        refreshing={refreshing}
      />
    );
  }

  const finish: SurfaceFinish =
    design.surfaceFinish ||
    (design.visualStyle === 'glass'
      ? 'frosted-glass'
      : design.visualStyle === 'bold'
        ? 'obsidian-bold'
        : design.visualStyle === 'minimal'
          ? 'matte-tonal'
          : 'layered-bento');
  const layoutMode: LayoutMode = design.layoutMode || 'bento-mosaic';

  const isDynamic = design.colorMode === 'dynamic';
  const baseBg = isDynamic ? scheme.surfaceContainer : design.backgroundColor;
  const fg = isDynamic
    ? scheme.onSurface
    : ensureReadableText(design.backgroundColor, design.textColor, 4.5);
  const muted = isDynamic ? scheme.onSurfaceVariant : mixHexAlpha(fg, 0.72);
  const accent = isDynamic
    ? scheme.primary
    : ensureReadableText(design.backgroundColor, design.accentColor, 3.0);
  const onAccent = isDynamic ? scheme.onPrimary : bestOnColor(accent);

  const innerTileBg =
    finish === 'frosted-glass'
      ? mixHexAlpha('#FFFFFF', 0.11)
      : finish === 'obsidian-bold'
        ? mixHexAlpha(accent, 0.18)
        : finish === 'dot-matrix'
          ? mixHexAlpha(fg, 0.08)
          : finish === 'editorial-paper'
            ? mixHexAlpha(fg, 0.06)
            : isDynamic
              ? scheme.surfaceHighest
              : mixHexAlpha(fg, 0.08);
  const trackBg = isDynamic ? scheme.secondaryContainer : mixHexAlpha(fg, 0.14);
  const borderColor =
    finish === 'frosted-glass'
      ? mixHexAlpha('#FFFFFF', 0.28)
      : finish === 'obsidian-bold'
        ? mixHexAlpha(accent, 0.45)
        : finish === 'dot-matrix'
          ? mixHexAlpha(fg, 0.22)
          : finish === 'editorial-paper'
            ? mixHexAlpha(fg, 0.18)
            : finish === 'matte-tonal'
              ? mixHexAlpha(fg, 0.12)
              : mixHexAlpha(accent, 0.22);

  const gradientImage =
    finish === 'frosted-glass'
      ? `radial-gradient(118% 88% at 96% 0%, ${mixHexAlpha(accent, 0.26)} 0%, transparent 56%), linear-gradient(148deg, ${mixHexAlpha(baseBg, 0.96)} 0%, ${mixHexAlpha(baseBg, 0.88)} 100%)`
      : finish === 'obsidian-bold'
        ? `linear-gradient(135deg, ${mixHexAlpha(accent, 0.28)} 0%, ${mixHexAlpha(accent, 0.05)} 55%, transparent 100%)`
        : finish === 'dot-matrix'
          ? `radial-gradient(${mixHexAlpha(fg, 0.13)} 1.15px, transparent 1.15px)`
          : finish === 'editorial-paper'
            ? `linear-gradient(180deg, ${mixHexAlpha('#FFFFFF', 0.04)} 0%, transparent 45%)`
            : finish === 'matte-tonal'
              ? 'none'
              : `radial-gradient(112% 85% at 100% 0%, ${mixHexAlpha(accent, 0.18)} 0%, transparent 58%)`;

  const palette: PaletteTokens = { fg, muted, accent, onAccent, innerTileBg, trackBg };

  const radiusClass =
    design.cornerStyle === 'compact'
      ? 'rounded-[18px]'
      : design.cornerStyle === 'rounded'
        ? 'rounded-[28px]'
        : 'rounded-[24px]';

  const compact = compactPreview || size === '2x1';
  const square = !compactPreview && size === '2x2';
  const tall = !compactPreview && size === '4x3';

  const sizeClass = compactPreview
    ? 'min-h-[96px] w-full'
    : size === '1x1'
      ? 'h-[96px] w-[96px]'
      : size === '2x1'
        ? 'h-[98px] w-full'
        : size === '2x2'
          ? 'h-[184px] w-[184px]'
          : size === '3x2'
            ? 'h-[264px] w-[208px]'
            : size === '4x2'
              ? 'h-[172px] w-full'
              : 'h-[288px] w-full';

  const blocks = effectiveBlocks(design);
  const hasImage = Boolean(design.imageUrl) && !imgFailed;
  const hasLive = design.liveSource && design.liveSource !== 'none';
  const targetChip = describeLinkTarget(design);
  const isBrowserTarget = design.openMode === 'browser';
  const canLaunch = Boolean(
    onLaunchTarget && (design.url || design.targetPackage || design.targetActivity)
  );

  const renderBlock = (block: WidgetBlock, idx: number, isSecondary = false, miniTile = false) => {
    const compactTwoUp = compact && blocks.length >= 2;
    const squareTwoUp = square && blocks.length >= 2;
    const tight = miniTile || compactTwoUp || squareTwoUp;
    switch (block.type) {
      case 'countdown': {
        const dInfo = computeDaysUntil(block.targetDate || '');
        const daysLabel = dInfo ? `${dInfo.days === 0 ? 'Today' : `${Math.abs(dInfo.days)}d`}` : design.metricValue || 'Soon';
        const subBadge = dInfo?.badge || '';
        const denseStack = tall && blocks.length >= 3 && layoutMode !== 'split-hero' && layoutMode !== 'bento-mosaic';
        return (
          <div
            key={block.id || idx}
            data-testid={`widget-block-countdown`}
            className={`flex ${square ? 'flex-col items-center justify-center text-center' : 'items-center justify-between gap-2.5'} rounded-2xl ${isSecondary || finish === 'layered-bento' ? 'p-2.5' : denseStack ? 'py-0.5' : 'py-1'}`}
            style={{ backgroundColor: isSecondary || layoutMode === 'bento-mosaic' ? innerTileBg : 'transparent' }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em]" style={{ color: accent }}>
                <CalendarDays className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{block.targetDate || 'Target date'}</span>
              </div>
              <div className={`mt-0.5 truncate font-display font-semibold leading-tight ${square ? 'text-[14px]' : denseStack ? 'text-[15px]' : tall ? 'text-[18px]' : 'text-[16px]'}`}>
                {block.eventTitle || design.title}
              </div>
              {block.note && !compact && (
                <div className={`mt-0.5 truncate ${denseStack ? 'text-[10px]' : 'text-[11px]'}`} style={{ color: muted }}>
                  {block.note}
                </div>
              )}
            </div>
            <div
              className={`flex shrink-0 flex-col items-center justify-center rounded-2xl text-center ${denseStack ? 'px-2.5 py-1' : 'px-3 py-1.5'}`}
              style={{ backgroundColor: mixHexAlpha(accent, 0.18), color: accent }}
            >
              <span
                data-testid="widget-countdown-days"
                className={`font-display font-bold tabular-nums leading-none ${compact ? 'text-[20px]' : denseStack ? 'text-[22px]' : square ? 'text-[24px]' : 'text-[26px]'}`}
              >
                {daysLabel}
              </span>
              {subBadge && (
                <span className="mt-0.5 text-[9px] font-semibold opacity-85">
                  {subBadge === 'Today' ? 'happening' : dInfo && dInfo.days > 0 ? 'to go' : 'past'}
                </span>
              )}
            </div>
          </div>
        );
      }

      case 'ring_gauge': {
        const cur = block.current ?? design.currentValue ?? 0;
        const tgt = Math.max(1, block.target ?? design.targetValue ?? 100);
        const step = Math.max(1, block.step ?? design.stepSize ?? 1);
        const pct = Math.max(0, Math.min(100, Math.round((cur / tgt) * 100)));
        const ringLbl = tgt !== 100 ? `${cur}/${tgt}` : `${pct}%`;

        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-ring"
            className={`flex ${square || (layoutMode === 'bento-mosaic' && blocks.length > 1) ? 'flex-col items-center justify-between gap-2 text-center' : 'items-center justify-between gap-3'} rounded-2xl ${layoutMode === 'bento-mosaic' ? 'p-2.5' : ''}`}
            style={{ backgroundColor: layoutMode === 'bento-mosaic' ? innerTileBg : 'transparent' }}
          >
            <div className="min-w-0 flex-1">
              <div className={`truncate font-display font-semibold leading-tight ${compact ? 'text-[13px]' : 'text-[14px]'}`}>
                {block.label || design.title}
              </div>
              {!compact && (
                <div className="mt-0.5 truncate text-[11px] tabular-nums" style={{ color: muted }}>
                  {block.unit ? `${cur} of ${tgt} ${block.unit}` : `${pct}% complete`}
                </div>
              )}
              {!compact && (
                <div className={`mt-2 flex items-center gap-1.5 ${square || (layoutMode === 'bento-mosaic' && blocks.length > 1) ? 'justify-center' : ''}`}>
                  <button
                    type="button"
                    data-testid="widget-progress-minus"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate?.(adjustBlockProgress(design, block.id, -1));
                    }}
                    disabled={!onUpdate}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform active:scale-90 disabled:opacity-50"
                    style={{ backgroundColor: layoutMode === 'bento-mosaic' ? trackBg : innerTileBg, color: fg }}
                    aria-label={`Decrease by ${step}`}
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-testid="widget-progress-plus"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate?.(adjustBlockProgress(design, block.id, 1));
                    }}
                    disabled={!onUpdate}
                    className="inline-flex h-7 items-center gap-0.5 rounded-full px-3 text-[11px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50"
                    style={{ backgroundColor: accent, color: onAccent }}
                    aria-label={`Increase by ${step}`}
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    <span>{step}</span>
                  </button>
                </div>
              )}
            </div>
            <ProgressRing
              percent={pct}
              label={ringLbl}
              accent={accent}
              track={trackBg}
              fg={fg}
              size={compact ? 48 : square ? 64 : tall && blocks.length === 1 ? 88 : 68}
              stroke={compact ? 5.5 : tall && blocks.length === 1 ? 8 : 7}
            />
          </div>
        );
      }

      case 'bar_meter': {
        const cur = block.current ?? design.currentValue ?? 0;
        const tgt = Math.max(1, block.target ?? design.targetValue ?? 100);
        const step = Math.max(1, block.step ?? design.stepSize ?? 1);
        const isNarrowSplit =
          blocks.length >= 2 && (layoutMode === 'split-hero' || layoutMode === 'bento-mosaic');
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-bar"
            className="flex flex-col justify-between gap-2 rounded-2xl p-2.5"
            style={{ backgroundColor: innerTileBg }}
          >
            <div className={isNarrowSplit ? 'flex flex-col gap-0.5' : 'flex items-baseline justify-between gap-2'}>
              <div className={`min-w-0 truncate font-display font-semibold ${isNarrowSplit ? 'text-[12px] leading-tight' : 'flex-1 text-[13px]'}`}>
                {block.label || design.title}
              </div>
              <div className={`shrink-0 font-bold tabular-nums ${isNarrowSplit ? 'text-[11px]' : 'text-[11px]'}`} style={{ color: accent }}>
                {cur}/{tgt} {block.unit || ''}
              </div>
            </div>
            <SegmentedMeterBar
              current={cur}
              target={tgt}
              segments={block.segments}
              accent={accent}
              track={trackBg}
              tall={tall}
            />
            {!compact && (
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  data-testid="widget-progress-minus"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate?.(adjustBlockProgress(design, block.id, -1));
                  }}
                  disabled={!onUpdate}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full transition-transform active:scale-90 disabled:opacity-50"
                  style={{ backgroundColor: trackBg, color: fg }}
                  aria-label={`Decrease by ${step}`}
                >
                  <Minus className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="widget-progress-plus"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate?.(adjustBlockProgress(design, block.id, 1));
                  }}
                  disabled={!onUpdate}
                  className="inline-flex h-6 items-center gap-0.5 rounded-full px-2.5 text-[10px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: accent, color: onAccent }}
                  aria-label={`Increase by ${step}`}
                >
                  <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>{step}</span>
                </button>
              </div>
            )}
          </div>
        );
      }

      case 'streak_dots': {
        const days = block.days ?? [];
        const completed = days.filter((d) => d.done).length;
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-streak"
            className="flex flex-col justify-between gap-2 rounded-2xl p-2.5"
            style={{ backgroundColor: innerTileBg }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[11px] font-semibold">{block.label || 'Streak'}</span>
              <span className="shrink-0 text-[10px] font-semibold tabular-nums" style={{ color: accent }}>
                {completed}/{days.length}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.slice(0, 7).map((d, dIdx) => (
                <button
                  key={`${d.label}-${dIdx}`}
                  type="button"
                  data-testid={`widget-streak-dot-${dIdx}`}
                  data-done={d.done ? 'true' : 'false'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate?.(toggleStreakDot(design, block.id, dIdx));
                  }}
                  disabled={!onUpdate}
                  className="flex h-7 flex-col items-center justify-center rounded-xl text-[10px] font-bold transition-transform active:scale-90 disabled:opacity-80"
                  style={{
                    backgroundColor: d.done ? accent : trackBg,
                    color: d.done ? onAccent : muted,
                  }}
                >
                  <span>{d.label}</span>
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'checklist': {
        const rows = block.items ?? [];
        const denseStack = tall && blocks.length >= 3 && layoutMode !== 'split-hero' && layoutMode !== 'bento-mosaic';
        const maxRows = compact ? 2 : squareTwoUp ? 2 : square ? 3 : denseStack ? 2 : tall ? 4 : 3;
        return (
          <div key={block.id || idx} data-testid="widget-block-checklist" className="flex flex-col gap-1">
            {block.label && !compactTwoUp && (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-semibold" style={{ color: muted }}>
                  {block.label}
                </span>
                <span className="text-[10px] font-semibold tabular-nums" style={{ color: accent }}>
                  {rows.filter((r) => r.done).length}/{rows.length}
                </span>
              </div>
            )}
            <ul className="space-y-1">
              {rows.slice(0, maxRows).map((row, rIdx) => (
                <li key={`${row.text}-${rIdx}`}>
                  <button
                    type="button"
                    data-testid={`widget-check-row-${rIdx}`}
                    data-checked={row.done ? 'true' : 'false'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate?.(toggleBlockChecklistItem(design, block.id, rIdx));
                    }}
                    disabled={!onUpdate}
                    className={`flex w-full items-center gap-2 rounded-xl text-left transition-all active:scale-[0.99] ${
                      compact || square || denseStack ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
                    }`}
                    style={{ backgroundColor: innerTileBg }}
                  >
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-md border ${
                        compact || square ? 'h-3.5 w-3.5' : 'h-4 w-4'
                      }`}
                      style={{
                        backgroundColor: row.done ? accent : 'transparent',
                        borderColor: row.done ? accent : mixHexAlpha(fg, 0.4),
                        color: onAccent,
                      }}
                    >
                      {row.done && <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />}
                    </span>
                    <span className={`truncate font-medium ${row.done ? 'line-through opacity-60' : ''}`}>
                      {row.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      }

      case 'flashcard': {
        const entries = block.entries && block.entries.length > 0 ? block.entries : [design.title];
        const curIdx = Math.max(0, Math.min(entries.length - 1, block.activeIndex ?? 0));
        const { front, back } = splitFlashcardEntry(entries[curIdx]);
        const denseStack = tall && blocks.length >= 3 && layoutMode !== 'split-hero' && layoutMode !== 'bento-mosaic';
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-flashcard"
            className={`flex flex-col justify-between rounded-2xl ${denseStack ? 'gap-1 p-2' : 'gap-2 p-3'}`}
            style={{ backgroundColor: innerTileBg }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.06em]" style={{ color: accent }}>
                {block.label || design.title}
              </span>
              <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums" style={{ backgroundColor: trackBg, color: fg }}>
                {curIdx + 1}/{entries.length}
              </span>
            </div>
            <div className="min-w-0">
              <div
                data-testid="widget-flashcard-front"
                className={`font-display font-bold leading-snug ${
                  denseStack ? 'truncate text-[13px]' : square ? 'text-[14px]' : tall ? 'text-[18px]' : 'text-[15px]'
                }`}
              >
                {front}
              </div>
              {back && (
                <div className={`mt-0.5 truncate ${denseStack ? 'text-[11px]' : 'text-[12px]'}`} style={{ color: muted }}>
                  {back}
                </div>
              )}
            </div>
            {entries.length > 1 && !compact && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  data-testid="widget-flashcard-next"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate?.(cycleFlashcard(design, block.id, 1));
                  }}
                  disabled={!onUpdate}
                  className={`inline-flex items-center gap-1 rounded-full font-semibold transition-transform active:scale-95 disabled:opacity-60 ${
                    denseStack ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'
                  }`}
                  style={{ backgroundColor: accent, color: onAccent }}
                >
                  <span>{block.ctaLabel || 'Next'}</span>
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        );
      }

      case 'live_clock': {
        const zClock = formatZonedClock(now, block.offsetMinutes ?? 0);
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-clock"
            className={`flex flex-col justify-between rounded-2xl ${
              tight ? 'gap-0.5 px-2 py-1.5' : tall ? 'gap-1.5 p-3' : 'gap-1 p-2.5'
            }`}
            style={{ backgroundColor: layoutMode === 'bento-mosaic' || blocks.length > 1 ? innerTileBg : 'transparent' }}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className={`truncate font-semibold ${tight ? 'text-[10px]' : 'text-[11px]'}`} style={{ color: muted }}>
                {block.cityLabel || 'Local'}
              </span>
              {block.badgeText && (
                <span
                  className={`shrink-0 rounded-full font-semibold ${tight ? 'px-1.5 py-0 text-[8px]' : 'px-2 py-0.5 text-[9px]'}`}
                  style={{ backgroundColor: trackBg, color: accent }}
                >
                  {block.badgeText}
                </span>
              )}
            </div>
            <div
              className={`font-display font-bold tracking-tight tabular-nums leading-none ${
                compactTwoUp
                  ? 'text-[21px]'
                  : compact
                    ? 'text-[25px]'
                    : squareTwoUp
                      ? 'text-[21px]'
                      : square
                        ? 'text-[30px]'
                        : blocks.length > 1
                          ? tall
                            ? 'text-[36px]'
                            : 'text-[30px]'
                          : tall
                            ? 'text-[46px]'
                            : 'text-[38px]'
              }`}
              style={{ color: accent }}
            >
              {zClock.time}
            </div>
            <div className={`truncate font-medium ${tight ? 'text-[9px]' : 'text-[10px]'}`} style={{ color: muted }}>
              {zClock.date}
            </div>
          </div>
        );
      }

      case 'hero_stat':
        return (
          <div key={block.id || idx} data-testid="widget-block-stat" className="min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <span className={`truncate font-medium ${tight ? 'text-[10px]' : 'text-[11px]'}`} style={{ color: muted }}>
                {block.label || design.title}
              </span>
              {compact && hasLive && idx === 0 && (
                <button
                  type="button"
                  data-testid="widget-refresh-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRefreshLive?.(design);
                  }}
                  disabled={!onRefreshLive || refreshing}
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 disabled:opacity-60"
                  style={{ backgroundColor: innerTileBg, color: accent }}
                  title="Refresh live feed"
                  aria-label="Refresh live feed"
                >
                  <RefreshCw className={`h-2.5 w-2.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                </button>
              )}
            </div>
            <div
              data-testid="widget-metric-value"
              className={`mt-0.5 truncate font-display font-bold tracking-tight tabular-nums leading-none ${
                compactTwoUp
                  ? 'text-[22px]'
                  : compact
                    ? 'text-[24px]'
                    : squareTwoUp
                      ? 'text-[25px]'
                      : square
                        ? 'text-[30px]'
                        : tall
                          ? 'text-[40px]'
                          : 'text-[34px]'
              }`}
              style={{ color: accent }}
            >
              {block.value || design.metricValue || '—'}
            </div>
            {(block.caption || design.metricLabel) && (
              <div className={`mt-0.5 truncate ${tight ? 'text-[10px]' : 'mt-1 text-[11px]'}`} style={{ color: muted }}>
                {block.caption || design.metricLabel}
              </div>
            )}
          </div>
        );

      case 'sparkline': {
        const pts = block.points && block.points.length >= 2 ? block.points : design.sparkline;
        if (!pts || pts.length < 2) return null;
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-sparkline"
            className={`flex flex-col justify-between rounded-2xl ${tight ? 'p-1.5' : 'p-2.5'}`}
            style={{ backgroundColor: innerTileBg }}
          >
            <SparklineChart
              values={pts}
              accent={accent}
              height={compactTwoUp ? 24 : squareTwoUp ? 28 : tall ? 64 : 42}
              idSuffix={`${design.id}-${block.id || idx}`}
            />
            <div className="mt-1 flex items-center justify-between gap-1 text-[9px]" style={{ color: muted }}>
              <span className="truncate">{block.label || 'Trend'}</span>
              {!compactTwoUp && (
                <span className="shrink-0 truncate">{design.lastUpdated || `${pts.length} pts`}</span>
              )}
            </div>
          </div>
        );
      }

      case 'action_tiles': {
        const tiles = (block.tiles && block.tiles.length > 0 ? block.tiles : design.actions).slice(
          0,
          compact ? 2 : 4
        );
        return (
          <div key={block.id || idx} data-testid="widget-block-actions" className="flex flex-col gap-1">
            {block.label && !compact && !squareTwoUp && (
              <div className="truncate font-display text-[12px] font-semibold">{block.label}</div>
            )}
            <div className={`grid gap-1.5 ${square && tiles.length > 2 ? 'grid-cols-2' : square || tiles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {tiles.map((tile, tIdx) => (
                <a
                  key={`${tile.label}-${tIdx}`}
                  href={onLaunchTarget ? undefined : tile.url || undefined}
                  target={onLaunchTarget ? undefined : '_blank'}
                  rel={onLaunchTarget ? undefined : 'noreferrer'}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onLaunchTarget) {
                      e.preventDefault();
                      onLaunchTarget(
                        design,
                        tile.url || design.url,
                        tile.targetPackage,
                        tile.targetActivity
                      );
                    }
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-1 rounded-xl font-semibold transition-transform active:scale-[0.97] ${
                    tight ? 'px-2.5 py-1.5 text-[10px]' : 'px-3 py-2 text-[11px]'
                  }`}
                  style={{
                    backgroundColor: tIdx === 0 && (finish === 'obsidian-bold' || finish === 'dot-matrix') ? accent : innerTileBg,
                    color: tIdx === 0 && (finish === 'obsidian-bold' || finish === 'dot-matrix') ? onAccent : fg,
                  }}
                >
                  <span className="truncate">{tile.label}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        );
      }

      case 'media_card': {
        const isNarrowSplit =
          blocks.length >= 2 && (layoutMode === 'split-hero' || layoutMode === 'bento-mosaic');
        if (isNarrowSplit && !compact && !square) {
          return (
            <div
              key={block.id || idx}
              data-testid="widget-block-media"
              className="flex flex-col justify-between gap-2 rounded-2xl p-2.5"
              style={{ backgroundColor: innerTileBg }}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="h-10 w-10 shrink-0 overflow-hidden rounded-xl"
                  style={{ backgroundColor: trackBg }}
                >
                  {hasImage ? (
                    <img
                      src={design.imageUrl}
                      alt={block.label || design.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Disc3 className="h-5 w-5 opacity-75" style={{ color: accent }} aria-hidden="true" />
                    </div>
                  )}
                </div>
                {(block.badge || design.buttonLabel) && (
                  <span
                    className="max-w-[78px] truncate rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                    style={{ backgroundColor: accent, color: onAccent }}
                  >
                    {block.badge || design.buttonLabel || 'Open'}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate font-display text-[13px] font-semibold leading-tight">
                  {block.label || design.title}
                </div>
                {(block.subtitle || design.subtitle) && (
                  <p className="mt-0.5 truncate text-[10px] leading-snug" style={{ color: muted }}>
                    {block.subtitle || design.subtitle}
                  </p>
                )}
              </div>
            </div>
          );
        }
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-media"
            className={`flex ${square && !squareTwoUp ? 'flex-col items-center text-center' : 'items-center'} ${tight ? 'gap-2' : 'gap-3'}`}
          >
            <div
              className={`shrink-0 overflow-hidden ${
                compactTwoUp || squareTwoUp
                  ? 'h-9 w-9 rounded-xl'
                  : compact
                    ? 'h-11 w-11 rounded-xl'
                    : square
                      ? 'h-14 w-14 rounded-2xl'
                      : tall
                        ? 'h-20 w-20 rounded-2xl'
                        : 'h-14 w-14 rounded-2xl'
              }`}
              style={{ backgroundColor: trackBg }}
            >
              {hasImage ? (
                <img
                  src={design.imageUrl}
                  alt={block.label || design.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Disc3 className="h-5 w-5 opacity-75" style={{ color: accent }} aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className={`truncate font-display font-semibold leading-tight ${tight ? 'text-[12px]' : 'text-[15px]'}`}>
                {block.label || design.title}
              </div>
              {(block.subtitle || design.subtitle) && (
                <p
                  className={`mt-0.5 truncate leading-snug ${tight ? 'text-[10px]' : 'text-[11px]'}`}
                  style={{ color: muted }}
                >
                  {block.subtitle || design.subtitle}
                </p>
              )}
            </div>
            {!square && !compactTwoUp && (block.badge || design.buttonLabel) && (
              <span
                className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold"
                style={{ backgroundColor: accent, color: onAccent }}
              >
                {block.badge || design.buttonLabel || 'Open'}
              </span>
            )}
          </div>
        );
      }

      case 'quote_note':
      default:
        return (
          <div
            key={block.id || idx}
            data-testid="widget-block-note"
            className={`flex flex-col justify-center gap-1 rounded-2xl ${tight ? 'p-2' : 'p-2.5'}`}
            style={{ backgroundColor: blocks.length > 1 || layoutMode === 'bento-mosaic' ? innerTileBg : 'transparent' }}
          >
            <p className={`${tall ? 'line-clamp-3 text-[13px]' : 'line-clamp-2 text-[12px]'} font-medium leading-snug`}>
              {block.text || design.subtitle || design.title}
            </p>
            {block.author && !compactTwoUp && (
              <span className="truncate text-[10px] font-semibold" style={{ color: accent }}>
                — {block.author}
              </span>
            )}
          </div>
        );
    }
  };

  // Layout arrangement across the 5 layoutModes + size constraints
  const renderBlocksLayout = () => {
    if (compact) {
      if (blocks.length >= 2) {
        return (
          <div className="grid min-w-0 flex-1 grid-cols-12 items-center gap-2">
            <div className="col-span-6 min-w-0">{renderBlock(blocks[0], 0, false, true)}</div>
            <div className="col-span-6 min-w-0">{renderBlock(blocks[1], 1, true, true)}</div>
          </div>
        );
      }
      return <div className="min-w-0 flex-1">{renderBlock(blocks[0], 0, false, true)}</div>;
    }
    if (square) {
      if (blocks.length >= 2) {
        return (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            {renderBlock(blocks[0], 0, false, true)}
            {renderBlock(blocks[1], 1, true, true)}
          </div>
        );
      }
      return <div className="flex flex-1 flex-col justify-center gap-1.5">{renderBlock(blocks[0], 0, false)}</div>;
    }
    if (layoutMode === 'compact-bar') {
      if (blocks.length >= 2) {
        return (
          <div className="grid min-w-0 flex-1 grid-cols-12 items-center gap-2.5">
            <div className="col-span-7 min-w-0">{renderBlock(blocks[0], 0, false)}</div>
            <div className="col-span-5 min-w-0">{renderBlock(blocks[1], 1, true)}</div>
          </div>
        );
      }
      return <div className="min-w-0 flex-1">{renderBlock(blocks[0], 0, false)}</div>;
    }
    if (blocks.length >= 2 && (layoutMode === 'split-hero' || layoutMode === 'bento-mosaic')) {
      const [first, ...rest] = blocks;
      return (
        <div className="grid min-h-0 flex-1 grid-cols-12 items-stretch gap-2.5">
          <div className="col-span-6 flex min-w-0 flex-col justify-center">
            {renderBlock(first, 0, false)}
          </div>
          <div className="col-span-6 flex min-w-0 flex-col justify-center gap-2">
            {rest.slice(0, tall ? 2 : 2).map((b, rIdx) => renderBlock(b, rIdx + 1, true, !tall && rest.length >= 2))}
          </div>
        </div>
      );
    }
    const denseStack = tall && blocks.length >= 3;
    return (
      <div
        className={`flex min-h-0 flex-1 flex-col overflow-hidden ${
          denseStack ? 'justify-between gap-1.5' : 'justify-center gap-2'
        }`}
      >
        {blocks.slice(0, tall ? 3 : 2).map((b, idx) => renderBlock(b, idx, idx > 0))}
      </div>
    );
  };

  return (
    <div
      data-testid="live-widget-card"
      data-color-mode={design.colorMode}
      data-kind={design.kind}
      data-layout-mode={layoutMode}
      data-surface-finish={finish}
      data-size={size}
      data-visual-style={design.visualStyle}
      data-open-mode={design.openMode || 'auto'}
      onClick={canLaunch ? () => onLaunchTarget?.(design) : undefined}
      role={canLaunch ? 'button' : undefined}
      tabIndex={canLaunch ? 0 : undefined}
      onKeyDown={
        canLaunch
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onLaunchTarget?.(design);
              }
            }
          : undefined
      }
      style={{
        backgroundColor: baseBg,
        backgroundImage: gradientImage,
        backgroundSize: finish === 'dot-matrix' ? '11px 11px' : undefined,
        color: fg,
        borderColor,
      }}
      className={`relative flex flex-col justify-between overflow-hidden border shadow-xl shadow-black/20 transition-all duration-200 ${
        canLaunch ? 'cursor-pointer active:scale-[0.99]' : ''
      } ${finish === 'frosted-glass' ? 'backdrop-blur-xl' : ''} ${radiusClass} ${sizeClass} ${
        compact ? 'px-3 py-2' : 'p-3'
      }`}
    >
      {(finish === 'frosted-glass' || finish === 'layered-bento') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent 8%, ${mixHexAlpha('#FFFFFF', finish === 'frosted-glass' ? 0.36 : 0.14)} 50%, transparent 92%)`,
          }}
        />
      )}

      {/* Clean header row with eyebrow, destination pill, and live sync trigger */}
      {!compact && (design.eyebrow || targetChip || hasLive) && (
        <div className="relative mb-1.5 flex shrink-0 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {design.eyebrow ? (
              finish === 'dot-matrix' ? (
                <span
                  className="inline-flex max-w-full items-center gap-1.5 truncate font-mono text-[10px] font-bold uppercase tracking-[0.12em]"
                  style={{ color: fg }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span className="truncate">{design.eyebrow}</span>
                </span>
              ) : (
                <span
                  className="inline-flex max-w-full items-center truncate rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: mixHexAlpha(accent, 0.18), color: accent }}
                >
                  {design.eyebrow}
                </span>
              )
            ) : targetChip ? (
              <span
                data-testid="widget-target-pill"
                className="inline-flex max-w-full items-center gap-1 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: innerTileBg, color: accent }}
              >
                {isBrowserTarget ? (
                  <Globe className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Smartphone className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{targetChip}</span>
              </span>
            ) : null}
          </div>

          {hasLive ? (
            <button
              type="button"
              data-testid="widget-refresh-btn"
              onClick={(e) => {
                e.stopPropagation();
                onRefreshLive?.(design);
              }}
              disabled={!onRefreshLive || refreshing}
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
              style={{ backgroundColor: innerTileBg, color: accent }}
              title="Refresh live feed"
            >
              <RefreshCw className={`h-2.5 w-2.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              {!square && <span>{refreshing ? 'Syncing' : 'Refresh'}</span>}
            </button>
          ) : design.eyebrow && targetChip && !square ? (
            <span
              data-testid="widget-target-pill"
              className="inline-flex max-w-[130px] shrink-0 items-center gap-1 truncate text-[10px] font-medium"
              style={{ color: muted }}
            >
              {isBrowserTarget ? (
                <Globe className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              ) : (
                <Smartphone className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{targetChip}</span>
            </span>
          ) : null}
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col justify-center">
        {renderBlocksLayout()}
      </div>
    </div>
  );
}
