import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const site = new URL('../site/', import.meta.url), read = (f) => readFileSync(new URL(f, site), 'utf8');
const PAGES = ['framework', 'manifesto', 'ontology', 'methodology'];
const PAPER = 'https://doi.org/10.5281/zenodo.25842222';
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
for (const p of PAGES) test(`${p} is finished, and its links and tables work`, () => {
  const html = read(`${p}/index.html`), all = (re) => [...html.matchAll(re)].map((m) => m[1]);
  assert.ok(!html.includes('data-placeholder') && map.includes(`<loc>https://accustoming.com/${p}/</loc>`));
  const ids = all(/ id="([^"]+)"/g);
  assert.equal(new Set(ids).size, ids.length, 'an id is used twice');
  for (const id of all(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), `#${id}`);
  assert.deepEqual(all(/<h2 id="([^"]+)"/g).filter((id) => !html.includes(`<li><a href="#${id}">`)), []);
  assert.equal(all(/<(table)>/g).length, all(/<div class="table [^"]*" role="region" aria-label="[^"]+" tabindex="(0)">/g).length);
  assert.ok(html.includes('reports no original experiments and has not undergone independent peer review'));
});
test('every page links to the published paper, and to no other record', () => {
  for (const f of ['index.html', ...PAGES.map((p) => `${p}/index.html`)]) {
    const html = read(f);
    const button = `<a class="button" href="${PAPER}">Read the research / DOI</a>`;
    assert.equal(html.split(button).length, 3, `${f}: a button near the top and one at the end`);
    assert.ok(html.indexOf(button) < html.indexOf(f === 'index.html' ? '</section>' : '<nav class="contents"'), `${f}: the first button is near the top`);
    for (const [id] of html.matchAll(/10\.5281\/[\w.]+/g)) assert.ok(PAPER.endsWith(id), `${f}: ${id}`);
    assert.ok(!html.includes('zenodo.org'), f);
  }
});
test('the identity line and the central contrast are kept word for word', () => {
  for (const p of PAGES) assert.ok(read(`${p}/index.html`).includes('Where Intelligences Keep Accustoming Themselves to One Another.'), p);
  for (const p of ['framework', 'manifesto']) assert.match(read(`${p}/index.html`), /Accustom names the action\. Accustoming captures the becoming\./);
});
