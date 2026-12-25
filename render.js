// Szablony strony. Czyste funkcje: dane z content.js → HTML.
// Układ: jeden ekran (nagłówek, hero z indeksem, stopka z kontaktem) + panele wysuwane od dołu
// (projekty, o mnie). Panele działają przez :target — także bez JS; main.js dokłada focus, Esc, inert.
// Używane w przeglądarce (main.js, przełączanie PL/EN) i przy buildzie (tools/build-html.mjs),
// dzięki czemu index.html ma gotową treść także bez JS.

import { symbol } from './symbols.js';
import { RULESET_VERSION } from './checker-rules.js';

// Plansza animowana teraz (reel): jedna pętla. Trafia do --t-reel oraz do data-dwell / --t-auto wiersza indeksu.
export const REEL_MS = 15000;
// Ścieżki wpisane w HTML (bez dodatkowych plików): ikony ról, pauza / start.
export const RP = {
  headphones: 'M2.5 12A9.5 9.5 0 0 1 21.5 12V20A1.5 1.5 0 0 1 20 21.5H17A1.5 1.5 0 0 1 15.5 20V14.5A1.5 1.5 0 0 1 17 13H18.5V12A6.5 6.5 0 0 0 5.5 12V13H7A1.5 1.5 0 0 1 8.5 14.5V20A1.5 1.5 0 0 1 7 21.5H4A1.5 1.5 0 0 1 2.5 20Z',
  presentation: 'M3 3.5A1 1 0 0 1 4 2.5H20A1 1 0 0 1 21 3.5V14.5H13.5L18 21.5H14.75L12 17.1 9.25 21.5H6L10.5 14.5H3ZM7.13 11.75L9.52 9.36 12.52 12.11 18.63 6 16.37 6 12.48 9.89 9.48 7.14 4.87 11.75Z',
  video: 'M3.5 5.5H13.5A1.5 1.5 0 0 1 15 7V17A1.5 1.5 0 0 1 13.5 18.5H3.5A1.5 1.5 0 0 1 2 17V7A1.5 1.5 0 0 1 3.5 5.5ZM16.5 9.17L22 5.5V18.5L16.5 14.83Z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z', play: 'M7 4l13 8-13 8z',
};
export const svgi = (d, cls = '', vb = '0 0 24 24', eo = false) =>
  `<svg${cls ? ` class="${cls}"` : ''} viewBox="${vb}" aria-hidden="true" focusable="false"><path${eo ? ' fill-rule="evenodd"' : ''} d="${d}"/></svg>`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = i => String(i + 1).padStart(2, '0');
// Placeholdery typu „[https://…]” nie trafiają do href.
const isReal = v => !String(v).includes('[');
// Placeholdery: fragmenty w [nawiasach] nie trafiają na stronę ani do PDF. Pusty wynik = element znika.
// (Lista rzeczy do uzupełnienia: npm run build.)
export const clean = v => String(v ?? '')
  .replace(/\[[^\]]*\]/g, '')
  .replace(/\s{2,}/g, ' ')
  .replace(/^[\s\-·,.]+|[\s\-·,]+$/g, '')
  .trim();
const url = h => (/^(https?:|mailto:)/.test(h) && isReal(h) ? h : '#');

// Szerokości wariantów obrazu (wspólne z tools/optimize-images.mjs).
export function variantWidths(img, widths) {
  const ws = widths.filter(w => w <= img.w);
  return ws.length ? ws : [img.w];
}

// Kolejność pojawiania się elementów hero (opóźnienie = --n × 80 ms).
const reveal = n => `class="reveal" style="--n:${n}"`;

// Ikonka trybu ciemnego: okrąg z wypełnioną połową, kreska 1 px.
const themeIcon = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.5"/><path d="M8 1.5a6.5 6.5 0 0 1 0 13Z" fill="currentColor" stroke="none"/></svg>`;

function header(c, t) {
  return `
<a class="skip" href="#tresc">${esc(t.ui.skip)}</a>
<header class="site-header">
  <div class="wrap site-header__in">
    <button class="theme" type="button" data-theme-switch aria-label="${esc(t.ui.themeDark)}" data-label-dark="${esc(t.ui.themeDark)}" data-label-light="${esc(t.ui.themeLight)}">${themeIcon}</button>
    <div class="site-header__nav t-meta">
      <button class="lang" type="button" data-lang-switch aria-label="PL / EN - ${esc(t.ui.langSwitchLabel)}">
        <span data-lang="pl">PL</span> / <span data-lang="en">EN</span>
      </button>
    </div>
  </div>
</header>`;
}

// Grafiki jednokolorowe (ikony, sygnety, logo, placeholdery SVG) — w trybie ciemnym odwracane.
// Przyjmuje ścieżkę albo obiekt obrazu; `mono: false` wyłącza odwracanie (kolorowe assety marki).
const mono = img => {
  const src = typeof img === 'string' ? img : img.src;
  const on = typeof img === 'object' && 'mono' in img ? img.mono : String(src).endsWith('.svg');
  return on ? ' mono' : '';
};

// Język renderowanej strony (render) - okładki z napisem PL / EN (live.perLang) mają osobny plik dla EN.
let LANG = 'pl';
export const coverSrc = (p, fmt, lang = LANG) => {
  const src = p.cover?.[fmt];
  return src && lang === 'en' && p.live?.perLang ? src.replace(/(\.\w+)$/, '-en$1') : src;
};

// Tło w stylu marki projektu (projects[].brand): kolor + animowana aurora.
const brandStyle = b => `--brand-bg:${esc(b.bg)};${b.aurora.map((c, i) => `--a${i + 1}:${esc(c)}`).join(';')};--brand-speed:${esc(b.speed || '26s')}`;

/* Plansza animowana teraz (projects[].reel): 15 s w pętli, sam CSS (styles.css → Reel). fmt: '4x5'. Kolory i logo z p.brand / p.logo, więc synchronizacja marki działa także tu.
   decorative: kopia na stronie głównej (tekst niesie podpis pod ramką); w panelu role=img + aria-label.
   Glify ruszają się na opakowaniach <span>, nie na <svg>: Chromium nie przenosi animacji
   elementu <svg> na kompozytor i przelicza wtedy styl w każdej klatce. */
// lite (karta na sferze): tylko tło, logo i dwa kafelki (Ty / ekspert) - bez tekstów.
function reel(p, tp, fmt, { eager = false, decorative = false, lite = false } = {}) {
  const r = tp.reel;
  const a11y = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${esc(r.label)}"`;
  const img = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  // --lr = połowa proporcji logo (wysokość / szerokość / 2) - środek znaku w osi pionowej
  const lr = (p.logo.h / p.logo.w / 2).toFixed(5);
  const tiles = `
      <div class="reel__tiles">
        <div class="reel__tile reel__tile--l"><span class="reel__avatar">${svgi(RP.headphones)}</span><span class="reel__chip">${esc(r.you)}</span><span class="reel__ring"></span></div>
        <div class="reel__tile reel__tile--e"><span class="reel__avatar">${svgi(RP.presentation, '', '0 0 24 24', true)}</span><span class="reel__chip">${esc(r.expert)}</span><span class="reel__ring"></span></div>
      </div>`;
  if (lite) {
    return `<div class="reel reel--${fmt} reel--lite brand" style="${brandStyle(p.brand)};--t-reel:${REEL_MS}ms;--lr:${lr}" ${a11y}>
  <span class="reel__field reel__field--l"></span><span class="reel__field reel__field--e"></span><span class="reel__field reel__field--m"></span>
  <div class="reel__stage">
    <img class="reel__logo" src="${esc(p.logo.src)}" width="${p.logo.w}" height="${p.logo.h}" alt="" ${img}>
    <div class="reel__call">${tiles}
    </div>
  </div></div>`;
  }
  // Pełna plansza 15 s (render: 4:5): plakat (logo tylko tu) → szukasz eksperta (dziedziny wpadają jedna po drugiej)
  // → albo nim zostań (terminy rozmów się rezerwują) → dwie społeczności i trzecia w planach (kółka przerywaną linią
  // między nimi) → rozmowa 1:1 (dwa okna, mówiący z obwódką) → plakat. Pod spodem duże pola różu i błękitu (plamy z Figmy).
  const pillL = `<span class="reel__pill reel__pill--l">${svgi(RP.headphones)}${esc(r.listener)}</span>`;
  const pillE = `<span class="reel__pill reel__pill--e">${svgi(RP.presentation, '', '0 0 24 24', true)}${esc(r.expert)}</span>`;
  const crowd = ['l', 'l', 'l', 'n', 'n', 'e', 'e', 'e'].map((k, i) => `<i class="reel__dot reel__dot--${k}" style="--k:${i}"></i>`).join('');
  const tags = r.tags.map(x => `<span class="reel__tag">${esc(x)}</span>`).join('');
  const slots = r.slots.map(x => `<span class="reel__slot">${esc(x)}</span>`).join('');
  return `<div class="reel reel--${fmt} brand" style="${brandStyle(p.brand)};--t-reel:${REEL_MS}ms;--lr:${lr}" ${a11y}>
  <span class="reel__field reel__field--l"></span><span class="reel__field reel__field--e"></span><span class="reel__field reel__field--m"></span>
  <div class="reel__stage">
    <img class="reel__logo" src="${esc(p.logo.src)}" width="${p.logo.w}" height="${p.logo.h}" alt="" ${img}>
    <p class="reel__claim">${esc(r.claimA)} <span class="reel__key">${esc(r.claimKey)}</span></p>
    <p class="reel__legend"><span>${esc(r.listeners)}</span><span>${esc(r.experts)}</span></p>
    <div class="reel__scene reel__scene--l">
      <p class="reel__row">${pillL}</p>
      <p class="reel__head">${esc(r.stepL)}</p>
      <p class="reel__sub">${esc(r.subL)}</p>
      <p class="reel__chips">${tags}</p>
    </div>
    <div class="reel__scene reel__scene--e">
      <p class="reel__row">${pillE}</p>
      <p class="reel__head">${esc(r.stepE)}</p>
      <p class="reel__sub">${esc(r.subE)}</p>
      <p class="reel__chips">${slots}</p>
    </div>
    <div class="reel__scene reel__scene--c">
      <p class="reel__row reel__crowd">${crowd}</p>
      <p class="reel__head">${esc(r.community)}</p>
      <p class="reel__sub">${esc(r.communitySub)}</p>
    </div>
    <div class="reel__call">${tiles}
      <p class="reel__title">${esc(r.callTitle)}</p>
      <p class="reel__cap">${svgi(RP.video, '', '0 0 24 24', true)}<span>${esc(r.call)}</span></p>
    </div>
  </div></div>`;
}

