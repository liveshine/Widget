import { useEffect, useRef, useState } from 'react';
import { Grid3x3, Hand, MousePointer2, ZoomIn, ZoomOut } from 'lucide-react';
import type { WidgetSize } from '../../utils/widgetSchema';
import {
  MAKER_SIZES,
  MAKER_SIZE_MAP,
  snapToGrid,
  type MakerDocument,
  type MakerLayer,
  type MakerLayerAction,
} from '../../utils/makerSchema';
import {
  MakerLayerVisual,
  getMakerLayerTransform,
  getMakerSurfaceBoxStyle,
} from './MakerWidgetRenderer';

export type BackdropId = 'dark' | 'draft' | 'light' | 'sage';

interface MakerCanvasProps {
  doc: MakerDocument;
  previewSize: WidgetSize;
  onChangePreviewSize: (size: WidgetSize) => void;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (layerId: string, patch: Partial<MakerLayer>, recordHistory?: boolean) => void;
  onUpdateDoc: (next: MakerDocument, recordHistory?: boolean) => void;
  onTriggerAction?: (action: MakerLayerAction) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  snapGrid: boolean;
  zoom: number;
  onChangeZoom: (z: number) => void;
  interactiveTest: boolean;
  onToggleInteractiveTest: () => void;
  compact?: boolean;
}

const BACKDROPS: { id: BackdropId; label: string; swatch: string; bg: string }[] = [
  {
    id: 'dark',
    label: 'Dark',
    swatch: '#18181B',
    bg: 'linear-gradient(155deg, #111114 0%, #1c1d22 58%, #0d0d10 100%)',
  },
  {
    id: 'draft',
    label: 'Draft',
    swatch: '#2E2F34',
    bg: 'radial-gradient(rgba(160,160,168,0.24) 1px, transparent 1px)',
  },
  {
    id: 'light',
    label: 'Light',
    swatch: '#ECECE8',
    bg: 'linear-gradient(155deg, #e7ebe8 0%, #f5f6f4 60%, #dfe5e0 100%)',
  },
  {
    id: 'sage',
    label: 'Sage',
    swatch: '#2B4237',
    bg: 'linear-gradient(155deg, #273c33 0%, #1b2822 55%, #121916 100%)',
  },
];

