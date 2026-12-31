import { useEffect, useState } from 'react';
import { ArrowUpRight, Disc3, Image as ImageIcon } from 'lucide-react';
import { bestOnColor, ensureReadableText, type M3ColorScheme } from '../utils/materialTheme';
import type { WidgetDesign, WidgetSize } from '../utils/widgetSchema';

interface WidgetRendererProps {
  design: WidgetDesign;
  scheme: M3ColorScheme;
  sizeOverride?: WidgetSize;
  compactPreview?: boolean;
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

export function WidgetRenderer({
  design,
  scheme,
  sizeOverride,
  compactPreview = false,
}: WidgetRendererProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const clock = useLiveClock();
  const size = sizeOverride ?? design.sizePreset;

  useEffect(() => {
    setImgFailed(false);
  }, [design.imageUrl]);

  const isDynamic = design.colorMode === 'dynamic';
  const bg = isDynamic ? scheme.surfaceContainer : design.backgroundColor;
  const fg = isDynamic
    ? scheme.onSurface
    : ensureReadableText(design.backgroundColor, design.textColor, 4.5);
  const muted = isDynamic ? scheme.onSurfaceVariant : mixHexAlpha(fg, 0.74);
  const accent = isDynamic
    ? scheme.primary
    : ensureReadableText(design.backgroundColor, design.accentColor, 3.0);
  const onAccent = isDynamic ? scheme.onPrimary : bestOnColor(accent);
  const trackBg = isDynamic ? scheme.secondaryContainer : mixHexAlpha(fg, 0.14);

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
    ? 'min-h-[86px] w-full'
    : size === '2x1'
      ? 'h-[92px] w-full'
      : size === '2x2'
        ? 'h-[176px] w-[176px]'
        : size === '4x2'
          ? 'h-[164px] w-full'
          : 'h-[238px] w-full';

  const today = new Date();
  const hasImage = Boolean(design.imageUrl) && !imgFailed;

  const actionButtons =
    design.actions.length > 0
      ? design.actions.slice(0, wide ? 3 : 2)
      : [{ label: design.buttonLabel || 'Open', url: design.url }];

  return (
    <div
      data-testid="live-widget-card"
      data-color-mode={design.colorMode}
      data-kind={design.kind}
      style={{ backgroundColor: bg, color: fg }}
      className={`relative flex flex-col justify-between overflow-hidden shadow-lg shadow-black/15 transition-colors duration-200 ${radiusClass} ${sizeClass} ${
        compact || square ? 'p-3.5' : 'p-4'
      }`}
    >
      {/* Subtle tonal top highlight inside Material 3 surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(120% 80% at 100% 0%, ${mixHexAlpha(
            accent,
            isDynamic ? 0.12 : 0.14
          )} 0%, transparent 58%)`,
        }}
      />

      <div
        className={`relative flex min-h-0 flex-1 flex-col ${square ? 'justify-start' : 'justify-center'}`}
      >
        {design.eyebrow && !compact && design.kind !== 'image' && (
          <div
            className="mb-1 truncate text-[11px] font-medium tracking-[0.01em]"
            style={{ color: accent }}
          >
            {design.eyebrow}
          </div>
        )}

        {design.kind === 'progress' && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className={`truncate font-semibold leading-tight ${compact ? 'text-sm' : 'text-[17px]'}`}>
                  {design.title}
                </div>
                {design.subtitle && !compact && (
                  <p className="mt-1 line-clamp-1 text-xs leading-snug" style={{ color: muted }}>
                    {design.subtitle}
                  </p>
                )}
              </div>
              <span
                className={`shrink-0 font-display font-bold tabular-nums leading-none ${
                  compact ? 'text-xl' : 'text-[28px]'
                }`}
                style={{ color: accent }}
              >
                {design.progressPercent}%
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: trackBg }}
            >
              <div
                className="h-full rounded-full transition-transform duration-300"
                style={{
                  width: `${design.progressPercent}%`,
                  backgroundColor: accent,
                }}
              />
            </div>
            {design.metricLabel && !compact && (
              <div className="truncate text-[11px] tabular-nums" style={{ color: muted }}>
                {design.metricLabel}
              </div>
            )}
          </div>
        )}

        {design.kind === 'metric' && (
          <div className="flex flex-col">
            <div className="truncate text-xs font-medium" style={{ color: muted }}>
              {design.metricLabel || design.title}
            </div>
            <div
              className={`mt-1 truncate font-display font-bold tracking-tight tabular-nums leading-none ${
                compact ? 'text-[28px]' : square ? 'text-[30px]' : 'text-[38px]'
              }`}
              style={{ color: accent }}
            >
              {design.metricValue || '—'}
            </div>
            {design.subtitle && !compact && (
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug" style={{ color: muted }}>
                {design.subtitle}
              </p>
            )}
          </div>
        )}

        {design.kind === 'clock' && (
          <div className="flex flex-col">
            <div
              className={`font-display font-semibold tracking-tight tabular-nums leading-none ${
                compact ? 'text-[32px]' : wide ? 'text-[46px]' : 'text-[38px]'
              }`}
              style={{ color: accent }}
            >
              {clock.time}
            </div>
            <div className={`mt-1.5 truncate font-medium ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {clock.date}
            </div>
            {design.subtitle && !compact && (
              <div className="mt-0.5 truncate text-[11px]" style={{ color: muted }}>
                {design.subtitle}
              </div>
            )}
          </div>
        )}

        {design.kind === 'calendar' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span
                className={`font-display font-bold tabular-nums leading-none ${
                  compact ? 'text-3xl' : 'text-4xl'
                }`}
                style={{ color: accent }}
              >
                {today.getDate()}
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold leading-tight">{clock.day}</div>
                <div className="truncate text-[11px]" style={{ color: muted }}>
                  {clock.monthYear}
                </div>
              </div>
            </div>
            {design.items.length > 0 && !compact && (
              <ul className="space-y-1 text-[11px] leading-snug">
                {design.items.slice(0, tall ? 4 : 2).map((item, idx) => (
                  <li key={`${item}-${idx}`} className="truncate">
                    <span style={{ color: accent }}>·</span> {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {design.kind === 'list' && (
          <div className="flex flex-col gap-1.5">
            <div className="truncate text-[15px] font-semibold leading-tight">{design.title}</div>
            {design.items.length > 0 ? (
              <ul className="mt-0.5 space-y-1.5 text-xs leading-snug">
                {design.items.slice(0, compact ? 2 : tall ? 5 : 3).map((item, idx) => (
                  <li key={`${item}-${idx}`} className="flex items-center gap-2 truncate">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="truncate">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs" style={{ color: muted }}>
                {design.subtitle || 'Add items in Customize to populate this list.'}
              </p>
            )}
          </div>
        )}

        {design.kind === 'media' && (
          <div className="flex items-center gap-3.5">
            <div
              className={`shrink-0 overflow-hidden rounded-[14px] ${
                compact ? 'h-12 w-12' : 'h-16 w-16'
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
              <div className="truncate text-[15px] font-semibold leading-tight">{design.title}</div>
              {design.subtitle && (
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug" style={{ color: muted }}>
                  {design.subtitle}
                </p>
              )}
            </div>
          </div>
        )}

        {design.kind === 'image' && (
          <div className="flex flex-col gap-2">
            {!compact && (
              <div
                className={`w-full overflow-hidden rounded-[14px] ${tall ? 'h-28' : 'h-[72px]'}`}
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
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold leading-tight">{design.title}</div>
              {design.subtitle && (
                <p className="mt-0.5 truncate text-[11px]" style={{ color: muted }}>
                  {design.subtitle}
                </p>
              )}
            </div>
          </div>
        )}

        {design.kind === 'actions' && (
          <div className="flex flex-col gap-2.5">
            <div className="truncate text-[15px] font-semibold leading-tight">{design.title}</div>
            {design.subtitle && !compact && (
              <p className="line-clamp-1 text-xs" style={{ color: muted }}>
                {design.subtitle}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {actionButtons.map((act, idx) => (
                <span
                  key={`${act.label}-${idx}`}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold"
                  style={{ backgroundColor: accent, color: onAccent }}
                >
                  {act.label}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </span>
              ))}
            </div>
          </div>
        )}

        {design.kind === 'text' && (
          <div>
            <div
              className={`line-clamp-2 font-semibold leading-snug ${
                compact ? 'text-[15px]' : 'text-[20px]'
              }`}
            >
              {design.title}
            </div>
            {design.subtitle && (
              <p
                className={`mt-1 leading-snug ${compact ? 'line-clamp-1 text-[11px]' : 'line-clamp-2 text-xs'}`}
                style={{ color: muted }}
              >
                {design.subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Primary action pill on non-clock, non-actions cards */}
      {!compact && design.kind !== 'clock' && design.kind !== 'actions' && (
        <div className={`relative flex items-center gap-2 ${square ? 'mt-2' : 'mt-2.5'}`}>
          <span
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            {design.buttonLabel || 'Open'}
          </span>
          {design.url && !square && (
            <span className="truncate text-[10px]" style={{ color: muted }}>
              {design.url.replace(/^https?:\/\//, '').split('/')[0]}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
