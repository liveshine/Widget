import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import {
  MAKER_SURFACE_PRESETS,
  MAKER_TEMPLATES,
  cloneMakerDoc,
  type MakerDocument,
} from '../../utils/makerSchema';
import {
  ActionEditor,
  ColorRow,
  SegmentedTabs,
  SliderRow,
  ToggleChip,
} from './EditorControls';

type SurfaceSubTab = 'look' | 'shape' | 'fx' | 'tap';

interface MakerSurfacePanelProps {
  doc: MakerDocument;
  onUpdateDoc: (next: MakerDocument, recordHistory?: boolean) => void;
  onExportJson: () => void;
  onImportFile: (file: File | undefined) => void;
}

const CATEGORIES: { id: MakerDocument['category']; label: string }[] = [
  { id: 'custom', label: 'Custom' },
  { id: 'links', label: 'Links' },
  { id: 'clocks', label: 'Clocks' },
  { id: 'trackers', label: 'Trackers' },
  { id: 'daily', label: 'Daily' },
  { id: 'weather', label: 'Weather' },
  { id: 'media', label: 'Media' },
];

export function MakerSurfacePanel({
  doc,
  onUpdateDoc,
  onExportJson,
  onImportFile,
}: MakerSurfacePanelProps) {
  const [subTab, setSubTab] = useState<SurfaceSubTab>('look');
  const importRef = useRef<HTMLInputElement | null>(null);
  const { surface } = doc;

  const patchSurface = (patch: Partial<MakerDocument['surface']>) => {
    onUpdateDoc({ ...doc, surface: { ...surface, ...patch } });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="shrink-0 space-y-2.5 border-b border-m3-outline-variant/45 px-4 pb-3 pt-3">
        <div>
          <p className="text-sm font-semibold text-m3-on-surface">Widget surface</p>
          <p className="text-[10px] text-m3-on-surface-variant">
            Background, shape, textures, and tap behavior
          </p>
        </div>
        <SegmentedTabs
          value={subTab}
          onChange={setSubTab}
          items={[
            { id: 'look', label: 'Look' },
            { id: 'shape', label: 'Shape' },
            { id: 'fx', label: 'Effects' },
            { id: 'tap', label: 'Tap & File' },
          ]}
        />
      </div>

      <div className="studio-scroll flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
        {subTab === 'look' && (
          <>
            <div className="grid grid-cols-[1fr_116px] gap-2">
              <label className="text-[11px] font-medium text-m3-on-surface-variant">
                Widget title
                <input
                  type="text"
                  maxLength={42}
                  value={doc.title}
                  onChange={(e) => onUpdateDoc({ ...doc, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface focus:border-[#D71921] focus:outline-none"
                />
              </label>
              <label className="text-[11px] font-medium text-m3-on-surface-variant">
                Category
                <select
                  value={doc.category}
                  onChange={(e) =>
                    onUpdateDoc({ ...doc, category: e.target.value as MakerDocument['category'] })
                  }
                  className="mt-1 w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2 py-2 text-xs text-m3-on-surface"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] font-medium text-m3-on-surface-variant">
                Quick theme presets
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {MAKER_SURFACE_PRESETS.map((preset) => {
                  const active =
                    surface.bgColor.toUpperCase() === preset.surface.bgColor.toUpperCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onUpdateDoc({ ...doc, surface: { ...preset.surface } })}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-[#D71921] bg-m3-surface-container text-m3-on-surface'
                          : 'border-m3-outline-variant/60 bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: preset.surface.bgColor }}
                      />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <SegmentedTabs
              value={surface.bgType}
              onChange={(t) =>
                patchSurface({
                  bgType: t,
                  backdropBlur: t === 'glass',
                  ...(t === 'glass' && !surface.blurAmount ? { blurAmount: 16 } : {}),
                  ...(t === 'gradient' && !surface.gradientTo ? { gradientTo: '#0B0B0D' } : {}),
                })
              }
              items={[
                { id: 'solid', label: 'Solid' },
                { id: 'gradient', label: 'Gradient' },
                { id: 'glass', label: 'Glass' },
                { id: 'transparent', label: 'Clear' },
              ]}
            />

            {surface.bgType !== 'transparent' && (
              <ColorRow
                label="Background color"
                value={surface.bgColor}
                onChange={(hex) => patchSurface({ bgColor: hex })}
              />
            )}
            {surface.bgType === 'gradient' && (
              <>
                <ColorRow
                  label="Gradient end"
                  value={surface.gradientTo || '#0B0B0D'}
                  onChange={(hex) => patchSurface({ gradientTo: hex })}
                />
                <SliderRow
                  label="Gradient angle"
                  value={surface.gradientAngle}
                  min={0}
                  max={360}
                  step={5}
                  suffix="°"
                  onChange={(n) => patchSurface({ gradientAngle: n })}
                />
              </>
            )}
          </>
        )}

        {subTab === 'shape' && (
          <>
            <SliderRow
              label="Corner roundness"
              value={surface.radius}
              min={0}
              max={64}
              suffix="px"
              onChange={(n) => patchSurface({ radius: n })}
            />
            <SliderRow
              label="Inner padding"
              value={surface.padding}
              min={0}
              max={36}
              suffix="px"
              onChange={(n) => patchSurface({ padding: n })}
            />
            <SliderRow
              label="Border width"
              value={surface.borderWidth}
              min={0}
              max={6}
              suffix="px"
              onChange={(n) => patchSurface({ borderWidth: n })}
            />
            {surface.borderWidth > 0 && (
              <>
                <ColorRow
                  label="Border color"
                  value={surface.borderColor}
                  onChange={(hex) => patchSurface({ borderColor: hex })}
                />
                <SegmentedTabs
                  value={surface.borderStyle ?? 'solid'}
                  onChange={(bs) => patchSurface({ borderStyle: bs })}
                  items={[
                    { id: 'solid', label: 'Solid border' },
                    { id: 'dashed', label: 'Dashed' },
                  ]}
                />
              </>
            )}
          </>
        )}

        {subTab === 'fx' && (
          <>
            <div>
              <span className="mb-1.5 block text-[11px] font-medium text-m3-on-surface-variant">
                Elevation shadow
              </span>
              <SegmentedTabs
                value={surface.shadowIntensity ?? (surface.shadow ? 'soft' : 'none')}
                onChange={(lvl) =>
                  patchSurface({
                    shadowIntensity: lvl,
                    shadow: lvl !== 'none',
                  })
                }
                items={[
                  { id: 'none', label: 'None' },
                  { id: 'soft', label: 'Soft' },
                  { id: 'deep', label: 'Deep' },
                ]}
              />
            </div>

            <SliderRow
              label="Surface opacity"
              value={Math.round((surface.opacity ?? 1) * 100)}
              min={20}
              max={100}
              suffix="%"
              onChange={(n) => patchSurface({ opacity: n / 100 })}
            />

            <SliderRow
              label="Frosted blur"
              value={surface.blurAmount ?? (surface.backdropBlur ? 16 : 0)}
              min={0}
              max={32}
              suffix="px"
              onChange={(n) => patchSurface({ blurAmount: n, backdropBlur: n > 0 })}
            />

            <div>
              <span className="mb-1.5 block text-[11px] font-medium text-m3-on-surface-variant">
                Surface textures
              </span>
              <div className="flex flex-wrap gap-2">
                <ToggleChip
                  label="Dot matrix"
                  checked={surface.dotPattern}
                  onChange={(v) => patchSurface({ dotPattern: v })}
                />
                <ToggleChip
                  label="Matte grain"
                  checked={Boolean(surface.grain)}
                  onChange={(v) => patchSurface({ grain: v })}
                />
              </div>
            </div>
          </>
        )}

        {subTab === 'tap' && (
          <>
            <div>
              <p className="mb-2 text-[11px] font-medium text-m3-on-surface-variant">
                Whole-widget tap action
              </p>
              <ActionEditor
                action={doc.defaultAction}
                onChange={(action) => onUpdateDoc({ ...doc, defaultAction: action })}
              />
            </div>

            <div className="space-y-2 border-t border-m3-outline-variant/45 pt-4">
              <p className="text-[11px] font-medium text-m3-on-surface-variant">
                Offline blueprint file
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExportJson}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-m3-outline-variant/70 bg-m3-surface py-2 text-xs font-medium text-m3-on-surface hover:bg-m3-surface-container"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => onImportFile(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => importRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-m3-outline-variant/70 bg-m3-surface py-2 text-xs font-medium text-m3-on-surface hover:bg-m3-surface-container"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const blank = cloneMakerDoc(MAKER_TEMPLATES[9].doc);
                  onUpdateDoc(blank);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-m3-outline-variant py-2 text-xs font-medium text-m3-on-surface-variant hover:border-red-500/50 hover:text-red-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear to blank canvas
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
