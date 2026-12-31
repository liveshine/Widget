import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Trash2 } from 'lucide-react';
import {
  ALL_REPO_FILES,
  REMOVED_LEGACY_FILES,
  type RepoFile,
} from '../android/refactoredRepo';

interface AndroidExportViewProps {
  onDownloadZip: () => void;
  downloading: boolean;
  onNotify: (message: string) => void;
}

const CATEGORIES: RepoFile['category'][] = [
  'Material 3 UI',
  'Core & AI',
  'Resources & Manifest',
  'Gradle & Build',
  'Tests & CI',
];

export function AndroidExportView({
  onDownloadZip,
  downloading,
  onNotify,
}: AndroidExportViewProps) {
  const [selectedPath, setSelectedPath] = useState(
    'app/src/main/kotlin/com/liveshine/linkwidget/LinkGlanceWidget.kt'
  );
  const [copied, setCopied] = useState(false);

  const activeFile = useMemo(
    () => ALL_REPO_FILES.find((f) => f.path === selectedPath) ?? ALL_REPO_FILES[0],
    [selectedPath]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      onNotify(`Copied ${activeFile.path.split('/').pop()}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy failed. Select text manually or download the ZIP.');
    }
  };

  return (
    <section className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-m3-on-surface">
            Refactored Android APK source
          </h1>
          <p className="mt-1.5 max-w-[66ch] text-sm leading-relaxed text-m3-on-surface-variant">
            Complete drop-in Material 3 &amp; Dynamic Color upgrade for liveshine/Widgets. Keep your existing{' '}
            <code className="font-mono text-xs text-m3-on-surface">
              signing/widget-studio-signing.p12.enc.b64
            </code>{' '}
            file and GitHub secret when committing these files.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={downloading}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-m3-primary px-5 text-xs font-semibold text-m3-on-primary transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {downloading ? 'Preparing archive…' : `Download all (${ALL_REPO_FILES.length} files)`}
        </button>
      </div>

      {/* Main file explorer split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-5 rounded-3xl border border-m3-outline-variant/60 bg-m3-surface-low p-4">
          {CATEGORIES.map((category) => {
            const files = ALL_REPO_FILES.filter((f) => f.category === category);
            return (
              <div key={category} className="flex flex-col gap-1">
                <h2 className="px-2.5 pb-1 text-[11px] font-semibold text-m3-on-surface-variant">
                  {category}
                </h2>
                {files.map((file) => {
                  const active = file.path === activeFile.path;
                  const parts = file.path.split('/');
                  const shortName =
                    parts[parts.length - 1] === 'styles.xml'
                      ? `${parts[parts.length - 2]}/${parts[parts.length - 1]}`
                      : (parts[parts.length - 1] ?? file.path);
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-m3-primary-container font-semibold text-m3-on-primary-container'
                          : 'text-m3-on-surface hover:bg-m3-surface-container'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                      <span className="truncate font-mono text-[11px]">{shortName}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          <div className="border-t border-m3-outline-variant/60 pt-4">
            <h2 className="px-2.5 pb-1.5 text-[11px] font-semibold text-m3-on-surface-variant">
              Legacy files to remove ({REMOVED_LEGACY_FILES.length})
            </h2>
            <ul className="space-y-2 px-2.5">
              {REMOVED_LEGACY_FILES.map((item) => (
                <li key={item.path} className="flex items-start gap-2 text-[11px] text-m3-on-surface-variant">
                  <Trash2 className="mt-0.5 h-3 w-3 shrink-0 opacity-65" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="truncate font-mono text-m3-on-surface">
                      {item.path.split('/').pop()}
                    </div>
                    <div className="leading-snug">{item.reason}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-m3-outline-variant/60 bg-m3-surface-low">
          <div className="flex items-start justify-between gap-4 border-b border-m3-outline-variant/60 px-5 py-3.5">
            <div className="min-w-0 flex-1">
              <div className="truncate font-mono text-xs font-medium text-m3-on-surface">
                {activeFile.path}
              </div>
              <p className="mt-0.5 text-xs text-m3-on-surface-variant">{activeFile.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-m3-outline-variant bg-m3-surface px-3.5 text-xs font-medium text-m3-on-surface transition-colors hover:bg-m3-surface-container"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-m3-primary" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy file
                </>
              )}
            </button>
          </div>

          <pre className="studio-scroll max-h-[680px] overflow-auto bg-[#0f1311] p-5 font-mono text-[12px] leading-relaxed text-[#e1e8e4]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
