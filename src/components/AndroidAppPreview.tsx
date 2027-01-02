import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertCircle,
  AppWindow,
  ArrowLeft,
  BatteryMedium,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutGrid,
  Link2,
  Loader2,
  Mail,
  MessageSquare,
  Moon,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Shuffle,
  Signal,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import {
  contrastRatio,
  WALLPAPER_PRESETS,
  type M3ColorScheme,
  type WallpaperPreset,
} from '../utils/materialTheme';
import {
  applyCustomProperty,
  CREATIVE_SPARKS,
  describeLinkTarget,
  effectiveBlocks,
  effectiveCustomProps,
  isSafeTargetUri,
  isSafeWebUrl,
  LAYOUT_MODES,
  LIVE_SOURCES,
  normalizeTargetUri,
  OPEN_MODES,
  SIMULATED_INSTALLED_APPS,
  SURFACE_FINISHES,
  visualStyleForFinish,
  type CornerStyle,
  type CreativeSpark,
  type CustomProperty,
  type InstalledAppPreset,
  type LayoutMode,
  type OpenMode,
  type SurfaceFinish,
  type WidgetDesign,
  type WidgetSize,
} from '../utils/widgetSchema';
import { ALL_REPO_FILES } from '../android/refactoredRepo';
import { REPLICA_CATEGORIES, type ReplicaCategory } from '../utils/nothingPack';
import { NothingWidgetReplica } from './NothingWidgetReplica';
import { WidgetRenderer } from './WidgetRenderer';

export type PhoneScreenMode = 'app' | 'home';
export type ApkTab = 'create' | 'library' | 'settings';

interface AndroidAppPreviewProps {
  design: WidgetDesign;
  library: WidgetDesign[];
  scheme: M3ColorScheme;
  wallpaper: WallpaperPreset;
  dynamicColor: boolean;
  onToggleDynamicColor: (enabled: boolean) => void;
  onUpdateDesign: (patch: Partial<WidgetDesign>) => void;
  onSelectWallpaper: (preset: WallpaperPreset) => void;
  onChangeSeed: (hex: string) => void;
  onToggleDark: () => void;
  onSelectFromLibrary: (design: WidgetDesign) => void;
  onUpdateWidgetById: (id: string, patch: Partial<WidgetDesign>) => void;
  onDuplicateWidget: (design: WidgetDesign) => void;
  onDeleteFromLibrary: (id: string) => void;
  onClearLibrary: () => void;
  onRestoreExamples: () => void;
  onGenerated: (design: WidgetDesign) => void;
  onOpenRepoFiles: () => void;
  onNotify: (message: string) => void;
}

const SIZES: WidgetSize[] = ['1x1', '2x1', '2x2', '3x2', '4x2', '4x3'];
const CORNER_STYLES: { id: CornerStyle; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'rounded', label: 'Soft' },
  { id: 'compact', label: 'Tight' },
];
const DOCK_ICONS = [
  { label: 'Messages', Icon: MessageSquare },
  { label: 'Mail', Icon: Mail },
  { label: 'Calendar', Icon: CalendarDays },
  { label: 'Camera', Icon: Camera },
];

const COLOR_PRESETS = [
  { name: 'Sage', bg: '#1C2521', accent: '#A5D0BC', fg: '#EAF2EE' },
  { name: 'Fjord', bg: '#1B2133', accent: '#A9BAFA', fg: '#E8EDFB' },
  { name: 'Clay', bg: '#2A1F1C', accent: '#E8AE96', fg: '#F6ECE8' },
  { name: 'Sunlit', bg: '#F4F1EC', accent: '#3B6352', fg: '#1C1A17' },
  { name: 'Amber', bg: '#262116', accent: '#EBC475', fg: '#F7F1E2' },
  { name: 'Ink', bg: '#16181D', accent: '#C8CEDC', fg: '#EEF1F6' },
];

interface LatestBuildSnapshot {
  latestName: string | null;
  latestCode: number | null;
  publishedDate: string | null;
  error: string | null;
}

const INSTALLED_BUILD_NAME = '0.4';
const INSTALLED_BUILD_CODE = 17;
const INSTALLED_BUILD_LABEL = `v${INSTALLED_BUILD_NAME} (Build ${INSTALLED_BUILD_CODE})`;

function normalizeVersionName(raw: string): string {
  return raw
    .trim()
    .replace(/^Widget Studio\s*/i, '')
    .replace(/^[vV]+/, '')
    .trim();
}

function compareVersionNames(a: string, b: string): number | null {
  const parse = (raw: string): number[] | null => {
    const clean = normalizeVersionName(raw);
    const match = clean.match(/^(\d+(?:\.\d+)*)/);
    if (!match) return null;
    const nums = match[1].split('.').map((p) => Number.parseInt(p, 10));
    return nums.every((n) => Number.isFinite(n)) && nums.length > 0 ? nums : null;
  };
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return null;
  const maxLen = Math.max(pa.length, pb.length);
  for (let i = 0; i < maxLen; i += 1) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va !== vb) return va > vb ? 1 : -1;
  }
  return 0;
}

const AI_MODEL_OPTIONS = [
  { id: 'gemini-3.5-flash-lite', label: '3.5 Flash Lite', tier: 'Free · Fast' },
  { id: 'gemini-helium', label: 'Gemini Helium', tier: 'Free · Smart' },
] as const;

const EFFORT_OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
] as const;

type WebModelId = (typeof AI_MODEL_OPTIONS)[number]['id'];
type WebEffortId = (typeof EFFORT_OPTIONS)[number]['id'];

const AI_PREFS_KEY = 'widget_studio_ai_prefs_v1';

const STUDIO_SPRING = { type: 'spring' as const, stiffness: 360, damping: 28, mass: 0.9 };
const PILL_SPRING = { type: 'spring' as const, stiffness: 460, damping: 32, mass: 0.75 };
const TAB_ORDER: Record<ApkTab, number> = { create: 0, library: 1, settings: 2 };

const SAMPLE_COVER = '/src/assets/images/media_ambient_cover_1798698781411.jpg';

