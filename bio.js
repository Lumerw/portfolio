// Bio (adres #bio, otwierane kropkami obok awatara): płaska siatka kropek, w którą się klika, rozrasta się na cały ekran.
// Te same kropki co w dots.js (pary kolumn, rzędy co 6 px, ta sama wielkość) i w tych samych miejscach - nic nie lata, kropki
// tylko zapalają się i gasną. Brzeg jest nierówny jak plama, czoło niesie światło strony, a za nim wyłania się skrócone
// bio zamiast pierwszego ekranu. Zamknięcie - to samo wstecz.
// Szablon: render.js → bio (w <template>, poza budżetem DOM). Ograniczony ruch: zwykła podmiana.
import { hue, BEAT } from './light.js';
import { initDots } from './dots.js';

const TAU = Math.PI * 2, TIME = BEAT * .85;               // ok. 2 s
const STEP = 6, CELL = 18, R = 1.5, BAND = 400;           // siatka i kropka jak w dots.js; BAND - szerokość plamy (px)
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// Łagodny szum (0-1): z niego nierówny brzeg i kępki kropek
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Rozrost siatki od kropek `from` (prostokąt ich canvas); back - wstecz; onFront(r) - promień, do którego widać bio
function spread(from, x, y, back, onFront) {
  return new Promise(done => {
    const cv = Object.assign(document.createElement('canvas'), { className: 'flood' }), ctx = cv.getContext('2d');
    const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    document.querySelector('.home').prepend(cv);   // pod awatarem i całą treścią (styles.css: .flood)
    const ink = getComputedStyle(document.body).color.match(/[\d.]+/g).slice(0, 3).map(Number);
    const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    // przedłużenie siatki spod awatara: te same kolumny i rzędy
    const ox = ((from.left + 2.5) % CELL + CELL) % CELL - CELL, oy = ((from.top + 11) % STEP + STEP) % STEP;
    const dots = [];
    for (let py = oy; py < h; py += STEP) for (let cx = ox; cx < w; cx += CELL) for (let i = 0; i < 2; i++) {
      const px = cx + i * STEP, d = Math.hypot(px - x, py - y), n = hash(px, py);
      // brzeg: duże zatoki i drobne postrzępienie; blisko awatara równy, żeby ruszał z samych kropek
      const edge = d + ((noise(px / 150, py / 150) - .5) * 330 + (noise(px / 46 + 9, py / 46) - .5) * 110 + (n - .5) * 50) * Math.min(1, d / 260);
      dots.push([px, py, edge, n, noise(px / 62 + 40, py / 62 + 7)]);
    }
    // Kropki to gotowe pieczątki (odcień × wielkość) wklejane drawImage: tysiące łuków w jednej ścieżce potrafiły zatrzymać
    // stronę na ekranach o podwójnej gęstości. Ostatni odcień to tusz, reszta - światło.
    const HUES = 14, SIZES = 6, box = Math.ceil((R * 2 + 1) * dpr), stamps = document.createElement('canvas'), sx = stamps.getContext('2d');
    stamps.width = box * SIZES; stamps.height = box * (HUES + 1);
    for (let k = 0; k <= HUES; k++) for (let q = 0; q < SIZES; q++) {
      sx.fillStyle = k < HUES ? `rgb(${hue(k / HUES).map(Math.round)})` : `rgba(${ink},.62)`;
      sx.beginPath(); sx.arc((q + .5) * box, (k + .5) * box, R * dpr * (q + 1) / SIZES, 0, TAU); sx.fill();
    }
    const stamp = (k, r, px, py) => ctx.drawImage(stamps, Math.min(SIZES - 1, Math.max(0, Math.round(r / R * SIZES) - 1)) * box, k * box, box, box, px * dpr - box / 2, py * dpr - box / 2, box, box);
    const t0 = performance.now();
    const frame = now => {
      const run = Math.min(1, (now - t0) / TIME), t = back ? 1 - run : run, ms = back ? TIME - (now - t0) : now - t0;
      const front = Math.pow(t, 1.25) * (far + BAND + 260);
      ctx.clearRect(0, 0, cv.width, cv.height);
      onFront(front - BAND * .55);
      for (const [px, py, edge, n, clump] of dots) {
        const u = (front - edge) / BAND;                     // 0 - czoło, 1 - koniec plamy
        if (u <= 0 || u >= 1) continue;
        // kępki pulsują jak pole przy awatarze: fala + własny rytm; ku końcowi plamy zostaje ich coraz mniej
        const pulse = Math.sin(ms / (BEAT / TAU) - edge / 26) * .5 + Math.sin(ms / (300 + n * 500) + n * TAU) * .3;
        const fill = smooth(u / .22) * (1 - smooth((u - .3) / .7)), on = smooth((fill * 1.5 + pulse * .4 + (clump - .5) * 1.5 - .62) / .35);
        const r = R * on * (.55 + .45 * fill);
        if (r < .2) continue;
        // światło niesie samo czoło, kolor zmienia się łagodnie wzdłuż brzegu
        const glow = u < .3 && n > u * 2.2;
        stamp(glow ? Math.floor((((Math.atan2(py - y, px - x) / TAU + 1 + clump * .25 + u * .5) % 1) * HUES)) : HUES, r, px, py);
      }
      if (run < 1) requestAnimationFrame(frame); else { cv.remove(); done(); }
    };
    requestAnimationFrame(frame);
  });
}

