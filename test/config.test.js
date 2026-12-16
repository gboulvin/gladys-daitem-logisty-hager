import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the e-mail and coerces numeric strings', () => {
  const config = normalizeConfig({ email: ' a@b.fr ', password: 'x', poll_frequency: '120' });
  assert.equal(config.email, 'a@b.fr');
  assert.equal(config.poll_frequency, 120);
});

test('normalizeConfig enforces a 15 s minimum and falls back on garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: 1 }).poll_frequency, 15);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 60);
});
