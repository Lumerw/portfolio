// Relacje jako sceny HTML (story.js): zamiast wideo rysuje je przeglądarka, więc są ostre, układają się same w 16:9 i 9:16,
// mówią językiem strony, a przycisk na końcu naprawdę działa. Każda scena trwa najwyżej 15 s: { ms, hold, frame(t) } - wygląd
// zależy tylko od czasu t (ms), więc pauza i podgląd dowolnej chwili działają same. hold: na końcu czeka na decyzję.
//   portfolio - chaos ze znaków i napisów składa się w kulę; każda jej kropka jest na zmianę kropką, logo albo pracą,
//               szarpnięcia kamery z rozmyciem (jak w rolce z After Effects), prace 3D na cały kadr → hasło
//   proces    - narzędzia trzech kroków połączone w jeden długi łańcuch, po którym jedzie kamera i biegnie światło
//   kontakt   - ręka wybiera dzień i godzinę w kalendarzu → zaproszenie
// Teksty: content.js → pl/en.stories.scenes i process.steps. Montaż prac: assets/story/prace-*.mp4 (H.264: 1440p, 1080p i pionowo).
import { hue, BEAT } from './light.js';
import { TOOLS } from './tool-icons.js';

const TAU = Math.PI * 2, clamp = x => Math.min(1, Math.max(0, x));
const ease = x => { const t = clamp(x); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const out = x => 1 - Math.pow(1 - clamp(x), 4);
const at = (t, from, ms, f = ease) => f((t - from) / ms);            // 0 → 1 od chwili from
const show = (t, from, to = Infinity, ms = 420) => at(t, from, ms) * (1 - at(t, to, ms * .8));
const node = (cls, html = '', tag = 'div') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rise = (el, v, px = 14) => { el.style.opacity = v.toFixed(3); el.style.transform = `translateY(${((1 - v) * px).toFixed(1)}px)`; el.style.visibility = v < .01 ? 'hidden' : ''; };

function cta(label, go) {
  const b = node('sc__cta', esc(label), 'button');
  b.type = 'button'; b.onclick = go;
  return b;
}
function canvas(root) {
  const cv = node('sc__dots', '', 'canvas'), ctx = cv.getContext('2d');
  root.append(cv);
  return Object.assign(() => {
    const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }, { el: cv });
}
const rgb = el => getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number);
const mixInk = (ink, c, f) => [0, 1, 2].map(n => Math.round(ink[n] + (c[n] - ink[n]) * f));
const spiral = n => Array.from({ length: n }, (_, i) => { const y = -1 + 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q, y, Math.sin(a) * q]; });
const N = 730, BALL = spiral(N), HORIZON = spiral(2900);   // HORIZON - ta sama kula do finału, gęstsza, bo dużo większa

