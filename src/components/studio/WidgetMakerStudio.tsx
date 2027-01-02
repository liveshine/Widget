import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BatteryCharging,
  BookmarkPlus,
  CalendarClock,
  CheckSquare,
  Circle,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Gauge,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  MousePointerClick,
  Pin,
  Plus,
  Redo2,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Type,
  Undo2,
  Unlock,
} from 'lucide-react';
import type { WidgetDesign, WidgetSize } from '../../utils/widgetSchema';
import {
  MAKER_LAYER_CATALOG,
  MAKER_TEMPLATES,
  addMakerLayer,
  applyMakerPolishPreset,
  createDefaultLayer,
  createMakerHistory,
  duplicateMakerLayer,
  moveMakerLayerOrder,
  pushMakerHistory,
  redoMakerHistory,
  removeMakerLayer,
  sanitizeMakerDoc,
  undoMakerHistory,
  updateMakerLayer,
  wrapMakerDocAsDesign,
  type MakerDocument,
  type MakerLayer,
  type MakerLayerAction,
  type MakerLayerType,
} from '../../utils/makerSchema';
import { MakerCanvas } from './MakerCanvas';
import { MakerLayerPanel } from './MakerLayerPanel';
import { MakerSurfacePanel } from './MakerSurfacePanel';
import { MakerWidgetRenderer } from './MakerWidgetRenderer';
import { AskAiPanel } from './AskAiPanel';

type DockTab = 'edit' | 'surface' | 'add' | 'layers' | 'templates' | 'ai';

interface WidgetMakerStudioProps {
  initialDoc: MakerDocument;
  editingWidgetId?: string | null;
  onSaveWidget: (design: WidgetDesign, pinToHome: boolean) => void;
  onNotify: (msg: string) => void;
}

const LAYER_ICONS: Record<MakerLayerType, React.ComponentType<{ className?: string }>> = {
  text: Type,
  clock: Clock,
  icon: Circle,
  button: MousePointerClick,
  progress: Gauge,
  checklist: CheckSquare,
  countdown: CalendarClock,
  battery: BatteryCharging,
  shape: Shapes,
  image: ImageIcon,
};

const DOCK_TABS: {
  id: DockTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'edit', label: 'Edit', Icon: SlidersHorizontal },
  { id: 'surface', label: 'Surface', Icon: Square },
  { id: 'add', label: 'Add', Icon: Plus },
  { id: 'layers', label: 'Layers', Icon: Layers },
  { id: 'templates', label: 'Templates', Icon: LayoutTemplate },
  { id: 'ai', label: 'AI', Icon: Sparkles },
];

const TEMPLATE_CATEGORIES: { id: 'all' | MakerDocument['category']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'clocks', label: 'Clocks' },
  { id: 'links', label: 'Links' },
  { id: 'trackers', label: 'Trackers' },
  { id: 'daily', label: 'Daily' },
  { id: 'weather', label: 'Weather' },
];