export function MakerCanvas({
  doc,
  previewSize,
  onChangePreviewSize,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer,
  onUpdateDoc,
  onTriggerAction,
  showGrid,
  onToggleGrid,
  snapGrid,
  zoom,
  onChangeZoom,
  interactiveTest,
  onToggleInteractiveTest,
  compact = false,
}: MakerCanvasProps) {
  const [backdrop, setBackdrop] = useState<BackdropId>('dark');
  const [now, setNow] = useState(() => new Date());
  const [snapGuideX, setSnapGuideX] = useState(false);
  const [snapGuideY, setSnapGuideY] = useState(false);
  const [viewportBox, setViewportBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    mode: 'move' | 'resize';
    layerId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    rectW: number;
    rectH: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setViewportBox({ w: rect.width, h: rect.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const dims = MAKER_SIZE_MAP[previewSize] ?? MAKER_SIZE_MAP['4x2'];
  const { surface } = doc;
  const requestedScale = zoom / 100;
  const padX = compact ? 20 : 48;
  const padY = compact ? 14 : 36;
  const fitW = viewportBox.w > 0 ? Math.max(0.4, (viewportBox.w - padX) / dims.width) : requestedScale;
  const fitH = viewportBox.h > 0 ? Math.max(0.4, (viewportBox.h - padY) / dims.height) : requestedScale;
  const scale = Math.min(requestedScale, fitW, fitH);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || interactiveTest) return;
    const dxPct = ((e.clientX - drag.startX) / (drag.rectW * scale)) * 100;
    const dyPct = ((e.clientY - drag.startY) / (drag.rectH * scale)) * 100;
    if (Math.abs(dxPct) > 0.25 || Math.abs(dyPct) > 0.25) drag.moved = true;

    if (drag.mode === 'move') {
      let nextX = snapToGrid(drag.origX + dxPct, 2, snapGrid);
      let nextY = snapToGrid(drag.origY + dyPct, 2, snapGrid);
      const centerX = (100 - drag.origW) / 2;
      const centerY = (100 - drag.origH) / 2;
      const hitX = Math.abs(nextX - centerX) <= 2.2;
      const hitY = Math.abs(nextY - centerY) <= 2.2;
      if (hitX) nextX = Math.round(centerX * 10) / 10;
      if (hitY) nextY = Math.round(centerY * 10) / 10;
      setSnapGuideX(hitX);
      setSnapGuideY(hitY);

      onUpdateLayer(
        drag.layerId,
        {
          x: Math.max(-8, Math.min(94, nextX)),
          y: Math.max(-8, Math.min(94, nextY)),
        },
        false
      );
    } else {
      setSnapGuideX(false);
      setSnapGuideY(false);
      const nextW = snapToGrid(drag.origW + dxPct, 2, snapGrid);
      const nextH = snapToGrid(drag.origH + dyPct, 2, snapGrid);
      onUpdateLayer(
        drag.layerId,
        {
          w: Math.max(8, Math.min(108, nextW)),
          h: Math.max(4, Math.min(108, nextH)),
        },
        false
      );
    }
  };

  const handlePointerUp = () => {
    setSnapGuideX(false);
    setSnapGuideY(false);
    if (dragRef.current?.moved) {
      const l = doc.layers.find((x) => x.id === dragRef.current?.layerId);
      if (l) {
        onUpdateLayer(l.id, { x: l.x, y: l.y, w: l.w, h: l.h }, true);
      }
    }
    dragRef.current = null;
  };

  const startDrag = (
    e: React.PointerEvent<HTMLElement>,
    layer: MakerLayer,
    mode: 'move' | 'resize'
  ) => {
    if (interactiveTest) return;
    e.stopPropagation();
    onSelectLayer(layer.id);
    if (layer.locked || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.w,
      origH: layer.h,
      rectW: rect.width / scale,
      rectH: rect.height / scale,
      moved: false,
    };
  };

  const activeBackdrop = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];

  const widgetStyle: React.CSSProperties = {
    ...getMakerSurfaceBoxStyle(surface, false),
    width: `${dims.width}px`,
    height: `${dims.height}px`,
  };

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden ${
        compact
          ? 'px-2.5 py-2'
          : 'px-3 py-2.5 lg:rounded-2xl lg:border lg:border-m3-outline-variant/45 lg:p-4'
      }`}
      style={{
        backgroundColor: backdrop === 'draft' ? '#141417' : undefined,
        backgroundImage: activeBackdrop.bg,
        backgroundSize: backdrop === 'draft' ? '18px 18px' : 'cover',
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={() => {
        if (!interactiveTest) onSelectLayer(null);
      }}
    >
      {/* Top minimal floating controls */}
      <div
        className="z-10 flex w-full items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/45 p-0.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              if (interactiveTest) onToggleInteractiveTest();
            }}
            aria-pressed={!interactiveTest}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              !interactiveTest ? 'bg-white text-zinc-950' : 'text-zinc-200 hover:bg-white/10'
            }`}
          >
            <MousePointer2 className="h-3 w-3" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!interactiveTest) onToggleInteractiveTest();
            }}
            aria-pressed={interactiveTest}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              interactiveTest ? 'bg-[#D71921] text-white' : 'text-zinc-200 hover:bg-white/10'
            }`}
          >
            <Hand className="h-3 w-3" />
            <span>Test</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleGrid}
            aria-label="Toggle drafting grid"
            aria-pressed={showGrid}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
              showGrid
                ? 'border-white/40 bg-white text-zinc-950'
                : 'border-white/10 bg-black/45 text-zinc-200 hover:bg-white/15'
            }`}
          >
            <Grid3x3 className="h-3.5 w-3.5" />
          </button>

          {!compact && (
            <div className="hidden items-center gap-0.5 rounded-lg border border-white/10 bg-black/45 px-1 py-0.5 backdrop-blur-md sm:flex">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => onChangeZoom(Math.max(70, zoom - 15))}
                className="flex h-6 w-6 items-center justify-center rounded text-zinc-200 hover:bg-white/10"
              >
                <ZoomOut className="h-3 w-3" />
              </button>
              <span className="w-9 text-center font-mono text-[10px] font-medium text-white tabular-nums">
                {zoom}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => onChangeZoom(Math.min(160, zoom + 15))}
                className="flex h-6 w-6 items-center justify-center rounded text-zinc-200 hover:bg-white/10"
              >
                <ZoomIn className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Centered, auto-fitted always-visible live widget */}
      <div
        ref={viewportRef}
        className="flex w-full flex-1 items-center justify-center overflow-hidden"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            transition: dragRef.current ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            data-testid="maker-canvas-widget"
            className="relative overflow-hidden"
            style={widgetStyle}
          >
            {surface.dotPattern && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage: 'radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1px)',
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

            <div ref={stageRef} className="relative h-full w-full">
              {showGrid && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-25"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)',
                    backgroundSize: '20% 20%',
                  }}
                />
              )}

              {/* Magnetic center snap guides */}
              {snapGuideX && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-30 w-px -translate-x-1/2 bg-[#FF4D54]"
                />
              )}
              {snapGuideY && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 top-1/2 z-30 h-px -translate-y-1/2 bg-[#FF4D54]"
                />
              )}

              {doc.layers.map((layer) => {
                if (!layer.visible) return null;
                const isSelected = !interactiveTest && selectedLayerId === layer.id;
                const layerStyle: React.CSSProperties = {
                  position: 'absolute',
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  width: `${layer.w}%`,
                  height: `${layer.h}%`,
                  opacity: layer.opacity,
                  transform: getMakerLayerTransform(layer),
                  outline: isSelected ? '1.5px solid #FF4D54' : '1px solid transparent',
                  outlineOffset: '2px',
                };

                if (interactiveTest) {
                  return (
                    <div key={layer.id} data-layer-id={layer.id} style={layerStyle}>
                      <MakerLayerVisual
                        layer={layer}
                        now={now}
                        batteryLevel={86}
                        weatherTemp="24°"
                        weatherCity="Jaipur"
                        doc={doc}
                        editing={false}
                        thumbnail={false}
                        onUpdateDoc={(next) => onUpdateDoc(next, true)}
                        onTriggerAction={onTriggerAction}
                      />
                    </div>
                  );
                }

                return (
                  <div
                    key={layer.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${layer.name} layer`}
                    data-layer-id={layer.id}
                    onPointerDown={(e) => startDrag(e, layer, 'move')}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLayer(layer.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLayer(layer.id);
                      }
                    }}
                    className={`group touch-none ${layer.locked ? 'cursor-default' : 'cursor-move'} focus-visible:outline-2 focus-visible:outline-[#FF4D54]`}
                    style={layerStyle}
                  >
                    <MakerLayerVisual
                      layer={layer}
                      now={now}
                      batteryLevel={86}
                      weatherTemp="24°"
                      weatherCity="Jaipur"
                      doc={doc}
                      editing
                      thumbnail={false}
                    />
                    {isSelected && !layer.locked && (
                      <div
                        role="slider"
                        aria-label={`Resize ${layer.name}`}
                        aria-valuenow={Math.round(layer.w)}
                        tabIndex={0}
                        onPointerDown={(e) => startDrag(e, layer, 'resize')}
                        className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-[#D71921] shadow-md"
                      />
                    )}
                  </div>
                );
              })}

              {doc.layers.length === 0 && (
                <div className="flex h-full w-full flex-col items-center justify-center text-center">
                  <p className="text-xs font-medium text-white/65">Blank canvas</p>
                  <p className="mt-1 text-[11px] text-white/40">Tap Add or pick a template</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom compact size + backdrop bar */}
      <div
        className="z-10 flex w-full items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-black/45 p-0.5 backdrop-blur-md">
          {MAKER_SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onChangePreviewSize(s.id)}
              className={`rounded-md px-2 py-1 font-mono text-[10px] font-medium transition-colors sm:text-[11px] ${
                previewSize === s.id
                  ? 'bg-[#D71921] text-white'
                  : 'text-zinc-200 hover:bg-white/10'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/45 p-1 backdrop-blur-md">
          {BACKDROPS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-label={`${b.label} backdrop`}
              title={`${b.label} backdrop`}
              onClick={() => setBackdrop(b.id)}
              className={`h-4 w-4 rounded-full border transition-transform ${
                backdrop === b.id ? 'scale-110 border-[#FF4D54] ring-1 ring-white/80' : 'border-white/30'
              }`}
              style={{ backgroundColor: b.swatch }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