// Ile wierszy stoi w indeksie Portfolio nad projektami (case studies, 3D & Motion, archiwum) - ten sam numer
// ma wiersz projektu i nagłówek jego panelu (teraz 03 w indeksie = 03 w panelu).
const rowsBeforeProjects = (c, t) => [c.cases?.items.length && t.cases, c.motion && t.motion, url(c.drive) !== '#' && c.archive].filter(Boolean).length;

// Wiersz projektu: otwiera panel; najechanie / focus obraca sferę do karty projektu (main.js).
function indexRow(p, i) {
  return `
        <li ${reveal(i + 3)}>
          <a class="index__row" href="#${p.id}" data-project="${p.id}" aria-haspopup="dialog">
            <span class="index__no t-meta">${num(i)}</span>
            <span class="index__title">${esc(p.title)}${betaTag(p)}</span>
            <span class="index__year t-meta">${esc(p.type)}</span>
          </a>
        </li>`;
}

// Znacznik „beta” przy nazwie projektu (projects[].beta) - ramka 1 px, mały stopień pisma
const betaTag = p => (p.beta ? ' <span class="beta">beta</span>' : '');

// Oficjalne logo LinkedIn („in” z ®) jednym kolorem tekstu - czarne albo białe zależnie od motywu: plik
// assets/icons/linkedin.png służy za maskę (CSS .li-logo). Też w PDF portfolio (tools/build-pdf.mjs).
const liIcon = `<span class="li-logo" aria-hidden="true"></span>`;

// Ikonki w kolumnie numerów: archiwum (Google Drive) i pobieranie (PDF).
// Logo Google Drive jednym kolorem (Simple Icons, CC0) - w kolorze pozostałych ikon wiersza
// Znak Google Drive (Simple Icons) - też w PDF portfolio i CV (tools/)
export const DRIVE_D = 'M12.01 1.485c-2.082 0-3.754.02-3.743.047.01.02 1.708 3.001 3.774 6.62l3.76 6.574h3.76c2.081 0 3.753-.02 3.742-.047-.005-.02-1.708-3.001-3.775-6.62l-3.76-6.574zm-4.76 1.73a789.828 789.861 0 0 0-3.63 6.319L0 15.868l1.89 3.298 1.885 3.297 3.62-6.335 3.618-6.33-1.88-3.287C8.1 4.704 7.255 3.22 7.25 3.214zm2.259 12.653-.203.348c-.114.198-.96 1.672-1.88 3.287a423.93 423.948 0 0 1-1.698 2.97c-.01.026 3.24.042 7.222.042h7.244l1.796-3.157c.992-1.734 1.85-3.23 1.906-3.323l.104-.167h-7.249z';
const driveIcon = `<svg class="icon index__glyph index__glyph--fill" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${DRIVE_D}"/></svg>`;
const downloadIcon = `<svg class="icon index__glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v8.5M4.5 7L8 10.5L11.5 7M2.5 13.5h11"/></svg>`;

// Karuzela firm „Współpracowałem z”: lista + jej kopia (aria-hidden) dla płynnej pętli.
// Logo-placeholdery też się pokazują (tekst alternatywny dopiero z prawdziwą nazwą) - podmienisz je w content.js.
function clients(c, t) {
  if (!c.clients.length) return '';
  const items = hidden => c.clients.map(k => `
          <li><img class="${mono(k.logo).trim()}" src="${esc(k.logo)}" width="${k.w}" height="${k.h}" style="--h:${k.h}px" alt="${hidden ? '' : esc(clean(k.name))}" decoding="async" fetchpriority="low"></li>`).join('');
  return `
      <section class="clients" aria-labelledby="clients-title">
        <h2 id="clients-title" class="visually-hidden">${esc(t.ui.clients)}</h2>
        <div class="clients__marquee">
        <div class="clients__track">
          <ul class="clients__list">${items(false)}
          </ul>
          <ul class="clients__list" aria-hidden="true">${items(true)}
          </ul>
        </div>
        </div>
      </section>`;
}

// Awatar-moneta: zdjęcie, co kilka sekund obraca się na drugą stronę - rysunek kreską.
// Tęczowa poświata jak dawny przycisk „zapytaj AI”; klik otwiera panel asystenta (#agent).
// Rysunek awatara jako SVG z animacją (SMIL, cykl 9 s zgrany z obrotem monety - uśmiech, gdy widać rysunek):
// poważna mina → uśmiech z dołeczkami (o 30% węższy niż twarz w prototypie), okulary z brwiami unoszą się i lekko przechylają, loki cały czas lekko
// „gotują się” jak w animacji rysowanej. Warstwy to wycięte fragmenty bitmapy rysunku, usta są wektorowe.
// Bez ruchu w systemie main.js zatrzymuje animację na poważnej minie.
const AV_EASE = '.4 0 .2 1;.3 0 .3 1;.4 0 .6 1;.4 0 .6 1;.4 0 .2 1;.4 0 .6 1';
const AV_EASE5 = '.4 0 .2 1;.3 0 .3 1;.4 0 .6 1;.4 0 .2 1;.4 0 .6 1';
const avMouth = (rest, smile) => `<animate attributeName="d" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.55;.61;.8;.87;1" values="${rest};${rest};${smile};${smile};${rest};${rest}" keySplines="${AV_EASE5}"/>`;
const avatarDrawing = src => `<svg class="avatar__face avatar__face--drawing avatar__anim" viewBox="0 0 256 256" aria-hidden="true">
          <defs>
            <image id="av-art" href="${esc(src)}" width="256" height="256"/>
            <clipPath id="av-glasses"><polygon points="85,97 180,97 180,161 85,161"/></clipPath>
            <clipPath id="av-hair"><path d="M0 0H256V97H180V256H256V0ZM0 97H86V256H0Z" clip-rule="evenodd"/></clipPath>
            <mask id="av-face" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="#fff"/><polygon points="85,97 180,97 180,161 85,161"/><rect x="121" y="158" width="45" height="12"/><rect x="131" y="175" width="30" height="14"/><path d="M0 0H256V97H180V256H256V0ZM0 97H86V256H0Z"/></mask>
            <filter id="av-boil" filterUnits="userSpaceOnUse" x="-10" y="-10" width="276" height="276"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="n"><animate attributeName="baseFrequency" dur="2.4s" repeatCount="indefinite" values="0.045;0.052;0.043;0.045" calcMode="spline" keyTimes="0;0.33;0.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
          </defs>
          <circle cx="128" cy="128" r="128" fill="#fff"/>
          <use href="#av-art" mask="url(#av-face)"/>
          <g><animateTransform attributeName="transform" type="translate" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.55;.59;.62;.8;.87;1" values="0 0;0 0;0 -2.2;0 -1.2;0 -1.2;0 0;0 0" keySplines="${AV_EASE}"/><g clip-path="url(#av-hair)"><use href="#av-art" filter="url(#av-boil)"/></g></g>
          <g><animateTransform attributeName="transform" type="translate" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.55;.59;.62;.8;.87;1" values="0 0;0 0;0 -4.2;0 -3;0 -3;0 0;0 0" keySplines="${AV_EASE}"/><g><animateTransform attributeName="transform" type="rotate" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.55;.61;.8;.87;1" values="0 131 130;0 131 130;-2.2 131 130;-2.2 131 130;0 131 130;0 131 130" keySplines="${AV_EASE5}"/><use href="#av-art" clip-path="url(#av-glasses)"/></g></g>
          <g fill="none" stroke="#111" stroke-width="2.25" stroke-linecap="round">
            <path d="M125 167 C134 163 150 165 165 162">${avMouth('M125 167 C134 163 150 165 165 162', 'M128.8 161.5 C135.1 170 151.9 170.7 160.3 159.5')}</path>
            <path d="M135 186 C140 180 150 179 157 183">${avMouth('M135 186 C140 180 150 179 157 183', 'M139.9 180 C143.4 184.2 149.7 184.2 153.2 180')}</path>
            <g stroke-width="2.2" opacity="0"><animate attributeName="opacity" dur="9s" repeatCount="indefinite" keyTimes="0;.57;.62;.79;.84;1" values="0;0;1;1;0;0"/><path d="M126 158.5 C126.7 160.6 127.4 162 128.8 162.7"/><path d="M163 155.5 C163 157.6 162.3 159 160.9 160.4"/></g>
          </g>
        </svg>`;

function avatar(c, t) {
  const face = (src, cls) => `<img class="avatar__face ${cls}" src="${esc(src)}" width="256" height="256" alt="" decoding="async">`;
  return `
      <a class="avatar" href="#agent" aria-haspopup="dialog" aria-label="${esc(t.ui.avatar)}">
        <span class="avatar__halo" aria-hidden="true"></span>
        <span class="avatar__coin">${face(c.avatar.photo, 'avatar__face--photo')}${avatarDrawing(c.avatar.drawing)}</span>
      </a>`;
}

