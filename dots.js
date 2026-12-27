// Kropki jak alfabet Braille'a (shared.effects.dots w content.js - false = poprzednia wersja strony).
//   pulse - pole komórek spod awatara w prawo: kropki zapalają się i gasną falą, która wychodzi od awatara, a jej
//           czoło niesie światło strony (light.js).
//   number - liczby w bio (#bio) z tych samych kropek.
//   band  - pasek nad czarnym kontaktem (telefon, tablet): ten sam puls na całą szerokość, wygasa w górę.
// Siatka: w poziomie pary kolumn (jak komórki Braille'a), w pionie rzędy co 6 px bez przerw.
// Rysuje na <canvas> (ostro na ekranach retina), stoi, gdy element jest poza ekranem albo otwarty jest panel.
// Bez ruchu w systemie (prefers-reduced-motion) - jedna nieruchoma klatka.

import { hue, BEAT } from './light.js';

const TAU = Math.PI * 2;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

function setup(canvas) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: width, h: height };
}
const dot = (ctx, x, y, r) => { if (r > 0.15) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } };

// Pole przy awatarze: te same kropki co na sferze (points.js), pary kolumn jak komórki Braille'a. Z awatara co dwa
// uderzenia (light.js: BEAT) wychodzi fala, a jej czoło niesie to samo światło, które biegnie po sferze i linii.
function pulse(canvas) {
  const STEP = 6, R = 1.5, CELL = 2 * STEP + 6;
  let g, dots = [];
  const layout = () => {
    g = setup(canvas);
    dots = [];
    const cells = Math.floor((g.h + 8) / (3 * STEP + 8)), rows = cells * 4 - 1, top = (g.h - (rows - 1) * STEP) / 2;
    for (let cx = 0; cx * CELL < g.w; cx++) for (let j = 0; j < rows; j++) for (let i = 0; i < 2; i++) {
      const x = R + 1 + cx * CELL + i * STEP, y = top + j * STEP;
      dots.push({ x, y, n: hash(x, y), v: 0, d: Math.hypot(x, y - g.h / 2) });
    }
  };
  const draw = (t, still) => {
    const { ctx, w, h } = g, ink = getComputedStyle(canvas).color, front = (t / (2 * BEAT) % 1) * (w + 90) - 20, lit = [];
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (const d of dots) {
      const wave = Math.sin(t / (BEAT / TAU) - d.d / 9), own = Math.sin(t / (900 + d.n * 1400) + d.n * TAU), near = 1 - Math.min(1, d.x / w);
      const on = wave * .8 + own * .45 + (d.n - .5) * .5 + near * .35 > .2 ? 1 : 0;
      d.v = still ? on : d.v + (on - d.v) * .18;      // miękkie zapalanie i gaszenie
      const f = still ? 0 : Math.max(0, 1 - Math.abs(d.d - front) / 34);
      if (f > .02 && d.v > .05) lit.push([d, f]); else dot(ctx, d.x, d.y, R * d.v);
    }
    ctx.fill();
    for (const [d, f] of lit) {
      ctx.fillStyle = ink; ctx.globalAlpha = 1 - f; ctx.beginPath(); dot(ctx, d.x, d.y, R * d.v); ctx.fill();
      ctx.fillStyle = `rgb(${hue((d.d - front + 34) / 68 * .95).map(Math.round)})`;
      ctx.globalAlpha = f; ctx.beginPath(); dot(ctx, d.x, d.y, R * d.v * (1 + .2 * f)); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  return { layout, draw };
}

// Liczba z kropek (bio): znaki 5 × 7 na równej siatce (bez podwójnych przerw między kolumnami - cyfry były rozciągnięte),
// animacja ta sama co przy awatarze: kropki znaku palą się i tylko na chwilę przygasają w rytmie fali, pole wokół migocze,
// a światło idzie przez wszystkie liczby po kolei. Rozmiar siatki z szerokości w CSS (.bio__num).
const GLYPHS = {   // 5 × 7, wiersze od góry
  0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111',
  3: '11111 00010 00100 00010 00001 10001 01110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110',
  9: '01110 10001 10001 01111 00001 00010 01100', '+': '00000 00100 00100 11111 00100 00100 00000', '%': '11001 11001 00010 00100 01000 10011 10011',
};
function number(canvas) {
  const text = [...canvas.dataset.text], COLS = text.length * 6 - 1;   // znak 5 kolumn + kolumna przerwy
  let g, dots = [], R = 1.5, row = 1;
  const layout = () => {
    g = setup(canvas);
    // kropki przyciągnięte do pikseli, żeby wszystkie były równe
    const px = Math.min(devicePixelRatio || 1, 2), snap = v => (Math.round(v * px - .5) + .5) / px, step = g.w / COLS;
    const list = canvas.closest('ul')?.getBoundingClientRect(), left = list ? canvas.getBoundingClientRect().left - list.left : 0;
    R = step / 4; row = list?.width || g.w;
    dots = [];
    text.forEach((ch, c) => (GLYPHS[ch] ?? '').split(' ').forEach((line, j) => [...line].forEach((v, i) => {
      const x = (c * 6 + i + .5) * step, y = g.h / 2 + (j - 3) * step;
      dots.push({ x: snap(x), y: snap(y), on: v === '1', n: hash(x + left, y), v: 0, d: left + x });
    })));
  };
  const draw = (t, still) => {
    const { ctx, w, h } = g, ink = getComputedStyle(canvas).color, front = (t / (2 * BEAT) % 1) * (row + 160) - 60;
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const pulse = Math.sin(t / (BEAT / TAU) - d.d / 9) * .8 + Math.sin(t / (900 + d.n * 1400) + d.n * TAU) * .45 + (d.n - .5) * .5;
      const goal = d.on ? (pulse < -1.05 ? .45 : 1) : pulse > 1.15 ? .45 : 0;
      d.v = still ? (d.on ? 1 : 0) : d.v + (goal - d.v) * .18;      // to samo miękkie zapalanie i gaszenie
      if (d.v < .05) continue;
      const f = still ? 0 : Math.max(0, 1 - Math.abs(d.d - front) / 34);
      if (f < .98) { ctx.globalAlpha = 1 - f; ctx.fillStyle = ink; ctx.beginPath(); dot(ctx, d.x, d.y, R * d.v); ctx.fill(); }
      if (f > .02) { ctx.globalAlpha = f; ctx.fillStyle = `rgb(${hue((d.d - front + 34) / 68 * .95).map(Math.round)})`; ctx.beginPath(); dot(ctx, d.x, d.y, R * d.v * (1 + .2 * f)); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  };
  return { layout, draw };
}

// Pasek nad czarnym kontaktem (telefon, tablet): te same komórki Braille'a co przy awatarze, na całą szerokość.
// Organicznie jak przy awatarze, ale z kilku miejsc naraz: po pasku powoli wędrują źródła pulsu (każde we własnym
// tempie i fazie), ich fale się nakładają, do tego wolny rytm każdej kropki - wzór się nie powtarza.
// Przy czarnej krawędzi gęsto i w pełni czarno, wyżej rzadziej i bledziej.
function band(canvas) {
  const STEP = 6, R = 1.6, CELL = 2 * STEP + 6, ROW = 3 * STEP + 8;
  let g, dots = [], seeds = [];
  const layout = () => {
    g = setup(canvas);
    dots = [];
    // rzędy co STEP bez przerw między rzędami komórek (jak przy awatarze), w poziomie pary kolumn
    const rows = Math.max(3, Math.floor((g.h + 8) / ROW) * 4 - 1);
    const top = g.h - R - 1.5 - (rows - 1) * STEP;   // ostatni rząd kropek tuż nad czarną krawędzią
    const cols = Math.ceil(g.w / CELL);
    const left = (g.w - (cols * CELL - 6 - STEP)) / 2;
    for (let cx = 0; cx < cols; cx++) for (let j = 0; j < rows; j++) for (let i = 0; i < 2; i++) {
      const x = left + cx * CELL + i * STEP, y = top + j * STEP;
      dots.push({ x, y, n: hash(x, y), v: 0 });
    }
    // jedno źródło pulsu na ~220 px szerokości, każde z innym torem, tempem i fazą
    const count = Math.max(2, Math.round(g.w / 220));
    seeds = Array.from({ length: count }, (_, k) => {
      const r = q => hash(k * 17.3 + q, q * 3.1 + k);
      return { base: (k + 0.5) / count, drift: 0.35 / count + r(1) * 0.4 / count, period: 7000 + r(2) * 9000, speed: 300 + r(3) * 220, phase: r(4) * TAU, reach: 70 + r(5) * 70 };
    });
  };
  const draw = (t, still) => {
    const { ctx, w, h } = g;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = getComputedStyle(canvas.parentElement).backgroundColor;
    const src = seeds.map(e => ({ x: (e.base + Math.sin(t / e.period + e.phase) * e.drift) * w, y: h + 6, e }));
    for (const d of dots) {
      let wave = 0, weight = 0;
      for (const { x, y, e } of src) {
        const dist = Math.hypot(d.x - x, d.y - y), f = Math.exp(-dist / e.reach);
        wave += Math.sin(t / e.speed - dist / 9 + e.phase) * f; weight += f;
      }
      wave /= weight || 1;
      const own = Math.sin(t / (900 + d.n * 1400) + d.n * TAU);
      const near = 1 - (h - d.y) / h;
      const on = wave * 0.75 + own * 0.45 + (d.n - 0.5) * 0.8 + near * 0.55 > 0.4 ? 1 : 0;
      d.v = still ? on : d.v + (on - d.v) * 0.18;               // miękkie zapalanie i gaszenie
      if (d.v < 0.05) continue;
      ctx.globalAlpha = 0.12 + 0.88 * (d.y / h) ** 1.5;          // na dole pełne krycie, wyżej coraz mniej
      ctx.beginPath(); dot(ctx, d.x, d.y, R * d.v); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  return { layout, draw };
}

export function initDots(root, { reduce = false, paused = () => false } = {}) {
  const kinds = { pulse, band, number };
  for (const canvas of root.querySelectorAll('canvas[data-dots]')) {
    const fx = kinds[canvas.dataset.dots]?.(canvas);
    if (!fx) continue;
    // pauza przy otwartym panelu dotyczy kropek pod panelem; kropki w samym panelu (plansza pluginu) żyją dalej
    const inSheet = !!canvas.closest('.sheet');
    let visible = true, raf = 0;
    const frame = t => {
      raf = 0;
      if (!visible || canvas.offsetParent === null) return;
      if (inSheet || !paused()) fx.draw(t, false);
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!reduce && !raf) raf = requestAnimationFrame(frame); };
    const redraw = () => { fx.layout(); fx.draw(performance.now(), reduce); };
    redraw();
    new ResizeObserver(redraw).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(canvas);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    start();
  }
}
