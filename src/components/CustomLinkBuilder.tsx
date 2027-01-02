import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Globe,
  Link2,
  Loader2,
  Pin,
  Plus,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type { OpenMode, WidgetDesign, WidgetSize } from '../utils/widgetSchema';
import {
  NOTHING_ACCENTS,
  NOTHING_CUSTOM_LINK_STYLES,
  NOTHING_LINK_ICONS,
  NOTHING_PALETTE_LIST,
  buildCustomLinkWidget,
  extractShortHost,
  inferIconFromUrl,
  normalizeNothingUri,
  type NothingLinkSlot,
  type NothingPaletteId,
} from '../utils/nothingAiSchema';
import { NothingCustomWidget, NothingIconGlyph } from './NothingCustomWidget';

export type CustomLinkStyleId = (typeof NOTHING_CUSTOM_LINK_STYLES)[number]['id'];

export interface CustomLinkBuilderProps {
  onSave: (design: WidgetDesign, pinToHome: boolean) => void;
  onOpenAppPicker: () => void;
  pickedApp?: {
    targetPackage: string;
    targetAppName: string;
    targetActivity?: string;
    targetShortcutLabel?: string;
    url?: string;
  } | null;
  onClearPickedApp?: () => void;
  onNotify: (msg: string) => void;
  onLaunchPreview?: (design: WidgetDesign) => void;
}

const DEFAULT_SLOTS: NothingLinkSlot[] = [
  { label: 'YouTube', url: 'https://youtube.com', icon: 'youtube', openMode: 'browser' },
  { label: 'Gmail', url: 'https://mail.google.com', icon: 'gmail', openMode: 'browser' },
];