// Telefon: tekst łamany po fragmencie `after` (<br> widoczny tylko na telefonie; spacja przed nim zostaje,
// więc szerzej - bez złamania - słowa się nie sklejają)
const mobileBreak = (text, after) => {
  const i = after ? text.indexOf(after) : -1;
  if (i < 0) return esc(text);
  const k = i + after.length;
  return `${esc(text.slice(0, k))} <br class="br-m">${esc(text.slice(k).trimStart())}`;
};

// Rola obok imienia (pl/en.hero.roles): szary tekst, który main.js zmienia co 1,5 s. Bez JS i przy ograniczonym
// ruchu stoi pierwsza wersja. Czytnik ekranu dostaje całą listę raz (visually-hidden), zmiany są aria-hidden.
function roles(t) {
  const r = t.hero.roles ?? [];
  if (!r.length) return '';
  return ` <span class="hero__role hero__role-text" aria-hidden="true" data-roles="${esc(JSON.stringify(r))}">${esc(r[0])}</span><span class="visually-hidden">${esc(r.join(', '))}</span>`;
}

function hero(c, t) {
  const linkedin = c.links.find(l => l.label === 'LinkedIn');
  const liHref = linkedin ? url(linkedin.href) : '#';
  // Jedno miejsce na ikonę obok awatara. W HTML tylko ikona startowa; kolejne main.js dokłada, gdy się
  // wczytają, i zmienia je w losowym rytmie.
  const L = c.icons.length;
  const icons = [0].map(slot => {
    const src = c.icons[(L - slot) % L];
    return `
          <span class="hero__slot"><img class="hero__icon${mono(src)} is-on" src="${esc(src)}" width="40" height="40" alt=""></span>`;
  }).join('');
  const field = c.effects?.dots
    ? `
          <canvas class="dots dots--pulse" data-dots="pulse" aria-hidden="true"></canvas>`   // kropki (dots.js) zamiast ikon
    : icons;
  return `
  <section id="start" class="hero" aria-labelledby="hero-title">
    <div class="hero__top">${avatar(c, t)}
      <a class="hero__icons${c.effects?.dots ? ' hero__icons--dots' : ''}" href="#narzedzia" aria-haspopup="dialog" aria-label="${esc(t.ui.tools)}">${field}
      </a>
    </div>
    <p class="hero__name"><span ${reveal(0)}>${liHref !== '#'
      ? `<a class="hero__li" href="${esc(liHref)}" target="_blank" rel="me noopener">${esc(c.name)} ${liIcon}<span class="visually-hidden"> - ${esc(t.ui.linkedin)}</span></a>`
      : esc(c.name)}${roles(t)}</span></p>
    <h1 id="hero-title" class="t-name hero__title"><span ${reveal(1)}>${mobileBreak(t.hero.title, t.hero.breaks?.title)}</span></h1>
    <p class="hero__line t-text t-muted"><span ${reveal(2)}>${mobileBreak(t.hero.line, t.hero.breaks?.line)}</span></p>
    <div class="hero__row">
      <p class="hero__cta"><span ${reveal(3)}><a class="button button--primary" href="#kontakt">${esc(t.ui.contactCta)}</a></span></p>${clients(c, t)}
    </div>
    <p class="hero__year t-meta print-only">${esc(c.year)}</p>
  </section>`;
}

// Sekcja „Portfolio”: 01 archiwum prac (Google Drive), 02 3D & Motion (panel #motion), pod etykietą
// „Product & Brand Design” projekty (panele), pod listą mały link „pobierz PDF”. Najechanie / focus na każdym
// wierszu obraca sferę do jego karty (data-project, main.js). LinkedIn jest przy imieniu w hero.
function work(c, t) {
  const a = c.archive, m = c.motion, cs = c.cases, drive = url(c.drive) !== '#';
  const hasCases = !!(cs?.items.length && t.cases);
  let no = 0;   // numeracja wierszy: case studies, archiwum, 3D, projekty
  const extra = [
    hasCases ? `
        <li ${reveal(3)}>
          <a class="index__row is-active" href="#cases" data-project="${cs.id}" aria-haspopup="dialog">
            <span class="index__no t-meta">${num(no++)}</span>
            <span class="index__title">${esc(t.cases.row)}</span>
            <span class="index__year t-meta index__ext"><img class="index__glyph mono" src="${esc(cs.icon)}" width="14" height="14" alt="">${esc(t.cases.type)}</span>
          </a>
        </li>` : '',
    m && t.motion ? `
        <li ${reveal(4)}>
          <a class="index__row${hasCases ? '' : ' is-active'}" href="#${m.id}" data-project="${m.id}" aria-haspopup="dialog">
            <span class="index__no t-meta">${num(no++)}</span>
            <span class="index__title">${esc(t.ui.motion)}</span>
            <span class="index__year t-meta index__ext"><img class="index__glyph mono" src="${esc(m.icon)}" width="14" height="14" alt="">${esc(t.ui.motionType)}</span>
          </a>
        </li>` : '',
    drive && a ? `
        <li ${reveal(3)}>
          <a class="index__row${hasCases || (m && t.motion) ? '' : ' is-active'}" href="${esc(c.drive)}" target="_blank" rel="noopener" data-project="${a.id}">
            <span class="index__no t-meta">${num(no++)}</span>
            <span class="index__title">${esc(t.ui.drive)}</span>
            <span class="index__year t-meta index__ext">${driveIcon}${esc(t.ui.driveType)}</span>
          </a>
        </li>` : '',
  ].filter(Boolean);
  const off = extra.length;   // to samo przesunięcie co rowsBeforeProjects - numery paneli projektów
  return `
  <section id="portfolio" class="work" aria-labelledby="work-title">
    <h2 id="work-title" class="work__title t-name section-title">${esc(t.ui.work)}</h2>
    <nav class="index" aria-label="${esc(t.ui.indexLabel)}">
      <ul>${extra.join('')}
        <li class="index__group t-meta" ${reveal(off + 3)}>${esc(t.ui.workGroup)}</li>${c.projects.map((p, i) => indexRow(p, i + off)).join('')}
      </ul>
      <p class="index__pdf t-meta" ${reveal(off + c.projects.length + 4)}><a class="index__dl" href="${esc(t.ui.pdfFile)}" download>${downloadIcon}${esc(t.ui.download)}</a></p>
    </nav>
  </section>`;
}

