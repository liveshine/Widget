import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import dns from 'dns/promises';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  sanitizeWidgetDesign,
  isSafeTargetUri,
  isSafeWebUrl,
  normalizeTargetUri,
  sanitizeOpenMode,
  sanitizeTargetActivity,
  sanitizeTargetPackage,
  SUPPORTED_KINDS,
  type ColorMode,
  type LayoutMode,
  type LinkMetadata,
  type SurfaceFinish,
  type VisualStyle,
  type WidgetSize,
} from './src/utils/widgetSchema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const VALID_LAYOUT_IDS: LayoutMode[] = [
  'editorial-stack',
  'split-hero',
  'bento-mosaic',
  'poster-card',
  'compact-bar',
];

const VALID_FINISH_IDS: SurfaceFinish[] = [
  'layered-bento',
  'frosted-glass',
  'obsidian-bold',
  'dot-matrix',
  'editorial-paper',
  'matte-tonal',
];

const BLOCK_TYPE_IDS = [
  'hero_stat',
  'countdown',
  'ring_gauge',
  'bar_meter',
  'streak_dots',
  'checklist',
  'sparkline',
  'live_clock',
  'flashcard',
  'action_tiles',
  'media_card',
  'quote_note',
];

const WIDGET_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    kind: {
      type: 'string',
      enum: SUPPORTED_KINDS,
      description: 'Primary semantic fallback category matching the top block.',
    },
    layoutMode: {
      type: 'string',
      enum: VALID_LAYOUT_IDS,
      description: 'Distinct structural arrangement for composing blocks.',
    },
    surfaceFinish: {
      type: 'string',
      enum: VALID_FINISH_IDS,
      description: 'Tactile Material surface treatment.',
    },
    visualStyle: {
      type: 'string',
      enum: ['bento', 'glass', 'bold', 'minimal'],
      description: 'Legacy visual style pairing matching surfaceFinish.',
    },
    openMode: {
      type: 'string',
      enum: ['auto', 'browser', 'app'],
      description: 'How tapping the widget opens its link or app: "browser" forces web URLs into default browser, "app" opens inside an installed app, "auto" lets Android decide.',
    },
    eyebrow: {
      type: 'string',
      description: 'Short 1-3 word kicker (max 28 chars). Empty string if unnecessary.',
    },
    title: {
      type: 'string',
      description: 'Concise, scannable primary headline (max 46 chars).',
    },
    subtitle: {
      type: 'string',
      description: 'One calm supporting line with high information value (max 96 chars).',
    },
    metricValue: {
      type: 'string',
      description: 'Short summary value when helpful (e.g. "24°C", "5/8", "18d left"). Otherwise empty.',
    },
    metricLabel: {
      type: 'string',
      description: 'Short descriptor paired with metricValue (max 42 chars).',
    },
    progressPercent: {
      type: 'integer',
      description: '0-100 integer if gauge/checklist progress exists; 0 otherwise.',
    },
    currentValue: {
      type: 'integer',
      description: 'Current numeric count for ring_gauge / bar_meter widgets.',
    },
    targetValue: {
      type: 'integer',
      description: 'Target goal count for ring_gauge / bar_meter widgets.',
    },
    stepSize: {
      type: 'integer',
      description: 'Step increment for -/+ buttons (e.g. 1 for habits, 20 for pages).',
    },
    liveSource: {
      type: 'string',
      enum: ['none', 'weather', 'crypto', 'fx', 'quote'],
      description: 'Live no-key public feed when user asks for weather, BTC crypto, EUR/USD exchange rate, or daily quote. Otherwise none.',
    },
    liveCity: {
      type: 'string',
      description: 'City name when liveSource is weather (e.g. "Kyoto", "London").',
    },
    items: {
      type: 'array',
      items: { type: 'string' },
      description: 'Mirror checklist strings when a checklist block is included.',
    },
    actions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short action button label (max 20 chars).' },
          url: { type: 'string', description: 'Exact URL copied from allowed URLs.' },
        },
        required: ['label', 'url'],
      },
      description: 'Quick-link Bento tiles using ONLY the exact allowed URLs.',
    },
    buttonLabel: {
      type: 'string',
      description: 'Clear verb label for primary action (max 16 chars, e.g. "Resume", "Open").',
    },
    backgroundColor: {
      type: 'string',
      description: 'Rich, tasteful surface hex (#RRGGBB). Avoid generic dark slate repeats — vary warmth, ink, sage, paper cream, plum, or espresso based on subject.',
    },
    textColor: {
      type: 'string',
      description: 'High-contrast foreground ink hex (#RRGGBB), >= 4.5:1 against backgroundColor.',
    },
    accentColor: {
      type: 'string',
      description: 'Harmonious Material 3 accent hex (#RRGGBB), >= 3:1 against backgroundColor.',
    },
    imageUrl: {
      type: 'string',
      description: 'Use the provided preview image URL verbatim or empty string. Never invent URLs.',
    },
    blocks: {
      type: 'array',
      description: '1 to 3 bespoke composable WidgetBlock units forming this unique widget.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Short snake_case unique block ID (e.g. "trip_countdown", "water_ring", "pack_list").' },
          type: { type: 'string', enum: BLOCK_TYPE_IDS, description: 'Block primitive type.' },
          label: { type: 'string', description: 'Block heading or descriptor (max 48 chars).' },
          value: { type: 'string', description: 'hero_stat value string (max 20 chars).' },
          caption: { type: 'string', description: 'hero_stat secondary caption (max 64 chars).' },
          trend: { type: 'string', enum: ['up', 'down', 'flat'], description: 'hero_stat trend direction.' },
          eventTitle: { type: 'string', description: 'countdown event headline (max 56 chars).' },
          targetDate: { type: 'string', description: 'countdown YYYY-MM-DD future date.' },
          note: { type: 'string', description: 'countdown short flight/location note (max 64 chars).' },
          current: { type: 'integer', description: 'ring_gauge / bar_meter starting count.' },
          target: { type: 'integer', description: 'ring_gauge / bar_meter target count.' },
          step: { type: 'integer', description: 'ring_gauge / bar_meter +/- increment.' },
          unit: { type: 'string', description: 'ring_gauge / bar_meter unit label (e.g. "glasses", "pages").' },
          segments: { type: 'integer', description: 'bar_meter visual segment count (4-10, 0 for smooth bar).' },
          days: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                done: { type: 'boolean' },
              },
              required: ['label', 'done'],
            },
            description: 'streak_dots 5-7 day dots.',
          },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string' },
                done: { type: 'boolean' },
              },
              required: ['text', 'done'],
            },
            description: 'checklist 2-5 actionable checkable items.',
          },
          points: {
            type: 'array',
            items: { type: 'integer' },
            description: 'sparkline 5-8 integer trend points.',
          },
          cityLabel: { type: 'string', description: 'live_clock city/zone name (e.g. "Tokyo").' },
          offsetMinutes: { type: 'integer', description: 'live_clock UTC offset in minutes (e.g. 540 for Tokyo, -420 for SF, 0 for local).' },
          badgeText: { type: 'string', description: 'live_clock status pill (e.g. "Deep work").' },
          entries: {
            type: 'array',
            items: { type: 'string' },
            description: 'flashcard 3-6 concise entries/cards to cycle through on tap.',
          },
          activeIndex: { type: 'integer', description: 'flashcard starting index (usually 0).' },
          ctaLabel: { type: 'string', description: 'flashcard cycle button label (e.g. "Next phrase").' },
          tiles: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                url: { type: 'string' },
                targetPackage: { type: 'string' },
                targetActivity: { type: 'string' },
              },
              required: ['label', 'url'],
            },
            description: 'action_tiles 1-4 quick-launch pills using exact allowed URLs or targetPackage/targetActivity.',
          },
          subtitle: { type: 'string', description: 'media_card subtitle/artist (max 96 chars).' },
          badge: { type: 'string', description: 'media_card status chip (max 24 chars).' },
          text: { type: 'string', description: 'quote_note body copy (max 180 chars).' },
          author: { type: 'string', description: 'quote_note footer or author (max 48 chars).' },
        },
        required: ['id', 'type'],
      },
    },
    customProps: {
      type: 'array',
      description: '3 to 6 strictly widget-specific customization entries bound to real block fields (NEVER generic showEyebrow/showSubtitle/density boilerplate).',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string', description: 'Unique camelCase key specific to this widget (e.g. "tripDate", "packingList", "vocabDeck").' },
          label: { type: 'string', description: 'Friendly specific label shown in Library editor (max 36 chars).' },
          type: { type: 'string', enum: ['text', 'multiline', 'date', 'number', 'toggle', 'choice', 'color'], description: 'Input control type.' },
          value: { type: 'string', description: 'Initial value (YYYY-MM-DD for date, newline-separated for multiline, digits for number).' },
          options: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 5 choices when type is "choice"; empty array otherwise.',
          },
          field: {
            type: 'string',
            description: 'Widget-level binding target (liveCity, url, openMode, buttonLabel, title, subtitle) when not bound to a block; otherwise empty string.',
          },
          blockId: {
            type: 'string',
            description: 'Exact matching id from blocks[] when editing a specific block field; empty string otherwise.',
          },
          propKey: {
            type: 'string',
            description: 'Exact block property key when blockId is set: eventTitle, targetDate, note, target, current, step, unit, label, value, caption, text, author, subtitle, badge, ctaLabel, cityLabel, offsetMinutes, badgeText, dayLabelsText, itemsText, entriesText, tilesText; empty string otherwise.',
          },
        },
        required: ['key', 'label', 'type', 'value', 'options', 'field', 'blockId', 'propKey'],
      },
    },
    designNotes: {
      type: 'string',
      description: 'One concise sentence explaining what blocks make this widget special (max 140 chars).',
    },
  },
  required: [
    'kind',
    'layoutMode',
    'surfaceFinish',
    'visualStyle',
    'openMode',
    'eyebrow',
    'title',
    'subtitle',
    'metricValue',
    'metricLabel',
    'progressPercent',
    'currentValue',
    'targetValue',
    'stepSize',
    'liveSource',
    'liveCity',
    'items',
    'actions',
    'buttonLabel',
    'backgroundColor',
    'textColor',
    'accentColor',
    'imageUrl',
    'blocks',
    'customProps',
    'designNotes',
  ],
};

