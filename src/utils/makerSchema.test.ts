import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAKER_TEMPLATES,
  addMakerLayer,
  adjustMakerProgress,
  alignMakerLayer,
  alignMakerLayer9,
  applyMakerPolishPreset,
  convertDesignToMakerDoc,
  createDefaultLayer,
  createMakerHistory,
  duplicateMakerLayer,
  fitMakerLayerPreset,
  isSafeActionUrl,
  moveMakerLayerOrder,
  pushMakerHistory,
  redoMakerHistory,
  removeMakerLayer,
  resolveDynamicTokens,
  sanitizeMakerDoc,
  snapToGrid,
  toggleMakerChecklistRow,
  undoMakerHistory,
  wrapMakerDocAsDesign,
} from './makerSchema';

test('resolveDynamicTokens evaluates time, date, greeting, battery, and weather tokens', () => {
  const sampleDate = new Date(2027, 0, 2, 14, 5); // Sat Jan 2 2027 14:05
  const out = resolveDynamicTokens(
    '{greeting} · {time} · {time_12} {ampm} · {day_short} {date} · {battery} · {weather_city} {weather_temp}',
    { now: sampleDate, battery: 72, weatherCity: 'Jaipur', weatherTemp: '24°' }
  );
  assert.equal(out, 'Good afternoon · 14:05 · 2:05 PM · SAT JAN 2 · 72% · Jaipur 24°');
});

test('isSafeActionUrl allows https/deep links and blocks dangerous schemes', () => {
  assert.equal(isSafeActionUrl('https://youtube.com/playlist?list=123'), true);
  assert.equal(isSafeActionUrl('spotify:collection:tracks'), true);
  assert.equal(isSafeActionUrl('javascript:alert(1)'), false);
  assert.equal(isSafeActionUrl('data:text/html,<script>'), false);
  assert.equal(isSafeActionUrl('file:///etc/passwd'), false);
});

test('sanitizeMakerDoc clamps geometry and rejects invalid layers & unsafe links', () => {
  const doc = sanitizeMakerDoc({
    title: 'Test',
    defaultSize: 'invalid-size',
    surface: { bgType: 'solid', bgColor: 'not-a-color', radius: 999, padding: -10 },
    layers: [
      { id: 't1', type: 'text', text: 'Hi', x: -50, y: 200, w: 300, h: 1, opacity: 5 },
      { id: 'bad', type: 'script-injection' },
      {
        id: 'b1',
        type: 'button',
        text: 'Evil',
        action: { type: 'url', url: 'javascript:alert(1)' },
      },
    ],
  });
  assert.ok(doc);
  assert.equal(doc.defaultSize, '4x2');
  assert.equal(doc.surface.bgColor, '#1C1C1E');
  assert.equal(doc.surface.radius, 64);
  assert.equal(doc.surface.padding, 0);
  assert.equal(doc.layers.length, 2);
  assert.equal(doc.layers[0].x, -10);
  assert.equal(doc.layers[0].y, 96);
  assert.equal(doc.layers[0].w, 110);
  assert.equal(doc.layers[0].opacity, 1);
  assert.equal(doc.layers[1].action?.url, undefined);
});

test('layer CRUD, ordering, alignment, and snap-to-grid work immutably', () => {
  const base = MAKER_TEMPLATES[0].doc;
  const added = addMakerLayer(base, createDefaultLayer('text'));
  assert.equal(added.layers.length, base.layers.length + 1);

  const dup = duplicateMakerLayer(added, added.layers[0].id);
  assert.ok(dup.newId);
  assert.equal(dup.doc.layers.length, added.layers.length + 1);

  const reordered = moveMakerLayerOrder(dup.doc, dup.newId!, 'front');
  assert.equal(reordered.layers[reordered.layers.length - 1].id, dup.newId);

  const aligned = alignMakerLayer(reordered, dup.newId!, 'center-x');
  const layer = aligned.layers.find((l) => l.id === dup.newId)!;
  assert.equal(layer.x, Math.round(((100 - layer.w) / 2) * 10) / 10);

  const removed = removeMakerLayer(aligned, dup.newId!);
  assert.equal(removed.layers.length, added.layers.length);
  assert.equal(snapToGrid(13.4, 4, true), 12);
  assert.equal(snapToGrid(13.4, 4, false), 13.4);
});

