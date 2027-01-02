import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NOTHING_ARCHETYPES,
  NOTHING_PALETTES,
  NOTHING_RESPONSE_SCHEMA,
  NOTHING_SEED_WIDGETS,
  NOTHING_SYSTEM_INSTRUCTION,
  adjustNothingCounter,
  applyNothingProp,
  buildCustomLinkWidget,
  cycleNothingQuote,
  extractShortHost,
  inferIconFromUrl,
  isSafeNothingUri,
  normalizeNothingUri,
  sanitizeNothingAiWidget,
  sanitizeNothingSpec,
  toggleNothingAlarmDay,
  toggleNothingChecklist,
} from './nothingAiSchema';

test('URI safety and icon inference reject dangerous schemes and recognize links', () => {
  assert.equal(isSafeNothingUri('https://m.youtube.com/playlist?list=PL5gsV'), true);
  assert.equal(isSafeNothingUri('spotify:collection:tracks'), true);
  assert.equal(isSafeNothingUri('javascript:alert(1)'), false);
  assert.equal(isSafeNothingUri('file:///etc/passwd'), false);
  assert.equal(isSafeNothingUri('data:text/html,<script>'), false);

  assert.equal(normalizeNothingUri('youtube.com/watch?v=123'), 'https://youtube.com/watch?v=123');
  assert.equal(normalizeNothingUri('javascript:alert(1)'), '');
  assert.equal(extractShortHost('https://m.youtube.com/playlist?list=123'), 'youtube.com');
  assert.equal(inferIconFromUrl('https://m.youtube.com/playlist?list=123'), 'youtube');
  assert.equal(inferIconFromUrl('https://mail.google.com'), 'gmail');
  assert.equal(inferIconFromUrl('https://github.com/liveshine/Widget'), 'code');
  assert.equal(inferIconFromUrl('https://example.org'), 'globe');
});

test('zero-AI custom link builder creates all 6 Nothing OS link styles', () => {
  const styles = [
    'icon-pill',
    'dot-pill',
    'watermark-pill',
    'combo-bar',
    'split-capsule',
    'square-tile',
  ] as const;

  for (const style of styles) {
    const widget = buildCustomLinkWidget({
      style,
      label: `My ${style}`,
      dotText: 'TAG',
      url: 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu',
      openMode: 'browser',
      palette: 'obsidian',
      accent: '#D71921',
      links:
        style === 'combo-bar' || style === 'split-capsule'
          ? [
              { label: 'YT', url: 'https://youtube.com', icon: 'youtube' },
              { label: 'Mail', url: 'https://mail.google.com', icon: 'gmail' },
            ]
          : undefined,
    });
    assert.equal(widget.createdByAi, false);
    assert.equal(widget.nothingSpec?.archetype, style);
    assert.equal(widget.nothingSpec?.isCustomLink, true);
    assert.equal(widget.surfaceFinish, 'dot-matrix');
    assert.equal(widget.backgroundColor, NOTHING_PALETTES.obsidian.bg);
    assert.equal(widget.openMode, 'browser');
  }
});

test('sanitizeNothingAiWidget strictly enforces Nothing archetypes, palettes, and safe URLs', () => {
  const result = sanitizeNothingAiWidget(
    {
      archetype: 'nonexistent-bento',
      palette: 'pastel-pink',
      accent: 'not-a-color',
      label: 'Unsafe Test',
      url: 'javascript:alert(1)',
      links: [
        { label: 'Safe', url: 'https://claude.ai', icon: 'claude' },
        { label: 'Evil', url: 'data:text/html,boom', icon: 'link' },
      ],
    },
    {
      archetypeHint: 'combo-bar',
      paletteHint: 'chalk',
      sourceUrl: 'https://youtube.com',
    }
  );
  assert.equal(result.createdByAi, true);
  assert.equal(result.nothingSpec?.archetype, 'combo-bar');
  assert.equal(result.nothingSpec?.palette, 'chalk');
  assert.equal(result.nothingSpec?.accent, '#D71921');
  assert.equal(result.nothingSpec?.url, 'https://youtube.com');
  assert.equal(result.nothingSpec?.links?.length, 1);
  assert.equal(result.nothingSpec?.links?.[0].icon, 'claude');
});