const SYSTEM_INSTRUCTION = `You are a bespoke Android 15 Material 3 widget architect.
Instead of forcing requests into cookie-cutter templates, compose each widget from 1 to 3 distinct interactive blocks arranged in the layoutMode and rendered in the surfaceFinish that best fits the user's idea.

Available Block Types (compose 1–3 synergistic blocks in blocks[]):
- "countdown": live date countdown (eventTitle, targetDate "YYYY-MM-DD", note) — great with checklist or quote_note.
- "ring_gauge": circular tap-interactive counter with -/+ controls (label, current, target, step, unit).
- "bar_meter": segmented or smooth horizontal meter with -/+ controls (label, current, target, step, unit, segments).
- "streak_dots": tappable 5–7 day habit dot strip (label, days: [{label, done}]).
- "checklist": interactive home-screen checkable rows (label, items: [{text, done}]).
- "flashcard": interactive tap-to-cycle card deck (label, entries: string[], activeIndex: 0, ctaLabel).
- "live_clock": real ticking clock with timezone offset (cityLabel, offsetMinutes, badgeText) — include 2 live_clock blocks for world/dual-timezone clocks!
- "hero_stat": bold focal readout (label, value, caption, trend: up|down|flat) — pair with sparkline for weather/crypto/metrics.
- "sparkline": compact numeric curve (label, points: 5–8 ints).
- "action_tiles": 1–4 quick-launch shortcut pills (label, tiles: [{label, url}] copied verbatim from allowed URLs).
- "media_card": artwork/poster focus card for playlists, links, or installed app shortcuts (label, subtitle, badge).
- "quote_note": editorial quote, rule, or study note (text, author).

Layout & Surface Diversity (NEVER repeat the same dark green look):
- layoutMode:
  * "editorial-stack" — calm vertical flow (countdown + packing checklist, reading quote + meter)
  * "split-hero" — left hero stat/clock/countdown, right companion block (sparkline, 2nd clock, bar meter)
  * "bento-mosaic" — playful side-by-side interactive pods (ring_gauge + streak_dots, tiles + stat)
  * "poster-card" — expressive hero artwork or flashcard stage + concise kicker
  * "compact-bar" — sleek glanceable single-band shortcut or bar meter
- surfaceFinish:
  * "editorial-paper" — warm ivory/cream paper card (#F5EFE6 or #FBF7F0 with deep espresso ink #1E1B16) for reading, journals, trips
  * "frosted-glass" — translucent sky/midnight glaze for live weather, playlists, ambient dashboards
  * "obsidian-bold" — high-contrast ink & vivid neon/lavender/amber accent for flashcards, launch pads, night focus
  * "dot-matrix" — Nothing OS inspired tactile perforation dot-matrix surface: deep obsidian (#111113, text #F5F5F4) or clean daylight chalk (#F2F2F0, text #121214) paired with signal red (#D71921) or bright focal accent, monospace uppercase kicker, and segmented counters
  * "layered-bento" — elevated tactile Material tones with soft nested pods
  * "matte-tonal" — ultra-calm monochrome stone/sage/indigo M3 surface

Playlist & Link Launcher Rules:
- For video/audio playlists, articles, or websites (e.g. YouTube playlists), use ONLY the real provided Page title, Page description, and Preview image URL inside a "media_card" (label, subtitle, badge like "PLAYLIST") paired with an "action_tiles" direct launcher (e.g. label "Open Playlist", url copied verbatim from Source URL, openMode: "browser").
- NEVER invent fake lecture counts (e.g. "6/30 lectures"), fake watch progress, or fake chapter checklists unless the user explicitly provides those numbers.

Strict Zero-Hallucination & Grounding Rules:
- NEVER invent fake device telemetry or fake static status in hero_stat (e.g. NEVER output "Connected", "Home 5GHz Wi-Fi active", "85% battery", or "3 unread"). App/Settings launcher widgets must use "action_tiles" or "media_card" ONLY — NEVER fake hero_stat blocks.
- For dual/world timezone clocks, use strictly "live_clock" blocks (e.g. 2 live_clock blocks). Do NOT staple unrelated habit counters, focus meters, or stats onto a clock widget.
- NEVER invent fake exam dates, test center names, or trivia flashcards when the user did not supply them.
- Keep copy direct, real, and useful — no filler buzzwords or nonsensical paired blocks.

STRICT Widget-Specific Customization Rules (customProps[]):
- Generate 2 to 6 customProps tailored EXCLUSIVELY to THIS widget's content and blocks so users edit the real entries without calling AI again.
- NEVER output generic boilerplate like showEyebrow, showSubtitle, density, cornerStyle, or visualStyle.
- ALWAYS bind block-specific controls using blockId (matching blocks[i].id) and propKey:
  * countdown -> eventTitle (text), targetDate (type "date", YYYY-MM-DD), note (text)
  * checklist -> itemsText (type "multiline", newline-separated items)
  * flashcard -> entriesText (type "multiline", newline-separated cards), ctaLabel (text)
  * ring_gauge / bar_meter -> target (number), step (number), unit (text)
  * streak_dots -> dayLabelsText (text, comma-separated labels like "M, T, W, T, F, S, S")
  * live_clock -> cityLabel (text), offsetMinutes (number), badgeText (text)
  * hero_stat (weather) -> liveCity (field: "liveCity", type "text") and caption (propKey: "caption")
  * hero_stat (manual) -> value (text), caption (text)
  * quote_note -> text (multiline), author (text)
  * media_card -> label (text), subtitle (text)
  * action_tiles -> tilesText (multiline "Label | URL" per line)

Safety & Accuracy Rules:
- Respect openMode: "browser" forces https/http links (like YouTube playlists) into default browser; "app" opens inside installed app/deep link; "auto" lets Android decide.
- Live sources: set liveSource ("weather", "crypto", "fx", "quote") + liveCity only if the user explicitly wants live updating feeds.
- For live_clock, NEVER hardcode fake time numbers inside text fields.
- Action/tile URLs MUST come verbatim from the provided Source URL or URLs in the user prompt. NEVER invent content://, file://, or intent: URLs; if an action tile triggers the widget's configured installed app/screen, leave its url empty "".
- Countdown targetDate MUST be strictly after Today's date (YYYY-MM-DD).
- Ensure WCAG AA contrast: textColor >= 4.5:1 and accentColor >= 3.0:1 vs backgroundColor.
- Use natural Sentence or Title Case.`;

