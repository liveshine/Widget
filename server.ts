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
  sanitizeTargetPackage,
  SUPPORTED_KINDS,
  type ColorMode,
  type LinkMetadata,
  type TemplateHint,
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

const WIDGET_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    kind: {
      type: 'string',
      enum: SUPPORTED_KINDS,
      description: 'The single best Material 3 widget template.',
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
      description: 'For metric widgets: crisp value with unit (e.g. "24.8 km"). Otherwise empty.',
    },
    metricLabel: {
      type: 'string',
      description: 'Short descriptor paired with metricValue or progressPercent (max 42 chars).',
    },
    progressPercent: {
      type: 'integer',
      description: '0-100 integer for progress widgets; 0 otherwise.',
    },
    currentValue: {
      type: 'integer',
      description: 'Current numeric count for interactive progress ring widgets (e.g. 5 for 5/8).',
    },
    targetValue: {
      type: 'integer',
      description: 'Target goal count for interactive progress ring widgets (e.g. 8 for 5/8, or 100 for %).',
    },
    stepSize: {
      type: 'integer',
      description: 'Step increment for −/+ buttons (e.g. 1 for small habits, 5 or 10 for percentages).',
    },
    visualStyle: {
      type: 'string',
      enum: ['bento', 'glass', 'bold', 'minimal'],
      description: 'Visual card treatment. Prefer bento for clean layered cards, glass for live weather/metrics, bold for shortcuts.',
    },
    liveSource: {
      type: 'string',
      enum: ['none', 'weather', 'crypto', 'fx', 'quote'],
      description: 'Live no-key public feed when user asks for weather, BTC crypto, EUR/USD exchange rate, or daily quote. Otherwise none.',
    },
    openMode: {
      type: 'string',
      enum: ['auto', 'browser', 'app'],
      description: 'How tapping the widget opens its link: "browser" forces web URLs into default browser, "app" opens inside an installed app, "auto" lets Android decide.',
    },
    items: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 5 concise items from user input for list/calendar templates.',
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
      description: 'Up to 4 quick-link Bento tiles using ONLY the exact allowed URLs.',
    },
    buttonLabel: {
      type: 'string',
      description: 'Clear verb label for primary action button (max 16 chars, e.g. "Resume", "Open").',
    },
    backgroundColor: {
      type: 'string',
      description: 'Rich, tasteful Material 3 tonal surface hex (#RRGGBB). Avoid harsh neon or pure #000000.',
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
    customProps: {
      type: 'array',
      description: '4 to 8 tailored customization controls so the user can edit this widget later in Library without calling AI again.',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string', description: 'Unique short camelCase key (e.g. "dailyGoal", "showEyebrow", "density", "accentColor").' },
          label: { type: 'string', description: 'Friendly human label shown in Library editor (max 28 chars).' },
          type: { type: 'string', enum: ['text', 'number', 'toggle', 'choice', 'color'], description: 'Control type.' },
          value: { type: 'string', description: 'Initial value encoded as string ("true"/"false" for toggle, #RRGGBB for color, digits for number).' },
          options: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 5 choices when type is "choice"; empty array otherwise.',
          },
          field: {
            type: 'string',
            description: 'Live binding target if mapped: title, subtitle, eyebrow, buttonLabel, metricValue, metricLabel, backgroundColor, textColor, accentColor, visualStyle, cornerStyle, sizePreset, liveCity, currentValue, targetValue, stepSize, showEyebrow, showSubtitle, density, openMode, url, or empty string.',
          },
        },
        required: ['key', 'label', 'type', 'value', 'options', 'field'],
      },
    },
    designNotes: {
      type: 'string',
      description: 'One concise sentence explaining the layout and tweak option (max 140 chars).',
    },
  },
  required: [
    'kind',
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
    'items',
    'actions',
    'buttonLabel',
    'backgroundColor',
    'textColor',
    'accentColor',
    'imageUrl',
    'customProps',
    'designNotes',
  ],
};

