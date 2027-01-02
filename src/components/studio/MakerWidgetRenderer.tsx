import { useEffect, useState } from 'react';
import { BatteryCharging, Check, Minus, Plus } from 'lucide-react';
import type { WidgetSize } from '../../utils/widgetSchema';
import {
  MAKER_SIZE_MAP,
  adjustMakerProgress,
  computeDaysUntilIso,
  resolveDynamicTokens,
  toggleMakerChecklistRow,
  type MakerDocument,
  type MakerLayer,
  type MakerLayerAction,
} from '../../utils/makerSchema';
import { NothingIconGlyph } from '../NothingCustomWidget';

export interface MakerWidgetRendererProps {
  doc: MakerDocument;
  size?: WidgetSize;
  /** Live scale factor relative to the widget's natural pixel dimensions. */
  fillContainer?: boolean;
  thumbnail?: boolean;
  /** Interactive editing mode (disables layer actions so dragging/selecting works). */
  editing?: boolean;
  selectedLayerId?: string | null;
  onSelectLayer?: (id: string) => void;
  onUpdateDoc?: (next: MakerDocument) => void;
  onTriggerAction?: (action: MakerLayerAction) => void;
  showGrid?: boolean;
  weatherTemp?: string;
  weatherCity?: string;
}

function getFontFamily(family?: MakerLayer['fontFamily']): string {
  switch (family) {
    case 'dot':
      return 'var(--font-dot)';
    case 'serif':
      return 'var(--font-serif-clock)';
    case 'mono':
      return 'var(--font-mono)';
    default:
      return 'var(--font-sans)';
  }
}

function isLightSurfaceBg(doc: MakerDocument): boolean {
  if (doc.surface.bgType === 'transparent' || doc.surface.bgType === 'glass') return false;
  const raw = doc.surface.bgColor.trim().replace('#', '');
  if (raw.length !== 6) return false;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return false;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

export function getMakerSurfaceBoxStyle(
  surface: MakerDocument['surface'],
  thumbnail = false
): React.CSSProperties {
  const bg =
    surface.bgType === 'transparent'
      ? 'transparent'
      : surface.bgType === 'glass'
        ? 'rgba(24,24,28,0.58)'
        : surface.bgType === 'gradient'
          ? `linear-gradient(${surface.gradientAngle}deg, ${surface.bgColor}, ${surface.gradientTo || '#0B0B0D'})`
          : surface.bgColor;

  const shadowLevel = surface.shadowIntensity ?? (surface.shadow ? 'soft' : 'none');
  const boxShadow =
    shadowLevel === 'deep'
      ? '0 28px 60px -12px rgba(0,0,0,0.68)'
      : shadowLevel === 'soft'
        ? '0 18px 40px -14px rgba(0,0,0,0.5)'
        : undefined;

  const blurPx = surface.blurAmount ?? (surface.backdropBlur ? 16 : 0);

  return {
    background: bg,
    opacity: surface.opacity ?? 1,
    borderRadius: `${Math.min(surface.radius, thumbnail ? 24 : surface.radius)}px`,
    border:
      surface.borderWidth > 0
        ? `${surface.borderWidth}px ${surface.borderStyle ?? 'solid'} ${surface.borderColor}`
        : 'none',
    boxShadow,
    backdropFilter: surface.backdropBlur && blurPx > 0 ? `blur(${blurPx}px)` : undefined,
    padding: `${thumbnail ? Math.max(8, Math.round(surface.padding * 0.7)) : surface.padding}px`,
  };
}

export function getMakerLayerTransform(layer: MakerLayer): string | undefined {
  const parts: string[] = [];
  if (layer.rotation) parts.push(`rotate(${layer.rotation}deg)`);
  if (layer.flipX || layer.flipY) {
    parts.push(`scale(${layer.flipX ? -1 : 1}, ${layer.flipY ? -1 : 1})`);
  }
  return parts.length > 0 ? parts.join(' ') : undefined;
}

export function getMakerLayerShadow(layer: MakerLayer): string | undefined {
  if (layer.layerShadow === 'strong') return '0 12px 26px rgba(0,0,0,0.55)';
  if (layer.layerShadow === 'soft') return '0 6px 14px rgba(0,0,0,0.32)';
  return undefined;
}

function useLiveClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function useOfflineBattery(fallback = 86): { level: number; charging: boolean } {
  const [state, setState] = useState<{ level: number; charging: boolean }>({
    level: fallback,
    charging: false,
  });
  useEffect(() => {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener: (e: string, cb: () => void) => void;
        removeEventListener: (e: string, cb: () => void) => void;
      }>;
    };
    if (typeof nav.getBattery !== 'function') return;
    let active = true;
    nav
      .getBattery()
      .then((bat) => {
        if (!active) return;
        const sync = () => {
          if (!active) return;
          setState({ level: Math.round(bat.level * 100), charging: bat.charging });
        };
        sync();
        bat.addEventListener('levelchange', sync);
        bat.addEventListener('chargingchange', sync);
      })
      .catch(() => {
        // Offline / unsupported browser fallback stays silent
      });
    return () => {
      active = false;
    };
  }, []);
  return state;
}