function isPrivateOrBlockedIp(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    if (normalized.startsWith('fe80')) return true;
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrBlockedIp(normalized.slice(7));
    }
  }
  return false;
}

async function assertPublicHttpUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are supported.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Local or internal hostnames cannot be fetched.');
  }
  if (net.isIP(hostname) && isPrivateOrBlockedIp(hostname)) {
    throw new Error('Private or loopback IP addresses cannot be fetched.');
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records.length) {
    throw new Error('Could not resolve hostname.');
  }
  for (const record of records) {
    if (isPrivateOrBlockedIp(record.address)) {
      throw new Error('Target resolves to a restricted network address.');
    }
  }
  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html: string, key: string): string {
  const tagRegex = /<meta\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(html)) !== null) {
    const raw = match[0];
    const nameMatch = raw.match(/(?:name|property)\s*=\s*["']([^"']+)["']/i);
    if (!nameMatch || nameMatch[1].toLowerCase() !== key.toLowerCase()) continue;
    const contentMatch = raw.match(/content\s*=\s*["']([^"']*)["']/i);
    if (contentMatch) return decodeHtmlEntities(contentMatch[1]);
  }
  return '';
}

function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return '';
  return decodeHtmlEntities(match[1].replace(/<[^>]+>/g, ''));
}

