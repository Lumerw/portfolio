# Portfolio — one-pager + PDF

Strona: czysty HTML / CSS / vanilla JS, bez frameworka i bundlera. Node służy tylko do narzędzi (podgląd, PDF, QR, obrazy, audyt).
Źródło prawdy dla projektu: `BRIEF.md` (trzymany lokalnie, poza repozytorium).

## Szybki start

```bash
npm install
npm run dev        # http://localhost:8080 — index.html renderowany z content.js przy każdym odświeżeniu
```

| Polecenie | Co robi |
|---|---|
| `npm run dev` | serwer podglądu; zmiany w `content.js` widać po odświeżeniu |
| `npm run build` | wpisuje polską treść z `content.js` do `index.html` (strona działa bez JS, szybciej się ładuje). **Przed wdrożeniem.** |
| `npm run images` | AVIF/WebP/JPG 640/1280/1920 z obrazów `.jpg`/`.png` wpisanych w `content.js`; portret od razu w duotonie |
| `npm run pdf` | PDF do pobrania (do `pdf/`, poza repozytorium), po 4 na język: `Wojciech-Lumer-Portfolio-<PL|EN>.pdf` (16:9, jasny), `-dark.pdf` (16:9, ciemny), `-9x16.pdf` i `-9x16-dark.pdf` (telefon); własny szablon `tools/pdf.css`, kadry projektów zrzucane z paneli strony do `private/pdf/`; sprawdza 5 stron, kadr i rozmiar < 8 MB |
| `npm run publish-pdf` | wysyła PDF-y z `pdf/` do GitHub Releases (tag `pdf`) i uruchamia publikację strony - na lumerw.com mają te same adresy co wcześniej |
| `npm run dist` | strona do publikacji w `_site/`: kopia plików strony ze zminifikowanym JS i CSS (robi to GitHub Actions) |
| `npm run covers` | plansze marek na stronę (`cover-4x5/16x9/9x16.webp` dla projektów z polem `cover`) i obrazy case study do PDF A4 (`01-03.jpg` ze zrzutów i planszy); potem `npm run images` |
| `npm run cv` | CV na jedną stronę 1080 × 1080 (PL i EN) do wysyłania → `private/` (poza repozytorium); projekty, doświadczenie, kompetencje, narzędzia, kontakt z Calendly i QR |
| `npm run deck` | `Wojciech-Lumer-Portfolio-1080-PL.pdf` i `-EN.pdf`: karuzela 1080 × 1080 na LinkedIn / Instagram (8 slajdów, klikalny spis i linki); sprawdza liczbę stron, kadr i linki |
| `npm run previews -- <folder z pracami>` | podglądy na sferze dla „Archiwum prac” (`assets/archive/NN.webp`, wybór w `shared.archive.preview`) i „3D & Motion” (4-sekundowe klipy z `assets/motion/*.mp4` → `assets/motion/sphere/`, plakaty), plus obrazy do PDF w `private/archive/`, `private/motion/` (poza repozytorium). Bez folderu - tylko część 3D |
| `npm run og` | `assets/og-pl.jpg`, `assets/og-en.jpg` 1200×630 (podgląd linku na LinkedInie, w komunikatorach i mailu); puścić po każdej zmianie hasła |
| `npm run assets` | symbole, favicony i wektorowe placeholdery |
| `npm run audit` | Lighthouse (telefon + desktop) i lista kontrolna z briefu (sekcja 10), w tym zero zewnętrznych żądań z otwartym `#loom` i `#teraz`. Testy akceptacyjne planszy teraz: `npm run check-reel` |
| `npm run check-reel` | testy akceptacyjne planszy animowanej teraz (ok. 2 min, port 8601): klatki PL/EN w 12 kadrach 4:5, szew i matematyka pętli 15 s, format panelu, bramka, PL/EN, przełącznik pauzy, ograniczony ruch, błyski, budżet DOM, sieć, bez JS, tryb ciemny; zrzuty błędów w `/private/tmp/claude-501/reel-qa/check/`. Wybrane grupy: `-- --only=visual,gate --lang=pl` |
| `npm run check-agent` | testy asystenta AI bez sieci: tryb lokalny (PL/EN) i Worker z podstawionym Claude API |
| `npm run shots -- index.html` | zrzuty 375 / 768 / 1440 px do `screenshots/` |

`specimen.html` to strona robocza z tokenami, siatką i symbolami (klawisz G = siatka). Nie jest częścią portfolio (`noindex`).

## Układ

