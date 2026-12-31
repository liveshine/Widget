/**
 * Material 3 Dynamic Color tonal palette engine & WCAG contrast utilities.
 * Derives balanced, accessible color roles from any wallpaper seed hex,
 * mirroring Android 12+ Monet/Material You dynamicLightColorScheme / dynamicDarkColorScheme.
 */

export interface M3ColorScheme {
  seed: string;
  dark: boolean;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceLow: string;
  surfaceContainer: string;
  surfaceHigh: string;
  surfaceHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
}

export interface WallpaperPreset {
  id: string;
  label: string;
  seed: string;
  defaultDark: boolean;
  imageUrl: string;
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'sage',
    label: 'Sage',
    seed: '#4A7C64',
    defaultDark: false,
    imageUrl: '/src/assets/images/wallpaper_sage_botanical_1798698779490.jpg',
  },
  {
    id: 'terracotta',
    label: 'Terracotta',
    seed: '#B36345',
    defaultDark: false,
    imageUrl: '/src/assets/images/wallpaper_terracotta_dune_1798698779127.jpg',
  },
  {
    id: 'fjord',
    label: 'Fjord',
    seed: '#5A67A8',
    defaultDark: true,
    imageUrl: '/src/assets/images/wallpaper_fjord_indigo_1798698779783.jpg',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    seed: '#A88255',
    defaultDark: true,
    imageUrl: '/src/assets/images/wallpaper_amber_obsidian_1798698779595.jpg',
  },
];

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function normalizeHex(hex: string, fallback = '#4A7C64'): string {
  const trimmed = hex.trim();
  if (HEX_RE.test(trimmed)) return trimmed.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return `#${trimmed.toUpperCase()}`;
  return fallback.toUpperCase();
}

