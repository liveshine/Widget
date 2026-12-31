import test from 'node:test';
import assert from 'node:assert/strict';
import {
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
