// The page says things about its own drawings. These tests hold it to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { meetings, ABSENCE, LAST } from '../site/assets/seam.js';
const site = new URL('../site/', import.meta.url);
const html = readFileSync(new URL('index.html', site), 'utf8');
const moved = (p, q) => p.reduce((s, v, i) => s + Math.abs(v - q[i]), 0) / p.length;
const H = meetings();

test('the same meeting always looks the same', () => assert.deepEqual(meetings(), H));
test('each meeting before the absence narrows the space', () => {
  for (let i = 1; i < ABSENCE - 1; i++) assert.ok(H[i].gap < H[i - 1].gap, `meeting ${i + 1}`);
});
test('after the absence they fit worse than when they parted and better than at first', () => {
  assert.ok(H[ABSENCE - 1].gap > H[ABSENCE - 2].gap && H[ABSENCE - 1].gap < H[0].gap);
});
test('the space narrows and does not close', () => {
  assert.equal(H.length, LAST);
  assert.ok(H[LAST - 1].gap < H[0].gap / 4 && H[LAST - 1].gap > 10);
});
test('both change, and the curve changes more', () => {
  const a = moved(H[22].a, H[0].a), b = moved(H[22].b, H[0].b);
  assert.ok(b > 5 && a > b, `${a} ${b}`);
});
test('when only one yields, the other never moves', () => {
  const h = meetings(40, 'one');
  assert.ok(moved(h[39].b, h[0].b) < 1e-9 && moved(h[39].a, h[0].a) > 5);
});
test('when neither yields, nothing changes', () => {
  const h = meetings(40, 'neither');
  assert.ok(moved(h[39].a, h[0].a) + moved(h[39].b, h[0].b) < 1e-9);
});
test('when both yield everything, no difference is left', () => assert.ok(meetings(40, 'same')[39].gap < 1));
test('when nothing is kept, they get no closer after the first change', () => {
  const h = meetings(40, 'forgets');
  for (let i = 2; i < 40; i++) assert.ok(h[i].gap >= h[1].gap, `meeting ${i + 1}`);
});
test('the identity line and the founding contrast are exact', () => {
  assert.ok(html.includes('Where Intelligences Keep Accustoming Themselves to One Another.'));
  assert.ok(html.includes('Accustom names the action. <br>Accustoming captures the becoming.'));
});
test('every local file exists and nothing loads from elsewhere', () => {
  for (const [, u] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (u === 'https://accustoming.com/') continue;
    assert.ok(!/^(https?:)?\/\//.test(u), u);
    assert.ok(existsSync(new URL(u, site)), u);
  }
  assert.ok(!/url\(\s*["']?(https?:)?\/\//.test(readFileSync(new URL('assets/exhibition.css', site), 'utf8')));
});