/* ---------- Portfolio ---------- */
// Miejsca na karty: rzadka spirala o równych odstępach, żeby między kartami zawsze był pas kropek. n - kierunek, u / v - osie
// karty, w - kiedy dochodzi fala zmiany (0-1), h - los. Karta mieści się w kwadracie SIDE (ułamek promienia).
const P = 104, SIDE = .205, hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const SPOTS = Array.from({ length: P }, (_, i) => {
  const y = -1 + 2 * (i + .5) / P, q = Math.sqrt(1 - y * y), lo = i * 2.39996, so = Math.sin(lo), co = Math.cos(lo);
  return { i, n: [so * q, y, co * q], u: [co, 0, -so], v: [-so * y, q, -co * y], w: clamp((y + 1) / 2 * .8 + hash(i) * .2), h: hash(i + 500) };
});
// Każda kropka kuli zna najbliższą kartę i swoje miejsce względem niej - znika tylko pod rozwiniętą kartą
const NEAR = BALL.map(b => {
  let best = 0, top = -2;
  SPOTS.forEach((s, i) => { const d = b[0] * s.n[0] + b[1] * s.n[1] + b[2] * s.n[2]; if (d > top) { top = d; best = i; } });
  const s = SPOTS[best], along = a => Math.abs(b[0] * a[0] + b[1] * a[1] + b[2] * a[2]);
  return [best, along(s.u), along(s.v)];
});
// Co pokazują kropki: od ms → loga / prace / nic (same kropki). Fala idzie przez kulę WAVE ms, każda zmiana trwa FLIP ms.
const WAVE = 420, FLIP = 300;
const TURNS = [[-900, 'logos'], [1650, null], [2100, 'works'], [3150, 'logos'], [3900, null], [4200, 'works'], [5350, null], [5650, 'logos'], [6150, 'works']];
const CUTS = [1000, 1000, 900, 700, 800, 700, 900], FILM = 7000, EAT = FILM + CUTS.reduce((a, b) => a + b), OUT = EAT + 520;   // ms: ujęcia, start montażu, kropki go zjadają, finał
// Szeroki kadr: kula nie wchodzi w lewe 38% - tam stoją hasła (.sc__say).
// Kamera: [od ms, czas przejścia, szeroki kadr, wysoki kadr, pitch, yaw]; r - promień, x / y - środek (ułamki kadru)
const CAM = [
  [0, 0, { x: .5, y: .5, r: .34 }, { x: .5, y: .46, r: .4 }, -.5, -4.5],
  [0, 1500, { x: .7, y: .5, r: .41 }, { x: .5, y: .42, r: .44 }, -.28, 0],
  [2700, 540, { x: .93, y: .92, r: .98 }, { x: .3, y: .8, r: 1.2 }, .2, 2.6],
  [4700, 540, { x: .75, y: .5, r: .6 }, { x: .5, y: .5, r: .8 }, 1.5, 4.6],
  [6500, 540, { x: .5, y: .5, r: 4.6 }, { x: .5, y: .5, r: 5.2 }, .02, 6.4],
  [EAT, 1, { x: .5, y: 1.797, r: 1.087 }, { x: .5, y: 1.1, r: .7 }, -.25, 7.2],   // finał: wielka kula jak horyzont pod hasłem i przyciskiem (.sc__center.is-top)
];
const whip = x => { const t = clamp(x); return t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2; };   // ostre szarpnięcie
function camera(t, tall) {
  let c = null;
  for (const [from, ms, L, W, pitch, yaw] of CAM) {
    const to = { ...(tall ? W : L), pitch, yaw };
    if (!c) { c = to; continue; }
    if (t < from) break;
    const k = from === 0 ? out((t - from) / ms) : whip((t - from) / ms);
    c = Object.fromEntries(Object.keys(to).map(n => [n, c[n] + (to[n] - c[n]) * k]));
  }
  return { ...c, yaw: c.yaw + t * .0003 };
}
// [plik albo napis, wielkość, jednokolorowe]
// znaki zaprojektowane przez Wojtka: assets/story/znaki (czarne pola to wycięcia, więc działają też w trybie ciemnym)
const LOGOS = [['assets/teraz/wordmark-black.svg', 1.15, true], ['assets/story/znaki/kwiat.svg', .82, true], ['assets/loom/sygnet.svg', .85], ['assets/story/znaki/p500.svg', 1.1, true], ['=3D', .85], ['assets/story/znaki/strzala.svg', .98, true], ['assets/rehab/logo-her.svg', .8, true], ['assets/story/znaki/oko.svg', .7, true], ['assets/teraz/sygnet.svg', .72], ['assets/story/znaki/synesthesia.svg', 1.38, true], ['=AI', .74], ['assets/story/znaki/plamy.svg', .86, true], ['assets/loom/logo.svg', 1.25, true], ['assets/story/znaki/r.svg', .8, true], ['assets/rehab/sygnet.png', .7], ['assets/story/znaki/snoopy.svg', 1.28, true], ['=Motion', 1.2], ['assets/story/znaki/kolo.svg', .78, true], ['=Brand', 1.12], ['=UX/UI', 1.12]];
const WORKS = [...Array.from({ length: 21 }, (_, i) => `assets/archive/${String(i + 1).padStart(2, '0')}.webp`), 'assets/teraz/cover-card.webp', 'assets/loom/cover-card.webp', 'assets/rehab/cover-card.webp', 'assets/motion/sphere/nightspot.webp', 'assets/motion/sphere/smok.webp', 'assets/motion/sphere/reactor.webp'];