test('interactive checklist & progress mutations clamp safely', () => {
  const focusTpl = MAKER_TEMPLATES.find((t) => t.id === 'tpl-daily-focus')!.doc;
  const toggled = toggleMakerChecklistRow(focusTpl, 'df_list', 'c2');
  assert.equal(toggled.layers.find((l) => l.id === 'df_list')?.checklist?.[1].done, true);

  const habitTpl = MAKER_TEMPLATES.find((t) => t.id === 'tpl-habit-ring')!.doc;
  const up = adjustMakerProgress(habitTpl, 'hr_ring', 1);
  assert.equal(up.layers.find((l) => l.id === 'hr_ring')?.current, 7);
  const clamped = adjustMakerProgress(adjustMakerProgress(up, 'hr_ring', 5), 'hr_ring', 1);
  assert.equal(clamped.layers.find((l) => l.id === 'hr_ring')?.current, 8);
  const reset = adjustMakerProgress(clamped, 'hr_ring', 0);
  assert.equal(reset.layers.find((l) => l.id === 'hr_ring')?.current, 0);
});

test('undo / redo history stack preserves snapshots cleanly', () => {
  let h = createMakerHistory(MAKER_TEMPLATES[0].doc);
  h = pushMakerHistory(h, { ...h.present, title: 'Step 2' });
  h = pushMakerHistory(h, { ...h.present, title: 'Step 3' });
  assert.equal(h.present.title, 'Step 3');
  h = undoMakerHistory(h);
  assert.equal(h.present.title, 'Step 2');
  h = redoMakerHistory(h);
  assert.equal(h.present.title, 'Step 3');
});

test('offline polish presets & wrap/convert round-trip', () => {
  const habit = MAKER_TEMPLATES.find((t) => t.id === 'tpl-habit-ring')!.doc;
  const chalk = applyMakerPolishPreset(habit, 'chalk');
  assert.equal(chalk.surface.bgColor, '#ECECE8');
  assert.equal(chalk.layers.find((l) => l.id === 'hr_title')?.color, '#141416');

  const wrapped = wrapMakerDocAsDesign(chalk);
  assert.ok(wrapped.makerDoc);
  const converted = convertDesignToMakerDoc(wrapped);
  assert.equal(converted.title, chalk.title);
  assert.equal(converted.layers.length, chalk.layers.length);
});

test('9-point alignment, fit presets, and extended FX fields sanitize cleanly', () => {
  const base = MAKER_TEMPLATES[0].doc;
  const targetId = base.layers[0].id;
  const br = alignMakerLayer9(base, targetId, 'br').layers.find((l) => l.id === targetId)!;
  assert.equal(br.x, Math.round((100 - br.w) * 10) / 10);
  assert.equal(br.y, Math.round((100 - br.h) * 10) / 10);

  const mc = alignMakerLayer9(base, targetId, 'mc').layers.find((l) => l.id === targetId)!;
  assert.equal(mc.x, Math.round(((100 - mc.w) / 2) * 10) / 10);
  assert.equal(mc.y, Math.round(((100 - mc.h) / 2) * 10) / 10);

  const full = fitMakerLayerPreset(base, targetId, 'full').layers.find((l) => l.id === targetId)!;
  assert.equal(full.x, 0);
  assert.equal(full.y, 0);
  assert.equal(full.w, 100);
  assert.equal(full.h, 100);

  const sanitized = sanitizeMakerDoc({
    title: 'FX test',
    surface: {
      bgType: 'glass',
      bgColor: '#1C1C1E',
      borderStyle: 'dashed',
      shadowIntensity: 'deep',
      grain: true,
      blurAmount: 99,
      opacity: 0.01,
    },
    layers: [
      {
        id: 't1',
        type: 'text',
        text: 'Hello',
        lineHeight: 5,
        italic: true,
        layerShadow: 'strong',
        flipX: true,
        borderStyle: 'dashed',
      },
    ],
  });
  assert.ok(sanitized);
  assert.equal(sanitized.surface.borderStyle, 'dashed');
  assert.equal(sanitized.surface.shadowIntensity, 'deep');
  assert.equal(sanitized.surface.grain, true);
  assert.equal(sanitized.surface.blurAmount, 32);
  assert.equal(sanitized.surface.opacity, 0.15);
  assert.equal(sanitized.layers[0].lineHeight, 2.2);
  assert.equal(sanitized.layers[0].italic, true);
  assert.equal(sanitized.layers[0].layerShadow, 'strong');
  assert.equal(sanitized.layers[0].flipX, true);
  assert.equal(sanitized.layers[0].borderStyle, 'dashed');
});