export function CustomLinkBuilder({
  onSave,
  onOpenAppPicker,
  pickedApp,
  onClearPickedApp,
  onNotify,
  onLaunchPreview,
}: CustomLinkBuilderProps) {
  const [style, setStyle] = useState<CustomLinkStyleId>('icon-pill');
  const [label, setLabel] = useState('YouTube');
  const [dotText, setDotText] = useState('');
  const [subLabel, setSubLabel] = useState('');
  const [url, setUrl] = useState('https://youtube.com');
  const [icon, setIcon] = useState('youtube');
  const [openMode, setOpenMode] = useState<OpenMode>('browser');
  const [palette, setPalette] = useState<NothingPaletteId>('obsidian');
  const [accent, setAccent] = useState('#D71921');
  const [links, setLinks] = useState<NothingLinkSlot[]>(DEFAULT_SLOTS);
  const [fetchingMeta, setFetchingMeta] = useState(false);

  const isMultiLink = style === 'combo-bar' || style === 'split-capsule';
  const showDotTextField =
    style === 'dot-pill' || style === 'split-capsule' || style === 'square-tile' || style === 'watermark-pill';

  const effectiveTargetPackage = pickedApp?.targetPackage ?? '';
  const effectiveTargetAppName = pickedApp?.targetAppName ?? '';
  const effectiveTargetActivity = pickedApp?.targetActivity ?? '';
  const effectiveTargetShortcutLabel = pickedApp?.targetShortcutLabel ?? '';

  const styleMeta = NOTHING_CUSTOM_LINK_STYLES.find((s) => s.id === style) ?? NOTHING_CUSTOM_LINK_STYLES[0];
  const previewSize: WidgetSize = styleMeta.defaultSize;

  const previewDesign = useMemo(
    () =>
      buildCustomLinkWidget({
        style,
        label: pickedApp && !label.trim() ? effectiveTargetShortcutLabel || effectiveTargetAppName : label,
        dotText,
        subLabel,
        url: pickedApp?.url || url,
        icon,
        openMode: pickedApp ? 'app' : openMode,
        targetPackage: effectiveTargetPackage,
        targetAppName: effectiveTargetAppName,
        targetActivity: effectiveTargetActivity,
        targetShortcutLabel: effectiveTargetShortcutLabel,
        palette,
        accent,
        sizePreset: previewSize,
        links: isMultiLink ? links : undefined,
      }),
    [
      style,
      label,
      dotText,
      subLabel,
      url,
      icon,
      openMode,
      palette,
      accent,
      previewSize,
      isMultiLink,
      links,
      pickedApp,
      effectiveTargetPackage,
      effectiveTargetAppName,
      effectiveTargetActivity,
      effectiveTargetShortcutLabel,
    ]
  );

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    if (nextUrl.trim()) {
      const inferred = inferIconFromUrl(nextUrl, '');
      if (inferred) setIcon(inferred);
    }
  };

  const handleFetchMeta = async () => {
    const normalized = normalizeNothingUri(url);
    if (!normalized || !normalized.startsWith('http')) {
      onNotify('Enter a valid https:// link first');
      return;
    }
    setFetchingMeta(true);
    try {
      const res = await fetch('/api/fetch-link-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not read link title');
      if (typeof data.title === 'string' && data.title.trim()) {
        setLabel(data.title.trim().slice(0, 32));
      }
      setSubLabel(extractShortHost(normalized));
      onNotify('Fetched title from link');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not read link title');
    } finally {
      setFetchingMeta(false);
    }
  };

  const handleUpdateSlot = (index: number, patch: Partial<NothingLinkSlot>) => {
    setLinks((prev) =>
      prev.map((slot, i) => {
        if (i !== index) return slot;
        const next = { ...slot, ...patch };
        if (patch.url !== undefined && !patch.icon) {
          const guessed = inferIconFromUrl(patch.url, '');
          if (guessed) next.icon = guessed;
        }
        return next;
      })
    );
  };

  const handleAddSlot = () => {
    if (links.length >= 6) return;
    setLinks((prev) => [
      ...prev,
      { label: 'Link', url: 'https://google.com', icon: 'google', openMode: 'browser' },
    ]);
  };

  const handleRemoveSlot = (index: number) => {
    if (links.length <= 2) return;
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveSlot = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= links.length) return;
    setLinks((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleCommit = (pinToHome: boolean) => {
    if (isMultiLink) {
      const validCount = links.filter((l) => Boolean(normalizeNothingUri(l.url))).length;
      if (validCount === 0) {
        onNotify('Add at least one valid URL to your icon bar');
        return;
      }
    } else if (!pickedApp && !normalizeNothingUri(url)) {
      onNotify('Enter a valid URL or pick an installed app');
      return;
    }
    const built = buildCustomLinkWidget({
      style,
      label: label.trim() || effectiveTargetShortcutLabel || effectiveTargetAppName || 'Quick Link',
      dotText,
      subLabel,
      url: pickedApp?.url || url,
      icon,
      openMode: pickedApp ? 'app' : openMode,
      targetPackage: effectiveTargetPackage,
      targetAppName: effectiveTargetAppName,
      targetActivity: effectiveTargetActivity,
      targetShortcutLabel: effectiveTargetShortcutLabel,
      palette,
      accent,
      sizePreset: previewSize,
      links: isMultiLink ? links : undefined,
    });
    onSave(built, pinToHome);
  };

  const previewHeight = previewSize === '2x1' ? 'h-[74px]' : previewSize === '4x2' ? 'h-[116px]' : 'h-[164px]';
  const previewWidth = previewSize === '2x1' ? 'max-w-[200px]' : previewSize === '2x2' ? 'max-w-[172px]' : 'max-w-[320px]';

  return (
    <div className="space-y-4">
      {/* Live interactive Nothing OS preview */}
      <div className="rounded-3xl border border-m3-outline-variant/50 bg-[#141416] p-3.5">
        <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-200">
          <span className="font-mono">Live preview · {previewSize}</span>
          <span className="text-zinc-300">No AI required</span>
        </div>
        <div className="flex min-h-[104px] items-center justify-center">
          <div className={`w-full ${previewWidth} ${previewHeight}`}>
            <NothingCustomWidget
              design={previewDesign}
              size={previewSize}
              onLaunchTarget={(t) => onLaunchPreview?.(t)}
            />
          </div>
        </div>
      </div>

      {/* Style picker (6 Nothing OS link archetypes) */}
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold text-m3-on-surface-variant">
          Widget style
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {NOTHING_CUSTOM_LINK_STYLES.map((item) => {
            const active = style === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStyle(item.id)}
                className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left transition-colors ${
                  active
                    ? 'border-[#D71921] bg-[#1C1C1E] text-white'
                    : 'border-m3-outline-variant/60 bg-m3-surface-container-low text-m3-on-surface hover:bg-m3-surface-container'
                }`}
              >
                <span className="truncate text-[11px] font-semibold">{item.label}</span>
                <span
                  className={`shrink-0 font-mono text-[10px] ${
                    active ? 'text-[#FF6B70]' : 'text-m3-on-surface-variant'
                  }`}
                >
                  {item.defaultSize}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary label + dot text */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="clb-label"
            className="mb-1 block text-[11px] font-semibold text-m3-on-surface-variant"
          >
            Display label
          </label>
          <input
            id="clb-label"
            type="text"
            value={label}
            maxLength={32}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Rajasthan History"
            className="w-full rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-3 py-2 text-xs text-m3-on-surface focus:border-m3-primary focus:outline-none"
          />
        </div>
        {showDotTextField ? (
          <div>
            <label
              htmlFor="clb-dot"
              className="mb-1 block text-[11px] font-semibold text-m3-on-surface-variant"
            >
              Dot-matrix text
            </label>
            <input
              id="clb-dot"
              type="text"
              value={dotText}
              maxLength={28}
              onChange={(e) => setDotText(e.target.value)}
              placeholder={style === 'split-capsule' ? 'e.g. THU, JAN 31' : 'e.g. QUICK LINK'}
              className="w-full rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-3 py-2 text-xs uppercase text-m3-on-surface focus:border-m3-primary focus:outline-none"
            />
          </div>
        ) : (
          <div>
            <label
              htmlFor="clb-sub"
              className="mb-1 block text-[11px] font-semibold text-m3-on-surface-variant"
            >
              Subtitle (optional)
            </label>
            <input
              id="clb-sub"
              type="text"
              value={subLabel}
              maxLength={40}
              onChange={(e) => setSubLabel(e.target.value)}
              placeholder="e.g. Playlist or Docs"
              className="w-full rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-3 py-2 text-xs text-m3-on-surface focus:border-m3-primary focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Single-link URL & App picker */}
      {!isMultiLink && (
        <div className="space-y-2.5 rounded-2xl border border-m3-outline-variant/50 bg-m3-surface-container-low p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-m3-on-surface">
              <Link2 className="h-3.5 w-3.5 text-m3-primary" />
              Link or app shortcut
            </span>
            <button
              type="button"
              onClick={onOpenAppPicker}
              className="inline-flex items-center gap-1 rounded-full border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-1 text-[10px] font-medium text-m3-on-surface hover:bg-m3-surface-container-high"
            >
              <Smartphone className="h-3 w-3" />
              Pick app
            </button>
          </div>

          {pickedApp && (
            <div className="flex items-center justify-between rounded-xl bg-[#1C1C1E] px-3 py-2 text-xs text-white">
              <span className="truncate">
                {pickedApp.targetAppName}
                {pickedApp.targetShortcutLabel ? ` · ${pickedApp.targetShortcutLabel}` : ''}
              </span>
              {onClearPickedApp && (
                <button
                  type="button"
                  onClick={onClearPickedApp}
                  className="ml-2 shrink-0 text-[10px] text-zinc-300 underline"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          <div className="flex gap-1.5">
            <input
              id="clb-url"
              type="url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://youtube.com/playlist?list=..."
              className="min-w-0 flex-1 rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-3 py-2 text-xs text-m3-on-surface focus:border-m3-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={handleFetchMeta}
              disabled={fetchingMeta}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-[11px] font-medium text-m3-on-surface hover:bg-m3-surface-container-high disabled:opacity-50"
            >
              {fetchingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
              Read title
            </button>
          </div>

          {/* Open mode selector */}
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'browser', label: 'Default browser' },
                { id: 'app', label: 'Installed app' },
              ] as const
            ).map((mode) => {
              const active = openMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setOpenMode(mode.id)}
                  className={`flex-1 rounded-full px-2 py-1.5 text-[10px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#1C1C1E] text-white'
                      : 'border border-m3-outline-variant/60 bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Multi-link slot editor for Icon Bar / Split Bar */}
      {isMultiLink && (
        <div className="space-y-2 rounded-2xl border border-m3-outline-variant/50 bg-m3-surface-container-low p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-m3-on-surface">
              {style === 'split-capsule' ? 'Left & right circle links' : `Icon links (${links.length}/6)`}
            </span>
            {style === 'combo-bar' && links.length < 6 && (
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 rounded-full bg-[#1C1C1E] px-2.5 py-1 text-[10px] font-semibold text-white"
              >
                <Plus className="h-3 w-3" />
                Add link
              </button>
            )}
          </div>
          <div className="space-y-2">
            {(style === 'split-capsule' ? links.slice(0, 2) : links).map((slot, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-m3-outline-variant/50 bg-m3-surface p-2"
              >
                <select
                  aria-label={`Slot ${idx + 1} icon`}
                  value={slot.icon}
                  onChange={(e) => handleUpdateSlot(idx, { icon: e.target.value })}
                  className="rounded-lg border border-m3-outline-variant/70 bg-m3-surface-container-low px-2 py-1.5 text-[11px] text-m3-on-surface"
                >
                  {NOTHING_LINK_ICONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>
                      {ic.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={slot.label}
                  onChange={(e) => handleUpdateSlot(idx, { label: e.target.value })}
                  placeholder="Label"
                  className="w-24 rounded-lg border border-m3-outline-variant/70 bg-m3-surface-container-low px-2 py-1.5 text-[11px] text-m3-on-surface"
                />
                <input
                  type="url"
                  value={slot.url}
                  onChange={(e) => handleUpdateSlot(idx, { url: e.target.value })}
                  placeholder="https://..."
                  className="min-w-[120px] flex-1 rounded-lg border border-m3-outline-variant/70 bg-m3-surface-container-low px-2 py-1.5 text-[11px] text-m3-on-surface"
                />
                {style === 'combo-bar' && (
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      aria-label="Move up"
                      onClick={() => handleMoveSlot(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-md p-1 text-m3-on-surface-variant hover:bg-m3-surface-container disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      onClick={() => handleMoveSlot(idx, 1)}
                      disabled={idx === links.length - 1}
                      className="rounded-md p-1 text-m3-on-surface-variant hover:bg-m3-surface-container disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove link"
                      onClick={() => handleRemoveSlot(idx)}
                      disabled={links.length <= 2}
                      className="rounded-md p-1 text-m3-on-surface-variant hover:text-red-500 disabled:opacity-30"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Icon picker (for single-icon styles) */}
      {(style === 'icon-pill' || style === 'watermark-pill' || style === 'square-tile') && (
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-m3-on-surface-variant">
            Icon glyph
          </span>
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
            {NOTHING_LINK_ICONS.slice(0, 27).map((ic) => {
              const active = icon === ic.id;
              return (
                <button
                  key={ic.id}
                  type="button"
                  title={ic.label}
                  aria-label={ic.label}
                  onClick={() => setIcon(ic.id)}
                  className={`flex h-8 w-full items-center justify-center rounded-xl border transition-colors ${
                    active
                      ? 'border-[#D71921] bg-[#D71921] text-white'
                      : 'border-m3-outline-variant/50 bg-m3-surface-container-low text-m3-on-surface hover:bg-m3-surface-container'
                  }`}
                >
                  <NothingIconGlyph icon={ic.id} className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Nothing Palette & Accent */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-m3-on-surface-variant">
            Nothing surface
          </span>
          <div className="flex gap-1.5">
            {NOTHING_PALETTE_LIST.map((p) => {
              const active = palette === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPalette(p.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full border px-2 py-1.5 text-[11px] font-semibold ${
                    active
                      ? 'border-[#D71921] bg-[#1C1C1E] text-white'
                      : 'border-m3-outline-variant/60 bg-m3-surface text-m3-on-surface'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/25"
                    style={{ backgroundColor: p.bg }}
                  />
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-m3-on-surface-variant">
            Accent dot
          </span>
          <div className="flex items-center gap-2">
            {NOTHING_ACCENTS.map((sw) => {
              const active = accent.toUpperCase() === sw.hex.toUpperCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  aria-label={sw.label}
                  onClick={() => setAccent(sw.hex)}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${
                    active ? 'scale-110 border-m3-on-surface' : 'border-m3-outline-variant/60'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Save / Pin CTAs */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => handleCommit(false)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#D71921] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
        >
          <BookmarkPlus className="h-4 w-4" />
          Save to Library
        </button>
        <button
          type="button"
          onClick={() => handleCommit(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1C1C1E] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
        >
          <Pin className="h-4 w-4" />
          Pin to Home
        </button>
      </div>
    </div>
  );
}
