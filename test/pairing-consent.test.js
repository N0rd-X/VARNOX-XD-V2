'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { hasAcceptedPairingTerms } = require('../lib/pairing-consent');

test('accepts only an explicit true value from the pairing form', () => {
  assert.equal(hasAcceptedPairingTerms(true), true);
  assert.equal(hasAcceptedPairingTerms('true'), true);
  assert.equal(hasAcceptedPairingTerms(false), false);
  assert.equal(hasAcceptedPairingTerms('false'), false);
  assert.equal(hasAcceptedPairingTerms('on'), false);
  assert.equal(hasAcceptedPairingTerms(undefined), false);
});

test('pairing page requires consent for this number and sends it to the server', () => {
  const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
  assert.match(html, /id="termsAccepted" type="checkbox" required/);
  assert.match(html, /body: JSON\.stringify\(\{ number: num, termsAccepted: true \}\)/);
  assert.match(html, /terms\.dataset\.phone !== num/);
  for (const inviteCode of [
    '0029VbDtnQQ7Noa2Tr8kjW3F',
    '0029Vb83R524SpkBdSM6Ob2F',
    '0029Vb7LgiA2v1IzOXJNhk2T',
  ]) {
    assert.ok(html.includes(inviteCode), `pairing page is missing channel ${inviteCode}`);
  }

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length > 0, 'pairing page should contain its client script');
  for (const [, source] of scripts) new vm.Script(source);
});
