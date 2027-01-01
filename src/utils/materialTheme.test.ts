import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bestOnColor,
  contrastRatio,
  ensureReadableText,
  generateM3ColorScheme,
  normalizeHex,
  WALLPAPER_PRESETS,
} from './materialTheme';
import {
  extractAllowedUrls,
  isSafeWebUrl,
  normalizeUrl,
  sanitizeWidgetDesign,
} from './widgetSchema';

test('generateM3ColorScheme preserves WCAG contrast in light and dark modes for all wallpapers', () => {
  for (const preset of WALLPAPER_PRESETS) {
    for (const dark of [false, true]) {
      const scheme = generateM3ColorScheme(preset.seed, dark);
      assert.ok(
        contrastRatio(scheme.surface, scheme.onSurface) >= 4.5,
        `${preset.id} dark=${dark} surface/onSurface contrast too low`
      );
      assert.ok(
        contrastRatio(scheme.primary, scheme.onPrimary) >= 4.5,
        `${preset.id} dark=${dark} primary/onPrimary contrast too low`
      );
      assert.ok(
        contrastRatio(scheme.primaryContainer, scheme.onPrimaryContainer) >= 4.5,
        `${preset.id} dark=${dark} primaryContainer contrast too low`
      );
      assert.ok(
        contrastRatio(scheme.secondaryContainer, scheme.onSecondaryContainer) >= 4.5,
        `${preset.id} dark=${dark} secondaryContainer contrast too low`
      );
    }
  }
});

test('bestOnColor and ensureReadableText fix unreadable foreground pairs', () => {
  assert.equal(bestOnColor('#0D1110'), '#F7F8F7');
  assert.equal(bestOnColor('#F5F4F0'), '#141715');
  const fixed = ensureReadableText('#101412', '#1B201D', 4.5);
  assert.ok(contrastRatio('#101412', fixed) >= 4.5);
  assert.equal(normalizeHex('abc', '#4A7C64'), '#4A7C64');
  assert.equal(normalizeHex('3b6352'), '#3B6352');
});

test('URL validation blocks unsafe schemes and extracts allowed action URLs', () => {
  assert.equal(isSafeWebUrl('https://developer.android.com'), true);
  assert.equal(isSafeWebUrl('http://example.org/path'), true);
  assert.equal(isSafeWebUrl('javascript:alert(1)'), false);
  assert.equal(isSafeWebUrl('data:text/html,hi'), false);
  assert.equal(normalizeUrl('example.com'), 'https://example.com');
  assert.equal(normalizeUrl(''), '');

  const allowed = extractAllowedUrls(
    'https://docs.google.com',
    'Add shortcuts for https://calendar.google.com, and https://mail.google.com.'
  );
  assert.ok(allowed.has('https://docs.google.com'));
  assert.ok(allowed.has('https://calendar.google.com'));
  assert.ok(allowed.has('https://mail.google.com'));
  assert.equal(allowed.has('https://evil.example'), false);
});

test('sanitizeWidgetDesign clamps progress, strips hallucinated URLs, and honors layout & finish hints', () => {
  const result = sanitizeWidgetDesign(
    {
      kind: 'progress',
      title: 'A'.repeat(80),
      progressPercent: 145,
      backgroundColor: '#1E2420',
      textColor: '#212722', // unreadable!
      actions: [
        { label: 'Allowed', url: 'https://docs.google.com' },
        { label: 'Bad', url: 'https://hallucinated.example' },
      ],
      items: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'],
    },
    {
      sourceUrl: 'https://docs.google.com',
      instruction: 'Check https://docs.google.com',
      layoutHint: 'split-hero',
      finishHint: 'dot-matrix',
      sizePreset: '4x2',
      colorMode: 'ai',
    }
  );

  assert.equal(result.kind, 'progress');
  assert.equal(result.layoutMode, 'split-hero');
  assert.equal(result.surfaceFinish, 'dot-matrix');
  assert.equal(result.title.length, 46);
  assert.equal(result.progressPercent, 100);
  assert.equal(result.items.length, 6);
  assert.equal(result.actions.length, 1);
  assert.equal(result.actions[0].label, 'Allowed');
  assert.ok(contrastRatio(result.backgroundColor, result.textColor) >= 4.5);
});
