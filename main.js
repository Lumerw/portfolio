// Zachowanie strony: PL/EN, indeks ↔ podgląd, panele, kopiowanie maila.
// Treść i szablony: content.js, render.js. Bez JS strona działa na kotwicach i :target.
import { content } from './content.js';

const root = document.documentElement;
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const app = document.getElementById('app');
// Katalog główny strony (main.js leży w nim): polska wersja = /, angielska = /en/. Ścieżki assetów
// z content.js liczone od niego, więc działają z obu adresów.
const SITE = new URL('./', import.meta.url);
const abs = p => new URL(p, SITE).href;

// Asystent AI (stan na górze - panel #agent może być otwarty już przy wejściu na stronę)
// Rozmowa z asystentem: [{ role: 'user' | 'assistant', content, answer? }]. Zapisana w sessionStorage karty,
// więc przetrwa przejście w tej samej karcie na link z odpowiedzi i powrót (albo odświeżenie); znika z kartą.
const CHAT_KEY = 'agent-chat';
const chat = (() => { try { const a = JSON.parse(sessionStorage.getItem(CHAT_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } })();
const saveChat = () => { try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(chat.slice(-40))); } catch { /* bez zapisu */ } };
let agentBusy = false;
let agentMod = null;
const loadAgent = () => (agentMod ??= import('./agent.js'));

// localStorage bywa zablokowany (tryb prywatny, wyłączone dane witryny).
const store = {
  get() { try { return localStorage.getItem('lang'); } catch { return null; } },
  set(v) { try { localStorage.setItem('lang', v); } catch { /* bez zapamiętania */ } },
};

root.classList.add('js');

// Wersje językowe to osobne strony (npm run build: index.html i en/index.html). Zapisany wybór EN
// przenosi ze strony głównej na /en/; adres /en/ zawsze zostaje angielski (można go komuś wysłać).
const langUrl = lang => abs(lang === 'en' ? 'en/' : './') + location.hash;
const saved = store.get();
if (root.lang === 'pl' && saved === 'en') location.replace(langUrl('en'));

/* Tryb ciemny: domyślnie jasny na każdym urządzeniu; przełącznik włącza ciemny, wybór zapisany w localStorage.
   (Zapisany wybór ustawia już mały skrypt w <head>, żeby strona nie mignęła jasno.) */
const isDark = () => root.dataset.theme === 'dark';

function syncThemeButton() {
  const btn = app.querySelector('[data-theme-switch]');
  if (!btn) return;
  btn.setAttribute('aria-label', isDark() ? btn.dataset.labelLight : btn.dataset.labelDark);
}

app.addEventListener('click', e => {
  if (!e.target.closest('[data-theme-switch]')) return;
  const next = isDark() ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* bez zapamiętania */ }
  syncThemeButton();
});
syncThemeButton();

app.addEventListener('click', e => {
  if (!e.target.closest('[data-lang-switch]')) return;
  const next = root.lang === 'pl' ? 'en' : 'pl';
  store.set(next);
  switchLang(next, true);
});

/* Zmiana języka w miejscu (lang.js): teksty przenikają się, animacje grają dalej, adres zmienia się na / albo /en/.
   Moduł wczytuje się, gdy ktoś zbliża się do przełącznika; gdyby coś poszło nie tak - zwykłe przejście na drugą stronę. */
let langMod = null;
const loadLang = () => (langMod ??= import('./lang.js').then(m => m.initLang(app, { content, abs, reduce: () => reduceMotion.matches, refresh: afterLang })));
for (const type of ['pointerover', 'focusin', 'touchstart']) app.addEventListener(type, e => { if (e.target.closest?.('[data-lang-switch]')) loadLang().catch(() => {}); }, { passive: true });
async function switchLang(lang, push) {
  try {
    const swap = await loadLang();
    for (const img of app.querySelectorAll('img[src]')) if (!/^(https?:|\/|data:)/.test(img.getAttribute('src'))) img.src = img.src;   // pełny adres, zanim zmieni się katalog
    if (push) history.pushState(null, '', langUrl(lang));
    await swap(lang);
  } catch (err) {
    console.warn('język:', err);
    location.href = langUrl(lang);
  }
}
// Po podmianie: to, co skrypty dopisały do starej wersji
function afterLang(lang) {
  syncThemeButton();
  for (const c of carousels) c.idx = 0;
  if (bio?.open) app.querySelector('.hero__icons').setAttribute('aria-label', app.querySelector('.bio').dataset.back);
  restoreChat();
  const t = content[lang];
  app.querySelector('.cal [data-booking]')?.__booking?.relang({ lang, copy: t.booking, email: t.email });
  fitSections();
  dispatchEvent(new Event('resize'));   // oś kroków, bio, podpis © - przeliczają się same
}
addEventListener('popstate', () => {
  const lang = /\/en\/(index\.html)?$/.test(location.pathname) ? 'en' : 'pl';
  if (lang !== root.lang) { store.set(lang); switchLang(lang, false); }
});

/* Kopiowanie maila do schowka + cichy komunikat. */
let copyTimer;
app.addEventListener('click', async e => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  const text = btn.dataset.copy;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Starsze przeglądarki / brak uprawnień: zaznacz i skopiuj klasycznie.
    const tmp = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(tmp);
    tmp.select();
    try { document.execCommand('copy'); } catch { /* zostaje zaznaczony tekst */ }
    tmp.remove();
  }
  const status = btn.nextElementSibling;
  status.textContent = '';
  requestAnimationFrame(() => { status.textContent = status.dataset.copied; }); // czytnik ogłosi przy każdym kliknięciu
  status.classList.add('is-on');
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => status.classList.remove('is-on'), 2000);
});

/* Indeks → sfera (desktop). Najechanie albo focus z klawiatury na projekcie obraca sferę do jego karty;
   po wyjściu z indeksu sfera znów się powoli kręci. */
let active = app.querySelector('.index__row.is-active[data-project]')?.dataset.project ?? content.shared.projects[0].id;

function activate(id) {
  if (id === active) { sphereApi?.focus(id); return; }   // np. archiwum aktywne od startu, a sfera zdążyła się obrócić
  active = id;
  for (const el of app.querySelectorAll('.index__row[data-project], .sphere__card')) {
    el.classList.toggle('is-active', el.dataset.project === id);
  }
  sphereApi?.focus(id);
  // Karta z przodu gra od początku: plansza teraz albo grafika interaktywna (loom.studio, reh.ab)
  const media = app.querySelector(`.sphere__card[data-project="${id}"] .sphere__media`);
  restartReel(media);
  showLive(media, id);
  syncFlip();
}

/* Szybki pokaz kadrów na kartach archiwum prac i 3D & Motion (img.sphere__flip[data-frames]): gra karta aktywna
   w sekcji Portfolio (wiersz pod kursorem / focusem) albo karta pod kursorem w trybie logo. Kadry wczytują się
   przy pierwszym pokazie. Przy ograniczonym ruchu stoi pierwszy kadr. */
