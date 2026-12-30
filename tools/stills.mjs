// Writes the still drawings used when JavaScript is off, and the mark. Usage: node tools/stills.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { meetings, layers, inner, curveAt, facetAt } from '../site/assets/seam.js';
import { WORD, WIDTH, SPLIT } from '../site/assets/word.js';
const out = new URL('../site/assets/', import.meta.url), css = readFileSync(new URL('exhibition.css', out), 'utf8');
const [R, D, C] = ['curve', 'facet', 'open'].map((n) => css.match(new RegExp(`--${n}:(#[0-9a-f]{6})`))[1]);
const H = meetings();
const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><style>path{fill:none;stroke-width:1.5}.a{stroke:${D}}.b{stroke:${R}}.body{stroke:none}.a .body{fill:${R}}.b .body{fill:${D}}</style><path style="fill:${C}" d="M0 0H${w}V${h}H0Z"/>${body}</svg>\n`;
const pair = (l) => { const g = inner(l); return `<g class="a">${g.a}</g><g class="b">${g.b}</g>`; };
for (const [n, at] of [[4, 0.34], [9, 0.66], [20, 0.34], [23, 0.66], [31, 0.34], [60, 0.66], [40, 0.5]])
  writeFileSync(new URL(`still-${n}.svg`, out), wrap(1600, 1000, pair(layers(H, n, { at: at * 1600, width: 1600 }))));
const s = 1460 / WIDTH, l = layers(H, 1, { at: 70 + SPLIT * s, width: 1600 });
const word = (fill, clip = '') => `<path style="fill:${fill}"${clip} d="${WORD}" transform="translate(70 440) scale(${s.toFixed(4)})"/>`;
writeFileSync(new URL('still-word.svg', out), wrap(1600, 1000, `${pair(l)}${word(D)}<clipPath id="k"><path d="${l.bodyB}"/></clipPath><g clip-path="url(#k)">${word(R)}</g>`));
writeFileSync(new URL('mark.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="${C}" d="M0 0h32v32H0z"/><path fill="${R}" d="M0 0h14c0 5-6 6-6 11s7 6 7 11-4 5-4 10H0z"/><path fill="${D}" d="M32 0H18l-4 10 7 11-5 11h16z"/></svg>\n`);
// The two edges as separate margins for the reading pages. Each one touches the inner side of its own drawing.
for (const n of [4, 20, 31, 60]) {
  const { a, b } = H[n - 1], w = 480, reach = (ys, at, pick) => pick(...Array.from({ length: 201 }, (_, i) => at(ys, i * 5)));
  const g = inner(layers(H, n, { at: 0, width: w }));
  const half = (cls, x) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${Math.round(x)} 0 ${w} 1000" preserveAspectRatio="${cls === 'a' ? 'xMaxYMid' : 'xMinYMid'} slice"><style>path{fill:none;stroke-width:1.5;stroke:${cls === 'a' ? D : R}}.body{stroke:none;fill:${cls === 'a' ? R : D}}</style>${g[cls]}</svg>\n`;
  const t = H[n - 1].touch / 2;
  writeFileSync(new URL(`edge-${n}-curve.svg`, out), half('a', reach(a, curveAt, Math.max) - t - w));
  writeFileSync(new URL(`edge-${n}-facet.svg`, out), half('b', reach(b, facetAt, Math.min) + t));
}
