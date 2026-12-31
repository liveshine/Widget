import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCustomProperty,
  describeLinkTarget,
  effectiveCustomProps,
  getCustomPropBool,
  getCustomPropValue,
  isSafeTargetUri,
  normalizeTargetUri,
  sanitizeCustomProps,
  sanitizeOpenMode,
  sanitizeTargetPackage,
  sanitizeWidgetDesign,
  toggleChecklistItem,
  adjustProgress,
  SEED_WIDGETS,
} from './widgetSchema';

test('starter library widgets are not marked createdByAi', () => {
  assert.ok(SEED_WIDGETS.length >= 4);
  for (const item of SEED_WIDGETS) {
    assert.equal(Boolean(item.createdByAi), false);
  }
});

test('sanitizeWidgetDesign defaults createdByAi to false and preserves true', () => {
  const defaulted = sanitizeWidgetDesign({
    title: 'Sample',
    subtitle: 'Sub',
    kind: 'progress',
  });
  assert.equal(defaulted.createdByAi, false);

  const aiMade = sanitizeWidgetDesign(
    {
      title: 'AI Hydration',
      subtitle: 'Daily goal',
      kind: 'progress',
      progressPercent: 60,
    },
    { createdByAi: true, sizePreset: '2x2' }
  );
  assert.equal(aiMade.createdByAi, true);
  assert.equal(aiMade.sizePreset, '2x2');
});

test('toggleChecklistItem flips only targeted index', () => {
  const base = sanitizeWidgetDesign({
    title: 'Tasks',
    subtitle: 'Today',
    kind: 'list',
    items: ['Read', 'Walk', 'Plan'],
    checkedItems: [false, false, false],
  });
  const next = toggleChecklistItem(base, 1);
  assert.deepEqual(next.checkedItems, [false, true, false]);
  const toggledBack = toggleChecklistItem(next, 1);
  assert.deepEqual(toggledBack.checkedItems, [false, false, false]);
});

test('adjustProgress clamps within 0..targetValue and updates percent', () => {
  const base = sanitizeWidgetDesign({
    title: 'Water',
    subtitle: 'Glasses',
    kind: 'progress',
    currentValue: 5,
    targetValue: 8,
    stepSize: 2,
    progressPercent: 63,
  });
  const up = adjustProgress(base, 1);
  assert.equal(up.currentValue, 7);
  assert.equal(up.progressPercent, 88);

  const capped = adjustProgress(up, 1);
  assert.equal(capped.currentValue, 8);
  assert.equal(capped.progressPercent, 100);

  const down = adjustProgress(
    { ...base, currentValue: 1, progressPercent: 13 },
    -1
  );
  assert.equal(down.currentValue, 0);
  assert.equal(down.progressPercent, 0);
});

test('customProps sanitize, provide starter fallbacks, and apply live bindings offline', () => {
  const starter = SEED_WIDGETS[0];
  const fallback = effectiveCustomProps(starter);
  assert.ok(fallback.length >= 3);
  assert.equal(getCustomPropBool(starter, 'showEyebrow', true), true);

  const hidEyebrow = applyCustomProperty(starter, 'showEyebrow', 'false');
  assert.equal(getCustomPropBool(hidEyebrow, 'showEyebrow', true), false);

  const compactSpacing = applyCustomProperty(hidEyebrow, 'density', 'compact');
  assert.equal(getCustomPropValue(compactSpacing, 'density', 'cozy'), 'compact');

  const rawProps = sanitizeCustomProps([
    { key: 'dailyGoal', label: 'Daily goal', type: 'number', value: '8', field: 'targetValue' },
    { key: 'accent', label: 'Accent tint', type: 'color', value: '#ff6b4a', field: 'accentColor' },
    { key: 'mood', label: 'Mood', type: 'choice', value: 'calm', options: ['calm', 'bold'], field: 'none' },
    { key: 'coerced', label: 'Note', type: 'unknown', value: 'x' },
    { key: '', label: 'Missing key', type: 'text', value: 'y' },
  ]);
  assert.equal(rawProps.length, 4);
  assert.equal(rawProps[3].type, 'text');

  const aiWidget = sanitizeWidgetDesign(
    {
      title: 'Hydration',
      subtitle: 'Drink water',
      kind: 'progress',
      currentValue: 4,
      targetValue: 8,
      progressPercent: 50,
      customProps: rawProps,
    },
    { createdByAi: true }
  );

  const updatedGoal = applyCustomProperty(aiWidget, 'dailyGoal', '10');
  assert.equal(updatedGoal.targetValue, 10);
  assert.equal(updatedGoal.progressPercent, 40);

  const updatedAccent = applyCustomProperty(updatedGoal, 'accent', '#22aa88');
  assert.equal(updatedAccent.accentColor, '#22AA88');
  assert.equal(updatedAccent.colorMode, 'custom');
  assert.equal(getCustomPropValue(updatedAccent, 'mood', 'calm'), 'calm');
});

