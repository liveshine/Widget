import { useState } from 'react';
import { Check, Loader2, Send, Wand2 } from 'lucide-react';
import { applyMakerPolishPreset, type MakerDocument } from '../../utils/makerSchema';
import { MakerWidgetRenderer } from './MakerWidgetRenderer';

interface AssistEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  tips?: string[];
  suggestedDoc?: MakerDocument | null;
  applied?: boolean;
  error?: boolean;
}

const QUICK_PROMPTS = [
  'Make it cleaner and better spaced',
  'Switch to Nothing dot-matrix style',
  'Add a live clock and today’s date',
  'Turn this into a study habit tracker',
  'How do I show live battery or time?',
];

const OFFLINE_POLISH_ACTIONS: {
  id: 'obsidian' | 'chalk' | 'void' | 'safe-padding' | 'center-all';
  label: string;
  hint: string;
}[] = [
  { id: 'obsidian', label: 'Obsidian', hint: 'Matte dark surface' },
  { id: 'chalk', label: 'Chalk', hint: 'Clean light card' },
  { id: 'void', label: 'Void Dots', hint: 'Pure black + dots' },
  { id: 'center-all', label: 'Center All', hint: 'Balance horizontally' },
  { id: 'safe-padding', label: 'Tidy Margins', hint: 'Keep inside bounds' },
];

export interface AskAiPanelProps {
  doc: MakerDocument;
  onApplyDoc: (next: MakerDocument, toastMsg: string) => void;
}

export function AskAiPanel({ doc, onApplyDoc }: AskAiPanelProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<AssistEntry[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'The editor works 100% offline. Use instant polish below, or ask AI to redesign this widget while watching it live.',
    },
  ]);

  const sendPrompt = async (rawPrompt: string) => {
    const prompt = rawPrompt.trim();
    if (!prompt || loading) return;
    setInput('');
    setEntries((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', text: prompt }]);
    setLoading(true);

    try {
      const res = await fetch('/api/studio-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, doc, model: 'gemini-3.5-flash-lite' }),
      });
      const data = (await res.json()) as {
        message?: string;
        tips?: string[];
        suggestedDoc?: MakerDocument | null;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Could not reach AI right now.');
      setEntries((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.message || 'Here is a fresh suggestion for your widget.',
          tips: data.tips,
          suggestedDoc: data.suggestedDoc ?? null,
        },
      ]);
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Network unavailable';
      setEntries((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          error: true,
          text: `AI helper is offline right now (${reason}). Keep editing offline or try an instant polish preset above.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleApplySuggestion = (entryId: string, nextDoc: MakerDocument) => {
    onApplyDoc(nextDoc, 'Applied AI design — press Undo anytime');
    setEntries((prev) => prev.map((e) => (e.id === entryId ? { ...e, applied: true } : e)));
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Instant offline polish */}
      <div className="shrink-0 border-b border-m3-outline-variant/45 px-4 py-3">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-m3-on-surface-variant">
          <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
          Instant offline polish
        </div>
        <div className="flex flex-wrap gap-1.5">
          {OFFLINE_POLISH_ACTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.hint}
              onClick={() =>
                onApplyDoc(applyMakerPolishPreset(doc, item.id), `Applied ${item.label}`)
              }
              className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface px-2.5 py-1.5 text-[11px] font-medium text-m3-on-surface transition-colors hover:border-[#D71921]/60 hover:bg-m3-surface-container"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat history */}
      <div className="studio-scroll flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[94%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                entry.role === 'user'
                  ? 'bg-m3-on-surface text-m3-surface'
                  : entry.error
                    ? 'border border-amber-500/40 bg-amber-500/10 text-m3-on-surface'
                    : 'border border-m3-outline-variant/50 bg-m3-surface text-m3-on-surface'
              }`}
            >
              <p>{entry.text}</p>
              {entry.tips && entry.tips.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-m3-outline-variant/40 pt-2 text-[11px] text-m3-on-surface-variant">
                  {entry.tips.map((tip, i) => (
                    <li key={i}>• {tip}</li>
                  ))}
                </ul>
              )}
            </div>

            {entry.suggestedDoc && (
              <div className="mt-2 w-full rounded-2xl border border-m3-outline-variant/60 bg-m3-surface p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-m3-on-surface">
                    {entry.suggestedDoc.title}
                  </span>
                  <span className="font-mono text-m3-on-surface-variant">
                    {entry.suggestedDoc.defaultSize}
                  </span>
                </div>
                <div className="flex items-center justify-center rounded-xl bg-[#141416] p-2.5">
                  <div
                    className="w-full"
                    style={{
                      maxWidth: entry.suggestedDoc.defaultSize === '2x1' ? '190px' : '256px',
                      height:
                        entry.suggestedDoc.defaultSize === '2x1'
                          ? '82px'
                          : entry.suggestedDoc.defaultSize === '2x2'
                            ? '140px'
                            : '126px',
                    }}
                  >
                    <MakerWidgetRenderer
                      doc={entry.suggestedDoc}
                      size={entry.suggestedDoc.defaultSize}
                      fillContainer
                      thumbnail
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={entry.applied}
                  onClick={() => handleApplySuggestion(entry.id, entry.suggestedDoc!)}
                  className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    entry.applied
                      ? 'bg-m3-surface-container text-m3-on-surface-variant'
                      : 'bg-[#D71921] text-white hover:opacity-95'
                  }`}
                >
                  {entry.applied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Applied
                    </>
                  ) : (
                    'Apply to canvas'
                  )}
                </button>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 rounded-2xl border border-m3-outline-variant/50 bg-m3-surface px-3 py-2 text-xs text-m3-on-surface-variant">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Designing suggestion…
          </div>
        )}

        {entries.length <= 2 && !loading && (
          <div className="pt-1">
            <p className="mb-1.5 text-[11px] font-medium text-m3-on-surface-variant">
              Try asking:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendPrompt(q)}
                  className="rounded-lg border border-m3-outline-variant/60 bg-m3-surface px-2.5 py-1.5 text-left text-[11px] text-m3-on-surface hover:bg-m3-surface-container"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Prompt bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="shrink-0 border-t border-m3-outline-variant/45 bg-m3-surface-low p-3"
      >
        <div className="flex items-center gap-2 rounded-xl border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-1.5 focus-within:border-[#D71921]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI to redesign or add data…"
            className="min-w-0 flex-1 bg-transparent text-xs text-m3-on-surface placeholder:text-m3-on-surface-variant focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message to AI helper"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D71921] text-white disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
