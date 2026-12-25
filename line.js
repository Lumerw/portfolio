// Animacja linii w sekcji „Jak pracuję” (desktop, po prawej, na miejscu sfery). Pionowa kreska składa się w krzywą
// Peano: każdy odcinek zamienia się w 9 mniejszych, trzy razy (9 → 81 → 729), i z powrotem w kreskę - pętla 16 s.
// Od pomysłu, przez testowanie, do wdrożenia. Po linii biegnie tęczowe światło (kolory --rainbow ze strony).
// Składanie to jeden parametr na poziom: kąt od 0° (prosta) do 90° (pełny wzór). Canvas 2D, bez bibliotek i plików;
// rysuje tylko, gdy sekcja jest aktywna (main.js: play / pause). Ograniczony ruch: jeden nieruchomy kadr.

const LOOP = 16, LAPS = 8, WINDOW = .45;               // pętla (s), okrążenia światła na pętlę, długość światła (część linii)
const DIR = [0, 1, 0, -1, -2, -1, 0, 1, 0];            // kierunki 9 odcinków wzoru, w wielokrotnościach kąta składania
const RAMP = ['#F06CFF', '#FF4D6D', '#FF9F43', '#F2D64B', '#6FDD8B', '#35D0D6', '#4FA3FF', '#7C6CFF']
  .map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const PER = [0, 28, 9, 4];                             // próbek na wierzchołek przy wygładzaniu, wg poziomu
const clamp = x => Math.min(1, Math.max(0, x));
const ease = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };

// Oś czasu: poziom, kąty (0-1) trzech poziomów i zaokrąglenie rogów r (0 = łamana, 1 = pełne łuki)
function at(t) {
  if (t < 2.95) return { n: 1, a: [ease(t, .9, 2.1)], r: 1 - ease(t, 2.6, 2.95) };
  if (t < 4.95) return { n: 2, a: [1, ease(t, 2.95, 4.05)], r: ease(t, 2.95, 3.35) * (1 - ease(t, 4.6, 4.95)) };
  if (t < 11.1) return { n: 3, a: [1, 1, ease(t, 4.95, 6) * (1 - ease(t, 10.2, 11.1))], r: ease(t, 4.95, 5.35) * (1 - ease(t, 10.75, 11.1)) };
  if (t < 12.4) return { n: 2, a: [1, 1 - ease(t, 11.15, 12.35)], r: ease(t, 11.1, 11.5) * (1 - ease(t, 12, 12.4)) };
  return { n: 1, a: [1 - ease(t, 12.5, 14)], r: ease(t, 12.4, 12.85) };
}