function shiftClock(now: Date, offsetMinutes = 0): Date {
  if (offsetMinutes === 0) return now;
  return new Date(now.getTime() + (offsetMinutes + now.getTimezoneOffset()) * 60_000);
}

function AnalogClockFace({
  now,
  color,
  accent,
  showSeconds,
}: {
  now: Date;
  color: string;
  accent: string;
  showSeconds: boolean;
}) {
  const secs = now.getSeconds();
  const mins = now.getMinutes() + secs / 60;
  const hrs = (now.getHours() % 12) + mins / 60;
  const hDeg = hrs * 30;
  const mDeg = mins * 6;
  const sDeg = secs * 6;

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="none"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const isMajor = i % 3 === 0;
        const r1 = isMajor ? 36 : 39;
        const r2 = 43;
        return (
          <line
            key={i}
            x1={50 + r1 * Math.sin(a)}
            y1={50 - r1 * Math.cos(a)}
            x2={50 + r2 * Math.sin(a)}
            y2={50 - r2 * Math.cos(a)}
            stroke={color}
            strokeOpacity={isMajor ? 0.9 : 0.4}
            strokeWidth={isMajor ? 2.4 : 1.4}
            strokeLinecap="round"
          />
        );
      })}
      {/* Hour hand */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="25"
        stroke={color}
        strokeWidth="3.6"
        strokeLinecap="round"
        transform={`rotate(${hDeg} 50 50)`}
      />
      {/* Minute hand */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="16"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        transform={`rotate(${mDeg} 50 50)`}
      />
      {/* Second hand */}
      {showSeconds && (
        <line
          x1="50"
          y1="56"
          x2="50"
          y2="14"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${sDeg} 50 50)`}
        />
      )}
      <circle cx="50" cy="50" r="3.4" fill={accent} />
    </svg>
  );
}

export function MakerLayerVisual({
  layer,
  now,
  batteryLevel,
  weatherTemp,
  weatherCity,
  doc,
  editing,
  thumbnail,
  onUpdateDoc,
  onTriggerAction,
}: {
  layer: MakerLayer;
  now: Date;
  batteryLevel: number;
  weatherTemp: string;
  weatherCity: string;
  doc: MakerDocument;
  editing: boolean;
  thumbnail: boolean;
  onUpdateDoc?: (next: MakerDocument) => void;
  onTriggerAction?: (action: MakerLayerAction) => void;
}) {
  const tokenCtx = { now, battery: batteryLevel, weatherTemp, weatherCity };
  const fontFamily = getFontFamily(layer.fontFamily);
  const interactive = !editing && !thumbnail;

  const fireAction = (action?: MakerLayerAction) => {
    if (!interactive || !action || action.type === 'none') return;
    if (action.type === 'increment' && onUpdateDoc) {
      onUpdateDoc(adjustMakerProgress(doc, undefined, 1));
      return;
    }
    if (action.type === 'decrement' && onUpdateDoc) {
      onUpdateDoc(adjustMakerProgress(doc, undefined, -1));
      return;
    }
    if (action.type === 'reset-progress' && onUpdateDoc) {
      onUpdateDoc(adjustMakerProgress(doc, undefined, 0));
      return;
    }
    onTriggerAction?.(action);
  };

  switch (layer.type) {
    case 'shape': {
      if (layer.shapeKind === 'line') {
        return (
          <div className="flex h-full w-full items-center">
            <div
              className="h-[2px] w-full rounded-full"
              style={{ backgroundColor: layer.bgColor || layer.color }}
            />
          </div>
        );
      }
      const isRing = layer.shapeKind === 'ring';
      const radius =
        layer.shapeKind === 'pill' || layer.shapeKind === 'circle' || isRing
          ? 999
          : (layer.radius ?? 16);
      const bg = isRing
        ? 'transparent'
        : layer.gradientTo
          ? `linear-gradient(${layer.gradientAngle ?? 135}deg, ${layer.bgColor || '#27272A'}, ${layer.gradientTo})`
          : layer.bgColor || 'rgba(255,255,255,0.08)';
      return (
        <div
          className="h-full w-full"
          style={{
            background: bg,
            borderRadius: `${radius}px`,
            border: `${layer.borderWidth ?? (isRing ? 2 : 1)}px ${layer.borderStyle ?? 'solid'} ${layer.borderColor || (isRing ? layer.color : 'transparent')}`,
            boxShadow: getMakerLayerShadow(layer),
          }}
        />
      );
    }

    case 'image': {
      const radius = layer.radius ?? 18;
      return (
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            borderRadius: `${radius}px`,
            background: layer.gradientTo
              ? `linear-gradient(140deg, ${layer.bgColor || '#27272A'}, ${layer.gradientTo})`
              : layer.bgColor || '#27272A',
          }}
        >
          {layer.imageSrc ? (
            <img
              src={layer.imageSrc}
              alt={layer.name}
              referrerPolicy="no-referrer"
              className={`h-full w-full ${layer.imageFit === 'contain' ? 'object-contain' : 'object-cover'}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-white/60">
              Add photo
            </div>
          )}
          {(layer.scrimOpacity ?? 0) > 0 && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(to top, rgba(0,0,0,${layer.scrimOpacity}), transparent 65%)`,
              }}
            />
          )}
        </div>
      );
    }

    case 'text': {
      const resolved = resolveDynamicTokens(layer.text ?? '', tokenCtx);
      const justify =
        layer.align === 'center'
          ? 'justify-center text-center'
          : layer.align === 'right'
            ? 'justify-end text-right'
            : 'justify-start text-left';
      return (
        <div
          className={`flex h-full w-full items-center overflow-hidden ${justify}`}
          style={{
            color: layer.color,
            fontFamily,
            fontSize: `${layer.fontSize ?? 16}px`,
            fontWeight: layer.fontWeight ?? 600,
            fontStyle: layer.italic ? 'italic' : undefined,
            letterSpacing: layer.letterSpacing ? `${layer.letterSpacing / 100}em` : undefined,
            textTransform: layer.uppercase ? 'uppercase' : undefined,
            textShadow: layer.textShadow ? '0 2px 10px rgba(0,0,0,0.52)' : undefined,
            lineHeight: layer.lineHeight ?? 1.15,
          }}
        >
          <span className="max-w-full truncate whitespace-pre-wrap break-words tabular-nums">
            {resolved || 'Text'}
          </span>
        </div>
      );
    }

    case 'clock': {
      const zoned = shiftClock(now, layer.offsetMinutes ?? 0);
      if (layer.clockStyle === 'analog') {
        return (
          <AnalogClockFace
            now={zoned}
            color={layer.color}
            accent={layer.accentColor || '#D71921'}
            showSeconds={Boolean(layer.showSeconds)}
          />
        );
      }
      const h24 = zoned.getHours();
      const displayH = layer.use24Hour
        ? String(h24).padStart(2, '0')
        : String(h24 % 12 || 12).padStart(2, '0');
      const mins = String(zoned.getMinutes()).padStart(2, '0');
      const secs = String(zoned.getSeconds()).padStart(2, '0');
      const ampm = h24 >= 12 ? 'PM' : 'AM';
      const alignCls =
        layer.align === 'center'
          ? 'items-center text-center'
          : layer.align === 'right'
            ? 'items-end text-right'
            : 'items-start text-left';

      return (
        <div className={`flex h-full w-full flex-col justify-center ${alignCls}`}>
          <div className="flex items-baseline gap-1">
            <span
              className="leading-none tabular-nums"
              style={{
                color: layer.color,
                fontFamily,
                fontSize: `${layer.fontSize ?? 32}px`,
                fontWeight: layer.fontWeight ?? 700,
              }}
            >
              {displayH}:{mins}
              {layer.showSeconds ? `:${secs}` : ''}
            </span>
            {!layer.use24Hour && (
              <span
                className="text-[10px] font-bold tracking-wider"
                style={{ color: layer.accentColor || '#D71921' }}
              >
                {ampm}
              </span>
            )}
          </div>
          {layer.cityLabel && (
            <span
              className="mt-1 truncate text-[10px] font-semibold uppercase tracking-[0.12em] opacity-75"
              style={{ color: layer.color, fontFamily: 'var(--font-dot)' }}
            >
              {layer.cityLabel}
            </span>
          )}
        </div>
      );
    }

    case 'icon': {
      const badge = layer.iconBadge !== false;
      const content = (
        <div
          className="flex h-full w-full items-center justify-center transition-transform active:scale-95"
          style={{
            background: badge
              ? layer.gradientTo
                ? `linear-gradient(${layer.gradientAngle ?? 135}deg, ${layer.bgColor || '#D71921'}, ${layer.gradientTo})`
                : layer.bgColor || '#D71921'
              : 'transparent',
            borderRadius: `${layer.radius ?? 999}px`,
            color: layer.color,
            border: layer.borderWidth
              ? `${layer.borderWidth}px ${layer.borderStyle ?? 'solid'} ${layer.borderColor || 'rgba(255,255,255,0.12)'}`
              : undefined,
            boxShadow: getMakerLayerShadow(layer),
          }}
        >
          <NothingIconGlyph
            icon={layer.icon || 'link'}
            className={badge ? 'h-[48%] w-[48%] max-h-9 max-w-9' : 'h-[78%] w-[78%]'}
          />
        </div>
      );
      if (interactive && layer.action && layer.action.type !== 'none') {
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fireAction(layer.action);
            }}
            aria-label={layer.name}
            className="h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {content}
          </button>
        );
      }
      return content;
    }

    case 'button': {
      const label = resolveDynamicTokens(layer.text ?? 'Open', tokenCtx);
      const inner = (
        <div
          className="flex h-full w-full items-center justify-center gap-1.5 px-3 transition-transform active:scale-95"
          style={{
            background: layer.gradientTo
              ? `linear-gradient(${layer.gradientAngle ?? 135}deg, ${layer.bgColor || '#D71921'}, ${layer.gradientTo})`
              : layer.bgColor || '#D71921',
            color: layer.color,
            borderRadius: `${layer.radius ?? 999}px`,
            fontFamily,
            fontSize: `${layer.fontSize ?? 12}px`,
            fontWeight: layer.fontWeight ?? 600,
            fontStyle: layer.italic ? 'italic' : undefined,
            letterSpacing: layer.letterSpacing ? `${layer.letterSpacing / 100}em` : undefined,
            border: layer.borderWidth
              ? `${layer.borderWidth}px ${layer.borderStyle ?? 'solid'} ${layer.borderColor || 'rgba(255,255,255,0.15)'}`
              : undefined,
            boxShadow: getMakerLayerShadow(layer),
          }}
        >
          {layer.icon && layer.icon !== 'none' && (
            <NothingIconGlyph icon={layer.icon} className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{label}</span>
        </div>
      );
      if (interactive && layer.action && layer.action.type !== 'none') {
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fireAction(layer.action);
            }}
            className="h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {inner}
          </button>
        );
      }
      return inner;
    }

    case 'progress': {
      const max = Math.max(1, layer.target ?? 100);
      const cur = Math.max(0, Math.min(max, layer.current ?? 0));
      const pct = Math.round((cur / max) * 100);
      const kind = layer.progressKind ?? 'ring';
      const stroke = layer.strokeWidth ?? 7;
      const track = layer.trackColor || 'rgba(255,255,255,0.16)';

      if (kind === 'ring') {
        const r = 42;
        const circ = 2 * Math.PI * r;
        const offset = circ * (1 - pct / 100);
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full max-h-full max-w-full">
              <circle
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={track}
                strokeWidth={stroke}
              />
              <circle
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={layer.color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                transform="rotate(-90 50 50)"
              />
            </svg>
            {layer.showLabel !== false && (() => {
              const labelColor = isLightSurfaceBg(doc) ? '#141416' : '#FFFFFF';
              return (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className="text-base font-bold leading-none tabular-nums"
                    style={{ color: labelColor, fontFamily: 'var(--font-dot)' }}
                  >
                    {cur}/{max}
                  </span>
                  {layer.unit && (
                    <span
                      className="mt-0.5 text-[9px] font-medium uppercase tracking-wider opacity-75"
                      style={{ color: labelColor }}
                    >
                      {layer.unit}
                    </span>
                  )}
                </div>
              );
            })()}
            {interactive && layer.showButtons && onUpdateDoc && (
              <div className="absolute -bottom-1 flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Decrease ${layer.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateDoc(adjustMakerProgress(doc, layer.id, -1));
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label={`Increase ${layer.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateDoc(adjustMakerProgress(doc, layer.id, 1));
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: layer.color }}
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        );
      }

      if (kind === 'segments') {
        const total = Math.max(4, Math.min(16, layer.segments ?? 8));
        const filled = Math.round((pct / 100) * total);
        return (
          <div className="flex h-full w-full flex-col justify-center gap-2">
            {layer.showLabel !== false && (
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="tabular-nums" style={{ color: layer.color, fontFamily: 'var(--font-dot)' }}>
                  {cur}/{max} {layer.unit || ''}
                </span>
                <span className="tabular-nums text-white/70">{pct}%</span>
              </div>
            )}
            <div className="flex gap-1">
              {Array.from({ length: total }).map((_, i) => (
                <div
                  key={i}
                  className="h-3.5 flex-1 rounded-full transition-colors"
                  style={{ backgroundColor: i < filled ? layer.color : track }}
                />
              ))}
            </div>
            {interactive && layer.showButtons && onUpdateDoc && (
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  aria-label={`Decrease ${layer.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateDoc(adjustMakerProgress(doc, layer.id, -1));
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label={`Increase ${layer.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateDoc(adjustMakerProgress(doc, layer.id, 1));
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: layer.color }}
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        );
      }

      // Linear bar
      return (
        <div className="flex h-full w-full flex-col justify-center gap-1.5">
          {layer.showLabel !== false && (
            <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
              <span style={{ color: isLightSurfaceBg(doc) ? '#141416' : '#FFFFFF' }}>
                {cur}/{max} {layer.unit || ''}
              </span>
              <span style={{ color: layer.color }}>{pct}%</span>
            </div>
          )}
          <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: track }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: layer.color }}
            />
          </div>
        </div>
      );
    }

    case 'checklist': {
      const rows = layer.checklist ?? [];
      return (
        <div className="flex h-full w-full flex-col justify-start gap-1.5 overflow-hidden">
          {rows.map((row) => {
            const inner = (
              <>
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors"
                  style={{
                    borderColor: row.done ? layer.accentColor || '#D71921' : 'rgba(128,128,128,0.45)',
                    backgroundColor: row.done ? layer.accentColor || '#D71921' : 'transparent',
                    color: '#FFFFFF',
                  }}
                >
                  {row.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
                <span
                  className={`truncate text-left ${row.done ? 'line-through opacity-50' : ''}`}
                  style={{
                    color: layer.color,
                    fontFamily,
                    fontSize: `${layer.fontSize ?? 12}px`,
                  }}
                >
                  {row.text}
                </span>
              </>
            );

            if (interactive && onUpdateDoc) {
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateDoc(toggleMakerChecklistRow(doc, layer.id, row.id));
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-0.5 py-0.5 text-left hover:bg-black/5"
                >
                  {inner}
                </button>
              );
            }
            return (
              <div key={row.id} className="flex items-center gap-2 px-0.5 py-0.5">
                {inner}
              </div>
            );
          })}
        </div>
      );
    }

    case 'countdown': {
      const { days, label } = computeDaysUntilIso(layer.targetDate || '', now);
      const alignCls =
        layer.align === 'center'
          ? 'items-center text-center'
          : layer.align === 'right'
            ? 'items-end text-right'
            : 'items-start text-left';
      return (
        <div className={`flex h-full w-full flex-col justify-center ${alignCls}`}>
          {layer.eventTitle && (
            <span
              className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ color: layer.accentColor || '#D71921', fontFamily: 'var(--font-dot)' }}
            >
              {layer.eventTitle}
            </span>
          )}
          <span
            className="leading-none tabular-nums"
            style={{
              color: layer.color,
              fontFamily,
              fontSize: `${layer.fontSize ?? 32}px`,
              fontWeight: 700,
            }}
          >
            {label}
          </span>
          {layer.targetDate && (
            <span className="mt-1 text-[10px] tabular-nums opacity-60" style={{ color: layer.color }}>
              {days === 0 ? 'Happening now' : layer.targetDate}
            </span>
          )}
        </div>
      );
    }

    case 'battery': {
      const pct = Math.max(0, Math.min(100, Math.round(layer.current ?? batteryLevel)));
      const segs = 10;
      const filled = Math.round((pct / 100) * segs);
      const fillCol = pct <= 20 ? '#EF4444' : layer.accentColor || '#4ADE80';
      return (
        <div className="flex h-full w-full flex-col justify-center gap-1.5">
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1 font-semibold tabular-nums"
              style={{ color: layer.color, fontFamily, fontSize: `${layer.fontSize ?? 16}px` }}
            >
              {layer.batteryCharging && <BatteryCharging className="h-4 w-4" style={{ color: fillCol }} />}
              {pct}%
            </span>
            <span className="text-[10px] uppercase tracking-wider opacity-60" style={{ color: layer.color }}>
              {layer.batteryCharging ? 'Charging' : 'Battery'}
            </span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: segs }).map((_, i) => (
              <div
                key={i}
                className="h-3 flex-1 rounded-sm"
                style={{
                  backgroundColor: i < filled ? fillCol : layer.trackColor || 'rgba(255,255,255,0.16)',
                }}
              />
            ))}
          </div>
        </div>
      );
    }
  }
}