// tempo pokazu kadrów (archiwum prac co 0,22 s); 3D & Motion zamiast kadrów odtwarza klipy (playClips)
const FLIP_MS = {}, FLIP_DEFAULT = 220;
const flips = new Map();   // img → { frames, i, timer }
function playClips(v, on) {
  let f = flips.get(v);
  if (!f) {
    f = { clips: JSON.parse(v.dataset.clips || '[]').map(abs), i: 0, on: false };
    flips.set(v, f);
    v.addEventListener('ended', () => { if (!f.on) return; f.i = (f.i + 1) % f.clips.length; v.src = f.clips[f.i]; v.play().catch(() => {}); });
  }
  if (on && !f.on && f.clips.length && !reduceMotion.matches) {
    f.on = true;
    if (!v.getAttribute('src')) v.src = f.clips[f.i];
    v.play().catch(() => {});
  } else if (!on && f.on) {
    f.on = false; v.pause();
  }
}
function playFlip(img, on) {
  if (img.tagName === 'VIDEO') return playClips(img, on);
  let f = flips.get(img);
  if (!f) { f = { frames: JSON.parse(img.dataset.frames || '[]').map(abs), i: 0, timer: 0, loaded: false }; flips.set(img, f); }
  if (on && !f.timer && f.frames.length > 1 && !reduceMotion.matches) {
    if (!f.loaded) { f.loaded = true; for (const src of f.frames) { const im = new Image(); im.decoding = 'async'; im.src = src; } }
    f.timer = setInterval(() => { f.i = (f.i + 1) % f.frames.length; img.src = f.frames[f.i]; }, FLIP_MS[img.closest('[data-project]')?.dataset.project] ?? FLIP_DEFAULT);
  } else if (!on && f.timer) {
    clearInterval(f.timer); f.timer = 0; f.i = 0; img.src = f.frames[0];
  }
}
let flipHover = null;
function syncFlip() {
  const cards = app.querySelector('.home__sphere')?.classList.contains('is-cards');
  for (const img of app.querySelectorAll('.sphere__flip')) {
    const card = img.closest('.sphere__card');
    playFlip(img, (cards && card.dataset.project === active) || card === flipHover);
  }
}
app.addEventListener('pointerover', e => {
  const card = e.target.closest?.('.sphere__card');
  const next = card?.querySelector('.sphere__flip') ? card : null;
  if (next !== flipHover) { flipHover = next; syncFlip(); }
});

/* Sfera z projektami (desktop, sphere.js - ładowany tylko tam, gdzie sfera jest widoczna). */
let sphereApi = null;
// Desktop i tablet pionowo - ten sam warunek co w styles.css (przewijanie po sekcjach)
// Strona zasłonięta panelem albo popupem relacji - animacje pod spodem stoją
const covered = () => !!openSheet() || !!document.querySelector('.st[open]');
const desktop = matchMedia('(min-width: 1024px), (min-width: 740px) and (min-height: 900px)');
async function mountSphere() {
  sphereApi?.stop();
  sphereApi = null;
  const el = app.querySelector('[data-sphere]');
  if (!el || !desktop.matches) return;
  const { initSphere } = await import('./sphere.js');
  if (!el.isConnected) return;
  sphereApi = initSphere(el, { reduce: reduceMotion.matches });
  mountPoints();
}
desktop.addEventListener('change', mountSphere);
/* Prawa kolumna na desktopie to scena: jeden zbiór kropek (points.js) - na starcie i w Portfolio sfera, w Jak pracuję
   trzy kształty (kula → kwadrat → trójkąt, po jednym na krok), przy rekomendacjach znika, w Kontakcie układa się w kalendarz. Kształt zależy tylko od położenia strony,
   więc zmienia się tak samo w górę i w dół. Karty projektów (HTML) gasną, gdy sfera się rozwija. */
let points = null, bio = null, sphereR = 200;   // bio: bio.js, niżej (syncBio)
const dim = d => { const x = Math.min(1, Math.max(0, (d - .06) / .38)); return 1 - x * x * (3 - 2 * x); };   // d: odległość od środka ekranu w jego wysokościach
async function mountPoints() {
  const canvas = app.querySelector('[data-points]');
  if (!canvas || !desktop.matches || points) return;
  const { initPoints } = await import('./points.js');
  if (points) return;
  const deg = (c, k) => parseFloat(c.style.getPropertyValue(k)) || 0;
  points = initPoints(canvas, {
    reduce: reduceMotion.matches, cal: app.querySelector('.cal'), paused: () => covered(),
    cards: [...app.querySelectorAll('.sphere__card')].map(c => [deg(c, '--lat'), deg(c, '--lon')]),
    angles: () => sphereApi?.angles() ?? { rx: -.21, ry: 0 },
  });
  root.classList.add('has-points');
  syncStage(true);
}
desktop.addEventListener('change', mountPoints);
desktop.addEventListener('change', () => fitSections());   // obrót tabletu
function syncStage(instant = false) {
  const el = app.querySelector('.home__sphere');
  if (!el) return;
  const mid = id => { const r = document.getElementById(id)?.getBoundingClientRect(); return r ? r.top + r.height / 2 - innerHeight / 2 : 0; };
  const at = ['portfolio', 'proces', 'rekomendacje', 'kontakt'].map(mid);   // odległość środka sekcji od środka ekranu (px)
  const show = (node, o) => { if (!node) return; node.style.opacity = o.toFixed(3); node.style.visibility = o > 0 ? 'visible' : 'hidden'; };
  const sph = dim(Math.max(0, -at[0] / innerHeight));
  show(el.querySelector('.sphere'), sph); show(el.querySelector('.sphere__hint'), sph);
  // Bio otwarte: sfera czeka, aż jego wiersze odjadą nad nią, i dopiero wtedy się pojawia (w całości, nie ucięta)
  // Niewidoczna sfera jest wyłączona (is-off: display none), a nie tylko przezroczysta - składanie jej warstw 3D w tle
  // zatrzymywało stronę na ekranach o podwójnej gęstości.
  sphereR = el.querySelector('.sphere').offsetHeight / 2 || sphereR;
  const free = bio?.open ? Math.min(1, Math.max(0, (innerHeight / 2 - sphereR - bio.rows.getBoundingClientRect().bottom) / 90)) : 1, off = free === 0 && !root.classList.contains('bio-fade');
  el.style.opacity = free < 1 ? free.toFixed(3) : '';
  if (off !== el.classList.contains('is-off')) { el.classList.toggle('is-off', off); if (!off) sphereApi?.wake?.(); }
  el.style.pointerEvents = sph > .5 && free > .5 ? '' : 'none';
  const stage = sph > 0 ? 'sphere' : 'none';
  if (el.dataset.stage !== stage) { el.dataset.stage = stage; sphereApi?.wake?.(); }
  // 0 = Portfolio na środku, 1 = Jak pracuję, 2 = Rekomendacje, 3 = Kontakt; między nimi proporcjonalnie
  let v = at[0] >= 0 ? 0 : 3;
  for (let i = 0; i < 3; i++) if (at[i] < 0 && at[i + 1] >= 0) v = i + at[i] / (at[i] - at[i + 1]);
  points?.to(v, instant === true);
}
app.addEventListener('pointerout', e => {
  if (e.target.closest?.('.index') && !e.relatedTarget?.closest?.('.index')) sphereApi?.release();
});
app.addEventListener('focusout', e => {
  if (e.target.closest?.('.index') && !e.relatedTarget?.closest?.('.index')) sphereApi?.release();
});

/* Plansza animowana (reel) w panelu: cały ruch to CSS; tu tylko start od zera.
   Granie / pauzę ustawia CSS (--reel-play): otwarty panel. */
function restartReel(scope) {
  for (const el of scope?.querySelectorAll('.reel') ?? []) for (const a of el.getAnimations({ subtree: true })) a.currentTime = 0;
}
/* Interaktywne plansze (projects[].live: loom.studio, reh.ab). live.js ładuje się przy pierwszej potrzebie
   i wstawia grafikę nad statyczną planszą (cover): na karcie z przodu sfery i w widocznej ramce otwartego panelu.
   Ponowne pokazanie = pętla od początku. Bez JS i przy ograniczonym ruchu zostaje cover (pierwsza klatka). */
// Statystyka odwiedzin (Cloudflare Web Analytics, bez ciasteczek) - tylko na stronie produkcyjnej, nie lokalnie i nie w testach
const stats = content.shared.analytics;
if (stats?.cloudflare && stats.hosts.includes(location.hostname)) {
  const s = Object.assign(document.createElement('script'), { defer: true, src: 'https://static.cloudflareinsights.com/beacon.min.js' });
  s.dataset.cfBeacon = JSON.stringify({ token: stats.cloudflare });
  document.head.append(s);
}

