import { Download } from 'lucide-react';

export type ActiveTab = 'preview' | 'export';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadZip: () => void;
  downloading: boolean;
}

const NAV_ITEMS: { id: ActiveTab; label: string; shortLabel: string }[] = [
  { id: 'preview', label: 'APK Preview', shortLabel: 'Preview' },
  { id: 'export', label: 'Repo Files', shortLabel: 'Files' },
];

export function TopBar({ activeTab, onSelectTab, onDownloadZip, downloading }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-m3-outline-variant/60 bg-m3-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 max-w-[1220px] items-center justify-between gap-2 px-3.5 sm:h-16 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('preview')}
          className="flex items-baseline gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-m3-primary"
        >
          <span className="font-display text-[15px] font-semibold tracking-tight text-m3-on-surface sm:text-lg">
            Widget Studio
          </span>
          <span className="hidden text-xs font-medium text-m3-on-surface-variant md:inline">
            Android APK
          </span>
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-8">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1.5 text-[13px] font-medium transition-colors sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-m3-primary ${
                  active
                    ? 'text-m3-on-surface'
                    : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                }`}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.shortLabel}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-m3-primary"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={downloading}
            aria-label="Download Android project ZIP"
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-m3-primary px-3 text-xs font-semibold text-m3-on-primary transition-opacity hover:opacity-90 disabled:opacity-60 sm:h-9 sm:gap-2 sm:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{downloading ? 'Preparing…' : 'Download ZIP'}</span>
            <span className="sm:hidden">{downloading ? '…' : 'ZIP'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
