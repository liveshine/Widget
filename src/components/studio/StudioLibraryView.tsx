import { useMemo, useState } from 'react';
import { Copy, Pencil, Plus, Search, Smartphone, Trash2 } from 'lucide-react';
import type { M3ColorScheme } from '../../utils/materialTheme';
import type { WidgetDesign } from '../../utils/widgetSchema';
import { WidgetRenderer } from '../WidgetRenderer';

interface StudioLibraryViewProps {
  library: WidgetDesign[];
  scheme: M3ColorScheme;
  onEditInMaker: (design: WidgetDesign) => void;
  onOpenOnHome: (design: WidgetDesign) => void;
  onDuplicate: (design: WidgetDesign) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
}

type FilterId = 'all' | 'custom' | 'nothing' | 'replicas';

export function StudioLibraryView({
  library,
  scheme,
  onEditInMaker,
  onOpenOnHome,
  onDuplicate,
  onDelete,
  onCreateNew,
}: StudioLibraryViewProps) {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return library.filter((item) => {
      if (filter === 'custom' && !item.makerDoc) return false;
      if (filter === 'nothing' && !item.nothingSpec) return false;
      if (filter === 'replicas' && !item.replicaId) return false;
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          (item.subtitle ?? '').toLowerCase().includes(q) ||
          (item.replicaCategory ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [library, filter, query]);

  const counts = useMemo(
    () => ({
      all: library.length,
      custom: library.filter((i) => Boolean(i.makerDoc)).length,
      nothing: library.filter((i) => Boolean(i.nothingSpec)).length,
      replicas: library.filter((i) => Boolean(i.replicaId)).length,
    }),
    [library]
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Header & filters */}
      <div className="flex flex-col justify-between gap-4 border-b border-m3-outline-variant/50 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-m3-on-surface">
            Widget library
          </h1>
          <p className="mt-1 text-sm text-m3-on-surface-variant">
            {counts.all} saved widgets · Open any design in the Editor to customize offline
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-[#D71921] px-4 text-xs font-semibold text-white transition-opacity hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          New widget
        </button>
      </div>

      {/* Search & filter row */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-m3-surface-container p-1">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'custom', label: `My Studio (${counts.custom})` },
              { id: 'nothing', label: `Nothing Custom (${counts.nothing})` },
              { id: 'replicas', label: `Replicas (${counts.replicas})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                  : 'text-m3-on-surface-variant hover:text-m3-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m3-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search widgets…"
            aria-label="Search widgets"
            className="w-full rounded-xl border border-m3-outline-variant/70 bg-m3-surface py-2 pl-9 pr-3 text-xs text-m3-on-surface placeholder:text-m3-on-surface-variant focus:border-m3-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Responsive widget gallery grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-m3-outline-variant/50 bg-m3-surface-low px-6 py-16 text-center">
          <p className="text-sm font-medium text-m3-on-surface">No widgets match that filter</p>
          <p className="mt-1 text-xs text-m3-on-surface-variant">
            Try switching categories or create a brand new widget in the Maker.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-m3-outline-variant/55 bg-m3-surface-low transition-colors hover:border-m3-outline"
            >
              <div className="flex h-36 items-center justify-center bg-[#141416] p-4">
                <div
                  className="pointer-events-none w-full"
                  style={{
                    maxWidth: item.sizePreset === '2x1' ? '210px' : item.sizePreset === '2x2' ? '128px' : '276px',
                    height: item.sizePreset === '2x1' ? '92px' : item.sizePreset === '2x2' ? '112px' : '116px',
                  }}
                >
                  <WidgetRenderer
                    design={item}
                    scheme={scheme}
                    sizeOverride={item.sizePreset}
                    compactPreview
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="truncate text-sm font-semibold text-m3-on-surface">
                      {item.title}
                    </h2>
                    <span className="shrink-0 font-mono text-[10px] text-m3-on-surface-variant">
                      {item.sizePreset}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-m3-on-surface-variant">
                    {item.makerDoc
                      ? 'Studio custom'
                      : item.nothingSpec
                        ? 'Nothing OS'
                        : item.replicaCategory || 'Replica'}
                    {item.subtitle ? ` · ${item.subtitle}` : ''}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5 border-t border-m3-outline-variant/40 pt-3">
                  <button
                    type="button"
                    onClick={() => onEditInMaker(item)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-m3-on-surface px-2.5 py-1.5 text-[11px] font-semibold text-m3-surface hover:opacity-90"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenOnHome(item)}
                    title="Preview on Home Screen"
                    aria-label={`Preview ${item.title} on Home Screen`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-m3-outline-variant/70 text-m3-on-surface hover:bg-m3-surface-container"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(item)}
                    title="Duplicate widget"
                    aria-label={`Duplicate ${item.title}`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-m3-outline-variant/70 text-m3-on-surface hover:bg-m3-surface-container"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    title="Delete widget"
                    aria-label={`Delete ${item.title}`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-m3-outline-variant/70 text-m3-on-surface-variant hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
