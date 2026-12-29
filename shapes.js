// Trzy kształty z 225 kropek - „Jak pracuję” (points.js) i relacja „Proces” (story-scenes.js):
// chaotyczna kula → kwadrat z siatki → trójkąt, który obraca się skokami jak zegar. forms[n](k, t w sekundach).
import { BEAT } from './light.js';

export const M = 225, PHASE = BEAT / 1000;              // 225 kropek (kwadrat 15 × 15); każdy kształt 2,4 s
const TAU = Math.PI * 2, TICK = PHASE / 2;              // skok trójkąta o 30° co 1,2 s
const SWEEP = 2 * PHASE;                                // światło przechodzi przez kształt w 4,8 s
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// Trzy kształty w jednostkach średnicy kuli, środek w (0, 0). Kropki ponumerowane wierszami od góry, od lewej, więc przy
// zmianie kształtu każda ma blisko.
const chaos = [], tri = [];
for (let k = 0; k < M; k++) {
  const a = hash(k + 900) * TAU, c = 2 * hash(k + 1300) - 1, r = .5 * Math.cbrt(hash(k + 1700)), q = Math.sqrt(1 - c * c);
  chaos.push([Math.cos(a) * q * r, c * r, Math.sin(a) * q * r, hash(k + 2100)]);
}
chaos.sort((p, q) => p[1] - q[1]);
for (let j = 0; j < 15; j++) chaos.splice(j * 15, 15, ...chaos.slice(j * 15, j * 15 + 15).sort((p, q) => p[0] - q[0]));
for (let row = 0, g = .82 / 19; row < 20; row++) for (let i = 0; i <= row; i++) tri.push([(i - row / 2) * g, (row - 38 / 3) * g * .866]);
// [x, y, wielkość kropki, krycie, miejsce w świetle (0-1) albo -1]
const band = (v, at, width) => { const d = ((at - v) % 1 + 1) % 1 / width; return d < 1 ? d : -1; };
export const forms = [
  (k, t) => {   // kula: losowe punkty w objętości, wolny obrót i każdy trochę błądzi po swojemu
    const [x, y, z, n] = chaos[k], a = t * .35, w1 = .018 * Math.sin(t * (.6 + n) + n * 40), w2 = .018 * Math.cos(t * (.5 + n * .8) + n * 70);
    const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a), f = z1 + .5;
    return [x1 + w1, y + w2, .75 + .7 * f, .3 + .6 * f, band(n, t / SWEEP, .16)];
  },
  (k, t) => {   // kwadrat: siatka stoi, od środka rozchodzi się spokojna fala wielkości kropek
    const i = k % 15 - 7, j = (k / 15 | 0) - 7, w = Math.sin(t * TAU / 2.4 - Math.hypot(i, j) * .75);
    return [i * .046, j * .046, 1 + .38 * w, .72 + .2 * w, band((i + j + 14) / 28, t / SWEEP, .3)];
  },
  (k, t) => {   // trójkąt: skok o 30° i chwila spokoju, zgodnie ze wskazówkami zegara
    const p = tri[k]; if (!p) return [0, 0, 0, 0, -1];
    const n = ((t - 2 * PHASE) % (3 * PHASE) + 3 * PHASE) % (3 * PHASE) / TICK, a = (Math.floor(n) + smooth((n % 1) / .45)) * Math.PI / 6, c = Math.cos(a), q = Math.sin(a);
    return [p[0] * c - p[1] * q, p[0] * q + p[1] * c, 1, .82, band(Math.atan2(p[0], -p[1]) / TAU + .5, t / SWEEP, .3)];
  },
];
