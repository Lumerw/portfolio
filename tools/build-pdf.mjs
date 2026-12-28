// PDF portfolio do pobrania ze strony - własny szablon (tools/pdf.css), nie wydruk strony.
//   npm run pdf  →  pdf/ (poza repozytorium), dla pl i en po 4 pliki; npm run publish-pdf wysyła je do GitHub Releases:
//     Wojciech-Lumer-Portfolio-<PL|EN>.pdf            16:9 (1920 × 1080), jasny   - desktop
//     Wojciech-Lumer-Portfolio-<PL|EN>-dark.pdf       16:9, ciemny
//     Wojciech-Lumer-Portfolio-<PL|EN>-9x16.pdf       9:16 (1080 × 1920), jasny  - telefon
//     Wojciech-Lumer-Portfolio-<PL|EN>-9x16-dark.pdf  9:16, ciemny
// Link „pobierz PDF” wybiera plik po urządzeniu (telefon / pionowo → 9:16) i motywie strony (main.js).
// Strony: okładka (układ i proporcje hero strony na desktopie: awatar, imię, hasło, akapit, przyciski; „kontakt” → mail,
// „umów rozmowę” → kalendarz na stronie) · projekty (kadr 4:5 + opis, jak panel projektu) · kontakt (jak sekcja
// Kontakt). Sfera przycięta krawędzią - w tym samym miejscu na okładce i na stronie kontaktu. Kadry projektów:
// statyczne okładki projektów (cover-4x5, npm run covers - pierwsza klatka okładek z live.js; loom.studio w języku PDF).
// Kontrola: liczba stron (maks. 9), nic poza kadrem, linki, rozmiar < 8 MB (--light: < 1 MB).
//   npm run pdf -- --light  →  Wojciech-Lumer-Portfolio-<PL|EN>-1MB.pdf (16:9 jasny, obrazy zmniejszone) do formularzy z limitem 1 MB.
import { chromium } from 'playwright';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
import { setMeta } from './pdf-meta.mjs';
import { typo } from './typo.mjs';
import { content } from '../content.js';
import { clean, DRIVE_D, coverSrc } from '../render.js';
import { sphere } from './sphere-svg.mjs';
import { fontCss, thicken } from './fonts.mjs';
import QRCode from 'qrcode';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8093;
// okładka, case studies, 3D & Motion, archiwum prac, 3 projekty, rekomendacje, kontakt - maks. 9 stron
const EXPECTED_PAGES = 5 + (content.shared.cases?.items.length ? 1 : 0) + (content.shared.motion ? 1 : 0) + (content.shared.archive ? 1 : 0) + (content.pl.pdfRecs && content.shared.recommendations?.length ? 1 : 0);
// --light: lekka wersja do formularzy z limitem 1 MB - tylko 16:9 jasny, PL i EN, obrazy zmniejszone (sharp)
const LIGHT = process.argv.includes('--light');
const MAX_BYTES = LIGHT ? 1000 * 1000 : 8 * 1024 * 1024;
const FORMATS = { '16x9': [1920, 1080], '9x16': [1080, 1920] };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isReal = v => !!v && !String(v).includes('[');
const num = i => String(i + 1).padStart(2, '0');
// Nazwa pliku wariantu: bazowa = 16:9 jasny (ten sam adres co dotąd); = pdfVariant() w main.js
export const pdfName = (base, fmt, dark) => base.replace(/\.pdf$/, `${fmt === '9x16' ? '-9x16' : ''}${dark ? '-dark' : ''}.pdf`);

const icon = {
  calendar: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="10"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3M5 9h1.5M7.25 9h1.5M9.5 9H11M5 11h1.5M7.25 11h1.5"/></svg>',
  mail: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9"/><path d="M2 4l6 5 6-5"/></svg>',
};

