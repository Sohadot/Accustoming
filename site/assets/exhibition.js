import { L, LAST, ABSENCE, meetings, curve, facets, depth } from './seam.js';
import { WORD, WIDTH, SPLIT } from './word.js';

const css = getComputedStyle(document.documentElement);
const [ROSE, DEEP, LIGHT] = ['--rose', '--deep', '--light'].map((n) => css.getPropertyValue(n).trim());
const still = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);

// A history with its kept edges prepared once. Edges only move and fade after that.
const cache = new Map();
function history(way) {
  if (!cache.has(way)) {
    const states = meetings(LAST, way);
    cache.set(way, states.map((s) => ({ ...s, pa: new Path2D(curve(s.a)), pb: new Path2D(facets(s.b)) })));
  }
  return cache.get(way);
}

// n may fall between two meetings; `apart` opens extra space between the two.
function draw(canvas, { way = 'both', n = 1, apart = 0, seam = 0.5, word = false, rings = true }) {
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const c = canvas.getContext('2d'), H = history(way);
  const zx = clamp(w / 1400, 0.42, 1.5), zy = Math.max(h / L, zx * 0.85), top = (h - L * zy) / 2;
  const k = Math.min(Math.floor(n), LAST), f = n - k, s = H[k - 1], q = H[Math.min(k, LAST - 1)];
  const touch = s.touch + (q.touch - s.touch) * f;
  // The bodies are centred on the space between them.
  const gap = s.gap + (q.gap - s.gap) * f;
  let at = seam * w, margin = 0, size = 0;
  if (word) {
    margin = clamp(w * 0.045, 16, 80);
    size = (w - 2 * margin) / WIDTH;
    at = margin + SPLIT * size;
  }
  const xa = at - (touch / 2 + apart) * zx, xb = at + (touch / 2 + apart) * zx;
  const place = (path, x) => {
    const p = new Path2D();
    p.addPath(path, new DOMMatrix([zx, 0, 0, zy, x, top]));
    return p;
  };
  const edgeA = curve(mix(s.a, q.a, f)), edgeB = facets(mix(s.b, q.b, f));
  const bodyA = place(new Path2D(`${edgeA}H-9000V-90Z`), xa), bodyB = place(new Path2D(`${edgeB}H9000V-90Z`), xb);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = LIGHT;
  c.fillRect(0, 0, w, h);
  c.fillStyle = ROSE;
  c.fill(bodyA);
  c.fillStyle = DEEP;
  c.fill(bodyB);
  if (rings) {
    c.lineWidth = clamp(zx * 1.5, 0.9, 1.9);
    for (let j = k; j >= 1; j--) {
      const age = n - j;
      if (age <= 0) continue;
      const near = Math.min(1, age), x = depth(age) * zx, fade = near * Math.max(0.13, 0.9 * 0.95 ** age);
      c.globalAlpha = fade;
      c.strokeStyle = DEEP;
      c.stroke(place(H[j - 1].pa, xa - x));
      c.strokeStyle = ROSE;
      c.stroke(place(H[j - 1].pb, xb + x));
    }
    c.globalAlpha = 1;
  }
  if (word) {
    const p = new Path2D();
    p.addPath(new Path2D(WORD), new DOMMatrix([size, 0, 0, size, margin, h * (wide.matches ? 0.44 : 0.6)]));
    c.fillStyle = DEEP;
    c.fill(p);
    c.save();
    c.clip(bodyB);
    c.fillStyle = ROSE;
    c.fill(p);
    c.restore();
  }
  return gap;
}

// Move a drawing from its present state to another one. Never longer than four seconds.
function player(canvas, first) {
  let state = first, frame = 0;
  const paint = () => draw(canvas, state);
  new ResizeObserver(paint).observe(canvas);
  wide.addEventListener('change', paint);
  return {
    set(next) { cancelAnimationFrame(frame); state = { ...state, ...next }; paint(); },
    to(next, ms = 2800, done) {
      cancelAnimationFrame(frame);
      const from = state, bump = next.bump || 0, end = { ...from, ...next, bump: 0 };
      if (still.matches || !ms) { state = end; paint(); done?.(); return; }
      let start;
      const step = (now) => {
        start ??= now;
        const t = clamp((now - start) / ms, 0, 1), e = ease(t);
        const n = from.n + (end.n - from.n) * e;
        // During the absence the two draw away from each other.
        const away = bump * Math.max(0, 1 - Math.abs(n - (ABSENCE - 0.5)) / 1.1);
        state = { ...end, n, apart: from.apart + (end.apart - from.apart) * e + away };
        if (t === 1) state = end;
        paint();
        if (t < 1) frame = requestAnimationFrame(step); else done?.();
      };
      frame = requestAnimationFrame(step);
    },
  };
}

