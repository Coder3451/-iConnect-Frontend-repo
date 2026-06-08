import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadUtils() {
  const scriptPath = path.resolve('js/network-utils.js');
  const source = fs.readFileSync(scriptPath, 'utf8');
  const context = {
    window: {},
  };

  vm.createContext(context);
  vm.runInContext(source, context);

  return context.window.iConnectUtils;
}

test('formatApiErrorMessage prefers API error text', () => {
  const utils = loadUtils();
  const msg = utils.formatApiErrorMessage({ error: 'Custom server error' }, 'Bad Request');
  assert.equal(msg, 'Custom server error');
});

test('formatApiErrorMessage falls back to status text', () => {
  const utils = loadUtils();
  const msg = utils.formatApiErrorMessage({}, 'Bad Request');
  assert.equal(msg, 'Bad Request');
});

test('isRetryableStatus marks transient codes as retryable', () => {
  const utils = loadUtils();
  assert.equal(utils.isRetryableStatus(408), true);
  assert.equal(utils.isRetryableStatus(429), true);
  assert.equal(utils.isRetryableStatus(503), true);
  assert.equal(utils.isRetryableStatus(401), false);
});
