import { useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { NOTHING_LINK_ICONS } from '../../utils/nothingAiSchema';
import {
  MAKER_DYNAMIC_TOKENS,
  MAKER_TIMEZONE_PRESETS,
  alignMakerLayer9,
  duplicateMakerLayer,
  fitMakerLayerPreset,
  makeLayerId,
  moveMakerLayerOrder,
  removeMakerLayer,
  type MakerAlign9,
  type MakerDocument,
  type MakerFitPreset,
  type MakerFontFamily,
  type MakerLayer,
  type MakerProgressKind,
  type MakerShapeKind,
} from '../../utils/makerSchema';
import { NothingIconGlyph } from '../NothingCustomWidget';
import {
  ActionEditor,
  ColorRow,
  SegmentedTabs,
  SliderRow,
  ToggleChip,
} from './EditorControls';

type LayerSubTab = 'content' | 'style' | 'layout' | 'action';

interface MakerLayerPanelProps {
  doc: MakerDocument;
  layer: MakerLayer;
  onUpdateDoc: (next: MakerDocument, recordHistory?: boolean) => void;
  onUpdateLayer: (layerId: string, patch: Partial<MakerLayer>, recordHistory?: boolean) => void;
  onSelectLayer: (id: string | null) => void;
  onNotify: (msg: string) => void;
}

const ALIGN9_GRID: { pos: MakerAlign9; label: string }[] = [
  { pos: 'tl', label: 'Top left' },
  { pos: 'tc', label: 'Top center' },
  { pos: 'tr', label: 'Top right' },
  { pos: 'ml', label: 'Middle left' },
  { pos: 'mc', label: 'Center' },
  { pos: 'mr', label: 'Middle right' },
  { pos: 'bl', label: 'Bottom left' },
  { pos: 'bc', label: 'Bottom center' },
  { pos: 'br', label: 'Bottom right' },
];

const FIT_PRESETS: { id: MakerFitPreset; label: string }[] = [
  { id: 'full-w', label: 'Full width' },
  { id: 'full-h', label: 'Full height' },
  { id: 'center-half', label: 'Center 50%' },
  { id: 'full', label: 'Fill widget' },
];

export function MakerLayerPanel({
  doc,
  layer: l,
  onUpdateDoc,
  onUpdateLayer,
  onSelectLayer,
  onNotify,
}: MakerLayerPanelProps) {
  const [subTab, setSubTab] = useState<LayerSubTab>('content');
  const [showTokens, setShowTokens] = useState(false);
  const [iconQuery, setIconQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return NOTHING_LINK_ICONS;
    return NOTHING_LINK_ICONS.filter(
      (ic) => ic.label.toLowerCase().includes(q) || ic.id.toLowerCase().includes(q)
    );
  }, [iconQuery]);

  const insertToken = (token: string) => {
    const cur = l.text ?? '';
    onUpdateLayer(l.id, { text: `${cur}${cur && !cur.endsWith(' ') ? ' ' : ''}${token}` });
    setShowTokens(false);
  };

  const handleUploadImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Choose an image file (PNG, JPG, or WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        onUpdateLayer(l.id, { imageSrc: canvas.toDataURL('image/webp', 0.8) });
        onNotify('Photo added offline');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const hasTypography =
    l.type === 'text' ||
    l.type === 'clock' ||
    l.type === 'button' ||
    l.type === 'countdown' ||
    l.type === 'checklist' ||
    l.type === 'battery';

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Compact layer identity bar */}
      <div className="shrink-0 space-y-2.5 border-b border-m3-outline-variant/45 px-4 pb-3 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor="layer-name-input" className="sr-only">
              Element name
            </label>
            <input
              id="layer-name-input"
              type="text"
              maxLength={28}
              value={l.name}
              onChange={(e) => onUpdateLayer(l.id, { name: e.target.value })}
              className="w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-m3-on-surface hover:border-m3-outline-variant/60 focus:border-[#D71921] focus:bg-m3-surface focus:outline-none"
            />
            <span className="block px-1 text-[10px] text-m3-on-surface-variant">
              {l.type.charAt(0).toUpperCase() + l.type.slice(1)} element
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label={`Duplicate ${l.name}`}
              title="Duplicate"
              onClick={() => {
                const { doc: next, newId } = duplicateMakerLayer(doc, l.id);
                onUpdateDoc(next);
                if (newId) onSelectLayer(newId);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-m3-outline-variant/60 bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${l.name}`}
              title="Delete"
              onClick={() => {
                onUpdateDoc(removeMakerLayer(doc, l.id));
                onSelectLayer(null);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-m3-outline-variant/60 bg-m3-surface text-m3-on-surface-variant hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <SegmentedTabs
          value={subTab}
          onChange={setSubTab}
          items={[
            { id: 'content', label: 'Content' },
            { id: 'style', label: 'Style' },
            { id: 'layout', label: 'Layout' },
            { id: 'action', label: 'Action' },
          ]}
        />
      </div>

      {/* Organized sub-panel body */}
      <div className="studio-scroll flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
        {subTab === 'content' && (
          <>
            {(l.type === 'text' || l.type === 'button') && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="layer-text-input"
                    className="text-[11px] font-medium text-m3-on-surface-variant"
                  >
                    {l.type === 'button' ? 'Button label' : 'Text'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowTokens((s) => !s)}
                    className="text-[11px] font-semibold text-[#D71921] hover:underline"
                  >
                    + Insert live data
                  </button>
                </div>
                <textarea
                  id="layer-text-input"
                  rows={2}
                  maxLength={180}
                  value={l.text ?? ''}
                  onChange={(e) => onUpdateLayer(l.id, { text: e.target.value })}
                  className="w-full resize-none rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-3 py-2 text-xs text-m3-on-surface focus:border-[#D71921] focus:outline-none"
                />
                {showTokens && (
                  <div className="mt-2 rounded-xl border border-m3-outline-variant/60 bg-m3-surface p-2">
                    <p className="mb-1.5 text-[10px] font-medium text-m3-on-surface-variant">
                      Tap to insert live offline data:
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {MAKER_DYNAMIC_TOKENS.map((tok) => (
                        <button
                          key={tok.token}
                          type="button"
                          onClick={() => insertToken(tok.token)}
                          className="flex items-center justify-between rounded-md bg-m3-surface-low px-2 py-1 text-left text-[10px] text-m3-on-surface hover:bg-m3-surface-container"
                        >
                          <span className="truncate font-medium">{tok.label}</span>
                          <span className="ml-1 shrink-0 font-mono text-m3-on-surface-variant">
                            {tok.example}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {l.type === 'clock' && (
              <>
                <SegmentedTabs
                  value={l.clockStyle ?? 'digital'}
                  onChange={(st) => onUpdateLayer(l.id, { clockStyle: st })}
                  items={[
                    { id: 'digital', label: 'Digital' },
                    { id: 'analog', label: 'Analog dial' },
                  ]}
                />
                <div>
                  <label
                    htmlFor="clock-tz"
                    className="mb-1 block text-[11px] font-medium text-m3-on-surface-variant"
                  >
                    Time zone
                  </label>
                  <select
                    id="clock-tz"
                    value={String(l.offsetMinutes ?? 0)}
                    onChange={(e) => {
                      const off = Number(e.target.value);
                      const found = MAKER_TIMEZONE_PRESETS.find((z) => z.offsetMinutes === off);
                      onUpdateLayer(l.id, {
                        offsetMinutes: off,
                        ...(found ? { cityLabel: found.city.toUpperCase() } : {}),
                      });
                    }}
                    className="w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface"
                  >
                    {MAKER_TIMEZONE_PRESETS.map((z) => (
                      <option key={z.label} value={z.offsetMinutes}>
                        {z.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="clock-city"
                    className="mb-1 block text-[11px] font-medium text-m3-on-surface-variant"
                  >
                    City label
                  </label>
                  <input
                    id="clock-city"
                    type="text"
                    maxLength={24}
                    value={l.cityLabel ?? ''}
                    onChange={(e) => onUpdateLayer(l.id, { cityLabel: e.target.value })}
                    className="w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <ToggleChip
                    label="24-hour"
                    checked={Boolean(l.use24Hour)}
                    onChange={(v) => onUpdateLayer(l.id, { use24Hour: v })}
                  />
                  <ToggleChip
                    label="Show seconds"
                    checked={Boolean(l.showSeconds)}
                    onChange={(v) => onUpdateLayer(l.id, { showSeconds: v })}
                  />
                </div>
              </>
            )}

            {(l.type === 'icon' || l.type === 'button') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-m3-on-surface-variant">
                    Choose icon
                  </span>
                  {l.type === 'icon' && (
                    <ToggleChip
                      label="Badge background"
                      checked={l.iconBadge !== false}
                      onChange={(v) => onUpdateLayer(l.id, { iconBadge: v })}
                    />
                  )}
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-m3-on-surface-variant" />
                  <input
                    type="search"
                    value={iconQuery}
                    onChange={(e) => setIconQuery(e.target.value)}
                    placeholder="Filter icons…"
                    aria-label="Filter icons"
                    className="w-full rounded-lg border border-m3-outline-variant/65 bg-m3-surface py-1.5 pl-8 pr-2.5 text-xs text-m3-on-surface focus:border-[#D71921] focus:outline-none"
                  />
                </div>
                <div className="grid max-h-44 grid-cols-7 gap-1 overflow-y-auto pr-0.5 studio-scroll">
                  {filteredIcons.map((ic) => {
                    const active = l.icon === ic.id;
                    return (
                      <button
                        key={ic.id}
                        type="button"
                        title={ic.label}
                        aria-label={ic.label}
                        onClick={() => onUpdateLayer(l.id, { icon: ic.id })}
                        className={`flex h-8 w-full items-center justify-center rounded-lg border transition-colors ${
                          active
                            ? 'border-[#D71921] bg-[#D71921] text-white'
                            : 'border-m3-outline-variant/50 bg-m3-surface text-m3-on-surface hover:bg-m3-surface-container'
                        }`}
                      >
                        <NothingIconGlyph icon={ic.id} className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {l.type === 'progress' && (
              <>
                <SegmentedTabs
                  value={l.progressKind ?? 'ring'}
                  onChange={(k: MakerProgressKind) => onUpdateLayer(l.id, { progressKind: k })}
                  items={[
                    { id: 'ring', label: 'Ring' },
                    { id: 'bar', label: 'Bar' },
                    { id: 'segments', label: 'Segments' },
                  ]}
                />
                <div className="grid grid-cols-3 gap-2">
                  <label className="text-[10px] font-medium text-m3-on-surface-variant">
                    Current
                    <input
                      type="number"
                      min={0}
                      value={l.current ?? 0}
                      onChange={(e) =>
                        onUpdateLayer(l.id, { current: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="mt-1 w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2 py-1.5 text-xs text-m3-on-surface tabular-nums"
                    />
                  </label>
                  <label className="text-[10px] font-medium text-m3-on-surface-variant">
                    Target
                    <input
                      type="number"
                      min={1}
                      value={l.target ?? 10}
                      onChange={(e) =>
                        onUpdateLayer(l.id, { target: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="mt-1 w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2 py-1.5 text-xs text-m3-on-surface tabular-nums"
                    />
                  </label>
                  <label className="text-[10px] font-medium text-m3-on-surface-variant">
                    Unit
                    <input
                      type="text"
                      maxLength={12}
                      value={l.unit ?? ''}
                      onChange={(e) => onUpdateLayer(l.id, { unit: e.target.value })}
                      placeholder="cups"
                      className="mt-1 w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2 py-1.5 text-xs text-m3-on-surface"
                    />
                  </label>
                </div>
                <SliderRow
                  label="Step size"
                  value={l.step ?? 1}
                  min={1}
                  max={20}
                  onChange={(n) => onUpdateLayer(l.id, { step: n })}
                />
                {(l.progressKind ?? 'ring') === 'segments' && (
                  <SliderRow
                    label="Segments"
                    value={l.segments ?? 8}
                    min={4}
                    max={16}
                    onChange={(n) => onUpdateLayer(l.id, { segments: n })}
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  <ToggleChip
                    label="Show number"
                    checked={l.showLabel !== false}
                    onChange={(v) => onUpdateLayer(l.id, { showLabel: v })}
                  />
                  <ToggleChip
                    label="− / + buttons"
                    checked={Boolean(l.showButtons)}
                    onChange={(v) => onUpdateLayer(l.id, { showButtons: v })}
                  />
                </div>
              </>
            )}

            {l.type === 'battery' && (
              <>
                <SliderRow
                  label="Preview battery level"
                  value={l.current ?? 86}
                  min={0}
                  max={100}
                  suffix="%"
                  onChange={(n) => onUpdateLayer(l.id, { current: n })}
                />
                <ToggleChip
                  label="Charging indicator"
                  checked={Boolean(l.batteryCharging)}
                  onChange={(v) => onUpdateLayer(l.id, { batteryCharging: v })}
                />
              </>
            )}

            {l.type === 'countdown' && (
              <>
                <div>
                  <label
                    htmlFor="cd-title"
                    className="mb-1 block text-[11px] font-medium text-m3-on-surface-variant"
                  >
                    Event name
                  </label>
                  <input
                    id="cd-title"
                    type="text"
                    maxLength={40}
                    value={l.eventTitle ?? ''}
                    onChange={(e) => onUpdateLayer(l.id, { eventTitle: e.target.value })}
                    className="w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cd-date"
                    className="mb-1 block text-[11px] font-medium text-m3-on-surface-variant"
                  >
                    Target date
                  </label>
                  <input
                    id="cd-date"
                    type="date"
                    value={l.targetDate ?? ''}
                    onChange={(e) => onUpdateLayer(l.id, { targetDate: e.target.value })}
                    className="w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface"
                  />
                </div>
              </>
            )}

            {l.type === 'checklist' && (
              <div className="space-y-1.5">
                {(l.checklist ?? []).map((row) => (
                  <div key={row.id} className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={row.done}
                      aria-label={`Toggle ${row.text}`}
                      onChange={() =>
                        onUpdateLayer(l.id, {
                          checklist: (l.checklist ?? []).map((r) =>
                            r.id === row.id ? { ...r, done: !r.done } : r
                          ),
                        })
                      }
                      className="accent-[#D71921]"
                    />
                    <input
                      type="text"
                      value={row.text}
                      onChange={(e) =>
                        onUpdateLayer(l.id, {
                          checklist: (l.checklist ?? []).map((r) =>
                            r.id === row.id ? { ...r, text: e.target.value } : r
                          ),
                        })
                      }
                      className="min-w-0 flex-1 rounded-lg border border-m3-outline-variant/65 bg-m3-surface px-2 py-1.5 text-xs text-m3-on-surface"
                    />
                    <button
                      type="button"
                      aria-label={`Delete ${row.text}`}
                      onClick={() =>
                        onUpdateLayer(l.id, {
                          checklist: (l.checklist ?? []).filter((r) => r.id !== row.id),
                        })
                      }
                      className="p-1.5 text-m3-on-surface-variant hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {(l.checklist ?? []).length < 8 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(l.id, {
                        checklist: [
                          ...(l.checklist ?? []),
                          { id: makeLayerId('chk'), text: 'New task', done: false },
                        ],
                      })
                    }
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-m3-outline-variant py-2 text-xs font-medium text-m3-on-surface hover:bg-m3-surface-container"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add task
                  </button>
                )}
              </div>
            )}

            {l.type === 'shape' && (
              <SegmentedTabs
                value={l.shapeKind ?? 'rect'}
                onChange={(k: MakerShapeKind) => onUpdateLayer(l.id, { shapeKind: k })}
                items={[
                  { id: 'rect', label: 'Box' },
                  { id: 'pill', label: 'Pill' },
                  { id: 'circle', label: 'Circle' },
                  { id: 'ring', label: 'Ring' },
                  { id: 'line', label: 'Line' },
                ]}
              />
            )}

            {l.type === 'image' && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadImage(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-m3-outline-variant/70 bg-m3-surface py-2.5 text-xs font-semibold text-m3-on-surface hover:bg-m3-surface-container"
                >
                  <Upload className="h-4 w-4" />
                  {l.imageSrc ? 'Replace photo' : 'Upload local photo'}
                </button>
                <SegmentedTabs
                  value={l.imageFit ?? 'cover'}
                  onChange={(fit) => onUpdateLayer(l.id, { imageFit: fit })}
                  items={[
                    { id: 'cover', label: 'Fill crop' },
                    { id: 'contain', label: 'Fit inside' },
                  ]}
                />
                <SliderRow
                  label="Bottom dark scrim"
                  value={Math.round((l.scrimOpacity ?? 0.25) * 100)}
                  min={0}
                  max={85}
                  suffix="%"
                  onChange={(n) => onUpdateLayer(l.id, { scrimOpacity: n / 100 })}
                />
              </div>
            )}
          </>
        )}

        {subTab === 'style' && (
          <>
            <ColorRow
              label={l.type === 'shape' ? 'Stroke / accent' : 'Color'}
              value={l.color}
              onChange={(hex) => onUpdateLayer(l.id, { color: hex })}
            />

            {(l.type === 'icon' || l.type === 'button' || l.type === 'shape') && (
              <>
                <ColorRow
                  label="Fill color"
                  value={l.bgColor || '#D71921'}
                  onChange={(hex) => onUpdateLayer(l.id, { bgColor: hex })}
                />
                <div className="space-y-2 border-t border-m3-outline-variant/40 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Gradient fill
                    </span>
                    <ToggleChip
                      label={l.gradientTo ? 'On' : 'Off'}
                      checked={Boolean(l.gradientTo)}
                      onChange={(on) =>
                        onUpdateLayer(l.id, {
                          gradientTo: on ? '#141416' : undefined,
                          gradientAngle: l.gradientAngle ?? 135,
                        })
                      }
                    />
                  </div>
                  {l.gradientTo && (
                    <>
                      <ColorRow
                        label="Gradient end"
                        value={l.gradientTo}
                        onChange={(hex) => onUpdateLayer(l.id, { gradientTo: hex })}
                      />
                      <SliderRow
                        label="Gradient angle"
                        value={l.gradientAngle ?? 135}
                        min={0}
                        max={360}
                        step={5}
                        suffix="°"
                        onChange={(n) => onUpdateLayer(l.id, { gradientAngle: n })}
                      />
                    </>
                  )}
                </div>
              </>
            )}

            {(l.type === 'clock' ||
              l.type === 'countdown' ||
              l.type === 'checklist' ||
              l.type === 'battery') && (
              <ColorRow
                label="Accent color"
                value={l.accentColor || '#D71921'}
                onChange={(hex) => onUpdateLayer(l.id, { accentColor: hex })}
              />
            )}

            {l.type === 'progress' && (
              <>
                <ColorRow
                  label="Track color"
                  value={l.trackColor || 'rgba(255,255,255,0.16)'}
                  onChange={(hex) => onUpdateLayer(l.id, { trackColor: hex })}
                />
                <SliderRow
                  label="Ring thickness"
                  value={l.strokeWidth ?? 7}
                  min={2}
                  max={16}
                  suffix="px"
                  onChange={(n) => onUpdateLayer(l.id, { strokeWidth: n })}
                />
              </>
            )}

            {hasTypography && (
              <div className="space-y-3 border-t border-m3-outline-variant/40 pt-3">
                <SegmentedTabs
                  value={l.fontFamily ?? 'sans'}
                  onChange={(f: MakerFontFamily) => onUpdateLayer(l.id, { fontFamily: f })}
                  items={[
                    { id: 'sans', label: 'Sans' },
                    { id: 'dot', label: 'Dot' },
                    { id: 'serif', label: 'Serif' },
                    { id: 'mono', label: 'Mono' },
                  ]}
                />
                <SliderRow
                  label="Text size"
                  value={l.fontSize ?? 16}
                  min={9}
                  max={68}
                  suffix="px"
                  onChange={(n) => onUpdateLayer(l.id, { fontSize: n })}
                />
                <SegmentedTabs
                  value={String(l.fontWeight ?? 600)}
                  onChange={(w) =>
                    onUpdateLayer(l.id, { fontWeight: Number(w) as 400 | 500 | 600 | 700 })
                  }
                  items={[
                    { id: '400', label: 'Regular' },
                    { id: '500', label: 'Medium' },
                    { id: '600', label: 'Semi' },
                    { id: '700', label: 'Bold' },
                  ]}
                />
                <div className="grid grid-cols-2 gap-3">
                  <SliderRow
                    label="Tracking"
                    value={l.letterSpacing ?? 0}
                    min={-4}
                    max={30}
                    onChange={(n) => onUpdateLayer(l.id, { letterSpacing: n })}
                  />
                  <SliderRow
                    label="Line height"
                    value={l.lineHeight ?? 1.15}
                    min={0.85}
                    max={2}
                    step={0.05}
                    onChange={(n) => onUpdateLayer(l.id, { lineHeight: n })}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1 rounded-lg bg-m3-surface-container p-1">
                    {(
                      [
                        { id: 'left', Icon: AlignLeft },
                        { id: 'center', Icon: AlignCenter },
                        { id: 'right', Icon: AlignRight },
                      ] as const
                    ).map(({ id, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        aria-label={`Align text ${id}`}
                        onClick={() => onUpdateLayer(l.id, { align: id })}
                        className={`rounded p-1.5 ${
                          (l.align ?? 'left') === id
                            ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                            : 'text-m3-on-surface-variant'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {l.type === 'text' && (
                      <ToggleChip
                        label="CAPS"
                        checked={Boolean(l.uppercase)}
                        onChange={(v) => onUpdateLayer(l.id, { uppercase: v })}
                      />
                    )}
                    <ToggleChip
                      label="Italic"
                      checked={Boolean(l.italic)}
                      onChange={(v) => onUpdateLayer(l.id, { italic: v })}
                    />
                    <ToggleChip
                      label="Text shadow"
                      checked={Boolean(l.textShadow)}
                      onChange={(v) => onUpdateLayer(l.id, { textShadow: v })}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 border-t border-m3-outline-variant/40 pt-3">
              <SliderRow
                label="Opacity"
                value={Math.round(l.opacity * 100)}
                min={10}
                max={100}
                suffix="%"
                onChange={(n) => onUpdateLayer(l.id, { opacity: n / 100 })}
              />
              {(l.type === 'shape' ||
                l.type === 'icon' ||
                l.type === 'button' ||
                l.type === 'image') && (
                <>
                  <SliderRow
                    label="Corner radius"
                    value={Math.min(64, l.radius ?? 16)}
                    min={0}
                    max={64}
                    suffix="px"
                    onChange={(n) => onUpdateLayer(l.id, { radius: n })}
                  />
                  <SliderRow
                    label="Border width"
                    value={l.borderWidth ?? 0}
                    min={0}
                    max={8}
                    suffix="px"
                    onChange={(n) => onUpdateLayer(l.id, { borderWidth: n })}
                  />
                  {(l.borderWidth ?? 0) > 0 && (
                    <>
                      <ColorRow
                        label="Border color"
                        value={l.borderColor || 'rgba(255,255,255,0.18)'}
                        onChange={(hex) => onUpdateLayer(l.id, { borderColor: hex })}
                      />
                      <SegmentedTabs
                        value={l.borderStyle ?? 'solid'}
                        onChange={(bs) => onUpdateLayer(l.id, { borderStyle: bs })}
                        items={[
                          { id: 'solid', label: 'Solid border' },
                          { id: 'dashed', label: 'Dashed' },
                        ]}
                      />
                    </>
                  )}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-m3-on-surface-variant">
                      Depth shadow
                    </span>
                    <SegmentedTabs
                      value={l.layerShadow ?? 'none'}
                      onChange={(sh) => onUpdateLayer(l.id, { layerShadow: sh })}
                      items={[
                        { id: 'none', label: 'None' },
                        { id: 'soft', label: 'Soft' },
                        { id: 'strong', label: 'Strong' },
                      ]}
                    />
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {subTab === 'layout' && (
          <>
            <div>
              <span className="mb-1.5 block text-[11px] font-medium text-m3-on-surface-variant">
                Snap position (9-point)
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {ALIGN9_GRID.map((item) => (
                  <button
                    key={item.pos}
                    type="button"
                    aria-label={`Align ${item.label}`}
                    title={item.label}
                    onClick={() => onUpdateDoc(alignMakerLayer9(doc, l.id, item.pos))}
                    className="flex h-8 items-center justify-center rounded-lg border border-m3-outline-variant/60 bg-m3-surface text-[10px] font-medium text-m3-on-surface hover:border-[#D71921]/70 hover:bg-m3-surface-container"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] font-medium text-m3-on-surface-variant">
                Quick fit presets
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {FIT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onUpdateDoc(fitMakerLayerPreset(doc, l.id, p.id))}
                    className="rounded-lg border border-m3-outline-variant/60 bg-m3-surface py-1.5 text-[11px] font-medium text-m3-on-surface hover:border-[#D71921]/70 hover:bg-m3-surface-container"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 border-t border-m3-outline-variant/40 pt-3">
              {(
                [
                  { key: 'x', label: 'X %' },
                  { key: 'y', label: 'Y %' },
                  { key: 'w', label: 'W %' },
                  { key: 'h', label: 'H %' },
                ] as const
              ).map(({ key, label }) => (
                <label key={key} className="text-[10px] font-medium text-m3-on-surface-variant">
                  {label}
                  <input
                    type="number"
                    value={Math.round(l[key])}
                    onChange={(e) => onUpdateLayer(l.id, { [key]: Number(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2 py-1.5 text-xs text-m3-on-surface tabular-nums"
                  />
                </label>
              ))}
            </div>

            <SliderRow
              label="Rotation"
              value={l.rotation}
              min={-180}
              max={180}
              suffix="°"
              onChange={(n) => onUpdateLayer(l.id, { rotation: n })}
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={Boolean(l.flipX)}
                onClick={() => onUpdateLayer(l.id, { flipX: !l.flipX })}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-medium ${
                  l.flipX
                    ? 'border-[#D71921] bg-[#D71921]/10 text-[#D71921]'
                    : 'border-m3-outline-variant/65 bg-m3-surface text-m3-on-surface'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                Flip H
              </button>
              <button
                type="button"
                aria-pressed={Boolean(l.flipY)}
                onClick={() => onUpdateLayer(l.id, { flipY: !l.flipY })}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-medium ${
                  l.flipY
                    ? 'border-[#D71921] bg-[#D71921]/10 text-[#D71921]'
                    : 'border-m3-outline-variant/65 bg-m3-surface text-m3-on-surface'
                }`}
              >
                <FlipVertical2 className="h-3.5 w-3.5" />
                Flip V
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-m3-outline-variant/40 pt-3">
              <button
                type="button"
                onClick={() => onUpdateDoc(moveMakerLayerOrder(doc, l.id, 'up'))}
                className="flex items-center justify-center gap-1 rounded-lg border border-m3-outline-variant/65 bg-m3-surface py-2 text-[11px] font-medium text-m3-on-surface hover:bg-m3-surface-container"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Forward
              </button>
              <button
                type="button"
                onClick={() => onUpdateDoc(moveMakerLayerOrder(doc, l.id, 'down'))}
                className="flex items-center justify-center gap-1 rounded-lg border border-m3-outline-variant/65 bg-m3-surface py-2 text-[11px] font-medium text-m3-on-surface hover:bg-m3-surface-container"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                Backward
              </button>
              <button
                type="button"
                onClick={() => onUpdateDoc(moveMakerLayerOrder(doc, l.id, 'front'))}
                className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface py-1.5 text-[11px] font-medium text-m3-on-surface hover:bg-m3-surface-container"
              >
                To front
              </button>
              <button
                type="button"
                onClick={() => onUpdateDoc(moveMakerLayerOrder(doc, l.id, 'back'))}
                className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface py-1.5 text-[11px] font-medium text-m3-on-surface hover:bg-m3-surface-container"
              >
                To back
              </button>
            </div>
          </>
        )}

        {subTab === 'action' && (
          <ActionEditor
            action={l.action}
            onChange={(action) => onUpdateLayer(l.id, { action })}
          />
        )}
      </div>
    </div>
  );
}
