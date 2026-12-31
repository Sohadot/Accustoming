// Stops publishing while a reading page is still a placeholder. Usage: node tools/ready.mjs
import { readFileSync } from 'node:fs';
const site = new URL('../site/', import.meta.url), read = (f) => readFileSync(new URL(f, site), 'utf8');
const map = read('sitemap.xml'), left = [];
for (const page of ['framework', 'manifesto', 'ontology', 'methodology']) {
  const html = read(`${page}/index.html`), url = `https://accustoming.com/${page}/`;
  const check = (ok, what) => ok || left.push(`${page}: ${what}`);
  check(!/data-placeholder|being prepared|will appear here/.test(html), 'still has placeholder text');
  check(!html.includes('noindex'), 'still asks search engines to stay away');
  check(html.includes(`<meta property="og:url" content="${url}">`), 'has no og:url');
  check(html.includes('href="https://doi.org/10.5281/zenodo.25842222"'), 'has no link to the published paper');
  check(map.includes(`<loc>${url}</loc>`), 'is not in sitemap.xml');
}
if (left.length) { console.error(left.join('\n')); process.exit(1); }
console.log('Every reading page is ready.');