// Orbita wokół sfery (shared.orbit): stała, pochylona elipsa w płaszczyźnie ekranu - nie obraca się ze sferą.
// Linia (tylna połowa przerywana, przednia ciągła) leży pod sferą, więc plakaty projektów zawsze ją zakrywają.
// Na przedniej połowie stoi w jednym miejscu pulsująca kropka (rakieta) - nad sferą, zawsze klikalna,
// otwiera panel #orbita.
const ORBIT = { rx: 66, ry: 17, tilt: -35, dot: 0.86 };   // jednostki viewBox 0-100 = średnica sfery; dot: kąt na elipsie (× π)
const orbitPoint = th => {
  const { rx, ry, tilt } = ORBIT, a = (tilt * Math.PI) / 180;
  const x = rx * Math.cos(th), y = ry * Math.sin(th);
  return [50 + x * Math.cos(a) - y * Math.sin(a), 50 + x * Math.sin(a) + y * Math.cos(a)];
};
function orbitArc(sweep) {
  const { rx, ry, tilt } = ORBIT;
  const [x0, y0] = orbitPoint(Math.PI), [x1, y1] = orbitPoint(0);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${rx} ${ry} ${tilt} 0 ${sweep} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
function orbit(c, t, layer) {
  const o = c.orbit, to = t.orbit;
  if (!o || !to) return '';
  if (layer === 'back') return `
      <svg class="orbit orbit--back" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path class="orbit__line orbit__line--back" d="${orbitArc(1)}"/><path class="orbit__line" d="${orbitArc(0)}"/></svg>`;
  // Kropka: zwykły link HTML nad sferą (pozycja w % pudełka sfery); kropka i pierścień to ::before / ::after w CSS
  const [x, y] = orbitPoint(ORBIT.dot * Math.PI).map(v => v.toFixed(2));
  return `
      <a class="orbit__comet" href="#${o.id}" tabindex="-1" aria-label="${esc(to.label)}" title="${esc(to.title)}" style="left:${x}%;top:${y}%"></a>`;
}

// Sfera (desktop): siatka z okręgów kreską 1 px (6 południków, 5 równoleżników) i karty projektów 4:5
// (plansze marek - images.a) rozłożone na powierzchni. Ruch: sphere.js. Duplikat linków z indeksu,
// więc dla czytników ekranu ukryta, karty poza kolejnością tabulacji.
const CARD_LAT = [10, -14, 6, -8, 14, -4];
// Na sferze tylko klikalne karty (case studies, 3D, archiwum, 3 projekty) - bez przygaszonych znaków między nimi (13.12.2026)
function sphere(c, t) {
  const meridians = [0, 30, 60, 90, 120, 150].map(d => `
          <span class="sphere__ring" style="--t:rotateY(${d}deg)"></span>`).join('');
  const parallels = [-60, -30, 0, 30, 60].map(lat => {
    const r = Math.cos((lat * Math.PI) / 180), y = -Math.sin((lat * Math.PI) / 180);
    return `
          <span class="sphere__ring sphere__ring--lat${lat === 0 ? ' sphere__ring--eq' : ''}" style="--r:${r.toFixed(4)};--y:${y.toFixed(4)}"></span>`;
  }).join('');
  // Trzy osie (X, Y, Z) przez środek - cienkie linie zaznaczające trójwymiarowość. Każda oś = dwa paski
  // obrócone o 90° wokół własnej długości, więc nie znika, gdy patrzy się na nią z boku.
  const axes = ['', 'rotateZ(90deg) ', 'rotateY(90deg) '].flatMap(dir => [dir, `${dir}rotateX(90deg)`]).map(t => `
          <span class="sphere__axis" style="--t:${t.trim() || 'none'}"></span>`).join('');
  // Karty: okładka projektu (cover, pierwsza klatka okładki z live.js), nad którą main.js wstawia żywą
  // mikroanimację; bez okładki - plansza reel (lite). Gra tylko karta z przodu.
  // Na karcie leży też logo projektu (sphereLogo): poza sekcją Portfolio sfera pokazuje same logo,
  // karta pojawia się po najechaniu (main.js: .home__sphere.is-cards w sekcji Portfolio).
  // Pierwsze trzy karty: case studies, 3D & Motion i archiwum prac (Google Drive) - na karcie pierwszy kadr, po najechaniu na
  // wiersz main.js zmienia kadry (data-frames, szybki pokaz). Na miejscu karty - znak: logo Drive / „3D”.
  const flip = (id, frames, logo) => frames?.length ? [{ id, logo, inner: `<img class="sphere__flip" src="${esc(frames[0])}" width="432" height="540" alt="" loading="lazy" decoding="async" data-frames="${esc(JSON.stringify(frames))}">` }] : [];
  // 3D & Motion: jedno <video>, main.js odtwarza po kolei krótkie klipy z każdej kreacji (bez dźwięku, w ich proporcjach)
  // (sphereV: numer wersji klipu w adresie - po podmianie wideo powracający gość nie dostaje starego z pamięci)
  const sph = (it, ext) => `assets/motion/sphere/${it.id}.${ext}${it.sphereV ? `?v=${it.sphereV}` : ''}`;
  const clips = items => `<video class="sphere__flip sphere__flip--video" poster="${esc(sph(items[0], 'webp'))}" muted playsinline preload="none" width="432" height="540" data-clips="${esc(JSON.stringify(items.map(it => sph(it, 'mp4'))))}"></video>`;
  const entries = [
    ...(c.cases?.items.length && t.cases ? [{ id: c.cases.id, logo: c.cases.sphereLogo, href: '#cases', inner: caseCover(c.cases.items[0], t, { lite: true }) }] : []),
    ...(c.motion && t.motion ? [{ id: c.motion.id, logo: c.motion.sphereLogo, inner: clips(c.motion.items) }] : []),
    ...(url(c.drive) !== '#' && c.archive ? flip(c.archive.id, c.archive.preview.map(x => x.src), c.archive.sphereLogo) : []),
    ...c.projects.map(p => ({
      id: p.id,
      logo: p.sphereLogo,
      inner: p.cover
        ? `<img src="${esc(coverSrc(p, 'card') ?? coverSrc(p, '4x5'))}" width="1080" height="1350" alt="" loading="lazy" decoding="async">`
        : p.reel
          ? reel(p, t.projects[p.id], '4x5', { decorative: true, lite: true })
          : image(p.images.a, '', '240px', { widths: c.imageWidths }),
    })),
  ];
  const n = entries.length;
  const cards = entries.map((e, i) => `
          <a class="sphere__card${i === 0 ? ' is-active' : ''}" href="${e.id === c.archive?.id ? esc(c.drive) : esc(e.href ?? `#${e.id}`)}"${e.id === c.archive?.id ? ' target="_blank" rel="noopener"' : ''} data-project="${e.id}" tabindex="-1" style="--lon:${Math.round((360 / n) * i)}deg;--lat:${CARD_LAT[i % CARD_LAT.length]}deg">
            <span class="sphere__media">${e.inner}</span>${e.logo ? `
            <span class="sphere__logo" style="--ls:${e.logo.size ?? .8}"><img class="mono" src="${esc(e.logo.src)}" width="${e.logo.w}" height="${e.logo.h}" alt="" loading="lazy" decoding="async"></span>` : ''}
          </a>`).join('');
  return `
  <div class="home__sphere" data-stage="sphere" aria-hidden="true">
    <div class="sphere" data-sphere>${orbit(c, t, 'back')}
      <div class="sphere__world" style="--rx:-12deg;--ry:0deg">${meridians}${parallels}
${axes}${cards}
      </div>${orbit(c, t, 'front')}
    </div>
    <p class="sphere__hint t-meta">${esc(t.ui.sphereHint)}</p>
    <canvas class="stage__line" data-line></canvas>
  </div>`;
}

/* Obrazy: SVG (placeholder) jako zwykły <img>; raster jako <picture> z AVIF/WebP/JPG w kilku szerokościach. */
function image(img, alt, sizes, { eager = false, widths = [] } = {}) {
  alt = clean(alt);
  const dims = `width="${img.w}" height="${img.h}"`;
  const load = eager ? '' : ' loading="lazy" decoding="async"';
  if (img.src.endsWith('.svg') || !widths.length) {
    return `<img class="${mono(img.src).trim()}" src="${esc(img.src)}" alt="${esc(alt)}" ${dims}${load}>`;
  }
  const base = img.src.replace(/\.\w+$/, '');
  const ws = variantWidths(img, widths);
  const set = ext => ws.map(w => `${esc(base)}-${w}.${ext} ${w}w`).join(', ');
  return `<picture>
          <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
          <source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
          <img src="${esc(base)}-${ws.at(-1)}.jpg" srcset="${set('jpg')}" sizes="${sizes}" alt="${esc(alt)}" ${dims}${load}>
        </picture>`;
}

// Szerokość obrazów w układzie (dla przeglądarki przy wyborze z srcset) — obrazy case study są tylko w PDF.
const SIZES_MAIN = '50vw';
const SIZES_HALF = '15vw';

/* Panel wysuwany od dołu. Otwiera go kotwica #id (CSS :target), zamyka link do #start. */
function sheet({ id, cls, bar, body, t }) {
  return `
<section id="${id}" class="sheet ${cls}" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
  <a class="sheet__backdrop" href="#start" tabindex="-1" aria-hidden="true"></a>
  <div class="sheet__panel">
    <span class="sheet__grab" aria-hidden="true"></span>
    <div class="sheet__bar wrap">${bar}
      <a class="sheet__close" href="#start" data-close aria-label="${esc(t.ui.close)}"><svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11"/></svg></a>
    </div>
    <div class="sheet__body wrap">${body}
    </div>
  </div>
</section>`;
}

// Kadr projektu 4:5 (desktop i telefon): prawdziwe wideo (src) > plansza animowana (reel) > grafika
// interaktywna na statycznej planszy (cover, live.js) > plansza marki (brand) > poster-placeholder.
// Odtwarzaniem wideo steruje main.js; reel ma obok przycisk pauzy (rodzeństwo role=img, nie w środku).
const SHEET_FMT = '4x5';
function promo(p, tp, t) {
  const fmt = SHEET_FMT, v = p.video[fmt];
  const ratio = `--ratio:${v.w} / ${v.h}; --ar:${(v.w / v.h).toFixed(4)}`;
  const real = v.src && isReal(v.src);
  const open = url(p.href) !== '#'
    ? `
          <a class="sheet__open" href="${esc(p.href)}" target="_blank" rel="noopener" aria-label="${esc(`${p.title} - ${t.ui.view}`)}"></a>`
    : '';
  const clips = (p.clips ?? []).map((c, i) => `
          <video class="pj__clip" data-src="${esc(c.src)}"${c.av1 ? ` data-av1="${esc(c.av1)}"` : ''} width="${c.w}" height="${c.h}" muted playsinline preload="none" aria-label="${esc(tp.clips[i])}"></video>`).join('');
  if (!real && p.reel) {
    return `
        <figure class="sheet__video sheet__video--${fmt} media" style="${ratio}">
          ${reel(p, tp, fmt)}${clips}${open}
        </figure>`;
  }
  const cover = coverSrc(p, fmt);
  const brandPoster = p.brand
    ? `<div class="brand" style="${brandStyle(p.brand)}" role="img" aria-label="${esc(tp.alt.video)}"><img class="brand__logo${mono(p.logo)}" src="${esc(p.logo.src)}" width="${p.logo.w}" height="${p.logo.h}" alt=""></div>`
    : null;
  const media = real
    ? `<video src="${esc(v.src)}" poster="${esc(v.poster)}" width="${v.w}" height="${v.h}" muted loop playsinline preload="none" aria-label="${esc(tp.alt.video)}"></video>`
    : cover
      ? `<img src="${esc(cover)}" width="${v.w}" height="${v.h}" alt="${esc(clean(tp.alt.video))}" loading="lazy" decoding="async">`
      : brandPoster || `<img class="${mono(v.poster).trim()}" src="${esc(v.poster)}" width="${v.w}" height="${v.h}" alt="${esc(tp.alt.video)}" loading="lazy" decoding="async">`;
  return `
        <figure class="sheet__video sheet__video--${fmt} media" style="${ratio}">
          ${media}${clips}${open}
        </figure>`;
}

// Paski pod animacją projektu (trzy sceny; projekt z wideo: plansza + każde wideo): szerszy = bieżący slajd, klik przesuwa animację (main.js: STEPS)
const steps = (t, n = 3) => `
          <div class="pj__steps" role="group" aria-label="${esc(t.ui.steps)}">${Array.from({ length: n }, (_, i) => `<button type="button" aria-label="${i + 1} / ${n}"></button>`).join('')}</div>`;

// Panel projektu: po lewej kadr 4:5 (wideo / animacja), po prawej opis - numer i typ, nazwa, hasło, opis,
// zakres, narzędzia, najważniejsze punkty i link. Telefon: kadr na całą szerokość, opis pod spodem.
// Tekst i obrazy case study (problem / rozwiązanie / efekt) zostają w PDF (.case.print-only).
function project(p, i, c, t) {
  const tp = t.projects[p.id];
  const opts = { widths: c.imageWidths };
  const fact = key => clean(tp[key]) ? `
            <div class="case__fact">
              <dt class="t-meta">${esc(t.ui[key])}</dt>
              <dd class="t-text">${esc(clean(tp[key]))}</dd>
            </div>` : '';
  const scope = (tp.meta ?? []).map(clean).filter(Boolean);
  const tools = (p.tools ?? []).map(clean).filter(Boolean);
  const points = (t.deck?.projects?.[p.id]?.facts ?? []).map(clean).filter(Boolean);
  const row = (label, value) => value ? `
            <div class="pj__row"><dt class="t-meta">${esc(label)}</dt><dd>${value}</dd></div>` : '';
  // Linki projektu: strona i brandbook. Bez prawdziwego adresu - sama nazwa z dopiskiem „wkrótce” (nieklikalna).
  // Strona projektu odrobinę grubsza, brandbook odrobinę cieńszy (pj__go--site / --book). Telefon i tablet pionowo:
  // linki zaraz pod kadrem (pj__link--top), ekran poziomy: na dole opisu - widoczna tylko jedna kopia (styles.css).
  const pjLink = (href, label, kind) => (url(href) !== '#'
    ? `<a class="link-u pj__go--${kind}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗\uFE0E</a>`
    : `<span class="pj__soon pj__go--${kind}">${esc(label)} <span class="t-meta">${esc(t.ui.soon)}</span></span>`);
  const links = [pjLink(p.href, t.ui.projectSite, 'site'), ...(p.brandbook ? [pjLink(p.brandbook, t.ui.projectBrandbook, 'book')] : [])].join('');
  const link = `
          <p class="pj__link pj__link--end">${links}</p>`;

  const bar = `
      <img class="sygnet sheet__sygnet${mono(p.sygnet)}" src="${esc(p.sygnet.src)}" width="20" height="20" alt="">
      <span class="t-meta sheet__no">${num(i)}</span>
      <span class="t-meta sheet__year">${esc(p.type)}</span>`;

  const body = `
      <div class="pj">
        <div class="pj__media">${promo(p, tp, t)}${steps(t, p.slides ?? (p.clips ? 1 + p.clips.length : 3))}
          <p class="pj__link pj__link--top">${links}</p>
        </div>
        <div class="pj__info">
          <h2 id="${p.id}-title" class="t-name pj__title">${esc(p.title)}${betaTag(p)}</h2>
          <p class="t-text pj__tagline">${esc(tp.tagline)}</p>
          <p class="t-text t-muted pj__lead">${esc(tp.lead)}</p>
          <dl class="pj__rows">${row(t.ui.scope, esc(scope.join(' · ')))}${row(t.ui.tools, esc(tools.join(' · ')))}${points.length ? row(t.ui.highlights, `<ul class="pj__points">${points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`) : ''}
          </dl>${link}
        </div>
      </div>
      <div class="case print-only">
        <p class="t-meta case__meta">${esc(tp.meta.join(' · '))}</p>
        <div class="case__body grid">
          <div class="case__text">
            <p class="t-text case__lead">${esc(tp.lead)}</p>
            <dl class="case__facts">${fact('problem')}${fact('solution')}${fact('result')}
            </dl>
          </div>
          <div class="case__media">
            <figure class="media media--16x10">${image(p.images.main, tp.alt.main, SIZES_MAIN, opts)}</figure>
            <div class="case__pair">
              <figure class="media media--4x5">${image(p.images.a, tp.alt.a, SIZES_HALF, opts)}</figure>
              <figure class="media media--4x5">${image(p.images.b, tp.alt.b, SIZES_HALF, opts)}</figure>
            </div>
          </div>
        </div>
      </div>`;

  return sheet({ id: p.id, cls: 'sheet--project', bar, body, t });
}

// Okładka case study 4:5 - animacja w HTML/CSS (jak okładki projektów, nie wideo): nazwa marki i trzy hooki,
// które zmieniają się po kolei (styles.css: .csc). Miejsce na najlepszą reklamę 4:5 kampanii.
// lite: karta na sferze - sama nazwa sekcji na płynącym tle (2 elementy, budżet DOM).
function caseCover(it, t, { lite = false } = {}) {
  const tc = t.cases, x = tc.items[it.id];
  if (lite) return `<div class="csc csc--${esc(it.tone)} csc--lite"><span class="csc__brand">${esc(tc.title)}</span></div>`;
  return `<div class="csc csc--${esc(it.tone)}" role="img" aria-label="${esc(`${x.brand} - ${tc.ui.cover}`)}">
            <span class="csc__brand">${esc(x.brand)}</span>
            <span class="csc__hooks">${x.hooks.map((h, i) => `<span style="--i:${i}">${esc(h)}</span>`).join('')}</span>
            <span class="csc__tag">${esc(tc.ui.cover)}</span>
          </div>`;
}

// Panel z pasem slajdów (Case studies #cases, 3D & Motion #motion): JEDEN panel, w nim slajdy obok siebie.
// Poprzedni / następny przesuwa pas w obrębie tego samego panelu (main.js: showSlide), w pętli bez końca, bez
// zamykania i otwierania nowej podstrony (decyzja z 14.12.2026); numer „1 / 3” w pasku się zmienia. Każdy slajd
// w układzie panelu projektu: po lewej kadr 4:5 (media), po prawej opis (info) i nawigacja. Całość w
// <template id="<id>-tpl"> (nie liczy się do budżetu DOM) - main.js wstawia ją przy pierwszym kliknięciu w link
// do panelu albo przy wejściu z adresem panelu / slajdu (#case-1…, #nightspot…).
function carousel({ id, cls, icon, label, prev, next, slides, t }) {
  const n = slides.length;
  // Nawigacja przy kadrze: ekran poziomy - następny projekt wystaje z prawej i cały jest przyciskiem, powrót to strzałka
  // na lewym marginesie; telefon i tablet pionowo - strzałki z nazwą następnego pod kadrem (styles.css: .cs__go)
  const arrow = d => `<span class="cs__arrow" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="${d < 0 ? 'M14 8H2M7 3L2 8l5 5' : 'M2 8h12M9 3l5 5-5 5'}"/></svg></span>`;
  const go = i => {
    if (n < 2) return '';
    const p = (i - 1 + n) % n, x = (i + 1) % n, name = k => slides[k].short ?? '';
    return `
            <div class="cs__go">
              <button type="button" class="cs__step cs__step--prev" data-case-step="-1" aria-label="${esc(`${prev}: ${name(p)} (${p + 1} / ${n})`)}">${arrow(-1)}</button>
              <button type="button" class="cs__step cs__step--next" data-case-step="1" aria-label="${esc(`${next}: ${name(x)} (${x + 1} / ${n})`)}"><span class="cs__label"><span class="t-meta">${esc(next)} ${x + 1} / ${n}</span><span>${esc(name(x))}</span></span>${arrow(1)}</button>
            </div>`;
  };
  const items = slides.map((s, i) => `
        <article class="pj cs__slide" data-case="${esc(s.id)}" aria-roledescription="slide" aria-label="${i + 1} / ${n}"${i ? ' inert' : ''}>
          <div class="pj__media">${s.media}${go(i)}
          </div>
          <div class="pj__info">${s.info}
          </div>
        </article>`).join('');
  const bar = `
      <img class="sygnet sheet__sygnet mono" src="${esc(icon)}" width="20" height="20" alt="">
      <span class="t-meta sheet__no" data-case-no aria-live="polite">1 / ${n}</span>
      <span class="t-meta sheet__year" id="${id}-title">${esc(label)}</span>`;
  const body = `
      <div class="cs__view">
        <div class="cs__track">${items}
        </div>
      </div>`;
  return `
<template id="${id}-tpl">${sheet({ id, cls: `sheet--project sheet--carousel ${cls}`, bar, body, t })}
</template>`;
}
const pjRow = (label, value) => value ? `
              <div class="pj__row"><dt class="t-meta">${esc(label)}</dt><dd>${esc(value)}</dd></div>` : '';

// Narzędzia w 3D & Motion: każde w swoim wierszu, logo wisi w polu z lewej (tekst równo z pozostałymi wierszami)
const toolRows = (label, tools, logos = {}) => tools?.length ? `
              <div class="pj__row"><dt class="t-meta">${esc(label)}</dt><dd><ul class="pj__tools">${tools.map(x => {
    const logo = Object.entries(logos).find(([k]) => x.startsWith(k))?.[1];
    return `<li>${logo ? `<img class="mono" src="${esc(logo)}" width="18" height="18" alt="">` : ''}${esc(x)}</li>`;
  }).join('')}</ul></dd></div>` : '';

// Case studies (#cases; shared.cases.items - kolejność tablicy = kolejność): okładka 4:5, marka, zdanie
// o kampanii i fakty. Stare adresy #case-1… (linki w PDF) main.js zamienia na #cases z właściwym case'em.
function caseSheets(c, t) {
  const cs = c.cases, tc = t.cases;
  if (!cs?.items.length || !tc) return '';
  const u = tc.ui;
  const slides = cs.items.map(it => {
    const x = tc.items[it.id];
    return {
      id: it.id,
      short: x.brand,
      media: `
            <figure class="sheet__video sheet__video--4x5 media" style="--ratio:4 / 5; --ar:.8">
            ${caseCover(it, t)}
            </figure>`,
      info: `
            <h2 class="t-name pj__title">${esc(x.brand)}</h2>
            <p class="t-text pj__tagline">${esc(x.tagline)}</p>
            <dl class="pj__rows">${pjRow(u.facts.client, x.client)}${pjRow(u.facts.role, x.role)}${pjRow(u.facts.channels, x.channels)}${pjRow(u.facts.tools, x.tools)}
            </dl>`,
    };
  });
  return carousel({ id: 'cases', cls: 'sheet--case', icon: cs.icon, label: `${tc.title} · ${tc.type}`, prev: u.prev, next: u.next, slides, t });
}

// 3D & Motion (#motion, shared.motion.items - kolejność tablicy = kolejność): ten sam pas co Case studies, każda
// kreacja w układzie panelu projektu. Kadr 4:5 jak w panelach projektów, wideo w swoich proporcjach (16:9, 9:16)
// wpasowane bez przycinania na ciemnym tle (wideo 16:9 nad opisem - w ramce 16:9, bez pustych pól; obecne kreacje mają
// wersje 4:5). Wideo bez dźwięku (pliki nie mają ścieżki audio), w pętli, z plakatem;
// ma tylko data-src - main.js daje src przy pierwszym pokazaniu slajdu i gra tylko widoczny slajd; przy
// ograniczonym ruchu stoi z kontrolkami. Kreacja z formats (Night Spot): dwa kadry - 3:5 na tablet pionowo,
// 4:5 na resztę; CSS pokazuje jeden i tylko ten się pobiera (main.js: playVisible). Opis: tytuł, zdanie (alt), rola, narzędzia i źródło nagrania (note).
// Adresy #nightspot, #smok, #reactor otwierają panel na tej kreacji.
function motionPanel(c, t) {
  const m = c.motion, tm = t.motion;
  if (!m?.items.length || !tm) return '';
  const slides = m.items.map(it => {
    const tx = tm.items[it.id];
    const note = /^([^:]+):\s*(.+)$/.exec(tx.note ?? '');   // „nagranie: Pexels (…)” → wiersz „nagranie” | „Pexels (…)”
    const frame = (v, cls) => `
            <figure class="sheet__video sheet__video--4x5 media mo__frame${v.w > v.h ? ' mo__frame--wide' : ''}${cls}" style="--ratio:4 / 5; --ar:.8">
              <video data-src="${esc(v.src)}"${v.av1 ? ` data-av1="${esc(v.av1)}"` : ''} poster="${esc(v.poster)}" width="${v.w}" height="${v.h}" muted loop playsinline preload="none" aria-label="${esc(tx.alt)}"></video>
            </figure>`;
    return {
      id: it.id,
      short: tx.short,
      media: frame(it, it.formats ? ' mo__frame--f4x5' : '') + Object.entries(it.formats ?? {}).map(([k, v]) => frame(v, ` mo__frame--f${k}`)).join(''),
      info: `
            <h2 class="t-name pj__title">${esc(tx.title)}</h2>
            <p class="t-text pj__tagline">${esc(tx.alt)}</p>
            <dl class="pj__rows">${pjRow(tm.role, tx.role)}${toolRows(tm.tools, it.tools, m.toolLogos)}${note ? pjRow(note[1], note[2]) : ''}
            </dl>`,
    };
  });
  return carousel({ id: m.id, cls: 'sheet--motion', icon: m.icon, label: `${tm.title} · ${t.ui.motionType}`, prev: tm.prev, next: tm.next, slides, t });
}

// Panel projektu z orbity (#orbita): ten sam układ co panele projektów - po lewej kadr 4:5 na wideo
// (na razie zaślepka), po prawej nazwa, hasło, opis, zakres i narzędzia. [do uzupełnienia] treść w content.js.
function orbitProject(c, t) {
  const o = c.orbit, to = t.orbit;
  if (!o || !to) return '';
  const v = o.video, real = v.src && isReal(v.src);
  const media = real
    ? `<video src="${esc(v.src)}" poster="${esc(v.poster)}" width="${v.w}" height="${v.h}" muted loop playsinline preload="none" aria-label="${esc(to.video)}"></video>`
    : `<img class="${mono(v.poster).trim()}" src="${esc(v.poster)}" width="${v.w}" height="${v.h}" alt="${esc(to.video)}" loading="lazy" decoding="async">`;
  const tools = (o.tools ?? []).map(clean).filter(Boolean);
  const scope = (to.meta ?? []).map(clean).filter(Boolean);
  const row = (label, value) => value ? `
            <div class="pj__row"><dt class="t-meta">${esc(label)}</dt><dd>${value}</dd></div>` : '';
  // Link do strony projektu tylko, gdy jest prawdziwy adres (bez „wkrótce” - strona i tak ma budżet DOM)
  const go = url(o.href) !== '#'
    ? `
          <p class="pj__link pj__link--end"><a class="link-u pj__go--site" href="${esc(o.href)}" target="_blank" rel="noopener">${esc(t.ui.projectSite)} ↗\uFE0E</a></p>`
    : '';
  const bar = `
      <span class="sygnet sheet__sygnet orbit-mark" aria-hidden="true"></span>
      <span class="t-meta sheet__year">${esc(to.type)}</span>`;
  const body = `
      <div class="pj">
        <div class="pj__media">
        <figure class="sheet__video sheet__video--4x5 media" style="--ratio:${v.w} / ${v.h}; --ar:${(v.w / v.h).toFixed(4)}">
          ${media}
        </figure>
        </div>
        <div class="pj__info">
          <h2 id="${o.id}-title" class="t-name pj__title">${esc(to.title)}</h2>
          <p class="t-text pj__tagline">${esc(to.tagline)}</p>
          <p class="t-text t-muted pj__lead">${esc(to.lead)}</p>
          <dl class="pj__rows">${row(t.ui.scope, esc(scope.join(' · ')))}${row(t.ui.tools, esc(tools.join(' · ')))}
          </dl>${go}
        </div>
      </div>`;
  return sheet({ id: o.id, cls: 'sheet--project sheet--orbit', bar, body, t });
}

// twarda spacja po jednoliterowych słowach (a, i, o, u, w, z) - nie zostają na końcu linii
const tie = s => s.replace(/(^|\s)([aiouwzAIOUWZ]) /g, '$1$2\u00A0');

// Znak panelu Narzędzia: logo Figmy z pięciu kropek w jej kolorach (te same kropki co plansza pluginu)
const FIGMA_MINI = `<svg class="symbol sheet__symbol symbol--figma" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${
  [[16, 8, '#F24E1E'], [32, 8, '#FF7262'], [16, 24, '#A259FF'], [32, 24, '#1ABCFE'], [16, 40, '#0ACF83']]
    .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" style="fill:${c};stroke:none"/>`).join('')}</svg>`;

// Narzędzia (panel #narzedzia, otwierany kropkami obok awatara): jedna duża plansza pluginu lumerw do Figmy -
// logo Figmy z kropek (dots.js, data-dots="figma"), opis, funkcje i link (bez linku: „wkrótce”).
function tools(c, t) {
  const T = t.tools, P = T.plugin;
  const bar = `
      ${FIGMA_MINI}
      <h2 id="narzedzia-title" class="t-project">${esc(T.title)}</h2>`;
  const tag = P.href ? 'a' : 'div';
  const body = `
      <p class="tools__line t-text t-muted">${tie(esc(T.line))}</p>
      <${tag} class="plugin${P.href ? '' : ' plugin--soon'}"${P.href ? ` href="${esc(P.href)}" target="_blank" rel="noopener"` : ''}>
        <canvas class="plugin__logo" data-dots="figma" aria-hidden="true"></canvas>
        <span class="plugin__body">
          <span class="plugin__kind t-meta">${esc(P.kind)}</span>
          <span class="plugin__name">${esc(P.name)}</span>
          <span class="plugin__text t-muted">${tie(esc(P.text))}</span>
          <span class="plugin__features">${P.features.map(f => `<span class="plugin__feature t-meta">${esc(f)}</span>`).join('')}</span>
          <span class="plugin__state t-meta">${esc(P.href ? `${P.open} →` : P.soon)}</span>
        </span>
      </${tag}>`;
  return sheet({ id: 'narzedzia', cls: 'sheet--tools', bar, body, t });
}

// AI Act checker (panel #ai-act, checker.js): kanały publikacji, pole na pliki, wynik projektu, karty plików.
// Treść kart (pytania, werdykt, jak oznaczyć, flagi) dokłada checker.js; bez JS - samo pole i opis.
function checker(c, t) {
  const C = t.checker;
  const bar = `
      ${symbol('personal', { cls: 'sheet__symbol', small: true })}
      <h2 id="ai-act-title" class="t-project">${esc(C.title)}</h2>`;
  const body = `
      <section class="ck" data-checker>
        <p class="tools__line t-text t-muted">${esc(C.line)}</p>
        <fieldset class="ck__channels" data-ck="channels">
          <legend class="t-meta">${esc(C.channels)}</legend>${Object.entries(C.platforms).map(([id, name]) => `
          <label class="ck__chip"><input type="checkbox" data-channel="${id}"><span>${esc(name)}</span></label>`).join('')}
        </fieldset>
        <label class="ck__zone" data-ck="zone">
          <input class="visually-hidden" type="file" multiple data-ck="input" accept=".jpg,.jpeg,.png,.webp,.heic,.heif,.avif,.tif,.tiff,.gif,.psd,.svg,.pdf,.mp4,.mov,.webm,.mp3,.wav,.m4a,.txt,.md,.docx">
          <span class="ck__zone-dots" aria-hidden="true"></span>
          <span>${esc(C.drop)}</span>
          <span class="t-meta">${esc(C.dropMeta)}</span>
        </label>
        <div class="ck__summary" data-ck="summary" aria-live="polite" hidden></div>
        <ul class="ck__items" data-ck="list"></ul>
        <p class="ck__note t-meta">${esc(C.privacy)}<br><span data-ck="version">${esc(C.disclaimer.replace('{v}', RULESET_VERSION))}</span></p>
      </section>`;
  return sheet({ id: 'ai-act', cls: 'sheet--checker', bar, body, t });
}

// Kontrast checker (panel #kontrast, contrast.js): pole na grafikę, potem scena z zaznaczeniami i karty tekstów.
function contrast(c, t) {
  const C = t.contrast;
  const bar = `
      ${symbol('personal', { cls: 'sheet__symbol', small: true })}
      <h2 id="kontrast-title" class="t-project">${esc(C.title)}</h2>`;
  const body = `
      <section class="ct" data-contrast>
        <p class="tools__line t-text t-muted">${esc(C.line)}</p>
        <label class="ck__zone" data-ct="zone">
          <input class="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" data-ct="input">
          <span class="ck__zone-dots" aria-hidden="true"></span>
          <span>${esc(C.drop)}</span>
          <span class="t-meta">${esc(C.dropMeta)}</span>
        </label>
        <div class="ct__work" data-ct="work" hidden></div>
        <p class="ck__note t-meta">${esc(C.privacy)}<br>${esc(C.method)}</p>
      </section>`;
  return sheet({ id: 'kontrast', cls: 'sheet--contrast', bar, body, t });
}

// Generator znaków (panel #generator, generator.js) - jak blobmaker.app w stylu strony: opis marki („wygeneruj ze mną”
// - przycisk jak „zapytaj asystenta” w kontakcie: rysunek awatara i tęczowy kontur),
// pole ze znakiem i pasek: kolor (HEX + paleta próbek), złożoność (trójkąt → wielokąt), styl (kwadrat → koło),
// pobierz SVG, kopiuj kod, losuj. Bez JS - pole z opisem.
const genIcon = {
  low: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3 13.5 12.5H2.5Z"/></svg>',
  high: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.2 13.6 6.3 11.5 12.9H4.5L2.4 6.3Z" stroke-dasharray="2 1.6"/></svg>',
  square: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10"/></svg>',
  round: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/></svg>',
  download: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8.5M4.5 7L8 10.5L11.5 7M2.5 13.5h11"/></svg>',
  code: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>',
  dice: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11"/><circle cx="5.5" cy="5.5" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="5.5" r=".9" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="5.5" cy="10.5" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="10.5" r=".9" fill="currentColor" stroke="none"/></svg>',
};
function generator(c, t) {
  const g = t.generator, G = c.generator;
  const bar = `
      ${symbol('personal', { cls: 'sheet__symbol', small: true })}
      <h2 id="generator-title" class="t-project">${esc(g.title)}</h2>`;
  const body = `
      <section class="gen" data-generator style="--gen-c:${esc(G.color)}">
        <form class="gen__ai" data-gen="ai">
          <label class="visually-hidden" for="gen-brief">${esc(g.briefLabel)}</label>
          <input id="gen-brief" data-gen="brief" type="text" maxlength="160" placeholder="${esc(g.brief)}" autocomplete="off">
          <button class="button site-footer__agent gen__me" type="submit"><span class="agent-glow" aria-hidden="true"></span><img class="agent-btn-face" src="${esc(c.avatar.drawing)}" width="256" height="256" alt="" loading="lazy" decoding="async">${esc(g.ai)}</button>
        </form>
        <div class="gen__stage" data-gen-stage role="img" aria-label="${esc(g.title)}"></div>
        <p class="t-meta gen__info"><span data-gen="info"></span> <span class="gen__note" data-gen="note" aria-live="polite"></span></p>
        <div class="gen__bar">
          <div class="gen__color">
            <label class="visually-hidden" for="gen-hex">${esc(g.hex)}</label>
            <input id="gen-hex" data-gen="hex" type="text" value="${esc(G.color.toUpperCase())}" maxlength="7" spellcheck="false" autocomplete="off">
            <button class="gen__swatch" type="button" data-gen="swatch" aria-label="${esc(g.palette)}" aria-expanded="false" aria-controls="gen-palette"></button>
          </div>
          <div class="gen__palette" id="gen-palette" data-gen="palette" role="group" aria-label="${esc(g.palette)}" hidden></div>
          <label class="gen__range">${genIcon.low}<span class="visually-hidden">${esc(g.complexity)}</span><input data-gen="complexity" type="range" min="0" max="100" value="40">${genIcon.high}</label>
          <label class="gen__range">${genIcon.square}<span class="visually-hidden">${esc(g.style)}</span><input data-gen="style" type="range" min="0" max="100" value="70">${genIcon.round}</label>
          <div class="gen__actions">
            <button class="gen__btn" type="button" data-gen="download" aria-label="${esc(g.download)}">${genIcon.download}</button>
            <button class="gen__btn" type="button" data-gen="code" aria-label="${esc(g.code)}">${genIcon.code}</button>
            <button class="gen__btn gen__btn--roll" type="button" data-gen="roll">${genIcon.dice}<span>${esc(g.roll)}</span></button>
          </div>
        </div>
      </section>`;
  return sheet({ id: 'generator', cls: 'sheet--generator', bar, body, t });
}

// Ikonka kopiowania: dwa przesunięte kwadraty, kreska 1 px — w stylu symboli.
const copyIcon = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="2.5" y="4.5" width="9" height="9"/><path d="M5.5 2.5h8v8"/></svg>`;

