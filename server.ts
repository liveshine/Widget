import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import dns from 'dns/promises';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  isSafeTargetUri,
  isSafeWebUrl,
  normalizeTargetUri,
  sanitizeOpenMode,
  sanitizeTargetActivity,
  sanitizeTargetPackage,
  type LinkMetadata,
  type WidgetSize,
} from './src/utils/widgetSchema.ts';
import {
  NOTHING_RESPONSE_SCHEMA,
  NOTHING_SYSTEM_INSTRUCTION,
  VALID_NOTHING_ARCHETYPES,
  VALID_NOTHING_PALETTES,
  sanitizeNothingAiWidget,
  type NothingArchetype,
  type NothingPaletteId,
} from './src/utils/nothingAiSchema.ts';
import {
  STUDIO_ASSIST_RESPONSE_SCHEMA,
  STUDIO_ASSIST_SYSTEM_INSTRUCTION,
  sanitizeMakerDoc,
} from './src/utils/makerSchema.ts';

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

// AI widget generation strictly uses NOTHING_RESPONSE_SCHEMA and NOTHING_SYSTEM_INSTRUCTION
// imported from ./src/utils/nothingAiSchema.ts (previous generic M3 workflow removed).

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
  const rawArchetypeHint = typeof body.archetypeHint === 'string' ? body.archetypeHint.trim().toLowerCase() : 'auto';
  const archetypeHint: NothingArchetype | 'auto' = VALID_NOTHING_ARCHETYPES.has(rawArchetypeHint as NothingArchetype)
    ? (rawArchetypeHint as NothingArchetype)
    : 'auto';
  const rawPaletteHint = typeof body.paletteHint === 'string' ? body.paletteHint.trim().toLowerCase() : 'auto';
  const paletteHint: NothingPaletteId | 'auto' = VALID_NOTHING_PALETTES.has(rawPaletteHint as NothingPaletteId)
    ? (rawPaletteHint as NothingPaletteId)
    : 'auto';
  const sizePreset = (
    ['1x1', '2x1', '2x2', '3x2', '4x2', '4x3'].includes(body.sizePreset) ? body.sizePreset : undefined
  ) as WidgetSize | undefined;
  const requestedOpenMode = ['auto', 'browser', 'app'].includes(body.openMode)
    ? sanitizeOpenMode(body.openMode)
    : undefined;
  const targetPackage = sanitizeTargetPackage(body.targetPackage);
  const targetAppName =
    typeof body.targetAppName === 'string' ? body.targetAppName.trim().slice(0, 48) : '';
  const targetActivity = sanitizeTargetActivity(body.targetActivity);
  const targetShortcutLabel =
    typeof body.targetShortcutLabel === 'string' ? body.targetShortcutLabel.trim().slice(0, 48) : '';
  const model = resolveModel(body.model);
  const rawEffort = typeof body.effort === 'string' ? body.effort.trim().toLowerCase() : 'auto';
  const effort = ALLOWED_EFFORTS.has(rawEffort) ? rawEffort : 'auto';
  const providedMeta = body.pageMetadata && typeof body.pageMetadata === 'object' ? body.pageMetadata : null;

  if (rawInputUrl && !isSafeTargetUri(rawUrl)) {
    res.status(400).json({ error: 'Enter a valid web link (https://…) or app deep link.' });
    return;
  }
  if (!instruction && !rawUrl && !targetPackage && !targetActivity) {
    res.status(400).json({ error: 'Describe the Nothing OS widget you want, paste a link, or choose an app.' });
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
        metadata.title = targetAppName || 'Link';
      }
    }
  } else if (rawUrl && !metadata.title) {
    metadata.title = targetShortcutLabel || targetAppName || rawUrl.split(':')[0] || 'Shortcut';
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const prompt = [
    `Today's date (YYYY-MM-DD): ${todayIso}`,
    `Archetype hint: ${archetypeHint} (${archetypeHint === 'auto' ? 'pick the best Nothing OS archetype for this request' : 'MUST use this exact archetype'})`,
    `Palette hint: ${paletteHint} (${paletteHint === 'auto' ? 'prefer obsidian, void, or chalk' : 'MUST use this exact palette'})`,
    sizePreset ? `Preferred size: ${sizePreset}` : 'Preferred size: match the chosen archetype default',
    `Source URL / deep link: ${metadata.url || '(none)'}`,
    `Requested open mode: ${requestedOpenMode ?? (targetPackage || targetActivity ? 'app' : 'auto')}`,
    `Target installed app: ${targetAppName || targetPackage || '(none)'}`,
    `Target in-app screen: ${targetShortcutLabel || targetActivity || '(default)'}`,
    `Fetched page title: ${metadata.title || '(none)'}`,
    `Fetched page description: ${metadata.description || '(none)'}`,
    `User request: ${instruction || (metadata.url ? 'Design a clean Nothing OS widget for this link.' : `Design a Nothing OS launcher widget for ${targetShortcutLabel || targetAppName || targetPackage}.`)}`,
    'Return ONLY a strict Nothing OS widget matching NOTHING_RESPONSE_SCHEMA. Never output gibberish or unrelated blocks.',
  ].join('\n');

  try {
    const ai = getAiClient();
    const runModel = async (targetModel: string) =>
      Promise.race([
        ai.interactions.create({
          model: targetModel,
          input: prompt,
          system_instruction: NOTHING_SYSTEM_INSTRUCTION,
          store: false,
          ...(effort !== 'auto'
            ? { generation_config: { thinking_level: effort as 'minimal' | 'low' | 'medium' | 'high' } }
            : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: NOTHING_RESPONSE_SCHEMA,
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
    const design = sanitizeNothingAiWidget(parsed, {
      sourceUrl: metadata.url,
      archetypeHint,
      paletteHint,
      sizePreset,
      openMode: requestedOpenMode,
      targetPackage,
      targetAppName,
      targetActivity,
      targetShortcutLabel,
    });

    res.json({ design, metadata });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate Nothing OS widget.';
    const status = message.includes('GEMINI_API_KEY')
      ? 500
      : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
        ? 429
        : 502;
    res.status(status).json({ error: message });
  }
});

app.post('/api/studio-assist', async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 700) : '';
  const model = resolveModel(body.model);
  const currentDoc = sanitizeMakerDoc(body.doc);

  if (!prompt) {
    res.status(400).json({ error: 'Type a question or describe what you want to change.' });
    return;
  }

  const inputText = [
    `User request: ${prompt}`,
    currentDoc ? `Current MakerDocument JSON:\n${JSON.stringify(currentDoc)}` : 'Current MakerDocument: (empty)',
    'Reply strictly with STUDIO_ASSIST_RESPONSE_SCHEMA JSON.',
  ].join('\n\n');

  try {
    const ai = getAiClient();
    const runModel = async (targetModel: string) =>
      Promise.race([
        ai.interactions.create({
          model: targetModel,
          input: inputText,
          system_instruction: STUDIO_ASSIST_SYSTEM_INSTRUCTION,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: STUDIO_ASSIST_RESPONSE_SCHEMA,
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

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'AI returned an empty reply. Try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      message?: unknown;
      tips?: unknown;
      shouldUpdate?: unknown;
      docJson?: unknown;
    };

    const message =
      typeof parsed.message === 'string' && parsed.message.trim()
        ? parsed.message.trim().slice(0, 500)
        : 'Here is an updated design suggestion for your widget.';
    const tips = Array.isArray(parsed.tips)
      ? parsed.tips
          .filter((t): t is string => typeof t === 'string' && Boolean(t.trim()))
          .map((t) => t.trim().slice(0, 140))
          .slice(0, 3)
      : [];

    let suggestedDoc = null;
    if (parsed.shouldUpdate && typeof parsed.docJson === 'string' && parsed.docJson.trim()) {
      try {
        suggestedDoc = sanitizeMakerDoc(JSON.parse(parsed.docJson));
      } catch {
        suggestedDoc = null;
      }
    }

    res.json({ message, tips, suggestedDoc });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Assistant request failed.';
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