- **Strona główna (przewija się normalnie):** na samej górze PL/EN (lewo) i przełącznik trybu (prawo), bez paska nawigacji → hero: awatar-moneta z trzema zmieniającymi się ikonami kreską (klik w ikony → brandbook), imię z ikoną LinkedIn, hasło, akapit, przycisk „kontakt” (przewija do kontaktu), karuzela logo firm w jednej linii z przyciskiem (50% krycia) → sekcja **Portfolio** (projekty, archiwum prac na Google Drive - `shared.drive`, PDF; brandbook z ikon obok awatara) → **Jak pracuję** (3 kroki na linii 1 px z kółkami, które zapełniają się tuszem przy przewijaniu; `pl/en.process`) → **Rekomendacje** z LinkedIna (karuzela w pętli bez końca, jedzie cały czas; skrócone fragmenty po polsku i angielsku, zdjęcie z LinkedIna (za zgodą, `assets/recs/`, 96 × 96, czarno-białe) albo kółko z inicjałami; `shared.recommendations`) → sekcja **Kontakt** (mail, „umów rozmowę” z ikoną kalendarza → Calendly i obok „zapytaj asystenta AI” → panel asystenta) → pasek na samym dole: profile (Instagram, LinkedIn, Facebook, GitHub, Behance) po lewej, © pod sferą. Na desktopie kontakt ma wysokość ekranu minus pasek - na końcu strony stoi na wysokości środka sfery. Odstęp między sekcjami: desktop 96 px, telefon 128 px - na telefonie i tablecie czarny blok, na desktopie trzecia sekcja w kolumnie jak hero i portfolio. Tytuły sekcji mają tę samą wielkość co hasło w hero (`.section-title`). Na desktopie sekcje zajmują kolumny 1-5, kolumna 6 to stała przerwa, po prawej **sfera** z projektami - przyklejona (sticky) przez całą stronę.
- **Relacje** (`shared.stories`, `story.js`): małe kółko krąży przy awatarze i na 4 s zamienia się z nim miejscem; klik otwiera popup z trzema scenami HTML (`story-scenes.js`; 16:9, telefon 9:16): Portfolio (15 s), Proces (10 s), Kontakt (8 s), każda z przyciskiem do swojej sekcji. Loga narzędzi w `tool-icons.js` (Simple Icons, CC0). Teksty: `pl/en.stories.scenes`, klipy: `assets/story/`. Zamiast sceny może grać wideo - `shared.stories.items[].src`. Cykl 19,2 s: zdjęcie → rysunek i pasek „Zapytaj mnie o wszystko” → relacje; cały ruch liczy `avatar.js` (jeden zegar, bez dziedziczonych zmiennych CSS - Safari je gubi).
- **Awatar-moneta** (`shared.avatar`, `assets/me/`): zdjęcie co ~4,5 s obraca się na drugą stronę - rysunek kreską; tęczowy pierścień i poświata (wyjątek kolorystyczny marki). Klik → panel asystenta AI (wysuwa się od dołu jak wszystkie panele). Przy ograniczonym ruchu stoi zdjęcie.
- **Sfera** (`sphere()` w `render.js`, `sphere.js`, sekcja „Sfera” w `styles.css`): CSS 3D - 6 południków i 5 równoleżników kreską 1 px, znaki z brandbooka (`shared.icons`) i karty projektów 4:5 w wersjach uproszczonych: teraz - tło, animacja logo i kafelki słuchacz / ekspert (`reel(..., { lite: true })`), loom.studio - gradient reagujący na kursor na całej karcie i figury, reh.ab - nagłówek, taśma słów i płynący gradient (`liveMarkup(p, { lite: true })`, statyczna klatka `cover.card`). Gra tylko karta z przodu; w panelach pełne wersje. Obrót myszką z bezwładnością (karta po przeciągnięciu nie otwiera panelu), powolne samoczynne kręcenie (`AUTO` w `sphere.js`), najechanie / focus na projekcie w indeksie obraca sferę do jego karty, klik w kartę otwiera panel. Bez JS stoi w pozycji startowej; przy ograniczonym ruchu nie kręci się sama.
- **Tryb ciemny:** domyślnie wg systemu, wybór zapamiętany. Grafiki z klasą `mono` (SVG: ikony, sygnety, logo, logo firm, placeholdery) są w nim odwracane — jeśli wgrasz kolorowe logo, zamień je na PNG/JPG albo usuń `mono` w `render.js`. PDF zawsze jasny.
- **Panele wysuwane od dołu:** kliknięcie projektu otwiera `#teraz` / `#loom` / `#rehab`: kadr 4:5 (wideo w pętli, plansza animowana albo grafika interaktywna) i opis projektu - obok kadru na ekranie poziomym, pod nim na telefonie (szczegóły: „Panel projektu”). Działają przez CSS `:target`, więc także bez JS, a każdy projekt ma własny link (np. `…/#loom`). Przycisk „wstecz” zamyka panel. `main.js` dokłada focus w panelu, Esc, nieaktywne tło (`inert`), powrót focusu i sterowanie wideo.
- **Plansza animowana teraz:** 15 s w pętli, sam CSS (sekcja „Reel” w `styles.css`, szablon `reel()` w `render.js`), format 4:5. Plakat (znak wyżej niż środek + „porozmawiajmy tu i teraz” z falką) → „najpierw jesteś słuchaczem” (róż, „?”) → „potem stajesz się ekspertem” (błękit, „!”, słuchacz → ekspert) → społeczność (kropki ról, dwie zmieniają rolę) → rozmowa wideo 1:1 → plakat; ostatnia klatka = pierwsza. Gra tylko w otwartym panelu; bez przycisku pauzy (decyzja właściciela, 20.10.2026), klik w kadr otwiera stronę projektu. Przy ograniczonym ruchu - stała klatka (oba kafelki, tytuł rozmowy, hasło). Kolory i logo z `projects[].brand` / `.logo`; w trybie ciemnym plansza wygląda tak samo.
- **Brandbook:** klik w znak z ikonami otwiera panel `#brandbook` z zasadami marki osobistej: znak (jasny / ciemny, rozmiary), kolory z kontrastem, typografia, symbole i ikony, siatka, ruch, zasady tak / nie. Ikony zmieniają się tak jak w hero; tylko przy otwartym panelu. Wartości kolorów w `shared.brandbook.colors`, teksty w `pl/en.brandbook`, szablon `brandbook()` w `render.js`. Nie trafia do PDF.
- **PDF** ma pełne case study (tekst + obrazy) — na stronie te treści są ukryte (`.print-only`).

## Jak podmienić treść

Wszystko jest w **`content.js`** — layout nie zawiera tekstu. `[nawiasy]` = miejsca do uzupełnienia. **Strona i PDF ich nie pokazują:** pusty wiersz doświadczenia, link profilu, karuzela firm czy ikonka LinkedIn znikają, dopóki nie wpiszesz prawdziwej wartości, a w zdaniu z nawiasem zostaje tylko reszta tekstu. `npm run build` wypisuje pełną listę rzeczy do uzupełnienia.