export function AndroidAppPreview({
  design,
  library,
  scheme,
  wallpaper,
  dynamicColor,
  onToggleDynamicColor,
  onUpdateDesign,
  onSelectWallpaper,
  onChangeSeed,
  onToggleDark,
  onSelectFromLibrary,
  onUpdateWidgetById,
  onDuplicateWidget,
  onDeleteFromLibrary,
  onClearLibrary,
  onRestoreExamples,
  onGenerated,
  onOpenRepoFiles,
  onNotify,
}: AndroidAppPreviewProps) {
  const [phoneMode, setPhoneMode] = useState<PhoneScreenMode>('app');
  const [apkTab, setApkTab] = useState<ApkTab>('create');
  const [tabDirection, setTabDirection] = useState(1);

  const switchApkTab = (next: ApkTab) => {
    setTabDirection(TAB_ORDER[next] >= TAB_ORDER[apkTab] ? 1 : -1);
    setApkTab(next);
  };

  // Form states mirroring MainActivity.kt CreateScreen (decluttered 3-step flow)
  const [urlInput, setUrlInput] = useState('');
  const [draftOpenMode, setDraftOpenMode] = useState<OpenMode>('auto');
  const [draftTargetPackage, setDraftTargetPackage] = useState('');
  const [draftTargetAppName, setDraftTargetAppName] = useState('');
  const [draftTargetActivity, setDraftTargetActivity] = useState('');
  const [draftTargetShortcutLabel, setDraftTargetShortcutLabel] = useState('');
  const [promptInput, setPromptInput] = useState('');
  const [draftLayoutHint, setDraftLayoutHint] = useState<LayoutMode | 'auto'>('auto');
  const [draftFinishHint, setDraftFinishHint] = useState<SurfaceFinish | 'auto'>('auto');
  const [draftSizePreset, setDraftSizePreset] = useState<WidgetSize>(design.sizePreset || '4x2');
  const [draftColorMode, setDraftColorMode] = useState<'dynamic' | 'ai'>('ai');
  const [draftImageUrl, setDraftImageUrl] = useState('');
  const [promptGoal, setPromptGoal] = useState<string | null>(null);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [refreshingLive, setRefreshingLive] = useState(false);

  // Installed app & deep-link picker modal state ('create' | 'editor' | 'inspector' | null)
  const [appPickerTarget, setAppPickerTarget] = useState<'create' | 'editor' | 'inspector' | null>(null);
  const [appPickerTab, setAppPickerTab] = useState<'apps' | 'shortcuts'>('apps');
  const [inspectingApp, setInspectingApp] = useState<InstalledAppPreset | null>(null);
  const [appSearch, setAppSearch] = useState('');
  const [customPkgInput, setCustomPkgInput] = useState('');
  const [homeLaunchToast, setHomeLaunchToast] = useState<{
    mode: string;
    destination: string;
  } | null>(null);

  // Per-widget editor inside Library tab + collapsible generic appearance drawers
  const [editingDraft, setEditingDraft] = useState<WidgetDesign | null>(null);
  const [showLibraryAppearance, setShowLibraryAppearance] = useState(false);
  const [showInspectorAppearance, setShowInspectorAppearance] = useState(false);
  const [libraryShape, setLibraryShape] = useState<'all' | 'responsive' | 'square'>('responsive');
  const [libraryCategory, setLibraryCategory] = useState<ReplicaCategory>('all');

  // Selectable AI model & reasoning effort (persisted locally)
  const [selectedModel, setSelectedModel] = useState<WebModelId>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(AI_PREFS_KEY) || '{}');
      if (saved.model === 'gemini-3.5-flash-lite' || saved.model === 'gemini-helium') {
        return saved.model;
      }
    } catch {
      // ignore
    }
    return 'gemini-3.5-flash-lite';
  });
  const [selectedEffort, setSelectedEffort] = useState<WebEffortId>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(AI_PREFS_KEY) || '{}');
      if (['auto', 'minimal', 'low', 'medium', 'high'].includes(saved.effort)) {
        return saved.effort as WebEffortId;
      }
    } catch {
      // ignore
    }
    return 'auto';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        AI_PREFS_KEY,
        JSON.stringify({ model: selectedModel, effort: selectedEffort })
      );
    } catch {
      // ignore
    }
  }, [selectedModel, selectedEffort]);

  // In-app GitHub Release updater preview state (hidden until a newer build name is confirmed)
  const [showUpdateCard, setShowUpdateCard] = useState(false);
  const [simulatingUpdate, setSimulatingUpdate] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<{
    percent: number;
    downloadedMb: number;
    totalMb: number;
    status: string;
  } | null>(null);
  const [updateStatusNote, setUpdateStatusNote] = useState<string | null>(null);
  const updateTimerRef = useRef<number | null>(null);
  const [checkingLatest, setCheckingLatest] = useState(false);
  const [latestBuild, setLatestBuild] = useState<LatestBuildSnapshot | null>(null);

  useEffect(() => {
    return () => {
      if (updateTimerRef.current !== null) {
        window.clearInterval(updateTimerRef.current);
      }
    };
  }, []);

  // Phone-internal M3 Snackbar message
  const [phoneSnackbar, setPhoneSnackbar] = useState<string | null>(null);

  // API connection test state matching MainActivity.kt SettingsScreen
  const [testingConn, setTestingConn] = useState(false);
  const [connStatus, setConnStatus] = useState<
    | { ok: true; message: string }
    | { ok: false; message: string }
    | null
  >(null);

  const showPhoneToast = (message: string) => {
    setPhoneSnackbar(message);
    window.setTimeout(() => {
      setPhoneSnackbar((cur) => (cur === message ? null : cur));
    }, 3000);
  };

  useEffect(() => {
    if (apkTab !== 'library' && editingDraft) {
      setEditingDraft(null);
    }
  }, [apkTab, editingDraft]);

  const effectiveBg =
    design.colorMode === 'dynamic' ? scheme.surfaceContainer : design.backgroundColor;
  const effectiveFg = design.colorMode === 'dynamic' ? scheme.onSurface : design.textColor;
  const fgRatio = contrastRatio(effectiveBg, effectiveFg).toFixed(1);

  const handleFetchMeta = async () => {
    const candidate = normalizeTargetUri(urlInput);
    if (!candidate || !isSafeTargetUri(candidate)) {
      showPhoneToast('Enter a valid link or app deep link first.');
      return;
    }
    if (!isSafeWebUrl(candidate)) {
      setUrlInput(candidate);
      showPhoneToast('App deep link ready — choose Installed app or tap Generate.');
      return;
    }
    setFetchingMeta(true);
    try {
      const resp = await fetch('/api/fetch-link-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: candidate }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        showPhoneToast(data.error || 'Could not read link details.');
        return;
      }
      const meta = data.metadata ?? data;
      if (meta.imageUrl) {
        setDraftImageUrl(String(meta.imageUrl));
      }
      if (meta.title && !promptInput.trim()) {
        setPromptInput(
          `${meta.title}${meta.description ? ` — ${String(meta.description).slice(0, 80)}` : ''}`
        );
      }
      showPhoneToast('Loaded link details.');
    } catch {
      showPhoneToast('Network error while reading link.');
    } finally {
      setFetchingMeta(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnStatus(null);
    try {
      const resp = await fetch('/api/check-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: selectedModel }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        const msg = data.error || 'Could not verify Gemini connection.';
        setConnStatus({ ok: false, message: msg });
        showPhoneToast(msg);
      } else {
        const msg = `Connected · using ${data.model}`;
        setConnStatus({ ok: true, message: msg });
        showPhoneToast(msg);
      }
    } catch {
      setConnStatus({ ok: false, message: 'Network error while checking connection.' });
      showPhoneToast('Network error while checking connection.');
    } finally {
      setTestingConn(false);
    }
  };

  const handleGenerate = async () => {
    const cleanedUrl = normalizeTargetUri(urlInput);
    const safeUrl = cleanedUrl && isSafeTargetUri(cleanedUrl) ? cleanedUrl : '';
    const effectivePrompt =
      promptInput.trim() ||
      (draftTargetAppName && safeUrl
        ? `Widget opening ${draftTargetAppName} to ${safeUrl}`
        : draftTargetAppName
          ? `Quick launch widget for ${draftTargetAppName}`
          : safeUrl
            ? `Styled link widget for ${safeUrl}`
            : 'Clean Material 3 Bento widget.');
    const effectiveVisualHint =
      draftFinishHint === 'auto' ? 'auto' : visualStyleForFinish(draftFinishHint);
    setGenerating(true);
    try {
      const resp = await fetch('/api/generate-widget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: effectivePrompt,
          url: safeUrl,
          layoutHint: draftLayoutHint,
          finishHint: draftFinishHint,
          visualStyle: effectiveVisualHint,
          openMode: draftOpenMode,
          targetPackage: draftTargetPackage,
          targetAppName: draftTargetAppName,
          targetActivity: draftTargetActivity,
          targetShortcutLabel: draftTargetShortcutLabel,
          sizePreset: draftSizePreset,
          colorMode: draftColorMode,
          darkTheme: scheme.dark,
          seedColor: scheme.primary,
          model: selectedModel,
          effort: selectedEffort,
          pageMetadata: draftImageUrl ? { imageUrl: draftImageUrl } : undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.design) {
        showPhoneToast(data.error || 'Generation failed.');
        return;
      }
      const generatedDesign = data.design as WidgetDesign;
      const resolvedFinish =
        draftFinishHint !== 'auto'
          ? draftFinishHint
          : generatedDesign.surfaceFinish || 'layered-bento';
      const resolvedLayout =
        draftLayoutHint !== 'auto'
          ? draftLayoutHint
          : generatedDesign.layoutMode || 'bento-mosaic';
      const created: WidgetDesign = {
        ...generatedDesign,
        url: safeUrl || generatedDesign.url || '',
        openMode: draftOpenMode !== 'auto' ? draftOpenMode : generatedDesign.openMode || 'auto',
        targetPackage: draftTargetPackage || generatedDesign.targetPackage || '',
        targetAppName: draftTargetAppName || generatedDesign.targetAppName || '',
        targetActivity: draftTargetActivity || generatedDesign.targetActivity || '',
        targetShortcutLabel:
          draftTargetShortcutLabel || generatedDesign.targetShortcutLabel || '',
        createdByAi: true,
        sizePreset: draftSizePreset,
        layoutMode: resolvedLayout,
        surfaceFinish: resolvedFinish,
        visualStyle: visualStyleForFinish(resolvedFinish),
        imageUrl: generatedDesign.imageUrl || draftImageUrl || '',
      };
      onGenerated(created);
      setPromptInput('');
      setPromptGoal(null);
      setDraftImageUrl('');
      switchApkTab('library');
      showPhoneToast(`Created ${created.title} — tap Edit to customize`);
      onNotify(`Generated "${created.title}"`);
    } catch {
      showPhoneToast('Could not reach generator endpoint.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSimulateUpdate = () => {
    if (updateTimerRef.current !== null) {
      window.clearInterval(updateTimerRef.current);
    }
    const targetName = latestBuild?.latestName || '0.5';
    const totalMb = 12.4;
    const steps = [
      { percent: 14, status: `Downloading v${targetName}…` },
      { percent: 36, status: `Downloading v${targetName}…` },
      { percent: 58, status: `Downloading v${targetName}…` },
      { percent: 81, status: `Downloading v${targetName}…` },
      { percent: 100, status: 'Verifying checksum…' },
      { percent: 100, status: 'Opening Android installer…' },
    ];
    let idx = 0;
    setSimulatingUpdate(true);
    setUpdateStatusNote(null);
    setUpdateProgress({ percent: 0, downloadedMb: 0, totalMb, status: 'Starting download…' });

    updateTimerRef.current = window.setInterval(() => {
      const step = steps[idx];
      if (!step) {
        if (updateTimerRef.current !== null) {
          window.clearInterval(updateTimerRef.current);
          updateTimerRef.current = null;
        }
        setSimulatingUpdate(false);
        setUpdateProgress(null);
        setUpdateStatusNote('SHA-256 verified · Android installer prompt opened.');
        showPhoneToast(`Installer prompt ready (v${targetName})`);
        return;
      }
      setUpdateProgress({
        percent: step.percent,
        downloadedMb: Number(((totalMb * step.percent) / 100).toFixed(1)),
        totalMb,
        status: step.status,
      });
      idx += 1;
    }, 360);
  };

  const handleCheckLatestBuild = async () => {
    setCheckingLatest(true);
    try {
      const resp = await fetch('https://api.github.com/repos/liveshine/Widget/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!resp.ok) {
        setLatestBuild({
          latestName: null,
          latestCode: null,
          publishedDate: null,
          error: `Could not check latest release (HTTP ${resp.status}).`,
        });
        showPhoneToast(`Release check failed (HTTP ${resp.status}).`);
        return;
      }
      const release = await resp.json();
      const body = String(release.body ?? '');
      const codeMatch = body.match(/^VERSION_CODE=(\d+)\s*$/m);
      const nameMatch = body.match(/^VERSION_NAME=([^\r\n]+)/m);
      const code = codeMatch ? Number(codeMatch[1]) : null;
      const name = nameMatch
        ? nameMatch[1].trim()
        : String(release.tag_name || release.name || 'Latest');
      const cleanName = normalizeVersionName(name) || name;
      const publishedDate = release.published_at ? String(release.published_at).slice(0, 10) : null;
      const cmp = compareVersionNames(cleanName, INSTALLED_BUILD_NAME);
      const isSame =
        cmp === 0 ||
        cleanName.toLowerCase() === normalizeVersionName(INSTALLED_BUILD_NAME).toLowerCase();
      const hasNewer =
        !isSame && (cmp !== null ? cmp > 0 : code !== null && code > INSTALLED_BUILD_CODE);
      setLatestBuild({ latestName: cleanName, latestCode: code, publishedDate, error: null });
      setShowUpdateCard(hasNewer);
      showPhoneToast(
        hasNewer
          ? `Newer release available: v${cleanName}`
          : isSame
            ? 'Same build name installed — up to date.'
            : cmp !== null && cmp < 0
              ? `Installed v${INSTALLED_BUILD_NAME} is newer than v${cleanName}.`
              : `Latest release: v${cleanName}${code ? ` (Build ${code})` : ''}`
      );
    } catch {
      setLatestBuild({
        latestName: null,
        latestCode: null,
        publishedDate: null,
        error: 'Network error while checking releases.',
      });
      showPhoneToast('Could not reach GitHub Releases.');
    } finally {
      setCheckingLatest(false);
    }
  };

  const applyCreativeSpark = (spark: CreativeSpark) => {
    setPromptGoal(spark.id);
    setPromptInput(spark.prompt);
    setDraftLayoutHint(spark.layoutHint ?? 'auto');
    setDraftFinishHint(spark.finishHint ?? 'auto');
    setUrlInput(spark.url ?? '');
    setDraftOpenMode(spark.openMode ?? 'auto');
    setDraftTargetPackage(spark.targetPackage ?? '');
    setDraftTargetAppName(spark.targetAppName ?? '');
    setDraftTargetActivity(spark.targetActivity ?? '');
    setDraftTargetShortcutLabel(spark.targetShortcutLabel ?? '');
  };

  const handleSurpriseSpark = () => {
    const pool = CREATIVE_SPARKS.filter((s) => s.id !== promptGoal);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? CREATIVE_SPARKS[0];
    applyCreativeSpark(pick);
    showPhoneToast(`Loaded idea: ${pick.label}`);
  };

  const handleOpenEditor = (item: WidgetDesign) => {
    setShowLibraryAppearance(false);
    setEditingDraft({
      ...item,
      items: [...item.items],
      checkedItems: [...(item.checkedItems ?? [])],
      sparkline: [...(item.sparkline ?? [])],
      actions: (item.actions ?? []).map((a) => ({ ...a })),
      blocks: (item.blocks ?? []).map((b) => ({
        ...b,
        days: b.days?.map((d) => ({ ...d })),
        items: b.items?.map((r) => ({ ...r })),
        points: b.points ? [...b.points] : undefined,
        entries: b.entries ? [...b.entries] : undefined,
        tiles: b.tiles?.map((t) => ({ ...t })),
      })),
      customProps: item.customProps
        ? item.customProps.map((p) => ({ ...p, options: p.options ? [...p.options] : undefined }))
        : undefined,
    });
  };

  const handleSaveEditor = () => {
    if (!editingDraft) return;
    const syncedChecked = editingDraft.items.map((_, idx) =>
      Boolean(editingDraft.checkedItems?.[idx])
    );
    const normalizedDest = normalizeTargetUri(editingDraft.url);
    const patch: Partial<WidgetDesign> = {
      url: isSafeTargetUri(normalizedDest) ? normalizedDest : '',
      openMode: editingDraft.openMode || 'auto',
      targetPackage: editingDraft.targetPackage || '',
      targetAppName: editingDraft.targetAppName || '',
      targetActivity: editingDraft.targetActivity || '',
      targetShortcutLabel: editingDraft.targetShortcutLabel || '',
      eyebrow: editingDraft.eyebrow,
      buttonLabel: editingDraft.buttonLabel,
      title: editingDraft.title,
      subtitle: editingDraft.subtitle,
      sizePreset: editingDraft.sizePreset,
      progressPercent: editingDraft.progressPercent,
      currentValue: editingDraft.currentValue,
      targetValue: editingDraft.targetValue,
      stepSize: editingDraft.stepSize,
      metricValue: editingDraft.metricValue,
      metricLabel: editingDraft.metricLabel,
      items: editingDraft.items,
      checkedItems: syncedChecked,
      sparkline: editingDraft.sparkline,
      actions: editingDraft.actions,
      blocks: editingDraft.blocks,
      layoutMode: editingDraft.layoutMode,
      surfaceFinish: editingDraft.surfaceFinish,
      visualStyle: editingDraft.visualStyle,
      liveSource: editingDraft.liveSource,
      liveCity: editingDraft.liveCity,
      cornerStyle: editingDraft.cornerStyle,
      colorMode: editingDraft.colorMode,
      backgroundColor: editingDraft.backgroundColor,
      textColor: editingDraft.textColor,
      accentColor: editingDraft.accentColor,
      imageUrl: editingDraft.imageUrl,
      customProps: editingDraft.customProps,
      createdByAi: editingDraft.createdByAi,
    };
    onUpdateWidgetById(editingDraft.id, patch);
    setEditingDraft(null);
    showPhoneToast(`Saved ${editingDraft.title}`);
  };

  const applySelectedApp = (
    pkg: string,
    appName: string,
    options?: { activityName?: string; shortcutLabel?: string; shortcutUri?: string }
  ) => {
    const activity = options?.activityName || '';
    const shortcutLabel = options?.shortcutLabel || '';
    const exampleUri = options?.shortcutUri;
    if (appPickerTarget === 'create') {
      setDraftTargetPackage(pkg);
      setDraftTargetAppName(appName);
      setDraftTargetActivity(activity);
      setDraftTargetShortcutLabel(shortcutLabel);
      if (exampleUri && (!urlInput.trim() || exampleUri.startsWith('intent:'))) {
        setUrlInput(exampleUri);
      } else if (!pkg && !activity && urlInput.startsWith('intent:')) {
        setUrlInput('');
      }
      if ((pkg || activity) && draftOpenMode === 'auto') setDraftOpenMode('app');
      if (!pkg && !activity && draftOpenMode === 'app' && isSafeWebUrl(normalizeTargetUri(urlInput))) {
        setDraftOpenMode('auto');
      }
    } else if (appPickerTarget === 'editor' && editingDraft) {
      const nextUrl =
        exampleUri && (!editingDraft.url.trim() || exampleUri.startsWith('intent:'))
          ? exampleUri
          : !pkg && !activity && editingDraft.url.startsWith('intent:')
            ? ''
            : editingDraft.url;
      const nextMode: OpenMode =
        (pkg || activity) && (editingDraft.openMode || 'auto') === 'auto'
          ? 'app'
          : !pkg && !activity && editingDraft.openMode === 'app' && isSafeWebUrl(normalizeTargetUri(nextUrl))
            ? 'auto'
            : editingDraft.openMode || 'auto';
      setEditingDraft({
        ...editingDraft,
        targetPackage: pkg,
        targetAppName: appName,
        targetActivity: activity,
        targetShortcutLabel: shortcutLabel,
        url: nextUrl,
        openMode: nextMode,
      });
    } else if (appPickerTarget === 'inspector') {
      const nextUrl =
        exampleUri && (!design.url.trim() || exampleUri.startsWith('intent:'))
          ? exampleUri
          : !pkg && !activity && design.url.startsWith('intent:')
            ? ''
            : design.url;
      const nextMode: OpenMode =
        (pkg || activity) && (design.openMode || 'auto') === 'auto'
          ? 'app'
          : !pkg && !activity && design.openMode === 'app' && isSafeWebUrl(normalizeTargetUri(nextUrl))
            ? 'auto'
            : design.openMode || 'auto';
      onUpdateDesign({
        targetPackage: pkg,
        targetAppName: appName,
        targetActivity: activity,
        targetShortcutLabel: shortcutLabel,
        url: nextUrl,
        openMode: nextMode,
      });
    }
    setAppPickerTarget(null);
    setInspectingApp(null);
    setAppSearch('');
    setCustomPkgInput('');
  };

  const handleLaunchWidget = (
    target: WidgetDesign,
    overrideUrl?: string,
    overridePackage?: string,
    overrideActivity?: string
  ) => {
    const dest = normalizeTargetUri(overrideUrl ?? target.url);
    const pkg = (overridePackage || target.targetPackage || '').trim();
    const appLabel = (overridePackage ? overridePackage : target.targetAppName || pkg).trim();
    const act = (overrideActivity || target.targetActivity || '').trim();
    const screenLabel = (
      (!overrideActivity ? target.targetShortcutLabel : '') ||
      (act ? act.split('.').pop()?.split('$').pop() || '' : '')
    ).trim();
    if (!dest && !appLabel && !act) {
      showPhoneToast('Add a link, installed app, or in-app shortcut in Edit to enable tap launch.');
      return;
    }
    let modeLabel = 'Android Intent';
    if (target.openMode === 'browser' && isSafeWebUrl(dest)) {
      modeLabel = 'Default browser (bypasses app hijack)';
    } else if (act && (!dest || target.openMode === 'app')) {
      modeLabel = `Opening screen inside ${appLabel || 'app'}${screenLabel ? `: ${screenLabel}` : ''}`;
    } else if (appLabel) {
      modeLabel = screenLabel
        ? `In-app shortcut: ${appLabel} · ${screenLabel}`
        : dest
          ? `Opening ${appLabel} (${pkg})`
          : `Launching ${appLabel}`;
    } else if (dest) {
      modeLabel = isSafeWebUrl(dest) ? 'Opening link (Auto)' : 'Opening deep link';
    }
    const destination =
      act && (!dest || target.openMode === 'app')
        ? `${pkg ? `${pkg} / ` : ''}${act.split('.').pop()}`
        : dest || appLabel;
    setHomeLaunchToast({ mode: modeLabel, destination });
    showPhoneToast(`${modeLabel} · ${destination}`);
    window.setTimeout(() => {
      setHomeLaunchToast((cur) => (cur?.destination === destination ? null : cur));
    }, 3400);
  };

  const QUICK_PROP_COLORS = ['#A5D0BC', '#A9BAFA', '#E8AE96', '#EBC475', '#3B6352', '#F28B82'];

  const resolvePropStep = (
    target: WidgetDesign,
    propKey: string,
    delta: number
  ): string => {
    const curProp = effectiveCustomProps(target).find((p) => p.key === propKey);
    const curNum = Number.isFinite(Number(curProp?.value))
      ? Math.round(Number(curProp?.value))
      : 0;
    if (curProp?.propKey === 'offsetMinutes') {
      return String(Math.max(-720, Math.min(840, curNum + delta * 30)));
    }
    const minVal = curProp?.propKey === 'target' || curProp?.propKey === 'step' ? 1 : 0;
    return String(Math.max(minVal, curNum + delta));
  };

  const renderCustomPropsEditor = (
    target: WidgetDesign,
    onSetProp: (propKey: string, nextValue: string) => void,
    variant: 'phone' | 'inspector'
  ) => {
    const propsList: CustomProperty[] = effectiveCustomProps(target);
    if (propsList.length === 0) return null;
    const isPhone = variant === 'phone';
    return (
      <div
        data-testid={isPhone ? 'apk-custom-props-section' : 'inspector-custom-props-section'}
        className={
          isPhone
            ? 'flex flex-col gap-2.5 rounded-2xl p-3'
            : 'flex flex-col gap-3 rounded-2xl border border-m3-outline-variant/60 bg-m3-surface p-3.5 sm:col-span-2'
        }
        style={isPhone ? { backgroundColor: `${scheme.surfaceHigh}A6` } : undefined}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={isPhone ? 'text-[11px] font-semibold' : 'text-xs font-semibold text-m3-primary'}
            style={isPhone ? { color: scheme.primary } : undefined}
          >
            Widget entries
          </span>
          <span
            className={isPhone ? 'text-[9px]' : 'text-[10px] text-m3-on-surface-variant'}
            style={isPhone ? { color: scheme.onSurfaceVariant } : undefined}
          >
            Unique to this widget
          </span>
        </div>
        <div className="flex flex-col gap-2.5">
          {propsList.map((prop) => {
            if (prop.type === 'toggle') {
              const checked =
                prop.value.toLowerCase() === 'true' ||
                prop.value === '1' ||
                prop.value.toLowerCase() === 'yes';
              return (
                <div key={prop.key} className="flex items-center justify-between gap-3">
                  <span
                    className={isPhone ? 'text-[11px] font-medium' : 'text-xs font-medium text-m3-on-surface'}
                    style={isPhone ? { color: scheme.onSurface } : undefined}
                  >
                    {prop.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}`}
                    onClick={() => onSetProp(prop.key, checked ? 'false' : 'true')}
                    className="relative h-6 w-10 shrink-0 rounded-full transition-colors"
                    style={{
                      backgroundColor: checked ? scheme.primary : scheme.surfaceHigh,
                      border: `1px solid ${checked ? scheme.primary : `${scheme.outlineVariant}88`}`,
                    }}
                  >
                    <span
                      className="absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all"
                      style={{
                        left: checked ? '18px' : '2px',
                        backgroundColor: checked ? scheme.onPrimary : scheme.onSurfaceVariant,
                      }}
                    />
                  </button>
                </div>
              );
            }
            if (prop.type === 'choice') {
              const choices = prop.options && prop.options.length > 0 ? prop.options : ['cozy', 'compact'];
              return (
                <div key={prop.key} className="flex flex-col gap-1">
                  <span
                    className={isPhone ? 'text-[10px] font-medium' : 'text-[11px] font-medium text-m3-on-surface-variant'}
                    style={isPhone ? { color: scheme.onSurfaceVariant } : undefined}
                  >
                    {prop.label}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {choices.map((choice) => {
                      const active = prop.value.toLowerCase() === choice.toLowerCase();
                      return (
                        <button
                          key={choice}
                          type="button"
                          data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}-${choice.toLowerCase().replace(/\s+/g, '-')}`}
                          onClick={() => onSetProp(prop.key, choice)}
                          className="rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize transition-colors"
                          style={{
                            backgroundColor: active ? scheme.primary : scheme.surfaceHigh,
                            color: active ? scheme.onPrimary : scheme.onSurfaceVariant,
                          }}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }
            if (prop.type === 'color') {
              const validHex = /^#[0-9A-Fa-f]{6}$/.test(prop.value) ? prop.value : target.accentColor;
              return (
                <div key={prop.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={isPhone ? 'text-[10px] font-medium' : 'text-[11px] font-medium text-m3-on-surface-variant'}
                      style={isPhone ? { color: scheme.onSurfaceVariant } : undefined}
                    >
                      {prop.label}
                    </span>
                    <span
                      className="font-mono text-[10px] tabular-nums"
                      style={{ color: scheme.onSurfaceVariant }}
                    >
                      {validHex.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="color"
                      aria-label={prop.label}
                      data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}`}
                      value={validHex}
                      onChange={(e) => onSetProp(prop.key, e.target.value)}
                      className="h-6 w-6 cursor-pointer appearance-none overflow-hidden rounded-full border border-m3-outline-variant bg-transparent p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-none"
                    />
                    {QUICK_PROP_COLORS.map((hex) => {
                      const active = validHex.toLowerCase() === hex.toLowerCase();
                      return (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`${prop.label} ${hex}`}
                          onClick={() => onSetProp(prop.key, hex)}
                          className="h-5 w-5 rounded-full transition-transform"
                          style={{
                            backgroundColor: hex,
                            boxShadow: active ? `0 0 0 2px ${scheme.onSurface}` : 'none',
                            transform: active ? 'scale(1.1)' : 'scale(1)',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            }
            if (prop.type === 'number') {
              return (
                <div key={prop.key} className="flex items-center justify-between gap-2">
                  <span
                    className={isPhone ? 'text-[11px] font-medium' : 'text-xs font-medium text-m3-on-surface'}
                    style={isPhone ? { color: scheme.onSurface } : undefined}
                  >
                    {prop.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Decrease ${prop.label}`}
                      onClick={() => onSetProp(prop.key, '__DEC__')}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                      style={{ backgroundColor: scheme.surfaceHigh, color: scheme.onSurface }}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}`}
                      value={prop.value}
                      onChange={(e) => onSetProp(prop.key, e.target.value)}
                      className="h-6 w-14 rounded-lg px-1.5 text-center text-[11px] font-semibold tabular-nums outline-none"
                      style={{ backgroundColor: scheme.surfaceHigh, color: scheme.onSurface }}
                    />
                    <button
                      type="button"
                      aria-label={`Increase ${prop.label}`}
                      onClick={() => onSetProp(prop.key, '__INC__')}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                      style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            }
            if (prop.type === 'date') {
              return (
                <label key={prop.key} className="flex flex-col gap-1">
                  <span
                    className={isPhone ? 'text-[10px] font-medium' : 'text-[11px] font-medium text-m3-on-surface-variant'}
                    style={isPhone ? { color: scheme.onSurfaceVariant } : undefined}
                  >
                    {prop.label}
                  </span>
                  <input
                    type="date"
                    data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}`}
                    value={/^\d{4}-\d{2}-\d{2}$/.test(prop.value) ? prop.value : ''}
                    onChange={(e) => onSetProp(prop.key, e.target.value)}
                    className={
                      isPhone
                        ? 'h-8 rounded-xl px-2.5 text-[11px] outline-none'
                        : 'h-9 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary'
                    }
                    style={isPhone ? { backgroundColor: scheme.surfaceHigh, color: scheme.onSurface } : undefined}
                  />
                </label>
              );
            }
            if (prop.type === 'multiline') {
              return (
                <label key={prop.key} className="flex flex-col gap-1">
                  <span
                    className={isPhone ? 'text-[10px] font-medium' : 'text-[11px] font-medium text-m3-on-surface-variant'}
                    style={isPhone ? { color: scheme.onSurfaceVariant } : undefined}
                  >
                    {prop.label}
                  </span>
                  <textarea
                    rows={3}
                    data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}`}
                    value={prop.value}
                    onChange={(e) => onSetProp(prop.key, e.target.value.slice(0, 600))}
                    className={
                      isPhone
                        ? 'resize-y rounded-xl px-2.5 py-2 text-[11px] leading-snug outline-none'
                        : 'resize-y rounded-xl border border-m3-outline-variant bg-m3-surface px-3 py-2 text-xs leading-snug text-m3-on-surface outline-none focus:border-m3-primary'
                    }
                    style={isPhone ? { backgroundColor: scheme.surfaceHigh, color: scheme.onSurface } : undefined}
                  />
                </label>
              );
            }
            return (
              <label key={prop.key} className="flex flex-col gap-1">
                <span
                  className={isPhone ? 'text-[10px] font-medium' : 'text-[11px] font-medium text-m3-on-surface-variant'}
                  style={isPhone ? { color: scheme.onSurfaceVariant } : undefined}
                >
                  {prop.label}
                </span>
                <input
                  type="text"
                  data-testid={`${isPhone ? 'apk' : 'inspector'}-prop-${prop.key}`}
                  value={prop.value}
                  onChange={(e) => onSetProp(prop.key, e.target.value.slice(0, 120))}
                  className={
                    isPhone
                      ? 'h-8 rounded-xl px-2.5 text-[11px] outline-none'
                      : 'h-9 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary'
                  }
                  style={isPhone ? { backgroundColor: scheme.surfaceHigh, color: scheme.onSurface } : undefined}
                />
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  const handleQuickUpdate = (updated: WidgetDesign) => {
    if (editingDraft && editingDraft.id === updated.id) {
      setEditingDraft(updated);
      return;
    }
    onUpdateDesign({
      blocks: updated.blocks,
      currentValue: updated.currentValue,
      targetValue: updated.targetValue,
      stepSize: updated.stepSize,
      progressPercent: updated.progressPercent,
      metricValue: updated.metricValue,
      metricLabel: updated.metricLabel,
      items: updated.items,
      checkedItems: updated.checkedItems,
      ...(updated.replicaState ? { replicaState: updated.replicaState } : {}),
    });
  };

  const handleRefreshLive = async (target: WidgetDesign) => {
    if (!target.liveSource || target.liveSource === 'none') return;
    setRefreshingLive(true);
    try {
      const qs = new URLSearchParams({
        source: target.liveSource,
        city: target.liveCity || 'London',
      });
      const res = await fetch(`/api/live-feed?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data?.patch) {
        throw new Error(data?.error || 'Could not sync live feed.');
      }
      const p = data.patch as Partial<WidgetDesign>;
      const updatedBlocks = (target.blocks ?? []).map((blk) => {
        if (blk.type === 'hero_stat' && p.metricValue) {
          return {
            ...blk,
            label: target.liveSource === 'weather' && p.title ? p.title : blk.label,
            value: p.metricValue,
            caption: p.metricLabel || blk.caption,
          };
        }
        if (blk.type === 'sparkline' && Array.isArray(p.sparkline) && p.sparkline.length >= 2) {
          return { ...blk, points: p.sparkline };
        }
        if (blk.type === 'quote_note' && p.subtitle) {
          return {
            ...blk,
            text: p.subtitle.replace(/^"|"$/g, ''),
            author: p.title || blk.author,
          };
        }
        return blk;
      });
      const mergedPatch: Partial<WidgetDesign> = {
        ...p,
        ...(updatedBlocks.length > 0 ? { blocks: updatedBlocks } : {}),
      };
      if (editingDraft && editingDraft.id === target.id) {
        setEditingDraft({ ...editingDraft, ...mergedPatch });
      } else {
        onUpdateWidgetById(target.id, mergedPatch);
      }
      showPhoneToast(`Synced ${data.patch.title || target.title}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Live refresh failed.';
      showPhoneToast(msg);
    } finally {
      setRefreshingLive(false);
    }
  };

  const handleToggleDraftImage = () => {
    if (draftImageUrl) {
      setDraftImageUrl('');
      showPhoneToast('Removed attached image.');
    } else {
      setDraftImageUrl(SAMPLE_COVER);
      showPhoneToast('Attached cover artwork.');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-10">
        {/* LEFT COLUMN: Interactive Android 15 Phone running Widget Studio APK */}
        <div className="flex flex-col items-center gap-3.5">
          {/* App UI / Home Screen Switcher with spring sliding pill */}
          <div
            role="tablist"
            aria-label="Phone view mode"
            className="inline-flex w-full max-w-[366px] items-center rounded-full border border-m3-outline-variant/70 bg-m3-surface-low p-1"
          >
            {(
              [
                { id: 'app', label: 'App UI', Icon: Smartphone },
                { id: 'home', label: 'Home Screen', Icon: LayoutGrid },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = phoneMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPhoneMode(id)}
                  className={`relative inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-m3-on-primary'
                      : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="phone-mode-pill"
                      transition={PILL_SPRING}
                      className="absolute inset-0 rounded-full bg-m3-primary shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Android 15 Hardware Frame */}
          <div className="w-full max-w-[366px] rounded-[42px] border border-m3-outline-variant/80 bg-[#0d1010] p-2.5 shadow-2xl shadow-black/25">
            <div
              className="relative flex h-[672px] flex-col overflow-hidden rounded-[32px]"
              style={{
                backgroundColor: phoneMode === 'app' ? scheme.surface : '#0d1010',
                color: scheme.onSurface,
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
              {/* MODE A: Real MainActivity.kt Compose Material 3 Screens */}
              {phoneMode === 'app' && (
                <motion.div
                  key="phone-mode-app"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={STUDIO_SPRING}
                  className="flex h-full flex-col"
                >
                  {/* Status Bar */}
                  <div
                    className="flex shrink-0 items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold tabular-nums"
                    style={{ color: scheme.onSurface }}
                  >
                    <span>10:09</span>
                    <div
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full bg-black/80 ring-1 ring-white/10"
                    />
                    <div className="flex items-center gap-1.5">
                      <Signal className="h-3 w-3" aria-hidden="true" />
                      <Wifi className="h-3 w-3" aria-hidden="true" />
                      <BatteryMedium className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  </div>

                  {/* CenterAlignedTopAppBar matching MainActivity.kt */}
                  <div
                    className="flex h-13 shrink-0 items-center justify-center border-b px-4 py-2.5"
                    style={{
                      backgroundColor: scheme.surface,
                      borderColor: `${scheme.outlineVariant}59`,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-[10px]"
                        style={{
                          backgroundColor: scheme.primaryContainer,
                          color: scheme.onPrimaryContainer,
                        }}
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span
                        className="font-display text-[17px] font-semibold tracking-tight"
                        style={{ color: scheme.onSurface }}
                      >
                        Widget Studio
                      </span>
                    </div>
                  </div>

                  {/* Scrollable Screen Body with spring tab transitions */}
                  <div className="studio-scroll relative flex-1 overflow-x-hidden overflow-y-auto px-3.5 py-3.5">
                    <AnimatePresence mode="wait" initial={false}>
                    {/* TAB 1: CreateScreen */}
                    {apkTab === 'create' && (
                      <motion.div
                        key="tab-create"
                        initial={{ opacity: 0, x: tabDirection * 22, scale: 0.99 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -tabDirection * 18, scale: 0.99 }}
                        transition={STUDIO_SPRING}
                        className="flex flex-col gap-3 pb-4"
                      >
                        {/* Restored In-App GitHub Release Updater Card */}
                        {showUpdateCard && (
                          <div
                            data-testid="apk-update-card"
                            className="rounded-3xl p-4"
                            style={{
                              backgroundColor: scheme.surfaceLow,
                              border: `1px solid ${scheme.outlineVariant}6B`,
                            }}
                          >
                            <div
                              className="text-[10px] font-semibold"
                              style={{ color: scheme.primary }}
                            >
                              Latest release available
                            </div>
                            <div
                              className="mt-0.5 text-[15px] font-semibold"
                              style={{ color: scheme.onSurface }}
                            >
                              {latestBuild?.latestName
                                ? `v${latestBuild.latestName}${latestBuild.latestCode ? ` (Build ${latestBuild.latestCode})` : ''}`
                                : 'v0.5 (Build 18)'}
                            </div>
                            {updateProgress && (
                              <div
                                data-testid="apk-update-progress"
                                className="mt-2.5 flex flex-col gap-1.5"
                              >
                                <div className="flex items-center justify-between gap-2 text-[10px]">
                                  <span
                                    className="font-semibold"
                                    style={{ color: scheme.primary }}
                                  >
                                    {updateProgress.status}
                                  </span>
                                  <span
                                    className="tabular-nums"
                                    style={{ color: scheme.onSurfaceVariant }}
                                  >
                                    {updateProgress.percent}% · {updateProgress.downloadedMb.toFixed(1)} / {updateProgress.totalMb.toFixed(1)} MB
                                  </span>
                                </div>
                                <div
                                  className="h-1.5 w-full overflow-hidden rounded-full"
                                  style={{ backgroundColor: scheme.secondaryContainer }}
                                >
                                  <motion.div
                                    className="h-full rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${updateProgress.percent}%` }}
                                    transition={{ duration: 0.25, ease: 'easeOut' }}
                                    style={{ backgroundColor: scheme.primary }}
                                  />
                                </div>
                              </div>
                            )}
                            {updateStatusNote && (
                              <p
                                className="mt-1.5 text-[11px] leading-snug"
                                style={{ color: scheme.onSurfaceVariant }}
                              >
                                {updateStatusNote}
                              </p>
                            )}
                            <div className="mt-2.5 flex items-center gap-2">
                              <button
                                type="button"
                                data-testid="apk-update-now"
                                disabled={simulatingUpdate}
                                onClick={handleSimulateUpdate}
                                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-70"
                                style={{
                                  backgroundColor: scheme.primary,
                                  color: scheme.onPrimary,
                                }}
                              >
                                <Download className="h-3 w-3" aria-hidden="true" />
                                {simulatingUpdate
                                  ? `${updateProgress?.percent ?? 0}%`
                                  : 'Update now'}
                              </button>
                              <button
                                type="button"
                                disabled={simulatingUpdate}
                                onClick={() => {
                                  setShowUpdateCard(false);
                                  setUpdateStatusNote(null);
                                  setUpdateProgress(null);
                                }}
                                className="inline-flex h-8 items-center rounded-full px-3 text-[11px] font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
                                style={{ color: scheme.primary }}
                              >
                                Later
                              </button>
                            </div>
                            <p
                              className="mt-2 text-[10px] leading-snug"
                              style={{ color: scheme.onSurfaceVariant }}
                            >
                              If Android shows &ldquo;package conflicts&rdquo;, uninstall once and install the latest signed release APK.
                            </p>
                          </div>
                        )}

                        {/* Creative Sparks + Surprise Idea header */}
                        <div className="flex items-start justify-between gap-2 px-0.5 pt-1">
                          <div>
                            <h2
                              className="font-display text-[19px] font-semibold tracking-tight"
                              style={{ color: scheme.onSurface }}
                            >
                              New AI widget
                            </h2>
                            <p
                              className="mt-0.5 text-[11px] leading-snug"
                              style={{ color: scheme.onSurfaceVariant }}
                            >
                              Describe anything — countdowns, streaks, flashcards, clocks, or links.
                            </p>
                          </div>
                          <button
                            type="button"
                            data-testid="apk-surprise-idea-btn"
                            onClick={handleSurpriseSpark}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition-opacity hover:opacity-90"
                            style={{
                              backgroundColor: scheme.secondaryContainer,
                              color: scheme.onSecondaryContainer,
                            }}
                          >
                            <Shuffle className="h-3 w-3" aria-hidden="true" />
                            Surprise idea
                          </button>
                        </div>

                        {/* Creative sparks strip */}
                        <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                          {CREATIVE_SPARKS.map((spark) => {
                            const selected = promptGoal === spark.id;
                            return (
                              <button
                                key={spark.id}
                                type="button"
                                data-testid={`apk-spark-${spark.id}`}
                                onClick={() => applyCreativeSpark(spark)}
                                className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors"
                                style={{
                                  backgroundColor: selected
                                    ? scheme.primaryContainer
                                    : scheme.surfaceLow,
                                  color: selected
                                    ? scheme.onPrimaryContainer
                                    : scheme.onSurfaceVariant,
                                  border: `1px solid ${selected ? scheme.primary : `${scheme.outlineVariant}6B`}`,
                                }}
                              >
                                {spark.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Step 2: Prompt Card + Attached Image Thumbnail Chip */}
                        <div
                          className="flex flex-col gap-3 rounded-3xl p-3.5"
                          style={{
                            backgroundColor: scheme.surfaceLow,
                            border: `1px solid ${scheme.outlineVariant}6B`,
                          }}
                        >
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="apk-prompt"
                              className="text-[11px] font-semibold"
                              style={{ color: scheme.onSurface }}
                            >
                              What should this widget do?
                            </label>
                            <textarea
                              id="apk-prompt"
                              data-testid="apk-prompt-input"
                              rows={3}
                              value={promptInput}
                              onChange={(e) => setPromptInput(e.target.value)}
                              placeholder="Example: Glass YouTube playlist widget, Spotify liked songs, or 4 tasks…"
                              className="w-full resize-none rounded-2xl px-3 py-2.5 text-xs leading-snug outline-none placeholder:opacity-65"
                              style={{
                                backgroundColor: scheme.surfaceHigh,
                                color: scheme.onSurface,
                              }}
                            />
                          </div>

                          {/* Link / installed app destination + open-mode selector */}
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-1.5">
                              <div
                                className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-2xl px-2.5"
                                style={{ backgroundColor: scheme.surfaceHigh }}
                              >
                                <Link2
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: scheme.onSurfaceVariant }}
                                  aria-hidden="true"
                                />
                                <input
                                  id="apk-url"
                                  data-testid="apk-url-input"
                                  type="text"
                                  value={urlInput}
                                  onChange={(e) => setUrlInput(e.target.value)}
                                  placeholder="Link (https://…) or app deep link"
                                  className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:opacity-65"
                                  style={{ color: scheme.onSurface }}
                                />
                              </div>
                              <button
                                type="button"
                                data-testid="apk-pick-app-btn"
                                onClick={() => setAppPickerTarget('create')}
                                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-2xl px-2.5 text-[11px] font-semibold transition-opacity hover:opacity-85"
                                style={{
                                  backgroundColor: draftTargetPackage
                                    ? scheme.primaryContainer
                                    : scheme.surfaceHigh,
                                  color: draftTargetPackage
                                    ? scheme.onPrimaryContainer
                                    : scheme.onSurface,
                                }}
                              >
                                <AppWindow className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Apps</span>
                              </button>
                              {isSafeWebUrl(normalizeTargetUri(urlInput)) && (
                                <button
                                  type="button"
                                  onClick={handleFetchMeta}
                                  disabled={fetchingMeta}
                                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-2xl px-2.5 text-[11px] font-semibold transition-opacity hover:opacity-85 disabled:opacity-50"
                                  style={{
                                    backgroundColor: scheme.secondaryContainer,
                                    color: scheme.onSecondaryContainer,
                                  }}
                                >
                                  {fetchingMeta ? '…' : 'Fetch'}
                                </button>
                              )}
                            </div>

                            {(draftTargetPackage || draftTargetActivity || draftTargetShortcutLabel) && (
                              <div
                                data-testid="apk-target-app-chip"
                                className="flex items-center justify-between gap-2 rounded-2xl px-2.5 py-1.5"
                                style={{
                                  backgroundColor: scheme.primaryContainer,
                                  color: scheme.onPrimaryContainer,
                                }}
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  {draftTargetActivity || draftTargetShortcutLabel ? (
                                    <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  ) : (
                                    <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="truncate text-[11px] font-semibold">
                                      {draftTargetShortcutLabel || draftTargetActivity
                                        ? `${draftTargetAppName || draftTargetPackage} · ${
                                            draftTargetShortcutLabel ||
                                            draftTargetActivity.split('.').pop()?.split('$').pop()
                                          }`
                                        : `App: ${draftTargetAppName || draftTargetPackage}`}
                                    </div>
                                    <div className="truncate font-mono text-[9px] opacity-80">
                                      {draftTargetActivity || draftTargetPackage}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  aria-label="Clear target app"
                                  onClick={() => {
                                    setDraftTargetPackage('');
                                    setDraftTargetAppName('');
                                    setDraftTargetActivity('');
                                    setDraftTargetShortcutLabel('');
                                  }}
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}

                            {(urlInput.trim() || draftTargetPackage || draftTargetActivity) && (
                              <div className="flex flex-col gap-1">
                                <span
                                  className="text-[10px] font-semibold"
                                  style={{ color: scheme.onSurfaceVariant }}
                                >
                                  Open link in
                                </span>
                                <div
                                  className="grid grid-cols-3 gap-1 rounded-full p-1"
                                  style={{ backgroundColor: scheme.surfaceHigh }}
                                >
                                  {OPEN_MODES.map((m) => {
                                    const active = draftOpenMode === m.id;
                                    const compactLabel =
                                      m.id === 'browser' ? 'Browser' : m.id === 'app' ? 'This app' : 'Auto';
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        data-testid={`apk-open-mode-${m.id}`}
                                        aria-label={m.label}
                                        title={m.hint}
                                        onClick={() => setDraftOpenMode(m.id)}
                                        className="rounded-full px-1.5 py-1.5 text-[10px] font-semibold transition-colors"
                                        style={{
                                          backgroundColor: active
                                            ? scheme.primary
                                            : 'transparent',
                                          color: active
                                            ? scheme.onPrimary
                                            : scheme.onSurfaceVariant,
                                        }}
                                      >
                                        {compactLabel}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          {draftImageUrl && (
                            <div
                              data-testid="apk-draft-image-chip"
                              className="flex items-center gap-2.5 rounded-2xl p-2"
                              style={{ backgroundColor: scheme.surfaceHigh }}
                            >
                              <img
                                src={draftImageUrl}
                                alt="Selected widget cover"
                                className="h-9 w-9 shrink-0 rounded-xl object-cover"
                              />
                              <span
                                className="min-w-0 flex-1 truncate text-[11px] font-medium"
                                style={{ color: scheme.onSurface }}
                              >
                                Image attached
                              </span>
                              <button
                                type="button"
                                aria-label="Remove attached image"
                                onClick={() => setDraftImageUrl('')}
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                                style={{
                                  backgroundColor: scheme.surfaceLow,
                                  color: scheme.onSurfaceVariant,
                                }}
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            data-testid="apk-more-options-toggle"
                            aria-expanded={showMoreOptions}
                            onClick={() => setShowMoreOptions((prev) => !prev)}
                            className="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor: scheme.surfaceHigh,
                              color: scheme.onSurfaceVariant,
                            }}
                          >
                            <span className="truncate">
                              More options · {draftSizePreset} ·{' '}
                              {draftLayoutHint === 'auto'
                                ? 'Auto layout'
                                : LAYOUT_MODES.find((l) => l.id === draftLayoutHint)?.label ?? draftLayoutHint}{' '}
                              ·{' '}
                              {draftFinishHint === 'auto'
                                ? 'Auto finish'
                                : SURFACE_FINISHES.find((f) => f.id === draftFinishHint)?.label ?? draftFinishHint}
                            </span>
                            {showMoreOptions ? (
                              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                          </button>

                          <AnimatePresence initial={false}>
                            {showMoreOptions && (
                              <motion.div
                                key="create-more-options"
                                data-testid="apk-more-options-panel"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={STUDIO_SPRING}
                                className="overflow-hidden"
                              >
                                <div className="flex flex-col gap-3 pt-1">
                                  {/* Size */}
                                  <div>
                                    <div
                                      className="mb-1.5 text-[10px] font-semibold"
                                      style={{ color: scheme.onSurfaceVariant }}
                                    >
                                      Widget size
                                    </div>
                                    <div
                                      className="grid grid-cols-4 gap-1 rounded-full p-1"
                                      style={{ backgroundColor: scheme.surfaceHigh }}
                                    >
                                      {SIZES.map((s) => {
                                        const active = draftSizePreset === s;
                                        return (
                                          <button
                                            key={s}
                                            type="button"
                                            data-testid={`apk-create-size-${s}`}
                                            onClick={() => setDraftSizePreset(s)}
                                            className="rounded-full py-1.5 text-[11px] font-semibold tabular-nums transition-colors"
                                            style={{
                                              backgroundColor: active
                                                ? scheme.secondaryContainer
                                                : 'transparent',
                                              color: active
                                                ? scheme.onSecondaryContainer
                                                : scheme.onSurfaceVariant,
                                            }}
                                          >
                                            {s}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Layout architecture */}
                                  <div>
                                    <div
                                      className="mb-1.5 text-[10px] font-semibold"
                                      style={{ color: scheme.onSurfaceVariant }}
                                    >
                                      Layout
                                    </div>
                                    <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                                      {(
                                        [
                                          { id: 'auto' as const, label: 'Auto' },
                                          ...LAYOUT_MODES,
                                        ] as const
                                      ).map((lay) => {
                                        const selected = draftLayoutHint === lay.id;
                                        return (
                                          <button
                                            key={lay.id}
                                            type="button"
                                            data-testid={`apk-create-layout-${lay.id}`}
                                            onClick={() => setDraftLayoutHint(lay.id)}
                                            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1 text-[10px] font-semibold transition-colors"
                                            style={{
                                              backgroundColor: selected
                                                ? scheme.secondaryContainer
                                                : scheme.surfaceHigh,
                                              color: selected
                                                ? scheme.onSecondaryContainer
                                                : scheme.onSurfaceVariant,
                                            }}
                                          >
                                            {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                                            {lay.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Surface finish */}
                                  <div>
                                    <div
                                      className="mb-1.5 text-[10px] font-semibold"
                                      style={{ color: scheme.onSurfaceVariant }}
                                    >
                                      Surface finish
                                    </div>
                                    <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                                      {(
                                        [
                                          { id: 'auto' as const, label: 'Auto' },
                                          ...SURFACE_FINISHES,
                                        ] as const
                                      ).map((fin) => {
                                        const selected = draftFinishHint === fin.id;
                                        return (
                                          <button
                                            key={fin.id}
                                            type="button"
                                            data-testid={`apk-create-finish-${fin.id}`}
                                            onClick={() => setDraftFinishHint(fin.id)}
                                            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1 text-[10px] font-semibold transition-colors"
                                            style={{
                                              backgroundColor: selected
                                                ? scheme.secondaryContainer
                                                : scheme.surfaceHigh,
                                              color: selected
                                                ? scheme.onSecondaryContainer
                                                : scheme.onSurfaceVariant,
                                            }}
                                          >
                                            {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                                            {fin.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Color source */}
                                  <div>
                                    <div
                                      className="mb-1.5 text-[10px] font-semibold"
                                      style={{ color: scheme.onSurfaceVariant }}
                                    >
                                      Color source
                                    </div>
                                    <div
                                      className="grid grid-cols-2 gap-1 rounded-full p-1"
                                      style={{ backgroundColor: scheme.surfaceHigh }}
                                    >
                                      {(
                                        [
                                          ['dynamic', 'Dynamic', Palette],
                                          ['ai', 'AI palette', Sparkles],
                                        ] as const
                                      ).map(([mode, label, ModeIcon]) => {
                                        const active = draftColorMode === mode;
                                        return (
                                          <button
                                            key={mode}
                                            type="button"
                                            onClick={() => setDraftColorMode(mode)}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[11px] font-semibold transition-colors"
                                            style={{
                                              backgroundColor: active
                                                ? scheme.secondaryContainer
                                                : 'transparent',
                                              color: active
                                                ? scheme.onSecondaryContainer
                                                : scheme.onSurfaceVariant,
                                            }}
                                          >
                                            <ModeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>{label}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Attach image */}
                                  <button
                                    type="button"
                                    data-testid="apk-attach-image-btn"
                                    onClick={handleToggleDraftImage}
                                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[11px] font-semibold transition-opacity hover:opacity-85"
                                    style={{
                                      backgroundColor: scheme.surfaceHigh,
                                      color: scheme.onSurface,
                                    }}
                                  >
                                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                    {draftImageUrl ? 'Remove attached image' : 'Attach image from library'}
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Step 3: High-contrast Generate Button (spinner + text visible while generating) */}
                        <button
                          type="button"
                          data-testid="apk-generate-btn"
                          onClick={handleGenerate}
                          disabled={generating}
                          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold shadow-sm transition-opacity hover:opacity-95 disabled:cursor-wait disabled:opacity-90"
                          style={{
                            backgroundColor: scheme.primary,
                            color: scheme.onPrimary,
                          }}
                        >
                          {generating ? (
                            <>
                              <Loader2
                                className="h-4 w-4 animate-spin"
                                style={{ color: scheme.onPrimary }}
                                aria-hidden="true"
                              />
                              <span>Generating…</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4" aria-hidden="true" />
                              <span>Generate widget</span>
                            </>
                          )}
                        </button>
                      </motion.div>
                    )}

                    {/* TAB 2: LibraryScreen (Unlimited widgets + Edit every widget + AI customProps) */}
                    {apkTab === 'library' && (
                      <motion.div
                        key="tab-library"
                        initial={{ opacity: 0, x: tabDirection * 22, scale: 0.99 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -tabDirection * 18, scale: 0.99 }}
                        transition={STUDIO_SPRING}
                        className="flex flex-col gap-2.5 pb-4"
                      >
                        {editingDraft ? (
                          /* Focused per-widget Editor inside Library (Starter & AI) */
                          <motion.div
                            key={`edit-${editingDraft.id}`}
                            data-testid="apk-library-editor"
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={STUDIO_SPRING}
                            className="flex flex-col gap-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                  style={{
                                    backgroundColor: editingDraft.createdByAi
                                      ? scheme.primaryContainer
                                      : scheme.surfaceHigh,
                                    color: editingDraft.createdByAi
                                      ? scheme.onPrimaryContainer
                                      : scheme.onSurfaceVariant,
                                  }}
                                >
                                  {editingDraft.createdByAi ? 'AI widget' : 'Starter'}
                                </span>
                                <span
                                  className="truncate text-[11px] font-semibold tabular-nums"
                                  style={{ color: scheme.onSurfaceVariant }}
                                >
                                  {editingDraft.sizePreset} ·{' '}
                                  {SURFACE_FINISHES.find((f) => f.id === editingDraft.surfaceFinish)?.label ||
                                    editingDraft.visualStyle}{' '}
                                  · {effectiveBlocks(editingDraft).length} blocks
                                </span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectFromLibrary(editingDraft);
                                    setPhoneMode('home');
                                  }}
                                  className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
                                  style={{
                                    backgroundColor: scheme.secondaryContainer,
                                    color: scheme.onSecondaryContainer,
                                  }}
                                >
                                  Pin
                                </button>
                                <button
                                  type="button"
                                  aria-label="Close editor"
                                  onClick={() => setEditingDraft(null)}
                                  className="flex h-7 w-7 items-center justify-center rounded-full"
                                  style={{
                                    backgroundColor: scheme.surfaceHigh,
                                    color: scheme.onSurfaceVariant,
                                  }}
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            {/* Live size-responsive widget preview inside AI editor */}
                            <div
                              data-testid="apk-editor-preview-card"
                              className="flex flex-col items-center justify-center rounded-3xl p-3"
                              style={{
                                backgroundColor: scheme.surfaceLow,
                                border: `1px solid ${scheme.outlineVariant}6B`,
                              }}
                            >
                              <div
                                className={
                                  editingDraft.sizePreset === '2x2'
                                    ? 'flex w-full justify-center'
                                    : 'w-full'
                                }
                              >
                                <WidgetRenderer
                                  design={editingDraft}
                                  scheme={scheme}
                                  onUpdate={handleQuickUpdate}
                                  onRefreshLive={handleRefreshLive}
                                  refreshing={refreshingLive}
                                />
                              </div>
                            </div>

                            {/* Editor Form */}
                            <div
                              className="flex flex-col gap-2.5 rounded-3xl p-3.5"
                              style={{
                                backgroundColor: scheme.surfaceLow,
                                border: `1px solid ${scheme.outlineVariant}6B`,
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  <SlidersHorizontal
                                    className="h-3.5 w-3.5"
                                    style={{ color: scheme.primary }}
                                    aria-hidden="true"
                                  />
                                  <span
                                    className="text-[12px] font-semibold"
                                    style={{ color: scheme.onSurface }}
                                  >
                                    Customize widget
                                  </span>
                                </div>
                                <span
                                  className="text-[10px] font-semibold tabular-nums"
                                  style={{ color: scheme.primary }}
                                >
                                  {editingDraft.sizePreset}
                                </span>
                              </div>

                              {/* Widget-specific entries FIRST (tailored to this widget's blocks) */}
                              {renderCustomPropsEditor(
                                editingDraft,
                                (propKey, nextVal) =>
                                  setEditingDraft((prev) => {
                                    if (!prev) return prev;
                                    const resolved =
                                      nextVal === '__INC__'
                                        ? resolvePropStep(prev, propKey, 1)
                                        : nextVal === '__DEC__'
                                          ? resolvePropStep(prev, propKey, -1)
                                          : nextVal;
                                    return applyCustomProperty(prev, propKey, resolved);
                                  }),
                                'phone'
                              )}

                              {(editingDraft.url || editingDraft.targetPackage || editingDraft.targetActivity) && (
                                <div
                                  className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2"
                                  style={{ backgroundColor: scheme.surfaceHigh }}
                                >
                                  <span
                                    className="min-w-0 flex-1 truncate text-[10px] font-medium"
                                    style={{ color: scheme.onSurfaceVariant }}
                                  >
                                    Opens: {describeLinkTarget(editingDraft)}
                                  </span>
                                  <button
                                    type="button"
                                    data-testid="apk-editor-test-launch"
                                    onClick={() => handleLaunchWidget(editingDraft)}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                                    style={{
                                      backgroundColor: scheme.primaryContainer,
                                      color: scheme.onPrimaryContainer,
                                    }}
                                  >
                                    <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                    Test
                                  </button>
                                </div>
                              )}

                              {/* Collapsible Generic Appearance, Layout & Destination Drawer */}
                              <button
                                type="button"
                                data-testid="apk-editor-appearance-toggle"
                                aria-expanded={showLibraryAppearance}
                                onClick={() => setShowLibraryAppearance((prev) => !prev)}
                                className="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-[11px] font-semibold transition-colors"
                                style={{
                                  backgroundColor: scheme.surfaceHigh,
                                  color: scheme.onSurfaceVariant,
                                }}
                              >
                                <span className="truncate">
                                  Appearance, layout &amp; size · {editingDraft.sizePreset} ·{' '}
                                  {LAYOUT_MODES.find((l) => l.id === editingDraft.layoutMode)?.label ||
                                    editingDraft.layoutMode}
                                </span>
                                {showLibraryAppearance ? (
                                  <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                                )}
                              </button>

                              <AnimatePresence initial={false}>
                                {showLibraryAppearance && (
                                  <motion.div
                                    key="editor-appearance-drawer"
                                    data-testid="apk-editor-appearance-drawer"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={STUDIO_SPRING}
                                    className="overflow-hidden"
                                  >
                                    <div className="flex flex-col gap-2.5 pt-1">
                                      {/* Size */}
                                      <div className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Size
                                        </span>
                                        <div
                                          className="grid grid-cols-4 gap-1 rounded-full p-1"
                                          style={{ backgroundColor: scheme.surfaceHigh }}
                                        >
                                          {SIZES.map((s) => {
                                            const active = editingDraft.sizePreset === s;
                                            return (
                                              <button
                                                key={s}
                                                type="button"
                                                data-testid={`apk-editor-size-${s}`}
                                                onClick={() =>
                                                  setEditingDraft({ ...editingDraft, sizePreset: s })
                                                }
                                                className="rounded-full py-1.5 text-[10px] font-semibold tabular-nums transition-colors"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.primary
                                                    : 'transparent',
                                                  color: active
                                                    ? scheme.onPrimary
                                                    : scheme.onSurfaceVariant,
                                                }}
                                              >
                                                {s}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      {/* Layout mode */}
                                      <div className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Layout
                                        </span>
                                        <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                                          {LAYOUT_MODES.map((lay) => {
                                            const active = editingDraft.layoutMode === lay.id;
                                            return (
                                              <button
                                                key={lay.id}
                                                type="button"
                                                onClick={() =>
                                                  setEditingDraft({ ...editingDraft, layoutMode: lay.id })
                                                }
                                                className="shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1 text-[10px] font-semibold transition-colors"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.primaryContainer
                                                    : scheme.surfaceHigh,
                                                  color: active
                                                    ? scheme.onPrimaryContainer
                                                    : scheme.onSurfaceVariant,
                                                }}
                                              >
                                                {lay.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      {/* Surface finish */}
                                      <div className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Surface finish
                                        </span>
                                        <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                                          {SURFACE_FINISHES.map((fin) => {
                                            const active = editingDraft.surfaceFinish === fin.id;
                                            return (
                                              <button
                                                key={fin.id}
                                                type="button"
                                                onClick={() =>
                                                  setEditingDraft({
                                                    ...editingDraft,
                                                    surfaceFinish: fin.id,
                                                    visualStyle: fin.visualStyle,
                                                  })
                                                }
                                                className="shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1 text-[10px] font-semibold transition-colors"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.primaryContainer
                                                    : scheme.surfaceHigh,
                                                  color: active
                                                    ? scheme.onPrimaryContainer
                                                    : scheme.onSurfaceVariant,
                                                }}
                                              >
                                                {fin.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-2 gap-2">
                                        <label className="flex flex-col gap-1">
                                          <span
                                            className="text-[10px] font-medium"
                                            style={{ color: scheme.onSurfaceVariant }}
                                          >
                                            Eyebrow
                                          </span>
                                          <input
                                            type="text"
                                            value={editingDraft.eyebrow}
                                            onChange={(e) =>
                                              setEditingDraft({
                                                ...editingDraft,
                                                eyebrow: e.target.value.slice(0, 28),
                                              })
                                            }
                                            className="h-8 rounded-xl px-2.5 text-[11px] outline-none"
                                            style={{
                                              backgroundColor: scheme.surfaceHigh,
                                              color: scheme.onSurface,
                                            }}
                                          />
                                        </label>
                                        <label className="flex flex-col gap-1">
                                          <span
                                            className="text-[10px] font-medium"
                                            style={{ color: scheme.onSurfaceVariant }}
                                          >
                                            Button
                                          </span>
                                          <input
                                            type="text"
                                            value={editingDraft.buttonLabel}
                                            onChange={(e) =>
                                              setEditingDraft({
                                                ...editingDraft,
                                                buttonLabel: e.target.value.slice(0, 18),
                                              })
                                            }
                                            className="h-8 rounded-xl px-2.5 text-[11px] outline-none"
                                            style={{
                                              backgroundColor: scheme.surfaceHigh,
                                              color: scheme.onSurface,
                                            }}
                                          />
                                        </label>
                                      </div>

                                      <label className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Header title
                                        </span>
                                        <input
                                          type="text"
                                          data-testid="apk-editor-title"
                                          value={editingDraft.title}
                                          onChange={(e) =>
                                            setEditingDraft({
                                              ...editingDraft,
                                              title: e.target.value.slice(0, 46),
                                            })
                                          }
                                          className="h-8 rounded-xl px-2.5 text-[11px] outline-none"
                                          style={{
                                            backgroundColor: scheme.surfaceHigh,
                                            color: scheme.onSurface,
                                          }}
                                        />
                                      </label>

                                      <label className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Subtitle
                                        </span>
                                        <input
                                          type="text"
                                          value={editingDraft.subtitle}
                                          onChange={(e) =>
                                            setEditingDraft({
                                              ...editingDraft,
                                              subtitle: e.target.value.slice(0, 96),
                                            })
                                          }
                                          className="h-8 rounded-xl px-2.5 text-[11px] outline-none"
                                          style={{
                                            backgroundColor: scheme.surfaceHigh,
                                            color: scheme.onSurface,
                                          }}
                                        />
                                      </label>

                                      {/* Destination & Open Behavior inside Drawer */}
                                      <div
                                        className="flex flex-col gap-2 rounded-2xl p-2.5"
                                        style={{ backgroundColor: `${scheme.surfaceHigh}99` }}
                                      >
                                        <span
                                          className="text-[10px] font-semibold"
                                          style={{ color: scheme.primary }}
                                        >
                                          Destination &amp; open behavior
                                        </span>
                                        <input
                                          type="text"
                                          data-testid="apk-editor-url"
                                          value={editingDraft.url}
                                          onChange={(e) =>
                                            setEditingDraft({
                                              ...editingDraft,
                                              url: e.target.value.slice(0, 1024),
                                            })
                                          }
                                          placeholder="Optional — or pick an app / in-app shortcut below"
                                          className="h-8 rounded-xl px-2.5 text-[11px] outline-none"
                                          style={{
                                            backgroundColor: scheme.surfaceHigh,
                                            color: scheme.onSurface,
                                          }}
                                        />
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            data-testid="apk-editor-pick-app"
                                            onClick={() => setAppPickerTarget('editor')}
                                            className="inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11px] font-semibold"
                                            style={{
                                              backgroundColor:
                                                editingDraft.targetPackage || editingDraft.targetActivity
                                                  ? scheme.primaryContainer
                                                  : scheme.surfaceHigh,
                                              color:
                                                editingDraft.targetPackage || editingDraft.targetActivity
                                                  ? scheme.onPrimaryContainer
                                                  : scheme.onSurface,
                                            }}
                                          >
                                            {editingDraft.targetShortcutLabel || editingDraft.targetActivity ? (
                                              <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                            ) : (
                                              <AppWindow className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                            )}
                                            <span className="truncate">
                                              {editingDraft.targetPackage || editingDraft.targetActivity
                                                ? `${editingDraft.targetAppName || editingDraft.targetPackage}${
                                                    editingDraft.targetShortcutLabel || editingDraft.targetActivity
                                                      ? ` · ${
                                                          editingDraft.targetShortcutLabel ||
                                                          (editingDraft.targetActivity || '')
                                                            .split('.')
                                                            .pop()
                                                            ?.split('$')
                                                            .pop()
                                                        }`
                                                      : ''
                                                  }`
                                                : 'Pick app or in-app shortcut'}
                                            </span>
                                          </button>
                                          {(editingDraft.targetPackage || editingDraft.targetActivity || editingDraft.targetShortcutLabel) && (
                                            <button
                                              type="button"
                                              aria-label="Clear target app"
                                              onClick={() =>
                                                setEditingDraft({
                                                  ...editingDraft,
                                                  targetPackage: '',
                                                  targetAppName: '',
                                                  targetActivity: '',
                                                  targetShortcutLabel: '',
                                                })
                                              }
                                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                                              style={{
                                                backgroundColor: scheme.surfaceHigh,
                                                color: scheme.onSurfaceVariant,
                                              }}
                                            >
                                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                          )}
                                        </div>
                                        <div
                                          className="grid grid-cols-3 gap-1 rounded-full p-1"
                                          style={{ backgroundColor: scheme.surfaceHigh }}
                                        >
                                          {OPEN_MODES.map((m) => {
                                            const active = (editingDraft.openMode || 'auto') === m.id;
                                            const compactLabel =
                                              m.id === 'browser' ? 'Browser' : m.id === 'app' ? 'This app' : 'Auto';
                                            return (
                                              <button
                                                key={m.id}
                                                type="button"
                                                data-testid={`apk-editor-open-mode-${m.id}`}
                                                aria-label={m.label}
                                                title={m.hint}
                                                onClick={() =>
                                                  setEditingDraft({ ...editingDraft, openMode: m.id })
                                                }
                                                className="rounded-full px-1 py-1 text-[10px] font-semibold transition-colors"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.primary
                                                    : 'transparent',
                                                  color: active
                                                    ? scheme.onPrimary
                                                    : scheme.onSurfaceVariant,
                                                }}
                                              >
                                                {compactLabel}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      {/* Corners */}
                                      <div className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Corners
                                        </span>
                                        <div
                                          className="grid grid-cols-3 gap-1 rounded-full p-1"
                                          style={{ backgroundColor: scheme.surfaceHigh }}
                                        >
                                          {CORNER_STYLES.map((c) => {
                                            const active = editingDraft.cornerStyle === c.id;
                                            return (
                                              <button
                                                key={c.id}
                                                type="button"
                                                onClick={() =>
                                                  setEditingDraft({ ...editingDraft, cornerStyle: c.id })
                                                }
                                                className="rounded-full py-1 text-[10px] font-semibold transition-colors"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.secondaryContainer
                                                    : 'transparent',
                                                  color: active
                                                    ? scheme.onSecondaryContainer
                                                    : scheme.onSurfaceVariant,
                                                }}
                                              >
                                                {c.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      {/* Live feed */}
                                      <div className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Live data feed
                                        </span>
                                        <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                                          {LIVE_SOURCES.map((src) => {
                                            const active = (editingDraft.liveSource || 'none') === src.id;
                                            return (
                                              <button
                                                key={src.id}
                                                type="button"
                                                onClick={() =>
                                                  setEditingDraft({ ...editingDraft, liveSource: src.id })
                                                }
                                                className="shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[10px] font-semibold"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.secondaryContainer
                                                    : scheme.surfaceHigh,
                                                  color: active
                                                    ? scheme.onSecondaryContainer
                                                    : scheme.onSurfaceVariant,
                                                }}
                                              >
                                                {src.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                        {editingDraft.liveSource === 'weather' && (
                                          <input
                                            type="text"
                                            value={editingDraft.liveCity || ''}
                                            onChange={(e) =>
                                              setEditingDraft({ ...editingDraft, liveCity: e.target.value })
                                            }
                                            placeholder="City name (e.g. Tokyo)"
                                            className="mt-1 h-8 rounded-xl px-2.5 text-[11px] outline-none"
                                            style={{
                                              backgroundColor: scheme.surfaceHigh,
                                              color: scheme.onSurface,
                                            }}
                                          />
                                        )}
                                      </div>

                                      {/* Color presets */}
                                      <div className="flex flex-col gap-1">
                                        <span
                                          className="text-[10px] font-medium"
                                          style={{ color: scheme.onSurfaceVariant }}
                                        >
                                          Color presets
                                        </span>
                                        <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setEditingDraft({ ...editingDraft, colorMode: 'dynamic' })
                                            }
                                            className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold"
                                            style={{
                                              backgroundColor:
                                                editingDraft.colorMode === 'dynamic'
                                                  ? scheme.primaryContainer
                                                  : scheme.surfaceHigh,
                                              color:
                                                editingDraft.colorMode === 'dynamic'
                                                  ? scheme.onPrimaryContainer
                                                  : scheme.onSurfaceVariant,
                                            }}
                                          >
                                            Dynamic
                                          </button>
                                          {COLOR_PRESETS.map((preset) => {
                                            const active =
                                              editingDraft.colorMode === 'custom' &&
                                              editingDraft.backgroundColor.toLowerCase() ===
                                                preset.bg.toLowerCase();
                                            return (
                                              <button
                                                key={preset.name}
                                                type="button"
                                                onClick={() =>
                                                  setEditingDraft({
                                                    ...editingDraft,
                                                    colorMode: 'custom',
                                                    backgroundColor: preset.bg,
                                                    textColor: preset.fg,
                                                    accentColor: preset.accent,
                                                  })
                                                }
                                                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold"
                                                style={{
                                                  backgroundColor: active
                                                    ? scheme.secondaryContainer
                                                    : scheme.surfaceHigh,
                                                  color: scheme.onSurface,
                                                  border: active
                                                    ? `1px solid ${scheme.primary}`
                                                    : '1px solid transparent',
                                                }}
                                              >
                                                <span
                                                  className="h-2.5 w-2.5 rounded-full"
                                                  style={{ backgroundColor: preset.accent }}
                                                />
                                                {preset.name}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              <div className="flex items-center gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingDraft(null)}
                                  className="inline-flex h-9 flex-[0.85] items-center justify-center rounded-full text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: scheme.surfaceHigh,
                                    color: scheme.onSurface,
                                  }}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  data-testid="apk-editor-save"
                                  onClick={handleSaveEditor}
                                  className="inline-flex h-9 flex-[1.3] items-center justify-center rounded-full text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: scheme.primary,
                                    color: scheme.onPrimary,
                                  }}
                                >
                                  Save &amp; apply
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ) : library.length === 0 ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={STUDIO_SPRING}
                            className="mt-10 flex flex-col items-center rounded-3xl px-6 py-8 text-center"
                            style={{
                              backgroundColor: scheme.surfaceLow,
                              border: `1px solid ${scheme.outlineVariant}6B`,
                            }}
                          >
                            <span
                              className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
                              style={{
                                backgroundColor: scheme.primaryContainer,
                                color: scheme.onPrimaryContainer,
                              }}
                            >
                              <Layers className="h-6 w-6" aria-hidden="true" />
                            </span>
                            <div
                              className="text-sm font-semibold"
                              style={{ color: scheme.onSurface }}
                            >
                              No saved widgets yet
                            </div>
                            <p
                              className="mt-1 text-xs"
                              style={{ color: scheme.onSurfaceVariant }}
                            >
                              Create a new AI widget or restore all 96 library widgets.
                            </p>
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                transition={PILL_SPRING}
                                type="button"
                                onClick={() => switchApkTab('create')}
                                className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-[11px] font-semibold"
                                style={{
                                  backgroundColor: scheme.primary,
                                  color: scheme.onPrimary,
                                }}
                              >
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                Generate widget
                              </motion.button>
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                transition={PILL_SPRING}
                                type="button"
                                data-testid="apk-library-restore-btn"
                                onClick={onRestoreExamples}
                                className="inline-flex h-8 items-center rounded-full px-3.5 text-[11px] font-semibold"
                                style={{
                                  backgroundColor: scheme.secondaryContainer,
                                  color: scheme.onSecondaryContainer,
                                }}
                              >
                                Load all 96 widgets
                              </motion.button>
                            </div>
                          </motion.div>
                        ) : (
                          <>
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center justify-between px-1">
                                <span
                                  data-testid="apk-library-count"
                                  className="text-[11px] font-semibold tabular-nums"
                                  style={{ color: scheme.onSurfaceVariant }}
                                >
                                  {library.length} {library.length === 1 ? 'widget' : 'widgets'}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    data-testid="apk-library-clear-btn"
                                    onClick={onClearLibrary}
                                    className="inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[10px] font-semibold"
                                    style={{
                                      borderColor: `${scheme.outlineVariant}88`,
                                      color: scheme.onSurfaceVariant,
                                    }}
                                  >
                                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                                    Clear
                                  </button>
                                  <button
                                    type="button"
                                    data-testid="apk-library-new-btn"
                                    onClick={() => switchApkTab('create')}
                                    className="inline-flex h-7 items-center gap-1 rounded-full px-3 text-[10px] font-semibold"
                                    style={{
                                      backgroundColor: scheme.secondaryContainer,
                                      color: scheme.onSecondaryContainer,
                                    }}
                                  >
                                    <Plus className="h-3 w-3" aria-hidden="true" />
                                    New
                                  </button>
                                </div>
                              </div>

                              {/* Responsive / Square Tabs matching reference screenshots */}
                              <div
                                className="grid grid-cols-3 border-b"
                                style={{ borderColor: `${scheme.outlineVariant}66` }}
                              >
                                {(
                                  [
                                    { id: 'responsive', label: 'Responsive' },
                                    { id: 'square', label: 'Square' },
                                    { id: 'all', label: 'All' },
                                  ] as const
                                ).map((tab) => {
                                  const active = libraryShape === tab.id;
                                  return (
                                    <button
                                      key={tab.id}
                                      type="button"
                                      data-testid={`apk-library-shape-${tab.id}`}
                                      onClick={() => setLibraryShape(tab.id)}
                                      className="relative pb-2 pt-1 text-[11px] font-semibold transition-colors"
                                      style={{
                                        color: active ? scheme.onSurface : scheme.onSurfaceVariant,
                                      }}
                                    >
                                      {tab.label}
                                      {active && (
                                        <span
                                          className="absolute inset-x-4 bottom-0 h-[2px] rounded-full"
                                          style={{ backgroundColor: '#D71921' }}
                                        />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Compact category filter strip */}
                              <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                                {REPLICA_CATEGORIES.map((cat) => {
                                  const active = libraryCategory === cat.id;
                                  return (
                                    <button
                                      key={cat.id}
                                      type="button"
                                      onClick={() => setLibraryCategory(cat.id)}
                                      className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors"
                                      style={{
                                        backgroundColor: active ? '#D71921' : scheme.surfaceHigh,
                                        color: active ? '#FFFFFF' : scheme.onSurfaceVariant,
                                      }}
                                    >
                                      {cat.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {(() => {
                              const filtered = library.filter((item) => {
                                const shapeMatch =
                                  libraryShape === 'all' ||
                                  (item.replicaShape
                                    ? item.replicaShape === libraryShape
                                    : libraryShape === 'responsive'
                                      ? item.sizePreset !== '2x2' && item.sizePreset !== '1x1'
                                      : item.sizePreset === '2x2' || item.sizePreset === '1x1');
                                const catMatch =
                                  libraryCategory === 'all' ||
                                  item.replicaCategory === libraryCategory;
                                return shapeMatch && catMatch;
                              });

                              if (filtered.length === 0) {
                                return (
                                  <div
                                    className="rounded-2xl p-4 text-center text-[11px]"
                                    style={{ backgroundColor: scheme.surfaceLow, color: scheme.onSurfaceVariant }}
                                  >
                                    No widgets match this filter.
                                  </div>
                                );
                              }

                              return (
                                <div className="grid grid-cols-2 gap-2">
                                  {filtered.map((item) => {
                                    const isSelected = item.id === design.id;
                                    const isReplica = Boolean(item.replicaId);
                                    const isWide =
                                      item.sizePreset === '4x2' ||
                                      item.sizePreset === '4x3' ||
                                      item.sizePreset === '3x2';
                                    return (
                                      <div
                                        key={item.id}
                                        data-testid={`apk-library-item-${item.id}`}
                                        className={`group flex flex-col overflow-hidden rounded-[20px] transition-transform ${
                                          isWide ? 'col-span-2' : 'col-span-1'
                                        }`}
                                        style={{
                                          backgroundColor: '#242428',
                                          border: `1px solid ${isSelected ? '#D71921' : 'rgba(255,255,255,0.08)'}`,
                                        }}
                                      >
                                        <div
                                          className={`relative flex w-full items-center justify-center overflow-hidden ${
                                            isWide ? 'min-h-[112px] p-3' : 'min-h-[106px] p-2.5'
                                          }`}
                                          style={{ backgroundColor: '#3A3A40' }}
                                        >
                                          <button
                                            type="button"
                                            aria-label={`Pin ${item.title} to Home Screen`}
                                            onClick={() => {
                                              onSelectFromLibrary(item);
                                              setPhoneMode('home');
                                            }}
                                            className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D71921]"
                                          />
                                          <div
                                            aria-hidden="true"
                                            className="pointer-events-none flex w-full items-center justify-center"
                                          >
                                            {isReplica ? (
                                              <NothingWidgetReplica
                                                design={item}
                                                size={item.sizePreset}
                                                thumbnail
                                              />
                                            ) : (
                                              <span
                                                className="flex h-12 w-full max-w-[140px] flex-col items-center justify-center rounded-2xl px-2 text-center"
                                                style={{
                                                  backgroundColor:
                                                    item.colorMode === 'dynamic'
                                                      ? scheme.primaryContainer
                                                      : item.backgroundColor,
                                                  color:
                                                    item.colorMode === 'dynamic'
                                                      ? scheme.onPrimaryContainer
                                                      : item.textColor,
                                                }}
                                              >
                                                <span className="truncate text-[10px] font-bold">
                                                  {item.title}
                                                </span>
                                                <span className="text-[8px] opacity-75">
                                                  {item.sizePreset} · AI
                                                </span>
                                              </span>
                                            )}
                                          </div>
                                        </div>

                                        <div className="flex flex-col items-center gap-1.5 px-2 pb-2 pt-2 text-center">
                                          <div className="w-full min-w-0">
                                            <div className="truncate text-[11px] font-semibold leading-tight text-white">
                                              {item.title}
                                            </div>
                                            <div className="mt-0.5 text-[9.5px] leading-tight text-white/60">
                                              {item.sizePreset}
                                            </div>
                                          </div>
                                          <div className="flex items-center justify-center gap-1">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                onSelectFromLibrary(item);
                                                showPhoneToast(`Active: ${item.title}`);
                                              }}
                                              aria-label={`Use ${item.title}`}
                                              className="rounded-full px-2 py-0.5 text-[9px] font-semibold transition-colors"
                                              style={{
                                                backgroundColor: isSelected ? '#D71921' : 'rgba(255,255,255,0.12)',
                                                color: '#FFFFFF',
                                              }}
                                            >
                                              {isSelected ? 'On' : 'Use'}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                onSelectFromLibrary(item);
                                                setPhoneMode('home');
                                              }}
                                              aria-label={`Pin ${item.title}`}
                                              className="rounded-full px-2 py-0.5 text-[9px] font-semibold text-white/85 hover:bg-white/10"
                                            >
                                              Pin
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => onDeleteFromLibrary(item.id)}
                                              aria-label={`Delete ${item.title}`}
                                              className="rounded-full p-1 text-white/55 hover:text-white"
                                            >
                                              <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            })()}
                          </>
                        )}
                      </motion.div>
                    )}

                    {/* TAB 3: SettingsScreen */}
                    {apkTab === 'settings' && (
                      <motion.div
                        key="tab-settings"
                        initial={{ opacity: 0, x: tabDirection * 22, scale: 0.99 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -tabDirection * 18, scale: 0.99 }}
                        transition={STUDIO_SPRING}
                        className="flex flex-col gap-3 pb-4"
                      >
                        <div
                          className="flex items-center justify-between gap-3 rounded-3xl p-4"
                          style={{
                            backgroundColor: scheme.surfaceLow,
                            border: `1px solid ${scheme.outlineVariant}6B`,
                          }}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: scheme.primaryContainer,
                                color: scheme.onPrimaryContainer,
                              }}
                            >
                              <Palette className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div
                                className="text-[13px] font-semibold"
                                style={{ color: scheme.onSurface }}
                              >
                                Dynamic wallpaper colors
                              </div>
                              <p
                                className="mt-0.5 text-[11px] leading-snug"
                                style={{ color: scheme.onSurfaceVariant }}
                              >
                                Sync app and widgets with Android 12+ Material You.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={dynamicColor}
                            aria-label="Dynamic wallpaper colors"
                            onClick={() => onToggleDynamicColor(!dynamicColor)}
                            className="relative h-7 w-12 shrink-0 rounded-full transition-colors"
                            style={{
                              backgroundColor: dynamicColor
                                ? scheme.primary
                                : scheme.surfaceHigh,
                            }}
                          >
                            <span
                              className="absolute top-1 h-5 w-5 rounded-full transition-transform"
                              style={{
                                left: dynamicColor ? '24px' : '4px',
                                backgroundColor: dynamicColor
                                  ? scheme.onPrimary
                                  : scheme.onSurfaceVariant,
                              }}
                            />
                          </button>
                        </div>

                        <div
                          className="rounded-3xl p-4"
                          style={{
                            backgroundColor: scheme.surfaceLow,
                            border: `1px solid ${scheme.outlineVariant}6B`,
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: scheme.primaryContainer,
                                color: scheme.onPrimaryContainer,
                              }}
                            >
                              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div
                              className="text-[13px] font-semibold"
                              style={{ color: scheme.onSurface }}
                            >
                              Gemini API key (Android APK)
                            </div>
                          </div>
                          <p
                            className="mt-2 text-[11px] leading-relaxed"
                            style={{ color: scheme.onSurfaceVariant }}
                          >
                            On the installed APK, your key is encrypted locally in Android Keystore
                            (default <span className="font-mono">gemini-3.5-flash-lite</span> with
                            auto-fallback). This live preview calls the server route automatically.
                          </p>
                          {connStatus && (
                            <div
                              data-testid="apk-conn-status"
                              className="mt-2.5 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium"
                              style={{
                                backgroundColor: connStatus.ok
                                  ? scheme.primaryContainer
                                  : '#5C1E1E',
                                color: connStatus.ok
                                  ? scheme.onPrimaryContainer
                                  : '#FFDAD6',
                              }}
                            >
                              {connStatus.ok ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              )}
                              <span className="min-w-0 break-words">{connStatus.message}</span>
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={testingConn}
                            onClick={handleTestConnection}
                            className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-[11px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                            style={{
                              backgroundColor: scheme.secondaryContainer,
                              color: scheme.onSecondaryContainer,
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {testingConn ? 'Testing connection…' : 'Test API connection'}
                          </button>
                        </div>

                        <div
                          data-testid="apk-model-effort-card"
                          className="rounded-3xl p-4"
                          style={{
                            backgroundColor: scheme.surfaceLow,
                            border: `1px solid ${scheme.outlineVariant}6B`,
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: scheme.primaryContainer,
                                color: scheme.onPrimaryContainer,
                              }}
                            >
                              <Sparkles className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div
                                className="text-[13px] font-semibold"
                                style={{ color: scheme.onSurface }}
                              >
                                AI model &amp; effort
                              </div>
                              <div
                                className="truncate text-[11px]"
                                style={{ color: scheme.onSurfaceVariant }}
                              >
                                Active: {selectedModel} · {EFFORT_OPTIONS.find((e) => e.id === selectedEffort)?.label}
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-col gap-1.5">
                            <span
                              className="text-[10px] font-medium"
                              style={{ color: scheme.onSurfaceVariant }}
                            >
                              Model
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {AI_MODEL_OPTIONS.map((opt) => {
                                const active = selectedModel === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    data-testid={`apk-model-${opt.id}`}
                                    onClick={() => setSelectedModel(opt.id)}
                                    className="rounded-2xl px-2.5 py-2 text-left transition-colors"
                                    style={{
                                      backgroundColor: active
                                        ? scheme.primaryContainer
                                        : scheme.surfaceHigh,
                                      color: active
                                        ? scheme.onPrimaryContainer
                                        : scheme.onSurface,
                                    }}
                                  >
                                    <div className="truncate text-[11px] font-semibold">
                                      {opt.label}
                                    </div>
                                    <div
                                      className="truncate text-[9px]"
                                      style={{
                                        color: active
                                          ? scheme.onPrimaryContainer
                                          : scheme.onSurfaceVariant,
                                      }}
                                    >
                                      {opt.tier}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-col gap-1.5">
                            <span
                              className="text-[10px] font-medium"
                              style={{ color: scheme.onSurfaceVariant }}
                            >
                              Thinking effort
                            </span>
                            <div className="studio-scroll flex gap-1.5 overflow-x-auto pb-0.5">
                              {EFFORT_OPTIONS.map((eff) => {
                                const active = selectedEffort === eff.id;
                                return (
                                  <button
                                    key={eff.id}
                                    type="button"
                                    data-testid={`apk-effort-${eff.id}`}
                                    onClick={() => setSelectedEffort(eff.id)}
                                    className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors"
                                    style={{
                                      backgroundColor: active
                                        ? scheme.secondaryContainer
                                        : scheme.surfaceHigh,
                                      color: active
                                        ? scheme.onSecondaryContainer
                                        : scheme.onSurfaceVariant,
                                    }}
                                  >
                                    {eff.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {(() => {
                          const cmp = latestBuild?.latestName
                            ? compareVersionNames(latestBuild.latestName, INSTALLED_BUILD_NAME)
                            : null;
                          const sameName = Boolean(
                            latestBuild?.latestName &&
                              (cmp === 0 ||
                                normalizeVersionName(latestBuild.latestName).toLowerCase() ===
                                  normalizeVersionName(INSTALLED_BUILD_NAME).toLowerCase())
                          );
                          const installedNewer = Boolean(
                            latestBuild &&
                              !latestBuild.error &&
                              !sameName &&
                              (cmp !== null
                                ? cmp < 0
                                : latestBuild.latestCode !== null &&
                                  latestBuild.latestCode < INSTALLED_BUILD_CODE)
                          );
                          const updateAvailable = Boolean(
                            latestBuild &&
                              !latestBuild.error &&
                              !sameName &&
                              (cmp !== null
                                ? cmp > 0
                                : latestBuild.latestCode !== null &&
                                  latestBuild.latestCode > INSTALLED_BUILD_CODE)
                          );
                          return (
                            <div
                              data-testid="apk-latest-build-card"
                              className="rounded-3xl p-4"
                              style={{
                                backgroundColor: scheme.surfaceLow,
                                border: `1px solid ${scheme.outlineVariant}6B`,
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                                  style={{
                                    backgroundColor: scheme.primaryContainer,
                                    color: scheme.onPrimaryContainer,
                                  }}
                                >
                                  <Info className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <div
                                    className="text-[13px] font-semibold"
                                    style={{ color: scheme.onSurface }}
                                  >
                                    Latest build &amp; updates
                                  </div>
                                  <div
                                    className="truncate text-[11px]"
                                    style={{ color: scheme.onSurfaceVariant }}
                                  >
                                    Installed: {INSTALLED_BUILD_LABEL}
                                  </div>
                                </div>
                              </div>
                              <div
                                className="mt-2.5 rounded-2xl px-3 py-2.5"
                                style={{ backgroundColor: scheme.surfaceHigh }}
                              >
                                <div
                                  className="text-[11px] font-semibold"
                                  style={{ color: scheme.onSurface }}
                                >
                                  {!latestBuild
                                    ? 'Latest release: tap Check latest'
                                    : latestBuild.error
                                      ? 'Latest release: unavailable'
                                      : `Latest release: v${latestBuild.latestName}${latestBuild.latestCode ? ` (Build ${latestBuild.latestCode})` : ''}`}
                                </div>
                                <div
                                  className="mt-0.5 text-[10px]"
                                  style={{
                                    color: latestBuild?.error
                                      ? '#FFB4AB'
                                      : updateAvailable
                                        ? scheme.primary
                                        : scheme.onSurfaceVariant,
                                  }}
                                >
                                  {!latestBuild
                                    ? 'Compares semantic version before showing any update.'
                                    : latestBuild.error
                                      ? latestBuild.error
                                      : sameName
                                        ? 'Same build name installed — you are up to date.'
                                        : installedNewer
                                          ? `Installed v${INSTALLED_BUILD_NAME} is newer than latest release (v${latestBuild.latestName}).`
                                          : updateAvailable
                                            ? `Newer build available${latestBuild.publishedDate ? ` · ${latestBuild.publishedDate}` : ''}`
                                            : 'You already have the latest build.'}
                                </div>
                              </div>
                              <div className="mt-2.5 flex items-center gap-2">
                                <button
                                  type="button"
                                  data-testid="apk-check-latest"
                                  disabled={checkingLatest}
                                  onClick={handleCheckLatestBuild}
                                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[11px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                                  style={{
                                    backgroundColor: scheme.secondaryContainer,
                                    color: scheme.onSecondaryContainer,
                                  }}
                                >
                                  <RefreshCw
                                    className={`h-3.5 w-3.5 shrink-0 ${checkingLatest ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                  />
                                  {checkingLatest ? 'Checking…' : 'Check latest'}
                                </button>
                                {updateAvailable && (
                                  <button
                                    type="button"
                                    data-testid="apk-install-latest"
                                    onClick={() => {
                                      setShowUpdateCard(true);
                                      setUpdateStatusNote(null);
                                      switchApkTab('create');
                                    }}
                                    className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: scheme.primary,
                                      color: scheme.onPrimary,
                                    }}
                                  >
                                    Install latest
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </motion.div>
                    )}
                    </AnimatePresence>
                  </div>

                  {/* Phone-internal M3 Snackbar */}
                  <AnimatePresence>
                  {phoneSnackbar && (
                    <motion.div
                      key="phone-snackbar"
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.96 }}
                      transition={PILL_SPRING}
                      role="status"
                      className="mx-3 mb-2 rounded-xl px-3.5 py-2.5 text-[11px] font-medium shadow-lg"
                      style={{
                        backgroundColor: scheme.onSurface,
                        color: scheme.surface,
                      }}
                    >
                      {phoneSnackbar}
                    </motion.div>
                  )}
                  </AnimatePresence>

                  {/* Material 3 NavigationBar with spring indicator pill */}
                  <nav
                    aria-label="Android app navigation"
                    className="grid h-[68px] shrink-0 grid-cols-3 border-t px-2"
                    style={{
                      backgroundColor: scheme.surfaceLow,
                      borderColor: `${scheme.outlineVariant}55`,
                    }}
                  >
                    {(
                      [
                        { id: 'create', label: 'Create', Icon: Sparkles },
                        { id: 'library', label: 'Library', Icon: Layers },
                        { id: 'settings', label: 'Settings', Icon: Settings },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = apkTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => switchApkTab(id)}
                          aria-current={active ? 'page' : undefined}
                          className="flex flex-col items-center justify-center gap-1"
                        >
                          <span
                            className="relative flex h-7 w-14 items-center justify-center rounded-full transition-colors"
                            style={{
                              color: active
                                ? scheme.onSecondaryContainer
                                : scheme.onSurfaceVariant,
                            }}
                          >
                            {active && (
                              <motion.span
                                layoutId="apk-nav-pill"
                                transition={PILL_SPRING}
                                className="absolute inset-0 rounded-full"
                                style={{ backgroundColor: scheme.secondaryContainer }}
                              />
                            )}
                            <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                          </span>
                          <span
                            className="text-[10px] font-semibold"
                            style={{
                              color: active ? scheme.onSurface : scheme.onSurfaceVariant,
                            }}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                  <div
                    className="flex h-4 shrink-0 items-center justify-center"
                    style={{ backgroundColor: scheme.surfaceLow }}
                  >
                    <div
                      className="h-1 w-24 rounded-full opacity-45"
                      style={{ backgroundColor: scheme.onSurface }}
                    />
                  </div>
                </motion.div>
              )}

              {/* MODE B: Android 15 Home Screen showing live LinkGlanceWidget */}
              {phoneMode === 'home' && (
                <motion.div
                  key="phone-mode-home"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={STUDIO_SPRING}
                  className="relative flex h-full flex-col"
                >
                  <img
                    src={wallpaper.imageUrl}
                    alt={`${wallpaper.label} Android wallpaper`}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: scheme.dark
                        ? 'linear-gradient(180deg, rgba(10,12,12,0.5) 0%, rgba(10,12,12,0.22) 50%, rgba(10,12,12,0.66) 100%)'
                        : 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(15,18,16,0.06) 50%, rgba(15,18,16,0.42) 100%)',
                    }}
                  />

                  {/* Status Bar */}
                  <div
                    className={`relative flex items-center justify-between px-6 pt-3 text-[11px] font-semibold tabular-nums ${
                      scheme.dark ? 'text-white/95' : 'text-[#141715]'
                    }`}
                  >
                    <span>10:09</span>
                    <div className="flex items-center gap-1.5">
                      <Signal className="h-3 w-3" aria-hidden="true" />
                      <Wifi className="h-3 w-3" aria-hidden="true" />
                      <BatteryMedium className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Placed Glance Widget */}
                  <div className="relative flex flex-1 flex-col items-center justify-center px-4">
                    <motion.div
                      layout
                      transition={STUDIO_SPRING}
                      className={`flex w-full ${
                        design.sizePreset === '2x2' && !design.replicaId ? 'justify-start' : 'justify-center'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`${design.id}-${design.layoutMode}-${effectiveBlocks(design).length}`}
                          initial={{ opacity: 0, scale: 0.94, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -8 }}
                          transition={STUDIO_SPRING}
                          layout
                          className={
                            design.sizePreset === '1x1' ||
                            design.sizePreset === '2x2' ||
                            design.sizePreset === '3x2' ||
                            (design.replicaId && design.sizePreset === '2x1')
                              ? 'flex justify-center'
                              : 'w-full'
                          }
                        >
                          <WidgetRenderer
                            design={design}
                            scheme={scheme}
                            onUpdate={handleQuickUpdate}
                            onRefreshLive={handleRefreshLive}
                            onLaunchTarget={handleLaunchWidget}
                            refreshing={refreshingLive}
                          />
                        </motion.div>
                      </AnimatePresence>
                    </motion.div>

                    <AnimatePresence>
                      {homeLaunchToast && (
                        <motion.div
                          key="home-launch-toast"
                          data-testid="home-launch-toast"
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.96 }}
                          transition={PILL_SPRING}
                          className="mt-3 w-full rounded-2xl border border-white/15 bg-black/75 px-3.5 py-2 text-left text-white shadow-lg backdrop-blur-md"
                        >
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#A5D0BC]">
                            <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{homeLaunchToast.mode}</span>
                          </div>
                          <div className="mt-0.5 truncate font-mono text-[10px] text-white/80">
                            {homeLaunchToast.destination}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Quick resize row on home screen */}
                    <div className="mt-5 inline-flex items-center gap-1 rounded-full bg-black/35 p-1 backdrop-blur-md">
                      {SIZES.map((s) => {
                        const active = design.sizePreset === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => onUpdateDesign({ sizePreset: s })}
                            className={`relative rounded-full px-2.5 py-1 text-[10px] font-semibold tabular-nums transition-colors ${
                              active ? 'text-[#101412]' : 'text-white/85 hover:text-white'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="home-size-pill"
                                transition={PILL_SPRING}
                                className="absolute inset-0 rounded-full bg-white"
                              />
                            )}
                            <span className="relative z-10">{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Themed Material You Dock */}
                  <div className="relative flex flex-col gap-3 px-5 pb-4">
                    <div className="flex items-center justify-around">
                      {DOCK_ICONS.map(({ label, Icon }) => (
                        <div key={label} className="flex flex-col items-center gap-1">
                          <div
                            className="flex h-11 w-11 items-center justify-center rounded-full shadow-sm"
                            style={{
                              backgroundColor: scheme.primaryContainer,
                              color: scheme.onPrimaryContainer,
                            }}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mx-auto mt-1 h-1 w-24 rounded-full bg-white/75" />
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live APK Controls & Inspector */}
        <div className="flex flex-col gap-5">
          {/* Intro strip */}
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-m3-on-surface sm:text-[28px]">
              Interactive APK preview
            </h1>
            <p className="max-w-[62ch] text-sm leading-relaxed text-m3-on-surface-variant">
              Test every screen of <span className="font-medium text-m3-on-surface">Widget Studio</span> right here before pushing to{' '}
              <span className="font-mono text-xs text-m3-on-surface">liveshine/Widget</span>. Your existing GitHub Release updater and signing setup stay intact.
            </p>
          </div>

          {/* 1. Material You Environment & Updater Preview */}
          <div className="rounded-3xl border border-m3-outline-variant/65 bg-m3-surface-low p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-m3-on-surface">
                  Material You theme &amp; wallpaper
                </h2>
                <p className="text-xs text-m3-on-surface-variant">
                  {dynamicColor
                    ? `Dynamic colors extracted from ${wallpaper.label}`
                    : 'Using calm Sage fallback from Theme.kt'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleDynamicColor(!dynamicColor)}
                  className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors ${
                    dynamicColor
                      ? 'border-transparent bg-m3-primary-container text-m3-on-primary-container'
                      : 'border-m3-outline-variant text-m3-on-surface-variant hover:text-m3-on-surface'
                  }`}
                >
                  {dynamicColor && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  Dynamic Color
                </button>
                <button
                  type="button"
                  onClick={onToggleDark}
                  aria-label={scheme.dark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-m3-outline-variant px-3 text-xs font-medium text-m3-on-surface transition-colors hover:bg-m3-surface-container"
                >
                  {scheme.dark ? (
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {scheme.dark ? 'Dark' : 'Light'}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                {WALLPAPER_PRESETS.map((preset) => {
                  const active = wallpaper.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectWallpaper(preset)}
                      aria-label={`${preset.label} wallpaper`}
                      aria-pressed={active}
                      className={`group flex flex-col items-center gap-1.5`}
                    >
                      <span
                        className={`h-10 w-10 overflow-hidden rounded-full transition-transform ${
                          active
                            ? 'scale-105 ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface-low'
                            : 'opacity-80 group-hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset.imageUrl}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className="text-[10px] font-medium text-m3-on-surface-variant">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-m3-on-surface-variant">
                <span>Custom seed</span>
                <input
                  type="color"
                  aria-label="Custom Material You seed color"
                  value={scheme.seed}
                  onChange={(e) => {
                    onToggleDynamicColor(true);
                    onChangeSeed(e.target.value);
                  }}
                  className="h-8 w-8 cursor-pointer overflow-hidden rounded-full border border-m3-outline-variant bg-transparent p-0"
                />
              </label>
            </div>

            {/* Active tonal palette & update banner preview toggle */}
            <div className="mt-4 flex flex-col gap-3 border-t border-m3-outline-variant/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5">
                {[
                  { name: 'Primary', hex: scheme.primary },
                  { name: 'Container', hex: scheme.primaryContainer },
                  { name: 'Secondary', hex: scheme.secondaryContainer },
                  { name: 'Surface', hex: scheme.surfaceContainer },
                  { name: 'Ink', hex: scheme.onSurface },
                ].map((s) => (
                  <div
                    key={s.name}
                    title={`${s.name}: ${s.hex}`}
                    className="h-5 w-8 rounded-md border border-black/10"
                    style={{ backgroundColor: s.hex }}
                  />
                ))}
                <span className="ml-2 font-mono text-[11px] tabular-nums text-m3-on-surface-variant">
                  {fgRatio}:1 AA
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowUpdateCard((prev) => !prev);
                  setUpdateStatusNote(null);
                  setPhoneMode('app');
                  setApkTab('create');
                }}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors ${
                  showUpdateCard
                    ? 'border-m3-primary/40 bg-m3-primary-container/60 text-m3-on-primary-container'
                    : 'border-m3-outline-variant text-m3-on-surface-variant hover:text-m3-on-surface'
                }`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {showUpdateCard ? 'Update card visible' : 'Preview update card'}
              </button>
            </div>
          </div>

          {/* 2. Live Widget Entries + Collapsible Appearance Drawer */}
          <div className="rounded-3xl border border-m3-outline-variant/65 bg-m3-surface-low p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-m3-on-surface">
                  Customize active widget
                </h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    design.createdByAi
                      ? 'bg-m3-primary-container text-m3-on-primary-container'
                      : 'bg-m3-surface-container text-m3-on-surface-variant'
                  }`}
                >
                  {design.createdByAi ? 'AI' : 'Starter'}
                </span>
              </div>
              <span className="text-[11px] font-medium text-m3-on-surface-variant">
                {design.sizePreset} ·{' '}
                {SURFACE_FINISHES.find((f) => f.id === design.surfaceFinish)?.label ||
                  design.visualStyle}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {renderCustomPropsEditor(
                design,
                (propKey, nextVal) => {
                  const resolved =
                    nextVal === '__INC__'
                      ? resolvePropStep(design, propKey, 1)
                      : nextVal === '__DEC__'
                        ? resolvePropStep(design, propKey, -1)
                        : nextVal;
                  onUpdateDesign(applyCustomProperty(design, propKey, resolved));
                },
                'inspector'
              )}

              {(design.url || design.targetPackage || design.targetActivity) && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-m3-outline-variant/60 bg-m3-surface px-3.5 py-2.5 sm:col-span-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-m3-primary">Active link / app target</div>
                    <div className="truncate text-xs text-m3-on-surface">
                      {describeLinkTarget(design)}
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="inspector-test-launch"
                    onClick={() => handleLaunchWidget(design)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-m3-primary-container px-3 py-1.5 text-xs font-semibold text-m3-on-primary-container"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Test open
                  </button>
                </div>
              )}

              <button
                type="button"
                data-testid="inspector-appearance-toggle"
                aria-expanded={showInspectorAppearance}
                onClick={() => setShowInspectorAppearance((prev) => !prev)}
                className="flex items-center justify-between rounded-2xl border border-m3-outline-variant/60 bg-m3-surface px-3.5 py-2.5 text-left text-xs font-semibold text-m3-on-surface transition-colors hover:bg-m3-surface-container sm:col-span-2"
              >
                <span>
                  Appearance, layout &amp; link ({LAYOUT_MODES.find((l) => l.id === design.layoutMode)?.label || design.layoutMode})
                </span>
                {showInspectorAppearance ? (
                  <ChevronUp className="h-4 w-4 text-m3-on-surface-variant" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-m3-on-surface-variant" aria-hidden="true" />
                )}
              </button>

              {showInspectorAppearance && (
                <>
                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Layout architecture
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {LAYOUT_MODES.map((lay) => (
                        <button
                          key={lay.id}
                          type="button"
                          onClick={() => onUpdateDesign({ layoutMode: lay.id })}
                          className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                            design.layoutMode === lay.id
                              ? 'bg-m3-primary text-m3-on-primary'
                              : 'border border-m3-outline-variant bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
                          }`}
                        >
                          {lay.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Surface finish
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {SURFACE_FINISHES.map((fin) => (
                        <button
                          key={fin.id}
                          type="button"
                          onClick={() =>
                            onUpdateDesign({
                              surfaceFinish: fin.id,
                              visualStyle: fin.visualStyle,
                            })
                          }
                          className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                            design.surfaceFinish === fin.id
                              ? 'bg-m3-primary text-m3-on-primary'
                              : 'border border-m3-outline-variant bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
                          }`}
                        >
                          {fin.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Corners
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {CORNER_STYLES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onUpdateDesign({ cornerStyle: c.id })}
                          className={`rounded-xl py-1.5 text-xs font-medium transition-colors ${
                            design.cornerStyle === c.id
                              ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                              : 'border border-m3-outline-variant bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">Eyebrow</span>
                    <input
                      type="text"
                      value={design.eyebrow}
                      onChange={(e) => onUpdateDesign({ eyebrow: e.target.value })}
                      className="h-9 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Button label
                    </span>
                    <input
                      type="text"
                      value={design.buttonLabel}
                      onChange={(e) => onUpdateDesign({ buttonLabel: e.target.value })}
                      className="h-9 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">Header title</span>
                    <input
                      type="text"
                      value={design.title}
                      onChange={(e) => onUpdateDesign({ title: e.target.value })}
                      className="h-9 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Subtitle
                    </span>
                    <input
                      type="text"
                      value={design.subtitle}
                      onChange={(e) => onUpdateDesign({ subtitle: e.target.value })}
                      className="h-9 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                    />
                  </label>

                  <div className="flex flex-col gap-2 rounded-2xl border border-m3-outline-variant/60 bg-m3-surface p-3.5 sm:col-span-2">
                    <span className="text-[11px] font-semibold text-m3-primary">
                      Link &amp; installed app target
                    </span>
                    <input
                      type="text"
                      data-testid="inspector-url-input"
                      value={design.url}
                      onChange={(e) => onUpdateDesign({ url: e.target.value })}
                      placeholder="Optional link, or pick an app / in-app shortcut below…"
                      className="h-9 rounded-xl border border-m3-outline-variant bg-m3-surface-low px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="inspector-pick-app"
                        onClick={() => setAppPickerTarget('inspector')}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-m3-outline-variant bg-m3-surface-low px-3 text-xs font-medium text-m3-on-surface hover:bg-m3-surface-container"
                      >
                        {design.targetShortcutLabel || design.targetActivity ? (
                          <Zap className="h-3.5 w-3.5 text-m3-primary" aria-hidden="true" />
                        ) : (
                          <AppWindow className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {design.targetPackage || design.targetActivity
                          ? `${design.targetAppName || design.targetPackage}${
                              design.targetShortcutLabel || design.targetActivity
                                ? ` · ${
                                    design.targetShortcutLabel ||
                                    (design.targetActivity || '').split('.').pop()?.split('$').pop()
                                  }`
                                : ''
                            }`
                          : 'Pick app or in-app shortcut'}
                      </button>
                      {(design.targetPackage || design.targetActivity || design.targetShortcutLabel) && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign({
                              targetPackage: '',
                              targetAppName: '',
                              targetActivity: '',
                              targetShortcutLabel: '',
                            })
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs text-m3-on-surface-variant hover:text-m3-on-surface"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Clear app
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {OPEN_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          data-testid={`inspector-open-mode-${m.id}`}
                          onClick={() => onUpdateDesign({ openMode: m.id })}
                          className={`rounded-xl py-1.5 text-xs font-medium transition-colors ${
                            (design.openMode || 'auto') === m.id
                              ? 'bg-m3-primary text-m3-on-primary'
                              : 'border border-m3-outline-variant bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[11px] font-medium text-m3-on-surface-variant">
                      Live data feed (no API key)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {LIVE_SOURCES.map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => onUpdateDesign({ liveSource: src.id })}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                            (design.liveSource || 'none') === src.id
                              ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                              : 'border border-m3-outline-variant text-m3-on-surface-variant hover:text-m3-on-surface'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>
                    {design.liveSource === 'weather' && (
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={design.liveCity || ''}
                          onChange={(e) => onUpdateDesign({ liveCity: e.target.value })}
                          placeholder="City name (e.g. Tokyo)"
                          className="h-9 flex-1 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                        />
                        <button
                          type="button"
                          onClick={() => handleRefreshLive(design)}
                          disabled={refreshingLive}
                          className="h-9 shrink-0 rounded-full bg-m3-primary px-4 text-xs font-semibold text-m3-on-primary disabled:opacity-60"
                        >
                          {refreshingLive ? 'Syncing…' : 'Sync'}
                        </button>
                      </div>
                    )}
                  </div>

                  {design.colorMode !== 'dynamic' && (
                    <div className="flex flex-wrap items-center gap-4 pt-1 sm:col-span-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-m3-on-surface-variant">
                        <span>Card</span>
                        <input
                          type="color"
                          value={design.backgroundColor}
                          onChange={(e) => onUpdateDesign({ backgroundColor: e.target.value })}
                          className="h-7 w-7 cursor-pointer rounded-full border border-m3-outline-variant p-0"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-m3-on-surface-variant">
                        <span>Accent</span>
                        <input
                          type="color"
                          value={design.accentColor}
                          onChange={(e) => onUpdateDesign({ accentColor: e.target.value })}
                          className="h-7 w-7 cursor-pointer rounded-full border border-m3-outline-variant p-0"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-m3-on-surface-variant">
                        <span>Text</span>
                        <input
                          type="color"
                          value={design.textColor}
                          onChange={(e) => onUpdateDesign({ textColor: e.target.value })}
                          className="h-7 w-7 cursor-pointer rounded-full border border-m3-outline-variant p-0"
                        />
                      </label>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 3. Synced GitHub Repo Strip */}
          <div className="flex flex-col justify-between gap-3 rounded-3xl border border-m3-outline-variant/65 bg-m3-surface-low px-5 py-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-m3-on-surface">
                {ALL_REPO_FILES.length} Android files synced for push
              </div>
              <p className="mt-0.5 text-xs text-m3-on-surface-variant">
                Includes <span className="font-mono text-m3-on-surface">WidgetVisuals.kt</span>,{' '}
                <span className="font-mono text-m3-on-surface">LiveFeedClient.kt</span>,{' '}
                <span className="font-mono text-m3-on-surface">WidgetActions.kt</span>, and{' '}
                <span className="font-mono text-m3-on-surface">v0.5+</span> Bento release workflow.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenRepoFiles}
              className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-m3-outline-variant bg-m3-surface px-4 text-xs font-semibold text-m3-on-surface transition-colors hover:bg-m3-surface-container"
            >
              Inspect repo files
            </button>
          </div>
        </div>
      </div>

      {/* Installed Phone Apps & In-App Shortcuts Picker Modal */}
      <AnimatePresence>
        {appPickerTarget !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            onClick={() => {
              setAppPickerTarget(null);
              setInspectingApp(null);
            }}
          >
            <motion.div
              data-testid="installed-app-picker-modal"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={STUDIO_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[84vh] w-full max-w-md flex-col gap-3 overflow-hidden rounded-3xl border border-m3-outline-variant bg-m3-surface-low p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {inspectingApp && (
                    <button
                      type="button"
                      aria-label="Back to apps"
                      onClick={() => {
                        setInspectingApp(null);
                        setAppSearch('');
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-m3-surface-container text-m3-on-surface"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-semibold text-m3-on-surface">
                      {inspectingApp
                        ? `Screens in ${inspectingApp.appName}`
                        : 'Apps & in-app shortcuts'}
                    </h3>
                    <p className="text-xs text-m3-on-surface-variant">
                      {inspectingApp
                        ? 'Open a specific internal screen or Android shortcut — no link needed.'
                        : 'Open an app directly, browse internal screens, or launch an Android shortcut.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close app picker"
                  onClick={() => {
                    setAppPickerTarget(null);
                    setInspectingApp(null);
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-m3-surface-container text-m3-on-surface-variant hover:text-m3-on-surface"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {!inspectingApp && (
                <div className="grid grid-cols-2 gap-1 rounded-full bg-m3-surface-container p-1">
                  <button
                    type="button"
                    data-testid="app-picker-tab-apps"
                    onClick={() => setAppPickerTab('apps')}
                    className={`rounded-full py-1.5 text-xs font-semibold transition-colors ${
                      appPickerTab === 'apps'
                        ? 'bg-m3-primary text-m3-on-primary'
                        : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                    }`}
                  >
                    Installed apps
                  </button>
                  <button
                    type="button"
                    data-testid="app-picker-tab-shortcuts"
                    onClick={() => setAppPickerTab('shortcuts')}
                    className={`rounded-full py-1.5 text-xs font-semibold transition-colors ${
                      appPickerTab === 'shortcuts'
                        ? 'bg-m3-primary text-m3-on-primary'
                        : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                    }`}
                  >
                    In-app shortcuts
                  </button>
                </div>
              )}

              <div className="flex h-10 items-center gap-2 rounded-2xl border border-m3-outline-variant bg-m3-surface px-3">
                <Search className="h-4 w-4 shrink-0 text-m3-on-surface-variant" aria-hidden="true" />
                <input
                  type="text"
                  data-testid="app-picker-search"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder={
                    inspectingApp
                      ? `Filter screens inside ${inspectingApp.appName}…`
                      : appPickerTab === 'shortcuts'
                        ? 'Search in-app screens & shortcut pickers…'
                        : 'Search installed apps or package ID…'
                  }
                  className="min-w-0 flex-1 bg-transparent text-xs text-m3-on-surface outline-none"
                />
              </div>

              <div className="studio-scroll flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
                {inspectingApp ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        applySelectedApp(inspectingApp.packageName, inspectingApp.appName)
                      }
                      className="flex items-center justify-between rounded-2xl bg-m3-primary-container px-3.5 py-2.5 text-left text-xs font-semibold text-m3-on-primary-container"
                    >
                      <span>Open {inspectingApp.appName} home screen</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {inspectingApp.inAppScreens
                      .filter((scr) => {
                        const q = appSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          scr.label.toLowerCase().includes(q) ||
                          scr.activityName.toLowerCase().includes(q)
                        );
                      })
                      .map((scr) => (
                        <button
                          key={`${scr.activityName}-${scr.label}`}
                          type="button"
                          data-testid={`app-screen-item-${scr.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                          onClick={() =>
                            applySelectedApp(inspectingApp.packageName, inspectingApp.appName, {
                              activityName: scr.shortcutUri ? '' : scr.activityName,
                              shortcutLabel: scr.label,
                              shortcutUri: scr.shortcutUri,
                            })
                          }
                          className="flex items-center justify-between gap-2 rounded-2xl border border-m3-outline-variant/60 bg-m3-surface px-3.5 py-2.5 text-left hover:border-m3-primary"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <Zap className="h-3.5 w-3.5 shrink-0 text-m3-primary" aria-hidden="true" />
                              <span className="truncate text-xs font-semibold text-m3-on-surface">
                                {scr.label}
                              </span>
                            </div>
                            <div className="truncate font-mono text-[10px] text-m3-on-surface-variant">
                              {scr.shortcutUri || scr.activityName}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full bg-m3-surface-container px-2 py-0.5 text-[10px] font-medium text-m3-on-surface-variant">
                            {scr.kind === 'shortcut' ? 'Shortcut' : 'Screen'}
                          </span>
                        </button>
                      ))}
                  </>
                ) : appPickerTab === 'shortcuts' ? (
                  SIMULATED_INSTALLED_APPS.flatMap((app) =>
                    app.inAppScreens.map((scr) => ({ app, scr }))
                  )
                    .filter(({ app, scr }) => {
                      const q = appSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        app.appName.toLowerCase().includes(q) ||
                        scr.label.toLowerCase().includes(q) ||
                        scr.activityName.toLowerCase().includes(q)
                      );
                    })
                    .map(({ app, scr }) => (
                      <button
                        key={`${app.packageName}-${scr.label}`}
                        type="button"
                        data-testid={`shortcut-picker-item-${app.packageName}-${scr.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        onClick={() =>
                          applySelectedApp(app.packageName, app.appName, {
                            activityName: scr.shortcutUri ? '' : scr.activityName,
                            shortcutLabel: scr.label,
                            shortcutUri: scr.shortcutUri,
                          })
                        }
                        className="flex items-center justify-between gap-2 rounded-2xl border border-m3-outline-variant/60 bg-m3-surface px-3.5 py-2.5 text-left hover:border-m3-primary"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-m3-secondary-container text-m3-on-secondary-container">
                            <Zap className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-m3-on-surface">
                              {scr.label}
                            </div>
                            <div className="truncate text-[11px] text-m3-on-surface-variant">
                              {app.appName} ·{' '}
                              <span className="font-mono text-[10px]">
                                {scr.shortcutUri ? 'Android shortcut' : scr.activityName.split('.').pop()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-m3-primary-container px-2.5 py-1 text-[10px] font-semibold text-m3-on-primary-container">
                          Use
                        </span>
                      </button>
                    ))
                ) : (
                  SIMULATED_INSTALLED_APPS.filter((app) => {
                    const q = appSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      app.appName.toLowerCase().includes(q) ||
                      app.packageName.toLowerCase().includes(q) ||
                      app.category.toLowerCase().includes(q)
                    );
                  }).map((app) => (
                    <div
                      key={app.packageName}
                      data-testid={`app-picker-item-${app.packageName}`}
                      className="flex flex-col gap-2 rounded-2xl border border-m3-outline-variant/60 bg-m3-surface p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-m3-on-surface">
                              {app.appName}
                            </span>
                            <span className="rounded-full bg-m3-surface-container px-2 py-0.5 text-[10px] font-medium text-m3-on-surface-variant">
                              {app.category}
                            </span>
                          </div>
                          <div className="truncate font-mono text-[11px] text-m3-on-surface-variant">
                            {app.packageName}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {app.inAppScreens.length > 0 && (
                            <button
                              type="button"
                              data-testid={`app-picker-screens-${app.packageName}`}
                              onClick={() => {
                                setInspectingApp(app);
                                setAppSearch('');
                              }}
                              className="rounded-full border border-m3-outline-variant bg-m3-surface-low px-2.5 py-1.5 text-xs font-semibold text-m3-on-surface hover:border-m3-primary"
                            >
                              Screens ({app.inAppScreens.length})
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => applySelectedApp(app.packageName, app.appName)}
                            className="rounded-full bg-m3-primary px-3 py-1.5 text-xs font-semibold text-m3-on-primary"
                          >
                            Select
                          </button>
                        </div>
                      </div>
                      {app.exampleDeepLink && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            data-testid={`app-picker-deeplink-${app.packageName}`}
                            onClick={() =>
                              applySelectedApp(app.packageName, app.appName, {
                                shortcutUri: app.exampleDeepLink,
                              })
                            }
                            className="max-w-full truncate rounded-full border border-m3-outline-variant/70 bg-m3-surface-low px-2.5 py-1 text-[10px] font-medium text-m3-on-surface hover:border-m3-primary"
                            title={app.exampleDeepLink}
                          >
                            Use deep link:{' '}
                            <span className="font-mono opacity-80">{app.exampleDeepLink}</span>
                          </button>
                          {app.deepLinkHint && (
                            <span className="text-[10px] text-m3-on-surface-variant">
                              {app.deepLinkHint}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center gap-2 border-t border-m3-outline-variant/50 pt-3">
                <input
                  type="text"
                  value={customPkgInput}
                  onChange={(e) => setCustomPkgInput(e.target.value)}
                  placeholder="Custom Android package (e.g. com.reddit.frontpage)"
                  className="h-9 min-w-0 flex-1 rounded-xl border border-m3-outline-variant bg-m3-surface px-3 font-mono text-xs text-m3-on-surface outline-none focus:border-m3-primary"
                />
                <button
                  type="button"
                  disabled={!customPkgInput.trim().includes('.')}
                  onClick={() =>
                    applySelectedApp(customPkgInput.trim(), customPkgInput.trim())
                  }
                  className="h-9 shrink-0 rounded-full bg-m3-secondary-container px-3.5 text-xs font-semibold text-m3-on-secondary-container disabled:opacity-45"
                >
                  Use ID
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
    </MotionConfig>
  );
}
