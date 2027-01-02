import { Download } from 'lucide-react';

export type ActiveTab = 'maker' | 'library' | 'preview' | 'export';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadZip: () => void;
  downloading: boolean;
}

const NAV_ITEMS: { id: ActiveTab; label: string; shortLabel: string }[] = [
  { id: 'maker', label: 'Editor', shortLabel: 'Editor' },
  { id: 'library', label: 'Library', shortLabel: 'Library' },
  { id: 'preview', label: 'Home', shortLabel: 'Home' },
  { id: 'export', label: 'Android', shortLabel: 'Files' },
];

export function TopBar({ activeTab, onSelectTab, onDownloadZip, downloading }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-m3-outline-variant/60 bg-m3-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-16 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('maker')}
          className="whitespace-nowrap shrink-0 font-display text-[13px] font-semibold tracking-tight text-m3-on-surface sm:text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-m3-primary"
        >
          Widget Studio
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-2.5 sm:gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1.5 text-[12px] font-medium transition-colors sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-m3-primary ${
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
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[#D71921]"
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
            className="inline-flex h-8 items-center gap-1 whitespace-nowrap shrink-0 rounded-full bg-m3-primary px-2.5 text-[11px] font-semibold text-m3-on-primary transition-opacity hover:opacity-90 disabled:opacity-60 sm:h-9 sm:gap-2 sm:px-4 sm:text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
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
