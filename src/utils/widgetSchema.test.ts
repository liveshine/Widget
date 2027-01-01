import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adjustBlockProgress,
  adjustProgress,
  applyCustomProperty,
  cycleFlashcard,
  describeLinkTarget,
  effectiveBlocks,
  effectiveCustomProps,
  getCustomPropValue,
  isSafeTargetUri,
  normalizeTargetUri,
  sanitizeCustomProps,
  sanitizeOpenMode,
  sanitizeTargetActivity,
  sanitizeTargetPackage,
  sanitizeWidgetDesign,
  toggleBlockChecklistItem,
  toggleChecklistItem,
  toggleStreakDot,
  SEED_WIDGETS,
} from './widgetSchema';

test('starter library widgets showcase distinct AI-generated layouts, finishes, and blocks without fake gibberish', () => {
  assert.equal(SEED_WIDGETS.length, 5);
  const layouts = new Set<string>();
  const finishes = new Set<string>();
  for (const item of SEED_WIDGETS) {
    assert.equal(Boolean(item.createdByAi), true);
    assert.ok(effectiveBlocks(item).length >= 1);
    layouts.add(item.layoutMode);
    finishes.add(item.surfaceFinish);
  }
  assert.ok(layouts.size >= 3);
  assert.ok(finishes.size >= 3);

  const clocks = SEED_WIDGETS.find((w) => w.id === 'ai-nothing-clocks');
  assert.ok(clocks);
  assert.equal(clocks.blocks.length, 2);
  assert.equal(clocks.blocks.every((b) => b.type === 'live_clock'), true);

  const settings = SEED_WIDGETS.find((w) => w.id === 'ai-quick-settings');
  assert.ok(settings);
  const tileBlock = settings.blocks.find((b) => b.type === 'action_tiles');
  assert.equal(tileBlock?.tiles?.length, 4);
  const distinctActivities = new Set(tileBlock?.tiles?.map((t) => t.targetActivity));
  assert.equal(distinctActivities.size, 4);
});

test('sanitizeWidgetDesign preserves dot-matrix finish, blocks, and createdByAi', () => {
  const defaulted = sanitizeWidgetDesign({
    title: 'Sample',
    subtitle: 'Sub',
    kind: 'progress',
  });
  assert.equal(defaulted.createdByAi, false);

  const aiMade = sanitizeWidgetDesign(
    {
      title: 'Nothing Study Tracker',
      subtitle: 'Rajasthan History Playlist',
      kind: 'media',
      layoutMode: 'split-hero',
      surfaceFinish: 'dot-matrix',
      blocks: [
        { id: 'playlist_card', type: 'media_card', label: 'Rajasthan History', subtitle: 'Video Lectures', badge: 'PLAYLIST' },
        { id: 'lecture_meter', type: 'bar_meter', label: 'Lectures', current: 3, target: 16, step: 1, unit: 'lec', segments: 8 },
      ],
    },
    { createdByAi: true, sizePreset: '4x2' }
  );
  assert.equal(aiMade.createdByAi, true);
  assert.equal(aiMade.sizePreset, '4x2');
  assert.equal(aiMade.layoutMode, 'split-hero');
  assert.equal(aiMade.surfaceFinish, 'dot-matrix');
  assert.equal(aiMade.blocks.length, 2);
  assert.equal(aiMade.blocks[1].type, 'bar_meter');
});

test('block interactive mutations work independently for checklists, streaks, flashcards, and progress', () => {
  const checklistWidget = sanitizeWidgetDesign({
    title: 'Tasks',
    kind: 'list',
    blocks: [
      {
        id: 'pack',
        type: 'checklist',
        label: 'Packing',
        items: [
          { text: 'Passport', done: false },
          { text: 'Rail pass', done: false },
          { text: 'Camera', done: true },
        ],
      },
    ],
  });
  const toggledBlock = toggleBlockChecklistItem(checklistWidget, 'pack', 1);
  assert.equal(toggledBlock.blocks[0].items?.[1].done, true);

  const streakWidget = sanitizeWidgetDesign({
    title: 'Habits',
    kind: 'progress',
    blocks: [
      {
        id: 'week',
        type: 'streak_dots',
        label: 'Daily',
        days: [
          { label: 'M', done: true },
          { label: 'T', done: false },
          { label: 'W', done: false },
        ],
      },
    ],
  });
  const streakNext = toggleStreakDot(streakWidget, 'week', 1);
  assert.equal(streakNext.blocks[0].days?.[1].done, true);

  const flashcardWidget = sanitizeWidgetDesign({
    title: 'Phrases',
    kind: 'text',
    blocks: [
      {
        id: 'deck',
        type: 'flashcard',
        label: 'Japanese',
        entries: ['One', 'Two', 'Three'],
        activeIndex: 0,
      },
    ],
  });
  const nextCard = cycleFlashcard(flashcardWidget, 'deck', 1);
  assert.equal(nextCard.blocks[0].activeIndex, 1);
  const prevWrapped = cycleFlashcard(flashcardWidget, 'deck', -1);
  assert.equal(prevWrapped.blocks[0].activeIndex, 2);

  const meterWidget = sanitizeWidgetDesign({
    title: 'Hydration',
    kind: 'progress',
    blocks: [
      { id: 'ring', type: 'ring_gauge', label: 'Water', current: 5, target: 8, step: 2, unit: 'glasses' },
    ],
  });
  const up = adjustBlockProgress(meterWidget, 'ring', 1);
  assert.equal(up.blocks[0].current, 7);
  const capped = adjustBlockProgress(up, 'ring', 1);
  assert.equal(capped.blocks[0].current, 8);
});