async function tryYoutubeOEmbed(parsedUrl: URL, originalUrl: string): Promise<LinkMetadata | null> {
  const host = parsedUrl.hostname.toLowerCase();
  const isYoutube =
    host === 'youtube.com' ||
    host.endsWith('.youtube.com') ||
    host === 'youtu.be';
  if (!isYoutube) return null;

  const canonical = new URL(parsedUrl.toString());
  if (canonical.hostname.toLowerCase() === 'm.youtube.com') {
    canonical.hostname = 'www.youtube.com';
  }
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(canonical.toString())}&format=json`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(oembedUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: unknown;
      author_name?: unknown;
      thumbnail_url?: unknown;
    };
    const title = typeof data.title === 'string' ? decodeHtmlEntities(data.title).slice(0, 100) : '';
    const author = typeof data.author_name === 'string' ? decodeHtmlEntities(data.author_name) : '';
    const rawThumb = typeof data.thumbnail_url === 'string' ? data.thumbnail_url.trim() : '';
    const imageUrl = rawThumb && isSafeWebUrl(rawThumb) ? rawThumb : '';
    if (!title && !imageUrl) return null;
    return {
      url: originalUrl,
      title: title || 'YouTube Playlist',
      description: author ? `By ${author}`.slice(0, 220) : 'YouTube playlist',
      imageUrl,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function safeFetchMetadata(rawUrl: string): Promise<LinkMetadata> {
  let currentUrl = await assertPublicHttpUrl(rawUrl);
  const ytMeta = await tryYoutubeOEmbed(currentUrl, rawUrl);
  if (ytMeta) return ytMeta;
  let redirects = 0;

  while (redirects < 4) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; WidgetStudioMetadata/1.0)',
          Accept: 'text/html,application/xhtml+xml',
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) break;
        const nextUrl = new URL(location, currentUrl);
        currentUrl = await assertPublicHttpUrl(nextUrl.toString());
        redirects++;
        continue;
      }

      const contentType = response.headers.get('content-type') || '';
      const fallbackTitle = currentUrl.hostname.replace(/^www\./, '');
      if (!response.ok || !contentType.includes('text/html')) {
        return { url: currentUrl.toString(), title: fallbackTitle, description: '', imageUrl: '' };
      }

      const reader = response.body?.getReader();
      if (!reader) {
        return { url: currentUrl.toString(), title: fallbackTitle, description: '', imageUrl: '' };
      }

      const decoder = new TextDecoder('utf-8');
      let html = '';
      let bytesRead = 0;
      const maxBytes = 400_000;
      while (bytesRead < maxBytes) {
        const { value, done } = await reader.read();
        if (done) break;
        bytesRead += value.byteLength;
        html += decoder.decode(value, { stream: true });
      }
      await reader.cancel().catch(() => {});

      const title = (extractMeta(html, 'og:title') || extractTitle(html) || fallbackTitle).slice(0, 100);
      const description = (
        extractMeta(html, 'og:description') || extractMeta(html, 'description')
      ).slice(0, 220);
      const rawImg = extractMeta(html, 'og:image') || extractMeta(html, 'twitter:image');
      let imageUrl = '';
      if (rawImg) {
        try {
          const resolved = new URL(rawImg, currentUrl).toString();
          if (isSafeWebUrl(resolved)) imageUrl = resolved;
        } catch {
          imageUrl = '';
        }
      }
      return { url: currentUrl.toString(), title, description, imageUrl };
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    url: currentUrl.toString(),
    title: currentUrl.hostname.replace(/^www\./, ''),
    description: '',
    imageUrl: '',
  };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/fetch-link-meta', async (req: Request, res: Response) => {
  const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!url || !isSafeWebUrl(url)) {
    res.status(400).json({ error: 'Please provide a valid http or https URL.' });
    return;
  }
  try {
    const metadata = await safeFetchMetadata(url);
    res.json({ metadata });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to fetch link metadata.';
    res.status(400).json({ error: message });
  }
});

const ALLOWED_MODELS = new Set(['gemini-helium', 'gemini-3.5-flash-lite']);
const ALLOWED_EFFORTS = new Set(['minimal', 'low', 'medium', 'high']);

function resolveModel(raw: unknown): string {
  return typeof raw === 'string' && ALLOWED_MODELS.has(raw) ? raw : 'gemini-3.5-flash-lite';
}

function wmoCondition(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code === 1 || code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code >= 45 && code <= 48) return 'Foggy';
  if (code >= 51 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Showers';
  if (code >= 95) return 'Storm';
  return 'Live';
}

function formatNowShort(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'WidgetStudioLiveFeed/1.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

app.get('/api/live-feed', async (req: Request, res: Response) => {
  const source = typeof req.query.source === 'string' ? req.query.source.trim().toLowerCase() : '';
  const city = (typeof req.query.city === 'string' ? req.query.city.trim() : 'London').slice(0, 48) || 'London';
  const updated = formatNowShort();

  try {
    if (source === 'weather') {
      const geo = await fetchJsonWithTimeout(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );
      const first = Array.isArray(geo?.results) ? geo.results[0] : null;
      if (!first) {
        res.status(404).json({ error: `City not found: ${city}` });
        return;
      }
      const lat = Number(first.latitude);
      const lon = Number(first.longitude);
      const labelName = String(first.name || city).slice(0, 40);
      const data = await fetchJsonWithTimeout(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&hourly=temperature_2m&forecast_days=1`
      );
      const current = data?.current ?? {};
      const temp = Math.round(Number(current.temperature_2m ?? 0));
      const hum = Math.round(Number(current.relative_humidity_2m ?? 0));
      const code = Number(current.weather_code ?? 0);
      const hourlyTemps: unknown[] = Array.isArray(data?.hourly?.temperature_2m)
        ? data.hourly.temperature_2m
        : [];
      const step = Math.max(1, Math.floor(hourlyTemps.length / 7));
      const sparkline: number[] = [];
      for (let i = 0; i < hourlyTemps.length && sparkline.length < 7; i += step) {
        const val = Number(hourlyTemps[i]);
        if (Number.isFinite(val)) sparkline.push(Math.round(val));
      }
      res.json({
        patch: {
          eyebrow: 'Live weather',
          title: labelName,
          metricValue: `${temp}°C`,
          metricLabel: `${wmoCondition(code)} · ${hum}% hum`,
          subtitle: `Synced ${updated} · Open-Meteo`,
          sparkline,
          lastUpdated: updated,
          liveCity: labelName,
          url: 'https://open-meteo.com',
        },
      });
      return;
    }

    if (source === 'crypto') {
      const data = await fetchJsonWithTimeout(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true'
      );
      const btc = data?.bitcoin ?? {};
      const price = Math.round(Number(btc.usd ?? 0));
      const change = Number(btc.usd_24h_change ?? 0);
      const sign = change >= 0 ? '+' : '';
      const sparkBase = [94, 96, 95, 97, 98, 99, 100];
      const sparkline = change >= 0 ? sparkBase : [...sparkBase].reverse();
      res.json({
        patch: {
          eyebrow: 'Live market',
          title: 'Bitcoin (BTC)',
          metricValue: `$${price.toLocaleString('en-US')}`,
          metricLabel: `${sign}${change.toFixed(1)}% 24h`,
          subtitle: `Synced ${updated} · CoinGecko`,
          sparkline,
          lastUpdated: updated,
          url: 'https://www.coingecko.com',
        },
      });
      return;
    }

    if (source === 'fx') {
      const data = await fetchJsonWithTimeout(
        'https://api.frankfurter.app/latest?from=EUR&to=USD'
      );
      const rate = Number(data?.rates?.USD ?? 0);
      const dateStr = String(data?.date ?? updated);
      res.json({
        patch: {
          eyebrow: 'Live FX',
          title: 'EUR / USD',
          metricValue: rate.toFixed(4),
          metricLabel: `ECB rate · ${dateStr}`,
          subtitle: `Synced ${updated} · Frankfurter`,
          sparkline: [106, 107, 106, 108, 109, 108, Math.round(rate * 100)],
          lastUpdated: updated,
          url: 'https://www.frankfurter.app',
        },
      });
      return;
    }

    if (source === 'quote') {
      const arr = await fetchJsonWithTimeout('https://zenquotes.io/api/today');
      const first = Array.isArray(arr) ? arr[0] : null;
      const quote = String(first?.q ?? 'Small daily steps build lasting momentum.').slice(0, 96);
      const author = String(first?.a ?? 'Daily note').slice(0, 40);
      res.json({
        patch: {
          eyebrow: 'Daily quote',
          title: author,
          subtitle: quote,
          metricValue: '',
          metricLabel: `Synced ${updated}`,
          lastUpdated: updated,
          url: 'https://zenquotes.io',
        },
      });
      return;
    }

    res.status(400).json({ error: 'Unsupported live source. Use weather, crypto, fx, or quote.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Live feed request failed.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/check-connection', async (req: Request, res: Response) => {
  const model = resolveModel(req.body?.model);
  try {
    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model,
      input: 'Reply with OK.',
      store: false,
    });
    const text = interaction.output_text?.trim() || '';
    if (!text) {
      res.status(502).json({ ok: false, error: 'Gemini returned an empty reply.' });
      return;
    }
    res.json({ ok: true, model });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Connection failed.';
    res.status(message.includes('GEMINI_API_KEY') ? 500 : 502).json({
      ok: false,
      error: message,
    });
  }
});