test('browser pinning and installed-app deep link validation & sanitization', () => {
  const ytPlaylist = 'https://m.youtube.com/playlist?list=PL5gsV-G4Fh3TJ5KagqmpRfrocLKYMrpfu';
  assert.equal(isSafeTargetUri(ytPlaylist), true);
  assert.equal(isSafeTargetUri('spotify:collection:tracks'), true);
  assert.equal(isSafeTargetUri('obsidian://open?vault=Notes'), true);
  assert.equal(isSafeTargetUri('intent://scan/#Intent;scheme=zxing;package=com.example;end'), true);
  assert.equal(isSafeTargetUri('javascript:alert(1)'), false);
  assert.equal(isSafeTargetUri('file:///etc/passwd'), false);
  assert.equal(isSafeTargetUri('data:text/html,<script>'), false);

  assert.equal(normalizeTargetUri('m.youtube.com/playlist?list=ABC'), 'https://m.youtube.com/playlist?list=ABC');
  assert.equal(normalizeTargetUri('spotify:collection:tracks'), 'spotify:collection:tracks');
  assert.equal(normalizeTargetUri('javascript:alert(1)'), '');

  assert.equal(sanitizeTargetPackage('com.spotify.music'), 'com.spotify.music');
  assert.equal(sanitizeTargetPackage('invalid package!'), '');
  assert.equal(sanitizeOpenMode('BROWSER'), 'browser');
  assert.equal(sanitizeOpenMode('other'), 'auto');

  const browserPinned = sanitizeWidgetDesign(
    {
      title: 'Chill Mix',
      subtitle: 'YouTube Playlist',
      kind: 'media',
      visualStyle: 'glass',
      url: ytPlaylist,
      openMode: 'browser',
      actions: [
        { label: 'Play', url: ytPlaylist },
        { label: 'Spotify', url: 'spotify:collection:tracks' },
        { label: 'Bad', url: 'javascript:alert(1)' },
      ],
    },
    {
      sourceUrl: ytPlaylist,
      instruction: 'Open playlist in browser and also spotify:collection:tracks',
      openMode: 'browser',
    }
  );
  assert.equal(browserPinned.openMode, 'browser');
  assert.equal(browserPinned.url, ytPlaylist);
  assert.equal(browserPinned.actions.length, 2);
  assert.equal(describeLinkTarget(browserPinned), 'Default browser');

  const appDeepLink = sanitizeWidgetDesign({
    title: 'Liked Songs',
    kind: 'actions',
    url: 'spotify:collection:tracks',
    openMode: 'app',
    targetPackage: 'com.spotify.music',
    targetAppName: 'Spotify',
  });
  assert.equal(appDeepLink.openMode, 'app');
  assert.equal(appDeepLink.targetPackage, 'com.spotify.music');
  assert.equal(describeLinkTarget(appDeepLink), 'App: Spotify');
});
