/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  applyM3SchemeToDocument,
  generateM3ColorScheme,
  WALLPAPER_PRESETS,
  type WallpaperPreset,
} from './utils/materialTheme';
import { SEED_WIDGETS, sanitizeWidgetDesign, type WidgetDesign } from './utils/widgetSchema';
import { NOTHING_REPLICA_WIDGETS } from './utils/nothingPack';
import {
  MAKER_TEMPLATES,
  cloneMakerDoc,
  convertDesignToMakerDoc,
  type MakerDocument,
} from './utils/makerSchema';
import { downloadAndroidRepoZip } from './android/refactoredRepo';
import { TopBar, type ActiveTab } from './components/TopBar';
import { WidgetMakerStudio } from './components/studio/WidgetMakerStudio';
import { StudioLibraryView } from './components/studio/StudioLibraryView';
import { AndroidAppPreview } from './components/AndroidAppPreview';
import { AndroidExportView } from './components/AndroidExportView';

const DEFAULT_LIBRARY: WidgetDesign[] = [...NOTHING_REPLICA_WIDGETS, ...SEED_WIDGETS];
const STORAGE_KEY = 'widget_studio_nothing_library_v6';
const THEME_KEY = 'widget_studio_m3_theme_v1';
const FALLBACK_SAGE_SEED = '#3B6352';

function loadLibrary(): WidgetDesign[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return DEFAULT_LIBRARY;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => sanitizeWidgetDesign(item));
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LIBRARY;
}