// Stopka = kontakt (brief 5.4, uproszczony): mail + kopiowanie, profile, przycisk „kontakt”.
// W PDF ta sama stopka jest stroną 6 (tytuł, zdanie i QR tylko w druku).
// Kalendarz kreską 1 px (przycisk „umów rozmowę”)
const calendarIcon = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="2.5" y="3.5" width="11" height="10"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3"/><path d="M5 9h1.5M7.25 9h1.5M9.5 9H11M5 11h1.5M7.25 11h1.5" /></svg>`;

// Rekomendacje z LinkedIna: karuzela w pętli (lista + kopia aria-hidden, jak karuzela logo), karty bez linków.
// Fragment i rola w języku strony; awatar = inicjały w kole kreską 1 px. Placeholdery - sekcja ukryta.
function recommendations(c, t, lang) {
  const items = (c.recommendations ?? []).filter(r => clean(r.name) && clean(r.quote?.[lang]));
  if (!items.length) return '';
  const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('');
  const cards = hidden => items.map(r => `
          <li class="recs__card"${hidden ? ' aria-hidden="true"' : ''}>
            <blockquote class="recs__quote">${lang === 'pl' ? '„' : '“'}${esc(clean(r.quote[lang]))}”</blockquote>
            <p class="recs__who">${r.photo
              ? `<img class="recs__avatar" src="${esc(r.photo)}" width="36" height="36" alt="" loading="lazy" decoding="async">`
              : `<span class="recs__avatar" aria-hidden="true">${esc(initials(r.name))}</span>`}<span><span class="recs__name">${esc(r.name)}</span><span class="recs__role t-meta">${esc(clean(r.role?.[lang]))}</span></span></p>
          </li>`).join('');
  return `
  <section id="rekomendacje" class="recs" aria-labelledby="recs-title">
    <h2 id="recs-title" class="t-name section-title recs__title">${esc(t.ui.recs)}</h2>
    <div class="recs__marquee" tabindex="0" role="region" aria-label="${esc(t.ui.recs)}">
      <ul class="recs__track">${cards(false)}${cards(true)}
      </ul>
    </div>
  </section>`;
}

