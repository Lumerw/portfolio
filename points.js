// Punkty (desktop, prawa kolumna): jeden zbiór 730 kropek, który zmienia się z przewijaniem (main.js → syncStage):
//   0 sfera (start, Portfolio) - spirala od bieguna do bieguna, obraca się razem z kartami projektów (sphere.js),
//   1 trzy kształty (Jak pracuję), po jednym na krok, w pętli:
//       chaotyczna kula (początek projektu) → kwadrat z równej siatki, przez który przechodzi delikatna fala
//       (projektowanie) → trójkąt, który obraca się skokami jak wskazówka zegara (testowanie),
//   2 nic (Rekomendacje - karty zajmują całą szerokość),
//   3 ramka kalendarza (Kontakt) - tylko obwód, nieruchomy i bez światła, żeby nic nie odciągało od wyboru terminu.
// Każda kropka ma ten sam numer w każdym układzie, więc kształty przechodzą jeden w drugi. Po numerach biegnie światło
// (light.js). Canvas 2D bez bibliotek; ograniczony ruch: nieruchome układy, bez światła i bez obrotu.
import { hue, BEAT, morph } from './light.js';

const N = 730, TAU = Math.PI * 2;
const FRAME_STEP = 2;                                   // na ramce kalendarza widać co 2. kropkę - odstępy ok. 5 px
const SHAPE = .75;                                      // kształty o 25% mniejsze od kuli ze startu
const M = 225, STEP = 3;                                // kształty z 225 kropek (kwadrat 15 × 15), reszta kuli znika
const PHASE = BEAT / 1000, TICK = PHASE / 2;            // każdy kształt 2,4 s; skok trójkąta o 30° co 1,2 s
const SWEEP = 2 * PHASE;                                // światło przechodzi przez kształt w 4,8 s
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export function initPoints(canvas, { reduce = false, angles, cards = [], cal, paused = () => false } = {}) {
  const ctx = canvas.getContext('2d'), glow = document.createElement('canvas'), gx = glow.getContext('2d');
  // Sfera: spirala o równych odstępach (złoty kąt), numer rośnie od góry do dołu
  const ball = new Float32Array(3 * N), hole = new Float32Array(N), rnd = new Float32Array(N);
  const tiles = cards.map(([lat, lon]) => {   // kierunek karty i jej osie na powierzchni
    const a = lat * Math.PI / 180, o = lon * Math.PI / 180, n = [Math.sin(o) * Math.cos(a), -Math.sin(a), Math.cos(o) * Math.cos(a)];
    return { n, u: [Math.cos(o), 0, -Math.sin(o)], v: [Math.sin(o) * Math.sin(a), Math.cos(a), Math.cos(o) * Math.sin(a)] };
  });
  for (let i = 0; i < N; i++) {
    const y = -1 + 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), g = i * Math.PI * (3 - Math.sqrt(5));
    const p = [Math.cos(g) * r, y, Math.sin(g) * r];
    ball.set(p, 3 * i);
    rnd[i] = hash(i);
    // okienka pod kartami i logo: kropki pod nimi znikają, żeby znak był czytelny
    hole[i] = 1;
    for (const t of tiles) {
      const d = k => p[0] * t[k][0] + p[1] * t[k][1] + p[2] * t[k][2];
      if (d('n') > 0) hole[i] = Math.min(hole[i], clamp((Math.hypot(d('u') / .36, d('v') / .3) - .85) / .3));
    }
  }
  const grid = new Float32Array(2 * N);
  let w = 0, h = 0, dpr = 1, D = 0, tone = null, toneAt = 0, raf = 0, last = 0, clock = 0, want = 0, s = 0, veil = 1, show = 1, seen = 0, speed = 0, tour = 0;

  function fit() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    glow.width = Math.max(1, Math.round(w / 7)); glow.height = Math.max(1, Math.round(h / 7));
    D = canvas.parentElement.querySelector('.sphere')?.offsetWidth || w * .7;
  }
  function tones(now) {   // kolor tuszu z CSS - przełączenie motywu łapie się w locie
    if (tone && now - toneAt < 400) return;
    toneAt = now;
    tone = getComputedStyle(canvas).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  }
  // Trzy kształty w jednostkach średnicy kuli, środek w (0, 0). Kropki ponumerowane wierszami od góry, od lewej, więc przy
  // zmianie kształtu każda ma blisko.
  const chaos = [], tri = [];
  for (let k = 0; k < M; k++) {
    const a = hash(k + 900) * TAU, c = 2 * hash(k + 1300) - 1, r = .5 * Math.cbrt(hash(k + 1700)), q = Math.sqrt(1 - c * c);
    chaos.push([Math.cos(a) * q * r, c * r, Math.sin(a) * q * r, hash(k + 2100)]);
  }
  chaos.sort((p, q) => p[1] - q[1]);
  for (let j = 0; j < 15; j++) chaos.splice(j * 15, 15, ...chaos.slice(j * 15, j * 15 + 15).sort((p, q) => p[0] - q[0]));
  for (let row = 0, g = .82 / 19; row < 20; row++) for (let i = 0; i <= row; i++) tri.push([(i - row / 2) * g, (row - 38 / 3) * g * .866]);
  // [x, y, wielkość kropki, krycie, miejsce w świetle (0-1) albo -1]
  const band = (v, at, width) => { const d = ((at - v) % 1 + 1) % 1 / width; return d < 1 ? d : -1; };
  const forms = [
    (k, t) => {   // kula: losowe punkty w objętości, wolny obrót i każdy trochę błądzi po swojemu
      const [x, y, z, n] = chaos[k], a = t * .35, w1 = .018 * Math.sin(t * (.6 + n) + n * 40), w2 = .018 * Math.cos(t * (.5 + n * .8) + n * 70);
      const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a), f = z1 + .5;
      return [x1 + w1, y + w2, .75 + .7 * f, .3 + .6 * f, band(n, t / SWEEP, .16)];
    },
    (k, t) => {   // kwadrat: siatka stoi, od środka rozchodzi się spokojna fala wielkości kropek
      const i = k % 15 - 7, j = (k / 15 | 0) - 7, w = Math.sin(t * TAU / 2.4 - Math.hypot(i, j) * .75);
      return [i * .046, j * .046, 1 + .38 * w, .72 + .2 * w, band((i + j + 14) / 28, t / SWEEP, .3)];
    },
    (k, t) => {   // trójkąt: skok o 30° i chwila spokoju, zgodnie ze wskazówkami zegara
      const p = tri[k]; if (!p) return [0, 0, 0, 0, -1];
      const n = ((t - 2 * PHASE) % (3 * PHASE) + 3 * PHASE) % (3 * PHASE) / TICK, a = (Math.floor(n) + smooth((n % 1) / .45)) * Math.PI / 6, c = Math.cos(a), q = Math.sin(a);
      return [p[0] * c - p[1] * q, p[0] * q + p[1] * c, 1, .82, band(Math.atan2(p[0], -p[1]) / TAU + .5, t / SWEEP, .3)];
    },
  ];
  const look = Array.from({ length: M }, () => [0, 0, 0, 0, -1]);
  let phase = -1;
  function shapes(t) {
    const p = Math.floor(t / PHASE) % 3, u = t % PHASE, prev = t < PHASE ? 0 : (p + 2) % 3;
    phase = p;
    for (let k = 0; k < M; k++) {
      const m = p === prev ? 1 : morph(u, rnd[k]), b = forms[p](k, t), a = m < 1 ? forms[prev](k, t) : b;
      const o = look[k], mix = n => a[n] + (b[n] - a[n]) * m;
      // brakujące kropki trójkąta gasną w miejscu zamiast zbiegać się na środku
      const lost = b[3] === 0 ? a : a[3] === 0 ? b : null;
      o[0] = lost ? lost[0] : mix(0); o[1] = lost ? lost[1] : mix(1); o[2] = lost ? lost[2] : mix(2); o[3] = mix(3); o[4] = m > .5 ? b[4] : a[4];
    }
  }
  let mx = 0, my = 0;   // środek kalendarza
  // Ramka kalendarza: kropki po obwodzie, w równych odstępach; idzie za przewijaniem
  function frameCal() {
    const o = canvas.getBoundingClientRect(), c = cal.getBoundingClientRect(), W = c.width, H = c.height, L = 2 * (W + H);
    mx = c.left - o.left + W / 2; my = c.top - o.top + H / 2;
    for (let i = 0; i < N; i++) {
      let d = L * i / N, x = c.left - o.left, y = c.top - o.top;
      if (d < W) x += d; else if ((d -= W) < H) { x += W; y += d; } else if ((d -= H) < W) { x += W - d; y += H; } else y += H - (d - W);
      grid[2 * i] = x; grid[2 * i + 1] = y;
    }
  }

  function draw(now) {
    canvas.style.opacity = reduce ? 1 : veil.toFixed(3);
    tones(now);
    const ab = smooth(s), bc = smooth((s - 2.2) / .8), alpha = s < 2 ? show : smooth((s - 2.3) / .55);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (alpha * veil <= 0) return;
    const { rx, ry } = angles(), cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), R = D / 2, P = D * 2.6;
    if (s > 0 && s < 2.02) shapes(tour); else phase = -1;
    if (s > 2) frameCal();
    gx.setTransform(glow.width / w, 0, 0, glow.height / h, 0, 0);
    gx.clearRect(0, 0, w, h);
    const lit = [], ink = tone.join();
    // Światło: odcinek numerów, który przesuwa się przez cały zbiór; na sferze delikatniejszy niż na linii
    const head = clock * 1000 / (2 * BEAT) % 1, span = .3, power = reduce || s > 2 ? 0 : .35 + .65 * ab;
    for (let i = 0; i < N; i++) {
      let x, y, r, a, beam = null;   // beam: miejsce w świetle narzucone przez kształt
      if (s < 2.02) {
        const bx = ball[3 * i], by = ball[3 * i + 1], bz = ball[3 * i + 2];
        const x1 = bx * cy + bz * sy, z1 = -bx * sy + bz * cy, y2 = by * cx - z1 * sx, z2 = by * sx + z1 * cx, k = P / (P - z2 * R);
        const m = smooth(clamp(ab * 1.45 - rnd[i] * .45)), front = (z2 + 1) / 2, bend = Math.sin(m * Math.PI) * (rnd[i] - .5) * D * .22;
        x = w / 2 + x1 * R * k; y = h / 2 + y2 * R * k;
        const q = i % STEP ? null : look[i / STEP], u = D / 396;   // u: skala kropek w kształtach
        if (q) { x += (w / 2 + q[0] * D * SHAPE - x) * m + bend; y += (h / 2 + q[1] * D * SHAPE - y) * m; }
        r = (.75 + .85 * front) * (1 - m) + (q ? 1.5 * u * q[2] : .75) * m;
        a = (.16 + .7 * front * front) * (hole[i] + (1 - hole[i]) * m) * (1 - m) + (q ? q[3] : 0) * m;
        if (m > .5) beam = q ? q[4] : -1;
      } else {
        if (i % FRAME_STEP) continue;
        // kropki dolatują z zewnątrz, więc nic nie przelatuje przez treść kalendarza
        const m = smooth(clamp(bc * 1.45 - rnd[i] * .45)), far = 1 + (1 - m) * (.12 + .3 * rnd[i]);
        x = mx + (grid[2 * i] - mx) * far; y = my + (grid[2 * i + 1] - my) * far;
        r = 1; a = .55 * m;
      }
      const d = beam ?? ((head - i / N) % 1 + 1) % 1 / span, f = d >= 0 && d < 1 ? Math.min(1, d / .15, (1 - d) / .4) * power : 0;
      a *= alpha;
      if (a < .01) continue;
      if (f > .02 && r > 0) lit.push([x, y, r, a, f, d]);
      if (f < .98) { ctx.fillStyle = `rgba(${ink},${(a * (1 - f)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    }
    for (const [x, y, r, a, f, d] of lit) {
      const c = hue(d * .95).map(Math.round).join();
      ctx.fillStyle = `rgba(${c},${Math.min(1, f * alpha * (a / alpha + .35)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, r * (1 + .35 * f), 0, TAU); ctx.fill();
      gx.fillStyle = `rgba(${c},${(f * a * .8).toFixed(3)})`;
      gx.beginPath(); gx.arc(x, y, 6, 0, TAU); gx.fill();
    }
    // poświata: mały obraz powiększony = darmowe rozmycie (bez filtrów, których Safari w canvas nie ma)
    if (lit.length) {
      ctx.imageSmoothingQuality = 'high';
      ctx.globalCompositeOperation = 'destination-over'; ctx.globalAlpha = .28;
      ctx.drawImage(glow, 0, 0, w, h);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }

  // Za sekcją „Jak pracuję” kształty gasną i wracają w czasie (show), nie zależnie od położenia strony - gdy ktoś zatrzyma
  // się w połowie drogi, nie zostaje nad rekomendacjami blady, nieruchomy ślad. Ramka kalendarza (s > 2) idzie za przewijaniem.
  const GONE = 1.22;
  const frame = now => {
    raf = 0;
    if (canvas.offsetParent === null) return;
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) fit();
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    if (!paused()) {
      clock += dt;
      // Wolne przewijanie: kształt płynnie dogania stronę. Szybki zjazd (np. „kontakt” na starcie): kropki od razu gasną
      // i pojawiają się dopiero w docelowym układzie - kula i linia nie ciągną się przez rekomendacje.
      if (dt) speed += (Math.abs(want - seen) / dt - speed) * (1 - Math.exp(-14 * dt));
      seen = want;
      const rush = speed > 1.1 || Math.abs(want - s) > .55;
      veil = clamp(veil + (rush ? -dt / .1 : dt / .35));
      if (rush && veil === 0) s = want;
      s += (want - s) * (1 - Math.exp(-9 * dt));
      if (Math.abs(want - s) < .002) s = want;
      show = clamp(show + (want > GONE ? -dt / .25 : dt / .35));
      tour = s > .45 && s < 2 && show > 0 ? tour + dt : 0;   // kształty zaczynają się od kuli przy każdym wejściu do sekcji
      if (w && h) draw(now);
    }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && !reduce && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const still = () => { if (canvas.offsetParent === null) return; fit(); s = want; show = want > GONE ? 0 : 1; clock = 0; tour = PHASE * 1.7; tone = null; draw(performance.now()); };
  document.addEventListener('visibilitychange', run);
  new ResizeObserver(() => (reduce ? still() : run())).observe(canvas);
  if (reduce) {
    new MutationObserver(still).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  run();
  return {
    // który kształt i jaka jego część (0 kula, 1 kwadrat, 2 trójkąt, 3 znów kula…), -1 poza sekcją - dla osi kroków (rail.js)
    get step() { return s > .6 && s < 1.5 && want <= GONE ? tour / PHASE : -1; },
    to(v, instant = false) { want = v; if (instant) { s = seen = v; veil = 1; show = v > GONE ? 0 : 1; } if (reduce) still(); },
    seek(v, t) { want = s = seen = v; veil = show = 1; clock = tour = t; fit(); tone = null; draw(performance.now()); },   // podgląd kadru w testach
  };
}
