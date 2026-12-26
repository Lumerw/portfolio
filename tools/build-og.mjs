// Obrazy Open Graph 1200 × 630 (podgląd linku w LinkedInie, komunikatorach i mailach) → assets/og-pl.jpg, assets/og-en.jpg
//   npm run og                                  (na Macu - Helvetica z systemu)
//   HELVETICA_DIR=<folder z Helvetica.ttf> npm run og   (serwer bez Helvetiki; font nie trafia do repozytorium)
// Treść z content.js, po prawej kula z kropek jak na stronie (points.js) i trzy prace. Po zmianie hasła puścić od nowa.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shared, pl, en } from '../content.js';
import { hue } from '../light.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const b64 = async (file, type) => `data:${type};base64,${(await readFile(file)).toString('base64')}`;
const dir = process.env.HELVETICA_DIR;
const face = dir ? `@font-face { font-family: Helv; src: url(${await b64(join(dir, 'Helvetica.ttf'), 'font/ttf')}); }` : '';
const works = await Promise.all(['assets/motion/nightspot2-4x5.webp', 'assets/motion/smok-4x5.webp', 'assets/rehab/cover-4x5.webp'].map(f => b64(join(root, f), 'image/webp')));

// Kula: ta sama spirala co w points.js, w jednym ustawieniu, z pasem światła
const N = 730, R = 252, rx = -.21, ry = .5;
const dots = Array.from({ length: N }, (_, i) => {
  const y = -1 + 2 * (i + .5) / N, q = Math.sqrt(1 - y * y), g = i * Math.PI * (3 - Math.sqrt(5)), x = Math.cos(g) * q, z = Math.sin(g) * q;
  const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry), y2 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
  const k = 5.2 / (5.2 - z2), f = (z2 + 1) / 2, d = (i / N - .62) / .3, lit = d > 0 && d < 1;
  return `<circle cx="${(270 + x1 * R * k).toFixed(1)}" cy="${(315 + y2 * R * k).toFixed(1)}" r="${(1.2 + 1.3 * f).toFixed(2)}" fill="${lit ? `rgb(${hue(d).map(Math.round)})` : '#111'}" opacity="${(.16 + .7 * f * f + (lit ? .2 : 0)).toFixed(2)}"/>`;
}).join('');

const html = (t, lang) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${face}
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #FAFAF7; color: #111; font-family: ${dir ? 'Helv' : '"Helvetica Neue", Helvetica, Arial, sans-serif'}; -webkit-font-smoothing: antialiased; }
  .text { position: absolute; left: 72px; top: 72px; bottom: 72px; width: 600px; display: flex; flex-direction: column; }
  .name { font-size: 28px; } .name span { color: #6E6E6A; }
  h1 { margin-top: auto; font-size: 86px; font-weight: ${dir ? 400 : 500}; ${dir ? '-webkit-text-stroke: 1.2px #111;' : ''} letter-spacing: -.012em; line-height: 1; text-wrap: balance; }
  .kern { letter-spacing: .025em; }
  p { margin-top: 28px; font-size: 27px; line-height: 1.4; color: #6E6E6A; text-wrap: balance; }
  svg { position: absolute; right: 0; top: 0; width: 540px; height: 630px; }
  .work { position: absolute; width: 132px; height: 165px; object-fit: cover; }
</style></head><body>
  <svg viewBox="0 0 540 630">${dots}</svg>
  ${works.map((w, i) => `<img class="work" src="${w}" alt="" style="left:${712 + i * 150}px;top:${[262, 214, 262][i]}px">`).join('')}
  <div class="text"><div class="name">${esc(shared.name)} <span>&nbsp;${esc(t.hero.roles[0])}</span></div><h1>${esc(t.hero.title).replace(/r(?=y)/g, '<span class="kern">r</span>')}</h1><p>${esc(t.hero.line)}</p></div>
</body></html>`;

const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, t] of [['pl', pl], ['en', en]]) {
  await page.setContent(html(t, lang), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, `assets/og-${lang}.jpg`), type: 'jpeg', quality: 88 });
  console.log(`assets/og-${lang}.jpg`);
}
await browser.close();