// „Jak pracuję”: kroki na pionowej linii 1 px z kółkami (jak nawigator sekcji). main.js zapełnia kółka
// i linię tuszem w miarę przewijania (.is-on); bez JS wszystkie kółka puste, treść ta sama.
function process(t) {
  const P = t.process;
  if (!P?.steps?.length) return '';
  return `
  <section id="proces" class="process" aria-labelledby="process-title">
    <h2 id="process-title" class="t-name section-title process__title">${esc(P.title)}</h2>
    <div class="process__steps">
      <span class="process__line" aria-hidden="true"><span class="process__fill"></span></span>
      <ol>${P.steps.map((st, i) => `
      <li class="process__step">
        <p class="process__head"><span class="process__no t-meta">${num(i)}</span><span class="process__name">${esc(st.title)}</span></p>
        <p class="process__text t-text t-muted">${esc(st.text)}</p>
        <p class="process__result t-meta">${esc(P.get)} <span>${esc(st.result)}</span></p>
      </li>`).join('')}
      </ol>
    </div>
  </section>`;
}

// Kalendarz rezerwacji w panelu #rozmowa (Cal.com, booking.js). Tylko gdy shared.booking ma prawdziwą nazwę.
const hasBooking = c => !!c.booking && isReal(c.booking.calUsername) && (c.booking.events ?? []).some(e => isReal(e.slug));
function booking(c, t) {
  if (!hasBooking(c)) return '';
  const g = t.booking;
  const bar = `
      ${calendarIcon}
      <h2 id="rozmowa-title" class="t-project">${esc(g.title)}</h2>`;
  const body = `
      <div class="book" data-booking data-user="${esc(c.booking.calUsername)}" data-events="${esc(c.booking.events.filter(e => isReal(e.slug)).map(e => `${e.slug}:${e.minutes}`).join(','))}">
        <div class="book__info">
          <p class="book__who"><img src="${esc(c.avatar.photo)}" width="256" height="256" alt="" loading="lazy" decoding="async"><span>${esc(c.name)}</span></p>
          <p class="book__intro t-text">${esc(g.intro)}</p>
          <ul class="book__facts t-text t-muted">${(g.facts ?? []).map(f => `<li>${esc(f)}</li>`).join('')}
            <li>${esc(g.tz)}: <span data-book-tz>Europe/Warsaw</span></li>
          </ul>
          <p class="book__nojs t-text">${esc(g.nojs)} <a class="link-u" href="mailto:${esc(t.email)}">${esc(t.email)}</a></p>
        </div>
        <div class="book__ui" data-booking-ui></div>
      </div>`;
  return sheet({ id: 'rozmowa', cls: 'sheet--booking', bar, body, t });
}

