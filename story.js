// Relacje (kółko przy awatarze, render.js → story): popup jak wyróżnione relacje na IG - trzy krótkie wideo o mnie, jedno po
// drugim, 16:9 na desktopie i tablecie, 9:16 na telefonie (wybiera CSS / matchMedia). Zamyka je klik w przyciemnione tło,
// krzyżyk, Esc i koniec ostatniego wideo. Klik w lewą / prawą część kadru i strzałki - poprzednia / następna, przytrzymanie - pauza.
// Bez wideo (shared.stories.items[].src puste): plansza zastępcza z kropek, HOLD ms.
import { hue, BEAT } from './light.js';

const TAU = Math.PI * 2, HOLD = 7200;
const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const icon = d => `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;

// Plansza zastępcza: te same trzy kształty co w „Jak pracuję” (kula, kwadrat, trójkąt) z 225 kropek
function shape(ctx, w, h, k, t) {
  const D = Math.min(w, h) * .5, N = 225;
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < N; i++) {
    let x, y, r = 1;
    if (k === 0) {
      const v = -1 + 2 * (i + .5) / N, q = Math.sqrt(1 - v * v), a = i * 2.39996 + t * .0004, z = Math.sin(a) * q;
      x = Math.cos(a) * q * .5; y = v * .5; r = .7 + .5 * (z + 1) / 2;
    } else if (k === 1) {
      const a = i % 15 - 7, b = (i / 15 | 0) - 7;
      x = a * .062; y = b * .062; r = 1 + .38 * Math.sin(t * TAU / BEAT - Math.hypot(a, b) * .75);
    } else {
      const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), c = i - row * (row + 1) / 2;
      if (row > 19) continue;
      const px = (c - row / 2) * .055, py = (row - 38 / 3) * .055 * .866, a = t * .0003;
      x = px * Math.cos(a) - py * Math.sin(a); y = px * Math.sin(a) + py * Math.cos(a);
    }
    const d = ((t / (2 * BEAT) - (k === 0 ? hash(i) : i / N)) % 1 + 1) % 1 / .3, f = d < 1 ? Math.min(1, d / .15, (1 - d) / .4) : 0;
    const c = hue(d * .95);
    ctx.fillStyle = `rgb(${[0, 1, 2].map(n => Math.round(250 + (c[n] - 250) * f))})`;
    ctx.beginPath(); ctx.arc(w / 2 + x * D, h / 2 + y * D, r * D / 210 * (1 + .35 * f), 0, TAU); ctx.fill();
  }
}

export function openStories({ items, copy, avatar, from, abs, reduce = false }) {
  const tall = matchMedia('(max-width: 739.98px) and (orientation: portrait)'), n = items.length;
  const dlg = node('dialog', 'st'), box = node('div', 'st__frame'), media = node('div', 'st__media'), bars = node('div', 'st__bars'), top = node('div', 'st__top');
  dlg.setAttribute('aria-label', copy.title);
  const fills = items.map(() => { const b = node('i'); b.append(node('b')); bars.append(b); return b.firstChild; });
  const face = Object.assign(node('img'), { src: avatar, alt: '', width: 32, height: 32 }), name = node('p', 'st__name');
  const button = (cls, label, html) => { const b = node('button', cls); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = html ?? ''; return b; };
  const sound = button('st__btn st__sound', copy.sound, icon('M2.5 6v4h2.5l3.5 3V3L5 6zM11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.5a6.3 6.3 0 0 1 0 9'));
  const x = button('st__btn', copy.close, icon('M2.5 2.5l11 11M13.5 2.5l-11 11'));
  const prev = button('st__side st__side--prev', copy.prev), next = button('st__side st__side--next', copy.next);
  name.setAttribute('aria-live', 'polite');
  top.append(face, name, sound, x);
  box.append(media, prev, next, bars, top);
  dlg.append(box);
  document.body.append(dlg);

  let i = 0, t = 0, last = 0, raf = 0, video = null, cv = null, held = false, muted = false;
  const canRun = () => !held && !document.hidden;
  function show(k) {
    if (k >= n) { close(); return; }
    i = Math.max(0, k); t = 0; last = 0;
    video?.pause(); video = cv = null;
    const it = items[i], src = it.src?.[tall.matches ? '9x16' : '16x9'], label = copy.items[i];
    name.textContent = label;
    fills.forEach((f, j) => { f.style.transform = `scaleX(${j < i ? 1 : 0})`; });
    sound.hidden = !src;
    if (src) {
      video = Object.assign(document.createElement('video'), { src: abs(src), playsInline: true, muted });
      video.onended = () => show(i + 1);
      media.replaceChildren(video);
      video.play().catch(() => { video.muted = muted = true; sound.classList.add('is-off'); video.play().catch(() => {}); });   // telefon bez zgody na dźwięk
    } else {
      cv = document.createElement('canvas');
      const text = node('div', 'st__draft');
      text.append(node('p', 'st__big', label), node('p', '', copy.draft));
      media.replaceChildren(cv, text);
    }
    media.classList.remove('is-in'); void media.offsetWidth; media.classList.add('is-in');
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    if (video) {
      if (canRun() ? video.paused && !video.ended : !video.paused) canRun() ? video.play().catch(() => {}) : video.pause();
      if (video.duration) fills[i].style.transform = `scaleX(${video.currentTime / video.duration})`;
      return;
    }
    if (canRun()) t += dt;
    if (cv) {
      const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shape(ctx, w, h, i, reduce ? 1400 : t + 1400);
    }
    fills[i].style.transform = `scaleX(${Math.min(1, t / HOLD)})`;
    if (t >= HOLD) show(i + 1);
  }
  let closing = false;
  function close() {
    if (closing) return;
    closing = true;
    dlg.classList.remove('is-open');
    setTimeout(() => { cancelAnimationFrame(raf); video?.pause(); dlg.close(); dlg.remove(); tall.removeEventListener('change', flip); from?.focus({ preventScroll: true }); }, reduce ? 0 : 320);
  }
  const flip = () => show(i);   // obrót telefonu: drugi format
  tall.addEventListener('change', flip);
  x.onclick = close;
  sound.onclick = () => { muted = !muted; if (video) video.muted = muted; sound.classList.toggle('is-off', muted); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('keydown', e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); show(i + by); } });
  // krótkie dotknięcie - przejście, przytrzymanie - pauza
  let down = 0;
  for (const [b, by] of [[prev, -1], [next, 1]]) {
    b.addEventListener('pointerdown', () => { down = performance.now(); held = true; });
    for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => { held = false; });
    b.addEventListener('click', e => { if (e.detail && performance.now() - down > 300) return; show(i + by); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  dlg.showModal();
  // popup wyrasta z kółka, w które ktoś kliknął
  const r = from.getBoundingClientRect(), f = box.getBoundingClientRect();
  box.style.transformOrigin = `${r.left + r.width / 2 - f.left}px ${r.top + r.height / 2 - f.top}px`;
  void box.offsetWidth;
  dlg.classList.add('is-open');
  x.focus({ preventScroll: true });
  show(0);
  raf = requestAnimationFrame(frame);
}