// Film w scenie. Safari potrafi zatrzymać obraz, choć czas filmu biegnie dalej, więc pilnujemy klatek, które naprawdę trafiły na
// ekran (requestVideoFrameCallback): gdy stoją, film rusza od bieżącego miejsca w nowym elemencie <video>.
const STUCK = 450;
function filmPlayer() {
  const el = node('sc__film');
  let v = null, src = '', shown = null, seenAt = 0, tries = 0, scaled = '';
  function make(from = 0) {
    const old = v, n = v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src });
    shown = old ? shown : null; seenAt = 0;
    const seen = (_, m) => { if (v !== n) return; shown = m.mediaTime * 1000; seenAt = performance.now(); old?.remove(); n.requestVideoFrameCallback(seen); };
    n.requestVideoFrameCallback?.(seen);
    if (from) n.addEventListener('loadedmetadata', () => { n.currentTime = from; }, { once: true });
    if (old && !n.requestVideoFrameCallback) old.remove(); else old?.pause();   // stary kadr znika dopiero, gdy nowy pokaże obraz
    el.append(n);
  }
  return {
    el,
    load(url) { if (url === src) return; src = url; tries = 0; el.replaceChildren(); v = null; make(); },
    stop: () => v?.pause(),
    shown: () => (v?.requestVideoFrameCallback ? shown : v?.currentTime > 0 ? v.currentTime * 1000 : null),
    at(ms, on, run) {
      el.classList.toggle('is-on', on);
      const s = on ? `scale(${(1.25 - .25 * out(ms / 420)).toFixed(4)})` : '';
      if (s !== scaled) el.style.transform = scaled = s;
      if (!run) { if (!v.paused) v.pause(); seenAt = 0; return; }
      const now = performance.now(), sec = Math.max(0, ms / 1000);
      if (v.paused && !v.ended) { if (Math.abs(v.currentTime - sec) > .15) v.currentTime = sec; seenAt = now; v.play().catch(() => {}); return; }
      if (!v.requestVideoFrameCallback || v.ended || v.readyState < 3 || v.seeking || !v.duration || v.currentTime > v.duration - .3) { seenAt = now; return; }
      if (seenAt && now - seenAt > STUCK && tries < 3) { tries++; make(sec + .1); }
    },
  };
}