// onChange: wołane przy każdej zmianie stanu (main.js chowa sferę, dopóki bio jest na ekranie)
export function initBio(app, { reduce = false, onChange } = {}) {
  const hero = app.querySelector('.hero'), home = app.querySelector('.home'), tpl = document.getElementById('bio-tpl');
  if (!hero || !tpl) return null;
  home.append(tpl.content.cloneNode(true));
  const el = home.lastElementChild, root = document.documentElement;
  // Awatar i kropki z hero zostają na miejscu także w bio (jedna kopia); reszta hero się chowa
  const top = hero.querySelector('.hero__top'), icons = hero.querySelector('.hero__icons'), rest = [...hero.children].filter(x => x !== top);
  let open = false, busy = null, dots = false;
  new ResizeObserver(() => root.style.setProperty('--bio-h', `${el.offsetHeight}px`)).observe(el);
  const place = () => {   // gdzie stoi awatar na pierwszym ekranie - od tej wysokości zaczyna się bio
    const was = root.classList.contains('is-bio');
    root.classList.remove('is-bio');
    const y = top.getBoundingClientRect().top;
    root.style.setProperty('--bio-pad', `${y - hero.getBoundingClientRect().top}px`);
    root.style.setProperty('--bio-top', `${y - el.getBoundingClientRect().top}px`);   // telefon: nad hero jest jeszcze nagłówek
    root.classList.toggle('is-bio', was);
  };
  let width = innerWidth;
  addEventListener('resize', () => { if (open && innerWidth !== width) { width = innerWidth; place(); } });
  const mask = v => { el.style.webkitMaskImage = v; el.style.maskImage = v; };
  async function set(on, animate) {
    if (busy) await busy;
    if (on === open) return;
    open = on; width = innerWidth;
    // na telefonie bio jest dłuższe niż hero - przeglądarka nie ma za to przesuwać strony (scroll anchoring)
    if (on || animate) root.style.overflowAnchor = 'none';
    el.hidden = false;
    if (on) place();
    if (on && !dots) { dots = true; initDots(el, { reduce }); }   // liczby z kropek
    icons.setAttribute('aria-label', on ? el.dataset.back : icons.dataset.open);
    for (const x of rest) x.inert = on;
    if (animate && !reduce) {
      const r = icons.getBoundingClientRect(), b = el.getBoundingClientRect(), x = r.left + 40, y = r.top + r.height / 2;
      // miękka krawędź 300 px - stara treść przechodzi w nową, bez ostrej granicy
      const soft = r => mask(`radial-gradient(circle at ${x - b.left}px ${y - b.top}px, #000 ${Math.max(0, r - 300)}px, transparent ${Math.max(1, r)}px)`);
      if (on) soft(0);
      // stary ekran gaśnie, zanim wejdzie nowy, żeby teksty się nie nakładały; przy powrocie hero wraca pod koniec
      // Powrót: hero i sfera są schowane, więc mają zostać niewidoczne od pierwszej klatki, bez wygaszania (bio-cut) -
      // inaczej mignęłyby w pełnym kryciu. Sfera, którą już widać (strona przewinięta), gaśnie zwyczajnie.
      const sphere = home.querySelector('.home__sphere');
      if (!on) { root.classList.add('bio-cut'); sphere?.classList.toggle('is-cut', sphere.style.opacity !== '' && +sphere.style.opacity < .05); }
      root.classList.add('bio-fade');
      if (!on) { void root.offsetWidth; getComputedStyle(rest[0]).opacity; root.classList.remove('is-bio'); onChange?.(); void root.offsetWidth; root.classList.remove('bio-cut'); sphere?.classList.remove('is-cut'); setTimeout(() => root.classList.remove('bio-fade'), TIME * .76); }
      busy = spread(hero.querySelector('.dots--pulse').getBoundingClientRect(), x, y, !on, soft);
      await busy;
      busy = null;
    }
    mask('');
    el.hidden = !on;
    root.classList.toggle('is-bio', on);
    root.classList.remove('bio-fade');
    onChange?.();
    (on ? el.querySelector('.bio__title') : icons).focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
  }
  return { set, get open() { return open; }, get rows() { return el.querySelector('.bio__rows'); } };
}
