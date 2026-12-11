// Podglądy na sferze dla wierszy „Archiwum prac” i „3D & Motion” (szybko zmieniające się kadry w oryginalnych proporcjach, mieszczą się w 432 × 540)
// oraz obrazy do PDF portfolio.
//
//   node tools/build-previews.mjs <folder z pracami z Google Drive>
//
// Archiwum: wybrane prace (ARCHIVE niżej, po numerze z nazwy pliku) → assets/archive/NN.webp (do 432 × 540,
// cały kadr bez przycinania) i private/archive/NN.jpg (pełny kadr do PDF, poza repozytorium).
// Folder źródłowy podajesz w wierszu poleceń - nie zapisujemy ścieżki do repozytorium.
// 3D & Motion: kadry z wideo assets/motion/*.mp4 (ffmpeg) → assets/motion/preview/NN.webp i plakaty
// assets/motion/<nazwa>-poster.webp; klatki 16:9 / 9:16 do PDF → private/motion/.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, statSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { shared } from '../content.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 432, H = 540, Q = 72;

// Kolejność pokazu = kolejność w shared.archive.preview (content.js); tu tylko numery plików źródłowych.
const ARCHIVE = shared.archive.preview.map(p => p.from);

async function archive(src) {
  const files = [];
  const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(png|jpe?g)$/i.test(f)) files.push(p); } };
  walk(src);
  const out = join(root, 'assets/archive'), pdf = join(root, 'private/archive');
  mkdirSync(out, { recursive: true }); mkdirSync(pdf, { recursive: true });
  let i = 0;
  for (const no of ARCHIVE) {
    const f = files.find(p => p.split('/').pop().startsWith(`${no}_`));
    if (!f) throw new Error(`brak pliku nr ${no} w ${src}`);
    const n = String(++i).padStart(2, '0');
    await sharp(f).resize(W, H, { fit: 'inside' }).webp({ quality: Q }).toFile(join(out, `${n}.webp`));
    await sharp(f).resize({ width: 1080, withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 84, mozjpeg: true }).toFile(join(pdf, `${n}.jpg`));
  }
  console.log(`archiwum: ${i} podglądów → assets/archive/, obrazy do PDF → private/archive/`);
}

const frame = (video, t, file) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '2', file]);

async function motion() {
  const dir = join(root, 'assets/motion'), prev = join(dir, 'preview'), pdf = join(root, 'private/motion');
  const tmp = mkdtempSync(join(tmpdir(), 'motion-'));
  mkdirSync(prev, { recursive: true }); mkdirSync(pdf, { recursive: true });
  const items = shared.motion.items;
  // Plakaty (pierwsze pół sekundy) i klatki do PDF
  for (const it of items) {
    const v = join(root, it.src), name = it.src.split('/').pop().replace('.mp4', '');
    frame(v, 0.5, join(tmp, 'p.jpg'));
    await sharp(join(tmp, 'p.jpg')).webp({ quality: 78 }).toFile(join(root, it.poster));
    for (const t of it.stills) frame(v, t, join(pdf, `${name}-${t}.jpg`));
  }
  // Podgląd na sferze: na zmianę kadry z każdego wideo, w proporcjach wideo (16:9 / 9:16)
  const rounds = Math.max(...items.map(it => it.stills.length));
  let i = 0;
  for (let r = 0; r < rounds; r++) for (const it of items) {
    const t = it.stills[r];
    if (t == null) continue;
    frame(join(root, it.src), t, join(tmp, 'f.jpg'));
    await sharp(join(tmp, 'f.jpg')).resize(W, H, { fit: 'inside' }).webp({ quality: Q }).toFile(join(prev, `${String(++i).padStart(2, '0')}.webp`));
  }
  rmSync(tmp, { recursive: true, force: true });
  console.log(`3D & Motion: ${items.length} plakaty, ${i} kadrów podglądu → assets/motion/`);
}

const src = process.argv[2];
if (src) await archive(src); else console.log('archiwum pominięte (podaj folder z pracami z Drive jako argument)');
await motion();
