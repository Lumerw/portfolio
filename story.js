// Relacje (kółko przy awatarze, render.js → story): popup jak wyróżnione relacje na IG - trzy krótkie wideo o mnie, jedno po
// drugim, 16:9 na desktopie i tablecie, 9:16 na telefonie (wybiera CSS / matchMedia). Zamyka je klik w przyciemnione tło,
// krzyżyk, Esc i koniec ostatniego wideo. Klik w lewą / prawą część kadru i strzałki - poprzednia / następna, przytrzymanie - pauza.
// Każda relacja to scena HTML (story-scenes.js) albo wideo, gdy items[].src jest wypełnione.
import { SCENES } from './story-scenes.js';

const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const icon = d => `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;

// go(id): przycisk w scenie - popup się zamyka, a strona przewija do sekcji (main.js)
export function openStories({ items, copy, steps, get, avatar, from, abs, go, reduce = false }) {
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

  let i = 0, t = 0, last = 0, raf = 0, video = null, scene = null, held = false, muted = false;
  const canRun = () => !held && !document.hidden;
  function show(k) {
    if (k >= n) { close(); return; }
    i = Math.max(0, k); t = 0; last = 0;
    video?.pause(); scene?.pause?.(); video = scene = null;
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
      const box2 = node('div', 'sc');
      media.replaceChildren(box2);
      scene = SCENES[it.id](box2, { copy: copy.scenes[it.id], steps, get, avatar, abs, reduce, go: id => close(() => go(id)) });
    }
    media.classList.remove('is-in'); void media.offsetWidth; media.classList.add('is-in');
  }
  function frame(now) {
    if (!dlg.isConnected) { video?.pause(); scene?.pause?.(); return; }
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    if (video) {
      if (canRun() ? video.paused && !video.ended : !video.paused) canRun() ? video.play().catch(() => {}) : video.pause();
      if (video.duration) fills[i].style.transform = `scaleX(${video.currentTime / video.duration})`;
      return;
    }
    if (!scene) return;
    // ograniczony ruch: od razu ostatni kadr z przyciskiem, przejście tylko ręczne
    if (reduce) t = scene.ms - 1; else if (canRun()) t = Math.min(t + dt, scene.ms);
    scene.frame(t, canRun());
    fills[i].style.transform = `scaleX(${reduce ? 1 : t / scene.ms})`;
    if (!reduce && t >= scene.ms && !scene.hold) show(i + 1);
  }
  let closing = false;
  function close(then) {
    if (closing) return;
    closing = true;
    dlg.classList.remove('is-open');
    setTimeout(() => { cancelAnimationFrame(raf); video?.pause(); scene?.pause?.(); dlg.close(); dlg.remove(); tall.removeEventListener('change', flip); if (then) then(); else from?.focus({ preventScroll: true }); }, reduce ? 0 : 320);
  }
  const flip = () => { if (video) show(i); };   // obrót telefonu: wideo w drugim formacie (sceny układają się same)
  tall.addEventListener('change', flip);
  x.onclick = () => close();
  sound.onclick = () => { muted = !muted; if (video) video.muted = muted; sound.classList.toggle('is-off', muted); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('keydown', e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); show(i + by); } });
  // przycisk w scenie nie ucieka spod kursora: najechanie i fokus zatrzymują czas
  media.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('.sc__cta')) held = true; });
  media.addEventListener('pointerout', e => { if (e.target.closest?.('.sc__cta')) held = false; });
  // krótkie dotknięcie - przejście, przytrzymanie - pauza
  let down = 0;
  for (const [b, by] of [[prev, -1], [next, 1]]) {
    b.addEventListener('pointerdown', () => { down = performance.now(); held = true; });
    for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => { held = false; });
    b.addEventListener('click', e => { if (e.detail && performance.now() - down > 300) return; show(i + by); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  dlg.showModal();
  // popup pojawia się na środku: tło ciemnieje, kadr wyłania się w miejscu (styles.css: .st__frame)
  void box.offsetWidth;
  dlg.classList.add('is-open');
  x.focus({ preventScroll: true });
  show(0);
  raf = requestAnimationFrame(frame);
}