test('interactive Nothing OS widget helpers mutate checklist, counter, quote, and alarm days', () => {
  const checklist = sanitizeNothingAiWidget({
    archetype: 'checklist-card',
    label: 'Tasks',
    checklist: [
      { text: 'Read', done: false },
      { text: 'Write', done: false },
    ],
  });
  const afterCheck = toggleNothingChecklist(checklist, 1);
  assert.equal(afterCheck.nothingSpec?.checklist?.[1].done, true);
  assert.deepEqual(afterCheck.checkedItems, [false, true]);

  const counter = sanitizeNothingAiWidget({
    archetype: 'ring-gauge',
    label: 'Water',
    current: 3,
    target: 8,
    step: 2,
    unit: 'cups',
  });
  const up = adjustNothingCounter(counter, 1);
  assert.equal(up.nothingSpec?.current, 5);
  const down = adjustNothingCounter(up, -1);
  assert.equal(down.nothingSpec?.current, 3);

  const quote = sanitizeNothingAiWidget({
    archetype: 'quote-card',
    label: 'Notes',
    quotes: ['One', 'Two', 'Three'],
    activeQuoteIndex: 0,
  });
  const nextQuote = cycleNothingQuote(quote, 1);
  assert.equal(nextQuote.nothingSpec?.activeQuoteIndex, 1);
  const wrapQuote = cycleNothingQuote(quote, -1);
  assert.equal(wrapQuote.nothingSpec?.activeQuoteIndex, 2);

  const alarm = sanitizeNothingAiWidget({
    archetype: 'alarm-card',
    label: 'ALARM',
    alarmTime: '06:30',
    alarmMeridiem: 'AM',
    alarmDays: [false, true, true, true, true, true, false],
  });
  const toggled = toggleNothingAlarmDay(alarm, 0);
  assert.equal(toggled.nothingSpec?.alarmDays?.[0], true);
});

test('applyNothingProp updates label, palette, accent, checklist, and URL cleanly', () => {
  const base = buildCustomLinkWidget({
    style: 'icon-pill',
    label: 'Docs',
    url: 'https://docs.google.com',
  });
  const renamed = applyNothingProp(base, 'label', 'My Notes');
  const recolored = applyNothingProp(renamed, 'palette', 'chalk');
  const accented = applyNothingProp(recolored, 'accent', '#38bdf8');
  assert.equal(accented.title, 'My Notes');
  assert.equal(accented.nothingSpec?.palette, 'chalk');
  assert.equal(accented.backgroundColor, NOTHING_PALETTES.chalk.bg);
  assert.equal(accented.accentColor, '#38BDF8');
});

test('NOTHING_SEED_WIDGETS, schema, and prompt strictly use Nothing OS archetypes', () => {
  assert.equal(NOTHING_SEED_WIDGETS.length, 5);
  for (const w of NOTHING_SEED_WIDGETS) {
    assert.ok(w.nothingSpec);
    assert.equal(w.surfaceFinish, 'dot-matrix');
  }
  assert.equal(NOTHING_ARCHETYPES.length, 15);
  assert.ok(NOTHING_RESPONSE_SCHEMA.properties.archetype.enum.includes('media-card'));
  assert.ok(NOTHING_RESPONSE_SCHEMA.properties.palette.enum.includes('obsidian'));
  assert.ok(NOTHING_SYSTEM_INSTRUCTION.includes('Nothing OS'));
  assert.equal(sanitizeNothingSpec({ archetype: 'alarm-card', alarmTime: '99:99' }).alarmTime, '23:59');
});