// QR do panelu 3D & Motion na stronie (wideo), osobno dla PL i EN
const qrSvg = {};
for (const lang of ['pl', 'en']) {
  const href = `${content.shared.siteUrl.replace(/\/$/, '')}/${lang === 'en' ? 'en/' : ''}#${content.shared.motion?.id ?? 'motion'}`;
  qrSvg[lang] = { href, svg: await QRCode.toString(href, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#0000' } }) };
}

// Galeria archiwum w PDF: dwa rzędy po 3 prace w naturalnych proporcjach; każdy rząd wypełnia dokładnie szerokość
// kolumny grafik (flex-grow = proporcje obrazka → równa wysokość w rzędzie), więc prawa krawędź = linia kadru projektu
const archiveImgs = content.shared.archive ? await Promise.all(content.shared.archive.pdf.map(async n => {
  const { width, height } = await sharp(join(root, `private/archive/${n}.jpg`)).metadata();
  return `<img src="private/archive/${n}.jpg" alt="" style="flex-grow:${(width / height).toFixed(4)};aspect-ratio:${width} / ${height}">`;
})) : [];

function doc(lang, fmt, dark) {
  const c = content.shared, t = content[lang], U = t.ui;
  const [W, H] = FORMATS[fmt];
  const site = c.siteUrl.replace(/\/$/, '');
  const cal = c.booking?.calUsername ? `${site}/${lang === 'en' ? 'en/' : ''}#rozmowa` : (isReal(c.calendly) ? c.calendly : `mailto:${t.email}`);   // kalendarz rozmowy na stronie (30 min)
  const linkedin = c.links.find(l => l.label === 'LinkedIn')?.href;
  // Kolejność stron: okładka, case studies, 3D & Motion, archiwum, projekty, narzędzia AI, kontakt.
  // Numery w pasku (01, 02…) jak wiersze sekcji Portfolio na stronie: case studies, 3D, archiwum, projekty.
  const cs = c.cases?.items.length && t.cases ? c.cases : null;
  const order = [cs && 'cases', c.motion && t.motion && 'motion', c.archive && t.archive && 'archive'].filter(Boolean);
  const no = id => num(order.indexOf(id));        // numer wiersza w Portfolio
  const pg = id => order.indexOf(id) + 2;         // numer strony
  const extraPages = order.length;
  const total = 2 + extraPages + c.projects.length + (t.pdfRecs && c.recommendations?.length ? 1 : 0);
  const counter = n => `${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  const wide = fmt === '16x9';
  // Sfera: to samo miejsce na okładce i na stronie kontaktu - duża, w prawym górnym rogu, przycięta górą i prawą krawędzią
  const globe = wide ? sphere(620, `left:${W - 120 - 620}px;top:${170 - 620 - 80}px`, LIGHT ? { small: true, n: 900 } : {}) : sphere(560, `left:${W - 80 - 560}px;top:${-170 - 560}px`);

  // Dół okładki: wykształcenie (+ certyfikaty), doświadczenie (+ loga firm), kompetencje - loga z content.shared.pdfAbout
  const A = c.pdfAbout;
  const logo = x => {
    const el = x.logo ? `<img class="logo" src="${esc(x.logo)}" alt="${esc(x.name)}" style="height:${x.h}px">` : `<span class="logo logo--text">${esc(x.name)}</span>`;
    return x.href ? `<a href="${esc(x.href)}">${el}</a>` : el;   // logo firmy klikalne - prowadzi na jej stronę
  };
  const entry = x => `<li class="entry">${logo(x)}${x.text || x.role ? `<span class="entry__text">${esc(x.text?.[lang] ?? x.role)}${x.year ? ` <span class="meta">${esc(x.year[lang])}</span>` : ''}</span>` : ''}</li>`;
  const col = (label, body) => `<div class="about__col"><h3>${esc(label)}</h3>${body}</div>`;
  const cover = `
  <section class="page cover">
    ${globe}
    <header class="bar"><span class="bar__right">${counter(1)}</span></header>
    <div class="cover__text">
      <div class="cover__avatar"><img src="${esc(c.avatar.photo)}" alt=""></div>
      <p class="cover__name">${linkedin ? `<a href="${esc(linkedin)}">${esc(c.name)}</a> <a href="${esc(linkedin)}" aria-label="LinkedIn"><span class="li"></span></a>` : esc(c.name)}</p>
      ${t.hero.roles?.length ? `<p class="cover__role">${esc(t.hero.roles.join(' · '))}</p>` : ''}
      <h1 class="cover__title">${esc(t.hero.title).replace(/r(?=y)/g, '<span class="kern">r</span>')}</h1>
      <p class="cover__line">${esc(t.hero.line)}</p>
      <p class="buttons">
        <a class="button button--primary" href="mailto:${esc(t.email)}">${icon.mail}${esc(U.contactCta)}</a>
        ${isReal(c.drive) ? `<a class="button" href="${esc(c.drive)}"><svg class="fill" viewBox="0 0 24 24" aria-hidden="true"><path d="${DRIVE_D}"/></svg>${esc(U.drive)}</a>` : ''}
      </p>
    </div>
    <aside class="about">
      <h2 class="about__title">${esc(t.about.title)}</h2>
      <div class="about__cols">
        ${col(U.education, `<ul class="axis">${A.education.map(entry).join('')}<li class="entry entry--group"><span class="entry__label">${esc(U.certificates)}</span><span class="logos">${A.certificates.map(logo).join('')}</span></li></ul>`)}
        ${col(U.experience, `<ul class="axis">${A.work.map(entry).join('')}</ul>`)}
        ${col(t.cv.skills, `<ul class="dash">${t.cv.skillsList.filter(x => !A.skipSkills?.includes(x)).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)}
      </div>
    </aside>
    <footer class="cover__foot"><a href="${esc(site)}/">${esc(site.replace(/^https?:\/\//, ''))}</a> <span>${esc(c.year)}</span></footer>
  </section>`;

  // Linki projektu: strona i brandbook; bez adresu - nazwa z „wkrótce”, bez linku
  const pjLink = (href, label, kind) => (isReal(href)
    ? `<a class="link-u pj__go--${kind}" href="${esc(href)}">${esc(label)} ↗</a>`
    : `<span class="pj__soon pj__go--${kind}">${esc(label)} <span class="meta">${esc(U.soon)}</span></span>`);
  const projects = c.projects.map((p, i) => {
    const tp = t.projects[p.id];
    const scope = (tp.meta ?? []).map(clean).filter(Boolean);
    const tools = (p.tools ?? []).map(clean).filter(Boolean);
    const points = (t.deck?.projects?.[p.id]?.facts ?? []).map(clean).filter(Boolean);
    const row = (label, value) => (value ? `<div class="pj__row"><dt>${esc(label)}</dt><dd>${value}</dd></div>` : '');
    return `
  <section class="page">
    <header class="bar"><img${p.sygnet.mono === false ? '' : ' class="mono"'} src="${esc(p.sygnet.src)}" alt=""><span>${num(i + extraPages)}</span><span>${esc(p.type)}</span><span class="bar__right">${counter(i + 2 + extraPages)}</span></header>
    <div class="pj">
      <figure class="pj__media"><img src="${esc(p.pdfCover ?? coverSrc(p, '4x5', lang))}" alt=""></figure>
      <div class="pj__info">
        <h2 class="pj__title">${esc(p.title)}${p.beta ? ' <span class="beta">beta</span>' : ''}</h2>
        <p class="pj__tagline">${esc(tp.tagline)}</p>
        <p class="pj__lead">${esc(tp.lead)}</p>
        <dl class="pj__rows">${row(U.scope, esc(scope.join(' · ')))}${row(U.tools, esc(tools.join(' · ')))}${points.length ? row(U.highlights, `<ul class="dash">${points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`) : ''}</dl>
        <p class="pj__link">${[pjLink(p.href, U.projectSite, 'site'), ...(p.brandbook ? [pjLink(p.brandbook, U.projectBrandbook, 'book')] : [])].join('')}</p>
      </div>
    </div>
  </section>`;
  }).join('');

  // Archiwum prac: 4-6 prac (KV, banery, social) w naturalnych proporcjach + link do Drive
  const galleryRows = c.archive ? archiveImgs.reduce((rows, img, i) => { (rows[Math.floor(i / 3)] ??= []).push(img); return rows; }, []).map(r => `<div class="gallery__row">${r.join('')}</div>`).join('') : '';
  const archivePage = c.archive && t.archive ? `
  <section class="page sec">
    <header class="bar"><svg class="bar__glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${DRIVE_D}"/></svg><span>${no('archive')}</span><span>${esc(U.driveType)}</span><span class="bar__right">${counter(pg('archive'))}</span></header>
    <div class="sec__body">
      <div class="gallery">${galleryRows}</div>
      <div class="sec__text">
        <h2 class="pj__title">${esc(t.archive.title)}</h2>
        <p class="pj__lead">${esc(t.archive.lead)}</p>
        <p class="pj__link"><a class="link-u pj__go--site" href="${esc(c.drive)}">${esc(t.archive?.open ?? U.drive)} ↗</a></p>
      </div>
    </div>
  </section>` : '';

  // 3D & Motion: jedna strona - po jednym kadrze z każdej kreacji (shared.motion.pdf), z podpisem, i QR do wideo
  const m = c.motion, tm = t.motion;
  const qr = qrSvg[lang];
  const motionPages = m && tm ? `
  <section class="page sec">
    <header class="bar"><span>${no('motion')}</span><span>${esc(U.motionType)}</span><span class="bar__right">${counter(pg('motion'))}</span></header>
    <div class="sec__body sec__body--motion">
      <div class="shots">${m.items.map(it => {
        const tx = tm.items[it.id];
        return `
        <a class="shot${it.h > it.w && !it.wide ? ' shot--tall' : ''}" href="${esc(qr.href)}">
          <img src="${esc(it.pdf)}" alt="">
          <span class="shot__cap"><span class="reels__title">${esc(tx.title)}</span><span class="meta">${esc(it.tools.join(' · '))} · ${esc(tx.role)}${it.pdfCredit ? ` · ${lang === 'en' ? 'Earth' : 'Ziemia'}: ${esc(it.pdfCredit)}` : ''}</span></span>
        </a>`;
      }).join('')}
      </div>
      <div class="sec__text">
        <h2 class="pj__title">${esc(tm.title)}</h2>
        <p class="pj__lead">${esc(tm.lead.split('. ')[0].replace(/\.$/, ''))}.</p>
        <a class="qr" href="${esc(qr.href)}"><span class="qr__code">${qr.svg}</span><span class="qr__label">${esc(tm.pdfQr)} ↗<br><span class="meta">${esc(qr.href.replace(/^https?:\/\//, ''))}</span></span></a>
      </div>
    </div>
  </section>` : '';

  // Case studies: trzy karty - okładka 4:5 (statyczna wersja okładki ze strony: marka i pierwszy hook na ciemnym
  // tle w odcieniu case'a), nazwa marki i jedno zdanie (tagline, bez niego - rola). Link do podstrony case'a.
  const tc = t.cases;
  const casesPage = cs ? `
  <section class="page sec">
    <header class="bar"><img class="mono" src="${esc(cs.icon)}" alt=""><span>${no('cases')}</span><span>${esc(tc.type)}</span><span class="bar__right">${counter(pg('cases'))}</span></header>
    <div class="sec__head">
      <h2 class="pj__title">${esc(tc.title)}</h2>
      <p class="pj__lead">${esc(tc.lead)}</p>
    </div>
    <div class="cases">${cs.items.map(it => {
      const x = tc.items[it.id], hook = clean(x.hooks?.[0]);
      return `
      <a class="case" href="${esc(site)}/${lang === 'en' ? 'en/' : ''}#${esc(it.id)}">
        <span class="case__cover case__cover--${esc(it.tone)}"><span class="case__brand">${esc(clean(x.brand))}</span>${hook ? `<span class="case__hook">${esc(hook)}</span>` : ''}</span>
        <span class="case__text"><span class="case__title">${esc(clean(x.brand))}</span><span class="case__line">${esc(clean(x.tagline) || clean(x.role))}</span><span class="meta">${esc(clean(x.channels))}</span></span>
      </a>`;
    }).join('')}
    </div>
  </section>` : '';

  // Rekomendacje (shared.pdfRecs - kto i kolejność): cytat, zdjęcie, imię i rola dosłownie jak na stronie. Tylko pełne
  // karty - przycięte krawędzią wyglądały w druku na błąd (audyt 12.2026): 16:9 - jeden rząd 4 kart, 9:16 - dwa rzędy
  // po 2. Tytuł i karty na środku w pionie.
  const R = t.pdfRecs, byName = new Map((c.recommendations ?? []).map(r => [r.name, r]));
  const recs = (c.pdfRecs ?? []).map(n => byName.get(n)).filter(r => r && clean(r.quote?.[lang]));
  const q = lang === 'pl' ? ['„', '”'] : ['“', '”'];
  const recsPage = R && recs.length ? `
  <section class="page sec sec--recs">
    <header class="bar"><span>${esc(R.title)}</span><span class="bar__right">${counter(total - 1)}</span></header>
    <div class="sec__head">
      <h2 class="pj__title">${esc(R.title)}</h2>
    </div>
    ${(wide ? [recs.slice(0, 4)] : [recs.slice(0, 2), recs.slice(2, 4)]).map(row => `<ul class="recs">${row.map(r => `
      <li class="rec">
        <blockquote class="rec__quote">${q[0]}${esc(r.quote[lang])}${q[1]}</blockquote>
        <p class="rec__who">${r.photo ? `<img class="rec__photo" src="${esc(r.photo)}" alt="">` : ''}<span><span class="rec__name">${esc(r.name)}</span><span class="meta">${esc(clean(r.role?.[lang]))}</span></span></p>
      </li>`).join('')}
    </ul>`).join('')}
  </section>` : '';

  const links = c.links.filter(l => isReal(l.href));
  const contact = `
  <section class="page last">
    ${globe}
    <header class="bar"><span class="bar__right">${counter(total)}</span></header>
    <div class="contact">
      <h2 class="contact__title">${esc(t.contact.title)}</h2>
      <p class="contact__mail"><a class="link-u" href="mailto:${esc(t.email)}">${esc(t.email)}</a></p>
      <p class="buttons">
        <a class="button button--primary" href="${esc(cal)}">${icon.calendar}${esc(U.contactButton)}</a>
        <a class="button agent" href="${esc(site)}/#agent"><span class="agent-glow" aria-hidden="true"></span>${esc(U.askAgent)}</a>
      </p>
      <p class="contact__more">${isReal(c.drive) ? `<a class="link-u" href="${esc(c.drive)}">${esc(U.drive)} ↗</a>` : ''}${linkedin ? `<a class="link-u" href="${esc(linkedin)}">LinkedIn ↗</a>` : ''}${tm?.cv ? `<a class="link-u" href="mailto:${esc(t.email)}?subject=CV">${esc(tm.cv)}</a>` : ''}</p>
    </div>
    <footer class="contact__foot">
      <ul class="contact__links">${links.map(l => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}</ul>
      <p class="contact__copy">© ${esc(c.year)} ${esc(c.name)}</p>
    </footer>
  </section>`;

  return `<!doctype html>
<html lang="${lang}" data-fmt="${fmt}"${dark ? ' data-theme="dark"' : ''}${LIGHT ? ' data-light' : ''}>
<head>
<meta charset="utf-8">
<base href="http://localhost:${PORT}/">
<title>${esc(c.name)} - portfolio</title>
<link rel="stylesheet" href="tools/pdf.css">${fontCss}
<style>@page { size: ${W}px ${H}px; margin: 0; }</style>
</head>
<body>${cover}${casesPage}${motionPages}${archivePage}${projects}${recsPage}${contact}
</body>
</html>`;
}

const server = await serve(PORT);
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
let failed = false;
await mkdir(join(root, 'pdf'), { recursive: true });

// --light: obrazy z dysku zmniejszone do 720 px i zapisane jako JPEG (małe pliki z przezroczystością - loga - bez zmian)
const shrink = async route => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\//, '');
  try {
    const buf = await readFile(join(root, path));
    const { hasAlpha } = await sharp(buf).metadata();
    // Chrome wstawia do PDF bez zmian tylko JPEG - inne formaty koduje bezstratnie (duże), więc wszystko bez alfy → JPEG
    if (hasAlpha && buf.length < 40 * 1024) return route.fulfill({ body: buf });
    const img = sharp(buf).resize({ width: 720, height: 720, fit: 'inside', withoutEnlargement: true });
    // większe obrazy z alfą (zdjęcia: awatar, twarz asystenta - w PDF i tak na białym kółku) też na białe tło → JPEG
    const body = await img.flatten({ background: '#ffffff' }).jpeg({ quality: 40, mozjpeg: true }).toBuffer();
    return route.fulfill({ body, contentType: 'image/jpeg' });
  } catch { return route.continue(); }
};
for (const lang of ['pl', 'en']) {
  for (const fmt of LIGHT ? ['16x9'] : Object.keys(FORMATS)) {
    for (const dark of LIGHT ? [false] : [false, true]) {
      const [W, H] = FORMATS[fmt];
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      if (LIGHT) await page.route(/\.(jpe?g|png|webp)(\?.*)?$/i, shrink);
      await page.route(`http://localhost:${PORT}/__pdf.html`, r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: typo(doc(lang, fmt, dark)) }));
      await page.goto(`http://localhost:${PORT}/__pdf.html`, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await Promise.all([...document.images].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; })));
        await document.fonts.ready;
      });
      await thicken(page);
      // Każda strona dokładnie W × H, treść w kadrze
      const over = await page.evaluate(([W, H]) => [...document.querySelectorAll('.page')].map((s, i) => {
        // ile pikseli treść wychodzi poza stronę (dół, prawa krawędź, przewijanie w bloku); rząd rekomendacji celowo wychodzi
        // poza krawędzie (karuzela) - sprawdzamy tylko dół jego cytatów (.rec__quote)
        const px = Math.max(0, ...[...s.querySelectorAll('.pj__info, .cover__text, .about, .contact, .contact__foot, .cover__foot, .bar, .sec__body, .sec__head, .renders, .gallery, .reels, .cases, .case__text, .rec__quote')].map(el => {
          const r = el.getBoundingClientRect(), b = s.getBoundingClientRect();
          if (el.matches('.rec__quote')) return r.bottom - b.bottom;   // karuzela: tylko dół
          return Math.max(r.bottom - b.bottom, r.right - b.right, el.scrollHeight - el.clientHeight - .5);
        }));
        return (s.offsetWidth !== W || s.offsetHeight !== H || px > .5) ? `${i + 1} (+${Math.ceil(px)} px)` : null;
      }).filter(Boolean), [W, H]);
      const name = LIGHT ? content[lang].ui.pdfFile.replace(/\.pdf$/, '-1MB.pdf') : pdfName(content[lang].ui.pdfFile, fmt, dark);
      const file = join(root, 'pdf', name);   // poza repozytorium; publikacja: npm run publish-pdf (GitHub Releases)
      await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true, tagged: true, outline: false });
      await page.close();
      await setMeta(file, { lang, title: `${content.shared.name} - Portfolio` });

      const raw = (await readFile(file)).toString('latin1');
      const pages = (raw.match(/\/Type\s*\/Page(?!s)/g) || []).length;
      const links = (raw.match(/\/URI\s*\(/g) || []).length;
      const { size } = await stat(file);
      const ok = pages === EXPECTED_PAGES && size < MAX_BYTES && !over.length;
      if (!ok) failed = true;
      console.log(`${ok ? '✓' : '✗'} ${name}: ${pages} str. · ${links} linków · ${(size / 1024).toFixed(0)} kB${over.length ? ` · poza kadrem: str. ${over.join(', ')}` : ''}`);
    }
  }
}

await browser.close();
server.close();
if (failed) process.exit(1);