export function WidgetMakerStudio({
  initialDoc,
  editingWidgetId,
  onSaveWidget,
  onNotify,
}: WidgetMakerStudioProps) {
  const [history, setHistory] = useState(() => createMakerHistory(initialDoc));
  const [previewSize, setPreviewSize] = useState<WidgetSize>(initialDoc.defaultSize);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    initialDoc.layers[0]?.id ?? null
  );
  const [dockTab, setDockTab] = useState<DockTab>('edit');
  const [templateFilter, setTemplateFilter] = useState<'all' | MakerDocument['category']>('all');
  const [showGrid, setShowGrid] = useState(false);
  const [zoom, setZoom] = useState(115);
  const [interactiveTest, setInteractiveTest] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(editingWidgetId ?? null);

  useEffect(() => {
    setHistory(createMakerHistory(initialDoc));
    setPreviewSize(initialDoc.defaultSize);
    setSelectedLayerId(initialDoc.layers[0]?.id ?? null);
    setActiveId(editingWidgetId ?? null);
    setInteractiveTest(false);
  }, [initialDoc, editingWidgetId]);

  const doc = history.present;
  const selectedLayer = doc.layers.find((l) => l.id === selectedLayerId) ?? null;

  const isLightSurface =
    doc.surface.bgColor.toUpperCase() === '#ECECE8' ||
    doc.surface.bgColor.toUpperCase() === '#F5EFE6' ||
    doc.surface.bgColor.toUpperCase() === '#FFFFFF';

  const commitDoc = (next: MakerDocument, recordHistory = true) => {
    if (recordHistory) setHistory((prev) => pushMakerHistory(prev, next));
    else setHistory((prev) => ({ ...prev, present: next }));
  };

  const handleUpdateLayer = (
    layerId: string,
    patch: Partial<MakerLayer>,
    recordHistory = true
  ) => {
    commitDoc(updateMakerLayer(doc, layerId, patch), recordHistory);
  };

  const handleUndo = () => setHistory((h) => undoMakerHistory(h));
  const handleRedo = () => setHistory((h) => redoMakerHistory(h));

  // Pro keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd' && selectedLayerId) {
        e.preventDefault();
        const { doc: next, newId } = duplicateMakerLayer(doc, selectedLayerId);
        commitDoc(next);
        if (newId) setSelectedLayerId(newId);
        onNotify('Duplicated layer');
        return;
      }

      if (e.key === 'Escape') {
        setSelectedLayerId(null);
        return;
      }

      if (!selectedLayerId || interactiveTest) return;
      const layer = doc.layers.find((l) => l.id === selectedLayerId);
      if (!layer || layer.locked) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        commitDoc(removeMakerLayer(doc, layer.id));
        setSelectedLayerId(null);
        return;
      }

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 8 : 2;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        handleUpdateLayer(layer.id, {
          x: Math.max(-8, Math.min(94, layer.x + dx)),
          y: Math.max(-8, Math.min(94, layer.y + dy)),
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSelectLayerOnCanvas = (id: string | null) => {
    setSelectedLayerId(id);
    if (id && dockTab !== 'ai') setDockTab('edit');
  };

  const handleAddElement = (type: MakerLayerType) => {
    const layer = createDefaultLayer(type, isLightSurface);
    commitDoc(addMakerLayer(doc, layer));
    setSelectedLayerId(layer.id);
    setInteractiveTest(false);
    setDockTab('edit');
    onNotify(`Added ${layer.name}`);
  };

  const handleLoadTemplate = (tplDoc: MakerDocument, tplName: string) => {
    commitDoc({ ...tplDoc, layers: tplDoc.layers.map((l) => ({ ...l })) });
    setPreviewSize(tplDoc.defaultSize);
    setSelectedLayerId(tplDoc.layers[0]?.id ?? null);
    setActiveId(null);
    setInteractiveTest(false);
    onNotify(`Loaded "${tplName}" — undo anytime`);
  };

  const handleSave = (pinToHome: boolean) => {
    const saved = wrapMakerDocAsDesign(
      { ...doc, defaultSize: previewSize },
      activeId ?? undefined
    );
    setActiveId(saved.id);
    onSaveWidget(saved, pinToHome);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ ...doc, defaultSize: previewSize }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'widget'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported widget JSON');
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const clean = sanitizeMakerDoc(parsed);
        if (!clean) throw new Error('Invalid');
        commitDoc(clean);
        setPreviewSize(clean.defaultSize);
        setSelectedLayerId(clean.layers[0]?.id ?? null);
        setActiveId(null);
        onNotify(`Imported "${clean.title}"`);
      } catch {
        onNotify('Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleTestAction = (action: MakerLayerAction) => {
    if (action.type === 'refresh-weather') {
      onNotify('Live weather refreshed (offline sample: 24° Jaipur)');
    } else if (action.url) {
      onNotify(`Action ready: opens ${action.url}`);
    } else {
      onNotify(`Triggered "${action.type}" action`);
    }
  };

  const filteredTemplates = MAKER_TEMPLATES.filter(
    (t) => templateFilter === 'all' || t.category === templateFilter
  );

  return (
    <div className="mx-auto flex h-[calc(100dvh-56px)] w-full max-w-[1440px] flex-col overflow-hidden sm:h-[calc(100dvh-64px)] lg:flex-row lg:gap-4 lg:p-4">
      {/* LEFT / TOP ALWAYS-VISIBLE LIVE STAGE */}
      <div className="flex shrink-0 flex-col lg:min-w-0 lg:flex-1">
        {/* Minimal single-line editor header bar */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-m3-outline-variant/45 bg-m3-surface px-3 lg:mb-2.5 lg:h-10 lg:border-b-0 lg:bg-transparent lg:px-0">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.past.length === 0}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-m3-on-surface hover:bg-m3-surface-container disabled:opacity-30"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={history.future.length === 0}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-m3-on-surface hover:bg-m3-surface-container disabled:opacity-30"
            >
              <Redo2 className="h-4 w-4" />
            </button>

            <input
              type="text"
              aria-label="Widget title"
              maxLength={42}
              value={doc.title}
              onChange={(e) => commitDoc({ ...doc, title: e.target.value }, false)}
              className="min-w-0 flex-1 truncate rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-m3-on-surface hover:border-m3-outline-variant/60 focus:border-[#D71921] focus:bg-m3-surface-low focus:outline-none sm:max-w-[240px] sm:text-sm"
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D71921] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-95"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="hidden h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-m3-outline-variant/70 bg-m3-surface-low px-3 text-xs font-semibold text-m3-on-surface transition-colors hover:bg-m3-surface-container sm:inline-flex"
            >
              <Pin className="h-3.5 w-3.5" />
              Pin to Home
            </button>
          </div>
        </div>

        {/* Always-visible live widget canvas */}
        <div className="h-[36dvh] min-h-[220px] max-h-[300px] w-full shrink-0 lg:h-auto lg:max-h-none lg:min-h-0 lg:flex-1">
          <MakerCanvas
            doc={doc}
            previewSize={previewSize}
            onChangePreviewSize={(sz) => {
              setPreviewSize(sz);
              commitDoc({ ...doc, defaultSize: sz }, false);
            }}
            selectedLayerId={selectedLayerId}
            onSelectLayer={handleSelectLayerOnCanvas}
            onUpdateLayer={handleUpdateLayer}
            onUpdateDoc={commitDoc}
            onTriggerAction={handleTestAction}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid((g) => !g)}
            snapGrid
            zoom={zoom}
            onChangeZoom={setZoom}
            interactiveTest={interactiveTest}
            onToggleInteractiveTest={() => setInteractiveTest((t) => !t)}
            compact={false}
          />
        </div>
      </div>

      {/* RIGHT (DESKTOP) / BOTTOM (MOBILE) ORGANIZED 6-TAB EDITOR DOCK */}
      <aside className="flex min-h-0 flex-1 flex-col overflow-hidden border-t border-m3-outline-variant/55 bg-m3-surface-low lg:w-[404px] lg:flex-none lg:rounded-2xl lg:border">
        {/* Clean 6-tab icon dock bar */}
        <nav
          aria-label="Editor tools"
          className="grid shrink-0 grid-cols-6 border-b border-m3-outline-variant/45 bg-m3-surface px-1 py-1"
        >
          {DOCK_TABS.map(({ id, label, Icon }) => {
            const active = dockTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setDockTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#D71921]/10 text-[#D71921]'
                    : 'text-m3-on-surface-variant hover:bg-m3-surface-container hover:text-m3-on-surface'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab content body (widget stays pinned above/beside!) */}
        <div className="min-h-0 flex-1 overflow-hidden">
          {dockTab === 'edit' &&
            (selectedLayer ? (
              <MakerLayerPanel
                doc={doc}
                layer={selectedLayer}
                onUpdateDoc={commitDoc}
                onUpdateLayer={handleUpdateLayer}
                onSelectLayer={setSelectedLayerId}
                onNotify={onNotify}
              />
            ) : (
              <div className="studio-scroll flex h-full flex-col overflow-y-auto px-4 py-5">
                <p className="text-sm font-semibold text-m3-on-surface">
                  Select an element to edit
                </p>
                <p className="mt-1 text-xs text-m3-on-surface-variant">
                  Tap any element right on the widget above, or pick one below.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {doc.layers.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setSelectedLayerId(l.id)}
                      className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface px-3 py-1.5 text-xs font-medium text-m3-on-surface hover:border-[#D71921]"
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex gap-2 border-t border-m3-outline-variant/40 pt-4">
                  <button
                    type="button"
                    onClick={() => setDockTab('add')}
                    className="flex-1 rounded-xl bg-m3-on-surface py-2 text-xs font-semibold text-m3-surface hover:opacity-90"
                  >
                    + Add element
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockTab('surface')}
                    className="flex-1 rounded-xl border border-m3-outline-variant/70 bg-m3-surface py-2 text-xs font-semibold text-m3-on-surface hover:bg-m3-surface-container"
                  >
                    Edit surface
                  </button>
                </div>
              </div>
            ))}

          {dockTab === 'surface' && (
            <MakerSurfacePanel
              doc={doc}
              onUpdateDoc={commitDoc}
              onExportJson={handleExportJson}
              onImportFile={handleImportJson}
            />
          )}

          {dockTab === 'add' && (
            <div className="studio-scroll h-full overflow-y-auto px-4 py-3.5">
              <div className="mb-3">
                <p className="text-sm font-semibold text-m3-on-surface">Add element</p>
                <p className="text-[11px] text-m3-on-surface-variant">
                  Tap to place directly on your widget
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {MAKER_LAYER_CATALOG.map((item) => {
                  const Icon = LAYER_ICONS[item.type];
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => handleAddElement(item.type)}
                      className="flex items-start gap-2.5 rounded-xl border border-m3-outline-variant/60 bg-m3-surface p-3 text-left transition-colors hover:border-[#D71921] hover:bg-m3-surface-container"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D71921]/10 text-[#D71921]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-m3-on-surface">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[10px] leading-snug text-m3-on-surface-variant">
                          {item.hint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {dockTab === 'layers' && (
            <div className="flex h-full flex-col overflow-hidden">
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-m3-outline-variant/45 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-m3-on-surface">
                    Layers ({doc.layers.length})
                  </p>
                  <p className="text-[10px] text-m3-on-surface-variant">
                    Top rows sit in front on the widget
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      commitDoc(applyMakerPolishPreset(doc, 'center-all'));
                      onNotify('Centered all unlocked elements');
                    }}
                    className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface px-2 py-1 text-[10px] font-medium text-m3-on-surface hover:bg-m3-surface-container"
                  >
                    Center all
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      commitDoc(applyMakerPolishPreset(doc, 'safe-padding'));
                      onNotify('Tidied margins');
                    }}
                    className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface px-2 py-1 text-[10px] font-medium text-m3-on-surface hover:bg-m3-surface-container"
                  >
                    Tidy
                  </button>
                </div>
              </div>

              <div className="studio-scroll flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
                {doc.layers.length === 0 ? (
                  <p className="py-10 text-center text-xs text-m3-on-surface-variant">
                    No layers yet. Tap Add to drop elements on your widget.
                  </p>
                ) : (
                  [...doc.layers].reverse().map((layer, revIdx) => {
                    const Icon = LAYER_ICONS[layer.type];
                    const active = selectedLayerId === layer.id;
                    const isTop = revIdx === 0;
                    const isBottom = revIdx === doc.layers.length - 1;
                    return (
                      <div
                        key={layer.id}
                        className={`flex items-center gap-1 rounded-xl border px-2 py-2 transition-colors ${
                          active
                            ? 'border-[#D71921] bg-m3-surface'
                            : 'border-m3-outline-variant/40 bg-m3-surface/65 hover:bg-m3-surface'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLayerId(layer.id);
                            setDockTab('edit');
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0 text-m3-on-surface-variant" />
                          <span
                            className={`truncate text-xs font-medium text-m3-on-surface ${
                              !layer.visible ? 'opacity-40' : ''
                            }`}
                          >
                            {layer.name}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isTop}
                          aria-label={`Move ${layer.name} up`}
                          onClick={() => commitDoc(moveMakerLayerOrder(doc, layer.id, 'up'))}
                          className="rounded p-1 text-m3-on-surface-variant hover:text-m3-on-surface disabled:opacity-25"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isBottom}
                          aria-label={`Move ${layer.name} down`}
                          onClick={() => commitDoc(moveMakerLayerOrder(doc, layer.id, 'down'))}
                          className="rounded p-1 text-m3-on-surface-variant hover:text-m3-on-surface disabled:opacity-25"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                          onClick={() => handleUpdateLayer(layer.id, { visible: !layer.visible })}
                          className="rounded p-1 text-m3-on-surface-variant hover:text-m3-on-surface"
                        >
                          {layer.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={layer.locked ? `Unlock ${layer.name}` : `Lock ${layer.name}`}
                          onClick={() => handleUpdateLayer(layer.id, { locked: !layer.locked })}
                          className="rounded p-1 text-m3-on-surface-variant hover:text-m3-on-surface"
                        >
                          {layer.locked ? (
                            <Lock className="h-3.5 w-3.5" />
                          ) : (
                            <Unlock className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={`Duplicate ${layer.name}`}
                          onClick={() => {
                            const { doc: next, newId } = duplicateMakerLayer(doc, layer.id);
                            commitDoc(next);
                            if (newId) setSelectedLayerId(newId);
                          }}
                          className="rounded p-1 text-m3-on-surface-variant hover:text-m3-on-surface"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${layer.name}`}
                          onClick={() => {
                            commitDoc(removeMakerLayer(doc, layer.id));
                            if (selectedLayerId === layer.id) setSelectedLayerId(null);
                          }}
                          className="rounded p-1 text-m3-on-surface-variant hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {dockTab === 'templates' && (
            <div className="flex h-full flex-col overflow-hidden p-3.5">
              <div className="mb-3 flex shrink-0 flex-wrap gap-1">
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTemplateFilter(cat.id)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      templateFilter === cat.id
                        ? 'bg-m3-on-surface text-m3-surface'
                        : 'bg-m3-surface-container text-m3-on-surface-variant hover:text-m3-on-surface'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="studio-scroll grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto pr-0.5 sm:grid-cols-2 lg:grid-cols-1">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleLoadTemplate(tpl.doc, tpl.name)}
                    className="group w-full rounded-xl border border-m3-outline-variant/55 bg-m3-surface p-2 text-left transition-colors hover:border-[#D71921]"
                  >
                    <div className="flex h-[88px] w-full items-center justify-center overflow-hidden rounded-lg bg-[#141416] p-2">
                      <div className="pointer-events-none origin-center scale-[0.52]">
                        <MakerWidgetRenderer
                          doc={tpl.doc}
                          size={tpl.doc.defaultSize}
                          thumbnail
                        />
                      </div>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
                      <span className="truncate text-xs font-semibold text-m3-on-surface">
                        {tpl.name}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-m3-on-surface-variant">
                        {tpl.doc.defaultSize}
                      </span>
                    </div>
                    <p className="px-0.5 text-[10px] text-m3-on-surface-variant">{tpl.tagline}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {dockTab === 'ai' && (
            <AskAiPanel
              doc={{ ...doc, defaultSize: previewSize }}
              onApplyDoc={(nextDoc, msg) => {
                commitDoc(nextDoc);
                setPreviewSize(nextDoc.defaultSize);
                setSelectedLayerId(nextDoc.layers[0]?.id ?? null);
                onNotify(msg);
              }}
            />
          )}
        </div>
      </aside>
    </div>
  );
}