export function hexToRgb(hex: string): Rgb {
  const safe = normalizeHex(hex);
  return {
    r: parseInt(safe.slice(1, 3), 16),
    g: parseInt(safe.slice(3, 5), 16),
    b: parseInt(safe.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex({
    r: (r + m) * 255,
    g: (g + m) * 255,
    b: (b + m) * 255,
  });
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function bestOnColor(bgHex: string, darkCandidate = '#141715', lightCandidate = '#F7F8F7'): string {
  const onDark = contrastRatio(bgHex, darkCandidate);
  const onLight = contrastRatio(bgHex, lightCandidate);
  return onDark >= onLight ? darkCandidate : lightCandidate;
}

/**
 * Ensures foreground text has at least `minRatio` contrast against `bgHex`.
 * If the supplied foreground is unreadable, chooses the best high-contrast ink.
 */
export function ensureReadableText(bgHex: string, fgHex: string, minRatio = 4.5): string {
  const safeBg = normalizeHex(bgHex, '#181B18');
  const safeFg = normalizeHex(fgHex, '#FFFFFF');
  if (contrastRatio(safeBg, safeFg) >= minRatio) return safeFg;
  return bestOnColor(safeBg, '#111412', '#FFFFFF');
}

/**
 * Derives a calm, balanced Material 3 tonal scheme from any seed hex color.
 * Neutrals stay tightly restrained (< 8% saturation) for authentic Material You poise.
 */
export function generateM3ColorScheme(seedHex: string, dark: boolean): M3ColorScheme {
  const { h, s } = rgbToHsl(hexToRgb(normalizeHex(seedHex)));
  const primarySat = Math.max(22, Math.min(54, s * 0.9));
  const secondarySat = Math.max(10, Math.min(24, primarySat * 0.42));
  const tertiaryHue = (h + 48) % 360;
  const tertiarySat = Math.max(16, Math.min(38, primarySat * 0.72));
  const neutralSat = Math.max(3, Math.min(7, s * 0.14));

  if (dark) {
    const primary = hslToHex(h, primarySat * 0.92, 74);
    const primaryContainer = hslToHex(h, primarySat * 0.85, 25);
    const secondary = hslToHex(h, secondarySat, 74);
    const secondaryContainer = hslToHex(h, secondarySat * 1.1, 24);
    const tertiary = hslToHex(tertiaryHue, tertiarySat * 0.9, 76);
    const tertiaryContainer = hslToHex(tertiaryHue, tertiarySat * 0.85, 26);

    return {
      seed: normalizeHex(seedHex),
      dark: true,
      primary,
      onPrimary: bestOnColor(primary, hslToHex(h, primarySat, 12), '#FFFFFF'),
      primaryContainer,
      onPrimaryContainer: bestOnColor(primaryContainer, '#101412', hslToHex(h, primarySat * 0.65, 90)),
      secondary,
      onSecondary: bestOnColor(secondary, hslToHex(h, secondarySat, 14), '#FFFFFF'),
      secondaryContainer,
      onSecondaryContainer: bestOnColor(secondaryContainer, '#101412', hslToHex(h, secondarySat * 0.6, 89)),
      tertiary,
      onTertiary: bestOnColor(tertiary, hslToHex(tertiaryHue, tertiarySat, 14), '#FFFFFF'),
      tertiaryContainer,
      onTertiaryContainer: bestOnColor(tertiaryContainer, '#101412', hslToHex(tertiaryHue, tertiarySat * 0.6, 90)),
      surface: hslToHex(h, neutralSat, 7),
      surfaceLow: hslToHex(h, neutralSat, 10),
      surfaceContainer: hslToHex(h, neutralSat, 13),
      surfaceHigh: hslToHex(h, neutralSat, 16),
      surfaceHighest: hslToHex(h, neutralSat, 21),
      onSurface: hslToHex(h, neutralSat, 90),
      onSurfaceVariant: hslToHex(h, neutralSat * 1.15, 72),
      outline: hslToHex(h, neutralSat, 55),
      outlineVariant: hslToHex(h, neutralSat, 23),
    };
  }

  const primary = hslToHex(h, primarySat, 33);
  const primaryContainer = hslToHex(h, primarySat * 0.72, 87);
  const secondary = hslToHex(h, secondarySat, 37);
  const secondaryContainer = hslToHex(h, secondarySat * 0.9, 88);
  const tertiary = hslToHex(tertiaryHue, tertiarySat, 36);
  const tertiaryContainer = hslToHex(tertiaryHue, tertiarySat * 0.72, 88);

  return {
    seed: normalizeHex(seedHex),
    dark: false,
    primary,
    onPrimary: bestOnColor(primary, '#111412', '#FFFFFF'),
    primaryContainer,
    onPrimaryContainer: bestOnColor(primaryContainer, hslToHex(h, primarySat, 12), '#FFFFFF'),
    secondary,
    onSecondary: bestOnColor(secondary, '#111412', '#FFFFFF'),
    secondaryContainer,
    onSecondaryContainer: bestOnColor(secondaryContainer, hslToHex(h, secondarySat, 14), '#FFFFFF'),
    tertiary,
    onTertiary: bestOnColor(tertiary, '#111412', '#FFFFFF'),
    tertiaryContainer,
    onTertiaryContainer: bestOnColor(tertiaryContainer, hslToHex(tertiaryHue, tertiarySat, 14), '#FFFFFF'),
    surface: hslToHex(h, neutralSat * 0.85, 97),
    surfaceLow: hslToHex(h, neutralSat * 0.9, 94.5),
    surfaceContainer: hslToHex(h, neutralSat, 92),
    surfaceHigh: hslToHex(h, neutralSat, 89.5),
    surfaceHighest: hslToHex(h, neutralSat, 86),
    onSurface: hslToHex(h, neutralSat * 1.2, 11),
    onSurfaceVariant: hslToHex(h, neutralSat * 1.3, 32),
    outline: hslToHex(h, neutralSat, 46),
    outlineVariant: hslToHex(h, neutralSat, 81),
  };
}

export function applyM3SchemeToDocument(scheme: M3ColorScheme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', scheme.dark);
  const vars: Record<string, string> = {
    '--m3-primary': scheme.primary,
    '--m3-on-primary': scheme.onPrimary,
    '--m3-primary-container': scheme.primaryContainer,
    '--m3-on-primary-container': scheme.onPrimaryContainer,
    '--m3-secondary': scheme.secondary,
    '--m3-on-secondary': scheme.onSecondary,
    '--m3-secondary-container': scheme.secondaryContainer,
    '--m3-on-secondary-container': scheme.onSecondaryContainer,
    '--m3-tertiary': scheme.tertiary,
    '--m3-on-tertiary': scheme.onTertiary,
    '--m3-tertiary-container': scheme.tertiaryContainer,
    '--m3-on-tertiary-container': scheme.onTertiaryContainer,
    '--m3-surface': scheme.surface,
    '--m3-surface-low': scheme.surfaceLow,
    '--m3-surface-container': scheme.surfaceContainer,
    '--m3-surface-high': scheme.surfaceHigh,
    '--m3-surface-highest': scheme.surfaceHighest,
    '--m3-on-surface': scheme.onSurface,
    '--m3-on-surface-variant': scheme.onSurfaceVariant,
    '--m3-outline': scheme.outline,
    '--m3-outline-variant': scheme.outlineVariant,
  };
  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
}
