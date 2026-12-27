// Jedno światło na całej stronie: te same kolory co --rainbow w styles.css (awatar, przycisk asystenta), tu dla canvas
// (points.js, dots.js). Zamknięta pętla - ostatni kolor przechodzi w pierwszy.
export const RAMP = ['#F06CFF', '#FF4D6D', '#FF9F43', '#F2D64B', '#6FDD8B', '#35D0D6', '#4FA3FF', '#7C6CFF']
  .map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
// Kolor w miejscu v (0-1) pętli
export function hue(v) {
  const p = ((v % 1) + 1) % 1 * RAMP.length, i = p | 0, a = RAMP[i], b = RAMP[(i + 1) % RAMP.length], f = p - i;
  return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * f);
}
export const BEAT = 2400;   // wspólne tempo (ms): pętle animacji to jego wielokrotności

// Przejście między kształtami w „Jak pracuję”: 1,5 s. n - kolejność kropki: 0 rusza i dolatuje pierwsza, 1 ostatnia.
// Wspólne dla kształtów (points.js) i światła na osi kroków (rail.js), żeby jedno i drugie było tym samym ruchem.
export const morph = (sec, n) => { const t = Math.min(1, Math.max(0, sec / 1.5 * 1.35 - n * .35)); return t * t * t * (t * (t * 6 - 15) + 10); };