// Kalendarz w sekcji Kontakt (desktop, prawa kolumna): ta sama rezerwacja co w panelu #rozmowa (booking.js), od razu
// na stronie. Wczytuje się, gdy sekcja jest blisko ekranu. Telefon i bez JS: ukryty, zostaje przycisk i panel.
function footerBooking(c, t) {
  if (!hasBooking(c)) return '';
  const g = t.booking;
  return `
 <section class="cal" aria-labelledby="cal-title">
  <header class="cal__head"><h3 id="cal-title" class="cal__title">${calendarIcon}${esc(g.title)}</h3><p class="t-meta">${esc(g.short)}</p></header>
  <div data-booking data-inline data-user="${esc(c.booking.calUsername)}" data-events="${esc(c.booking.events.filter(e => isReal(e.slug)).map(e => `${e.slug}:${e.minutes}`).join(','))}">
   <div class="cal__ui" data-booking-ui></div>
   <div class="cal__foot"><span class="cal__marks" aria-hidden="true"><i class="is-on"></i><i></i><i></i></span><p class="t-meta" title="${esc(g.tz)}"><span class="visually-hidden">${esc(g.tz)}: </span><span data-book-tz>Europe/Warsaw</span></p></div>
  </div>
 </section>`;
}

function footer(c, t) {
  const mailHref = isReal(t.email) ? `mailto:${esc(t.email)}` : '#kontakt';
  // Przycisk „umów rozmowę”: własny kalendarz (#rozmowa, Cal.com) → strona rezerwacji (shared.calendly) → mail.
  const cal = url(c.calendly) !== '#' && new URL(c.calendly).pathname.length > 1 ? c.calendly : '';
  const book = hasBooking(c);
  const links = c.links.filter(l => url(l.href) !== '#');
  return `
<footer id="kontakt" class="site-footer" aria-labelledby="contact-title">${c.effects?.dots ? `
 <canvas class="dots dots--band" data-dots="band" aria-hidden="true"></canvas>` : ''}
 <div class="site-footer__in">
  <h2 id="contact-title" class="site-footer__title t-name section-title">${esc(t.contact.title)}</h2>
  ${clean(t.contact.line) ? `<p class="site-footer__line t-text t-muted">${esc(clean(t.contact.line))}</p>` : ''}
  <div class="site-footer__contact">
    <p class="contact__mail">
      <span class="contact__label t-meta">${esc(t.contact.rows.mail)}</span>
      <a class="mail" href="${mailHref}">${esc(t.email)}</a>
      <button class="copy" type="button" data-copy="${esc(t.email)}" aria-label="${esc(t.ui.copy)}">${copyIcon}</button>
      <span class="copy__status t-meta" role="status" aria-live="polite" data-copied="${esc(t.ui.copied)}"></span>
    </p>
    ${links.length ? `<ul class="contact__links t-meta print-only" aria-label="${esc(t.ui.links)}">${links.map(l => `
      <li><a href="${esc(l.href)}" rel="me noopener" target="_blank">${esc(l.label)}</a></li>`).join('')}
    </ul>` : ''}
  </div>
  <div class="site-footer__actions">
    <a class="button button--primary site-footer__button" href="${book ? '#rozmowa' : cal ? esc(cal) : mailHref}"${book ? ' aria-haspopup="dialog"' : cal ? ' target="_blank" rel="noopener"' : ''}>${book || cal ? calendarIcon : ''}${esc(t.ui.contactButton)}</a>
    <span class="contact__label t-meta">${esc(t.contact.rows.agent)}</span>
    <a class="button site-footer__agent" href="#agent" aria-haspopup="dialog"><span class="agent-glow" aria-hidden="true"></span><img class="agent-btn-face" src="${esc(c.avatar.drawing)}" width="256" height="256" alt="" loading="lazy" decoding="async">${esc(t.ui.askAgent)}</a>
  </div>
  <figure class="contact__qr print-only">
    <img src="assets/qr.svg" width="96" height="96" alt="QR - ${esc(c.siteUrl)}">
    <figcaption class="t-meta">${esc(t.ui.qr)} - ${esc(c.siteUrl.replace(/^https?:\/\//, ''))}</figcaption>
  </figure>
 </div>${footerBooking(c, t)}
 <p class="site-footer__copy t-meta print-only">© ${esc(c.year)} ${esc(c.name)}</p>
</footer>`;
}

