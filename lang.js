// Zmiana języka bez przeładowania strony (main.js: przełącznik PL / EN, „wstecz”). Szablon w drugim języku powstaje
// w przeglądarce z render.js i content.js - tych samych, z których build robi index.html i en/index.html. Porównujemy go
// z tym, co widać: teksty, które się różnią, gasną, podmieniają się i wracają falą z góry na dół, a bloki przesunięte
// przez dłuższy albo krótszy tekst dojeżdżają na miejsce. Sfera, kropki, awatar i wideo grają dalej bez przerwy.
// Panele (zamknięte w chwili zmiany) wymieniają się w całości.
import { render, renderMeta } from './render.js';

const OUT = 170, IN = 380, WAVE = 220, EASE = 'cubic-bezier(.65, 0, .35, 1)';   // ms
const ATTR = ['aria-label', 'alt', 'title', 'href', 'placeholder', 'data-back', 'data-open', 'data-copy', 'data-copied', 'data-label-light', 'data-label-dark'];
// tego nie ruszamy: rysunki i miejsca, którymi rządzą skrypty
const OWN = 'canvas, svg, video, .sphere, .hero__role-text[data-roles], [data-booking-ui], [data-book-tz], .copy__status';
// bloki, które mogą się przesunąć - żaden nie leży w drugim
const BLOCKS = '.home__main > .hero > *, .home__main > .work > *, .home__main > .process > *, .home__main > .recs > *, .site-footer__in > *, .cal, .bio:not([hidden]) .bio__left > *, .bio:not([hidden]) .bio__rows, .colophon > *';

const kids = n => [...n.childNodes].filter(x => x.nodeType === 1 || (x.nodeType === 3 && x.data.trim()));
const sign = list => list.map(x => (x.nodeType === 1 ? x.tagName : '#')).join();

export function initLang(app, { content, abs, reduce, refresh }) {
  const root = document.documentElement;
  function fresh(lang) {
    const t = document.createElement('template');
    t.innerHTML = render(content, lang);
    const walk = frag => {   // adresy plików zawsze pełne - działają i z /, i z /en/
      for (const el of frag.querySelectorAll('[src], [href], [poster]')) for (const a of ['src', 'href', 'poster']) {
        const v = el.getAttribute(a);
        if (v && !/^(https?:|\/|#|mailto:|tel:|data:)/.test(v)) el.setAttribute(a, abs(v));
      }
      for (const x of frag.querySelectorAll('template')) walk(x.content);
    };
    walk(t.content);
    return t.content;
  }
  // Lista zmian: { el - co gaśnie, run - podmiana }
  function diff(a, b, out) {
    if (a.matches?.(OWN)) return;
    for (const n of ATTR) {
      const v = b.getAttribute?.(n);
      if (v != null && v !== a.getAttribute(n) && !(n === 'href' && a.href === b.href)) out.push({ run: () => { a.setAttribute(n, v); if (n === 'href') a.removeAttribute('data-pdf'); } });
    }
    const x = kids(a), y = kids(b);
    if (sign(x) !== sign(y)) { out.push({ el: a, run: () => a.replaceChildren(...b.childNodes) }); return; }
    x.forEach((n, i) => {
      if (n.nodeType === 1) diff(n, y[i], out);
      else if (n.data.trim() !== y[i].data.trim()) out.push({ el: a, run: () => { n.data = y[i].data; } });
    });
  }
  const block = el => { while (el && el !== app && getComputedStyle(el).display === 'inline') el = el.parentElement; return el; };
  const near = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > -80 && r.top < innerHeight + 80; };
  // przyciski: gaśnie sam napis, nie całe czarne tło
  const fade = (el, show, delay = 0) => {
    const key = el.matches('.button') ? { color: 'transparent' } : { opacity: 0 }, opt = { duration: show ? IN : OUT, delay, easing: EASE, fill: show ? 'backwards' : 'forwards' };
    return el.animate(show ? [key, {}] : [{}, key], opt);
  };

  let busy = null, next = null;
  async function swap(lang) {
    const doc = fresh(lang), changes = [], still = reduce();
    for (const s of ['.skip', '.site-header', '.home__main', '.site-footer', '.colophon', '.sphere__hint']) {
      const a = app.querySelector(s), b = doc.querySelector(s);
      if (a && b) diff(a, b, changes);
    }
    const bio = app.querySelector('.home > .bio'), tpl = doc.querySelector('#bio-tpl');
    if (bio && tpl) diff(bio, tpl.content.querySelector('.bio'), changes);
    const all = new Set(changes.map(c => c.el && block(c.el)).filter(Boolean));
    const seen = still ? [] : [...all].filter(near).filter(el => { for (let p = el.parentElement; p; p = p.parentElement) if (all.has(p)) return false; return true; });
    const out = seen.map(el => fade(el, false));
    if (out.length) await Promise.all(out.map(a => a.finished.catch(() => {})));

    // punkt odniesienia: sekcja, na którą ktoś patrzy, zostaje w tym samym miejscu ekranu
    const secs = [...app.querySelectorAll('.home__main > :is(.hero, .work, .process, .recs), .site-footer')], mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    const here = secs.reduce((a, b) => (Math.abs(mid(b) - innerHeight / 2) < Math.abs(mid(a) - innerHeight / 2) ? b : a)), at = mid(here), top = scrollY < 2;
    const moved = still ? [] : [...app.querySelectorAll(BLOCKS)].filter(near).map(el => [el, el.getBoundingClientRect()]);

    for (const c of changes) c.run();
    root.lang = lang;
    const sheets = app.querySelector('.sheets'), from = doc.querySelector('.sheets');
    if (sheets && from) sheets.replaceChildren(...from.childNodes);
    if (!bio && tpl) app.querySelector('#bio-tpl')?.replaceWith(tpl);
    const meta = document.createElement('template');
    meta.innerHTML = renderMeta(content, lang);
    document.title = meta.content.querySelector('title').textContent;
    for (const [s, n] of [['meta[name="description"]', 'content'], ['link[rel="canonical"]', 'href']]) {
      const v = meta.content.querySelector(s)?.getAttribute(n);
      if (v) document.head.querySelector(s)?.setAttribute(n, v);
    }
    refresh(lang);
    if (!top) scrollBy({ top: mid(here) - at, behavior: 'instant' });

    for (const [el, was] of moved) {
      const now = el.getBoundingClientRect(), dx = was.left - now.left, dy = was.top - now.top;
      if (now.width && Math.abs(dx) + Math.abs(dy) > .5 && Math.abs(dy) < innerHeight) el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: IN + 60, easing: EASE });
    }
    const back = seen.filter(el => el.isConnected).map(el => fade(el, true, Math.min(1, Math.max(0, el.getBoundingClientRect().top / innerHeight)) * WAVE));
    for (const a of out) a.cancel();
    await Promise.all(back.map(a => a.finished.catch(() => {})));
  }
  // Kolejne kliknięcie w trakcie przejścia: dokończ i przejdź do ostatnio wybranego języka
  return async lang => {
    next = lang;
    if (busy) return busy;
    busy = (async () => { while (next && next !== root.lang) { const l = next; next = null; await swap(l); } next = null; })();
    try { await busy; } finally { busy = null; }
  };
}