function loadThemePrefs(): {
  wallpaperId: string;
  seed: string;
  dark: boolean;
  dynamicColor: boolean;
} {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.seed === 'string') {
        return {
          wallpaperId: typeof parsed.wallpaperId === 'string' ? parsed.wallpaperId : 'sage',
          seed: parsed.seed,
          dark: Boolean(parsed.dark),
          dynamicColor:
            typeof parsed.dynamicColor === 'boolean' ? parsed.dynamicColor : true,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    wallpaperId: WALLPAPER_PRESETS[0].id,
    seed: WALLPAPER_PRESETS[0].seed,
    dark: false,
    dynamicColor: true,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('maker');
  const [library, setLibrary] = useState<WidgetDesign[]>(() => loadLibrary());
  const [activeDesign, setActiveDesign] = useState<WidgetDesign>(
    () => loadLibrary()[0] ?? DEFAULT_LIBRARY[0]
  );
  const [makerSeed, setMakerSeed] = useState<{
    doc: MakerDocument;
    editingId: string | null;
  }>(() => ({
    doc: cloneMakerDoc(MAKER_TEMPLATES[2].doc), // Start on Habit Progress Ring — immediately impressive & intuitive
    editingId: null,
  }));
  const [themePrefs, setThemePrefs] = useState(() => loadThemePrefs());
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const effectiveSeed = themePrefs.dynamicColor ? themePrefs.seed : FALLBACK_SAGE_SEED;
  const scheme = useMemo(
    () => generateM3ColorScheme(effectiveSeed, themePrefs.dark),
    [effectiveSeed, themePrefs.dark]
  );

  const wallpaper = useMemo(
    () => WALLPAPER_PRESETS.find((w) => w.id === themePrefs.wallpaperId) ?? WALLPAPER_PRESETS[0],
    [themePrefs.wallpaperId]
  );

  useEffect(() => {
    applyM3SchemeToDocument(scheme);
    try {
      window.localStorage.setItem(THEME_KEY, JSON.stringify(themePrefs));
    } catch {
      // ignore storage errors
    }
  }, [scheme, themePrefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // ignore storage errors
    }
  }, [library]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  };

  const handleSelectWallpaper = (preset: WallpaperPreset) => {
    setThemePrefs((prev) => ({
      ...prev,
      wallpaperId: preset.id,
      seed: preset.seed,
      dark: preset.defaultDark,
    }));
  };

  const handleUpdateDesign = (patch: Partial<WidgetDesign>) => {
    setActiveDesign((prev) => {
      const next = { ...prev, ...patch, updatedAt: Date.now() };
      setLibrary((lib) => lib.map((item) => (item.id === next.id ? next : item)));
      return next;
    });
  };

  const handleUpdateWidgetById = (id: string, patch: Partial<WidgetDesign>) => {
    const now = Date.now();
    setLibrary((lib) =>
      lib.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: now } : item))
    );
    setActiveDesign((prev) => (prev.id === id ? { ...prev, ...patch, updatedAt: now } : prev));
  };

  const handleGenerated = (design: WidgetDesign) => {
    const uniqueId = library.some((item) => item.id === design.id)
      ? `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      : design.id;
    const savedDesign: WidgetDesign = { ...design, id: uniqueId };
    setActiveDesign(savedDesign);
    setLibrary((prev) => [savedDesign, ...prev]);
  };

  const handleSaveMakerWidget = (design: WidgetDesign, pinToHome: boolean) => {
    setLibrary((prev) => {
      const exists = prev.some((i) => i.id === design.id);
      if (exists) return prev.map((i) => (i.id === design.id ? design : i));
      return [design, ...prev];
    });
    setActiveDesign(design);
    if (pinToHome) {
      setActiveTab('preview');
      notify(`Pinned "${design.title}" to Home Preview`);
    } else {
      notify(`Saved "${design.title}" offline to Library`);
    }
  };

  const handleDuplicateWidget = (item: WidgetDesign) => {
    const copy: WidgetDesign = {
      ...item,
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: `${item.title} copy`.slice(0, 46),
      items: [...item.items],
      checkedItems: [...(item.checkedItems ?? [])],
      sparkline: [...(item.sparkline ?? [])],
      actions: item.actions.map((a) => ({ ...a })),
      blocks: (item.blocks ?? []).map((b) => ({
        ...b,
        days: b.days?.map((d) => ({ ...d })),
        items: b.items?.map((r) => ({ ...r })),
        points: b.points ? [...b.points] : undefined,
        entries: b.entries ? [...b.entries] : undefined,
        tiles: b.tiles?.map((t) => ({ ...t })),
      })),
      customProps: (item.customProps ?? []).map((p) => ({
        ...p,
        ...(p.options ? { options: [...p.options] } : {}),
      })),
      ...(item.replicaState ? { replicaState: { ...item.replicaState } } : {}),
      ...(item.makerDoc ? { makerDoc: cloneMakerDoc(item.makerDoc) } : {}),
      ...(item.nothingSpec
        ? {
            nothingSpec: {
              ...item.nothingSpec,
              ...(item.nothingSpec.links
                ? { links: item.nothingSpec.links.map((l) => ({ ...l })) }
                : {}),
              ...(item.nothingSpec.checklist
                ? { checklist: item.nothingSpec.checklist.map((r) => ({ ...r })) }
                : {}),
              ...(item.nothingSpec.clocks
                ? { clocks: item.nothingSpec.clocks.map((c) => ({ ...c })) }
                : {}),
              ...(item.nothingSpec.alarmDays
                ? { alarmDays: [...item.nothingSpec.alarmDays] }
                : {}),
              ...(item.nothingSpec.quotes ? { quotes: [...item.nothingSpec.quotes] } : {}),
            },
          }
        : {}),
      updatedAt: Date.now(),
    };
    setLibrary((prev) => [copy, ...prev]);
    setActiveDesign(copy);
    notify(`Duplicated "${item.title}"`);
  };

  const handleDelete = (id: string) => {
    setLibrary((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeDesign.id === id && next.length > 0) {
        setActiveDesign(next[0]);
      }
      return next;
    });
    notify('Removed widget from library');
  };

  const handleClearLibrary = () => {
    setLibrary([]);
    notify('Cleared all widgets from library');
  };

  const handleRestoreExamples = () => {
    setLibrary(DEFAULT_LIBRARY);
    setActiveDesign(DEFAULT_LIBRARY[0]);
    notify(`Loaded all ${DEFAULT_LIBRARY.length} widgets`);
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadAndroidRepoZip();
      notify('Downloaded widget-studio-material3.zip');
    } catch {
      notify('Could not generate ZIP archive.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-m3-surface text-m3-on-surface">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDownloadZip={handleDownloadZip}
        downloading={downloading}
      />

      <main>
        {activeTab === 'maker' && (
          <WidgetMakerStudio
            initialDoc={makerSeed.doc}
            editingWidgetId={makerSeed.editingId}
            onSaveWidget={handleSaveMakerWidget}
            onNotify={notify}
          />
        )}

        {activeTab === 'library' && (
          <StudioLibraryView
            library={library}
            scheme={scheme}
            onEditInMaker={(item) => {
              setMakerSeed({
                doc: convertDesignToMakerDoc(item),
                editingId: item.makerDoc ? item.id : null,
              });
              setActiveTab('maker');
            }}
            onOpenOnHome={(item) => {
              setActiveDesign(item);
              setActiveTab('preview');
            }}
            onDuplicate={handleDuplicateWidget}
            onDelete={handleDelete}
            onCreateNew={() => {
              setMakerSeed({
                doc: cloneMakerDoc(MAKER_TEMPLATES[9].doc),
                editingId: null,
              });
              setActiveTab('maker');
            }}
          />
        )}

        {activeTab === 'preview' && (
          <AndroidAppPreview
            design={activeDesign}
            library={library}
            scheme={scheme}
            wallpaper={wallpaper}
            dynamicColor={themePrefs.dynamicColor}
            onToggleDynamicColor={(enabled) =>
              setThemePrefs((prev) => ({ ...prev, dynamicColor: enabled }))
            }
            onUpdateDesign={handleUpdateDesign}
            onUpdateWidgetById={handleUpdateWidgetById}
            onSelectWallpaper={handleSelectWallpaper}
            onChangeSeed={(hex) => setThemePrefs((prev) => ({ ...prev, seed: hex }))}
            onToggleDark={() => setThemePrefs((prev) => ({ ...prev, dark: !prev.dark }))}
            onSelectFromLibrary={(design) => setActiveDesign(design)}
            onDuplicateWidget={handleDuplicateWidget}
            onDeleteFromLibrary={handleDelete}
            onClearLibrary={handleClearLibrary}
            onRestoreExamples={handleRestoreExamples}
            onGenerated={handleGenerated}
            onOpenRepoFiles={() => setActiveTab('export')}
            onNotify={notify}
          />
        )}

        {activeTab === 'export' && (
          <AndroidExportView
            onDownloadZip={handleDownloadZip}
            downloading={downloading}
            onNotify={notify}
          />
        )}
      </main>

      {activeTab !== 'maker' && (
        <footer className="mt-6 border-t border-m3-outline-variant/50 py-4">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-m3-on-surface-variant sm:px-6">
            <span>Widget Studio · Offline widget maker with optional AI helper</span>
            <span>Changes save automatically on this device</span>
          </div>
        </footer>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-m3-on-surface px-5 py-2.5 text-xs font-medium text-m3-surface shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
