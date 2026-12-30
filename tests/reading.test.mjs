import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const site = new URL('../site/', import.meta.url), read = (f) => readFileSync(new URL(f, site), 'utf8');
const PAGES = ['framework', 'manifesto', 'ontology', 'methodology'];
const map = read('sitemap.xml');
test('the first page leads to every text', () => {
  for (const p of PAGES) assert.ok(read('index.html').includes(`<a href="/${p}/">`), p);
});
for (const p of PAGES) test(`${p} is a complete page`, () => {
  const html = read(`${p}/index.html`), count = (re) => (html.match(re) || []).length;
  assert.equal(count(/<title>/g), 1);
  assert.equal(count(/<h1[ >]/g), 1);
  assert.equal(count(/<meta name="description"/g), 1);
  assert.ok(html.includes(`<link rel="canonical" href="https://accustoming.com/${p}/">`));
  assert.ok(html.includes('<a class="home" href="/">'));
  for (const q of PAGES) assert.ok(html.includes(`<a href="/${q}/"${p === q ? ' aria-current="page"' : ''}>`), q);
  assert.equal(count(/aria-current/g), 1);
  for (const [, u] of html.matchAll(/(?:src|href)="(\/[^"#]*)"/g))
    assert.ok(existsSync(new URL(`.${u}${u.endsWith('/') ? 'index.html' : ''}`, site)), u);
  assert.ok(!/(docs|drive)\.google\.com|<script/.test(html));
});
test('an unfinished page is hidden from search and from the sitemap', () => {
  for (const p of PAGES) {
    const html = read(`${p}/index.html`);
    if (html.includes('data-placeholder')) assert.ok(html.includes('content="noindex"') && !map.includes(`/${p}/`), p);
  }
});