function portfolio(root, { copy, go, abs, reduce }) {
  const ms = 15000, paint = canvas(root), reel = filmPlayer();
  const eat = canvas(root), say = node('sc__say'), last = node('sc__center');
  root.insertBefore(reel.el, eat.el);
  const title = node('sc__title', esc(copy.title), 'p'), btn = cta(copy.cta, () => go('portfolio')), early = cta(copy.cta, () => go('portfolio'));
  early.classList.add('is-right');
  last.classList.add('is-top');
  last.append(title, btn); root.append(say, early, last);
  const ink = rgb(root), frame = root.closest('.st__frame');
  const load = src => { const i = new Image(); i.src = abs(src); return i; };
  // napis Helvetiką jako obrazek
  const word = txt => { const c = document.createElement('canvas'), g = c.getContext('2d'), f = '700 120px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.font = f; c.width = Math.ceil(g.measureText(txt).width) + 8; c.height = 128; g.font = f; g.fillStyle = `rgb(${ink})`; g.textBaseline = 'middle'; g.fillText(txt, 4, 68); return c; };
  const sets = { works: WORKS.map(src => ({ img: load(src), k: 1 })), logos: LOGOS.map(([src, k, mono]) => (src[0] === '=' ? { img: word(src.slice(1)), k } : { img: load(src), k, mono })) };
  const size = im => [im.naturalWidth || (im.tagName === 'CANVAS' ? im.width : 0), im.naturalHeight || (im.tagName === 'CANVAS' ? im.height : 0)];
  // jednokolorowe logo w kolorze tuszu (tryb ciemny też) - raz, na małym canvas
  const tint = x => {
    if (!x.mono || !x.img.naturalWidth) return x.img;
    if (!x.cv) { const c = x.cv = document.createElement('canvas'), g = c.getContext('2d'); c.width = 320; c.height = Math.round(320 * x.img.naturalHeight / x.img.naturalWidth); g.drawImage(x.img, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${ink})`; g.fillRect(0, 0, c.width, c.height); }
    return x.cv;
  };
  let line = -1;

  // Stan kropki: co pokazuje i jak bardzo jest rozwinięta (0 - kropka, 1 - karta)
  function state(s, t) {
    let a = null, b = null, at0 = -1e9;
    for (const [from, set] of TURNS) { const x = from + s.w * WAVE; if (t < x) break; a = b; b = set; at0 = x; }
    const q = clamp((t - at0) / FLIP), pop = x => { const v = clamp(x); return 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2; };   // lekkie przestrzelenie
    if (a && b) return q < .4 ? [a, 1 - q / .4] : [b, pop((q - .4) / .6)];
    return b ? [b, pop(q)] : [a, 1 - q];
  }
  function globe({ ctx, w, h }, t, c, { plain = false, alpha = 1 }) {
    const R = c.r * (h > w ? w : h), X = c.x * w, Y = c.y * h, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    const turn = ([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
    const dot = (x, y, f, i, k, n) => {
      const d = ((t / (2 * BEAT) - i / n) % 1 + 1) % 1 / .3, lit = d < 1 ? Math.min(1, d / .15, (1 - d) / .4) : 0;
      ctx.fillStyle = `rgba(${mixInk(ink, hue(d * .95), lit)},${(alpha * Math.min(1, .16 + .7 * f * f + lit * .3)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, k * (.75 + .85 * f) * Math.min(2.4, Math.sqrt(R / 230)) * (1 + .3 * lit), 0, TAU); ctx.fill();
    };
    if (plain) {
      // światło przechodzi przez widoczny wycinek kuli tak, jak wcześniej przez całą
      const part = Math.min(1, (h - Y + R) / (2 * R));
      for (const b of HORIZON) { const p = turn(b), x = X + p[0] * R, y = Y + p[1] * R; if (y < h + 4 && x > -4 && x < w + 4) dot(x, y, (p[2] + 1) / 2, (b[1] + 1) / 2 / part, .85, 1); }
      return;
    }
    const dpr = ctx.getTransform().a, side = R * SIDE, cards = [], cover = [];
    for (const s of SPOTS) {
      const n = turn(s.n), [set, k] = state(s, t);
      // start: znaki wpadają z zewnątrz kadru, każdy w swoim momencie, i siadają na kuli
      const fly = t < 1700 ? (1 - clamp((t - s.h * 620) / 880)) ** 3 : 0;
      const it = set && sets[set][(s.i * 7 + (s.i / 11 | 0)) % sets[set].length], [iw, ih] = it ? size(it.img) : [0, 0], a = iw / ih || 1, q = SIDE * (it?.k ?? 1);
      const W = a > 1 ? q : q * a, H = a > 1 ? q / a : q;   // rozmiar karty w promieniach kuli
      cover[s.i] = fly > .02 || k < .02 || !iw ? null : [W / 2 * k + .022, H / 2 * k + .022];
      const far = 1 + fly * (3.2 + 2.5 * s.h), x = X + n[0] * R * far, y = Y + n[1] * R * far, m = side * (1 + fly * 5);
      if (x < -m * 2 || x > w + m * 2 || y < -m * 2 || y > h + m * 2) continue;
      if (iw && k > .02 && (n[2] > .05 || fly > .02)) cards.push([s, n, it, W * R * k, H * R * k, fly, x, y]);
    }
    // kropki: cała kula, z miejscem na rozwinięte karty; na starcie pojawiają się, gdy znaki już siadają
    const born = clamp((t - 700) / 700);
    if (born) BALL.forEach((b, i) => {
      const [c, du, dv] = NEAR[i], z = cover[c];
      if (z && du < z[0] && dv < z[1]) return;
      const p = turn(b), x = X + p[0] * R, y = Y + p[1] * R;
      if (p[2] < -.15 || x < -4 || x > w + 4 || y < -4 || y > h + 4) return;
      dot(x, y, (p[2] + 1) / 2, i, 1.05 * born, N);
    });
    cards.sort((p, q) => p[1][2] - q[1][2]);
    for (const [s, n, it, cw, ch, fly, x, y] of cards) {
      const u = turn(s.u), v = turn(s.v), f = clamp(fly * 4), grow = 1 + fly * 4.5, W = cw * grow, H = ch * grow;
      const tilt = (s.h - .5) * 1.1 * fly;   // w locie karta patrzy na wprost, na kuli leży na powierzchni
      const m = [u[0] * (1 - f) + Math.cos(tilt) * f, u[1] * (1 - f) + Math.sin(tilt) * f, v[0] * (1 - f) - Math.sin(tilt) * f, v[1] * (1 - f) + Math.cos(tilt) * f];
      ctx.setTransform(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, x * dpr, y * dpr);
      ctx.globalAlpha = alpha * (fly > .02 ? 1 : Math.min(1, n[2] * 5));
      ctx.drawImage(tint(it), -W / 2, -H / 2, W, H);
    }
    ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  return {
    ms,
    pause: () => { reel.stop(); frame.classList.remove('on-film'); },
    frame(t, run) {
      const g = paint(), { w, h } = g, up = h > w, c = camera(t, up), final = t >= EAT;
      // iPad i telefon: 1080p wystarcza na ich ekran i dekoduje się lżej
      reel.load(abs(`assets/story/prace-${up ? '9x16' : w * devicePixelRatio > 1920 && !matchMedia('(pointer: coarse)').matches ? '16x9' : '16x9-1080'}.mp4?v=3`));   // v: po podmianie pliku nikt nie dostaje starego z pamięci
      if (t < FILM + 120 || final) {
        // rozmycie w ruchu: przy szybkim szarpnięciu kilka położeń naraz
        const o = camera(t - 34, up), fast = final || t < 1500 ? 0 : Math.abs(c.r - o.r) * 5 + Math.abs(c.yaw - o.yaw) * 1.6 + Math.abs(c.y - o.y) * 5 + Math.abs(c.pitch - o.pitch) * 1.6, n = fast > .16 ? 7 : 1;
        for (let i = 0; i < n; i++) globe(g, final ? t + BEAT * .75 : t, n > 1 ? camera(t - i * 6, up) : c, {   // finał: światło idzie po widocznej, górnej części kuli
           plain: final, alpha: n > 1 ? .28 : final ? .8 : 1 });
      }
      // montaż prac na cały kadr
      const on = t >= FILM && t < OUT, white = on && t < EAT + 120;
      frame.classList.toggle('on-film', white);   // nagłówek popupu biały na filmie
      paint.el.classList.toggle('is-low', up && t < FILM && t > 1500);   // telefon: kula wygasa nad hasłem
      reel.at(t - FILM, on, on && run && !reduce);
      // kropki w kolorze tła rosną falą i zjadają film
      const e = eat(), p = (t - EAT) / (OUT - EAT);
      if (p > 0 && p < 1.05) {
        const G = Math.max(18, Math.min(w, h) / 22), far = Math.hypot(w, h) / 2;
        e.ctx.fillStyle = getComputedStyle(frame).backgroundColor; e.ctx.beginPath();
        for (let y = G / 2; y < h + G; y += G) for (let x = G / 2; x < w + G; x += G) { const r = G * .74 * ease(p * 1.9 - Math.hypot(x - w / 2, y - h / 2) / far * .9); if (r > .3) { e.ctx.moveTo(x + r, y); e.ctx.arc(x, y, r, 0, TAU); } }
        e.ctx.fill();
      }
      // hasła; podpisy ujęć według klatki, którą naprawdę widać, nie zegara
      const L = [[1400, 2650], [2960, 4650], [4960, 6480]], clip = reel.shown() ?? t - FILM;
      let cut = 0; while (cut < CUTS.length - 1 && clip >= CUTS.slice(0, cut + 1).reduce((a, b) => a + b)) cut++;
      const j = on ? (white ? 3 + cut : -1) : L.findIndex(([a, b]) => t >= a && t < b);
      if (j !== line) { line = j; if (j >= 0) say.innerHTML = copy.says[j].map((x, i) => `<p class="${i === 1 ? 'sc__loud' : 'sc__soft'}">${esc(x)}</p>`).join(''); say.classList.toggle('on-film', j > 2); }
      rise(say, j < 0 ? 0 : j > 2 ? 1 : show(t, L[j][0], L[j][1] - 200, 260), 22);
      rise(early, show(t, FILM + 350, EAT - 40, 320));   // przycisk już przy pracach, nie dopiero na końcu
      rise(title, show(t, OUT - 180, Infinity, 380), 26); rise(btn, show(t, OUT + 60, Infinity, 300));
    },
  };
}

/* ---------- Proces: narzędzia połączone w jeden długi łańcuch ---------- */
// Trzy kroki obok siebie co GAP, w środku każdego główne narzędzie. Narzędzie: [krok, x, y, wielkość]; połączenia: pary.
// Kolejność na liście = kolejność rysowania.
const GAP = 1.62, KIT = {
  claude: [0, .02, 0, 1.5], clickup: [0, -.4, -.42], figma0: [0, .1, -.54], canva: [0, -.56, -.06], ads: [0, -.44, .34], miro: [0, .5, -.24], meta: [0, .02, .54], drive: [0, .48, .26],
  figma: [1, 0, .02, 1.5], adobe: [1, -.5, -.3], ae: [1, -.44, .36], blender: [1, .1, .54], unreal: [1, .54, .22], claude2: [1, .24, -.5],
  next: [2, .02, .02, 1.5], github: [2, -.42, -.42], ts: [2, -.54, .16], react: [2, -.18, .54], supabase: [2, .42, .42], stripe: [2, .56, -.12], cloudflare: [2, .16, -.54],
};
const LINKS = [
  ['clickup', 'claude'], ['clickup', 'figma0'], ['figma0', 'claude'], ['canva', 'claude'], ['clickup', 'canva'], ['canva', 'ads'], ['ads', 'claude'], ['figma0', 'miro'], ['miro', 'claude'],
  ['ads', 'meta'], ['meta', 'claude'], ['drive', 'claude'], ['meta', 'drive'], ['miro', 'drive'],
  ['miro', 'adobe'], ['drive', 'ae'], ['meta', 'ae'], ['drive', 'adobe'], ['adobe', 'figma'], ['adobe', 'ae'], ['ae', 'figma'], ['ae', 'blender'], ['blender', 'figma'], ['blender', 'unreal'], ['unreal', 'figma'], ['claude2', 'figma'], ['claude2', 'unreal'], ['adobe', 'claude2'],
  ['figma', 'next'], ['claude2', 'github'], ['unreal', 'ts'], ['blender', 'react'], ['github', 'next'], ['github', 'ts'], ['ts', 'next'], ['ts', 'react'], ['react', 'next'], ['react', 'supabase'], ['supabase', 'next'], ['supabase', 'stripe'], ['stripe', 'next'], ['cloudflare', 'next'], ['cloudflare', 'stripe'], ['github', 'cloudflare'],
];
function proces(root, { copy, steps, get, go }) {
  const STEP = 3250, ms = 3 * STEP + 250, paint = canvas(root), text = node('sc__steps'), ink = rgb(root), frame = root.closest('.st__frame');
  paint.el.classList.add('is-chain');   // łańcuch wygasa przed tekstem
  const parts = steps.map((s, i) => node('sc__stage', `<p class="sc__no">0${i + 1}</p><p class="sc__title">${esc(s.title)}</p><p class="sc__line sc__get">${esc(get)} <b>${esc(s.result)}</b></p>`)), btn = cta(copy.cta, () => go('proces'));
  text.append(...parts); root.append(text, btn);
  const icons = Object.fromEntries(Object.keys(KIT).map(k => [k, new Path2D(TOOLS[k.replace(/\d/, '')])]));
  const keys = Object.keys(KIT), stepOf = id => KIT[id][0];
  // kiedy pojawia się narzędzie i połączenie: w swoim kroku, jedno po drugim
  const bornAt = id => KIT[id][0] * STEP + 160 + keys.filter(k => KIT[k][0] === KIT[id][0]).indexOf(id) * 130;
  const links = LINKS.map(([a, b], i) => ({ a, b, i, at: Math.max(bornAt(a), bornAt(b), stepOf(b) * STEP) + 120, bend: (hash(i + 40) - .5) * .5 }));
  return {
    ms,
    frame(t) {
      const { ctx, w, h } = paint(), tall = h > w, bg = getComputedStyle(frame).backgroundColor, U = tall ? w * .69 : h * .62, X0 = tall ? w / 2 : w * .71, Y0 = tall ? h * .33 : h * .5;
      const p = Math.min(2, Math.floor(t / STEP)), u = t - p * STEP;
      // kamera jedzie wzdłuż łańcucha, w połowie drogi lekko się oddala
      const k = p ? whip((u + 120) / 700) : 1, pos = p ? p - 1 + k : 0, zoom = 1 - .24 * Math.sin(Math.PI * k) * (p ? 1 : 0), dy = Math.sin(t / 900) * .012;
      const at2 = (x, y) => [X0 + (x - pos * GAP) * U * zoom, Y0 + (y + dy) * U * zoom];
      const spot = id => { const [s, x, y] = KIT[id], i = keys.indexOf(id); return [s * GAP + x + Math.sin(t / 1100 + i * 2.1) * .012, y + Math.cos(t / 1300 + i * 1.7) * .014]; };
      const seen = x => x > -U * .3 && x < w + U * .3;
      // połączenia: kropkowane łuki, po każdym biegną impulsy światła
      for (const l of links) {
        const grow = ease((t - l.at) / 420);
        if (grow <= 0) continue;
        const A = at2(...spot(l.a)), B = at2(...spot(l.b)), dx = B[0] - A[0], dy2 = B[1] - A[1], len = Math.hypot(dx, dy2);
        if (!seen(A[0]) && !seen(B[0])) continue;
        const cx = (A[0] + B[0]) / 2 - dy2 * l.bend, cy = (A[1] + B[1]) / 2 + dx * l.bend, n = Math.max(6, Math.round(len / 7));
        const pulse = ((t / (900 + 500 * hash(l.i + 9)) + hash(l.i)) % 1.35);
        for (let q = 0; q <= n * grow; q++) {
          const s = q / n, x = (1 - s) ** 2 * A[0] + 2 * (1 - s) * s * cx + s * s * B[0], y = (1 - s) ** 2 * A[1] + 2 * (1 - s) * s * cy + s * s * B[1];
          const d = (pulse - s) / .3, lit = d > 0 && d < 1 && grow > .95 ? Math.min(1, (1 - d) / .5, d / .12) : 0;
          ctx.fillStyle = `rgba(${mixInk(ink, hue(d * .9 + l.i * .13), lit)},${(.46 + .54 * lit).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(x, y, 1.05 + 1.35 * lit, 0, TAU); ctx.fill();
        }
      }
      // narzędzia: kółka z logo
      const r = U * zoom * .088;
      for (const id of keys) {
        const q = clamp((t - bornAt(id)) / 420);
        if (!q) continue;
        const [x, y] = at2(...spot(id)), s = r * (KIT[id][3] ?? 1) * (1 + 2.6 * (q - 1) ** 3 + 1.6 * (q - 1) ** 2);
        if (!seen(x) || s < .5) continue;
        ctx.fillStyle = bg; ctx.strokeStyle = `rgba(${ink},.32)`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(x - s * .52, y - s * .52); ctx.scale(s * 1.04 / 24, s * 1.04 / 24); ctx.fillStyle = `rgb(${ink})`; ctx.fill(icons[id]);   // reguła nonzero - z evenodd logo Figmy traciło kształt
         ctx.restore();
      }
      parts.forEach((el, i) => [...el.children].forEach((c, n) => rise(c, show(t, i * STEP + 90 + n * 90, i < 2 ? (i + 1) * STEP - 190 : Infinity, 320), 18)));
      rise(btn, show(t, 2 * STEP + 700));
    },
  };
}

/* ---------- Kontakt ---------- */
function kontakt(root, { copy, go, avatar }) {
  const ms = 8000, DAY = 16, SLOT = 1;
  const hook = node('sc__center', `<p class="sc__title">${esc(copy.hook)}</p>`), cal = node('sc__cal'), end = node('sc__center'), cur = node('sc__cursor', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 11.5-7 .9 4 7.4-2.9 1.5-3.9-7.5L4 20.500z"/></svg>');
  cal.innerHTML = `<p class="sc__small">${esc(copy.pick[0])}</p><div class="sc__days">${copy.days.map(d => `<b>${esc(d)}</b>`).join('')}${Array.from({ length: 28 }, (_, i) => `<i${i % 7 > 4 || i < 3 ? ' class="off"' : ''}>${i + 1}</i>`).join('')}</div><div class="sc__slots">${['9:30', '11:00', '13:00', '15:30'].map(s => `<i>${s}</i>`).join('')}</div>`;
  const title = node('sc__title', esc(copy.title), 'p'), line = node('sc__small', esc(copy.line), 'p'), face = node('sc__face', `<img src="${esc(avatar)}" alt="">`), btn = cta(copy.cta, () => go('kontakt'));
  end.append(face, title, line, btn); root.append(hook, cal, cur, end);
  const label = cal.firstChild, days = cal.querySelector('.sc__days'), day = days.querySelectorAll('i')[DAY], slots = cal.querySelector('.sc__slots'), slot = slots.children[SLOT];
  const mid = el => { const a = root.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; };
  // Ruch ręki: [od, do (ms), dokąd, wygięcie toru]. Jeden pewny ruch na cel, po lekkim łuku: szybki start, długie, dokładne
  // wyhamowanie, chwila bezruchu i dopiero klik.
  const CLICK = [2900, 4560];
  const corner = () => [root.clientWidth * .86, root.clientHeight * 1.04];
  const PATH = [[1620, 2660, day, .2], [3300, 4300, slot, -.22]];
  const reach = q => { const x = clamp(q) ** .8; return x * x * x * (10 - 15 * x + 6 * x * x); };
  function hand(t) {
    let from = corner(), pos = from;
    for (const [a, b, el, bend] of PATH) {
      if (t < a) break;
      const to = mid(el), aim = [to[0] + 2, to[1] + 4], q = reach((t - a) / (b - a)), dx = aim[0] - from[0], dy = aim[1] - from[1], arc = Math.sin(q * Math.PI) * bend * .5;
      pos = [from[0] + dx * q - dy * arc, from[1] + dy * q + dx * arc];
      if (t >= b) from = pos = aim;
    }
    return pos;
  }
  return {
    ms, hold: true,
    frame(t) {
      rise(hook, show(t, 0, 1250, 220), 0);
      const c = show(t, 1330, 4960, 300), two = t >= 3160;
      cal.style.opacity = c.toFixed(3); cal.style.transform = `scale(${(.94 + .06 * c).toFixed(3)})`; cal.style.visibility = c < .01 ? 'hidden' : '';
      label.textContent = copy.pick[two ? 1 : 0];
      const swap = two ? at(t, 3160, 280, out) : 1 - at(t, 3000, 150);
      days.style.opacity = two ? 0 : swap.toFixed(3); slots.style.opacity = two ? swap.toFixed(3) : 0; slots.style.transform = `translateX(${(two ? (1 - swap) * 34 : 34).toFixed(1)}px)`;
      day.classList.toggle('on', t > CLICK[0]); slot.classList.toggle('on', t > CLICK[1]);
      day.classList.toggle('hover', t > 2480); slot.classList.toggle('hover', t > 4120);   // najechane pole lekko się podświetla
      const [x, y] = hand(t), press = Math.max(...CLICK.map(k => (t < k ? 1 - (k - t) / 70 : 1 - (t - k) / 130)), 0);
      cur.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 - .22 * press).toFixed(3)})`; cur.style.opacity = show(t, 1600, 4860, 120).toFixed(3);
      rise(face, show(t, 5120, Infinity, 320)); rise(title, show(t, 5210, Infinity, 320)); rise(line, show(t, 5320, Infinity, 320)); rise(btn, show(t, 5440, Infinity, 320));
    },
  };
}
export const SCENES = { portfolio, proces, kontakt };