app.post('/api/generate-widget', async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const rawInputUrl = typeof body.url === 'string' ? body.url.trim() : '';
  const rawUrl = rawInputUrl ? normalizeTargetUri(rawInputUrl) : '';
  const instruction = typeof body.instruction === 'string' ? body.instruction.trim().slice(0, 700) : '';
  const layoutHint = (
    typeof body.layoutHint === 'string' && VALID_LAYOUT_IDS.includes(body.layoutHint.trim().toLowerCase() as LayoutMode)
      ? body.layoutHint.trim().toLowerCase()
      : 'auto'
  ) as LayoutMode | 'auto';
  const finishHint = (
    typeof body.finishHint === 'string' && VALID_FINISH_IDS.includes(body.finishHint.trim().toLowerCase() as SurfaceFinish)
      ? body.finishHint.trim().toLowerCase()
      : 'auto'
  ) as SurfaceFinish | 'auto';
  const sizePreset = (
    ['2x1', '2x2', '4x2', '4x3'].includes(body.sizePreset) ? body.sizePreset : '4x2'
  ) as WidgetSize;
  const requestedStyle = ['bento', 'glass', 'bold', 'minimal'].includes(body.visualStyle)
    ? (body.visualStyle as VisualStyle)
    : undefined;
  const requestedOpenMode = ['auto', 'browser', 'app'].includes(body.openMode)
    ? sanitizeOpenMode(body.openMode)
    : undefined;
  const targetPackage = sanitizeTargetPackage(body.targetPackage);
  const targetAppName =
    typeof body.targetAppName === 'string' ? body.targetAppName.trim().slice(0, 48) : '';
  const targetActivity = sanitizeTargetActivity(body.targetActivity);
  const targetShortcutLabel =
    typeof body.targetShortcutLabel === 'string' ? body.targetShortcutLabel.trim().slice(0, 48) : '';
  const colorMode = (
    ['dynamic', 'ai', 'custom'].includes(body.colorMode) ? body.colorMode : 'dynamic'
  ) as ColorMode;
  const darkTheme = Boolean(body.darkTheme);
  const seedColor = typeof body.seedColor === 'string' ? body.seedColor : '#4A7C64';
  const model = resolveModel(body.model);
  const rawEffort = typeof body.effort === 'string' ? body.effort.trim().toLowerCase() : 'auto';
  const effort = ALLOWED_EFFORTS.has(rawEffort) ? rawEffort : 'auto';
  const providedMeta = body.pageMetadata && typeof body.pageMetadata === 'object' ? body.pageMetadata : null;

  if (rawInputUrl && !isSafeTargetUri(rawUrl)) {
    res.status(400).json({ error: 'Enter a valid web link (https://…) or app deep link.' });
    return;
  }
  if (!instruction && !rawUrl && !targetPackage && !targetActivity) {
    res.status(400).json({ error: 'Describe the widget you want, paste a link, or choose an app.' });
    return;
  }

  let metadata: LinkMetadata = {
    url: rawUrl,
    title:
      typeof providedMeta?.title === 'string'
        ? providedMeta.title.slice(0, 100)
        : targetShortcutLabel || targetAppName || '',
    description: typeof providedMeta?.description === 'string' ? providedMeta.description.slice(0, 220) : '',
    imageUrl:
      typeof providedMeta?.imageUrl === 'string' && isSafeWebUrl(providedMeta.imageUrl)
        ? providedMeta.imageUrl
        : '',
  };

  if (rawUrl && isSafeWebUrl(rawUrl) && !metadata.title) {
    try {
      metadata = await safeFetchMetadata(rawUrl);
    } catch {
      try {
        metadata.title = new URL(rawUrl).hostname.replace(/^www\./, '');
      } catch {
        metadata.title = targetAppName || 'Widget';
      }
    }
  } else if (rawUrl && !metadata.title) {
    metadata.title = targetShortcutLabel || targetAppName || rawUrl.split(':')[0] || 'App shortcut';
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const prompt = [
    `Today's date (YYYY-MM-DD): ${todayIso}`,
    `Layout hint: ${layoutHint} (${layoutHint === 'auto' ? 'choose the freshest arrangement' : 'use this exact layoutMode'})`,
    `Surface finish hint: ${finishHint} (${finishHint === 'auto' ? 'choose the finish that matches mood' : 'use this exact surfaceFinish'})`,
    `Target Android widget size: ${sizePreset} grid cells`,
    `Color mode: ${colorMode} (system theme is ${darkTheme ? 'dark' : 'light'}, wallpaper seed ${seedColor})`,
    `Source URL / deep link: ${metadata.url || '(none — app or standalone widget)'}`,
    `Requested open mode: ${requestedOpenMode ?? (targetPackage || targetActivity ? 'app' : 'auto')}`,
    `Target installed app: ${targetAppName || targetPackage || '(none)'}`,
    `Target in-app screen: ${targetShortcutLabel || targetActivity || '(default)'}`,
    `Page title: ${metadata.title || '(none)'}`,
    `Page description: ${metadata.description || '(none)'}`,
    `Preview image URL: ${metadata.imageUrl || '(none)'}`,
    `User request: ${instruction || (metadata.url ? 'Create a styled quick-launch widget for this link.' : `Create a styled launcher widget for ${targetShortcutLabel || targetAppName || targetPackage}.`)}`,
    'Compose 1–3 synergistic interactive blocks inside blocks[] and 3–6 strictly widget-specific customProps bound via blockId + propKey.',
    colorMode === 'dynamic'
      ? 'Also return harmonious tonal hex colors fitting the subject mood as fallbacks.'
      : 'Design a distinct, evocative palette (backgroundColor, textColor, accentColor) matching the subject mood.',
  ].join('\n');

  try {
    const ai = getAiClient();
    const runModel = async (targetModel: string) =>
      Promise.race([
        ai.interactions.create({
          model: targetModel,
          input: prompt,
          system_instruction: SYSTEM_INSTRUCTION,
          store: false,
          ...(effort !== 'auto'
            ? { generation_config: { thinking_level: effort as 'minimal' | 'low' | 'medium' | 'high' } }
            : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: WIDGET_RESPONSE_SCHEMA,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Request timed out')), 22000)
        ),
      ]);

    let interaction;
    try {
      interaction = await runModel(model);
    } catch (firstErr) {
      if (model !== 'gemini-3.5-flash-lite') {
        interaction = await runModel('gemini-3.5-flash-lite');
      } else {
        throw firstErr;
      }
    }

    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(outputText);
    const design = sanitizeWidgetDesign(parsed, {
      sourceUrl: metadata.url,
      instruction,
      fallbackImageUrl: metadata.imageUrl,
      layoutHint: layoutHint === 'auto' ? undefined : layoutHint,
      finishHint: finishHint === 'auto' ? undefined : finishHint,
      sizePreset,
      visualStyle: requestedStyle,
      openMode: requestedOpenMode,
      targetPackage,
      targetAppName,
      targetActivity,
      targetShortcutLabel,
      colorMode,
      createdByAi: true,
    });

    res.json({ design, metadata });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate widget design.';
    const status = message.includes('GEMINI_API_KEY')
      ? 500
      : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
        ? 429
        : 502;
    res.status(status).json({ error: message });
  }
});

async function start() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Widget Studio listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
