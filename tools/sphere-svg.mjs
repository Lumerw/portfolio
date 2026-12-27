// Kula z kropek do PDF-ów (portfolio, CV) - ta sama co na stronie (points.js): spirala w równych odstępach, z przodu
// kropki większe i ciemniejsze, przez środek pasek światła (light.js). Kolor kropek = kolor tekstu (tryb ciemny też).
import { hue } from '../light.js';

export function sphere(r, style, { n = Math.round(r * r / 170), light = [.74, .13], small = false, dot = 1 } = {}) {
  const rx = -14 * Math.PI / 180, ry = 18 * Math.PI / 180, u = r / 420;
  const dots = Array.from({ length: n }, (_, i) => {
    const y = -1 + 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), g = i * Math.PI * (3 - Math.sqrt(5)), x = Math.cos(g) * q, z = Math.sin(g) * q;
    const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry), y2 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    const f = (z2 + 1) / 2, d = (i / n - light[0]) / light[1], lit = d > 0 && d < 1;
    if (small && f < .3 && !lit) return '';   // lekki PDF: bez najbledszych kropek z tyłu kuli
    return `<circle cx="${(x1 * r).toFixed(1)}" cy="${(y2 * r).toFixed(1)}" r="${((1.1 + 1.3 * f) * Math.sqrt(u) * dot).toFixed(2)}" fill="${lit ? `rgb(${hue(d).map(Math.round)})` : 'currentColor'}" fill-opacity="${Math.min(1, .14 + .56 * f * f + (lit ? .2 : 0)).toFixed(small ? 1 : 2)}"/>`;
  }).join('');
  return `<svg class="sphere" viewBox="${-r} ${-r} ${2 * r} ${2 * r}" style="${style};width:${2 * r}px;height:${2 * r}px" aria-hidden="true">${dots}</svg>`;
}
