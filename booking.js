// Kalendarz rezerwacji w panelu #rozmowa - darmowe API Cal.com (v2), prosto z przeglądarki:
// bez serwera i bez klucza API (wolne terminy i tworzenie rezerwacji są publiczne, CORS dla każdej strony).
//   GET  /v2/slots     (cal-api-version 2024-09-04)  - wolne terminy na 4 tygodnie, w strefie odwiedzającego
//   POST /v2/bookings  (cal-api-version 2024-08-13)  - rezerwacja: imię, e-mail, strefa, opcjonalna notatka
// Cal.com sam wysyła potwierdzenie z linkiem do spotkania i wpisuje je do kalendarza właściciela.
// Kroki: dzień (siatka tygodni pn-nd) → godzina → formularz w miejscu listy godzin → potwierdzenie.
// main.js ładuje ten moduł przy pierwszym otwarciu panelu. Teksty: pl/en.booking w content.js.

const API = 'https://api.cal.com/v2';
const WEEKS = 4;
const DAY = 864e5;
const FRESH = 60e3;   // wolne terminy pobrane przy najechaniu na przycisk są aktualne przez minutę

// Wspólna pamięć zapytań o terminy: warm() zaczyna pobieranie, zanim panel się otworzy (najechanie, fokus, dotyk),
// load() bierze gotową odpowiedź albo dołącza do trwającego zapytania zamiast wysyłać drugie.
const cache = new Map();
const fetchSlots = (url, fresh) => {
  const hit = cache.get(url);
  if (hit && (!fresh || Date.now() - hit.at < FRESH)) return hit.promise;
  const promise = fetch(url, { headers: { 'cal-api-version': '2024-09-04' } })
    .then(async res => ({ ok: res.ok, status: res.status, json: await res.json() }));
  promise.catch(() => cache.delete(url));
  cache.set(url, { at: Date.now(), promise });
  return promise;
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const button = (cls, text, pressed, onClick) => {
  const b = el('button', cls, text);
  b.type = 'button';
  if (pressed != null) b.setAttribute('aria-pressed', String(pressed));
  b.addEventListener('click', onClick);
  return b;
};
const group = (cls, label) => {
  const g = el('div', cls);
  g.setAttribute('role', 'group');
  g.setAttribute('aria-label', label);
  return g;
};

// Siatka zaczyna się w poniedziałek bieżącego tygodnia (południe - bez kłopotów ze zmianą czasu)
const gridStart = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Warsaw';
const eventsOf = root => (root.dataset.events || '').split(',').filter(Boolean)
  .map(x => { const [slug, m] = x.split(':'); return { slug, minutes: Number(m) || 30 }; });
const slotsUrl = (user, slug, tz) => {
  const end = new Date(gridStart().getTime() + (WEEKS * 7 - 1) * DAY);
  return `${API}/slots?${new URLSearchParams({ username: user, eventTypeSlug: slug, start: ymd(new Date()), end: ymd(end), timeZone: tz })}`;
};

export function warm(root) {
  const ev = eventsOf(root)[0];
  if (ev) fetchSlots(slotsUrl(root.dataset.user, ev.slug, zone()), true).catch(() => {});
}

export function initBooking(root, { lang, copy, email, calendly = '' }) {
  const ui = root.querySelector('[data-booking-ui]');
  const user = root.dataset.user;
  const inline = 'inline' in root.dataset;   // kalendarz w sekcji Kontakt: własne id pól, strona nie przewija się sama
  // „30min:30,15min:15” → [{ slug, minutes }], pierwszy domyślny
  const events = eventsOf(root);
  const tz = zone();
  let fmtTime, fmtDate, fmtDay, fmtFull, fmtMonth, fmtWeekday;
  const formats = () => {
    const f = o => new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', o);
    fmtTime = f({ hour: '2-digit', minute: '2-digit' });
    fmtDate = fmtDay = f({ weekday: 'long', day: 'numeric', month: 'long' });
    fmtFull = f({ weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    fmtMonth = f({ month: 'long' });
    fmtWeekday = f({ weekday: 'short' });
  };
  formats();
  let ev = events[0], slots = {}, day = null, slot = null, seq = 0;
  const tzOut = root.querySelector('[data-book-tz]');
  if (tzOut) tzOut.textContent = tz;

  const mailLink = () => Object.assign(el('a', 'link-u', email), { href: `mailto:${email}` });
  const status = (text, withMail = false) => {
    const p = el('p', 'book__status t-text');
    p.append(text);
    if (withMail) p.append(' ', mailLink());
    return p;
  };

  const start = gridStart();
  const at = i => new Date(start.getTime() + i * DAY);

  async function load() {
    const my = ++seq;
    slots = {}; day = null; slot = null;
    render(true);
    try {
      const { ok, status: code, json } = await fetchSlots(slotsUrl(user, ev.slug, tz), true);
      if (my !== seq) return;                       // w międzyczasie zmieniono długość rozmowy
      if (!ok || json.status !== 'success') throw new Error(code);
      cache.delete(slotsUrl(user, ev.slug, tz));    // następne otwarcie panelu pobiera świeże terminy
      slots = Object.fromEntries(Object.entries(json.data || {})
        .map(([d, list]) => [d, list.map(x => (typeof x === 'string' ? x : x.start)).filter(Boolean)])
        .filter(([, list]) => list.length));
      day = inline ? null : Object.keys(slots).sort()[0] ?? null;   // kreator: dzień wybiera odwiedzający
      render();
    } catch {
      if (my !== seq) return;
      // Cal.com nie odpowiada / brak typu spotkania - zapasowo strona rezerwacji Cal.com i mail
      const st = status(copy.error, true);
      if (calendly) st.append(' · ', Object.assign(el('a', 'link-u', 'Cal.com ↗\uFE0E'), { href: calendly, target: '_blank', rel: 'noopener' }));
      ui.removeAttribute('aria-busy');
      ui.replaceChildren(st);
    }
  }

  // Dzień: siatka 4 tygodni pn-nd, aktywne tylko dni z wolnymi terminami. Podczas wczytywania ten sam układ
  // od razu, z przyszłymi dniami jako pustymi polami, przez które po skosie przechodzi fala („sprawdzam dzień po dniu”).
  function calendar(loading) {
    const cal = group('book__cal', copy.day);
    for (let i = 0; i < 7; i++) cal.append(el('span', 'book__wd t-meta', fmtWeekday.format(at(i)).replace('.', '')));
    const today = ymd(new Date());
    for (let i = 0; i < WEEKS * 7; i++) {
      const d = at(i), key = ymd(d);
      if (loading && key >= today) {
        const ghost = el('span', 'book__date is-ghost', String(d.getDate()));
        ghost.style.setProperty('--i', Math.floor(i / 7) + (i % 7));
        ghost.setAttribute('aria-hidden', 'true');
        cal.append(ghost);
      } else if (slots[key]) {
        const b = button('book__date', String(d.getDate()), key === day, () => { day = key; slot = null; render(); });
        b.setAttribute('aria-label', fmtDate.format(d));
        cal.append(b);
      } else {
        const off = el('span', `book__date is-off${key === today ? ' is-today' : ''}`, String(d.getDate()));
        off.setAttribute('aria-hidden', 'true');
        cal.append(off);
      }
    }
    return cal;
  }

  /* Kreator w sekcji Kontakt: po jednym kroku - dzień → godzina → dane. Strzałka cofa o krok. */
  let shown = -1;
  function steps(loading) {
    if (!loading && !Object.keys(slots).length) { ui.removeAttribute('aria-busy'); ui.replaceChildren(status(copy.empty, true)); return; }
    const at3 = slot ? 2 : day ? 1 : 0, box = el('div', `cal__step${at3 < shown ? ' is-back' : ''}`), bar = el('div', 'cal__bar');
    if (at3) {
      const back = button('cal__back', '←\uFE0E', null, () => { if (slot) slot = null; else day = null; render(); });
      back.setAttribute('aria-label', copy.back);
      bar.append(back);
    }
    const name = el('p', 'cal__name t-text', copy.steps[at3]);
    name.tabIndex = -1;
    if (at3) name.append(el('span', '', ` · ${at3 === 2 ? fmtFull.format(new Date(slot)) : fmtDay.format(new Date(`${day}T12:00:00`))}`));
    bar.append(name);
    box.append(bar);
    if (at3 === 2) box.append(form());
    else if (at3 === 1) {
      const times = group('book__times', copy.time);
      for (const iso of slots[day] || []) times.append(button('book__time', fmtTime.format(new Date(iso)), null, () => { slot = iso; render(); }));
      box.append(times);
    } else box.append(calendar(loading));
    const moved = shown >= 0 && shown !== at3;
    shown = at3;
    root.querySelectorAll('.cal__marks i').forEach((m, i) => m.classList.toggle('is-on', i === at3));
    ui.toggleAttribute('aria-busy', !!loading);
    ui.replaceChildren(box);
    // po zmianie kroku fokus na jego nazwie (czytnik ją odczyta), w formularzu - na pierwszym polu
    if (moved) (at3 === 2 ? box.querySelector('input') : name).focus({ preventScroll: true });
  }
  function render(loading) {
    if (inline) { steps(loading); return; }
    const parts = [];
    // 1. Długość rozmowy (gdy jest więcej niż jeden typ spotkania)
    if (events.length > 1) {
      const lens = group('book__lens', copy.length);
      for (const e of events) lens.append(button('book__len', `${e.minutes} min`, e === ev, () => { if (e !== ev) { ev = e; load(); } }));
      parts.push(el('p', 'book__label t-meta', copy.length), lens);
    }
    if (!loading && !Object.keys(slots).length) { ui.removeAttribute('aria-busy'); ui.replaceChildren(...parts, status(copy.empty, true)); return; }

    const cal = calendar(loading);
    const months = [...new Set([at(0), at(WEEKS * 7 - 1)].map(d => fmtMonth.format(d)))].join(' / ');
    const left = el('div', 'book__col');
    left.append(el('p', 'book__label t-meta', `${copy.day} · ${months}`), cal);

    // 3. Prawa kolumna: godziny wybranego dnia, a po wyborze godziny - w tym samym miejscu formularz
    // (jak w Calendly: wszystko na jednym ekranie, bez przewijania na desktopie)
    const right = el('div', 'book__col book__col--side');
    if (loading) {
      // Prawa kolumna w trakcie: „Godzina · sprawdzam wolne terminy” z kropkami jak u asystenta i puste pola godzin
      const label = el('p', 'book__label book__wait t-meta', `${copy.time} · ${copy.loading}`);
      const dots = el('span', 'agent__typing book__dots');
      dots.append(el('i'), el('i'), el('i'));
      label.append(dots);
      const times = el('div', 'book__times');
      times.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 6; i++) {
        const t = el('span', 'book__time is-ghost');
        t.style.setProperty('--i', i);
        times.append(t);
      }
      right.setAttribute('role', 'status');
      right.append(label, times);
    } else if (slot) {
      right.append(form());
    } else {
      const times = group('book__times', copy.time);
      for (const iso of slots[day] || []) {
        times.append(button('book__time', fmtTime.format(new Date(iso)), false, () => {
          slot = iso; render();
          const name = ui.querySelector('[name="book-name"]');
          name?.focus({ preventScroll: true });
          if (!inline) name?.closest('.book__form')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }));
      }
      right.append(el('p', 'book__label t-meta', `${copy.time} · ${fmtDay.format(new Date(`${day}T12:00:00`))}`), times);
    }
    const pick = el('div', `book__pick${loading ? ' is-loading' : ui.hasAttribute('aria-busy') ? ' is-in' : ''}`);
    pick.append(left, right);
    parts.push(pick);

    ui.replaceChildren(...parts);
    ui.toggleAttribute('aria-busy', !!loading);   // po zamianie - is-in wyżej sprawdza stan z poprzedniego renderu
  }

  function form() {
    const f = el('form', 'book__form');
    // wybrany termin + powrót do listy godzin
    const when = el('div', 'book__when');
    when.append(el('p', 't-text', `${fmtFull.format(new Date(slot))} · ${ev.minutes} min`));
    when.append(button('book__back link-u t-meta', `← ${copy.change}`, null, () => { slot = null; render(); }));
    if (!inline) f.append(when);   // w kreatorze termin stoi w nazwie kroku
    const field = (id, label, type, required) => {
      const l = el('label', 'book__field');
      l.append(el('span', 't-meta', label));
      const i = el(type === 'textarea' ? 'textarea' : 'input');
      i.id = inline ? `cal-${id}` : id;
      i.name = id;
      if (type !== 'textarea') i.type = type;
      i.required = required;
      i.maxLength = type === 'textarea' ? 500 : 120;
      if (type === 'email') i.autocomplete = 'email';
      if (id === 'book-name') i.autocomplete = 'name';
      l.append(i);
      return l;
    };
    f.append(field('book-name', copy.name, 'text', true), field('book-email', copy.email, 'email', true), field('book-note', copy.note, 'textarea', false));
    const actions = el('div', 'book__actions');
    const submit = el('button', 'button button--primary', copy.submit);
    submit.type = 'submit';
    actions.append(submit);
    f.append(actions);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      submit.disabled = true;
      submit.textContent = copy.sending;
      const note = f.elements['book-note'].value.trim();
      const body = {
        start: new Date(slot).toISOString(),
        eventTypeSlug: ev.slug,
        username: user,
        attendee: { name: f.elements['book-name'].value.trim(), email: f.elements['book-email'].value.trim(), timeZone: tz, language: lang },
        ...(note && { bookingFieldsResponses: { notes: note } }),
      };
      try {
        const res = await fetch(`${API}/bookings`, {
          method: 'POST',
          headers: { 'cal-api-version': '2024-08-13', 'content-type': 'application/json' },
          body: JSON.stringify(body),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.status !== 'success') throw Object.assign(new Error(json.error?.message || res.status), { status: res.status });
        const done = el('div', 'book__done');
        done.append(el('p', 'book__status t-text', `${copy.done} ${fmtFull.format(new Date(slot))} (${ev.minutes} min).`), el('p', 't-text t-muted', copy.doneNote));
        root.querySelector('.cal__marks')?.classList.add('is-done');
        ui.replaceChildren(done);
        done.setAttribute('tabindex', '-1');
        done.focus();
      } catch (er) {
        // Powód z Cal.com: zajęty termin (409) → odśwież listę; adres, na który nie da się wysłać maila
        // (np. domena bez skrzynek) → popraw e-mail; reszta → ogólny komunikat z mailem.
        console.warn('Cal.com:', er.message);
        if (er.status === 409) { load().then(() => { const name = ui.querySelector('.cal__name'); if (name) name.textContent = copy.taken; else ui.prepend(status(copy.taken)); }); return; }
        submit.disabled = false;
        submit.textContent = copy.submit;
        f.querySelector('.book__error')?.remove();
        const bad = /e-?mail|deliverab|domain|address/i.test(er.message);
        const err = status(bad ? copy.badEmail : copy.error, !bad);
        err.classList.add('book__error');
        err.setAttribute('role', 'alert');
        if (inline) f.querySelector('.book__actions').before(err); else f.append(err);
      }
    });
    return f;
  }

  load();
  // Zmiana języka w miejscu (lang.js): ten sam krok i wpisane dane, nowe teksty
  const relang = next => {
    ({ lang, copy, email } = next);
    formats();
    if (ui.hasAttribute('aria-busy') || !ui.firstChild || ui.querySelector('.book__done')) return;
    const typed = [...ui.querySelectorAll('input, textarea')].map(x => [x.name, x.value]);
    render();
    for (const [name, value] of typed) { const x = ui.querySelector(`[name="${name}"]`); if (x) x.value = value; }
  };
  return { reload: load, relang };
}