const liveIds = new Set(content.shared.projects.filter(p => p.live).map(p => p.id));
let liveMod = null;
async function showLive(host, id) {
  if (!host || !liveIds.has(id) || reduceMotion.matches || host.offsetParent === null) return;
  const old = host.querySelector('.live');
  if (old) { for (const a of old.getAnimations({ subtree: true })) a.currentTime = 0; return; }
  if (!host.querySelector(':scope > img')) return;   // panel teraz: plansza reel, nie ma czego podmieniać
  const fig = host.closest('.sheet__video');   // karta na sferze - bez kółka
  setBusy(fig, true);
  let mod;
  try { liveMod ??= import('./live.js'); mod = await liveMod; await mod.loadCss(); } catch (e) { liveMod = null; throw e; } finally { setBusy(fig, false); }
  const { liveMarkup, startLive } = mod;
  const img = host.querySelector(':scope > img');
  if (!img || host.querySelector('.live') || !host.isConnected) return;
  // Karta na sferze: wersja uproszczona (lite); panel: pełna
  img.insertAdjacentHTML('afterend', liveMarkup(content.shared.projects.find(p => p.id === id), { lite: !!host.closest('.sphere__card'), lang: document.documentElement.lang }));
  const el = img.nextElementSibling;
  startLive(el);
}
const visibleFigure = sheet => [...sheet.querySelectorAll('.sheet__video')].find(f => f.offsetParent !== null);

/* Paski pod animacją projektu (teraz, loom.studio, reh.ab): szerszy = bieżący slajd; klik albo przesunięcie palcem
   po kadrze przewija animację. Slajdy: teraz - dwa wideo i cała plansza (15 s),
   reh.ab - nagłówek „together”, wideo i fala, loom.studio - wideo, plansza live.js i wideo.
   Każdy wpis: at(kadr) → numer slajdu, go(kadr, numer). Czasy = początek wejścia sceny w styles.css / live.css. */
const clockOf = (fig, name) => fig.getAnimations({ subtree: true }).find(a => a.animationName === name);
// Slajdy planszy live.js: numer w data-step (wygląd w live.css), każdy trwa times[i] ms, w pętli
const staged = (sel, times, onStep) => {
  let since = 0;
  const live = fig => fig.querySelector(sel);
  const go = (fig, i) => { const el = live(fig); if (el) { el.dataset.step = i; since = performance.now(); onStep?.(el, i, go); } };
  return {
    go,
    reset: fig => go(fig, 0),
    at: fig => {
      const el = live(fig);
      if (!el) return 0;
      if (el.dataset.step === undefined) go(fig, 0);
      const i = Number(el.dataset.step);
      if (performance.now() - since <= times[i]) return i;
      go(fig, (i + 1) % times.length);
      return Number(el.dataset.step);
    },
  };
};
// Wideo (.pj__clip) po kolei, każde gra raz, na końcu plansza HTML i znów pierwsze wideo. Następne pobiera się, gdy gra
// poprzednie. `end`: koniec pętli planszy (ms). Przeglądarka blokuje odtwarzanie albo wideo nie działa → plansza.
const withClips = (name, end) => {
  const clips = fig => [...fig.querySelectorAll('.pj__clip')], now = fig => clips(fig).findIndex(v => v.classList.contains('is-on'));
  const show = (fig, k, cut = false) => {   // k: numer wideo, za ostatnim = plansza; cut: bez przenikania
    const all = clips(fig), old = all[now(fig)], v = all[k];
    fig.querySelector('.reel')?.classList.toggle('is-paused', !!v);
    if (old && old !== v) { old.classList.remove('is-on'); old.pause(); }
    if (!v) { restartReel(fig); return; }
    loadVideo(v, 'auto');
    v.currentTime = 0;
    v.onplaying = () => { if (all[k + 1]) loadVideo(all[k + 1], 'auto'); };
    v.onended = () => { if (v.classList.contains('is-on')) show(fig, k + 1); };
    if (cut) v.style.transition = 'none';
    v.classList.add('is-on');
    if (cut) { v.getBoundingClientRect(); v.style.transition = ''; }
    v.play().catch(e => { if (e.name !== 'AbortError' && v.classList.contains('is-on') && (e.name === 'NotAllowedError' || v.src.endsWith(v.dataset.src))) show(fig, all.length); });
  };
  return {
    reset: fig => show(fig, 0, true),
    go: (fig, i) => show(fig, i),
    at: fig => {
      const k = now(fig);
      if (k >= 0) return k;
      const a = clockOf(fig, name), t = a?.playState === 'running' ? a.currentTime % a.effect.getComputedTiming().duration : 0;
      if (t >= end) { show(fig, 0); return 0; }
      return clips(fig).length;
    },
  };
};
// loom.studio: wideo „Krosno” → plansza HTML → pozostałe wideo z clips („Bryła”, „Kostka”). Plansza to jedna animacja: figury na papierze, a po OPEN ms
// papier odsuwa się w górę znad gradientu (live.css: data-step 0 → 1). Pod wideo plansza stoi (is-paused).
function loomSteps() {
  const OPEN = 1500, END = 7000;
  let now = 0, since = 0;
  const clips = fig => [...fig.querySelectorAll('.pj__clip')], live = fig => fig.querySelector('.live--loom');
  const go = (fig, i, cut = false) => {
    const [first, ...rest] = clips(fig), slots = [first, null, ...rest], v = slots[i], el = live(fig);
    now = i; since = performance.now();
    for (const c of [first, ...rest]) if (c !== v) { c.classList.remove('is-on'); c.pause(); }
    if (!v) {
      if (el) { el.classList.remove('is-paused'); el.dataset.step = 0; }
      loadVideo(rest[0], 'auto');
      return;
    }
    const next = () => { if (v.classList.contains('is-on')) go(fig, (i + 1) % slots.length); };
    loadVideo(v, 'auto');
    v.currentTime = 0;
    v.onplaying = () => { if (slots[i + 1]) loadVideo(slots[i + 1], 'auto'); };
    v.onended = next;
    if (cut) v.style.transition = 'none';
    v.classList.add('is-on');
    if (cut) { v.getBoundingClientRect(); v.style.transition = ''; }
    v.play().catch(e => { if (e.name !== 'AbortError' && (e.name === 'NotAllowedError' || v.src.endsWith(v.dataset.src))) go(fig, 1); });
  };
  return {
    go,
    reset: fig => go(fig, 0, true),
    at: fig => {
      const el = live(fig), t = performance.now() - since;
      if (now === 1) {
        if (el && !el.dataset.step) el.dataset.step = 0;
        if (el?.dataset.step === '0' && t > OPEN) el.dataset.step = 1;
        if (t > END) go(fig, 2);
      } else if (el && t > 700 && !el.classList.contains('is-paused')) { el.dataset.step = 0; el.classList.add('is-paused'); }   // zakryta: czeka od początku
      return now;
    },
  };
}
const STEPS = {
  teraz: withClips('reel-clock', 14450),
  // nagłówek „together” → wideo (gra raz; nie działa - od razu dalej) → fala
  rehab: staged('.live--rehab', [10500, Infinity, 11000], (el, i, go) => {
    const fig = el.closest('.sheet__video'), v = fig?.querySelector('.pj__clip');
    if (!v) return;
    v.classList.toggle('is-on', i === 1);
    if (i !== 1) v.pause();
    if (i === 0) { for (const a of el.getAnimations({ subtree: true })) a.currentTime = 0; loadVideo(v, 'auto'); }
    if (i !== 1) return;
    const next = () => { if (v.classList.contains('is-on')) go(fig, 2); };
    loadVideo(v, 'auto');
    v.currentTime = 0;
    v.onended = next;
    v.play().catch(e => { if (e.name !== 'AbortError') next(); });
  }),
  loom: loomSteps(),
};
let stepsTimer = 0;
function syncSteps(sheet) {
  clearInterval(stepsTimer); stepsTimer = 0;
  const S = STEPS[sheet?.id];
  if (!S || reduceMotion.matches) return;
  const fig = visibleFigure(sheet), marks = [...sheet.querySelectorAll('.pj__steps button')];
  if (!fig || !marks.length) return;
  S.reset?.(fig);
  const paint = () => { const i = S.at(fig); marks.forEach((m, k) => { if ((k === i) !== m.hasAttribute('aria-current')) m.toggleAttribute('aria-current', k === i); }); };
  const n = marks.length, go = i => { S.go(fig, (i + n) % n); paint(); };
  marks.forEach((m, k) => { m.onclick = () => go(k); });
  let x = null, y = 0;
  fig.ontouchstart = e => { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; };
  fig.ontouchend = e => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); go(S.at(fig) + (dx < 0 ? 1 : -1)); }   // preventDefault: bez kliknięcia w link kadru
  };
  paint();
  stepsTimer = setInterval(paint, 150);
}

