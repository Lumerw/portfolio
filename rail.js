// Oś „Jak pracuję”: trzy kropki kroków i linia z małych kropek. Oś pokazuje ten sam ruch co kształty obok
// (points.js → step, light.js → morph): kula = krok 1, kwadrat = 2, trójkąt = 3. Gdy kształt stoi, świeci jego kropka; gdy
// zmienia się w następny, światło płynie po linii - rusza z pierwszą kropką kształtu i dociera z ostatnią. Telefon (bez kształtów): własny zegar.
// Canvas zamiast wersji w CSS (.process__line, ::before), która zostaje bez JS.
import { hue, BEAT, morph } from './light.js';

const TAU = Math.PI * 2, STEP = 6, X = 16, PHASE = BEAT / 1000;   // X - środek osi w canvas
const LAND = .85, FADE = .5;   // światło dociera do kropki 0,85 s po starcie przejścia; kropka gaśnie 0,5 s po odpłynięciu
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
const css = v => hue(v).map(Math.round).join();

// clock() → który kształt i jaka jego część (rośnie bez końca) albo -1, gdy obok nic nie widać; null - licz własny czas
export function initRail(canvas, steps, { reduce = false, clock = () => null, paused = () => false } = {}) {
  const ctx = canvas.getContext('2d'), level = [0, 0, 0], passed = [0, 0, 0];
  let w = 0, h = 0, ys = [], dots = [], raf = 0, last = 0, own = 0, seen = false, tone = null, toneAt = 0;
  function fit() {
    const dpr = Math.min(3, devicePixelRatio || 1), o = canvas.getBoundingClientRect();
    w = o.width; h = o.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ys = steps.map(s => s.getBoundingClientRect().top - o.top + parseFloat(getComputedStyle(s, '::before').top));
    dots = [];
    for (let k = 0; k < ys.length - 1; k++) {   // równe odstępy ok. 6 px, z oddechem przy kropkach kroków
      const from = ys[k] + 8, to = ys[k + 1] - 8, n = Math.max(1, Math.round((to - from) / STEP));
      for (let i = 0; i <= n; i++) dots.push({ y: from + (to - from) * i / n, on: 0, n: Math.sin(dots.length * 12.9898) * 43758.5453 % 1 });
    }
  }
  const circle = (x, y, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  // miękka poświata: od promienia r0 do zera na r1
  const halo = (x, y, r0, r1, c, a) => {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (const [at, k] of [[0, 1], [.25, .62], [.5, .28], [.75, .08], [1, 0]]) g.addColorStop(at, `rgba(${c},${(a * k).toFixed(3)})`);
    circle(x, y, r1, g);
  };
  function draw(now, dt) {
    if (!tone || now - toneAt > 400) { toneAt = now; const cs = getComputedStyle(canvas); tone = [cs.color, cs.outlineColor]; }
    const [ink, rest] = tone, q = reduce ? -1 : clock() ?? own / PHASE, p = Math.floor(q) % 3, sec = (q - Math.floor(q)) * PHASE, prev = q < 1 ? -1 : (p + 2) % 3, t = now / 1000;
    const mark = innerHeight * .75 - canvas.getBoundingClientRect().top, soft = dt ? 1 - Math.exp(-7 * dt) : 1;
    ctx.clearRect(0, 0, w, h);
    // przebyta część linii ciemnieje z przewijaniem
    const base = (y, v, r) => {
      if (v < .99) circle(X, y, r, rest);
      if (v > .01) { ctx.globalAlpha = v; circle(X, y, r, ink); ctx.globalAlpha = 1; }
    };
    // światło: czoło to pierwsze kropki zmieniającego się kształtu, ogon - ostatnie
    const go = prev >= 0 && prev < 2, A = ys[prev], B = ys[p];
    const head = go ? A + (B - A) * morph(sec, 0) : 0, tail = go ? A + (B - A) * morph(sec, 1) : 0, len = Math.max(1, head - tail);
    for (const d of dots) {
      d.on += ((d.y <= mark ? 1 : 0) - d.on) * soft;
      const v = (head - d.y) / len, inside = go && d.y > A && d.y < B && v > 0 && v < 1;
      const f = inside ? Math.min(1, v / .12 + .15, (1 - v) / .45) * clamp(len / 14) : 0, sway = f * Math.sin(t * 5 - d.y / 9 + d.n) * 1.3;
      if (f < .98) { ctx.globalAlpha = 1 - f; base(d.y, d.on, .85); ctx.globalAlpha = 1; }
      if (f > .02) {
        const c = css(v * .95), r = .85 + f * (.75 + .25 * Math.sin(t * 7 - d.y / 5));
        halo(X + sway, d.y, 0, 9, c, .2 * f);
        circle(X + sway, d.y, r, `rgba(${c},${f.toFixed(3)})`);
      }
    }
    ys.forEach((y, k) => {
      // kropka świeci tak długo, jak stoi jej kształt: raz przechodzi przez wszystkie kolory (start - bez czekania na światło)
      const from = q < 1 || (q < 2 && k === prev) ? 0 : LAND, age = q < 0 ? -1 : k === p ? sec - from : k === prev ? sec + PHASE - from : -1;
      const e = clamp(age / (PHASE + FADE - from)), want = age < 0 ? 0 : k === p ? smooth(age / .25) : 1 - smooth(sec / FADE);
      level[k] += (want - level[k]) * (dt ? 1 - Math.exp(-12 * dt) : 1);
      passed[k] += ((y <= mark ? 1 : 0) - passed[k]) * soft;
      const f = level[k], r = 2.5 * (1 + .3 * level[k] + .25 * f);
      base(y, Math.max(passed[k], level[k]), r);
      if (f < .02) return;
      const c = css(e * .95);
      halo(X, y, r * .8, 14, c, .42 * f);
      circle(X, y, r, `rgba(${c},${f.toFixed(3)})`);
    });
  }
  const frame = now => {
    raf = 0;
    if (!seen || document.hidden) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    if (!paused()) { own += dt; if (w) draw(now, dt); }
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (reduce) { if (w) { tone = null; draw(performance.now(), 0); } } else if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { fit(); run(); }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) own = 0; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  if (reduce) { addEventListener('scroll', run, { passive: true }); new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }
}