// The page's own memory: one number, kept in this browser only.
const KEY = 'accustoming.meetings';
const store = {
  read() { try { return clamp(parseInt(localStorage.getItem(KEY), 10) || 0, 0, LAST); } catch { return 0; } },
  write(v) { try { localStorage.setItem(KEY, v); return true; } catch { return false; } },
  clear() { try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ } },
  sameVisit() { try { const seen = sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, '1'); return !!seen; } catch { return false; } },
};
const again = store.sameVisit();
let visits = Math.max(1, Math.min(LAST, store.read() + (again && store.read() ? 0 : 1)));
const kept = store.write(visits);

const hero = player(document.querySelector('#meet'), { n: visits, apart: 0, word: true });
if (!still.matches) { hero.set({ apart: 190 }); hero.to({ apart: 0 }, 2600); }
const memory = document.querySelector('#memory'), forget = document.querySelector('#forget');
function tell(forgotten) {
  memory.textContent = forgotten
    ? 'Forgotten. If you come back, it will be a first meeting again.'
    : !kept
      ? 'Your browser keeps nothing for this page, so every visit will be a first meeting.'
      : visits === 1
        ? 'This is your first meeting with this page. Come back, and the first screen will have kept a line from it.'
        : `This is your meeting number ${visits} with this page. The first screen has kept ${visits === 2 ? 'a line from the first' : `lines from the ${visits - 1} before it`}.`;
  forget.hidden = forgotten || !kept;
}
tell(false);
forget.addEventListener('click', () => {
  store.clear();
  visits = 1;
  hero.set({ n: 1 });
  tell(true);
  memory.focus();
});

// Each part of the exhibition moves once, from the meeting before it to its own.
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { seen.unobserve(e.target); e.target.play(); }
}, { threshold: 0.35 });
const side = (el) => (wide.matches ? +el.dataset.seam : 0.5);
for (const canvas of document.querySelectorAll('canvas[data-to]')) {
  const { from, to, bump } = canvas.dataset;
  const p = player(canvas, { n: still.matches ? +to : +from, apart: 0, seam: side(canvas) });
  wide.addEventListener('change', () => p.set({ seam: side(canvas) }));
  canvas.play = () => p.to({ n: +to, bump: +(bump || 0) }, 3600);
  if (!still.matches) seen.observe(canvas);
}

// The other ways it can go.
const WORDS = {
  both: 'Both yield, unequally, and each keeps its own kind of edge. The space between them narrows and stays open.',
  one: 'Only the curve yields. It keeps adjusting to an edge that never answers. That is adjustment, not accustoming to one another.',
  neither: 'They meet, and nothing passes between them. Forty meetings leave forty copies of the same line. Contact alone is not enough.',
  same: 'Both yield everything. The fit is perfect because there is no longer a curve or a facet, and so no other to be accustomed to.',
  forgets: 'Each meeting changes them a little and then is lost. Nothing is kept, so every meeting starts over.',
};
const form = document.querySelector('#ways'), range = document.querySelector('#count');
const out = document.querySelector('#reading'), meet = document.querySelector('#again');
const MAX = +range.max, lab = player(document.querySelector('#lab'), { n: MAX, apart: 0, seam: 0.5 });
const way = () => form.elements.way.value;
function read() {
  const H = history(way()), n = +range.value;
  const left = Math.round((100 * H[n - 1].gap) / H[0].gap);
  range.setAttribute('aria-valuetext', `Meeting ${n} of ${MAX}`);
  document.querySelector('#number').textContent = `Meeting ${n} of ${MAX}`;
  out.textContent = `${WORDS[way()]} Space left between them: ${left}% of the first meeting.`;
  meet.disabled = n >= MAX;
}
const view = () => ({ way: way(), rings: way() !== 'forgets' });
form.addEventListener('change', (e) => {
  if (e.target.name !== 'way') return;
  lab.set({ ...view(), n: 1, apart: 0 });
  lab.to({ n: MAX }, 3600);
  range.value = MAX;
  read();
});
range.addEventListener('input', () => { lab.set({ ...view(), n: +range.value, apart: 0 }); read(); });
meet.addEventListener('click', () => {
  range.value = +range.value + 1;
  lab.to({ ...view(), n: +range.value, apart: 0 }, 700);
  read();
  if (meet.disabled) range.focus();
});
document.querySelector('#restart').addEventListener('click', () => { range.value = 1; lab.set({ ...view(), n: 1, apart: 0 }); read(); });
form.addEventListener('submit', (e) => e.preventDefault());
form.hidden = false;
read();