// Pasek na samym dole strony: profile (Instagram, LinkedIn…) po lewej, © pod sferą po prawej.
function colophon(c, t) {
  const links = c.links.filter(l => url(l.href) !== '#');
  return `
<div class="colophon">
  ${links.length ? `<ul class="colophon__links t-meta" aria-label="${esc(t.ui.links)}">${links.map(l => `
    <li><a href="${esc(l.href)}" rel="me noopener" target="_blank">${esc(l.label)}</a></li>`).join('')}
  </ul>` : ''}
  <p class="colophon__copy t-meta">© ${esc(c.year)} ${esc(c.name)}</p>
</div>`;
}

// Asystent AI: czat w panelu #agent. Bez JS panel pokazuje powitanie i mail (formularz ukryty).
// Rozmową steruje main.js, odpowiedzi daje agent.js (AI przez shared.agent.endpoint albo tryb lokalny).
function agent(c, t) {
  const g = t.agent;
  const bar = `
      <span class="agent-face" aria-hidden="true"><img src="${esc(c.avatar.drawing)}" width="256" height="256" alt=""></span>
      <h2 id="agent-title" class="t-project">${esc(g.title)}</h2>`;
  const body = `
      <div class="agent" data-agent>
        <ol class="agent__log" role="log" aria-live="polite" aria-label="${esc(g.log)}">
          <li class="agent__msg agent__msg--bot">${esc(g.hello)}</li>
        </ol>
        <p class="agent__nojs t-text">${esc(g.nojs)} <a class="link-u" href="mailto:${esc(t.email)}">${esc(t.email)}</a></p>
        <ul class="agent__chips">${g.suggestions.map(q => `
          <li><button class="button button--small" type="button" data-ask="${esc(q)}">${esc(q)}</button></li>`).join('')}
        </ul>
        <form class="agent__form" data-agent-form>
          <label class="visually-hidden" for="agent-q">${esc(g.label)}</label>
          <input id="agent-q" name="q" type="text" autocomplete="off" maxlength="500" placeholder="${esc(g.placeholder)}" required>
          <button class="button" type="submit">${esc(g.send)}</button>
        </form>
        <p class="agent__note t-meta">${esc(g.note)}</p>
      </div>${g.faq?.length ? `
      <aside class="agent-faq" aria-labelledby="agent-faq-title">
        <h3 id="agent-faq-title" class="t-meta agent-faq__title">${esc(g.faqTitle)}</h3>
        <div class="agent-faq__list">${g.faq.map(f => `
          <details class="agent-faq__item">
            <summary>${esc(f.q)}</summary>
            <p class="t-text t-muted">${esc(f.a)}</p>
            <button class="link-u agent-faq__ask" type="button" data-ask="${esc(f.q)}">${esc(g.faqAsk)} →</button>
          </details>`).join('')}
        </div>
      </aside>` : ''}`;
  return sheet({ id: 'agent', cls: 'sheet--agent', bar, body, t });
}

export function render(content, lang) {
  LANG = lang;
  const c = content.shared, t = content[lang];
  return `${header(c, t)}
<div class="home wrap">
<main id="tresc" class="home__main">${hero(c, t)}${work(c, t)}${process(t)}${recommendations(c, t, lang)}
</main>${footer(c, t)}${sphere(c, t)}${colophon(c, t)}
</div>
<div class="sheets">${c.projects.map((p, i) => project(p, i + rowsBeforeProjects(c, t), c, t)).join('')}${orbitProject(c, t)}${caseSheets(c, t)}${motionPanel(c, t)}${tools(c, t)}${checker(c, t)}${contrast(c, t)}${generator(c, t)}${agent(c, t)}${booking(c, t)}
</div>
`;
}

// <head>: tytuł, opis, Open Graph. Adresy bezwzględne dopiero po ustaleniu domeny (shared.siteUrl).
export function renderMeta(content, lang) {
  const c = content.shared, m = content[lang].meta;
  const site = isReal(c.siteUrl) ? c.siteUrl.replace(/\/$/, '') : '';
  const abs = path => (site ? `${site}/${path}` : path);
  // Wersje językowe: / (pl) i /en/ (en) - canonical do własnej, hreflang do obu
  const page = l => `${site}/${l === 'en' ? 'en/' : ''}`;
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    site && `<link rel="canonical" href="${esc(page(lang))}">`,
    site && `<link rel="alternate" hreflang="pl" href="${esc(page('pl'))}">`,
    site && `<link rel="alternate" hreflang="en" href="${esc(page('en'))}">`,
    site && `<link rel="alternate" hreflang="x-default" href="${esc(page('pl'))}">`,
    `<meta property="og:type" content="website">`,
    site && `<meta property="og:url" content="${esc(page(lang))}">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:image" content="${esc(abs('assets/og.jpg'))}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(c.name)} - ${esc(m.description)}">`,
    `<meta property="og:locale" content="${lang === 'pl' ? 'pl_PL' : 'en_US'}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    // Open Sans planszy teraz (700 hasło, 600 legenda): plakat w podglądzie desktopu widać od razu.
    // Tylko desktop - na telefonie nie ma podglądu, fonty pobierają się przy otwarciu panelu.
    ...(c.projects.some(p => p.reel) ? [700, 600].map(w =>
      `<link rel="preload" href="assets/fonts/open-sans-${w}-sub.woff2" as="font" type="font/woff2" crossorigin media="(min-width: 1024px)">`) : []),
    personLd(content, lang, site),
  ].filter(Boolean).join('\n  ');
}

// Dane strukturalne (schema.org Person) dla wyszukiwarek. sameAs tylko z prawdziwych linków.
function personLd(content, lang, site) {
  const c = content.shared, t = content[lang];
  const sameAs = c.links.map(l => l.href).filter(h => url(h) !== '#');
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: clean(c.name),
    jobTitle: clean(t.hero.role),
    description: clean(t.hero.line),
    email: `mailto:${t.email}`,
    ...(site && { url: `${site}/`, image: `${site}/assets/og.jpg` }),
    ...(sameAs.length && { sameAs }),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