// Symbol rysuje się na nowo.
function redraw(el) {
  if (!el) return;
  el.classList.remove('is-drawing');
  void el.offsetWidth;
  el.classList.add('is-drawing');
}

// Tryb logo: najechanie na logo na sferze - karta w jego miejscu gra od początku
app.addEventListener('pointerover', e => {
  const card = e.target.closest('.home__sphere:not(.is-cards) .sphere__card');
  if (!card || card.contains(e.relatedTarget)) return;
  const media = card.querySelector('.sphere__media');
  restartReel(media);
  showLive(media, card.dataset.project);
});

const onIndex = e => {
  const row = e.target.closest('.index__row[data-project]');
  if (row) activate(row.dataset.project);
};
app.addEventListener('pointerover', onIndex);
app.addEventListener('focusin', onIndex);

/* Panele. Otwiera je zmiana adresu (#teraz), CSS robi wysunięcie.
   Tu: tło nieaktywne, focus w panelu, Esc, powrót focusu, pauza wideo. */
let opener = null;      // element, który otworzył panel — wraca do niego focus
let keyboardNav = false; // ostatnia interakcja z klawiatury (ramka fokusu przy powrocie do przycisku)
addEventListener('keydown', () => { keyboardNav = true; }, { capture: true });
addEventListener('pointerdown', () => { keyboardNav = false; }, { capture: true });
let openedHere = false; // panel otwarty kliknięciem na stronie → zamknięcie = krok wstecz w historii

const openSheet = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id ? document.getElementById(id) : null;
  return el?.classList.contains('sheet') ? el : null;
};

function syncSheet() {
  const sheet = openSheet();
  for (const el of app.querySelectorAll('.site-header, main, .site-footer, .colophon, .home__sphere, .skip')) el.inert = !!sheet;
  for (const v of app.querySelectorAll('.sheet video')) if (v.closest('.sheet') !== sheet) v.pause();
  playVisible(sheet);
  if (sheet) restartReel(sheet);                                              // panel: plansza od zera
  if (sheet) showLive(visibleFigure(sheet), sheet.id);
  syncSteps(sheet);
  if (sheet) {
    redraw(sheet.querySelector('.sheet__bar'));
    // Po starcie animacji, żeby przeglądarka nie przewijała do panelu.
    // Czat: od razu pole pytania (na dotykowych - krzyżyk, żeby nie wyskakiwała klawiatura).
    if (sheet.id === 'agent') loadAgent();
    if (sheet.id === 'rozmowa') openBooking(sheet);
    if (sheet.id === 'generator') openGenerator(sheet);
    if (sheet.id === 'ai-act') openChecker(sheet);
    if (sheet.id === 'kontrast') openContrast(sheet);
    const first = sheet.id === 'agent' && matchMedia('(hover: hover)').matches ? sheet.querySelector('#agent-q') : null;
    requestAnimationFrame(() => (first ?? sheet.querySelector('[data-close]')).focus({ preventScroll: true }));
  } else {
    // fokus wraca do przycisku tylko przy obsłudze klawiaturą; po stuknięciu/kliknięciu Safari obrysowałby przycisk ramką
    if (keyboardNav) opener?.focus({ preventScroll: true });
    else document.activeElement?.blur();
    opener = null;
  }
}

// Pętla wideo: gra tylko widoczna wersja (16:9 albo 4:5) w otwartym panelu.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
/* Wideo w panelach: gra tylko widoczne. Panel projektu - widoczna wersja formatu; panel z pasem slajdów
   (Case studies, 3D & Motion) - tylko bieżący slajd (pozostałe i kopie na brzegach pasa są inert). Wideo
   z data-src (3D & Motion) nic nie pobiera przy wejściu na stronę - src dostaje przy pierwszym pokazaniu slajdu. */
/* Kółko wczytywania na kadrze (wideo, plansze live.js): kadr przyciemniony, łuk się kręci i rośnie z pobraną częścią pliku.
   Pojawia się dopiero po chwili (styles.css: .load), więc przy szybkim łączu nie miga; wraca, gdy wideo zatnie się w trakcie. */
function setBusy(fig, on, part = 0) {
  if (!fig) return;
  let l = fig.querySelector(':scope > .load');
  if (on && !l) {
    l = el('span', 'load');
    l.setAttribute('role', 'status');
    l.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><circle cx="24" cy="24" r="22" pathLength="100"/></svg>';
    fig.append(l);
    l.getBoundingClientRect();   // stan początkowy, żeby zadziałało opóźnione wejście
  }
  if (!l) return;
  if (on) l.style.setProperty('--p', Math.round(20 + 75 * Math.min(1, part)));
  if (on === l.classList.contains('is-on')) return;
  l.classList.toggle('is-on', on);
  l.querySelector('.visually-hidden')?.remove();
  if (on) l.append(el('span', 'visually-hidden', content[root.lang].ui.loading));
}
function watchVideo(v) {
  if (v.__watched) return;
  v.__watched = true;
  const check = () => {
    const wants = !v.paused && !v.ended && !v.error && v.readyState < 3;   // ma grać, a nie ma z czego
    const got = v.buffered.length && v.duration ? v.buffered.end(v.buffered.length - 1) / v.duration : 0;
    setBusy(v.closest('.sheet__video'), wants, got);
  };
  for (const e of ['play', 'loadstart', 'loadedmetadata', 'progress', 'waiting', 'canplay', 'playing', 'pause', 'ended', 'error']) v.addEventListener(e, check);
}
/* Kontrolki wideo (3D & Motion) na dole kadru: odtwórz / zatrzymaj, pasek do przewijania i czas. Klik w kadr też
   zatrzymuje i wznawia. Przeciąganie paska wstrzymuje wideo, po puszczeniu gra dalej, jeśli grało. */
