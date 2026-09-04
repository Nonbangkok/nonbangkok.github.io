const test = require('node:test');
const assert = require('node:assert/strict');

const { createEmbedUrl, clampProfileOffset } = require('../js/main.js');

test('creates a privacy-enhanced autoplay URL after the user presses play', () => {
  assert.equal(
    createEmbedUrl('fvAXHczp2lU'),
    'https://www.youtube-nocookie.com/embed/fvAXHczp2lU?autoplay=1&controls=0&loop=1&playlist=fvAXHczp2lU&rel=0'
  );
});

test('rejects malformed video ids instead of constructing an unsafe URL', () => {
  assert.throws(() => createEmbedUrl('not a/video id'), /Invalid YouTube video id/);
});

test('keeps a dragged profile image within its frame boundary', () => {
  assert.equal(clampProfileOffset(-46, 28), -28);
  assert.equal(clampProfileOffset(46, 28), 28);
  assert.equal(clampProfileOffset(14, 28), 14);
});