export function initLine(canvas, { reduce = false } = {}) {
  const ctx = canvas.getContext('2d'), glow = document.createElement('canvas'), gx = glow.getContext('2d'), haze = document.createElement('canvas'), hx = haze.getContext('2d');
  const V = new Float32Array(2 * 731), S = new Float32Array(2 * 731 * PER[3] + 64);   // wierzchołki, próbki wygładzonej linii
  let size = 0, dpr = 1, raf = 0, last = 0, clock = 0, tone = null, toneAt = 0;

  // Kolory z CSS (.stage__line), odświeżane co pół sekundy - przełączenie trybu ciemnego łapie się w locie
  function tones(now) {
    if (tone && now - toneAt < 500) return;
    const cs = getComputedStyle(canvas);
    toneAt = now;
    tone = { line: cs.getPropertyValue('--line').trim(), help: cs.getPropertyValue('--help').trim(), glow: Number(cs.getPropertyValue('--glow')) || .4 };
    tone.rgb = [1, 3, 5].map(i => parseInt(tone.line.slice(i, i + 2), 16));
  }
  function fit() {
    dpr = Math.min(2, devicePixelRatio || 1);
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * dpr);
    glow.width = glow.height = Math.max(1, Math.round(size / 6));      // poświata blisko linii
    haze.width = haze.height = Math.max(1, Math.round(size / 20));     // szeroka, prawie przezroczysta mgiełka
  }

  // Wierzchołki: suma odcinków o kierunku = suma (cyfra × kąt) po poziomach, potem obrót i skala tak, żeby końce
  // stały zawsze w tym samym miejscu (góra i dół kadru)
  function build({ n, a, r }) {
    const count = 9 ** n, k = a.map(x => x * Math.PI / 2);
    let x = 0, y = 0;
    V[0] = V[1] = 0;
    for (let i = 0; i < count; i++) {
      let h = 0, q = i;
      for (let l = n - 1; l >= 0; l--) { h += DIR[q % 9] * k[l]; q = (q / 9) | 0; }
      x -= Math.sin(h); y += Math.cos(h);
      V[2 * i + 2] = x; V[2 * i + 3] = y;
    }
    const d = x * x + y * y, c = y / d, s = x / d, H = size * .86, cx = size / 2, top = size * .07;
    for (let i = 0; i <= count; i++) {
      const px = V[2 * i], py = V[2 * i + 1];
      V[2 * i] = cx + (px * c - py * s) * H; V[2 * i + 1] = top + (px * s + py * c) * H;
    }
    // Wygładzenie: w każdym rogu łuk (krzywa kwadratowa) między punktami w połowie sąsiednich odcinków
    const per = PER[n]; let m = 0;
    const put = (px, py) => { S[2 * m] = px; S[2 * m + 1] = py; m++; };
    put(V[0], V[1]);
    for (let i = 1; i < count; i++) {
      const X = V[2 * i], Y = V[2 * i + 1], h = r / 2;
      const ax = X + (V[2 * i - 2] - X) * h, ay = Y + (V[2 * i - 1] - Y) * h, bx = X + (V[2 * i + 2] - X) * h, by = Y + (V[2 * i + 3] - Y) * h;
      for (let j = 0; j < per; j++) { const u = j / (per - 1), w = 1 - u; put(w * w * ax + 2 * w * u * X + u * u * bx, w * w * ay + 2 * w * u * Y + u * u * by); }
    }
    put(V[2 * count], V[2 * count + 1]);
    return { count, m };
  }
  const trace = (c, i0, i1) => { c.moveTo(S[2 * i0], S[2 * i0 + 1]); for (let i = i0 + 1; i <= i1; i++) c.lineTo(S[2 * i], S[2 * i + 1]); };

  function draw(t, now) {
    tones(now);
    const st = at(t), { count, m } = build(st);
    const w = Math.max(1.4, size * (st.n === 3 ? .0036 : .0054));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    gx.setTransform(glow.width / size, 0, 0, glow.height / size, 0, 0);
    gx.clearRect(0, 0, size, size);

    // Pomocnicza łamana z węzłami - jak uchwyty krzywych w programie graficznym
    ctx.strokeStyle = ctx.fillStyle = tone.help;
    ctx.lineWidth = .5;
    ctx.globalAlpha = st.n === 3 ? .35 : .7;
    ctx.beginPath();
    ctx.moveTo(V[0], V[1]);
    for (let i = 1; i <= count; i++) ctx.lineTo(V[2 * i], V[2 * i + 1]);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.lineJoin = gx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = tone.line;
    ctx.lineWidth = w;
    ctx.beginPath(); trace(ctx, 0, m - 1); ctx.stroke();

    // Światło: krótkie kawałki linii w kolejnych kolorach, na końcach przechodzą w kolor linii; pod spodem poświata
    const start = (.44 - LAPS * t / LOOP) % 1 + 1, parts = 72;
    ctx.lineCap = 'butt';
    gx.lineCap = 'round';
    gx.lineWidth = size * (st.n === 3 ? .009 : .013);
    for (let b = 0; b < parts; b++) {
      const v = (b + .5) / parts, f = clamp(Math.min(v / .14, (1 - v) / .22)), p = v * (RAMP.length - 1), i = Math.min(RAMP.length - 2, p | 0);
      const rgb = RAMP[i].map((x, k) => x + (RAMP[i + 1][k] - x) * (p - i));
      ctx.strokeStyle = `rgb(${rgb.map((x, k) => Math.round(tone.rgb[k] + (x - tone.rgb[k]) * f))})`;
      gx.strokeStyle = `rgba(${rgb.map(Math.round)},${f.toFixed(3)})`;
      const u0 = (start + WINDOW * b / parts) % 1, u1 = u0 + WINDOW / parts;
      for (const [lo, hi] of u1 > 1 ? [[u0, 1], [0, u1 - 1]] : [[u0, u1]]) {
        const i0 = Math.floor(lo * (m - 1)), i1 = Math.min(m - 1, Math.ceil(hi * (m - 1)) + 1);
        ctx.beginPath(); trace(ctx, i0, i1); ctx.stroke();
        gx.beginPath(); trace(gx, i0, i1); gx.stroke();
      }
    }
    // poświata: mały obraz powiększony = darmowe rozmycie (bez filtrów, których Safari w canvas nie ma)
    hx.clearRect(0, 0, haze.width, haze.height);
    hx.imageSmoothingQuality = ctx.imageSmoothingQuality = 'high';
    hx.drawImage(glow, 0, 0, haze.width, haze.height);
    ctx.globalCompositeOperation = 'destination-over';
    ctx.globalAlpha = tone.glow * .6;
    ctx.drawImage(glow, 0, 0, size, size);
    ctx.globalAlpha = tone.glow;
    ctx.drawImage(haze, 0, 0, size, size);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    ctx.fillStyle = tone.help;
    ctx.globalAlpha = st.n === 3 ? .5 : 1;
    const dot = st.n === 3 ? .9 : 1.5;
    ctx.beginPath();
    for (let i = 0; i <= count; i++) ctx.rect(V[2 * i] - dot / 2, V[2 * i + 1] - dot / 2, dot, dot);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const frame = now => {
    raf = 0;
    if (canvas.clientWidth && canvas.clientWidth !== size) fit();
    if (last) clock = (clock + Math.min(.05, (now - last) / 1000)) % LOOP;   // po powrocie do karty bez przeskoku
    last = now;
    if (size) draw(clock, now);
    raf = requestAnimationFrame(frame);
  };
  const still = () => { if (canvas.clientWidth) { fit(); tone = null; draw(4.3, performance.now()); } };
  return {
    play() { if (reduce) { still(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(frame); } },
    pause() { cancelAnimationFrame(raf); raf = 0; },
    seek(t) { clock = t; if (canvas.clientWidth) { fit(); tone = null; draw(t, performance.now()); } },   // podgląd kadru w testach
  };
}