const clockText = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const PLAYER_ICONS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="vc__play" d="M4 2.5v11l9-5.5z"/><path class="vc__pause" d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>';
function addPlayer(v) {
  if (v.__player) return;
  v.__player = true;
  const t = content[root.lang].ui.player, bar = el('div', 'vc'), btn = el('button', 'vc__btn'), seek = el('input', 'vc__seek'), time = el('span', 'vc__time t-meta');
  btn.type = 'button';
  btn.innerHTML = PLAYER_ICONS;
  Object.assign(seek, { type: 'range', min: 0, max: 100, step: .01, value: 0 });
  seek.setAttribute('aria-label', t.seek);
  time.setAttribute('aria-hidden', 'true');
  bar.append(btn, seek, time);
  v.after(bar);
  chainVideo(v);
  let raf = 0, drag = false, resume = false, want = null;
  const paint = () => {
    const d = v.duration || 0, now = want ?? v.currentTime;
    if (d) seek.max = d;
    seek.value = now;
    seek.style.setProperty('--at', d ? `${(now / d) * 100}%` : '0%');
    const text = `${clockText(now)} / ${clockText(d)}`;
    if (time.textContent !== text) { time.textContent = text; seek.setAttribute('aria-valuetext', text); }
  };
  const state = () => {
    const on = !v.paused || (drag && resume);
    bar.classList.toggle('is-playing', on);
    btn.setAttribute('aria-label', on ? t.pause : t.play);
    cancelAnimationFrame(raf);
    const tick = () => { paint(); if (!v.paused) raf = requestAnimationFrame(tick); };
    tick();
  };
  const toggle = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
  // Jeden skok naraz: przy szybkim przeciąganiu następny (najnowszy) idzie dopiero, gdy poprzednia klatka jest gotowa
  const jump = () => { if (want === null || v.seeking || !v.duration) return; const to = want; want = null; v.currentTime = Math.min(to, v.duration - .05); };
  btn.addEventListener('click', toggle);
  v.addEventListener('click', toggle);
  seek.addEventListener('input', () => { want = Number(seek.value); paint(); jump(); });
  seek.addEventListener('pointerdown', () => { drag = true; resume = !v.paused; v.pause(); });
  const drop = () => { if (!drag) return; drag = false; if (resume) v.play().catch(() => {}); else state(); };
  for (const e of ['pointerup', 'pointercancel', 'change']) seek.addEventListener(e, drop);
  // strzałki = co 1 s (krok paska jest drobny, żeby przeciągało się płynnie)
  seek.addEventListener('keydown', e => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (by) { e.preventDefault(); want = Math.max(0, Math.min(v.duration || 0, (want ?? v.currentTime) + by)); paint(); jump(); }
  });
  v.addEventListener('seeked', () => { jump(); paint(); });
  for (const e of ['play', 'pause', 'loadedmetadata']) v.addEventListener(e, state);
  state();
}
// Adres wideo dopiero przy pierwszym pokazaniu. data-av1: lżejszy plik, gdy przeglądarka gra AV1; przy błędzie
// odtwarzania - H.264 z data-src
function loadVideo(v, preload = 'metadata') {
  watchVideo(v);
  if (!v.dataset.src || v.getAttribute('src')) return;
  const av1 = v.dataset.av1 && v.canPlayType('video/mp4; codecs="av01.0.12M.10"') === 'probably';
  if (av1) v.addEventListener('error', () => { v.src = abs(v.dataset.src); if (!reduceMotion.matches) v.play().catch(() => {}); }, { once: true });
  v.preload = preload;
  v.src = abs(av1 ? v.dataset.av1 : v.dataset.src);   // abs: adres bez „../” na /en/
}
function playVisible(sheet) {
  if (!sheet) return;
  for (const v of sheet.querySelectorAll('video:not(.pj__clip)')) {   // klip w karuzeli projektu prowadzi withClips
    const slide = v.closest('.cs__slide');
    const visible = !slide?.inert && v.offsetParent !== null;   // ukryty format (display: none) nie gra i się nie pobiera
    if (visible) { loadVideo(v); if (v.closest('.mo__frame')) addPlayer(v); }
    if (visible && !reduceMotion.matches) v.play().catch(() => {});
    else v.pause();
    // bez ruchu wideo stoi, dopóki ktoś go sam nie włączy (addPlayer)
  }
}
// = warunek formatu 4:5 w styles.css (tablet pionowo). Po obrocie focus z ukrytego przełącznika
// pauzy przechodzi na przełącznik widocznego formatu (zamiast na body).
// = warunek formatu 9:16 (telefon pionowo) - ta sama obsługa
const onFormatChange = () => {
  const sheet = openSheet();
  playVisible(sheet);
  if (sheet) showLive(visibleFigure(sheet), sheet.id);
};
matchMedia('(min-width: 768px) and (orientation: portrait)').addEventListener('change', onFormatChange);
matchMedia('(max-width: 767px) and (orientation: portrait)').addEventListener('change', onFormatChange);

/* Kalendarz rezerwacji (panel #rozmowa, Cal.com): booking.js ładuje się przy pierwszym otwarciu panelu,
   każde otwarcie odświeża wolne terminy. */
// Kontrast checker (contrast.js) - wczytywany przy pierwszym otwarciu panelu #kontrast
async function openContrast(sheet) {
  const root = sheet.querySelector('[data-contrast]');
  if (!root || root.__contrast) return;
  const { initContrast } = await import('./contrast.js');
  const lang = document.documentElement.lang === 'en' ? 'en' : 'pl';
  initContrast(root, { copy: content[lang].contrast });
}

// AI Act checker (checker.js) - wczytywany przy pierwszym otwarciu panelu #ai-act
async function openChecker(sheet) {
  const root = sheet.querySelector('[data-checker]');
  if (!root || root.__checker) return;
  const { initChecker } = await import('./checker.js');
  const lang = document.documentElement.lang === 'en' ? 'en' : 'pl';
  initChecker(root, { copy: content[lang].checker, lang });
}

// Generator znaków (generator.js) - wczytywany przy pierwszym otwarciu panelu #generator
let genMod = null;
async function openGenerator(sheet) {
  const root = sheet.querySelector('[data-generator]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'pl';
  const { initGenerator } = await (genMod ??= import('./generator.js'));
  const G = content.shared.generator;
  initGenerator(root, { copy: content[lang].generator, palette: G.palette, color: G.color, endpoint: content.shared.agent?.endpoint, lang });
}

// Zamiar otwarcia (najechanie, fokus, dotyk przycisku „umów rozmowę”) - moduł i wolne terminy pobierają się
// wcześniej, więc panel zwykle od razu pokazuje kalendarz, a gdy nie - szkielet z animacją wczytywania.
let bookMod = null;
const warmBooking = e => {
  if (!e.target.closest?.('a[href="#rozmowa"]')) return;
  const root = document.querySelector('[data-booking]');
  if (root) (bookMod ??= import('./booking.js')).then(m => m.warm(root));
};
for (const type of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(type, warmBooking, { passive: true });

/* Kalendarz w sekcji Kontakt (desktop): wolne terminy pobierają się dopiero, gdy sekcja jest o pół ekranu od widoku. */
const cal = app.querySelector('.cal');
if (cal) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && desktop.matches) { io.disconnect(); openBooking(cal); } }, { rootMargin: '50% 0px' });
  io.observe(cal);
}

async function openBooking(sheet) {
  const root = sheet.querySelector('[data-booking]');
  if (!root) return;
  const { initBooking } = await (bookMod ??= import('./booking.js'));
  if (root.__booking) { root.__booking.reload(); return; }
  root.__booking = initBooking(root, { lang: root.closest('html')?.lang || 'pl', copy: content[root.closest('html')?.lang || 'pl'].booking, email: content[root.closest('html')?.lang || 'pl'].email, calendly: content.shared.calendly });
}

/* Ikony obok awatara: każde miejsce zmienia się we własnym, losowym rytmie (ICON_MS) i nigdy nie pokazuje tej samej
   ikony co sąsiad. W miejscu zbierają się ikony (dokładane przy pierwszym użyciu, pokazywane dopiero po wczytaniu -
   bez mignięcia), widoczna ma .is-on. Ruszają tylko, gdy żaden panel nie jest otwarty. */
