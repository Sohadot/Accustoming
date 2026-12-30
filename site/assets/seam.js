// The seam: two bodies that meet repeatedly. One is always a curve, the other always facets.
// Every meeting is computed from a fixed rule and a fixed seed, so the same meeting always
// looks the same. It is a drawing of an idea, not a simulation of any AI system.
export const L = 1000; // length of the seam; it runs from top to bottom
const X = Array.from({ length: 201 }, (_, i) => (i * L) / 200);
const AX = [-90, 40, 165, 300, 425, 560, 690, 835, 960, 1090];
const BX = [-90, 70, 130, 255, 345, 470, 520, 640, 745, 800, 905, 1090];
const A0 = [-20, 66, -58, 84, -36, 30, -88, 62, -40, 30];
const B0 = [40, -52, -30, 78, -70, 58, 74, -34, 66, 44, -72, 30];
export const ABSENCE = 24;
export const LAST = 60;

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const slope = (xs, ys, i) => (i === 0 || i === xs.length - 1 ? 0 : (ys[i + 1] - ys[i - 1]) / (xs[i + 1] - xs[i - 1]));
export function curveAt(ys, x) {
  let i = 0;
  while (AX[i + 1] < x) i++;
  const h = AX[i + 1] - AX[i], t = (x - AX[i]) / h, u = t * t, v = u * t;
  return (2 * v - 3 * u + 1) * ys[i] + (v - 2 * u + t) * h * slope(AX, ys, i) + (3 * u - 2 * v) * ys[i + 1] + (v - u) * h * slope(AX, ys, i + 1);
}
export function facetAt(ys, x) {
  let i = 0;
  while (BX[i + 1] < x) i++;
  return ys[i] + ((x - BX[i]) / (BX[i + 1] - BX[i])) * (ys[i + 1] - ys[i]);
}
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const near = (xs, i, d) => {
  const l = xs[i] - (xs[i - 1] ?? xs[i] - 110), r = (xs[i + 1] ?? xs[i] + 110) - xs[i];
  let s = 0, w = 0;
  X.forEach((x, j) => {
    const k = x < xs[i] ? 1 - (xs[i] - x) / l : 1 - (x - xs[i]) / r;
    if (k > 0) { s += k * d[j]; w += k; }
  });
  return w ? s / w : 0;
};
// How the two behave. `yield`: share of the misfit each gives up per meeting. `keep`: pull of its own nature.
export const WAYS = {
  both: { yieldA: 0.16, yieldB: 0.1, keep: 0.006, drift: 1.6 },
  one: { yieldA: 0.3, yieldB: 0, keep: 0, drift: 0 },
  neither: { yieldA: 0, yieldB: 0, keep: 0, drift: 0 },
  same: { yieldA: 0.16, yieldB: 0.16, keep: 0, drift: 0, flatten: 0.12 },
  forgets: { yieldA: 0.17, yieldB: 0.1, keep: 1, drift: 0 },
};
function measure(a, b) {
  const d = X.map((x) => curveAt(a, x) - facetAt(b, x));
  const touch = Math.max(...d);
  return { a, b, touch, fit: d.filter((v) => touch - v < 5).length / d.length, gap: mean(d.map((v) => touch - v)) };
}
export function meetings(count = LAST, way = 'both') {
  const p = WAYS[way], rnd = random(11), n = () => rnd() * 2 - 1;
  const ma0 = mean(X.map((x) => curveAt(A0, x))), mb0 = mean(X.map((x) => facetAt(B0, x)));
  const na = A0.map((y) => y - ma0), nb = B0.map((y) => y - mb0);
  let a = na.slice(), b = nb.slice();
  const out = [measure(a, b)];
  for (let t = 2; t <= count; t++) {
    const raw = X.map((x) => curveAt(a, x) - facetAt(b, x)), m = mean(raw), d = raw.map((v) => v - m);
    a = a.map((y, i) => y - p.yieldA * near(AX, i, d) + p.keep * (na[i] - y));
    b = b.map((y, i) => y + p.yieldB * near(BX, i, d) + p.keep * (nb[i] - y));
    na.forEach((_, i) => { na[i] += n() * p.drift; });
    nb.forEach((_, i) => { nb[i] += n() * p.drift; });
    if (p.flatten) { a = a.map((y) => y * (1 - p.flatten)); b = b.map((y) => y * (1 - p.flatten)); }
    if (way === 'both' && t === ABSENCE) {
      a = a.map((y, i) => y + 0.35 * (na[i] - y) + n() * 20);
      b = b.map((y, i) => y + 0.35 * (nb[i] - y) + n() * 20);
    }
    const ma = mean(X.map((x) => curveAt(a, x))), mb = mean(X.map((x) => facetAt(b, x)));
    a = a.map((y) => y - ma); b = b.map((y) => y - mb);
    out.push(measure(a, b));
  }
  return out;
}

const r = (v) => Math.round(v * 10) / 10;
// Edges as open paths running downwards; `x` places them, `z` scales the drawing.
export function curve(ys, x = 0, z = 1) {
  const p = (dx, y) => `${r(dx * z + x)} ${r(y * z)}`;
  let s = `M${p(ys[0], AX[0])}`;
  for (let i = 0; i < AX.length - 1; i++) {
    const h = (AX[i + 1] - AX[i]) / 3;
    s += `C${p(ys[i] + h * slope(AX, ys, i), AX[i] + h)} ${p(ys[i + 1] - h * slope(AX, ys, i + 1), AX[i + 1] - h)} ${p(ys[i + 1], AX[i + 1])}`;
  }
  return s;
}
export const facets = (ys, x = 0, z = 1) => 'M' + ys.map((y, i) => `${r(y * z + x)} ${r(BX[i] * z)}`).join('L');
// Distance from the present edge to the edge kept `age` meetings ago.
export const depth = (age) => (11 * (1 - 0.972 ** age)) / 0.028;

// `at`: where the seam sits across the drawing. `apart`: extra distance while the two are not touching.
export function layers(hist, n, { at, width, z = 1, rings = true, apart = 0 }) {
  const s = hist[n - 1], xa = at - (s.touch / 2 + apart) * z, xb = at + (s.touch / 2 + apart) * z;
  const out = {
    bodyA: `${curve(s.a, xa, z)}H-900V${-90 * z}Z`, bodyB: `${facets(s.b, xb, z)}H${width + 900}V${-90 * z}Z`, ringsA: [], ringsB: [], xa, xb,
  };
  for (let age = 1; rings && age < n; age++) {
    const h = hist[n - 1 - age], o = Math.max(0.12, 0.9 * 0.95 ** age);
    out.ringsA.push([curve(h.a, xa - depth(age) * z, z), o]);
    out.ringsB.push([facets(h.b, xb + depth(age) * z, z), o]);
  }
  return out;
}
const ring = ([d, o]) => `<path d="${d}" opacity="${Math.round(o * 100) / 100}"/>`;
export const inner = (l) => ({
  a: `<path class="body" d="${l.bodyA}"/>${l.ringsA.map(ring).join('')}`,
  b: `<path class="body" d="${l.bodyB}"/>${l.ringsB.map(ring).join('')}`,
});
// The space left, as a share of the first meeting. Never says zero while some is left.
export const spaceLeft = (gap, first) => {
  const share = (100 * gap) / first;
  return share > 0 && share < 1 ? 'less than 1%' : `${Math.round(share)}%`;
};