| Pole | Gdzie się pokazuje |
|---|---|
| `shared.name` | imię nad hasłem (bez roli) |
| `pl/en.hero.role` | rola - tylko w CV, danych dla Google i asystencie (na stronie nad hasłem jest samo imię) |
| `pl/en.hero.title`, `.line` | hasło (h1: „Design is how it works.” / „Design, który działa.”) i akapit pod nim; też okładka PDF i `og.jpg` |
| `shared.calendly` | przycisk „kontakt” → kalendarz Calendly (30 min); też w CV, PDF 1080 i u asystenta |
| `shared.email`, `shared.links` | stopka (profile: Instagram, LinkedIn, Facebook, GitHub, Behance), przycisk „kontakt”, dane dla Google, asystent, PDF; LinkedIn = wiersz „o mnie” w indeksie |
| `shared.siteUrl` | QR w PDF, adresy Open Graph, `canonical`, dane strukturalne, `sitemap.xml` i `robots.txt` — **zmień po podpięciu domeny** |
| `shared.icons` | znaki kreską: trzy miejsca obok awatara i sześć w brandbooku (każde zmienia się we własnym, losowym rytmie 0,5-1,1 s - `ICON_MS` w `main.js`); na sferze ich nie ma (tylko klikalne karty, od 13.12.2026) |
| `shared.avatar` | awatar-moneta w hero: `photo` i `drawing` (koła, WebP 256 px) |
| `shared.clients` | karuzela firm obok „kontakt”: `name` (tekst alternatywny), `logo` (SVG w jednym kolorze #111, przycięty do krawędzi znaku - w trybie ciemnym odwracany), `h` (wysokość w px - napisy ~20, sygnety ~28, żeby znaki ważyły podobnie), `w` = h × proporcje |
| `projects[].logo`, `.sygnet` | logo planszy marki; sygnet / favicon przy zakresie prac i w panelu. `mono: false` = kolorowy asset marki (bez odwracania w trybie ciemnym) |
| `projects[].brand` | opcjonalnie: plansza w stylu marki — `bg` (tło), `aurora` (4 kolory rozmytych gradientów), `speed` (czas animacji). Używana w panelu, dopóki nie ma wideo. Przykład: teraz (assety z teraz.eu) |
| `projects[].video['16x9']`, `['4x5']`, `['9x16']` | wideo w panelu, zawsze w całości (patrz tabela formatów niżej): `src` mp4 bez dźwięku, `poster` kadr. Kolejność: prawdziwe wideo (`src`) > `reel` > plansza statyczna (`cover`) > plansza marki (`brand`) > poster |
| `projects[].live` | grafika interaktywna zamiast wideo (`live.js`): loom.studio - płynny gradient WebGL z hero loom.studio (reaguje na kursor) i trzy figury Bauhausu pływające na sprężynach; reh.ab - hero reh.ab w pętli 21 s ze wszystkimi mikroanimacjami (teksty w `live` przy projekcie). Wstawiana tylko w otwartym panelu, z pauzą |
| `projects[].cover` | plansza statyczna w stylu marki (loom.studio, reh.ab): panel w trzech formatach, zanim powstanie wideo. Generuje `npm run covers` z `tools/covers.mjs` - te same plansze co w PDF 1080 × 1080 |
| `projects[].reel` | `true` = plansza animowana zamiast postera w panelu (teraz). Teksty w `pl/en.projects.<id>.reel` (te same klucze w obu językach; limity znaków i brak długich myślników sprawdza `npm run build`), etykieta pauzy w `ui.reelPause` |
| `projects[].images` | `main` 16:10, `a`, `b` 4:5 — tylko w PDF |
| `pl/en.projects.*` | zakres prac, opis, problem / rozwiązanie / efekt (PDF; limit 120 słów sprawdza build) |
| `pl/en.about` | doświadczenie i narzędzia - CV i asystent (panel „o mnie” jest na razie wyłączony na stronie i w PDF - wiersz „o mnie” prowadzi na LinkedIn) |

### Obrazy

1. Wrzuć plik do `assets/<projekt>/` (np. `assets/teraz/01.jpg`), portret do `assets/me/portrait.jpg`.
2. W `content.js` zmień `src` na nową ścieżkę i ustaw `w`, `h` na wymiary oryginału.
3. `npm run images` — warianty do `srcset` (portret od razu w duotonie tusz + papier).
4. `npm run build`.

### Wideo

| Format | Gdzie | Plik |
|---|---|---|
| `'16x9'` (1920 × 1080) | desktop, każdy ekran poziomy (także telefon obrócony) | `promo-16x9.mp4` |
| `'4x5'` (1080 × 1350) | min. 768 px szerokości + orientacja pionowa (tablet) | `promo-4x5.mp4` |
| `'9x16'` (1080 × 1920) | telefon pionowo (< 768 px), kadr na pełną wysokość panelu | `promo-9x16.mp4` |

Wrzuć `assets/<projekt>/promo-16x9.mp4`, `promo-4x5.mp4` i `promo-9x16.mp4` (H.264, bez ścieżki dźwiękowej, krótka pętla, najlepiej < 4 MB) i wpisz je w `video['16x9'].src` / `video['4x5'].src` / `video['9x16'].src`. Kadr nigdy nie jest przycinany - ramka ma dokładnie proporcję pliku. Prawdziwe wideo zastępuje planszę animowaną (`reel`) w tym formacie. Jako `poster` daj pierwszy kadr (`.jpg`); bez niego `npm run assets` generuje placeholdery `video-16x9.svg`, `video-4x5.svg` i `video-9x16.svg`. Przykład kompresji i wycięcia 4:5 ze środka kadru 16:9:

```bash
ffmpeg -i wejscie.mov -an -vf scale=1920:-2 -c:v libx264 -crf 26 -preset slow -movflags +faststart promo-16x9.mp4
ffmpeg -i wejscie.mov -an -vf "crop=ih*4/5:ih,scale=1080:1350" -c:v libx264 -crf 26 -preset slow -movflags +faststart promo-4x5.mp4
```

## Synchronizacja marek projektów

Projekt z polem `sync: 'https://…'` w `content.js` ma logo, sygnet i kolory pobierane automatycznie ze swojej strony:

- **codziennie** (GitHub Actions, `.github/workflows/sync-brands.yml`) albo ręcznie: zakładka *Actions* → „Synchronizacja marek projektów” → *Run workflow*, lokalnie `npm run sync-brands`;
- gdy coś się zmieniło: przebudowa `index.html`, commit, publikacja — zmiana logo na stronie projektu pojawia się w portfolio najpóźniej po dobie;
- PDF automat nie przebudowuje (serwer GitHuba nie ma Helvetiki) — po zmianie marki odśwież go na Macu: `git pull && npm run pdf`, commit i push;
- pliki zapisywane są w repozytorium (`assets/<projekt>/*-sync.svg`, `brands.generated.js`) — odwiedzający nie łączą się ze stronami projektów;
- gdy strona projektu nie działa albo plik jest podejrzany (SVG ze skryptem, zły kolor), zostaje ostatnia dobra wersja.

Strona projektu powinna wystawić stały plik **`/brand.json`**:

```json
{
  "logo": "/brand/logo-white.svg",
  "sygnet": "/brand/sygnet.svg",
  "bg": "#000000",
  "aurora": ["#1D3E93F2", "#146EF480", "#0A1A3FF2", "#FC8AD31F"],
  "speed": "26s"
}
```

Bez `brand.json` synchronizowany jest tylko sygnet (z favicony SVG strony).

## Wdrożenie: GitHub Pages z własną domeną

1. `npm run build && npm run pdf && npm run og` — zbudowany `index.html`, PDF-y i obraz OG trafiają do repozytorium.
2. Utwórz repozytorium na GitHubie i wypchnij projekt (`node_modules/` i `screenshots/` są w `.gitignore`).
3. **Settings → Pages:** *Deploy from a branch*, gałąź `main`, folder `/ (root)`.
4. **Własna domena:** w tym samym miejscu wpisz domenę (np. `lumer.pl`) — GitHub doda plik `CNAME`. U rejestratora ustaw DNS:
   - domena główna: rekordy `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (opcjonalnie `AAAA` → `2606:50c0:8000::153` … `8003::153`),
   - `www`: rekord `CNAME` → `<twoj-login>.github.io`.
5. Po propagacji DNS zaznacz **Enforce HTTPS**.
6. Wpisz domenę w `shared.siteUrl`, potem `npm run build && npm run pdf` (QR i Open Graph wskażą właściwy adres) i wypchnij zmiany.

**Cloudflare przed GitHub Pages (od 1.11.2026, plan Free):** DNS domeny jest w Cloudflare (tam też poczta - Email Routing, rekordów MX nie ruszać). Cztery rekordy `A` i `www` są *Proxied* (pomarańczowa chmurka), więc ruch idzie przez Cloudflare, a GitHub Pages zostaje źródłem plików. Ustawienia strefy:
- SSL/TLS: **Full** (nie Flexible - GitHub wymusza HTTPS, Flexible dałby pętlę przekierowań; nie Full strict - strona działa także w chwili odnawiania certyfikatu GitHuba);
- Caching → Configuration → Browser Cache TTL: **Respect Existing Headers** - HTML, JS i CSS zostają przy 10 minutach z GitHuba, więc nowa wersja strony nie trafia na stary skrypt;
- Cache Rules → „Assety strony - 7 dni w przegladarce”: `starts_with(http.request.uri.path, "/assets/")` → Browser TTL 7 dni. Podmieniony obraz o tej samej nazwie powracający gość zobaczy najpóźniej po tygodniu - przy pilnej zmianie nadaj plikowi nową nazwę;
- Bot Fight Mode i AI Labyrinth: **wyłączone** (Bot Fight Mode zapisuje ciasteczka, a strona ma ich nie mieć - zero ciasteczek, więc bez banera);
- statystyka odwiedzin: Cloudflare Web Analytics (`shared.analytics` w `content.js`), bez ciasteczek.
- Transform Rules → „Naglowki bezpieczenstwa” (wszystkie adresy): `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` i `Content-Security-Policy` (skrypty i połączenia tylko ze strony, Cloudflare Insights, Cal.com i Workera asystenta). **Nowy zewnętrzny adres w JS (API, skrypt, obraz) trzeba dopisać do CSP w tej regule** - inaczej przeglądarka go zablokuje;
- Transform Rules → „Wczesne wczytanie skryptow”: na `/` i `/en/` nagłówek `Link` z `modulepreload` dla `main.js` i `content.js` (Speed → Early Hints włączone);
- Cache Rules → „Cala strona w pamieci Cloudflare”: HTML też z pamięci Cloudflare (bez `/api`), na tyle, ile mówi GitHub (10 min); po publikacji workflow czyści pamięć tokenem z sekretu `CLOUDFLARE_PURGE_TOKEN` albo `CLOUDFLARE_API_TOKEN` (wystarczy jeden token: My Profile → API Tokens → Create Token → Custom, uprawnienia Account → Workers Scripts → Edit oraz Zone → Cache Purge → Purge dla lumerw.com; zapisany jako `CLOUDFLARE_API_TOKEN` wdraża też Workera przy każdym pushu). Bez tokena Workera wdraża się ręcznie: `npx wrangler deploy -c agent/wrangler.toml`;
- Redirect Rules (302, krótkie linki): `/kontakt` → `/#rozmowa`, `/contact` → `/en/#rozmowa`, `/in` → LinkedIn, `/figma` → `/#narzedzia` (panel usunięty 27.12.2026 - otwiera stronę główną; podmień na Figma Community po publikacji pluginu), `/pdf` i `/en/pdf` → PDF-y portfolio;
- Workers Routes: `lumerw.com/api*` → Worker `portfolio-agent`.
- Email → DMARC Management włączone (1.11.2026): raporty DMARC trafiają do Cloudflare (dodatkowy adres `rua` w rekordzie `_dmarc`; stary adres GoDaddy też został). Podgląd: Email → DMARC Management.

Plik `.nojekyll` wyłącza przetwarzanie Jekyllem — GitHub serwuje pliki dokładnie tak, jak są.

## PDF 1080 × 1080 (karuzela)

`npm run deck` (`tools/build-deck.mjs` + `tools/deck.css`) składa 8 kwadratowych slajdów w stylu strony:

1. start - hasło, akapit i spis projektów (klik przenosi do slajdu);
2. dla każdego projektu dwa slajdy: **plansza marki** w ramce, i **szczegóły** - lead, zrzut desktop + telefon, zakres i 4 fakty;
3. kontakt - odwrócony blok jak stopka: mail, www, QR.

Plansze (`tools/covers.mjs` + `covers.css`, wspólne ze stroną - `npm run covers`) są zbudowane z komunikacji wizualnej projektów:
- **teraz** - aurora i logo z teraz.eu, hasło w Open Sans z falką;
- **loom.studio** - oś czerń / papier, logo na osi i trzy figury Bauhausu, wszystko z brand kitu w repozytorium `loomstudio`;
- **reh.ab** - głęboka czerwień, hasło Helvetica Bold i gradient „her” z CSS projektu.

Font Haus (loom) jest na licencji, więc w PDF jest tylko logo w krzywych i zrzuty ekranu.

- Teksty: `pl/en.deck` w `content.js` (fakty o projektach: `deck.projects.<id>.facts`).
- Zrzuty: `shared.projects[].deck` → `assets/deck/` (desktop 1600 × 1000, telefon 480 × 1039, JPG).
- Nowy zrzut: zrób go w 1440 × 900 (2x) i 390 × 844 (3x), bez banera cookies, i podmień plik.

## Publikacja (GitHub Actions)

Workflow „Testy i publikacja” (`.github/workflows/checks.yml`) przy każdym pushu na `main`:
1. testy na Linuksie (maszyn macOS w GitHubie często brakuje): `index.html` i `en/index.html` zbudowane z `content.js`, asystent, plansze i strona;
2. publikacja strony na GitHub Pages: `npm run dist` (zminifikowany JS i CSS) + PDF-y pobrane z wydania `pdf` w GitHub Releases;
3. wdrożenie asystenta AI (Cloudflare Worker) z aktualną wiedzą z `content.js` - gdy w repozytorium są sekrety `CLOUDFLARE_API_TOKEN` i `CLOUDFLARE_ACCOUNT_ID`.

PDF-y nie są w historii repozytorium: po zmianie treści `npm run pdf && npm run deck && npm run publish-pdf`.

## Wersje językowe

Polska strona to `/` (`index.html`), angielska `/en/` (`en/index.html`) - obie zbudowane przez `npm run build`, z `hreflang` i w sitemapie, więc wyszukiwarki widzą obie. Przełącznik PL/EN przechodzi między adresami i zapamiętuje wybór (zapisany EN przenosi ze strony głównej na `/en/`). Ścieżki do plików w `/en/` dostają `../` przy budowaniu; skrypty liczą ścieżki od katalogu głównego (`import.meta.url`).

## Portfolio: archiwum i 3D & Motion (od 11.12.2026)

- Sekcja Portfolio: **01 Case studies** (jeden panel `#cases`, `shared.cases`), **02 3D & Motion** (panel `#motion`), **03 Archiwum prac** (link do Google Drive, `shared.drive`), etykieta „Product & Brand Design” (`ui.workGroup`), **04-06** projekty; pod listą mały link „pobierz PDF”.
- Na sferze 6 kart: case studies (ikona - stos trzech kreacji 4:5 z linią wyniku, `assets/icons/case.svg`), 3D i archiwum mają znak (3D na sferze - napis „3D” Helvetiką Bold w krzywych, `assets/motion/3d-word.svg`; w Portfolio i w pasku panelu sam tekst, bez ikony) i (3D: klipy wideo 4:5 w takiej samej karcie jak projekty; archiwum: prace w oryginalnych proporcjach) pokaz kadrów bez ramki karty (archiwum: kadry co 0,44 s - `FLIP_MS` w `main.js`; 3D: po kolei 4-sekundowe klipy wideo bez dźwięku, `shared.motion.items[].sphere`) - gra karta aktywna w sekcji Portfolio albo pod kursorem; przy ograniczonym ruchu stoi pierwszy kadr.
- Panel `#motion` (`motionPanel()` w `render.js`, `shared.motion` + `pl/en.motion`; od 22.12.2026): działa jak Case studies - ten sam pas slajdów (`carousel()` w `render.js`, `showSlide` w `main.js`), jedna kreacja naraz w kolejności `shared.motion.items`, poprzedni / następny w pętli bez końca, numer `1 / 3` w pasku. Każda kreacja w układzie panelu projektu: po lewej kadr 4:5 z wideo 4:5 na każdym ekranie, także na telefonie (Field Reactor: całe nagranie 16:9, góra i dół to rozmyte przedłużenie tła), po prawej tytuł, zdanie (`alt`), rola, narzędzia, nagranie (`note`) i nawigacja. Panel leży w `<template id="motion-tpl">` (poza budżetem DOM). Pliki w AV1 (`av1`) i H.264 (`src`, zapas), pobiera się tylko widoczny. Adresy `#nightspot`, `#smok`, `#reactor` otwierają panel na tej kreacji i zamieniają adres na `#motion`. Wideo ma tylko `data-src` - pobiera się przy pierwszym pokazaniu slajdu i gra tylko bieżący slajd; przy ograniczonym ruchu stoi z kontrolkami. Rendery (`shared.motion.renders`) są tylko w `private/` - na stronie ich nie ma. Pliki nie mają ścieżki dźwiękowej, więc bez przycisku dźwięku. Kompresja: `ffmpeg -an -vf scale=1280:-2 -c:v libx264 -crf 27 -preset slow -movflags +faststart`.
- Hero: obok imienia szara rola (`pl/en.hero.roles`), zmienia się co 3 s (`ROLE_MS`); czytnik ekranu czyta listę raz.
- PDF (maks. 9 stron, strony treści w jednym układzie: grafika z lewej, tytuł, opis i link z prawej; 9:16 - grafika na górze): okładka (z rolami) → Case studies (3 karty z `shared.cases`: okładka, marka, zdanie, link do podstrony; 16:9 - lewa przy lewej krawędzi treści, środkowa na środku, prawa przy prawej) → 3D & Motion (po jednym kadrze z NightSpot, smoka i Field Reactor, z podpisami, QR do `#motion`) → Archiwum prac → teraz → loom.studio → reh.ab → Rekomendacje (jeden rząd jak karuzela na stronie - osoby i kolejność w `shared.pdfRecs`, skrajne przycięte i wygaszone gradientem do tła; cytaty, zdjęcia, imiona i role dosłownie jak na stronie; 9:16 - dwa rzędy; sam tytuł, bez podtytułu i paska dla rekruterów) → kontakt (z linkami: archiwum, LinkedIn, CV na prośbę mailem). Numery w pasku jak wiersze Portfolio na stronie. `npm run pdf -- --light` - lekkie wersje `…-PL-1MB.pdf` / `…-EN-1MB.pdf` (16:9 jasny, obrazy zmniejszone, bez rozmytych poświat) do formularzy z limitem 1 MB. Obrazy archiwum, klatek i renderów są w `private/` (lokalnie) - PDF buduje się tylko na Macu.

## Sfera: logo i karty

Na stronie głównej (desktop) sfera pokazuje na miejscu kart same logo projektów tuszem (`shared.projects[].sphereLogo`: teraz, loom.studio, „her” reh.ab). Po najechaniu na logo w jego miejscu pojawia się karta projektu (gra jej animacja), klik otwiera panel. W sekcji Portfolio sfera przechodzi w karty jak wcześniej (`.home__sphere.is-cards`, ustawia `main.js` razem z nawigatorem sekcji).

## Panel projektu

Kadr 4:5 (wideo / plansza animowana / grafika interaktywna) i opis: nazwa, hasło, opis, zakres (`meta`), narzędzia (`shared.projects[].tools`), najważniejsze punkty (`deck.projects.<id>.facts`) i link. Ekran poziomy od 560 px: kadr po lewej na całą wysokość panelu, opis obok. Telefon i tablet pionowo: kadr na całą szerokość, opis pod spodem. Formaty 16:9 i 9:16 (`video`, `cover`) zostają w danych, strona ich nie używa.

Plansza teraz (`reel`, 15 s, sam CSS): plakat → „najpierw jesteś słuchaczem” → „potem stajesz się ekspertem” → społeczność → rozmowa 1:1 → plakat. Na karcie sfery wersja lite: znak i dwa kafelki mówiące na zmianę.

## Kalendarz rezerwacji (własny, w stylu strony)

Przycisk „umów rozmowę” otwiera panel `#rozmowa` z kalendarzem: wybór długości (30 / 15 min), siatka 4 tygodni (pn-nd, aktywne tylko dni z wolnymi terminami), godziny w strefie odwiedzającego, formularz (imię, e-mail, notatka) i rezerwacja. Działa na **darmowym API Cal.com** prosto z przeglądarki - bez serwera i **bez klucza API** (wolne terminy i tworzenie rezerwacji są w Cal.com publiczne, API wpuszcza zapytania z każdej strony). Cal.com sam wysyła potwierdzenie z linkiem do spotkania i wpisuje rozmowę do Twojego kalendarza. Kod: `booking.js`, teksty: `pl/en.booking`, ustawienia: `shared.booking`.

Calendly tego nie umożliwia za darmo: rezerwacja przez API (`POST /invitees`) wymaga planu Standard lub wyższego, na darmowym zwraca 403.

Ustawienia: `shared.booking = { calUsername: 'wojciech-lumer-sxkqby', events: [{ slug: '30min', minutes: 30 }, { slug: '15min', minutes: 15 }] }` (adresy `cal.com/<calUsername>/<slug>`, pierwszy typ jest domyślny). Dostępność, przerwy i miejsce spotkania ustawiasz w Cal.com (Availability / Event Types) - strona pokazuje to, co zwraca API. Gdy Cal.com nie odpowie, panel pokazuje mail i link do Calendly (`shared.calendly`).

**Klucz API Cal.com nie trafia na stronę** - wszystko w przeglądarce jest publiczne. Do tego kalendarza nie jest potrzebny; gdyby kiedyś był (np. odwoływanie rezerwacji), trzymaj go tylko jako sekret Workera (`npx wrangler secret put CAL_API_KEY`).

## Asystent AI

Awatar-moneta w hero (tęczowa poświata) otwiera panel `#agent` z czatem (telefon: panel od dołu z przyciemnionym pasem u góry - klik w niego zamyka - i kreską-uchwytem: panel można zsunąć palcem; od 768 px wąska kolumna w prawym dolnym rogu). Teksty: `pl/en.agent` w `content.js`, silnik: `agent.js`, obsługa czatu: `main.js`.

Na szerokich ekranach (od 1200 px) obok czatu stoi FAQ (`pl/en.agent.faq`): pytania jak wiersze indeksu, odpowiedzi wyłącznie z treści strony, pod każdą „zapytaj asystenta” - zadaje to pytanie w czacie (asystent odpowiada tym samym tekstem, FAQ jest też w jego wiedzy).

- **Tryb lokalny (teraz):** dopóki `shared.agent.endpoint` jest placeholderem, asystent odpowiada gotowymi zdaniami z `content.js` (projekty, kontakt, narzędzia, doświadczenie, marka, PDF). Pytania nie opuszczają strony.
- **Tryb AI (włączony 20.10.2026, Worker `https://portfolio-agent.teraz-platforma.workers.dev`, od 1.11.2026 strona pyta go pod `https://lumerw.com/api` - trasa Workers Routes `lumerw.com/api*`, Worker zdejmuje przedrostek `/api`; plugin w Figmie dalej używa adresu workers.dev):** odpowiada Claude, wyłącznie na podstawie treści portfolio (`knowledge()` w `agent.js` - wszystko z `content.js` bez [placeholderów]). Klucz API nie może być w przeglądarce, dlatego pośredniczy darmowy Cloudflare Worker (`agent/worker.js`): sprawdza adres strony (CORS), limituje 10 pytań na minutę z IP i przycina rozmowę. Gdy AI nie odpowiada, czat wraca do trybu lokalnego.

Włączenie trybu AI (raz, ok. 10 min):

1. Klucz API: [console.anthropic.com](https://console.anthropic.com) → API Keys. Ustaw tam też miesięczny limit wydatków.
2. Konto Cloudflare (darmowe), potem w folderze projektu:
   ```bash
   npx wrangler login
   npx wrangler secret put ANTHROPIC_API_KEY -c agent/wrangler.toml
   npx wrangler deploy -c agent/wrangler.toml
   ```
3. Adres z wyniku (`https://portfolio-agent.<konto>.workers.dev`) wpisz w `shared.agent.endpoint`, potem `npm run build` i wypchnij zmiany.
4. Po każdej zmianie `content.js` wdroż Workera ponownie (`npx wrangler deploy -c agent/wrangler.toml`) - wiedza jest w nim wbudowana.

**Asystent w pluginie Figmy (`/figma`, `/figma/file`):** o dostępie decyduje token użytkownika, nie nagłówek ani origin. Sekret `FIGMA_TOKENS` ma postać `nazwa:token,nazwa2:token2` (token min. 32 znaki, np. `openssl rand -hex 32`), bez niego nikt nie wejdzie:

```bash
npx wrangler secret put FIGMA_TOKENS -c agent/wrangler.toml
```

Token wpisuje się w pluginie: Profil → „Klucz dostępu do asystenta”. Dzienne limity (`FIGMA_DAILY_USD`, `FIGMA_TOTAL_DAILY_USD`, `FIGMA_DAILY_FILES_MB` w `agent/wrangler.toml`, doba wg UTC, `0` wyłącza) liczy Durable Object `FigmaUsage` (`agent/figma-usage.js`, SQLite, działa w planie Free). Koszt to szacunek ze stawek `PRICE` w `agent/worker.js` - obok zostaw twardy limit wydatków w konsoli Anthropic, który obejmuje też czat na stronie i generator znaków (te trasy są publiczne, chroni je tylko origin i limit zapytań).

Model ustawia `MODEL` w `agent/wrangler.toml` (domyślnie `claude-opus-5-5`; taniej: `claude-sonnet-5-5`, `claude-haiku-5-5`). Własna domena: dopisz ją w `ALLOWED_ORIGINS`.

## Przewijanie na desktopie

Prawa kolumna (desktop) to jeden zbiór 730 kropek (`points.js`, canvas), który zmienia kształt z przewijaniem (`syncStage` w main.js): start i Portfolio - kula obracająca się razem z kartami projektów (`sphere.js`), Jak pracuję - trzy kształty w pętli po 2,4 s, po jednym na krok: chaotyczna kula (początek projektu), kwadrat z siatki z delikatną falą (projektowanie), trójkąt obracający się skokami jak zegar (testowanie); na osi po lewej (`rail.js`) świeci kropka kroku, którego kształt właśnie stoi, a gdy kształt zmienia się w następny, światło płynie po małych kropkach do kolejnej - ta sama funkcja ruchu (`morph` w `light.js`) prowadzi jedno i drugie, Rekomendacje - kropki znikają, Kontakt - stają się samą ramką kalendarza, nieruchomą i bez światła. Zasada „punkt, linia, światło”: kropki i linie w kolorze tuszu, linia 1 px, jedno światło w kolorach `--rainbow` / `light.js` (te same na sferze, linii, awatarze, kropkach obok niego i przycisku asystenta), tempo - wielokrotności 2,4 s (`BEAT`). Kontakt - kalendarz jako kreator (`footerBooking`, `steps` w booking.js): dzień → godzina → dane, strzałka cofa o krok, ramka ma stały rozmiar; po lewej zdanie i dwa wiersze: e-mail i asystent AI; przycisk „umów rozmowę” po lewej jest na desktopie ukryty. Terminy pobierają się dopiero blisko sekcji. Telefon: bez kropek w prawej kolumnie i bez kalendarza na stronie, zostaje przycisk i panel #rozmowa.

Wideo w karuzeli projektu (`projects[].clips`, na razie teraz): każdy pasek pod grafiką to jedno wideo 4:5 bez dźwięku, ostatni - cała plansza HTML; potem od nowa (`withClips` w main.js). Pierwsze wideo pobiera się po otwarciu panelu, następne, gdy gra poprzednie. Nowe wideo = nowy wpis w `clips` i opis w `pl/en.projects.<id>.clips`. Pliki: AV1 + zapas H.264; przy ograniczonym ruchu ich nie widać (stoi plansza).

Zmiana języka (`lang.js`): bez przeładowania - teksty gasną, podmieniają się i wracają falą, przesunięte bloki dojeżdżają, animacje grają dalej; adres zmienia się na `/` albo `/en/`. Druga wersja powstaje w przeglądarce z `render.js`. Bez JS i przy błędzie - zwykłe przejście między stronami.

Bio (`#bio`, `bio.js`, teksty `pl/en.bio`): klik w kropki obok awatara rozrasta ich płaską siatkę na cały ekran i odsłania skrócone bio zamiast pierwszego ekranu (doświadczenie z `about.experience`, projekty z `projects`, certyfikaty z `shared.pdfAbout`). Awatar i kropki są jedne, z hero - stoją w miejscu. Zamknięcie: ponowny klik w kropki, Esc albo wstecz; strona się przy tym nie przewija. Sfera czeka, aż bio odjedzie w górę (`syncStage`).

Karuzela w 3D & Motion (i Case studies; `carousel` w render.js, `showSlide` i `chainVideo` w main.js) wygląda jak w teraz, loom.studio i reh.ab: paski pod kadrem, slajdy przenikają się w miejscu, wideo po zakończeniu samo przechodzi do następnej kreacji razem z tytułem i opisem. Na dotyku także przesunięcie palcem.

Kontrolki wideo w 3D & Motion (`addPlayer` w main.js, `.vc` w styles.css): na dole kadru odtwórz / zatrzymaj, pasek do przewijania i czas; klik w kadr też zatrzymuje, strzałki na pasku skaczą o 1 s. Przy ograniczonym ruchu wideo stoi, dopóki ktoś go nie włączy.

loom.studio ma cztery slajdy: wideo „Krosno”, plansza live.js (figury na papierze, po 1,5 s papier odsuwa się znad gradientu), wideo „Bryła” i „Kostka” - `loomSteps` w main.js.

reh.ab ma trzy slajdy (`slides: 3`): nagłówek „together”, wideo z `clips` (szachownica „her”) i fala z sekcji „Why” na stronie projektu (`startWave` w live.js, canvas, pętla 5,5 s). Slajdy plansz live.js przełącza `staged` w main.js.

Kółko wczytywania (`setBusy`, `watchVideo` w main.js; `.load` w styles.css): gdy wideo albo plansza live.js w panelu jeszcze się pobiera, kadr jest przyciemniony, a na środku kręci się kółko, którego łuk rośnie z pobraną częścią pliku. Wchodzi po 0,3 s, wraca przy zacięciu w trakcie.

Każda sekcja (start, Portfolio, Jak pracuję, Rekomendacje, Kontakt) zajmuje jeden ekran, a jej treść stoi na wysokości środka sfery; puste pola sąsiednich sekcji nachodzą na siebie (`fitSections` w `main.js`, `--pull`), więc między treściami jest wszędzie ten sam odstęp: 28% wysokości ekranu, najwyżej 280 px (`secGap`); przewijanie jest zwykłe - bez przyciągania do sekcji i bez animacji; wyjątek: „kontakt” w hero przewija płynnie na sam dół (`scrollToSection`, przy ograniczonym ruchu skok). Strona ma cienki czarny pasek przewijania (4 px, kolor tuszu); nawigator sekcji `.scrollnav` jest ukryty i zostaje w HTML tylko jako lista sekcji, z której `main.js` wie, kiedy sfera ma pokazać karty (sekcja Portfolio). Pozostałe paski (panele, czat) są cienkie i w kolorze linii. Na telefonie zwykłe przewijanie.

## Wyszukiwarki

`npm run build` dopisuje do `<head>` dane strukturalne schema.org `Person` (imię, rola, opis, mail, adres strony, `sameAs` tylko z prawdziwych linków profili) i tworzy `sitemap.xml` + `robots.txt` z `shared.siteUrl`. Strona stoi na własnej domenie `lumerw.com` (GoDaddy: 4 rekordy A na GitHub Pages + `www` CNAME na `lumerw.github.io`; w repozytorium plik `CNAME`; domena zweryfikowana w GitHubie rekordem TXT `_github-pages-challenge-Lumerw` - nikt inny nie podepnie jej pod swoje repozytorium), więc roboty znajdą `robots.txt` i mapę strony same.

## Testy na GitHubie

`.github/workflows/checks.yml` uruchamia się przy każdym pushu na `main` i przy pull requeście (runner Linux; krój zastępczy zamiast Helvetiki):

1. `npm run build` i sprawdzenie, czy `index.html`, `sitemap.xml` i `robots.txt` w repozytorium są aktualne - jeśli nie, uruchom lokalnie `npm run build` i wypchnij zmiany;
2. `tools/reel-check.mjs` - te same testy co `npm run check-reel`. Przy błędzie zrzuty ekranu są do pobrania w zakładce Actions (artefakt `reel-qa`).

Wynik widać w zakładce **Actions** repozytorium; GitHub wyśle maila, gdy coś nie przejdzie.

## Gdzie co jest

| Plik | Zawartość |
|---|---|
| `content.js` | cała treść: `shared`, `pl`, `en` |
| `render.js` | szablony HTML — wspólne dla przeglądarki i buildu |
| `styles.css` | tokeny na górze, potem reset, siatka, typografia, komponenty, ruch |
| `print.css` | wydruk strony z przeglądarki (A4 poziomo); PDF do pobrania ma własny szablon `tools/pdf.css` |
| `main.js` | PL/EN, indeks ↔ sfera, panele, ikony brandbooka, wideo, kopiowanie maila, czat asystenta, wstawianie grafik interaktywnych |
| `sphere.js` | ruch sfery: przeciąganie, bezwładność, samoczynny obrót, obrót do karty |
| `live.js` | grafiki interaktywne loom.studio i reh.ab (znaczniki + gradient WebGL i fizyka figur) |
| `agent.js` | silnik asystenta AI: odpowiedzi lokalne, wiedza i instrukcja dla modelu, zapytanie do Workera |
| `agent/` | Cloudflare Worker (pośrednik do Claude API) i jego konfiguracja |
| `symbols.js` | geometria symboli — jedno źródło dla strony i plików SVG |
| `tools/` | serwer, build, PDF (16:9 / 9:16, jasny / ciemny i 1080 × 1080), QR, OG, obrazy, assety, audyt, zrzuty |
| `assets/deck/` | zrzuty stron projektów i assety marek do PDF 1080 × 1080 |

## Decyzje odbiegające od briefu

- **Kontrast `--ink-3`.** `#A8A8A3` z briefu ma 2.28:1 na papierze, a kryterium „Accessibility = 100” wymaga 4.5:1 także dla 12 px. Metadane używają `--ink-3: #73736E` (4.56:1); wartość z briefu została jako `--ink-4`, tylko dla elementów nietekstowych.
- **Układ jednego ekranu z panelami, karuzela firm i szybkie ikony** — decyzja właściciela (11.10.2026); brief mówił o długim przewijaniu, bez karuzel i z wolnym ruchem. Przy `prefers-reduced-motion` ikony i karuzela stoją.
- **Symbole bez `vector-effect: non-scaling-stroke`.** W Chrome ta właściwość psuje `pathLength` (symbol > 48 px rysował się w części). Grubość 1 px trzyma `stroke-width` liczony z `--size`.
- **Animowane linie symboli** mają klasę `.stroke`, a CSS nie wybiera ich przez `[pathLength]` — Chrome nie przeliczał stylu po takim selektorze i animacja nie ruszała.
- **Portret w duotonie** robi `npm run images` (sharp), nie filtr CSS — wygląda tak samo na stronie i w PDF.
- **Grafiki interaktywne loom.studio i reh.ab zamiast wideo** (decyzja właściciela, 13.10.2026). Przeniesione z kodu projektów: shader `flow-gl.ts` i fizyka `hero-physics.ts` z loom.studio, hero reh.ab z `css/style.css` i `js/main.js` (pisanie, taśma i cytaty w czystym CSS). Bez logo i napisów w loom. Żeby strona startowała lekko (DOM ≤ 1000, Lighthouse), grafika jest wstawiana dopiero w otwartym panelu nad statyczną planszą (`cover`), która jest jej pierwszą klatką - bez JS i przy ograniczonym ruchu zostaje plansza. W panelu przycisk pauzy (WCAG 2.2.2). Tekst reh.ab po angielsku w obu wersjach (to tekst marki), długie myślniki zamienione na „-”.
- **„O mnie” → LinkedIn** (decyzja właściciela, 13.10.2026): panel „o mnie” wyłączony na stronie i w PDF A4 (5 stron: okładka, 3 projekty, kontakt; szablon `about()` zostaje w `render.js`), w indeksie wiersz z ikoną LinkedIn. Nad hasłem samo imię, bez roli.
- **CV poza repozytorium:** `npm run cv` zapisuje do `private/` (w `.gitignore`) - CV jest do wysyłania, nie do publikacji.
- **Tęczowa poświata asystenta AI** (decyzja właściciela, 13.10.2026) - jedyny kolor marki osobistej, zapisany jako wyjątek w brandbooku. Gradient obraca się przez `transform` (bez przemalowywania), przy ograniczonym ruchu stoi. Od 14.10.2026 poświata jest na awatarze w hero (przycisk „zapytaj AI” usunięty).
- **Marka czarno-biała:** bez koloru akcentu (zamiast czerwonej/niebieskiej kropki z briefu). Kropka w znaku osobistym ma kolor tuszu; aktywny wiersz indeksu oznacza tylko podkreślenie. Kolory mają wyłącznie marki projektów (np. teraz).
- **Ruch bez przycisku pauzy:** animacje w panelach i karuzela rekomendacji zatrzymują się przy fokusie z klawiatury (kadr / karuzela są fokusowalne) i nie ruszają przy ograniczonym ruchu w systemie.
- **Motyw:** domyślnie jasny na każdym urządzeniu (decyzja właściciela, 20.10.2026), ciemny tylko z przełącznika (zapamiętany w localStorage).
- **Kalendarz:** wyłącznie rozmowy 30-minutowe (`shared.booking.events`), linki w PDF, decku, CV i u asystenta prowadzą do kalendarza na stronie (`lumerw.com/#rozmowa`; panel: informacje | kalendarz | godziny, po wyborze godziny formularz w tym samym miejscu).
- **PDF do pobrania** (decyzja właściciela, 15.10.2026; 20.10: na okładce blok „O mnie” - doświadczenie i kompetencje, na stronach projektów linki do strony i brandbooka, bez adresu z dopiskiem „wkrótce”): telefon albo ekran pionowy z dotykiem dostaje 9:16 (1080 × 1920), reszta 16:9 (1920 × 1080); motyw strony wybiera tło (jasne / czarne) - `pdfVariant()` w `main.js` podmienia adres przy kliknięciu, bez JS zostaje 16:9 jasny. Strony: okładka (awatar z tęczową poświatą, hasło, „kontakt” → mail, „umów rozmowę” → Cal.com, zarys sfery w rogu), 3 projekty (kadr 4:5 + opis jak panel projektu), kontakt (sfera przycięta krawędzią).
- **Wydruk strony (print.css):** strona drukowana ma margines 0, a 14 mm to wewnętrzny odstęp (inaczej Chrome zostawia białe marginesy zamiast papieru). Kolejność stron ustawia `order` w `print.css`.
- **Format panelu: 4:5 wszędzie** (decyzja właściciela, 15.10.2026): ten sam kadr co karta na sferze, obok opis projektu. Wcześniejsze 16:9 / 9:16 zostają tylko w danych (`video`, `cover`).
- **Plansza teraz: Open Sans - krój marki teraz** (decyzja właściciela). Open Sans 3.003 (to samo wydanie co na teraz.eu), okrojony do znaków PL/EN (3 × ~11 KB: 400, 600, 700, `assets/fonts/`), hostowany lokalnie, licencja SIL OFL 1.1 w `assets/fonts/OFL.txt`. Wagi i odstępy jak w teraz: 700 + `tracking-tight` (-.025em) dla hasła i nagłówków, 600 + odstęp 0 dla pigułek, chipów, legendy i podpisów, 400 dla opisów. `font-display: block` + preload 700 i 600 na desktopie (`renderMeta` w `render.js`) - plansza nigdy nie pokazuje zastępczej Helvetiki. Na telefonie zamknięty panel ma `content-visibility: hidden`, więc fonty pobierają się dopiero przy otwarciu `#teraz`. Po zmianie zestawu znaków: `python3 tools/subset-fonts.py <OpenSans-Regular> <OpenSans-Bold> <OpenSans-SemiBold>` (wymaga `pip install fonttools brotli`). Reszta portfolio zostaje w Helvetice.
- **EN: „listener”** (decyzja właściciela; teraz.eu używa „learner”). Zmiana terminu = 4 klucze w `en.projects.teraz.reel` (`listener`, `listeners`, `callTitle`, `label`) + `en.projects.teraz.lead`. PL lead: najpierw słuchacze, potem eksperci („łącząca słuchaczy z ekspertami”; brief miał odwrotnie) - ta sama kolejność w `reel.label`. EN: „Escrow” wielką literą, jak w teraz („payment via Escrow”).
- **Falka pod „tu i teraz” to wycieranie przesunięciem** (opakowanie z `overflow: hidden` jedzie w jedną stronę, SVG w drugą), nie `stroke-dashoffset` - animowana jest tylko kompozycja (`translate`), bez przeliczania rysunku w każdej klatce.
- **Marka portfolio zostaje czarno-biała także przy planszy teraz:** kolory różowy / niebieski są tylko wewnątrz planszy, bez kolorowych kropek w indeksie.
- **Plansza teraz: krycie pól kolorów zmienia się w rytmie pętli 15 s** - sam ruch pól (dryf 17-31 s) i aurora (26 s) są wolne, a zmiana krycia oznacza scenę (słuchacz / ekspert / społeczność / rozmowa). Kontrast tekstu zostaje powyżej 4.5:1.
- **Plansza teraz bez JS gra trzy pętle (24 s) i staje na plakacie** (WCAG 2.2.2 - bez JS nie ma przycisku pauzy). Ponowne otwarcie `#teraz` bez JS pokazuje stały plakat.
- **Przełącznik pauzy na telefonie pionowo ma 32 × 32 px** (desktop i tablet 40 × 40) i stoi 6 px od rogu, żeby nie zasłaniał kafelka słuchacza w ramce 272-382 px. Nadal powyżej 24 px (WCAG 2.5.8).
- **Znak teraz bez zmiennej falki:** jedna stała falka zamiast nowego kształtu przy każdym powtórzeniu (decyzja domyślna ze specyfikacji; `falka-generator.js` można podpiąć później).
- **CSS i JS nie są minifikowane** (brief: bez bundlera). Lighthouse to sugeruje, ale wynik i tak jest 99–100.

## Case studies (od 13.12.2026, szablon - treść [do uzupełnienia])

**Ukryte od 17.12.2026** na stronie i w PDF, bo są w nich tylko szablony. Wpisy czekają w `shared.cases.drafts`; gotowy case przenieś do `shared.cases.items` (strona, sfera, numeracja i PDF dopasują się same), potem `npm run build`, `npm run pdf`, `npm run pdf -- --light` i `npm run publish-pdf`.

- Jeden szablon podstrony (`render.js` → `caseSheets`, `caseCover`), dane w `shared.cases.items` (kolejność tablicy = kolejność i nawigacja poprzedni / następny - przestawiasz wpisy), teksty w `pl/en.cases.items[id]`.
- Układ jak panel projektu (teraz): okładka 4:5 w HTML/CSS (marka i trzy hooki zmieniające się po kolei, płynące tło w odcieniu `tone`; przy ograniczonym ruchu stoi) + marka, zdanie, fakty (klient / branża, rola, kanały, narzędzia), poprzedni / następny. Tylko ten jeden ekran - bez bloków z briefem, wariantami i wynikami (decyzja z 13.12.2026).
- Jeden panel `#cases` z pasem slajdów (od 14.12.2026; ten sam mechanizm co `#motion`): poprzedni / następny przesuwa case'y w tym samym panelu w pętli bez końca (`main.js` → `showSlide`; na brzegach pasa kopie pierwszego i ostatniego, po dojeździe na kopię cichy przeskok na prawdziwy slajd), bez zamykania i otwierania nowej podstrony; numer `1 / 3` w pasku się zmienia. Stare adresy `#case-1…` (linki w PDF) otwierają panel na właściwym case'ie i zamieniają adres na `#cases`.
- Panel leży w `<template id="cases-tpl">` (poza budżetem DOM); `main.js` wstawia go przy pierwszym kliknięciu w link `#cases` albo przy wejściu z adresem `#cases` / `#case-…`.
- Materiały z Drive (04 Social Media, 05 Motion & Video, 03 Key Visuals) - dopiero po zgodzie (NDA).

**Zasada zaokrągleń:** to, co się klika albo wypełnia, jest okrągłe (przyciski, dni i godziny w kalendarzu, pola, krzyżyk); ramki, karty, kadry i obrazy mają proste rogi.
