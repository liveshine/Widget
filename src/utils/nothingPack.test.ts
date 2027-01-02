import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleQuoteIndex,
  cycleSoundMode,
  formatStepCount,
  getDayCountdownInfo,
  getMonthCalendarMatrix,
  getMonthCountdownInfo,
  getYearCountdownInfo,
  INITIAL_CALC_STATE,
  NOTHING_REPLICA_WIDGETS,
  pressCalculatorKey,
  REPLICA_BY_ID,
  rollDiceValue,
} from './nothingPack';
import { sanitizeWidgetDesign } from './widgetSchema';

test('exact replica pack includes all 91 unique widgets with valid categories, sizes, and shapes', () => {
  assert.equal(NOTHING_REPLICA_WIDGETS.length, 91);
  const ids = new Set<string>();
  const validSizes = new Set(['1x1', '2x1', '2x2', '3x2', '4x2', '4x3']);

  for (const w of NOTHING_REPLICA_WIDGETS) {
    assert.equal(ids.has(w.id), false, `Duplicate replica id: ${w.id}`);
    ids.add(w.id);
    assert.equal(w.replicaId, w.id);
    assert.equal(validSizes.has(w.sizePreset), true, `Invalid size for ${w.id}: ${w.sizePreset}`);
    assert.ok(w.replicaShape === 'responsive' || w.replicaShape === 'square');
    assert.ok(w.replicaCategory && w.replicaCategory.length > 0);
    // Verify round-trip through sanitizeWidgetDesign preserves replica fields
    const cleaned = sanitizeWidgetDesign(w);
    assert.equal(cleaned.replicaId, w.id);
    assert.equal(cleaned.sizePreset, w.sizePreset);
    assert.equal(cleaned.replicaShape, w.replicaShape);
  }

  // Spot-check key replicas requested across all 16 screenshots
  for (const requiredId of [
    'rep-free-storage',
    'rep-app-gmail',
    'rep-app-gpay',
    'rep-alarm',
    'rep-alarm-bar',
    'rep-folder-horizontal',
    'rep-ai-app-combo',
    'rep-google-app-combo',
    'rep-calendar-search',
    'rep-music-bar',
    'rep-weather-oval',
    'rep-moonset',
    'rep-contact-card',
    'rep-contact-grid',
    'rep-tap-counter-vertical',
    'rep-tap-counter-dots',
    'rep-sound-mode-square',
    'rep-dice',
    'rep-date-long',
    'rep-device-all-info',
    'rep-calendar-month-2',
    'rep-bookmark',
    'rep-date-greeting',
    'rep-age-tracker',
    'rep-quotes-tap',
    'rep-world-clock-pill',
    'rep-world-clock-split',
    'rep-calculator',
    'rep-event-card',
    'rep-day-countdown',
    'rep-month-countdown',
    'rep-year-countdown',
    'rep-pedometer-steps',
    'rep-pedometer-ring',
    'rep-uv-index',
    'rep-air-quality',
    'rep-weather-3day',
    'rep-weather-details',
    'rep-fidget-spinner',
    'rep-spin-bottle',
    'rep-music-player',
    'rep-battery-ring',
    'rep-earbuds-dark',
    'rep-date-time-pill',
    'rep-date-time-block',
    'rep-all-info',
    'rep-world-clock-vertical',
    'rep-search-bar',
    'rep-google-search-bar',
    'rep-google-pill-search',
    'rep-world-clock-dual',
  ]) {
    assert.ok(REPLICA_BY_ID.has(requiredId), `Missing replica widget: ${requiredId}`);
  }
});

test('interactive calculator evaluates arithmetic, clear, backspace, sign, and divide by zero safely', () => {
  let state = INITIAL_CALC_STATE;
  for (const k of ['1', '2', '+', '8', '=']) {
    state = pressCalculatorKey(state, k);
  }
  assert.equal(state.display, '20');

  state = pressCalculatorKey(state, '×');
  state = pressCalculatorKey(state, '3');
  state = pressCalculatorKey(state, '=');
  assert.equal(state.display, '60');

  state = pressCalculatorKey(state, '+/-');
  assert.equal(state.display, '-60');

  state = pressCalculatorKey(state, 'C');
  assert.equal(state.display, '0');

  for (const k of ['9', '÷', '0', '=']) {
    state = pressCalculatorKey(state, k);
  }
  assert.equal(state.display, 'Error');

  for (const k of ['4', '5', '⌫']) {
    state = pressCalculatorKey(state, k);
  }
  assert.equal(state.display, '4');
});

test('countdown math and interactive cycle helpers produce deterministic bounds', () => {
  const sample = new Date(2027, 0, 15, 10, 30, 0);
  const day = getDayCountdownInfo(sample);
  assert.equal(day.hoursLeft, 13);
  assert.equal(day.minsLeft, 30);
  assert.equal(day.elapsedSlots, 10);

  const month = getMonthCountdownInfo(sample);
  assert.equal(month.daysInMonth, 31);
  assert.equal(month.currentDay, 15);
  assert.equal(month.daysLeft, 16);
  assert.equal(month.monthName, 'JANUARY');

  const year = getYearCountdownInfo(sample);
  assert.equal(year.year, 2027);
  assert.equal(year.totalDays, 365);
  assert.equal(year.dayOfYear, 15);
  assert.equal(year.daysLeft, 350);

  const cal = getMonthCalendarMatrix(sample);
  assert.equal(cal.dayNum, 15);
  assert.equal(cal.daysInMonth, 31);

  assert.equal(cycleSoundMode('mute'), 'vibrate');
  assert.equal(cycleSoundMode('vibrate'), 'ring');
  assert.equal(cycleSoundMode('ring'), 'mute');

  assert.equal(cycleQuoteIndex(0, 5), 1);
  assert.equal(cycleQuoteIndex(4, 5), 0);

  const rolled = rollDiceValue(5, 0.42);
  assert.ok(rolled >= 1 && rolled <= 6);
  assert.notEqual(rolled, 5);

  assert.equal(formatStepCount(3200), '3,200');
});
