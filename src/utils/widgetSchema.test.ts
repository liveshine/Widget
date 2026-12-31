import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCustomProperty,
  effectiveCustomProps,
  getCustomPropBool,
  getCustomPropValue,
  sanitizeCustomProps,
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
