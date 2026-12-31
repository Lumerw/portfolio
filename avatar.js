// Awatar i kółko relacji (render.js → avatar, story): jeden zegar liczy całą choreografię i wpisuje gotowe wartości do
// elementów. Wcześniej robiły to animowane zmienne CSS dziedziczone przez dzieci - Safari odświeża je w dzieciach
// niekonsekwentnie (pasek z napisem rozjeżdżał się z kółkami), dlatego nic tu nie zależy od dziedziczenia.
// Cykl 19,2 s: zdjęcie → rysunek i pasek z napisem → kółka zamieniają się miejscami (relacje) → zdjęcie.
const CYCLE = 19200, TURN = 9600, R = 33, SMALL = .42, D = 52;

// krzywa jak cubic-bezier(x1, y1, x2, y2) w CSS
const bezier = (x1, y1, x2, y2) => x => {
  if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
  const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (at(x1, x2, m) < x) lo = m; else hi = m; }
  return at(y1, y2, (lo + hi) / 2);
};
const easeSay = bezier(.65, 0, .2, 1), easeSwap = bezier(.6, 0, .2, 1), easeCoin = bezier(.65, 0, .35, 1), easeOrb = bezier(.42, 0, .58, 1);
// 0 → 1 między a i b, z powrotem do 0 między c i d (w % cyklu)
const hump = (p, a, b, c, d, ease) => (p < c ? ease((p - a) / (b - a)) : 1 - ease((p - c) / (d - c)));
const sway = (t, ms) => { const q = t / ms % 2; return easeOrb(q < 1 ? q : 2 - q); };   // tam i z powrotem

export function poseAt(t) {
  const p = t % CYCLE / CYCLE * 100, swap = hump(p, 65.5, 72.5, 92.5, 99.5, easeSwap);
  const a = (-152 + 36 * sway(t, 7200)) * Math.PI / 180, r = R * (.95 + .12 * sway(t, 4800)), turn = a + swap * Math.PI;
  const half = r * (.5 + .3 * Math.sin(swap * Math.PI));   // w połowie zamiany kółka są dalej od siebie, więc się mijają
  const mx = r / 2 * Math.cos(a), my = r / 2 * Math.sin(a), hx = half * Math.cos(turn), hy = half * Math.sin(turn);
  return {
    say: hump(p, 29, 34.5, 60, 65, easeSay), swap,
    coin: 180 * easeCoin((p - 25) / 5) + 180 * easeCoin((p - 74) / 5),
    hue: t / TURN * 360 % 360,
    avatar: [mx - hx, my - hy, 1 - (1 - SMALL) * swap], story: [mx + hx, my + hy, SMALL + (1 - SMALL) * swap],
  };
}

export function initAvatar(app, { reduce = () => false } = {}) {
  const top = app.querySelector('.hero__top--story');
  if (!top) return null;
  const q = s => top.querySelector(s);
  const avatar = q('.avatar'), story = q('.story'), coin = q('.avatar__coin'), photo = q('.avatar__face--photo'), drawing = q('.avatar__face--drawing');
  const ring = q('.avatar__ring'), halo = q('.avatar__halo'), glow = q('.avatar__halo i'), pill = q('.avatar__pill'), say = q('.avatar__say'), sRing = q('.story__ring'), sHalo = q('.story__halo');
  const px = v => `${v.toFixed(2)}px`, move = ([x, y, s]) => `translate(${px(x)}, ${px(y)}) scale(${s.toFixed(4)})`;
  let full = 0;   // szerokość całego paska: napis + pola (zmienia się z językiem i czcionką)
  const measure = () => { full = say.offsetLeft + say.offsetWidth + D / 2; };

  function draw(t) {
    const p = poseAt(t), sA = p.avatar[2], sS = p.story[2], grow = (full - D) * p.say, big = p.swap < .5;
    const rainbow = `conic-gradient(from ${p.hue.toFixed(1)}deg, var(--rainbow-stops))`;
    // z przodu zawsze mniejsze kółko
    avatar.style.transform = move(p.avatar); avatar.style.zIndex = big ? 2 : 3;
    story.style.transform = move(p.story); story.style.zIndex = big ? 3 : 2;
    story.classList.toggle('is-big', !big);
    // odstęp w kolorze tła między kółkami: 3,5 px niezależnie od skali
    avatar.style.boxShadow = `0 0 0 ${px(3.5 / sA * p.swap)} var(--paper)`;
    story.style.boxShadow = `0 0 0 ${px(3.5 / sS)} var(--paper)`;
    coin.style.transform = `rotateY(${p.coin.toFixed(2)}deg)`;
    const back = p.coin > 90 && p.coin < 270;
    photo.style.visibility = back ? 'hidden' : 'visible'; drawing.style.visibility = back ? 'visible' : 'hidden';
    // pasek rośnie szerokością; złożony to dokładnie koło pod monetą
    pill.style.width = px(D + grow); ring.style.width = px(D + 4 + grow); glow.style.width = px(D + 6 + grow);
    pill.style.pointerEvents = p.say > .5 ? 'auto' : 'none';
    say.style.opacity = Math.max(0, p.say * 2.5 - 1.5).toFixed(3);
    // świeci tylko większe kółko
    ring.style.background = glow.style.background = sRing.style.background = sHalo.style.background = rainbow;
    ring.style.opacity = (1 - p.swap).toFixed(3); halo.style.opacity = (.6 - .6 * p.swap).toFixed(3);
    sRing.style.opacity = p.swap.toFixed(3); sHalo.style.opacity = (.6 * p.swap).toFixed(3);
    sRing.style.inset = px(-2 / sS); sHalo.style.inset = px(-3 / sS);
  }

  let t = 0, last = 0, raf = 0, seen = true, over = false, held = false;
  // kursor na kółku relacji albo otwarty popup: wszystko staje, żeby nie uciekało spod kliknięcia
  const stop = () => held || over || !!document.querySelector('.st[open]');
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    if (stop()) return;
    t += dt; draw(t);
  }
  function sync() {
    cancelAnimationFrame(raf); raf = last = 0;
    if (reduce()) { t = 0; draw(0); } else if (seen && !held) raf = requestAnimationFrame(frame);
  }
  story.addEventListener('pointerenter', e => { over = e.pointerType === 'mouse'; });
  story.addEventListener('pointerleave', () => { over = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { rootMargin: '40px' }).observe(top);
  new ResizeObserver(() => { measure(); draw(t); }).observe(say);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
  measure(); draw(0); sync();
  // hold(ms): zatrzymany kadr do testów, hold(null) puszcza dalej
  return { hold(ms) { held = ms !== null; if (held) { t = ms; draw(t); } sync(); } };
}
