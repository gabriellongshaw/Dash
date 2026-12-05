import test from 'node:test';
import assert from 'node:assert/strict';
import { controls, DEFAULT_TOUCH } from '../assets/js/core/controls.js';

test('touch schemes start on the defaults', () => {
  assert.equal(controls.touch('classic'), DEFAULT_TOUCH.classic);
  assert.equal(controls.touch('third'), DEFAULT_TOUCH.third);
});

test('touch schemes only accept known values for each mode', () => {
  assert.equal(controls.setTouch('classic', 'sides'), true);
  assert.equal(controls.touch('classic'), 'sides');
  assert.equal(controls.setTouch('classic', 'swipe'), false);
  assert.equal(controls.setTouch('third', 'sides'), false);
  assert.equal(controls.setTouch('third', 'buttons'), true);
  assert.equal(controls.setTouch('other', 'buttons'), false);
  assert.deepEqual(controls.all().touch, { classic: 'sides', third: 'buttons' });
});

test('reset restores the touch schemes', () => {
  controls.reset();
  assert.deepEqual(controls.all().touch, DEFAULT_TOUCH);
});