const SYSTEM_INSTRUCTION = `You are a senior Android Material 3 and Jetpack Glance widget designer.
Design crisp, layered Bento, interactive, and customizable Android 15 home-screen widgets.

Design & Aesthetic Principles:
- When a user supplies a destination link or installed app, set a crisp, useful widget (often "media", "image", "text", or "actions" if it is a playlist/link launcher, or whichever template matches their style request) so tapping the widget opens that exact link/app cleanly.
- Prefer the interactive templates when building trackers, checklists, clocks, calendars, live feeds, or shortcut grids.
- Respect openMode: "browser" forces https/http links (like m.youtube.com playlists) into the phone's default web browser; "app" opens inside the selected installed phone app; "auto" lets Android choose.
- Modular editable design: populate eyebrow, title, subtitle, buttonLabel, visualStyle, currentValue, targetValue, stepSize, liveSource, metricValue, metricLabel, and items cleanly so the user can tweak them manually without calling AI again.
- ALWAYS populate customProps with 4 to 8 thoughtful, widget-specific controls (include showEyebrow toggle, showSubtitle toggle, density choice ["cozy","compact"], accentColor color, plus widget-specific controls bound to field like targetValue, stepSize, liveCity, metricValue, metricLabel, buttonLabel, visualStyle, cornerStyle, or openMode) so users can customize everything later in Library with zero AI calls.
- Pick visualStyle deliberately: "bento" for habits/checklists/calendar, "glass" for weather/live feeds/media, "bold" for high-contrast shortcut hubs/playlists, "minimal" for quiet typography.
- Never fabricate live data, fake times, fake metrics, or made-up URLs. If the user asks for live weather, BTC/crypto, EUR/USD, or daily quote, set liveSource accordingly ("weather", "crypto", "fx", "quote").
- For clock widgets: leave time blank in text fields (the device renders live clock).
- For progress/habit widgets: set realistic currentValue, targetValue, stepSize (e.g. 5, 8, 1 for hydration), and matching progressPercent.
- For actions: copy URLs EXACTLY from the provided Source URL or URLs inside the user prompt. Never invent URLs.
- Guarantee WCAG AA contrast: textColor >= 4.5:1 against backgroundColor, accentColor >= 3.0:1 against backgroundColor.
- Use natural human casing (Sentence case or Title Case) — avoid ALL CAPS labels.`;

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

async function safeFetchMetadata(rawUrl: string): Promise<LinkMetadata> {
  let currentUrl = await assertPublicHttpUrl(rawUrl);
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
  return typeof raw === 'string' && ALLOWED_MODELS.has(raw) ? raw : 'gemini-helium';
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
  const templateHint = (
    typeof body.templateHint === 'string' ? body.templateHint.trim().toLowerCase() : 'auto'
  ) as TemplateHint;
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
  if (!instruction && !rawUrl && !targetPackage) {
    res.status(400).json({ error: 'Describe the widget you want, paste a link, or choose an app.' });
    return;
  }

  let metadata: LinkMetadata = {
    url: rawUrl,
    title: typeof providedMeta?.title === 'string' ? providedMeta.title.slice(0, 100) : targetAppName || '',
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
    metadata.title = targetAppName || rawUrl.split(':')[0] || 'App shortcut';
  }

  const prompt = [
    `Requested template: ${templateHint} (${templateHint === 'auto' ? 'choose the best fit' : 'use this exact template'})`,
    `Requested visual style: ${requestedStyle ?? 'auto (choose best fit)'}`,
    `Target Android widget size: ${sizePreset} grid cells`,
    `Color mode: ${colorMode} (system theme is ${darkTheme ? 'dark' : 'light'}, wallpaper seed ${seedColor})`,
    `Source URL / deep link: ${metadata.url || '(none — app or standalone widget)'}`,
    `Requested open mode: ${requestedOpenMode ?? (targetPackage ? 'app' : 'auto')}`,
    `Target installed app: ${targetAppName || targetPackage || '(default / any)'}`,
    `Page title: ${metadata.title || '(none)'}`,
    `Page description: ${metadata.description || '(none)'}`,
    `Preview image URL: ${metadata.imageUrl || '(none)'}`,
    `User request: ${instruction || (metadata.url ? 'Create a styled quick-launch widget for this link.' : `Create a styled launcher widget for ${targetAppName || targetPackage}.`)}`,
    colorMode === 'dynamic'
      ? 'The widget will render with Android Dynamic Color (GlanceTheme.colors). Still return harmonious tonal fallback hex colors matching the user mood and seed.'
      : 'Design a cohesive, bespoke Material 3 tonal palette (backgroundColor, textColor, accentColor) tailored to the subject and theme.',
  ].join('\n');

  try {
    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model,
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
    });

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
      requestedKind: templateHint,
      sizePreset,
      visualStyle: requestedStyle,
      openMode: requestedOpenMode,
      targetPackage,
      targetAppName,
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