test('legacy toggleChecklistItem and adjustProgress continue to update cleanly', () => {
  const baseList = sanitizeWidgetDesign({
    title: 'Tasks',
    subtitle: 'Today',
    kind: 'list',
    items: ['Read', 'Walk', 'Plan'],
    checkedItems: [false, false, false],
  });
  const nextList = toggleChecklistItem(baseList, 1);
  assert.deepEqual(nextList.checkedItems, [false, true, false]);

  const baseProgress = sanitizeWidgetDesign({
    title: 'Water',
    subtitle: 'Glasses',
    kind: 'progress',
    currentValue: 5,
    targetValue: 8,
    stepSize: 2,
    progressPercent: 63,
  });
  const up = adjustProgress(baseProgress, 1);
  assert.equal(up.currentValue, 7);
  assert.equal(up.progressPercent, 88);
});

test('customProps strip generic boilerplate and apply widget-specific block bindings', () => {
  const filtered = sanitizeCustomProps([
    { key: 'showEyebrow', label: 'Show eyebrow', type: 'toggle', value: 'true', field: 'showEyebrow' },
    { key: 'density', label: 'Spacing', type: 'choice', value: 'cozy', options: ['cozy', 'compact'], field: 'density' },
    { key: 'tripDate', label: 'Departure date', type: 'date', value: '2026-10-12', blockId: 'flight', propKey: 'targetDate' },
    { key: 'packing', label: 'Packing list', type: 'multiline', value: 'Passport\nCamera', blockId: 'pack', propKey: 'itemsText' },
    { key: 'accent', label: 'Accent tint', type: 'color', value: '#ff6b4a', field: 'accentColor' },
  ]);
  assert.equal(filtered.length, 3);
  assert.equal(filtered.some((p) => p.key === 'showEyebrow' || p.key === 'density'), false);

  const widget = sanitizeWidgetDesign(
    {
      title: 'Kyoto Flight',
      kind: 'calendar',
      blocks: [
        { id: 'flight', type: 'countdown', eventTitle: 'Kyoto Flight', targetDate: '2026-10-12', note: 'ANA' },
        { id: 'pack', type: 'checklist', label: 'Packing', items: [{ text: 'Passport', done: false }] },
      ],
      customProps: filtered,
    },
    { createdByAi: true }
  );

  const props = effectiveCustomProps(widget);
  assert.ok(props.some((p) => p.blockId === 'flight' && p.propKey === 'targetDate'));

  const updatedDate = applyCustomProperty(widget, 'tripDate', '2026-11-20');
  assert.equal(updatedDate.blocks[0].targetDate, '2026-11-20');

  const updatedChecklist = applyCustomProperty(updatedDate, 'packing', 'Passport\nAdapter\nJacket');
  assert.equal(updatedChecklist.blocks[1].items?.length, 3);
  assert.equal(updatedChecklist.blocks[1].items?.[2].text, 'Jacket');

  const updatedAccent = applyCustomProperty(updatedChecklist, 'accent', '#22aa88');
  assert.equal(updatedAccent.accentColor, '#22AA88');
  assert.equal(updatedAccent.colorMode, 'custom');
  assert.equal(getCustomPropValue(updatedAccent, 'tripDate', ''), '2026-11-20');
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
      title: 'Rajasthan History',
      subtitle: 'YouTube Playlist',
      kind: 'media',
      surfaceFinish: 'dot-matrix',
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
  assert.equal(browserPinned.surfaceFinish, 'dot-matrix');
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

  assert.equal(
    sanitizeTargetActivity('com.android.settings.Settings$WifiSettingsActivity'),
    'com.android.settings.Settings$WifiSettingsActivity'
  );
  assert.equal(sanitizeTargetActivity('bad activity!'), '');

  const inAppScreenNoUrl = sanitizeWidgetDesign({
    title: 'Wi-Fi',
    kind: 'actions',
    url: '',
    openMode: 'app',
    targetPackage: 'com.android.settings',
    targetAppName: 'Settings',
    targetActivity: 'com.android.settings.Settings$WifiSettingsActivity',
    targetShortcutLabel: 'Wi-Fi & Internet',
  });
  assert.equal(inAppScreenNoUrl.url, '');
  assert.equal(
    inAppScreenNoUrl.targetActivity,
    'com.android.settings.Settings$WifiSettingsActivity'
  );
  assert.equal(inAppScreenNoUrl.targetShortcutLabel, 'Wi-Fi & Internet');
  assert.equal(describeLinkTarget(inAppScreenNoUrl), 'Settings · Wi-Fi & Internet');
});
