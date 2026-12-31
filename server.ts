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
  isSafeWebUrl,
  SUPPORTED_KINDS,
  type ColorMode,
  type LinkMetadata,
  type TemplateHint,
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
      description: 'Up to 3 quick-link buttons using ONLY the exact allowed URLs.',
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
    designNotes: {
      type: 'string',
      description: 'One concise sentence explaining the layout and tonal palette choice (max 140 chars).',
    },
  },
  required: [
    'kind',
    'eyebrow',
    'title',
    'subtitle',
    'metricValue',
    'metricLabel',
    'progressPercent',
    'items',
    'actions',
    'buttonLabel',
    'backgroundColor',
    'textColor',
    'accentColor',
    'imageUrl',
    'designNotes',
  ],
};

const SYSTEM_INSTRUCTION = `You are a senior Android Material 3 and Jetpack Glance widget designer.
Design calm, refined, glanceable, AND EASILY CUSTOMIZABLE home-screen widgets that look genuinely crafted for Android 15 / Material You.

Design & Aesthetic Principles:
- Modular editable design: populate eyebrow, title, subtitle, buttonLabel, and template-specific slots (progressPercent, metricValue, metricLabel, items) cleanly and independently so the user can edit any word, number, item, or color manually later without calling AI again.
- Concise hierarchy: every word earns its space. Titles fit cleanly in 1-2 lines; subtitles stay calm and informative.
- Use human, natural casing (Sentence case or Title Case) — avoid shouting ALL CAPS labels everywhere.
- Never fabricate live data, fake times, fake weather, fake battery, fake metrics, or made-up URLs.
- For clock widgets: leave time blank in text fields (the device renders live TextClock). Focus eyebrow/subtitle/title on calm context.
- For list/calendar widgets: include only facts explicitly provided by the user (or leave items empty if none were supplied).
- For progress/metric widgets: use only numbers supplied in the prompt; format units cleanly (e.g. "24.8 km", "68%").
- For actions: copy URLs EXACTLY from the provided Source URL or URLs typed inside the user instruction. Never invent URLs.
- Color harmony (for AI Palette mode and fallback): craft calm, tasteful Material 3 tonal surfaces (e.g. deep forest slate #1C2521 with soft sage #A7D4BD, warm espresso #261E1A with clay #E6A98F, twilight slate #1A1F2B with periwinkle #A8B6F0, or crisp sunlit alabaster #F4F1EC with deep ink #1C1A17 and terracotta #9F4C34). Never use generic #000000 + neon lime (#D8F500) unless the user specifically asks for it.
- Guarantee WCAG AA contrast: textColor >= 4.5:1 against backgroundColor, accentColor >= 3.0:1 against backgroundColor.
- buttonLabel should be a crisp human verb ("Resume", "Listen", "Read", "Open", "Check in") rather than generic "CLICK HERE".
- designNotes should mention one quick tweak the user can make manually (e.g. progress slider, color preset, or list items).`;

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
  const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
  const instruction = typeof body.instruction === 'string' ? body.instruction.trim().slice(0, 700) : '';
  const templateHint = (
    typeof body.templateHint === 'string' ? body.templateHint.trim().toLowerCase() : 'auto'
  ) as TemplateHint;
  const sizePreset = (
    ['2x1', '2x2', '4x2', '4x3'].includes(body.sizePreset) ? body.sizePreset : '4x2'
  ) as WidgetSize;
  const colorMode = (
    ['dynamic', 'ai', 'custom'].includes(body.colorMode) ? body.colorMode : 'dynamic'
  ) as ColorMode;
  const darkTheme = Boolean(body.darkTheme);
  const seedColor = typeof body.seedColor === 'string' ? body.seedColor : '#4A7C64';
  const model = resolveModel(body.model);
  const rawEffort = typeof body.effort === 'string' ? body.effort.trim().toLowerCase() : 'auto';
  const effort = ALLOWED_EFFORTS.has(rawEffort) ? rawEffort : 'auto';
  const providedMeta = body.pageMetadata && typeof body.pageMetadata === 'object' ? body.pageMetadata : null;

  if (rawUrl && !isSafeWebUrl(rawUrl)) {
    res.status(400).json({ error: 'Enter a valid http/https URL or leave the link blank.' });
    return;
  }
  if (!instruction && !rawUrl) {
    res.status(400).json({ error: 'Describe the widget you want or paste a link first.' });
    return;
  }

  let metadata: LinkMetadata = {
    url: rawUrl,
    title: typeof providedMeta?.title === 'string' ? providedMeta.title.slice(0, 100) : '',
    description: typeof providedMeta?.description === 'string' ? providedMeta.description.slice(0, 220) : '',
    imageUrl:
      typeof providedMeta?.imageUrl === 'string' && isSafeWebUrl(providedMeta.imageUrl)
        ? providedMeta.imageUrl
        : '',
  };

  if (rawUrl && !metadata.title) {
    try {
      metadata = await safeFetchMetadata(rawUrl);
    } catch {
      try {
        metadata.title = new URL(rawUrl).hostname.replace(/^www\./, '');
      } catch {
        metadata.title = 'Widget';
      }
    }
  }

  const prompt = [
    `Requested template: ${templateHint} (${templateHint === 'auto' ? 'choose the best fit' : 'use this exact template'})`,
    `Target Android widget size: ${sizePreset} grid cells`,
    `Color mode: ${colorMode} (system theme is ${darkTheme ? 'dark' : 'light'}, wallpaper seed ${seedColor})`,
    `Source URL: ${metadata.url || '(none — standalone widget)'}`,
    `Page title: ${metadata.title || '(none)'}`,
    `Page description: ${metadata.description || '(none)'}`,
    `Preview image URL: ${metadata.imageUrl || '(none)'}`,
    `User request: ${instruction || 'Create a clean, useful Material 3 widget for this link.'}`,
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
      colorMode,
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
