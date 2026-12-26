// Helvetica do PDF-ów (CV, portfolio) na komputerze, który jej nie ma (serwer): pliki w private/fonts/ (poza repozytorium)
// - Helvetica.ttf, Helvetica-Bold.ttf. Na Macu folderu nie ma i używana jest Helvetica Neue z systemu.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const has = existsSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'private/fonts/Helvetica.ttf'));
const face = (weight, file) => `@font-face { font-family: "Helvetica Neue"; font-weight: ${weight}; src: url("private/fonts/${file}"); }`;
export const fontCss = has ? `<style>${face(300, 'Helvetica.ttf')}${face(400, 'Helvetica.ttf')}${face(500, 'Helvetica.ttf')}${face(700, 'Helvetica-Bold.ttf')}</style>` : '';
// Helvetica nie ma odmiany Medium (500) jak Neue - ten sam efekt daje cienki obrys litery
export const thicken = page => (has ? page.evaluate(() => {
  for (const el of document.body.querySelectorAll('*')) {
    // obrys się dziedziczy, więc zwykły tekst w środku (np. znacznik beta) dostaje go z powrotem na zero
    const cs = getComputedStyle(el);
    el.style.webkitTextStroke = cs.fontWeight === '500' ? `${(parseFloat(cs.fontSize) * .014).toFixed(2)}px currentColor` : '0';
  }
}) : null);
