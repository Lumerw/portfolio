// Grafiki na LinkedIna → private/linkedin/ (poza repozytorium): kula z kropek i loga teraz / loom.studio, bez haseł.   node tools/build-linkedin.mjs
//   linkedin-tlo.png 1584 × 396, linkedin-miniatura.png 1200 × 627, kula.png (przezroczyste tło, do wstawienia w swój projekt)
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sphere } from './sphere-svg.mjs';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'private/linkedin');
const light = { light: [.44, .24] };
const svg = async (file, style) => `<img alt="" style="position:absolute;filter:brightness(0);${style}" src="data:image/svg+xml;base64,${(await readFile(join(out, '../..', file))).toString('base64')}">`;
// Tło: loga w tym samym miejscu i rozmiarze co na poprzednim tle profilu (loom.studio, potem teraz). Miniatura: kula wschodzi od dolnej krawędzi;
// LinkedIn pokazuje ją w ok. 240 px, więc kropek jest mniej i są większe.
const logos = await svg('assets/teraz/wordmark-ink-sphere.svg', 'left:946.4px;top:170.3px;height:54.25px') + await svg('assets/loom/logo.svg', 'left:704px;top:182.8px;height:28.55px');
const files = [
  ['linkedin-tlo', 1584, 396, '#FAFAF7', sphere(330, 'left:1159px;top:-132px', { n: 900, ...light }) + logos],
  ['linkedin-miniatura', 1200, 627, '#FAFAF7', sphere(450, 'left:150px;top:230px', { n: 620, dot: 2.5, light: [.17, .14] })],
  ['kula', 1000, 1000, 'transparent', sphere(490, 'left:10px;top:10px', { n: 900, ...light })],
];
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, w, h, bg, body] of files) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await page.setContent(`<style>body{margin:0;position:relative;overflow:hidden;width:${w}px;height:${h}px;background:${bg};color:#111}.sphere{position:absolute}</style>${body}`);
  await page.screenshot({ path: join(out, `${name}.png`), omitBackground: bg === 'transparent' });
  await page.close(); console.log(`private/linkedin/${name}.png`);
}
await browser.close();