const ICON_MS = [1400, 2600];   // spokojniej obok roli i sfery (audyt 12.2026)
const ICON_SETS = [
  {
    sel: '.hero__slot',
    live: () => !openSheet(),
    get: slot => slot.querySelector('.is-on')?.src,
    set: (slot, src) => {
      let next = [...slot.children].find(img => img.src === src);
      if (!next) {
        next = Object.assign(new Image(40, 40), { className: `hero__icon${src.endsWith('.svg') ? ' mono' : ''}`, src, alt: '' });
        slot.append(next);
      }
      const show = () => { for (const img of slot.children) img.classList.toggle('is-on', img === next); };
      if (next.complete) show(); else next.addEventListener('load', show, { once: true });
    },
  },
];
function tickIcon(set, k) {
  const slots = [...app.querySelectorAll(set.sel)];
  if (slots[k] && set.live()) {
    const shown = new Set([k - 1, k, k + 1].map(i => slots[i] && set.get(slots[i])));
    const free = content.shared.icons.map(abs).filter(src => !shown.has(src));
    if (free.length) set.set(slots[k], free[Math.floor(Math.random() * free.length)]);
  }
  setTimeout(() => tickIcon(set, k), ICON_MS[0] + Math.random() * (ICON_MS[1] - ICON_MS[0]));
}
// Awatar i kółko relacji: ruch liczy avatar.js
if (app.querySelector('.hero__top--story')) import('./avatar.js').then(m => { window.__avatar = m.initAvatar(app, { reduce: () => reduceMotion.matches }); });
// Animacja rysunku awatara (SMIL): bez ruchu w systemie stoi na poważnej minie
if (reduceMotion.matches) for (const svg of app.querySelectorAll('svg.avatar__anim')) { svg.pauseAnimations(); svg.setCurrentTime(0); }

// Kropki (dots.js, shared.effects.dots): wczytywane tylko, gdy są na stronie; stoją, gdy otwarty jest panel
if (app.querySelector('canvas[data-dots]')) {
  import('./dots.js').then(m => m.initDots(app, { reduce: reduceMotion.matches, paused: () => covered() }));
}
if (!reduceMotion.matches && content.shared.icons.length > 3) {
  for (const set of ICON_SETS) app.querySelectorAll(set.sel).forEach((_, k) => tickIcon(set, k));
}

app.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(link.getAttribute('href').slice(1));
  if (target?.classList.contains('sheet')) {
    opener = link;
    openedHere = true;
  } else if (link.matches('[data-close], .sheet__backdrop') && openedHere) {
    e.preventDefault();
    openedHere = false;
    history.back(); // zamknięcie nie dokłada wpisu w historii
  }
});

function close() {
  if (!openSheet()) return;
  if (openedHere) { openedHere = false; history.back(); }
  else location.hash = 'start';
}

addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

/* Telefon pionowo: każdy panel zsuwa się palcem - za kreskę u góry albo pasek z tytułem.
   Ponad 80 px albo szybki ruch w dół zamyka; krócej - panel wraca na miejsce. */
app.addEventListener('pointerdown', e => {
  const handle = e.target.closest('.sheet__grab, .sheet__bar');
  if (!handle || e.pointerType === 'mouse' || e.target.closest('a, button') || !matchMedia('(max-width: 767px) and (orientation: portrait)').matches) return;
  const panel = handle.closest('.sheet__panel');
  const y0 = e.clientY, t0 = performance.now();
  let dy = 0;
  panel.style.transition = 'none';
  const move = ev => { dy = Math.max(0, ev.clientY - y0); panel.style.transform = `translateY(${dy}px)`; };
  const up = () => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    panel.style.transition = '';
    const shut = dy > 80 || dy / (performance.now() - t0) > 0.6;
    panel.style.transform = shut ? 'translateY(100%)' : '';
    if (shut) { close(); setTimeout(() => { panel.style.transform = ''; }, 600); }
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
});

/* Jak pracuję: linia biegnie od środka pierwszego do środka ostatniego kółka; kółka i linia zapełniają się
   tuszem, gdy krok mija 75% wysokości ekranu (przewijanie w obie strony; sekcja na środku = wszystkie). */
