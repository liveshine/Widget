import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Disc3,
  Globe,
  Image as ImageIcon,
  Minus,
  Plus,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import { bestOnColor, ensureReadableText, type M3ColorScheme } from '../utils/materialTheme';
import {
  adjustProgress,
  completedCount,
  describeLinkTarget,
  getCustomPropBool,
  getCustomPropValue,
  normalizedChecked,
  toggleChecklistItem,
  type WidgetDesign,
  type WidgetSize,
} from '../utils/widgetSchema';

interface WidgetRendererProps {
  design: WidgetDesign;
  scheme: M3ColorScheme;
  sizeOverride?: WidgetSize;
  compactPreview?: boolean;
  onUpdate?: (next: WidgetDesign) => void;
  onRefreshLive?: (design: WidgetDesign) => void;
  onLaunchTarget?: (design: WidgetDesign, overrideUrl?: string) => void;
  refreshing?: boolean;
}

function useLiveClock(): { time: string; date: string; day: string; monthYear: string } {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const day = now.toLocaleDateString(undefined, { weekday: 'long' });
  const monthYear = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  return { time: `${hours}:${minutes}`, date, day, monthYear };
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
  const clock = useLiveClock();
  const size = sizeOverride ?? design.sizePreset;

  useEffect(() => {
    setImgFailed(false);
  }, [design.imageUrl]);

  const isDynamic = design.colorMode === 'dynamic';
  const style = design.visualStyle || 'bento';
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
    style === 'glass'
      ? mixHexAlpha('#FFFFFF', 0.09)
      : style === 'bold'
        ? mixHexAlpha(accent, 0.16)
        : isDynamic
          ? scheme.surfaceHighest
          : mixHexAlpha(fg, 0.08);
  const trackBg = isDynamic ? scheme.secondaryContainer : mixHexAlpha(fg, 0.15);
  const borderColor =
    style === 'glass'
      ? mixHexAlpha('#FFFFFF', 0.24)
      : style === 'bold'
        ? mixHexAlpha(accent, 0.42)
        : style === 'minimal'
          ? mixHexAlpha(fg, 0.12)
          : mixHexAlpha(accent, 0.2);

  const gradientImage =
    style === 'glass'
      ? `radial-gradient(115% 85% at 100% 0%, ${mixHexAlpha(accent, 0.24)} 0%, transparent 58%), linear-gradient(145deg, ${mixHexAlpha(baseBg, 0.96)} 0%, ${mixHexAlpha(baseBg, 0.9)} 100%)`
      : style === 'bold'
        ? `linear-gradient(135deg, ${mixHexAlpha(accent, 0.28)} 0%, ${mixHexAlpha(accent, 0.06)} 58%, transparent 100%)`
        : style === 'minimal'
          ? 'none'
          : `radial-gradient(115% 88% at 100% 0%, ${mixHexAlpha(accent, 0.18)} 0%, transparent 56%)`;

  const radiusClass =
    design.cornerStyle === 'compact'
      ? 'rounded-[18px]'
      : design.cornerStyle === 'rounded'
        ? 'rounded-[28px]'
        : 'rounded-[24px]';

  const compact = compactPreview || size === '2x1';
  const square = !compactPreview && size === '2x2';
  const tall = !compactPreview && size === '4x3';
  const wide = size === '4x2' || size === '4x3';

  const sizeClass = compactPreview
    ? 'min-h-[96px] w-full'
    : size === '2x1'
      ? 'h-[92px] w-full'
      : size === '2x2'
        ? 'h-[178px] w-[178px]'
        : size === '4x2'
          ? 'h-[168px] w-full'
          : 'h-[248px] w-full';

  const today = new Date();
  const hasImage = Boolean(design.imageUrl) && !imgFailed;
  const checked = normalizedChecked(design);
  const doneCount = completedCount(design);
  const hasLive = design.liveSource && design.liveSource !== 'none';
  const hasTargetRatio = design.targetValue > 0 && design.targetValue !== 100;
  const ringLabel = hasTargetRatio
    ? `${design.currentValue}/${design.targetValue}`
    : `${design.progressPercent}%`;

  const showEyebrow = getCustomPropBool(design, 'showEyebrow', true);
  const showSubtitle = getCustomPropBool(design, 'showSubtitle', true);
  const density = getCustomPropValue(design, 'density', 'cozy');
  const tightPad = density === 'compact';
  const targetChip = describeLinkTarget(design);
  const isBrowserTarget = design.openMode === 'browser';
  const canLaunch = Boolean(onLaunchTarget && (design.url || design.targetPackage));

  const actionTiles =
    design.actions.length > 0
      ? design.actions.slice(0, compact || square ? 2 : 4)
      : [{ label: design.buttonLabel || 'Open', url: design.url }];

  return (
    <div
      data-testid="live-widget-card"
      data-color-mode={design.colorMode}
      data-kind={design.kind}
      data-size={size}
      data-visual-style={style}
      data-density={density}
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
        color: fg,
        borderColor,
      }}
      className={`relative flex flex-col justify-between overflow-hidden border shadow-xl shadow-black/20 transition-all duration-200 ${
        canLaunch ? 'cursor-pointer active:scale-[0.99]' : ''
      } ${style === 'glass' ? 'backdrop-blur-xl' : ''} ${radiusClass} ${sizeClass} ${
        compact
          ? tightPad
            ? 'px-3 py-2'
            : 'px-3.5 py-2.5'
          : square
            ? tightPad
              ? 'p-2.5'
              : 'p-3'
            : tall
              ? tightPad
                ? 'p-3'
                : 'p-4'
              : tightPad
                ? 'p-2.5'
                : 'p-3.5'
      }`}
    >
      {/* Top specular highlight for Glass / Bento polish */}
      {(style === 'glass' || style === 'bento') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent 8%, ${mixHexAlpha('#FFFFFF', style === 'glass' ? 0.36 : 0.14)} 50%, transparent 92%)`,
          }}
        />
      )}

      {/* Top row: Eyebrow pill + target routing badge / Completion counter / Live refresh / tiny artwork thumb */}
      {!compact && design.kind !== 'image' && ((showEyebrow && design.eyebrow) || targetChip || hasLive || design.kind === 'list' || hasImage) && (
        <div className={`relative ${tightPad ? 'mb-1' : 'mb-1.5'} flex items-center justify-between gap-2`}>
          <div className="flex min-w-0 items-center gap-1.5">
            {hasImage && design.kind !== 'media' && !square && (
              <img
                src={design.imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-5 w-5 shrink-0 rounded-md object-cover ring-1 ring-white/20"
              />
            )}
            {showEyebrow && design.eyebrow ? (
              <span
                data-testid="widget-eyebrow-pill"
                className={`inline-flex items-center gap-1.5 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-[0.01em] ${
                  square ? 'max-w-[100px]' : 'max-w-[160px]'
                }`}
                style={{ backgroundColor: mixHexAlpha(accent, 0.18), color: accent }}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span className="truncate">{design.eyebrow}</span>
              </span>
            ) : targetChip ? (
              <span
                data-testid="widget-target-pill"
                className="inline-flex max-w-[160px] items-center gap-1 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: innerTileBg, color: accent }}
              >
                {isBrowserTarget ? (
                  <Globe className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Smartphone className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{targetChip}</span>
              </span>
            ) : (
              <span />
            )}
          </div>

          {design.kind === 'list' && design.items.length > 0 ? (
            <span
              data-testid="widget-checklist-count"
              className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
              style={{ backgroundColor: innerTileBg, color: accent }}
            >
              {doneCount}/{design.items.length}
            </span>
          ) : hasLive ? (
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
              <RefreshCw
                className={`h-2.5 w-2.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {!square && <span>{refreshing ? 'Syncing' : 'Refresh'}</span>}
            </button>
          ) : showEyebrow && design.eyebrow && targetChip && !square ? (
            <span
              data-testid="widget-target-pill"
              className="inline-flex max-w-[140px] shrink-0 items-center gap-1 truncate text-[10px] font-medium"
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

      {/* Main template body — structurally distinct per 2x1 / 2x2 / 4x2 / 4x3 */}
      <div className={`relative flex min-h-0 flex-1 flex-col ${square ? 'justify-between' : 'justify-center'}`}>
        {design.kind === 'progress' && (
          square ? (
            <div className="flex flex-1 flex-col items-center justify-between gap-1 text-center">
              <ProgressRing
                percent={design.progressPercent}
                label={ringLabel}
                accent={accent}
                track={trackBg}
                fg={fg}
                size={68}
                stroke={7}
              />
              <div className="w-full truncate font-display text-[13px] font-semibold leading-tight">
                {design.title}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="widget-progress-minus"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate?.(adjustProgress(design, -1));
                  }}
                  disabled={!onUpdate}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full transition-transform active:scale-90 disabled:opacity-50"
                  style={{ backgroundColor: innerTileBg, color: fg }}
                  aria-label={`Decrease by ${design.stepSize || 1}`}
                >
                  <Minus className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="widget-progress-plus"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate?.(adjustProgress(design, 1));
                  }}
                  disabled={!onUpdate}
                  className="inline-flex h-6 items-center gap-0.5 rounded-full px-2.5 text-[10px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: accent, color: onAccent }}
                  aria-label={`Increase by ${design.stepSize || 1}`}
                >
                  <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>{design.stepSize || 1}</span>
                </button>
              </div>
            </div>
          ) : tall ? (
            <div className="flex flex-1 flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 font-display text-[21px] font-semibold leading-tight">
                    {design.title}
                  </div>
                  <div className="mt-1 truncate text-[12px] font-medium tabular-nums" style={{ color: accent }}>
                    {design.metricLabel || `${design.progressPercent}% complete`}
                  </div>
                  {showSubtitle && design.subtitle && (
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug" style={{ color: muted }}>
                      {design.subtitle}
                    </p>
                  )}
                </div>
                <ProgressRing
                  percent={design.progressPercent}
                  label={ringLabel}
                  accent={accent}
                  track={trackBg}
                  fg={fg}
                  size={96}
                  stroke={9}
                />
              </div>
              <div
                className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2"
                style={{ backgroundColor: innerTileBg }}
              >
                <div className="min-w-0 flex-1">
                  <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: trackBg }}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(0, Math.min(100, design.progressPercent))}%`, backgroundColor: accent }}
                    />
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="widget-progress-minus"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate?.(adjustProgress(design, -1));
                    }}
                    disabled={!onUpdate}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-90 disabled:opacity-50"
                    style={{ backgroundColor: trackBg, color: fg }}
                    aria-label={`Decrease by ${design.stepSize || 1}`}
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-testid="widget-progress-plus"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate?.(adjustProgress(design, 1));
                    }}
                    disabled={!onUpdate}
                    className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-[11px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50"
                    style={{ backgroundColor: accent, color: onAccent }}
                    aria-label={`Increase by ${design.stepSize || 1}`}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{design.stepSize || 1}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div
                  className={`truncate font-display font-semibold leading-tight ${
                    compact ? 'text-[14px]' : 'text-[17px]'
                  }`}
                >
                  {design.title}
                </div>
                {!compact && (
                  <div className="mt-1 truncate text-[11px] tabular-nums" style={{ color: muted }}>
                    {design.metricLabel || `${design.progressPercent}% complete`}
                  </div>
                )}
                {!compact && (
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="widget-progress-minus"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate?.(adjustProgress(design, -1));
                      }}
                      disabled={!onUpdate}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform active:scale-90 disabled:opacity-50"
                      style={{ backgroundColor: innerTileBg, color: fg }}
                      aria-label={`Decrease by ${design.stepSize || 1}`}
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-testid="widget-progress-plus"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate?.(adjustProgress(design, 1));
                      }}
                      disabled={!onUpdate}
                      className="inline-flex h-7 items-center gap-0.5 rounded-full px-3 text-[11px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50"
                      style={{ backgroundColor: accent, color: onAccent }}
                      aria-label={`Increase by ${design.stepSize || 1}`}
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>{design.stepSize || 1}</span>
                    </button>
                    {design.progressPercent >= 100 && (
                      <span className="ml-0.5 text-[10px] font-semibold" style={{ color: accent }}>
                        Done
                      </span>
                    )}
                  </div>
                )}
              </div>
              <ProgressRing
                percent={design.progressPercent}
                label={ringLabel}
                accent={accent}
                track={trackBg}
                fg={fg}
                size={compact ? 50 : 74}
                stroke={compact ? 6 : 8}
              />
            </div>
          )
        )}

        {design.kind === 'metric' && (
          compact ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium" style={{ color: muted }}>
                  {design.title}
                </div>
                <div className="truncate text-[10px]" style={{ color: muted }}>
                  {design.metricLabel || design.subtitle}
                </div>
              </div>
              <div
                data-testid="widget-metric-value"
                className="shrink-0 font-display text-[26px] font-bold tracking-tight tabular-nums leading-none"
                style={{ color: accent }}
              >
                {design.metricValue || '—'}
              </div>
            </div>
          ) : square ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 text-center">
              <div className="w-full truncate text-[11px] font-medium" style={{ color: muted }}>
                {design.title}
              </div>
              <div
                data-testid="widget-metric-value"
                className="w-full truncate font-display text-[32px] font-bold tracking-tight tabular-nums leading-none"
                style={{ color: accent }}
              >
                {design.metricValue || '—'}
              </div>
              <div className="w-full truncate rounded-full px-2 py-0.5 text-[10px]" style={{ backgroundColor: innerTileBg, color: fg }}>
                {design.metricLabel || design.lastUpdated || 'Live'}
              </div>
            </div>
          ) : tall ? (
            <div className="flex flex-1 flex-col justify-between gap-2.5">
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium" style={{ color: muted }}>
                  {design.title}
                </div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <div
                    data-testid="widget-metric-value"
                    className="font-display text-[44px] font-bold tracking-tight tabular-nums leading-none"
                    style={{ color: accent }}
                  >
                    {design.metricValue || '—'}
                  </div>
                  <div className="truncate text-[12px] font-medium" style={{ color: fg }}>
                    {design.metricLabel}
                  </div>
                </div>
                {showSubtitle && design.subtitle && (
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug" style={{ color: muted }}>
                    {design.subtitle}
                  </p>
                )}
              </div>
              {design.sparkline && design.sparkline.length >= 2 && (
                <div className="w-full rounded-2xl p-2.5" style={{ backgroundColor: innerTileBg }}>
                  <SparklineChart
                    values={design.sparkline}
                    accent={accent}
                    height={56}
                    idSuffix={`${design.id}-lg`}
                  />
                  <div className="mt-1 flex items-center justify-between text-[10px]" style={{ color: muted }}>
                    <span>Trend ({design.sparkline.length} pts)</span>
                    <span>{design.lastUpdated || 'Live'}</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium" style={{ color: muted }}>
                  {design.title}
                </div>
                <div
                  data-testid="widget-metric-value"
                  className="mt-1 truncate font-display text-[36px] font-bold tracking-tight tabular-nums leading-none"
                  style={{ color: accent }}
                >
                  {design.metricValue || '—'}
                </div>
                <div className="mt-1.5 truncate text-[11px] leading-snug" style={{ color: muted }}>
                  {design.metricLabel || design.subtitle}
                </div>
              </div>
              {design.sparkline && design.sparkline.length >= 2 && (
                <div
                  className="w-[108px] shrink-0 rounded-2xl p-2"
                  style={{ backgroundColor: innerTileBg }}
                >
                  <SparklineChart
                    values={design.sparkline}
                    accent={accent}
                    height={42}
                    idSuffix={design.id}
                  />
                  <div className="mt-1 flex items-center justify-between text-[9px]" style={{ color: muted }}>
                    <span>Trend</span>
                    <span>{design.lastUpdated || 'Live'}</span>
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {design.kind === 'list' && (
          <div className="flex flex-col gap-1.5">
            <div className={`truncate font-display font-semibold leading-tight ${square ? 'text-[13px]' : 'text-[15px]'}`}>
              {design.title}
            </div>
            {design.items.length > 0 ? (
              <ul className="mt-0.5 space-y-1">
                {design.items.slice(0, compact ? 1 : square ? 3 : tall ? 5 : 3).map((item, idx) => {
                  const isDone = checked[idx] ?? false;
                  return (
                    <li key={`${item}-${idx}`}>
                      <button
                        type="button"
                        data-testid={`widget-check-row-${idx}`}
                        data-checked={isDone ? 'true' : 'false'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdate?.(toggleChecklistItem(design, idx));
                        }}
                        disabled={!onUpdate}
                        className={`flex w-full items-center gap-2 rounded-xl text-left transition-all active:scale-[0.99] disabled:opacity-90 ${
                          square ? 'px-2 py-1 text-[10px]' : tall ? 'px-3 py-2 text-[12px]' : 'px-2.5 py-1.5 text-[12px]'
                        }`}
                        style={{ backgroundColor: innerTileBg }}
                      >
                        <span
                          className={`flex shrink-0 items-center justify-center rounded-md border transition-colors ${
                            square ? 'h-3.5 w-3.5' : 'h-4 w-4'
                          }`}
                          style={{
                            backgroundColor: isDone ? accent : 'transparent',
                            borderColor: isDone ? accent : mixHexAlpha(fg, 0.4),
                            color: onAccent,
                          }}
                        >
                          {isDone && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
                        </span>
                        <span
                          className={`truncate font-medium ${isDone ? 'line-through opacity-60' : ''}`}
                        >
                          {item}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs" style={{ color: muted }}>
                {design.subtitle || 'Add checklist items in Edit.'}
              </p>
            )}
          </div>
        )}

        {design.kind === 'clock' && (
          square ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1.5 text-center">
              <div
                className="font-display text-[36px] font-bold tracking-tight tabular-nums leading-none"
                style={{ color: accent }}
              >
                {clock.time}
              </div>
              <div className="truncate text-[11px] font-medium">{clock.day}</div>
              {showSubtitle && design.subtitle && (
                <div
                  className="max-w-full truncate rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                  style={{ backgroundColor: innerTileBg, color: fg }}
                >
                  {design.subtitle}
                </div>
              )}
            </div>
          ) : tall ? (
            <div className="flex flex-1 flex-col justify-between gap-2">
              <div>
                <div
                  className="font-display text-[56px] font-bold tracking-tight tabular-nums leading-none"
                  style={{ color: accent }}
                >
                  {clock.time}
                </div>
                <div className="mt-2 truncate text-sm font-medium">{clock.date}</div>
              </div>
              {showSubtitle && design.subtitle && (
                <div
                  className="rounded-2xl px-3.5 py-2.5 text-xs font-medium"
                  style={{ backgroundColor: innerTileBg, color: fg }}
                >
                  {design.subtitle}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div
                  className={`font-display font-bold tracking-tight tabular-nums leading-none ${
                    compact ? 'text-[32px]' : wide ? 'text-[46px]' : 'text-[38px]'
                  }`}
                  style={{ color: accent }}
                >
                  {clock.time}
                </div>
                <div className={`mt-1.5 truncate font-medium ${compact ? 'text-[11px]' : 'text-xs'}`}>
                  {clock.date}
                </div>
              </div>
              {!compact && showSubtitle && design.subtitle && (
                <div
                  className="max-w-[130px] truncate rounded-2xl px-3 py-2 text-[11px] font-medium"
                  style={{ backgroundColor: innerTileBg, color: fg }}
                >
                  {design.subtitle}
                </div>
              )}
            </div>
          )
        )}

        {design.kind === 'calendar' && (
          square ? (
            <div className="flex flex-1 flex-col items-center justify-between gap-1.5 text-center">
              <div
                className="flex flex-col items-center justify-center rounded-2xl px-4 py-1.5"
                style={{ backgroundColor: mixHexAlpha(accent, 0.2) }}
              >
                <span className="text-[9px] font-semibold uppercase" style={{ color: fg }}>
                  {clock.day.slice(0, 3)}
                </span>
                <span className="font-display text-[28px] font-bold tabular-nums leading-none" style={{ color: accent }}>
                  {today.getDate()}
                </span>
              </div>
              <div
                className="w-full truncate rounded-xl px-2 py-1 text-[10px] font-medium"
                style={{ backgroundColor: innerTileBg }}
              >
                {design.items[0] || design.subtitle || clock.monthYear}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <div
                className={`flex shrink-0 flex-col items-center justify-center rounded-2xl text-center ${
                  compact ? 'px-2.5 py-1.5' : tall ? 'px-4 py-3' : 'px-3 py-2'
                }`}
                style={{ backgroundColor: mixHexAlpha(accent, 0.2) }}
              >
                <span
                  className={`font-display font-bold tabular-nums leading-none ${
                    compact ? 'text-[22px]' : tall ? 'text-[34px]' : 'text-[28px]'
                  }`}
                  style={{ color: accent }}
                >
                  {today.getDate()}
                </span>
                <span className="mt-0.5 text-[10px] font-semibold uppercase" style={{ color: fg }}>
                  {clock.day.slice(0, 3)}
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                {design.items.length > 0 && !compact ? (
                  design.items.slice(0, tall ? 4 : 2).map((item, idx) => (
                    <div
                      key={`${item}-${idx}`}
                      className={`truncate rounded-xl px-2.5 font-medium ${
                        tall ? 'py-2 text-[12px]' : 'py-1.5 text-[11px]'
                      }`}
                      style={{ backgroundColor: innerTileBg }}
                    >
                      {item}
                    </div>
                  ))
                ) : (
                  <div>
                    <div className="truncate text-sm font-semibold">{design.items[0] || clock.day}</div>
                    <div className="truncate text-[11px]" style={{ color: muted }}>
                      {clock.monthYear}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {design.kind === 'actions' && (
          <div className={`flex flex-col ${tall ? 'gap-2.5' : 'gap-2'}`}>
            <div className={`truncate font-display font-semibold leading-tight ${square ? 'text-[13px]' : 'text-[15px]'}`}>
              {design.title}
            </div>
            <div className={`grid gap-1.5 ${square ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {actionTiles.map((act, idx) => (
                <a
                  key={`${act.label}-${idx}`}
                  href={onLaunchTarget ? undefined : act.url || undefined}
                  target={onLaunchTarget ? undefined : '_blank'}
                  rel={onLaunchTarget ? undefined : 'noreferrer'}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onLaunchTarget) {
                      e.preventDefault();
                      onLaunchTarget(design, act.url || design.url);
                    }
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-1 rounded-2xl font-semibold transition-transform active:scale-[0.97] ${
                    compact ? 'px-2.5 py-1.5 text-[11px]' : tall ? 'px-3.5 py-3 text-[13px]' : 'px-3 py-2 text-[12px]'
                  }`}
                  style={{
                    backgroundColor: idx === 0 && style === 'bold' ? accent : innerTileBg,
                    color: idx === 0 && style === 'bold' ? onAccent : fg,
                  }}
                >
                  <span className="truncate">{act.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        {design.kind === 'media' && (
          square ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[14px]" style={{ backgroundColor: trackBg }}>
                {hasImage ? (
                  <img
                    src={design.imageUrl}
                    alt={design.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Disc3 className="h-6 w-6 opacity-70" style={{ color: accent }} aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="w-full truncate font-display text-[13px] font-semibold leading-tight">
                {design.title}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3.5">
              <div
                className={`shrink-0 overflow-hidden rounded-[14px] ${
                  compact ? 'h-12 w-12' : tall ? 'h-24 w-24' : 'h-16 w-16'
                }`}
                style={{ backgroundColor: trackBg }}
              >
                {hasImage ? (
                  <img
                    src={design.imageUrl}
                    alt={design.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Disc3 className="h-6 w-6 opacity-70" style={{ color: accent }} aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className={`truncate font-display font-semibold leading-tight ${tall ? 'text-[19px]' : 'text-[15px]'}`}>
                  {design.title}
                </div>
                {showSubtitle && design.subtitle && (
                  <p className={`mt-1 text-[11px] leading-snug ${tall ? 'line-clamp-3' : 'line-clamp-2'}`} style={{ color: muted }}>
                    {design.subtitle}
                  </p>
                )}
              </div>
            </div>
          )
        )}

        {design.kind === 'image' && (
          <div className="flex flex-1 flex-col justify-between gap-2">
            {!compact && (
              <div
                className={`w-full overflow-hidden rounded-[14px] ${
                  square ? 'h-20' : tall ? 'h-32' : 'h-[78px]'
                }`}
                style={{ backgroundColor: trackBg }}
              >
                {hasImage ? (
                  <img
                    src={design.imageUrl}
                    alt={design.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon className="h-6 w-6 opacity-60" style={{ color: accent }} aria-hidden="true" />
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center gap-2.5">
              {compact && hasImage && (
                <img
                  src={design.imageUrl}
                  alt={design.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-10 w-10 shrink-0 rounded-xl object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold leading-tight">{design.title}</div>
                {showSubtitle && design.subtitle && (
                  <p className="mt-0.5 truncate text-[11px]" style={{ color: muted }}>
                    {design.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {design.kind === 'text' && (
          <div className="flex flex-col gap-1.5">
            {hasImage && tall && (
              <img
                src={design.imageUrl}
                alt={design.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="mb-1 h-20 w-full rounded-2xl object-cover"
              />
            )}
            <div
              className={`font-display font-semibold leading-snug ${
                compact ? 'line-clamp-1 text-[15px]' : square ? 'line-clamp-2 text-[16px]' : tall ? 'line-clamp-3 text-[24px]' : 'line-clamp-2 text-[20px]'
              }`}
            >
              {design.title}
            </div>
            {showSubtitle && design.subtitle && (
              <p
                className={`leading-snug ${
                  compact ? 'line-clamp-1 text-[11px]' : tall ? 'line-clamp-3 text-[13px]' : 'line-clamp-2 text-xs'
                }`}
                style={{ color: muted }}
              >
                {design.subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Primary action pill on text/image/media/calendar cards */}
      {!compact &&
        !['progress', 'list', 'clock', 'actions', 'metric'].includes(design.kind) && (
          <div className={`relative flex items-center gap-2 ${square ? 'mt-1.5' : 'mt-2.5'}`}>
            <span
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold"
              style={{ backgroundColor: accent, color: onAccent }}
            >
              {design.buttonLabel || 'Open'}
            </span>
            {(targetChip || design.url) && !square && (
              <span className="truncate text-[10px]" style={{ color: muted }}>
                {targetChip || design.url.replace(/^https?:\/\//, '').split('/')[0]}
              </span>
            )}
          </div>
        )}
    </div>
  );
}