export function MakerWidgetRenderer({
  doc,
  size,
  fillContainer = false,
  thumbnail = false,
  editing = false,
  selectedLayerId = null,
  onSelectLayer,
  onUpdateDoc,
  onTriggerAction,
  showGrid = false,
  weatherTemp = '24°',
  weatherCity = 'Jaipur',
}: MakerWidgetRendererProps) {
  const now = useLiveClock();
  const battery = useOfflineBattery(86);
  const dims = MAKER_SIZE_MAP[size ?? doc.defaultSize] ?? MAKER_SIZE_MAP['4x2'];
  const { surface } = doc;

  const surfaceBackground =
    surface.bgType === 'transparent'
      ? 'transparent'
      : surface.bgType === 'glass'
        ? 'rgba(24,24,28,0.62)'
        : surface.bgType === 'gradient'
          ? `linear-gradient(${surface.gradientAngle}deg, ${surface.bgColor}, ${surface.gradientTo || '#0B0B0D'})`
          : surface.bgColor;

  const surfaceStyle: React.CSSProperties = {
    ...getMakerSurfaceBoxStyle(surface, thumbnail),
    width: fillContainer ? '100%' : `${dims.width}px`,
    height: fillContainer ? '100%' : `${dims.height}px`,
  };

  const handleSurfaceClick = () => {
    if (editing && onSelectLayer) {
      onSelectLayer('');
      return;
    }
    if (!editing && !thumbnail && doc.defaultAction && doc.defaultAction.type !== 'none') {
      onTriggerAction?.(doc.defaultAction);
    }
  };

  return (
    <div
      className={`relative select-none overflow-hidden ${!editing && !thumbnail && doc.defaultAction && doc.defaultAction.type !== 'none' ? 'cursor-pointer' : ''}`}
      style={surfaceStyle}
      onClick={handleSurfaceClick}
    >
      {surface.dotPattern && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '10px 10px',
          }}
        />
      )}

      {surface.grain && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at 17% 32%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0.9) 0.7px, transparent 0.7px, transparent 2.5px)',
          }}
        />
      )}

      {showGrid && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
            backgroundSize: '20% 20%',
          }}
        />
      )}

      <div className="relative h-full w-full">
        {doc.layers.map((layer) => {
          if (!layer.visible) return null;
          const isSelected = editing && selectedLayerId === layer.id;
          return (
            <div
              key={layer.id}
              data-layer-id={layer.id}
              style={{
                position: 'absolute',
                left: `${layer.x}%`,
                top: `${layer.y}%`,
                width: `${layer.w}%`,
                height: `${layer.h}%`,
                opacity: layer.opacity,
                transform: getMakerLayerTransform(layer),
                outline: isSelected ? '1.5px solid #D71921' : undefined,
                outlineOffset: isSelected ? '2px' : undefined,
              }}
            >
              <MakerLayerVisual
                layer={layer}
                now={now}
                batteryLevel={battery.level}
                weatherTemp={weatherTemp}
                weatherCity={weatherCity}
                doc={doc}
                editing={editing}
                thumbnail={thumbnail}
                onUpdateDoc={onUpdateDoc}
                onTriggerAction={onTriggerAction}
              />
            </div>
          );
        })}

        {doc.layers.length === 0 && (
          <div
            className={`flex h-full w-full items-center justify-center text-center text-[11px] font-medium ${
              isLightSurfaceBg(doc) ? 'text-zinc-500' : 'text-white/45'
            }`}
          >
            Blank canvas — add an element or ask AI
          </div>
        )}
      </div>
    </div>
  );
}