const steps = [...app.querySelectorAll('.process__step')];
const pLine = app.querySelector('.process__line');
// Oś kroków z żywych kropek (rail.js): światło płynie w dół w rytmie kształtów obok
const rail = app.querySelector('[data-rail]');
if (rail && steps.length) import('./rail.js').then(m => {
  root.classList.add('has-rail');
  m.initRail(rail, steps, { reduce: reduceMotion.matches, clock: () => (desktop.matches ? points?.step ?? -1 : null), paused: () => covered() });
});
if (steps.length && pLine) {
  const box = pLine.parentElement;
  const dot = el => { const r = el.getBoundingClientRect(); return r.top + parseFloat(getComputedStyle(el, '::before').top); };
  let queued = false;
  const sync = () => {
    queued = false;
    const b = box.getBoundingClientRect(), ys = steps.map(dot), first = ys[0], last = ys.at(-1);
    pLine.style.setProperty('--top', `${first - b.top}px`);
    pLine.style.setProperty('--bottom', `${b.bottom - last}px`);
    const mark = innerHeight * 0.75;
    pLine.style.setProperty('--p', Math.min(1, Math.max(0, (mark - first) / (last - first || 1))).toFixed(3));
    steps.forEach((st, i) => st.classList.toggle('is-on', ys[i] <= mark));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  document.fonts.ready.then(queue);
  queue();
}

/* PDF do pobrania (indeks i czat): motyw strony (jasny / ciemny) → plik z białym albo czarnym tłem.
   Nazwy jak w tools/build-pdf.mjs (pdfName). Bez JS zostaje adres bazowy: 16:9, jasny.
   Wybór orientacji (telefon albo ekran pionowy z dotykiem → 9:16) jest na razie wyłączony - każdy dostaje 16:9.
   Pliki 9:16 nadal się budują (npm run pdf); żeby włączyć z powrotem, ustaw PDF_PORTRAIT = true. */
const PDF_PORTRAIT = false;
const portrait = () => PDF_PORTRAIT && matchMedia('(max-width: 767px), (orientation: portrait) and (pointer: coarse)').matches;
const pdfVariant = base => base.replace(/\.pdf$/, `${portrait() ? '-9x16' : ''}${isDark() ? '-dark' : ''}.pdf`);
app.addEventListener('click', e => {
  const a = e.target.closest('a[download][href$=".pdf"]');
  if (!a) return;
  a.dataset.pdf ??= a.getAttribute('href');
  a.setAttribute('href', pdfVariant(a.dataset.pdf));
}, true);

/* Pasek na dole (desktop): prawa krawędź © = prawa krawędź podpisu pod sferą (oba w kolumnie sfery, podpis
   wyśrodkowany - wystarczy jego szerokość). Bez JS © stoi wyśrodkowane. */
const hint = app.querySelector('.sphere__hint'), copy = app.querySelector('.colophon__copy');
function alignCopy() {
  const r = document.createRange();
  r.selectNodeContents(hint);
  const w = r.getBoundingClientRect().width;
  if (w) copy.style.setProperty('--hint-w', `${w.toFixed(1)}px`);
}
if (hint && copy) {
  document.fonts.ready.then(alignCopy);
  addEventListener('resize', alignCopy, { passive: true });   // np. z telefonu (sfera ukryta) do desktopu
}

/* Aktywna sekcja (desktop) = ta, której środek jest najbliżej środka ekranu - w sekcji Portfolio sfera pokazuje
   karty. „kontakt” w hero przewija bez zmiany adresu. */
const SECTIONS = '#start, #portfolio, #proces, #rekomendacje, #kontakt';
function syncScrollnav() {
  if (!desktop.matches) return;   // sfera jest tylko na desktopie
  let best = null, dist = Infinity;
  for (const sec of app.querySelectorAll(SECTIONS)) {
    const r = sec.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
    if (d < dist) { dist = d; best = sec; }
  }
  // Sfera: w sekcji Portfolio karty projektów, w pozostałych same logo (karta po najechaniu)
  syncStage();
  const cards = best?.id === 'portfolio';
  const sph = app.querySelector('.home__sphere');
  if (sph && sph.classList.contains('is-cards') !== cards) {
    sph.classList.toggle('is-cards', cards);
    if (cards) { const m = app.querySelector(`.sphere__card[data-project="${active}"] .sphere__media`); restartReel(m); showLive(m, active); }
    syncFlip();
  }
}
let navRaf = 0;
addEventListener('scroll', () => { if (!navRaf) navRaf = requestAnimationFrame(() => { navRaf = 0; syncScrollnav(); }); }, { passive: true });
addEventListener('resize', syncScrollnav);
app.addEventListener('click', e => {
  const a = e.target.closest('.hero__cta a[href="#kontakt"]');
  if (!a) return;
  const sec = document.getElementById('kontakt');
  if (!sec) return;
  e.preventDefault();
  scrollToSection(sec);
});
/* „kontakt” w hero przewija płynnie na sam dół strony (kontakt to ostatnia sekcja), bez zmiany adresu;
   ograniczony ruch - skok. Kółko, dotyk i klawisze przerywają przewijanie (natywny smooth scroll). */
function scrollToSection(sec, center = false) {   // center: sekcja na środku ekranu (desktop) - przyciski w relacjach
  const html = document.documentElement, r = sec.getBoundingClientRect(), off = center && desktop.matches ? (innerHeight - r.height) / 2 : 0;
  const top = Math.min(r.top + scrollY - off, html.scrollHeight - innerHeight);
  scrollTo({ top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}


/* Odstępy między sekcjami (desktop, tablet pionowo): każda sekcja ma wysokość ekranu z treścią na środku, a sąsiednie
   nachodzą na siebie pustymi polami tak, żeby między treściami był wszędzie ten sam odstęp: 28% wysokości ekranu, najwyżej
   280 px. U dołu ekranu widać wtedy początek następnej sekcji. (Klik przechodzi przez puste pola - styles.css.) */
const secGap = () => Math.min(innerHeight * .28, 280);
function fitSections() {
  const secs = [...app.querySelectorAll('.home > .home__main > :is(.hero, .work, .process, .recs), .home .site-footer')];
  if (!desktop.matches) { for (const el of secs) el.style.removeProperty('--pull'); return; }
  const pads = secs.map(el => {
    const kids = [...el.children].filter(k => k.getClientRects().length);
    if (!kids.length) return 0;
    const top = Math.min(...kids.map(k => k.getBoundingClientRect().top));
    const bottom = Math.max(...kids.map(k => k.getBoundingClientRect().bottom));
    return Math.max(0, (el.offsetHeight - (bottom - top)) / 2);
  });
  secs.forEach((el, i) => {
    if (!i) return;
    const pull = Math.max(0, pads[i - 1] + pads[i] - secGap());
    el.style.setProperty('--pull', `${-Math.round(pull)}px`);
  });
}
addEventListener('resize', fitSections, { passive: true });
document.fonts?.ready.then(fitSections);
fitSections();

/* Panele z pasem slajdów (render.js → carousel): Case studies (#cases) i 3D & Motion (#motion). Panel leży
   w <template id="<id>-tpl"> (nie liczy się do budżetu DOM strony) - wstawiamy go przy pierwszym kliknięciu w link
   do panelu (przed przejściem, więc :target działa) albo przy wejściu z takim adresem. Poprzedni / następny przesuwa
   pas w tym samym panelu. Adresy slajdów (#case-1… - linki w PDF, #nightspot, #smok, #reactor) otwierają panel
   na właściwym slajdzie i zamieniają adres na adres panelu. */
// Pętla bez końca: na brzegach pasa leżą kopie (przed pierwszym - ostatni, za ostatnim - pierwszy). Po
// przejeździe na kopię pas po cichu (bez animacji) przeskakuje na prawdziwy slajd - wygląda jak ciągła karuzela.
// idx: prawdziwy slajd 0…n-1; pos: miejsce w pasie (z kopiami)
const carousels = [['cases', content.shared.cases?.items], [content.shared.motion?.id, content.shared.motion?.items]]
  .filter(([id, items]) => id && items?.length)
  .map(([id, items]) => ({ id, slides: items.map(it => it.id), idx: 0 }));
const carouselOf = id => carousels.find(car => car.id === id);
function ensureCarousel(car) {
  const tpl = document.getElementById(`${car.id}-tpl`);
  if (tpl) {
    tpl.replaceWith(tpl.content.cloneNode(true));
    const track = document.querySelector(`#${car.id} .cs__track`);
    if (track.children.length > 1) {
      // Przesunięcie palcem po kadrze (poza paskiem wideo) = poprzedni / następny
      let x = null, y = 0;
      track.addEventListener('touchstart', e => { x = e.touches.length === 1 && e.target.closest('.pj__media') && !e.target.closest('.vc') ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
      track.addEventListener('touchend', e => {
        if (x === null) return;
        const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
        x = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); showSlide(car, car.idx + (dx < 0 ? 1 : -1)); }
      });
    }
  }
  return !!document.getElementById(car.id);
}
function showSlide(car, i, animate = true) {
  const panel = document.getElementById(car.id);
  if (!panel) return;
  const track = panel.querySelector('.cs__track'), slides = [...track.children], n = slides.length;
  car.idx = (i + n) % n;
  track.classList.toggle('is-instant', !animate);
  // fokus na pasku albo kontrolkach wideo przechodzi na to samo miejsce w nowym slajdzie (stary staje się inert)
  const at = track.contains(document.activeElement) ? document.activeElement : null;
  slides.forEach((s, k) => {
    const on = k === car.idx;
    if (on && !s.classList.contains('is-current')) for (const v of s.querySelectorAll('video')) if (v.readyState) v.currentTime = 0;
    s.classList.toggle('is-current', on);
    s.inert = !on;
  });
  if (at) {
    const same = at.dataset.caseTo !== undefined ? `[data-case-to="${car.idx}"]` : at.classList.length ? `.${at.classList[0]}` : '';
    if (keyboardNav && same) [...slides[car.idx].querySelectorAll(same)].find(x => x.offsetParent)?.focus({ preventScroll: true });
    else at.blur();
  }
  panel.querySelector('[data-case-no]').textContent = `${car.idx + 1} / ${n}`;
  if (openSheet() === panel) playVisible(panel);   // wideo: gra tylko bieżący slajd
}
// Wideo w 3D & Motion: koniec → następna kreacja (w pętli); następna pobiera się 4 s przed końcem
function chainVideo(v) {
  const slide = v.closest('.cs__slide'), car = slide && carouselOf(slide.closest('.sheet')?.id);
  if (!car) return;
  v.addEventListener('timeupdate', () => {
    if (v.paused || !v.duration || v.duration - v.currentTime > 4) return;
    const next = [...(slide.nextElementSibling ?? slide.parentElement.firstElementChild).querySelectorAll('video')];
    const cls = [...v.parentElement.classList].find(c => /^mo__frame--f/.test(c));
    loadVideo(next.find(x => cls && x.parentElement.classList.contains(cls)) ?? next[0], 'auto');
  });
  v.addEventListener('ended', () => {
    if (!slide.classList.contains('is-current') || openSheet()?.id !== car.id) return;
    if (reduceMotion.matches) v.currentTime = 0; else showSlide(car, car.idx + 1);
  });
}
// #case-2 / #smok → panel z tym slajdem; #cases / #motion przed wstawieniem panelu → wstawienie i ponowne przejście
// (bez nowego wpisu w historii, :target łapie dopiero wstawiony panel)
function carouselFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const car = carousels.find(c => c.slides.includes(id)) ?? carouselOf(id);
  if (!car || (car.id === id && !document.getElementById(`${car.id}-tpl`)) || !ensureCarousel(car)) return false;
  showSlide(car, Math.max(0, car.slides.indexOf(id)), false);
  if (car.id === id) history.replaceState(null, '', location.pathname + location.search);
  location.replace(`#${car.id}`);
  return true;
}
app.addEventListener('click', e => {
  const link = e.target.closest?.('a[href^="#"]');
  const car = link && carouselOf(link.getAttribute('href').slice(1));
  if (car && !link.closest(`#${car.id}`)) { ensureCarousel(car); showSlide(car, 0, false); }
  const to = e.target.closest?.('[data-case-to]'), own = to && carouselOf(to.closest('.sheet')?.id);
  if (own) showSlide(own, Number(to.dataset.caseTo));
}, true);
// Bio (bio.js, #bio): kropki obok awatara zalewają ekran i podmieniają pierwszy ekran. Zamykają je kropki, Esc
// albo „wstecz”; panele otwarte z bio (projekty) go nie zamykają.
// Adres zmienia się bez przewijania (pushState), więc strona zostaje tam, gdzie była.
// Relacje (story.js): popup z trzema wideo
app.addEventListener('click', async e => {
  const from = e.target.closest?.('[data-stories]');
  if (!from) return;
  const { openStories } = await import('./story.js');
  openStories({ items: content.shared.stories.items, copy: content[root.lang].stories, steps: content[root.lang].process.steps, get: content[root.lang].process.get, avatar: abs(content.shared.avatar.photo), from, abs, reduce: reduceMotion.matches, go: id => { const sec = document.getElementById(id); if (sec) { if (bio?.open) toggleBio(false); scrollToSection(sec, id !== 'kontakt'); } } });
});
async function syncBio(e) {
  const on = location.hash === '#bio', off = ['', '#start'].includes(location.hash);
  const seen = () => { const r = app.querySelector('.hero__top').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  if (on) { bio ??= (await import('./bio.js')).initBio(app, { reduce: reduceMotion.matches, onChange: () => syncStage() }); bio?.set(true, !!e && seen()); }
  else if (off && bio?.open) bio.set(false, seen());
}
function toggleBio(on) {
  if (on) history.pushState(null, '', '#bio'); else history.replaceState(null, '', location.pathname + location.search);
  syncBio(true);
}
app.addEventListener('click', e => {
  const link = e.target.closest?.('.hero__icons[href="#bio"]');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  toggleBio(!bio?.open);
});
addEventListener('hashchange', syncBio);
addEventListener('keydown', e => { if (e.key === 'Escape' && bio?.open && !openSheet()) toggleBio(false); });
syncBio();
addEventListener('hashchange', carouselFromHash);
carouselFromHash();

addEventListener('hashchange', syncSheet);
syncSheet();
syncScrollnav();
mountSphere();


/* Asystent AI (panel #agent). Rozmowa żyje w pamięci strony (przetrwa zmianę języka),
   silnik agent.js ładuje się przy pierwszym pytaniu: AI przez shared.agent.endpoint albo tryb lokalny.
   Odpowiedzi trafiają do DOM jako tekst (textContent) - żadnego HTML z zewnątrz. */

// Adresy www i maile w odpowiedzi AI → linki; reszta zwykłym tekstem.
function appendText(node, text) {
  let i = 0;
  for (const m of text.matchAll(/https?:\/\/[^\s)]*[^\s).,;:!?]|[\w.+-]+@[\w-]+(\.[\w-]+)+/g)) {
    node.append(text.slice(i, m.index));
    const a = el('a', 'link-u', m[0]);
    a.href = m[0].startsWith('http') ? m[0] : `mailto:${m[0]}`;
    // adres tej strony z kotwicą (np. …/#rozmowa) - otwiera panel w tej samej karcie; reszta w nowej
    const own = m[0].startsWith('http') && new URL(m[0]).hostname === location.hostname && new URL(m[0]).hash;
    if (own) a.href = new URL(m[0]).hash;
    else if (m[0].startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    node.append(a);
    i = m.index + m[0].length;
  }
  node.append(text.slice(i));
}
function addMsg(role, payload) {
  const log = app.querySelector('.agent__log');
  if (!log) return null;
  const li = el('li', `agent__msg agent__msg--${role === 'user' ? 'user' : 'bot'}`);
  if (role === 'user') li.textContent = payload;
  else {
    if (payload.offline) li.append(el('span', 'agent__offline t-meta', content[root.lang].agent.offline));
    appendText(li, payload.text);
    if (payload.items?.length) li.append(listOf(payload.items));
    if (payload.links?.length) {
      const p = el('p', 'agent__links t-meta');
      for (const l of payload.links) {
        const a = el('a', 'link-u', l.label);
        a.href = /^(https?:|mailto:|#)/.test(l.href) ? l.href : abs(l.href);
        if (l.ext) { a.target = '_blank'; a.rel = 'noopener'; }
        if (l.download) a.setAttribute('download', '');
        p.append(a);
      }
      li.append(p);
    }
  }
  log.append(li);
  log.scrollTop = log.scrollHeight;
  return li;
}
function listOf(items) {
  const ul = el('ul');
  for (const it of items) ul.append(el('li', '', it));
  return ul;
}
function restoreChat() {
  if (!chat.length) return;
  app.querySelector('[data-agent]')?.classList.add('has-chat');
  for (const m of chat) addMsg(m.role, m.role === 'user' ? m.content : m.answer);
}

async function askAgent(q) {
  q = q.trim().slice(0, 500);
  if (!q || agentBusy) return;
  agentBusy = true;
  app.querySelector('[data-agent]').classList.add('has-chat');
  chat.push({ role: 'user', content: q });
  saveChat();
  addMsg('user', q);
  const typing = addMsg('typing', { text: '' });
  typing?.classList.add('agent__typing');
  typing?.replaceChildren(el('span', 'visually-hidden', content[root.lang].agent.typing), el('i'), el('i'), el('i'));
  const t0 = performance.now();
  try {
    const { ask } = await loadAgent();
    const answer = await ask(content, root.lang, chat.map(({ role, content: c }) => ({ role, content: c })));
    const wait = 500 - (performance.now() - t0);   // tryb lokalny odpowiada od razu - bez „wskakiwania”
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    chat.push({ role: 'assistant', content: [answer.text, ...(answer.items ?? [])].join('\n'), answer });
    saveChat();
    app.querySelector('.agent__typing')?.remove();
    addMsg('assistant', answer);
  } catch {
    chat.pop();                          // pytanie bez odpowiedzi nie zostaje w historii
    saveChat();
  } finally {
    app.querySelector('.agent__typing')?.remove();
    agentBusy = false;
  }
}
// Po wejściu na stronę: zapisana rozmowa wraca do panelu
restoreChat();

app.addEventListener('submit', e => {
  const form = e.target.closest('[data-agent-form]');
  if (!form) return;
  e.preventDefault();
  if (agentBusy) return;                 // poprzednia odpowiedź jeszcze idzie - tekst zostaje w polu
  askAgent(form.elements.q.value);
  form.elements.q.value = '';
});
app.addEventListener('click', e => {
  const b = e.target.closest('[data-ask]');
  if (!b) return;
  askAgent(b.dataset.ask);
  app.querySelector('#agent-q')?.focus({ preventScroll: true });
});

/* Rola obok imienia w hero (pl/en.hero.roles): co 3 s następna wersja z delikatnym wejściem. Czytnik ekranu
   czyta całą listę raz (ukryty tekst obok), ta etykieta jest aria-hidden. Ograniczony ruch: stoi pierwsza. */
const ROLE_MS = 3000;   // 1,5 s było za szybko, żeby przeczytać (audyt 12.2026)
{
  const el = app.querySelector('.hero__role-text[data-roles]');
  const roles = el ? JSON.parse(el.dataset.roles) : [];
  let i = 0, timer = 0;
  const tick = () => {
    if (document.hidden) return;
    i = (i + 1) % roles.length;
    el.textContent = roles[i];
    el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in');
  };
  const sync = () => {
    clearInterval(timer); timer = 0;
    if (reduceMotion.matches) { i = 0; el.textContent = roles[0]; el.classList.remove('is-in'); return; }
    timer = setInterval(tick, ROLE_MS);
  };
  if (roles.length > 1) { sync(); reduceMotion.addEventListener('change', sync); }
}
