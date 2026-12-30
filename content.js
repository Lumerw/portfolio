// Cała treść strony i PDF. Edytujesz tylko ten plik.
// (Assety marki z pola `sync` pobiera automatycznie tools/sync-brands.mjs → brands.generated.js.)
import { synced } from './brands.generated.js';

// Wszystko w [nawiasach] to miejsca do uzupełnienia albo potwierdzenia.
//
// shared - dane wspólne dla obu języków (linki, lata, obrazy)
// pl / en - teksty

export const shared = {
  name: 'Wojciech Lumer',            // [potwierdź zapis]
  slug: 'lumer',
  year: '2026',
  siteUrl: 'https://lumerw.com', // adres strony (domena z GoDaddy → GitHub Pages) - QR w PDF, Open Graph, sitemap
  // Zewnętrzna strona rezerwacji rozmowy (zapas dla kalendarza na stronie, CV i deck)
  // Archiwum prac (kampanie, KV, wideo) - publiczny folder Google Drive; wiersz w sekcji Portfolio
  drive: 'https://drive.google.com/drive/folders/1oHAvj983Vswnud6h8LEDwE2bzd2_Og__?usp=sharing',
  // PDF portfolio, okładka na dole: wykształcenie, certyfikaty i firmy (tylko PDF; w CV i na stronie bez wykształcenia).
  // Loga przefarbowane w PDF na kolor tekstu; h = wysokość w px przy 16:9 (optycznie równe loga).
  bioCertificates: ['Google', 'Design Practice', 'Preply'],   // kolejność logo w bio (#bio)
  pdfAbout: {
    education: [
      { logo: 'assets/logos/swps.svg', h: 30, name: 'Uniwersytet SWPS', text: { pl: 'psychologia i informatyka', en: 'Psychology and Computer Science' }, year: { pl: '2026.10 - teraz', en: '2026.10 - now' } },
      { logo: 'assets/logos/asp-lodz.svg', h: 26, name: 'ASP w Łodzi' },
    ],
    certificates: [
      { logo: 'assets/logos/preply.svg', h: 22, name: 'Preply' },
      { logo: 'assets/logos/google.svg', h: 24, name: 'Google' },
      { logo: 'assets/logos/design-practice.png', h: 44, name: 'Design Practice' },   // litery z logo (bez kuli i tła)
    ],
    // Doświadczenie: punkty na osi, od najnowszego - te same firmy, role i daty co w bio na stronie i w CV
    work: [
      { href: 'https://promotraffic.pl/', logo: 'assets/clients/promotrafic.svg', h: 26, name: 'Promotraffic', role: 'AI designer', year: { pl: '2025.02 - teraz', en: '2025.02 - now' } },
      { href: 'https://loomstudio.pl/', logo: 'assets/loom/logo.svg', h: 15, name: 'loom.studio', text: { pl: 'założyciel', en: 'founder' }, year: { pl: '2022.01 - teraz', en: '2022.01 - now' } },
      { href: 'https://teraz.eu/', logo: 'assets/teraz/wordmark-black.svg', h: 20, name: 'teraz', role: 'product designer', year: { pl: '2024.01 - teraz', en: '2024.01 - now' } },
      { href: 'https://youniversity.be/', logo: 'assets/clients/youniversity.svg', h: 18, name: 'Youniversity', role: 'AI designer, freelance', year: { pl: '2025.01 - 2025.12', en: '2025.01 - 2025.12' } },
      { href: 'https://www.ancy.pl/', logo: 'assets/logos/ancy.svg', h: 18, name: 'Ancy', role: 'designer', year: { pl: '2024.07 - 2024.12', en: '2024.07 - 2024.12' } },
      { logo: 'assets/clients/depilacja.svg', h: 24, name: 'Depilacja.pl', role: 'creative designer', year: { pl: '2024.01 - 2024.07', en: '2024.01 - 2024.07' } },
    ],
    skipSkills: ['dostępność WCAG 2.2', 'accessibility, WCAG 2.2'],   // w PDF 5 kompetencji
  },
  calendly: 'https://cal.com/wojciech-lumer-sxkqby/30min',  // zewnętrzna strona rezerwacji (Cal.com, 30 min) - zapas, gdy kalendarz na stronie nie działa
  // Własny kalendarz rezerwacji (panel #rozmowa) na darmowym API Cal.com - bez serwera i klucza.
  // calUsername = <nazwa> z cal.com/<nazwa>, events = typy spotkań z cal.com/<nazwa>/<slug> (pierwszy domyślny).
  // Klucz API NIE jest potrzebny (i nie może trafić na stronę - byłby publiczny).
  booking: { calUsername: 'wojciech-lumer-sxkqby', events: [{ slug: '30min', minutes: 30 }] },   // tylko rozmowy 30-minutowe
  // Statystyka odwiedzin: Cloudflare Web Analytics (bez ciasteczek i banera), token strony jest publiczny; ładowana tylko na tych hostach
  analytics: { cloudflare: '87b049ba426c4d3cb5c4e1ef739d6275', hosts: ['lumerw.com', 'www.lumerw.com'] },
  // Profile: stopka, dane dla Google (sameAs), asystent, PDF. LinkedIn = też wiersz „o mnie” w indeksie.
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/wojciechlumer/' },
    { label: 'GitHub', href: 'https://github.com/Lumerw' },
    { label: 'Instagram', href: 'https://www.instagram.com/wojciechlumer/?hl=en' },
    { label: 'Facebook', href: 'https://www.facebook.com/wojtek.lumer/' },
    { label: 'Behance', href: 'https://www.behance.net/wojteklumer' },
  ],
  // Awatar w hero (moneta): zdjęcie i rysunek kreską - koło, przycięte (assets/me/). Klik → asystent AI.
  avatar: { photo: 'assets/me/avatar-photo.webp', drawing: 'assets/me/avatar-drawing.webp' },
  // Relacje (kółko krążące przy awatarze, story.js): trzy sceny HTML z przyciskiem na końcu (story-scenes.js, teksty w
  // pl/en.stories.scenes). Zamiast sceny może być wideo: src { '16x9', '9x16' } (15-30 s, H.264, z napisami).
  stories: {
    items: [{ id: 'portfolio' }, { id: 'proces' }, { id: 'kontakt' }],
  },

  // duotone: true → `npm run images` zamienia zdjęcie na tusz + papier (identycznie na stronie i w PDF).
  portrait: { src: 'assets/me/portrait.svg', w: 1200, h: 1500, duotone: true },

  // Szerokości generowane przez `npm run images` (AVIF + WebP + JPG) do srcset.
  // Obraz .jpg w content.js → strona sama poda warianty 01-640.avif, 01-1280.webp itd.
  imageWidths: [640, 1280, 1920],

  // Ikony obok znaku w hero - zmieniają się szybko, każda kolejna w prawo bardziej przezroczysta.
  // Dowolna liczba plików (SVG/PNG, kwadrat). 01-06: znaki kreską 1 px.
  // Kropki jak alfabet Braille'a (dots.js): pulsujące pole obok awatara zamiast zmieniających się ikon
  // i ten sam puls jako pasek nad czarnym kontaktem (telefon, tablet). false = poprzednia wersja (ikony).
  effects: { dots: true },

  icons: [
    'assets/icons/01.svg', 'assets/icons/02.svg', 'assets/icons/03.svg',
    'assets/icons/04.svg', 'assets/icons/05.svg', 'assets/icons/06.svg',
    // znaki pełne (paczka z października 2026) - tylko obok awatara (otwierają generator znaków), sfera bierze 01-06
    'assets/icons/07.svg', 'assets/icons/08.svg', 'assets/icons/09.svg', 'assets/icons/10.svg', 'assets/icons/11.svg',
    'assets/icons/12.svg', 'assets/icons/13.svg', 'assets/icons/14.svg', 'assets/icons/15.svg', 'assets/icons/16.svg',
  ],

  // Rekomendacje z LinkedIna (karuzela w pętli po Portfolio): skrócony fragment w PL i EN (tłumaczenie),
  // osoba i rola. Placeholdery = sekcja ukryta.
  // photo: zdjęcie z LinkedIna (96 × 96 webp, czarno-białe, za zgodą osób); bez zdjęcia - kółko z inicjałami.
  // PDF portfolio, strona „Rekomendacje”: kto i w jakiej kolejności (od lewej) - jeden rząd jak karuzela na stronie,
  // pierwsza i ostatnia osoba przycięte krawędzią i wygaszone gradientem. Strona internetowa pokazuje wszystkich.
  pdfRecs: ['Kamil Korzec', 'Patryk Kurek', 'Kacper Ślusarczyk', 'Kaja Kaja', 'Maciej Szczerba', 'Mateusz Dworzyński'],

  recommendations: [
    { name: 'Patryk Kurek', photo: 'assets/recs/patryk-kurek.webp', role: { pl: 'Software Engineer · projekt loom.studio, 2025', en: 'Software Engineer · loom.studio project, 2025' },
      quote: { pl: 'Współpraca z Wojciechem przy stronie loom.studio była wyjątkowym doświadczeniem…', en: 'Working with Wojciech on the loom.studio website project was an outstanding experience…' } },
    { name: 'Brendon Zegarlicki', photo: 'assets/recs/brendon-zegarlicki.webp', role: { pl: 'Co-Founder, Interchainly', en: 'Co-Founder, Interchainly' },
      quote: { pl: 'Dostarcza pracę, która jest nie tylko ładna, ale i skuteczna…', en: 'He delivers work that’s not just pretty but effective…' } },
    { name: 'Kacper Ślusarczyk', photo: 'assets/recs/kacper-slusarczyk.webp', role: { pl: 'Developer, IBM', en: 'Developer, IBM' },
      quote: { pl: 'Jego projekty idealnie łączą estetykę z funkcjonalnością…', en: 'His designs strike the perfect balance between aesthetics and functionality…' } },
    { name: 'Damian Badowski', photo: 'assets/recs/damian-badowski.webp', role: { pl: 'Co-Owner, WeedWeek', en: 'Co-Owner, WeedWeek' },
      quote: { pl: 'Praca z nim to prawdziwa przyjemność…', en: 'He is a real pleasure to work with…' } },
    { name: 'Kaja Kaja', photo: 'assets/recs/kaja-kaja.webp', role: { pl: 'Owner, Kaja Kaja Młode Studio', en: 'Owner, Kaja Kaja Młode Studio' },
      quote: { pl: 'Wojciech ma silny zmysł artystyczny i dbałość o szczegóły…', en: 'Wojciech displays a strong artistic flair and attention to detail…' } },
    { name: 'Maciej Szczerba', photo: 'assets/recs/maciej-szczerba.webp', role: { pl: 'Co-Founder, adGen', en: 'Co-Founder, adGen' },
      quote: { pl: 'Konsekwentnie dostarcza kreatywne i skuteczne rozwiązania…', en: 'He consistently delivers creative and effective design solutions…' } },
    { name: 'Kamil Korzec', photo: 'assets/recs/kamil-korzec.webp', role: { pl: 'Content Team Manager', en: 'Content Team Manager' },
      quote: { pl: 'Jego największą siłą są abstrakcyjne koncepcje…', en: 'His greatest strength lies in his abstract concepts…' } },
    { name: 'Mateusz Dworzyński', photo: 'assets/recs/mateusz-dworzynski.webp', role: { pl: 'UX, tworzenie stron www', en: 'UX, websites' },
      quote: { pl: 'Wojtek to bardzo bystry i kontaktowy człowiek…', en: 'Wojtek is a very sharp and approachable person…' } },
  ],

  // Asystent AI („zapytaj AI” obok przycisku kontakt). endpoint = adres Workera z agent/worker.js
  // (odpowiada model Claude na podstawie treści tego pliku - instrukcja w README).
  // Dopóki to placeholder: tryb lokalny - gotowe odpowiedzi z content.js, pytania nie opuszczają strony.
  // Worker pod adresem strony (trasa lumerw.com/api* w Cloudflare) - ten sam co portfolio-agent.teraz-platforma.workers.dev,
  // z którego dalej korzysta plugin lumerw w Figmie
  agent: { endpoint: 'https://lumerw.com/api' },   // Cloudflare Worker (agent/), Claude Opus 5.5

  // Generator znaków (panel #generator - otwierają go znaki obok awatara): algorytm w generator.js składa nowe
  // sygnety (domyślnie czarne), kolor do wyboru z palety albo HEX. Moje znaki są tylko wzorem stylu - nie trafiają na stronę.
  generator: {
    color: '#111111',
    palette: ['#111111', '#6E6E6A', '#ED3434', '#E8590C', '#F0CA42', '#1E7F5C', '#0E7490',
      '#146EF4', '#4F59DB', '#7C3AED', '#FC8AD3', '#BE185D', '#CA002A', '#8A5A2B'],
  },

  // Firmy, z którymi pracowałem - karuzela obok „kontakt”. Logo SVG w jednym kolorze (#111, w trybie ciemnym
  // odwracane), przycięte do krawędzi znaku. h = wysokość w px dobrana na oko, żeby znaki ważyły podobnie
  // (napisy niżej, sygnety wyżej); w = h × proporcje pliku.
  clients: [
    { name: 'promotraffic', logo: 'assets/clients/promotrafic.svg', href: 'https://promotraffic.pl/', w: 96, h: 28 },
    { name: 'Youniversity', logo: 'assets/clients/youniversity.svg', href: 'https://youniversity.be/', w: 146, h: 22 },   // logo ze strony youniversity.be
    { name: 'Ancy', logo: 'assets/clients/ancy.svg', href: 'https://www.ancy.pl/', w: 68, h: 18 },
    { name: 'forkflow', logo: 'assets/clients/forkflow.svg', href: 'https://forkflow.io/', w: 133, h: 21 },
    { name: 'Whisk', logo: 'assets/clients/whisk.svg', href: 'https://trywhisk.com/', w: 28, h: 30 },
    { name: 'depilacja.pl', logo: 'assets/clients/depilacja.svg', href: 'https://depilacja.pl/', w: 120, h: 28 },   // fala + napis i podpis „depilacja laserowa”
    { name: 'WeedWeek', logo: 'assets/clients/weedweek.svg', href: 'https://www.weedweek.pl/', w: 126, h: 26 },
    { name: 'freshly', logo: 'assets/clients/freshly.svg', w: 92, h: 28 },
  ],

  // Projekt:
  //  logo   - na środku podglądu (desktop), najlepiej SVG
  //  sygnet - favicon / sygnet przy opisie zakresu i w panelu (kwadrat)
  //  video  - kadr panelu projektu, format 4:5 (desktop obok opisu, telefon nad opisem):
  //           src = plik mp4 (bez dźwięku), poster = kadr
  //  reel   - true: zamiast postera animowana plansza marki (8 s, render.js → reel()) - w panelu i w podglądzie.
  //           Kolejność: prawdziwe wideo (src) > reel > plansza marki (brand) > poster
  //  images - main 16:10, a i b 4:5 - tylko w PDF (npm run covers: zrzut desktop, plansza marki, zrzut telefonu)

  // Kolejność = kolejność na stronie. Numer nadawany automatycznie: 01, 02, 03.
  projects: [
    {
      id: 'teraz',
      title: 'teraz',
      type: 'marketplace',           // typ projektu - po prawej w indeksie
      beta: true,                    // wersja beta - znacznik „beta” przy nazwie (indeks, panel, sfera, PDF)
      year: '2024',                  // start 01.2024
      symbol: 'teraz',
      // Synchronizacja marki: codziennie pobiera logo, sygnet i kolory z teraz.eu (brand.json / favicon).
      // Poniższe wartości to stan wyjściowy - zsynchronizowane je nadpisują.
      sync: 'https://teraz.eu',
      // Assety marki pobrane z teraz.eu (logo, sygnet, kolory i aurora z ich CSS).
      // mono: false - kolorowe, nie odwracaj w trybie ciemnym.
      logo:   { src: 'assets/teraz/wordmark-white.svg', w: 575, h: 178, mono: false },
      sygnet: { src: 'assets/teraz/sygnet.svg', mono: false },
      // Logo na sferze (strona główna, poza sekcją Portfolio): jednokolorowe, tuszem
      sphereLogo: { src: 'assets/teraz/wordmark-ink-sphere.svg', w: 635, h: 238, size: .663 },   // z przezroczystym marginesem w pliku (bez pasków przy obrocie sfery)
      // Tło podglądu w stylu marki: czerń + animowana aurora (gradienty z teraz.eu, 26 s).
      brand: {
        bg: '#000000',
        aurora: ['#1D3E93F2', '#146EF480', '#0A1A3FF2', '#FC8AD31F'],
        speed: '26s',
      },
      video: {
        '4x5':  { src: '', poster: 'assets/teraz/video-4x5.svg',  w: 1080, h: 1350 }, // tablet pionowo (>= 768 + pionowo)
      },
      reel: true,                    // animowana plansza „Dwie role, jedna rozmowa” w panelu projektu (dopóki nie ma src)
      // Karuzela w panelu: najpierw te wideo po kolei (4:5, bez dźwięku, każde gra raz), na końcu plansza HTML i od nowa
      // (main.js: withClips). Nowe wideo = nowy wpis tu i opis w pl/en.projects.teraz.clips.
      clips: [
        { src: 'assets/teraz/klip-4x5.mp4', av1: 'assets/teraz/klip-4x5-av1.mp4', w: 1080, h: 1350 },
        { src: 'assets/teraz/piksele-4x5.mp4', av1: 'assets/teraz/piksele-4x5-av1.mp4', w: 1080, h: 1350 },
        { src: 'assets/teraz/odliczanie-4x5.mp4', av1: 'assets/teraz/odliczanie-4x5-av1.mp4', w: 1080, h: 1350 },
      ],
      // Okładka (live.js): czerń, organicznie płynąca niebieska łuna, logo na środku - karta na sferze i PDF.
      live: true,
      cover: { card: 'assets/teraz/cover-card.webp', '4x5': 'assets/teraz/cover-4x5.webp' },
      // Narzędzia i technologie (panel projektu) - z repozytorium projektu
      tools: ['Claude', 'React', 'TypeScript', 'Supabase', 'Stripe'],
      href: 'https://teraz.eu',      // testowo
      brandbook: 'https://teraz.eu/marka',   // księga marki projektu (panel i PDF)
      images: {
        main:    { src: 'assets/teraz/01.jpg',      w: 1600, h: 1000 },
        a:       { src: 'assets/teraz/02.jpg',      w: 1200, h: 1500 },
        b:       { src: 'assets/teraz/03.jpg',      w: 1200, h: 1500 },
      },
      // PDF 1080 × 1080 (npm run deck): zrzuty prawdziwej strony projektu, desktop 16:10 i telefon.
      deck: { desktop: 'assets/deck/teraz-desktop.jpg', phone: 'assets/deck/teraz-phone.jpg' },
    },
    {
      id: 'loom',
      title: 'loom.studio',
      type: 'studio',
      beta: true,
      year: '2026',                  // [potwierdź] - tylko w PDF
      symbol: 'loom',
      // Logo (Haus w krzywych) i sygnet - trzy figury Bauhausu - z brand kitu loom.studio (repozytorium loomstudio)
      logo:   { src: 'assets/loom/logo.svg', w: 453, h: 70 },
      sygnet: { src: 'assets/loom/sygnet.svg', mono: false },
      sphereLogo: { src: 'assets/loom/logo-sphere.svg', w: 481, h: 98, size: .828 },   // z przezroczystym marginesem w pliku (bez pasków przy obrocie sfery)
      // Okładka (live.js): papier, trzy figury Bauhausu na środku (fizyka z loom.studio), na dole pas gradientu
      // z hero, z boku pionowe logo, u góry PL / EN (język strony) i znak trybu. perLang: osobna klatka PL i EN.
      live: { perLang: true },
      // Karuzela w panelu: wideo „Krosno” → plansza HTML (figury na papierze, po 1,5 s papier odsuwa się znad gradientu) →
      // wideo „Bryła” → „Kostka” i od nowa (main.js: STEPS.loom). „Krosno” kończy się tym samym układem figur co początek planszy.
      clips: [
        { src: 'assets/loom/krosno-4x5.mp4', w: 1080, h: 1350 },   // H.264 - wersja AV1 wychodziła większa
        { src: 'assets/loom/bryla-4x5.mp4', av1: 'assets/loom/bryla-4x5-av1.mp4', w: 1080, h: 1350 },
        { src: 'assets/loom/kostka-4x5.mp4', av1: 'assets/loom/kostka-4x5-av1.mp4', w: 1080, h: 1350 },
      ],
      tools: ['Figma', 'Next.js', 'TypeScript', 'Stripe', 'Claude API'],
      // Pierwsza klatka tej grafiki (bez JS / ograniczony ruch): podgląd na stronie głównej i panel. npm run covers
      cover: { card: 'assets/loom/cover-card.webp', '4x5': 'assets/loom/cover-4x5.webp' },
      video: {
        '4x5':  { src: '', poster: 'assets/loom/video-4x5.svg',  w: 1080, h: 1350 }, // tablet pionowo (>= 768 + pionowo)
      },
      href: 'https://loomstudio.pl/pl/',
      brandbook: 'https://loomstudio.pl/pl/marka/',
      images: {
        main:    { src: 'assets/loom/01.jpg',      w: 1600, h: 1000 },
        a:       { src: 'assets/loom/02.jpg',      w: 1200, h: 1500 },
        b:       { src: 'assets/loom/03.jpg',      w: 1200, h: 1500 },
      },
      // PDF 1080 × 1080 (npm run deck): zrzuty prawdziwej strony projektu, desktop 16:10 i telefon.
      deck: { desktop: 'assets/deck/loom-desktop.jpg', phone: 'assets/deck/loom-phone.jpg' },
    },
    {
      id: 'rehab',
      title: 'reh.ab',
      type: 'pitch deck',
      year: '2026',                  // [potwierdź] - tylko w PDF
      symbol: 'rehab',
      logo:   { src: 'assets/rehab/logo.svg', w: 480, h: 120 },
      sygnet: { src: 'assets/rehab/sygnet.png', mono: false },   // favicon reh.ab: „her” na czerwieni
      sphereLogo: { src: 'assets/rehab/logo-her.svg', w: 48, h: 48, size: .5 },   // to samo „her” (odwrócone), tuszem
      // Okładka (live.js): nagłówek w jednej linii z ciasnym odstępem (przycięty krawędzią), wielkie „her”
      // z poświatą przy lewej krawędzi, zmieniające się słowa w prawym dolnym rogu. Tekst marki - po angielsku.
      live: {
        title: ['Make an', 'impact', 'toget', 'her', '.'],   // „impact” i „toget” przygasają, za „her” poświata
        ticker: ['data.', 'vision.', 'tools - put to use.'],
      },
      slides: 3,   // karuzela w panelu: nagłówek „together”, wideo z clips, fala ze strony reh.ab (live.js: startWave)
      clips: [{ src: 'assets/rehab/her-4x5.mp4', w: 1080, h: 1350 }],   // H.264, 0,35 MB - bez wersji AV1
      tools: ['HTML', 'CSS', 'JavaScript', 'Claude', 'Figma'],
      // Pierwsza klatka tej grafiki (bez JS / ograniczony ruch): podgląd na stronie głównej i panel. npm run covers
      cover: { card: 'assets/rehab/cover-card.webp', '4x5': 'assets/rehab/cover-4x5.webp' },
      video: {
        '4x5':  { src: '', poster: 'assets/rehab/video-4x5.svg',  w: 1080, h: 1350 }, // tablet pionowo (>= 768 + pionowo)
      },
      href: 'https://lumerw.github.io/reh.ab/',
      images: {
        main:    { src: 'assets/rehab/01.jpg',      w: 1600, h: 1000 },
        a:       { src: 'assets/rehab/02.jpg',      w: 1200, h: 1500 },
        b:       { src: 'assets/rehab/03.jpg',      w: 1200, h: 1500 },
      },
      // PDF 1080 × 1080 (npm run deck): zrzuty prawdziwej strony projektu, desktop 16:10 i telefon.
      deck: { desktop: 'assets/deck/rehab-desktop.jpg', phone: 'assets/deck/rehab-phone.jpg' },
    },
  ],
  // Projekt na orbicie sfery (strona główna, desktop): stała linia orbity wokół sfery i pulsująca kropka
  // (rakieta) w stałym miejscu na przedniej części orbity. Klik w kropkę otwiera panel #orbita -
  // ten sam układ co panele projektów (kadr 4:5 na wideo + opis). Poza indeksem, sferą kart i PDF.
  // [do uzupełnienia] wideo, nazwa i opis projektu - na razie zaślepki.
  orbit: {
    id: 'orbita',
    video: { src: '', poster: 'assets/orbit/video-4x5.svg', w: 1080, h: 1350 },
    tools: ['Blender', 'Adobe CC', 'Cavalry'],      // [potwierdź]
    href: '',                                         // [do uzupełnienia] link, jeśli będzie
  },

  // Archiwum prac (wiersz 01 w Portfolio → folder Google Drive shared.drive). Po najechaniu na wiersz
  // karta na sferze pokazuje szybki pokaz prac (preview, co FLIP_MS w main.js). Obrazy 432 × 540 WebP
  // robi `node tools/build-previews.mjs <folder z pracami>`; `from` = numer pliku źródłowego (01_…, 02_…).
  // PDF bierze pełne kadry z private/archive/NN.jpg (pdf: które z nich trafiają na stronę archiwum).
  archive: {
    id: 'archiwum',
    // ?v=2 w adresach podglądów i znaków: pliki mają długi cache (7 dni) - po podmianie obrazków podbij numer
    sphereLogo: { src: 'assets/archive/drive-sphere.svg?v=2', w: 64, h: 64, size: .42 },
    preview: [
      { from: '01' }, { from: '04' }, { from: '14' }, { from: '18' }, { from: '15' }, { from: '07' }, { from: '30' },
      { from: '02' }, { from: '12' }, { from: '23' }, { from: '05' }, { from: '16' }, { from: '27' }, { from: '06' },
      { from: '11' }, { from: '03' }, { from: '09' }, { from: '20' }, { from: '29' }, { from: '13' }, { from: '17' },
    ].map((p, i) => ({ ...p, src: `assets/archive/${String(i + 1).padStart(2, '0')}.webp?v=2` })),
    pdf: ['04', '01', '05', '10', '03', '07'],   // pozycje z listy preview (1 = pierwsza): Kia, Flügger, Brainer, Kia, Pet Republic, VanityStyle
  },

  // Case studies (pierwszy wiersz w Portfolio, nad archiwum i 3D): jeden szablon podstrony (render.js → caseSheet),
  // dane w items - kolejność tablicy = kolejność case'ów i nawigacji poprzedni / następny (przestawiasz, przestawiając
  // wpisy). Teksty w pl/en.cases.items[id]. Okładka: animacja w HTML/CSS (jak okładki projektów), nie wideo -
  // w miejscu [do uzupełnienia] najlepsza reklama 4:5. Podstrony leżą w <template> (budżet DOM), main.js wstawia je
  // przy pierwszym otwarciu. Materiały z Drive (04 Social Media, 05 Motion & Video, 03 Key Visuals) - dopiero po
  // zgodzie użytkownika (NDA).
  cases: {
    id: 'case-studies',
    icon: 'assets/icons/case.svg?v=2',
    sphereLogo: { src: 'assets/case/case-sphere.svg?v=2', w: 64, h: 64, size: .5 },
    // UKRYTE od 17.12.2026 (same szablony, bez treści): puste items = brak wiersza, karty na sferze, panelu i strony
    // w PDF. Gotowy case przenieś z drafts do items, potem npm run build, npm run pdf, npm run pdf -- --light.
    items: [],
    drafts: [
      { id: 'case-1', tone: 'a' },
      { id: 'case-2', tone: 'b' },
      { id: 'case-3', tone: 'c' },
    ],
  },
  // 3D & Motion (wiersz 01 w Portfolio): klik otwiera panel #motion z trzema kreacjami jak Case studies - jedna
  // naraz w układzie panelu projektu, poprzedni / następny w pętli; kolejność tablicy = kolejność w panelu; adres
  // #<id> otwiera panel na tej kreacji (wideo bez dźwięku -
  // pliki nie mają ścieżki audio), najechanie - na sferze grają po kolei krótkie klipy (sphere: [od sekundy, długość];
  // assets/motion/sphere/<id>.mp4 + .webp, build-previews.mjs). stills: sekundy klatek do PDF (private/motion/).
  motion: {
    id: 'motion',
    sphereLogo: { src: 'assets/motion/3d-word.svg', w: 136, h: 92, size: .5 },   // napis „3D” (Helvetica Bold w krzywych, z przezroczystym marginesem)
    // logo przy narzędziach w panelu (Simple Icons, CC0): klucz = początek nazwy z items[].tools; bez logo - sama nazwa.
    // Cycles to silnik renderujący Blendera i nie ma własnego znaku, stąd „Blender (Cycles)”
    toolLogos: { 'Unreal Engine': 'assets/logos/unreal-engine.svg', Blender: 'assets/logos/blender.svg' },
    items: [
      // av1: lżejsza wersja (H.264 z src - zapas);
      // wide: 16:9 tylko dla build-previews.mjs (klatki do PDF) - strona go nie pobiera
      { id: 'nightspot', src: 'assets/motion/nightspot2-4x5.mp4', av1: 'assets/motion/nightspot2-4x5-av1.mp4', poster: 'assets/motion/nightspot2-4x5.webp', w: 1080, h: 1350, wide: 'assets/motion/nightspot2-16x9.mp4', stills: [2, 3.8, 6, 10], sphere: [3.5, 4], sphereV: 3, pdf: 'private/motion/nightspot2-16x9-3.8.jpg', tools: ['Unreal Engine 5', 'Blender'], },
      // smok: z oryginału 9:16 (1080 × 1920) przycięty do kadru panelu 4:5 - bez czarnych pasów; kadr jedzie w górę za smokiem
      { id: 'smok', src: 'assets/motion/smok-4x5.mp4', av1: 'assets/motion/smok-4x5-av1.mp4', poster: 'assets/motion/smok-4x5.webp', w: 1080, h: 1350, stills: [1.7, 4, 8, 11], sphere: [1.5, 4], sphereV: 2, pdf: 'private/motion/smok-pdf-0062.jpg', tools: ['Blender'] },
      // reactor: całe nagranie 16:9 w kadrze 4:5, góra i dół to rozmyte przedłużenie tła (bez czarnych pasów i bez przycinania)
      { id: 'reactor', src: 'assets/motion/reactor-4x5.mp4', av1: 'assets/motion/reactor-4x5-av1.mp4', poster: 'assets/motion/reactor-4x5.webp', w: 1080, h: 1350, wide: 'assets/motion/reactor-16x9.mp4', stills: [4, 11, 19, 27], sphere: [8, 4], sphereV: 2, pdf: 'private/motion/reactor-pdf-satelity.jpg', pdfCredit: 'NASA, Solar System Scope (CC BY 4.0)', tools: ['Blender (Cycles)'] },
    ],
    // pdf: kadr na stronę „3D & Motion” w PDF (private/, tylko lokalnie; smok i satelity: klatki z oryginalnych renderów, nie z wideo na stronie), pdfCredit: autorzy tekstur Ziemi; renders - zapas, PDF ich nie używa
    renders: ['reactor-exterior', 'reactor-cutaway', 'reactor-fieldlines', 'smok-full', 'smok-head', 'reactor-electrons'],
  },
};

export const pl = {
  email: 'kontakt@lumerw.com',         // przekierowanie Cloudflare Email Routing → gmail
  meta: {
    title: 'Wojciech Lumer - AI Designer, Brand & Motion · Kraków',
    description: 'Design, który działa. Projektuję identyfikacje, strony i produkty cyfrowe - od pomysłu, przez ciągłe testowanie, do wdrożenia.',
  },
  ui: {
    langSwitch: 'EN',
    langSwitchLabel: 'Switch to English',
    pdf: 'PDF ↓',
    pdfFile: 'Wojciech-Lumer-Portfolio-PL.pdf',
    indexLabel: 'Projekty',
    about: 'o mnie',
    download: 'pobierz PDF',
    downloadType: 'portfolio',
    problem: 'Problem',
    solution: 'Rozwiązanie',
    result: 'Efekt',
    view: 'zobacz projekt ↗\uFE0E',
    experience: 'Doświadczenie',
    education: 'Edukacja',
    languages: 'Języki',
    tools: 'Narzędzia',
    scope: 'Zakres',               // panel projektu
    highlights: 'Najważniejsze',   // panel projektu: punkty z deck.projects.<id>.facts
    projectSite: 'strona projektu',   // panel projektu i PDF: link (bez adresu - tekst z „wkrótce”)
    projectBrandbook: 'brandbook',
    soon: 'wkrótce',
    contact: 'Kontakt',
    copy: 'kopiuj adres',
    copied: 'skopiowano',
    clients: 'Współpracowałem z',   // podpis nad karuzelą logo
    themeDark: 'Włącz tryb ciemny',
    themeLight: 'Włącz tryb jasny',
    linkedin: 'LinkedIn',
    skip: 'Przejdź do treści',
    links: 'Profile',
    close: 'zamknij',
    steps: 'slajdy animacji',
    generator: 'Generator znaków',
    tools: 'Narzędzia',
    contactButton: 'Umów rozmowę',   // przycisk w sekcji kontakt → kalendarz (#rozmowa)
    work: 'Portfolio',               // tytuł sekcji z linkami
    sectionsLabel: 'Sekcje strony',  // nawigator przewijania (desktop)
    start: 'start',
    nav: { start: 'intro', portfolio: 'portfolio', proces: 'proces', rekomendacje: 'rekomendacje', kontakt: 'kontakt' },   // nawigator przewijania
    contactCta: 'Kontakt',           // przycisk w hero → sekcja kontakt
    askAgent: 'Zapytaj asystenta',  // przycisk obok „umów rozmowę” → panel asystenta
    recs: 'Rekomendacje',
    drive: 'Archiwum prac',         // wiersz w Portfolio → folder Google Drive
    education: 'Wykształcenie', certificates: 'Certyfikaty',   // PDF portfolio, okładka
    driveType: 'Google Drive',
    player: { play: 'Odtwórz', pause: 'Zatrzymaj', seek: 'Przewijanie animacji' },   // kontrolki wideo w 3D & Motion
    loading: 'Wczytuję animację',   // kółko na kadrze (czytnik ekranu)
    motion: '3D & Motion',          // wiersz 02 w Portfolio → panel #motion
    motionType: 'animacje 3D',
    workGroup: 'Product & Brand Design',   // mała etykieta nad projektami (teraz, loom.studio, reh.ab)
    avatar: 'Zapytaj mnie o wszystko - asystent AI', avatarSay: 'Zapytaj mnie o wszystko',   // avatarSay: napis w przycisku, który wysuwa się z awatara
    sphereHint: 'przeciągnij, żeby obrócić',
    qr: 'wersja www',
  },
  hero: {
    role: 'AI designer',                                     // podpis przy imieniu nad hasłem
    // szary tekst obok imienia, zmienia się co 3 s (main.js, ROLE_MS); czytnik ekranu czyta całą listę raz
    roles: ['AI Designer', 'Brand Designer', 'Motion & 3D Designer', 'Web Designer', 'Product Designer'],
    title: 'Design, który działa',                        // hasło (h1)
    line: 'Od pomysłu, przez ciągłe testowanie, aż do finalnego wdrożenia.',
    // telefon: hasło i zdanie zawsze w dwóch liniach - złamane po tym fragmencie (render.js, mobileBreak)
    breaks: { title: 'Design,', line: 'przez ciągłe testowanie,' },
  },
  projects: {
    teraz: {
      meta: ['produkt', 'UX/UI', 'identyfikacja', 'kod z AI'], // [potwierdź] - zakres w jednej linii panelu
      clips: ['Słowo teraz powtórzone na całym kadrze, przez które przechodzą fale różu i błękitu', 'Niebieskie pole pikseli, w którym z różowych i czarnych plam układa się litera r - znak teraz', 'Wielkie cyfry i słowo teraz przewijają się w górę jak na zegarze, z falującymi przecięciami'],
      tagline: 'Marketplace dla ekspertów z branży kreatywnej', // krótki opis pod podglądem
      lead: 'Tu i teraz znajdziesz eksperta z Twojej branży. Feedback do portfolio, alternatywa dla drogich kursów i realny zarobek dla ekspertów.',
      // Plansza animowana (reel, 15 s): plakat → słuchacz → ekspert → społeczność → rozmowa 1:1 → plakat.
      // Te same klucze w pl i en; limity znaków sprawdza `npm run build`.
      reel: {
        label: 'teraz - baza ekspertów z branży kreatywnej. Szukasz eksperta? Znajdziesz go tu, z 5+ lat praktyki. Albo sam nim zostań: dzielisz się wiedzą i zarabiasz na rozmowach. Dwie społeczności - słuchacze i eksperci - a wkrótce trzecia, łącząca obie. Rozmowa 1:1 z ekspertem, wideo 30 albo 60 minut. Porozmawiajmy tu i teraz.',
        stepL: 'Szukasz eksperta?',
        subL: 'Eksperci z branży kreatywnej z 5+ lat praktyki.',
        stepE: 'Albo sam nim zostań.',
        subE: 'Dzielisz się wiedzą i zarabiasz na rozmowach.',
        tags: ['branding', 'UX/UI', 'motion', '3D'],          // dziedziny ekspertów (scena „Szukasz eksperta?”)
        slots: ['pn 10:00', 'śr 14:30', 'pt 18:00'],          // zarezerwowane rozmowy (scena „Albo sam nim zostań”)
        community: 'Dwie społeczności.',
        communitySub: 'Słuchacze i eksperci - a wkrótce trzecia, łącząca obie.',
        claimA: 'porozmawiajmy',
        claimKey: 'tu i teraz',          // z falką pod spodem
        listener: 'słuchacz',
        listeners: 'słuchacze',
        expert: 'ekspert',
        experts: 'eksperci',
        you: 'Ty',                       // kafelek rozmowy
        callTitle: 'rozmowa 1:1 z ekspertem',
        call: 'wideo, 30 albo 60 minut',
      },
      problem: '[Problem: 2-3 zdania.]',
      solution: 'Rozmowy wideo 1:1 (30 albo 60 minut) słuchaczy z ekspertami z 5+ lat praktyki. Darmowe konto i płatność przez Escrow.',
      result: '[Efekt: 1-2 zdania lub liczby.]',
      alt: {
        video: 'teraz - animacja: baza ekspertów z branży kreatywnej - szukasz eksperta albo sam nim zostajesz; społeczność i rozmowa wideo 1:1',
        logo: 'teraz - logo',
        main: 'teraz - strona główna teraz.eu na desktopie',
        a: 'teraz - plansza marki: logo i hasło porozmawiajmy tu i teraz',
        b: 'teraz - strona teraz.eu na telefonie',
      },
    },
    loom: {
      clips: ['Trzy figury Bauhausu rozpadają się na nitki, tkają kolorowy splot i wracają do kwadratu, koła i trójkąta', 'Jedna bryła, która z każdej strony jest inną figurą: kwadratem, kołem i trójkątem, a potem układa się w siatkę', 'Obracająca się kostka z klocków w kolorach loom.studio, której ściany ciągle się przebudowują'],
      meta: ['identyfikacja', 'strona', 'wdrożenie'], // [potwierdź] - zakres w jednej linii panelu
      tagline: 'Zautomatyzowane studio projektowe z AI', // krótki opis pod podglądem
      lead: 'Projektowanie wspierane przez AI i automatyzacje. Klient ma własny panel z tablicą zadań, statusami i plikami w jednym miejscu.',
      problem: '[Problem: 2-3 zdania.]',
      solution: 'Styl inspirowany Bauhausem, font Haus, wersje PL/EN, elastyczne płatności i panel klienta z tablicą zadań. [Dopisz 1-2 zdania.]',
      result: '[Efekt: 1-2 zdania lub liczby.]',
      alt: {
        video: 'loom.studio - plansza marki: logo na osi czerni i papieru, trzy figury Bauhausu',
        logo: 'loom.studio - logo',
        main: 'loom.studio - strona główna na desktopie',
        a: 'loom.studio - plansza marki: logo na osi czerni i papieru, trzy figury Bauhausu',
        b: 'loom.studio - strona na telefonie',
      },
    },
    rehab: {
      clips: ['Obracający się walec w czarno-białą szachownicę, na jednym polu czerwone „her”'],
      meta: ['koncepcja', 'narracja', 'projekt', 'development'], // [potwierdź]
      tagline: 'Platforma łącząca gaming z psychologami i psychiatrami', // krótki opis pod podglądem
      lead: 'Pitch deck w formie strony z interaktywnym prototypem. Gracze dostają wsparcie psychologów i psychiatrów bezpośrednio na serwerach, na których rozmawiają ze swoją społecznością.',
      problem: '[Problem: 2-3 zdania.]',
      solution: 'Prezentacja inwestorska w formie strony www, bez ciasteczek i zbierania danych. [Dopisz 1-2 zdania.]',
      result: '[Efekt: 1-2 zdania lub liczby.]',
      alt: {
        video: 'reh.ab - plansza marki: hasło Make an impact together na czerwonym tle',
        logo: 'reh.ab - logo',
        main: 'reh.ab - makieta czatu na serwerze z dyżurem specjalisty',
        a: 'reh.ab - plansza marki: hasło Make an impact together na czerwonym tle',
        b: 'reh.ab - strona na telefonie',
      },
    },
  },
  // Projekt na orbicie (shared.orbit) - UKRYTY 10.12.2026 (zaślepki widoczne na stronie). Żeby włączyć: zmień orbitDraft na orbit.
  orbitDraft: {
    title: 'Patent rakiety',                          // [do uzupełnienia]
    type: 'wizualizacja patentu',                     // w pasku panelu, jak typ projektu
    tagline: '[Hasło projektu - do uzupełnienia]',
    lead: '[Opis projektu - do uzupełnienia. Wizualizacja patentu rakiety: co pokazuje, dla kogo, jak powstała.]',
    meta: ['wizualizacja 3D', 'animacja', '[do uzupełnienia]'],
    label: 'Projekt na orbicie - otwórz',             // dymek i opis kropki na orbicie
    video: '[Miejsce na wideo - wkrótce]',
  },
  // PDF portfolio: strona „Archiwum prac” (shared.archive.pdf)
  archive: {
    title: 'Archiwum prac',
    lead: 'Key visuale, banery, rich media i grafiki do social mediów, m.in. dla Flügger, Kia, W.KRUK, Kazar, MINTI Shop, Sonko, Pet Republic, Brainer i VanityStyle. Pełne archiwum jest na Google Drive.',
    open: 'otwórz archiwum na Google Drive',
  },
  // Case studies (shared.cases): etykiety szablonu i treść trzech case'ów. [do uzupełnienia] = miejsce na prawdziwe dane.
  cases: {
    row: 'Case studies', type: 'kampanie z AI',
    title: 'Case studies',
    lead: 'Kampanie reklamowe z AI: koncepcja, hooki i kreacje do Meta.',
    ui: {
      facts: { client: 'klient / branża', role: 'rola', channels: 'kanały', tools: 'narzędzia' },
      prev: 'poprzedni case', next: 'następny case', cover: 'najlepsza reklama 4:5 - [do uzupełnienia]',
    },
    items: {
      'case-1': {
        brand: 'Marka 1', tagline: '[do uzupełnienia: jedno zdanie o kampanii]',
        client: '[do uzupełnienia: branża]', role: 'AI designer - koncepcja, hooki, kreacje', channels: 'Meta (Facebook, Instagram)', tools: 'Claude · Higgsfield · Magnific · Figma · Photoshop',
        hooks: ['[hook A]', '[hook B]', '[hook C]'],
      },
      'case-2': {
        brand: 'Marka 2', tagline: '[do uzupełnienia: jedno zdanie o kampanii]',
        client: '[do uzupełnienia: branża]', role: 'AI designer - koncepcja, hooki, kreacje', channels: 'Meta (Facebook, Instagram)', tools: 'Claude · Higgsfield · Magnific · Figma · Photoshop',
        hooks: ['[hook A]', '[hook B]', '[hook C]'],
      },
      'case-3': {
        brand: 'Marka 3', tagline: '[do uzupełnienia: jedno zdanie o kampanii]',
        client: '[do uzupełnienia: branża]', role: 'AI designer - koncepcja, hooki, kreacje', channels: 'Meta (Facebook, Instagram)', tools: 'Claude · Higgsfield · Magnific · Figma · Photoshop',
        hooks: ['[hook A]', '[hook B]', '[hook C]'],
      },
    },
  },
  // PDF, strona 8 „Rekomendacje” (tools/build-pdf.mjs): sam tytuł nad rzędem kart; osoby - shared.pdfRecs.
  pdfRecs: {
    title: 'Rekomendacje',
  },
  // Panel #motion (shared.motion): tytuł, etykiety i opisy trzech kreacji (alt - też zdanie pod tytułem, note - wiersz
  // „nagranie”); lead - PDF; pdf* - strony PDF „Animacje 3D” i „Rendery 3D”
  motion: {
    pdfTitle: 'Animacje 3D', pdfQr: 'wideo na lumerw.com',
    rendersTitle: 'Rendery 3D', rendersLead: 'Field Reactor: model urządzenia z patentu, przekrój, linie pola i symulacja elektronów (Blender, Cycles). Smok FOOH: model z bloków do animacji wokół Pałacu Kultury (Blender).',
    cv: 'CV - wyślę mailem',
    title: '3D & Motion',
    lead: 'Animacje i sceny 3D: spot samochodowy w Unreal Engine, FOOH ze smokiem wokół Pałacu Kultury i wizualizacja urządzenia z patentu.',
    tools: 'narzędzia', role: 'rola',
    prev: 'poprzedni', next: 'następny',   // nawigacja między kreacjami w panelu (jak w Case studies)
    items: {
      nightspot: { short: 'Night Spot', title: 'Night Spot - spot samochodowy', role: 'koncepcja, scena, światło i kamera', alt: 'Auto nocą na mokrej ulicy w świetle neonów' },
      smok: { short: 'Smok', title: 'FOOH: smok wokół Pałacu Kultury', role: 'koncepcja, model i animacja smoka, wpasowanie w nagranie z drona', note: 'nagranie: Pexels (MART PRODUCTION)', alt: 'Czerwony smok z bloków owija się wokół Pałacu Kultury i Nauki' },
      reactor: { short: 'Field Reactor', title: 'Field Reactor - wizualizacja patentu', role: 'model 3D, fizyka pola magnetycznego, animacja', alt: 'Przekrój urządzenia Field Reactor z liniami pola' },
    },
  },
  stories: { title: 'Relacje - trzy krótkie wideo o mnie', items: ['Portfolio', 'Proces', 'Kontakt'], close: 'zamknij', prev: 'poprzednia', next: 'następna', sound: 'dźwięk',
    // sceny HTML (story-scenes.js); kroki w „Proces” biorą się z process.steps
    scenes: {
      // says: [mała linia, duża linia, mała]; od czwartego - podpisy ujęć z montażu
      portfolio: { title: 'Design, który działa', cta: 'Zobacz portfolio',
        says: [['Wojciech Lumer', 'Marki, strony, animacje'], ['Projektuję', 'identyfikacje, strony', 'i produkty cyfrowe'], ['Blender, Unreal Engine 5', 'Motion i 3D'], ['spot samochodowy', 'Night Spot'], ['FOOH, animacja 3D', 'Smok w Warszawie'], ['wizualizacja patentu, 3D', 'Field Reactor'], ['identyfikacja i animacja', 'loom.studio'], ['animacja marki, 3D', 'loom.studio'], ['marka i produkt', 'teraz'], ['animacja znaku', 'teraz']] },
      proces: { cta: 'Zobacz, jak pracuję' },
      kontakt: { hook: 'Masz pomysł?', pick: ['Wybierz dzień', 'Wybierz godzinę'], days: ['pn', 'wt', 'śr', 'cz', 'pt', 'so', 'nd'], title: 'Porozmawiajmy', line: '30 minut, online', cta: 'Wybierz termin' },
    } },
  // Bio zamiast pierwszego ekranu (#bio, kropki obok awatara; bio.js). Doświadczenie z about.experience, projekty
  // z projects, certyfikaty z shared.pdfAbout. stats: liczba z kropek (dots.js, znaki 0-9 + %) i podpis.
  bio: {
    open: 'Bio - kim jestem i co robię', back: 'wróć',
    lead: 'Łączę identyfikację, strony i ruch z AI i kodem. Na co dzień projektuję kreacje reklamowe i buduję własne produkty.',
    stats: [['200+', 'kreacji miesięcznie'], ['50+', 'firm, z którymi współpracowałem'], ['5+', 'lat na rynku']],
    experience: 'Doświadczenie', projects: 'Projekty', brands: 'Dla marek', certificates: 'Certyfikaty', languages: 'Języki',
    brandList: ['Flügger', 'Kia', 'W.KRUK', 'Kazar', 'MINTI Shop', 'Sonko', 'Pet Republic', 'Brainer', 'VanityStyle'],
  },
  about: {
    title: 'O mnie',
    portraitAlt: 'Wojciech Lumer - portret', // [potwierdź po dodaniu zdjęcia]
    bio: 'Projektuję identyfikacje, strony i produkty cyfrowe - od pomysłu, przez ciągłe testowanie, do wdrożenia. Prowadzę loom.studio, a od 2025 roku pracuję jako AI designer w Promotraffic.',
    experience: [
      { year: '2025.02 - teraz', place: 'Promotraffic', role: 'AI designer' },
      { year: '2022.01 - teraz', place: 'loom.studio', role: 'założyciel i projektant' },
      { year: '2024.01 - teraz', place: 'teraz.eu', role: 'product designer' },
      { year: '2025.01 - 2025.12', place: 'Youniversity', role: 'AI designer, freelance' },
      { year: '2024.07 - 2024.12', place: 'Ancy', role: 'designer' },
      { year: '2024.01 - 2024.07', place: 'Depilacja.pl', role: 'creative designer' },
    ],
    education: '',                   // celowo puste - nie pokazujemy (CV, asystent)
    languages: 'polski (ojczysty), angielski (C1)',
    tools: ['Figma', 'Adobe CC', 'Claude', 'Magnific', 'Cavalry', 'Blender', 'Adtron (rich media)', 'ClickUp', 'HTML/CSS'],
  },
  // Marka osobista w jednym zdaniu - asystent AI (pytania o markę, kolory, fonty)
  brand: 'Moja marka osobista: czerń, biel, cienka linia 1 px, Helvetica i dużo pustej przestrzeni. Kolory i gradienty mają tylko marki projektów, wyjątek - tęczowa poświata asystenta AI.',
  // AI Act checker (panel #ai-act, checker.js): kopia UI i tekstów reguł. Silnik: checker-rules.js (ruleset 1.0.0
  // z projektu AI Label Check), analiza pliku: checker-inspect.js. Wszystko w przeglądarce, bez wysyłania plików.
  checker: {
    title: 'AI Act checker',
    line: 'Sprawdź przed publikacją, czy kreacja wymaga oznaczenia „AI” według art. 50 AI Act - w jakiej formie i gdzie.',
    privacy: 'Pliki są analizowane w Twojej przeglądarce i nigdzie nie są wysyłane.',
    disclaimer: 'Narzędzie wspiera decyzję, nie jest poradą prawną. Reguły w wersji {v} czekają na przegląd prawnika.',
    channels: 'Gdzie opublikujesz?',
    platforms: { meta: 'Facebook, Instagram', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn' },
    drop: 'Upuść pliki albo kliknij, żeby wybrać',
    dropMeta: 'grafiki i KV, PDF, wideo, audio, tekst',
    reading: 'czytam metadane…',
    unsupported: 'Nie rozpoznaję formatu pliku {name}.',
    kinds: { image: 'grafika', video: 'wideo', audio: 'audio', pdf: 'PDF', text: 'tekst' },
    project: 'Wynik dla {n}',
    files: { one: 'pliku', few: 'plików', many: 'plików' },
    waiting: 'odpowiedz na pytania przy plikach',
    applyAll: 'zastosuj te odpowiedzi do wszystkich plików',
    remove: 'usuń',
    clear: 'wyczyść',
    change: 'zmień odpowiedzi',
    next: 'dalej',
    metadata: 'Metadane',
    signals: {
      c2pa: 'C2PA: treść wygenerowana lub edytowana przez AI',
      c2paPlain: 'manifest C2PA',
      iptc: 'IPTC: {type}',
      trace: 'ślad generatora: {detail}',
      camera: 'EXIF aparatu',
      stripped: 'brak metadanych',
      none: 'brak śladów AI w metadanych',
    },
    questions: {
      Q0: { q: 'Czy przy tworzeniu lub edycji użyto generatywnego AI?', hint: 'np. Midjourney, Firefly, generatywne wypełnienie w Photoshopie, głos z ElevenLabs', a: { yes: 'tak', no: 'nie', unknown: 'nie wiem' } },
      Q0_CONFIRM: { q: 'Metadane pliku wskazują AI. Potwierdzasz, że AI nie było użyte?', hint: 'Sprzeczność zostanie zapisana i oznaczona do konsultacji prawnej.', a: { true: 'tak, potwierdzam', false: 'zmieniam odpowiedź' } },
      A1: { q: 'Jak użyto AI?', hint: 'Istotna zmiana: zmienia, co lub kogo widać, dodaje albo usuwa osoby czy obiekty, zmienia wygląd produktu. Retusz: kolor, szum, upscaling, drobne defekty.', a: { generated: 'całość wygenerowana', substantial: 'istotna zmiana treści', retouch: 'tylko retusz techniczny' } },
      A2: { q: 'Czy treść przedstawia coś, co istnieje naprawdę?', hint: 'Zaznacz wszystko, co pasuje.', a: { person: 'prawdziwą osobę', object: 'istniejący produkt lub obiekt', place: 'rozpoznawalne miejsce', entity: 'markę lub firmę', event: 'prawdziwe wydarzenie', none: 'nic z tych' } },
      A3: { q: 'Czy odbiorca mógłby wziąć to za prawdziwe?', hint: 'Fotorealizm albo realistyczny głos - tak. Ilustracja, bajkowe 3D, fantastyka - nie.', a: { yes: 'tak, wygląda autentycznie', no: 'nie, to wyraźna stylizacja' } },
      A4: { q: 'Czy to ewidentnie artystyczny, satyryczny albo fikcyjny utwór?', hint: 'Zwykła reklama nie jest domyślnie utworem artystycznym - potrzebny wyraźnie fikcyjny koncept.', a: { yes: 'tak', no: 'nie', unclear: 'trudno powiedzieć' } },
      B1: { q: 'Czy tekst informuje opinię publiczną o sprawach interesu publicznego?', hint: 'np. artykuł, komunikat zdrowotny, społeczny, polityczny lub ekonomiczny. Zwykła reklama produktu - zwykle nie.', a: { yes: 'tak', no: 'nie' } },
      B2: { q: 'Czy tekst przeszedł ludzką weryfikację i ktoś ponosi za niego odpowiedzialność redakcyjną?', hint: '', a: { yes: 'tak', no: 'nie' } },
    },
    verdicts: { REQUIRED: 'Oznaczenie wymagane', REQUIRED_LIGHT: 'Wymagane, forma ograniczona', UNRESOLVED: 'Do konsultacji prawnej', RECOMMENDED: 'Oznaczenie zalecane', NOT_REQUIRED: 'Oznaczenie niewymagane' },
    rules: {
      'A50.NA.01': 'Nie użyto AI i metadane temu nie przeczą - art. 50 nie ma zastosowania.',
      'A50.CONFLICT.01': 'Odpowiedź „bez AI” jest sprzeczna z metadanymi pliku - taki przypadek powinien ocenić prawnik.',
      'A50.4.EDIT.01': 'Tylko retusz techniczny bez zmiany sensu - analogia do wyłączenia dla standardowej edycji.',
      'A50.4.GREY.01': 'Treść wygląda autentycznie, ale nie przedstawia niczego istniejącego - szara strefa, oznaczenie zalecane.',
      'A50.4.STYL.01': 'Wyraźna stylizacja - odbiorca nie weźmie tego za prawdziwe, więc to nie deepfake.',
      'A50.4.ART.01': 'Deepfake w ewidentnie artystycznym lub fikcyjnym utworze - wystarczy dyskretne ujawnienie, które nie przeszkadza w odbiorze.',
      'A50.4.ART.02': 'Deepfake w reklamie na granicy fikcji - przypadek graniczny do oceny prawnika.',
      'A50.4.DF.01': 'Deepfake (art. 3 pkt 60): przedstawia coś istniejącego i może zostać uznany za autentyczny - trzeba to ujawnić (art. 50 ust. 4).',
      'A50.4.TXT.00': 'Tekst nie dotyczy spraw interesu publicznego - art. 50 ust. 4 go nie obejmuje.',
      'A50.4.TXT.ED': 'Tekst przeszedł kontrolę redakcyjną - oznaczenie niewymagane. Zachowaj dowód weryfikacji.',
      'A50.4.TXT.01': 'Tekst AI o sprawach interesu publicznego bez kontroli redakcyjnej - trzeba to ujawnić (art. 50 ust. 4).',
    },
    pending: 'interpretacja czeka na przegląd prawnika',
    howTo: 'Jak oznaczyć',
    labels: {
      'LBL.STATIC_GRAPHIC.FULL': 'Ikona „AI” widoczna na kreacji (opcjonalnie „AI GENERATED” albo „AI MODIFIED”), kontrastowa, poza strefą ucinaną przez interfejs platformy.',
      'LBL.STATIC_GRAPHIC.LIGHT': 'Mała ikona w rogu albo informacja w opisie lub podpisie.',
      'LBL.VIDEO.FULL': 'Oznaczenie od pierwszej klatki z treścią AI (co najmniej kilka sekund) i w opisie; przy dłuższych deepfake\'ach rozważ stałe.',
      'LBL.VIDEO.LIGHT': 'Plansza lub napis w czołówce albo tyłówce i wzmianka w opisie.',
      'LBL.AUDIO.FULL': 'Komunikat głosowy na początku nagrania.',
      'LBL.AUDIO.LIGHT': 'Wzmianka w opisie lub w creditsach.',
      'LBL.PDF_PRINT.FULL': 'Oznaczenie przy obrazie, którego dotyczy - podpis albo ikona.',
      'LBL.PDF_PRINT.LIGHT': 'Nota w stopce lub w creditsach.',
      'LBL.TEXT.FULL': 'Nota przy tekście - przed nim albo na jego początku.',
    },
    always: 'Zawsze: przy pierwszym kontakcie odbiorcy z treścią, czytelnie i z tekstem alternatywnym.',
    flagsTitle: 'Warto wiedzieć',
    flags: {
      'F.META.01': 'Plik nie ma metadanych. Jeśli generator dodał znaczniki C2PA, nie usuwaj ich przy eksporcie (art. 50 ust. 2).',
      'F.IMG.01': 'Wizerunek prawdziwej osoby wymaga zgody na rozpowszechnianie (art. 81 prawa autorskiego), niezależnie od AI.',
      'F.TM.01': 'W kadrze są cudze logo lub znaki towarowe.',
      'F.PLAT.META': 'Facebook i Instagram: przy publikacji realistycznej treści AI włącz etykietę „AI info”.',
      'F.PLAT.TIKTOK': 'TikTok: realistyczne treści AI oznacz przełącznikiem „AI-generated content” w ustawieniach posta.',
      'F.PLAT.YOUTUBE': 'YouTube: realistyczne treści zmienione lub syntetyczne zgłoś w YouTube Studio przy przesyłaniu.',
      'F.PLAT.LINKEDIN': 'LinkedIn: zachowaj metadane C2PA - LinkedIn pokazuje je jako ikonę „CR” przy treści.',
    },
    overlay: {
      open: 'nałóż oznaczenie',
      corner: 'róg',
      corners: { tl: 'lewy górny', tr: 'prawy górny', bl: 'lewy dolny', br: 'prawy dolny' },
      text: 'z napisem',
      generated: 'AI GENERATED',
      modified: 'AI MODIFIED',
      download: 'pobierz PNG',
    },
  },
  // Kontrast checker (panel #kontrast, contrast.js + contrast-core.js): czytelność typografii na grafice.
  contrast: {
    title: 'Kontrast checker',
    line: 'Sprawdź, czy tekst na grafice jest czytelny - kontrast z tłem, cienie pod literami, wielkość - i pobierz poprawioną wersję.',
    privacy: 'Grafika jest analizowana w Twojej przeglądarce i nigdzie nie jest wysyłana.',
    method: 'Kontrast liczony wzorem WCAG 2.2. Wielkość tekstu szacowana z wysokości liter w pikselach grafiki.',
    drop: 'Upuść grafikę, wklej zrzut ekranu (⌘V) albo kliknij, żeby wybrać',
    dropMeta: 'KV, banery, posty, zrzuty stron - JPG, PNG, WebP',
    detect: 'wykryj tekst',
    hint: 'Zaznacz tekst na grafice, przeciągając po nim. Możesz zaznaczyć kilka miejsc.',
    none: 'Nie znalazłem tekstu - zaznacz go ręcznie.',
    level: 'poziom',
    mode: 'poprawka',
    modes: { auto: 'automatycznie', text: 'tylko tekst', bg: 'tylko tło' },
    before: 'przed', after: 'po',
    download: 'pobierz poprawioną PNG',
    another: 'inna grafika',
    remove: 'usuń',
    region: 'Tekst {n}',
    size: 'litery ok. {px} px',
    large: 'duży tekst', normal: 'zwykły tekst',
    typical: 'kontrast z tłem',
    worst: 'w najsłabszym miejscu',
    edge: 'na krawędzi liter',
    pass: 'spełnia {level}',
    fail: 'nie spełnia {level} - potrzeba {min}:1',
    afterFix: 'po poprawce: {r}:1',
    textColor: 'tekst',
    issues: {
      low: 'Za niski kontrast liter z tłem.',
      busy: 'Tło pod tekstem jest niejednolite - w najjaśniejszych lub najciemniejszych miejscach litery giną.',
      halo: 'Cień albo poświata pod literami ma jasność zbliżoną do tekstu - rozmywa krawędzie zamiast je wzmacniać.',
      shadowOk: 'Cień pod literami wzmacnia krawędzie - warto go zostawić.',
      small: 'Tekst jest mały - przy tej wielkości kontrast musi być wyższy, a cienie łatwo go rozmywają.',
      ok: 'Tekst jest czytelny.',
    },
    changes: {
      text: 'Tekst {dir} do {hex}.',
      lighter: 'rozjaśniony', darker: 'przyciemniony',
      bg: 'Tło pod tekstem {dir} o {pct}% (miękko, z wygaszeniem na brzegach).',
      bgDarker: 'przyciemnione', bgLighter: 'rozjaśnione',
      plate: 'Tło pod tekstem (przycisk, etykieta) {dir} do {hex}.',
      none: 'Nie trzeba nic zmieniać.',
    },
  },
  generator: {
    title: 'Generator znaków',
    brief: 'opisz markę, np. kawiarnia, ciepło, rzemiosło', briefLabel: 'opis marki',
    ai: 'Wygeneruj ze mną', thinking: 'projektuję…', picking: 'wybieram z {n} wersji…', aiError: 'nie mogę teraz odpowiedzieć - wylosowałem znak algorytmem.',
    color: 'kolor znaku', hex: 'kolor w zapisie HEX', palette: 'paleta kolorów',
    complexity: 'złożoność', style: 'styl: kwadratowy - obły',
    roll: 'Losuj', download: 'pobierz SVG', code: 'kopiuj kod SVG', copied: 'skopiowano kod SVG',
    no: 'znak nr', custom: 'znak autorski',
  },

  cv: {
    file: 'Wojciech-Lumer-CV-PL.pdf',
    // Doświadczenie w CV: logo firm (nazwy z shared.clients albo cvLogos), klikalne
    jobs: [
      { year: '2025.02 - teraz', logos: ['promotraffic'] },
      { year: '2025.01 - 2025.12', logos: ['Youniversity'] },
      { year: '2024.07 - 2024.12', logos: ['Ancy'] },
      { year: '2024.01 - 2024.07', logos: ['depilacja.pl'] },
      { year: '2022.01 - teraz', logos: ['loom.studio'] },
    ],
    projects: 'Projekty',
    experience: 'Doświadczenie',
    skills: 'Kompetencje',
    tools: 'Narzędzia',
    view: 'zobacz ↗\uFE0E',
    call: 'umów rozmowę ↗\uFE0E',
    portfolio: 'portfolio',
    skillsList: ['identyfikacja wizualna', 'UX/UI i projekt stron', 'front-end: HTML, CSS, JS, Next.js', 'projektowanie i development z AI', 'dostępność WCAG 2.2', 'grafika i motion generowane z AI'],
    line: ['Od pomysłu, przez ciągłe testowanie, aż do finalnego wdrożenia.'],   // CV: skrócone zdanie z hero w dwóch liniach
  },
  // PDF 1080 × 1080 (npm run deck): karuzela na LinkedIn / Instagram, linki klikalne.
  deck: {
    file: 'Wojciech-Lumer-Portfolio-1080-PL.pdf',
    label: 'portfolio 2026',
    back: 'spis',                    // link powrotu na każdym slajdzie
    contactRow: 'kontakt',           // ostatni wiersz spisu
    visit: 'zobacz projekt ↗\uFE0E',
    soon: 'strona wkrótce online',
    scope: 'Zakres',
    facts: 'W skrócie',
    contactTitle: 'Porozmawiajmy.',
    site: 'portfolio online',
    projects: {
      teraz: { facts: ['rozmowy wideo 1:1', 'doświadczeni eksperci', '0% prowizji w becie'] },
      loom: { facts: ['panel klienta z tablicą zadań', 'elastyczne płatności', 'asystent AI na stronie, wersje PL i EN'] },
      rehab: { facts: ['wsparcie psychiczne tam, gdzie są gracze', 'serwery z psychologiem, który sam gra', '12-tygodniowy pilotaż z 4 miarami sukcesu'] },
    },
  },

  // Kalendarz rezerwacji (panel #rozmowa, Cal.com)
  // Sekcja „Jak pracuję” (między Portfolio a Rekomendacjami): 3 kroki - nazwa, jedno zdanie, co dostaje klient.
  process: {
    title: 'Jak pracuję',
    get: 'Efekt:',
    steps: [
      { title: 'Discovery', text: 'Zaczynam od pytań: jaki jest cel, dla kogo projektujemy i co nas ogranicza.', result: 'jasny brief i plan działania' },
      { title: 'Projektowanie', text: 'Moodboard i projekty zgodne z briefem.', result: 'gotowy design i spójny system' },
      { title: 'Wdrożenie', text: 'Publikuję, mierzę wyniki i poprawiam na podstawie danych.', result: 'w pełni działający design' },
    ],
  },
  booking: {
    title: 'Umów rozmowę',
    short: '30 minut · online',   // kalendarz w sekcji Kontakt: nagłówek i nazwy trzech kroków
    steps: ['Wybierz dzień', 'Wybierz godzinę', 'Twoje dane'], back: 'wróć',
    intro: 'Porozmawiajmy o Twoim projekcie. Wybierz dzień i godzinę.',
    // kolumna informacji obok kalendarza (desktop: po lewej, telefon: nad kalendarzem)
    facts: ['30 minut', 'online - potwierdzenie i link do spotkania od razu na e-mail'],
    length: 'Długość rozmowy',
    loading: 'sprawdzam wolne terminy',
    empty: 'Brak wolnych terminów w najbliższych tygodniach. Napisz do mnie:',
    day: 'Dzień',
    time: 'Godzina',
    tz: 'Twoja strefa czasowa',
    name: 'Imię i nazwisko',
    email: 'E-mail',
    note: 'O czym chcesz porozmawiać? (opcjonalnie)',
    submit: 'Zarezerwuj',
    sending: 'Rezerwuję…',
    change: 'zmień termin',
    done: 'Gotowe - rozmowa zarezerwowana:',
    doneNote: 'Potwierdzenie i link do spotkania są już w drodze na Twój e-mail.',
    error: 'Nie udało się zarezerwować. Spróbuj jeszcze raz albo napisz:',
    taken: 'Ten termin właśnie się zajął - wybierz inny.',
    badEmail: 'Na ten adres nie da się wysłać potwierdzenia - sprawdź e-mail albo podaj inny.',
    nojs: 'Kalendarz działa z włączonym JavaScriptem. Napisz:',
  },
  // Asystent AI: panel #agent. answers = tryb lokalny (bez shared.agent.endpoint).
  agent: {
    button: 'zapytaj AI',
    title: 'Zapytaj mnie',
    hello: 'Cześć! Jestem asystentem AI tego portfolio. Zapytaj o projekty, doświadczenie, narzędzia albo o to, jak się skontaktować z Wojciechem.',
    suggestions: ['Jakie projekty zrobił Wojciech?', 'Jakich narzędzi używa?', 'Jak umówić rozmowę?'],
    // FAQ obok czatu (tylko szerokie ekrany, od 1200 px). Odpowiedzi wyłącznie z treści strony.
    faqTitle: 'Częste pytania',
    faqAsk: 'zapytaj asystenta',
    faq: [
      { q: 'Jak wygląda współpraca?', a: 'W trzech krokach: discovery (cel, odbiorcy i ograniczenia - efektem jest jasny brief i plan działania), projektowanie (moodboard i projekty zgodne z briefem) i wdrożenie (publikacja, mierzenie wyników i poprawki na podstawie danych). Na końcu jest w pełni działający design.' },
      { q: 'Ile kosztuje projekt?', a: 'To zależy od zakresu. Wycenę i plan dostajesz po pierwszej rozmowie.' },
      { q: 'Czy zajmujesz się też wdrożeniem?', a: 'Tak - projektuję od pomysłu do wdrożenia, żeby powstała działająca rzecz, nie tylko makiety.' },
      { q: 'Jak używasz AI w pracy?', a: 'AI pomaga mi szybko sprawdzić więcej wariantów projektu. Na co dzień pracuję jako AI designer w Promotraffic.' },
      { q: 'Co projektujesz?', a: 'Identyfikacje, strony i produkty cyfrowe. Prowadzę też loom.studio - zautomatyzowane studio projektowe z AI.' },
      { q: 'Jakie narzędzia AI zbudował Wojciech?', a: 'Sam zbudował z Claude: plugin do Figmy, AI Act checker (sprawdza, czy kreacja wymaga oznaczenia „AI”), checker kontrastu WCAG i asystenta AI tej strony (Claude + Cloudflare Worker). Oba checkery działają na tej stronie.', links: [['AI Act checker', '#ai-act'], ['checker kontrastu', '#kontrast']] },
      { q: 'Jakie ma doświadczenie w reklamie?', a: 'Od 02.2025 jako AI designer w agencji performance marketingowej projektuje kreacje reklamowe pod kampanie Meta, z AI w procesie, i wiele wariantów do testów A/B (Higgsfield, Magnific, Adobe CC, Claude). Reklamy rich media robi w Adtronie. W 2025 był też freelancerem w Youniversity (AI designer), a w 2024 pracował w Ancy (designer) i Depilacja.pl (creative designer).' },
      { q: 'Jak się skontaktować?', a: 'Najszybciej mailem albo przez kalendarz na stronie: rozmowa online, 30 minut.' },
    ],
    label: 'Twoje pytanie',
    placeholder: 'Zadaj pytanie…',
    send: 'Wyślij',
    log: 'Rozmowa z asystentem',
    typing: 'asystent pisze',
    note: 'Odpowiedzi powstają z treści tego portfolio i mogą być niepełne. W ważnych sprawach napisz maila.',
    nojs: 'Czat działa z włączonym JavaScriptem. Napisz maila:',
    offline: 'Nie mogę teraz połączyć się z AI - odpowiadam z treści strony.',
    answers: {
      greeting: 'Cześć! O co chcesz zapytać?',
      thanks: 'Proszę bardzo. Jeśli chcesz porozmawiać o współpracy, napisz do Wojciecha.',
      about: 'Ze strony:',
      projects: 'Projekty w portfolio:',
      process: 'Współpraca wygląda tak - 3 kroki:',
      open: 'otwórz projekt',
      site: 'strona projektu ↗\uFE0E',
      contact: 'Najszybciej mailem:',
      call: 'umów rozmowę',
      tools: 'Narzędzia:',
      experience: 'Doświadczenie:',
      education: 'Wykształcenie:',
      languages: 'Języki:',
      brandLink: 'otwórz generator znaków',
      pdf: 'Pełne portfolio jest w PDF:',
      pdfLink: 'pobierz PDF',
      unknown: 'Tego nie ma w portfolio. Zapytaj Wojciecha bezpośrednio:',
    },
  },
  contact: {
    title: 'Kontakt',
    line: 'Chętnie porozmawiam o Twoim projekcie.',
    rows: { mail: 'E-mail', agent: 'Asystent AI' },   // etykiety wierszy (desktop)
  },
};

export const en = {
  email: 'contact@lumerw.com',         // przekierowanie Cloudflare Email Routing → gmail
  meta: {
    title: 'Wojciech Lumer - AI Designer, Brand & Motion · Kraków',
    description: 'Design is how it works. I design identities, websites and digital products - from idea, through continuous testing, to launch.',
  },
  ui: {
    langSwitch: 'PL',
    langSwitchLabel: 'Przełącz na polski',
    pdf: 'PDF ↓',
    pdfFile: 'Wojciech-Lumer-Portfolio-EN.pdf',
    indexLabel: 'Projects',
    about: 'about',
    download: 'download PDF',
    downloadType: 'portfolio',
    problem: 'Problem',
    solution: 'Solution',
    result: 'Result',
    view: 'view project ↗\uFE0E',
    experience: 'Experience',
    education: 'Education',
    languages: 'Languages',
    tools: 'Tools',
    scope: 'Scope',
    highlights: 'Highlights',
    projectSite: 'project site',
    projectBrandbook: 'brand book',
    soon: 'soon',
    contact: 'Contact',
    copy: 'copy address',
    copied: 'copied',
    clients: 'I have worked with',
    themeDark: 'Switch to dark mode',
    themeLight: 'Switch to light mode',
    linkedin: 'LinkedIn',
    skip: 'Skip to content',
    links: 'Profiles',
    close: 'close',
    steps: 'animation slides',
    generator: 'Mark generator',
    tools: 'Tools',
    contactButton: 'Book a call',
    work: 'Portfolio',
    sectionsLabel: 'Page sections',
    start: 'start',
    nav: { start: 'intro', portfolio: 'portfolio', proces: 'process', rekomendacje: 'kind words', kontakt: 'contact' },
    contactCta: 'Contact',
    askAgent: 'Ask my assistant',
    recs: 'Kind words',
    drive: 'Work archive',
    education: 'Education', certificates: 'Certificates',
    driveType: 'Google Drive',
    player: { play: 'Play', pause: 'Pause', seek: 'Seek' },
    loading: 'Loading the animation',
    motion: '3D & Motion',
    motionType: '3D animation',
    workGroup: 'Product & Brand Design',
    avatar: 'Ask me anything - AI assistant', avatarSay: 'Ask me anything',
    sphereHint: 'drag to rotate',
    qr: 'website',
  },
  hero: {
    role: 'AI designer',
    roles: ['AI Designer', 'Brand Designer', 'Motion & 3D Designer', 'Web Designer', 'Product Designer'],
    title: 'Design is how it works',
    line: 'From idea, through continuous testing, all the way to final launch.',
    breaks: { title: 'Design is how', line: 'through continuous testing,' },
  },
  projects: {
    teraz: {
      meta: ['product', 'UX/UI', 'identity', 'AI-assisted build'],   // zakres w jednej linii panelu
      clips: ['The word teraz repeated across the frame, with waves of pink and blue passing through it', 'A field of blue pixels where pink and black patches settle into the letter r, the teraz mark', 'Huge digits and the word teraz scroll past like a clock, sliced by rippling cuts'],
      tagline: 'A marketplace for experts from the creative industry', // krótki opis pod podglądem
      lead: 'Find an expert from your industry, here and now. Portfolio feedback, an alternative to expensive courses and real earnings for experts.',
      // Plansza animowana (reel, 15 s). Słuchacz po angielsku: „listener” (decyzja właściciela; teraz.eu używa „learner”).
      reel: {
        label: 'teraz - a base of creative industry experts. Looking for an expert? Find one here, with 5+ years of practice. Or become one yourself: share what you know and earn from your calls. Two communities - listeners and experts - and soon a third that joins them. A 1:1 call with an expert, video, 30 or 60 minutes. Let’s talk here and now.',
        stepL: 'Looking for an expert?',
        subL: 'Creative industry experts with 5+ years of practice.',
        stepE: 'Or become one yourself.',
        subE: 'Share what you know and earn from your calls.',
        tags: ['branding', 'UX/UI', 'motion', '3D'],
        slots: ['Mon 10:00', 'Wed 14:30', 'Fri 18:00'],
        community: 'Two communities.',
        communitySub: 'Listeners and experts - and soon a third that joins them.',
        claimA: 'let’s talk',            // apostrof jak u teraz („Let’s talk”)
        claimKey: 'here and now',
        listener: 'listener',
        listeners: 'listeners',
        expert: 'expert',
        experts: 'experts',
        you: 'you',
        callTitle: '1:1 call with an expert',
        call: 'video, 30 or 60 minutes',
      },
      problem: '[Problem: 2-3 sentences.]',
      solution: '1:1 video calls (30 or 60 minutes) between listeners and experts with 5+ years of practice. A free account and payment via Escrow.',
      result: '[Result: 1-2 sentences or numbers.]',
      alt: {
        video: 'teraz - animation: a base of creative industry experts - look for an expert or become one; the community and a 1:1 video call',
        logo: 'teraz - logo',
        main: 'teraz - the teraz.eu home page on desktop',
        a: 'teraz - brand board: logo and the line let’s talk here and now',
        b: 'teraz - teraz.eu on a phone',
      },
    },
    loom: {
      clips: ['Three Bauhaus figures split into threads, weave a colourful fabric and return to a square, circle and triangle', 'One solid that looks like a different figure from each side: square, circle and triangle, then multiplies into a grid', 'A rotating cube of blocks in the loom.studio colours whose faces keep rebuilding'],
      meta: ['identity', 'website', 'build'],
      tagline: 'An automated, AI-driven design studio', // krótki opis pod podglądem
      lead: 'Design powered by AI and automation. Each client gets their own portal with a task board, statuses and files in one place.',
      problem: '[Problem: 2-3 sentences.]',
      solution: 'Bauhaus-inspired style, the Haus typeface, PL/EN versions, flexible payments and a client portal with a task board. [Add 1-2 sentences.]',
      result: '[Result: 1-2 sentences or numbers.]',
      alt: {
        video: 'loom.studio - brand board: logo on the black and paper axis, three Bauhaus figures',
        logo: 'loom.studio - logo',
        main: 'loom.studio - home page on desktop',
        a: 'loom.studio - brand board: logo on the black and paper axis, three Bauhaus figures',
        b: 'loom.studio - the site on a phone',
      },
    },
    rehab: {
      clips: ['A rotating black and white checkerboard cylinder with a red “her” on one square'],
      meta: ['concept', 'narrative', 'design', 'development'],
      tagline: 'A platform connecting gaming with psychologists and psychiatrists', // krótki opis pod podglądem
      lead: 'A pitch deck as a website with an interactive prototype. Players get support from psychologists and psychiatrists right on the servers where they talk with their community.',
      problem: '[Problem: 2-3 sentences.]',
      solution: 'An investor presentation built as a website, with no cookies and no data collection. [Add 1-2 sentences.]',
      result: '[Result: 1-2 sentences or numbers.]',
      alt: {
        video: 'reh.ab - brand board: the line Make an impact together on red',
        logo: 'reh.ab - logo',
        main: 'reh.ab - chat mockup of a server with a specialist on duty',
        a: 'reh.ab - brand board: the line Make an impact together on red',
        b: 'reh.ab - the site on a phone',
      },
    },
  },
  // Project on the orbit (shared.orbit) - HIDDEN 10.12.2026 (placeholders were visible). To enable: rename orbitDraft to orbit.
  orbitDraft: {
    title: 'Rocket patent',                           // [to fill in]
    type: 'patent visualisation',
    tagline: '[Project tagline - to fill in]',
    lead: '[Project description - to fill in. A visualisation of a rocket patent: what it shows, for whom, how it was made.]',
    meta: ['3D visualisation', 'animation', '[to fill in]'],
    label: 'Project on the orbit - open',
    video: '[Video placeholder - coming soon]',
  },
  archive: {
    title: 'Work archive',
    lead: 'Key visuals, banners, rich media and social media design, for brands such as Flügger, Kia, W.KRUK, Kazar, MINTI Shop, Sonko, Pet Republic, Brainer and VanityStyle. The full archive is on Google Drive.',
    open: 'open the archive on Google Drive',
  },
  pdfRecs: {
    title: 'Recommendations',
  },
  cases: {
    row: 'Case studies', type: 'AI campaigns',
    title: 'Case studies',
    lead: 'AI ad campaigns: concept, hooks and creatives for Meta.',
    ui: {
      facts: { client: 'client / industry', role: 'role', channels: 'channels', tools: 'tools' },
      prev: 'previous case', next: 'next case', cover: 'best 4:5 ad - [to be added]',
    },
    items: {
      'case-1': {
        brand: 'Brand 1', tagline: '[to be added: one sentence about the campaign]',
        client: '[to be added: industry]', role: 'AI designer - concept, hooks, creatives', channels: 'Meta (Facebook, Instagram)', tools: 'Claude · Higgsfield · Magnific · Figma · Photoshop',
        hooks: ['[hook A]', '[hook B]', '[hook C]'],
      },
      'case-2': {
        brand: 'Brand 2', tagline: '[to be added: one sentence about the campaign]',
        client: '[to be added: industry]', role: 'AI designer - concept, hooks, creatives', channels: 'Meta (Facebook, Instagram)', tools: 'Claude · Higgsfield · Magnific · Figma · Photoshop',
        hooks: ['[hook A]', '[hook B]', '[hook C]'],
      },
      'case-3': {
        brand: 'Brand 3', tagline: '[to be added: one sentence about the campaign]',
        client: '[to be added: industry]', role: 'AI designer - concept, hooks, creatives', channels: 'Meta (Facebook, Instagram)', tools: 'Claude · Higgsfield · Magnific · Figma · Photoshop',
        hooks: ['[hook A]', '[hook B]', '[hook C]'],
      },
    },
  },
  motion: {
    pdfTitle: '3D animation', pdfQr: 'videos on lumerw.com',
    rendersTitle: '3D renders', rendersLead: 'Field Reactor: a model of the patented device, cutaway, field lines and an electron simulation (Blender, Cycles). FOOH dragon: a block-built model animated around the Palace of Culture (Blender).',
    cv: 'CV - on request by email',
    title: '3D & Motion',
    lead: '3D animation and scenes: a car spot in Unreal Engine, a FOOH dragon around the Palace of Culture in Warsaw and a visualisation of a patented device.',
    tools: 'tools', role: 'role',
    prev: 'previous', next: 'next',
    items: {
      nightspot: { short: 'Night Spot', title: 'Night Spot - car spot', role: 'concept, scene, lighting and camera', alt: 'A car at night on a wet street lit by neon' },
      smok: { short: 'Dragon', title: 'FOOH: dragon around the Palace of Culture', role: 'concept, dragon model and animation, match to drone footage', note: 'footage: Pexels (MART PRODUCTION)', alt: 'A red block dragon wrapping around the Palace of Culture and Science' },
      reactor: { short: 'Field Reactor', title: 'Field Reactor - patent visualisation', role: '3D model, magnetic field physics, animation', alt: 'Cutaway of the Field Reactor device with field lines' },
    },
  },
  stories: { title: 'Stories - three short videos about me', items: ['Portfolio', 'Process', 'Contact'], close: 'close', prev: 'previous', next: 'next', sound: 'sound',
    scenes: {
      portfolio: { title: 'Design is how it works', cta: 'See the portfolio',
        says: [['Wojciech Lumer', 'Brands, websites, motion'], ['I design', 'identities, websites', 'and digital products'], ['Blender, Unreal Engine 5', 'Motion and 3D'], ['car spot', 'Night Spot'], ['FOOH, 3D animation', 'Dragon in Warsaw'], ['patent visualisation, 3D', 'Field Reactor'], ['identity and motion', 'loom.studio'], ['brand animation, 3D', 'loom.studio'], ['brand and product', 'teraz'], ['logo animation', 'teraz']] },
      proces: { cta: 'See how I work' },
      kontakt: { hook: 'Got an idea?', pick: ['Pick a day', 'Pick a time'], days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], title: 'Let’s talk', line: '30 minutes, online', cta: 'Pick a time' },
    } },
  bio: {
    open: 'Bio - who I am and what I do', back: 'back',
    lead: 'I combine identity, websites and motion with AI and code. Day to day I design ad creatives and build my own products.',
    stats: [['200+', 'ad creatives a month'], ['50+', 'companies worked with'], ['5+', 'years in design']],
    experience: 'Experience', projects: 'Projects', brands: 'For brands', certificates: 'Certificates', languages: 'Languages',
    brandList: ['Flügger', 'Kia', 'W.KRUK', 'Kazar', 'MINTI Shop', 'Sonko', 'Pet Republic', 'Brainer', 'VanityStyle'],
  },
  about: {
    title: 'About',
    portraitAlt: 'Wojciech Lumer - portrait',
    bio: 'I design identities, websites and digital products - from idea, through continuous testing, to launch. I run loom.studio, and since 2025 I have worked as an AI designer at Promotraffic.',
    experience: [
      { year: '2025.02 - now', place: 'Promotraffic', role: 'AI designer' },
      { year: '2022.01 - now', place: 'loom.studio', role: 'founder & designer' },
      { year: '2024.01 - now', place: 'teraz.eu', role: 'product designer' },
      { year: '2025.01 - 2025.12', place: 'Youniversity', role: 'AI designer, freelance' },
      { year: '2024.07 - 2024.12', place: 'Ancy', role: 'designer' },
      { year: '2024.01 - 2024.07', place: 'Depilacja.pl', role: 'creative designer' },
    ],
    education: '',                   // intentionally empty
    languages: 'Polish (native), English (C1)',
    tools: ['Figma', 'Adobe CC', 'Claude', 'Magnific', 'Cavalry', 'Blender', 'Adtron (rich media)', 'ClickUp', 'HTML/CSS'],
  },
  brand: 'My personal brand: black, white, a 1 px line, Helvetica and plenty of empty space. Colour and gradients belong only to project brands, the one exception being the rainbow glow of the AI assistant.',
  checker: {
    title: 'AI Act checker',
    line: 'Check before publishing whether a creative needs an “AI” label under Article 50 of the AI Act - in what form and where.',
    privacy: 'Files are analysed in your browser and are never uploaded anywhere.',
    disclaimer: 'The tool supports a decision, it is not legal advice. Ruleset {v} is awaiting legal review.',
    channels: 'Where will you publish?',
    platforms: { meta: 'Facebook, Instagram', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn' },
    drop: 'Drop files or click to choose',
    dropMeta: 'graphics and key visuals, PDF, video, audio, text',
    reading: 'reading metadata…',
    unsupported: 'Unrecognised file format: {name}.',
    kinds: { image: 'graphic', video: 'video', audio: 'audio', pdf: 'PDF', text: 'text' },
    project: 'Result for {n}',
    files: { one: 'file', few: 'files', many: 'files' },
    waiting: 'answer the questions next to the files',
    applyAll: 'apply these answers to all files',
    remove: 'remove',
    clear: 'clear',
    change: 'change answers',
    next: 'next',
    metadata: 'Metadata',
    signals: {
      c2pa: 'C2PA: content generated or edited with AI',
      c2paPlain: 'C2PA manifest',
      iptc: 'IPTC: {type}',
      trace: 'generator trace: {detail}',
      camera: 'camera EXIF',
      stripped: 'no metadata',
      none: 'no AI traces in metadata',
    },
    questions: {
      Q0: { q: 'Was generative AI used to create or edit it?', hint: 'e.g. Midjourney, Firefly, Photoshop generative fill, an ElevenLabs voice', a: { yes: 'yes', no: 'no', unknown: 'not sure' } },
      Q0_CONFIRM: { q: 'The file metadata indicates AI. Do you confirm no AI was used?', hint: 'The conflict will be recorded and flagged for legal review.', a: { true: 'yes, I confirm', false: 'change my answer' } },
      A1: { q: 'How was AI used?', hint: 'Substantial change: alters what or who is shown, adds or removes people or objects, changes how a product looks. Retouch: colour, noise, upscaling, small defects.', a: { generated: 'fully generated', substantial: 'substantial change', retouch: 'technical retouch only' } },
      A2: { q: 'Does it show anything that really exists?', hint: 'Select everything that applies.', a: { person: 'a real person', object: 'an existing product or object', place: 'a recognisable place', entity: 'a brand or company', event: 'a real event', none: 'none of these' } },
      A3: { q: 'Could the audience take it for real?', hint: 'Photorealism or a realistic voice - yes. Illustration, cartoon 3D, fantasy - no.', a: { yes: 'yes, it looks authentic', no: 'no, clearly stylised' } },
      A4: { q: 'Is it an evidently artistic, satirical or fictional work?', hint: 'A regular ad is not an artistic work by default - it needs a clearly fictional concept.', a: { yes: 'yes', no: 'no', unclear: 'hard to say' } },
      B1: { q: 'Does the text inform the public on matters of public interest?', hint: 'e.g. an article, a health, social, political or economic announcement. A regular product ad - usually no.', a: { yes: 'yes', no: 'no' } },
      B2: { q: 'Has the text been reviewed by a human, with someone holding editorial responsibility?', hint: '', a: { yes: 'yes', no: 'no' } },
    },
    verdicts: { REQUIRED: 'Label required', REQUIRED_LIGHT: 'Required, limited form', UNRESOLVED: 'Needs legal review', RECOMMENDED: 'Label recommended', NOT_REQUIRED: 'Label not required' },
    rules: {
      'A50.NA.01': 'No AI was used and the metadata does not contradict it - Article 50 does not apply.',
      'A50.CONFLICT.01': 'The “no AI” answer conflicts with the file metadata - a lawyer should assess this case.',
      'A50.4.EDIT.01': 'Technical retouch only, meaning unchanged - by analogy to the standard-editing exemption.',
      'A50.4.GREY.01': 'It looks authentic but shows nothing that exists - a grey area, a label is recommended.',
      'A50.4.STYL.01': 'Clearly stylised - the audience will not take it for real, so it is not a deepfake.',
      'A50.4.ART.01': 'A deepfake in an evidently artistic or fictional work - a discreet disclosure that does not hamper the work is enough.',
      'A50.4.ART.02': 'A deepfake in an ad on the edge of fiction - a borderline case for a lawyer.',
      'A50.4.DF.01': 'A deepfake (Art. 3(60)): it shows something that exists and may be taken as authentic - it must be disclosed (Art. 50(4)).',
      'A50.4.TXT.00': 'The text is not about matters of public interest - Article 50(4) does not cover it.',
      'A50.4.TXT.ED': 'The text passed editorial control - no label required. Keep proof of the review.',
      'A50.4.TXT.01': 'AI text on matters of public interest without editorial control - it must be disclosed (Art. 50(4)).',
    },
    pending: 'interpretation awaiting legal review',
    howTo: 'How to label',
    labels: {
      'LBL.STATIC_GRAPHIC.FULL': 'An “AI” icon visible on the creative (optionally “AI GENERATED” or “AI MODIFIED”), high-contrast, outside the area cropped by the platform UI.',
      'LBL.STATIC_GRAPHIC.LIGHT': 'A small corner icon or a note in the caption or description.',
      'LBL.VIDEO.FULL': 'A label from the first frame with AI content (at least a few seconds) and in the description; consider a permanent one for longer deepfakes.',
      'LBL.VIDEO.LIGHT': 'A card or caption in the opening or closing titles and a mention in the description.',
      'LBL.AUDIO.FULL': 'A spoken notice at the start of the recording.',
      'LBL.AUDIO.LIGHT': 'A mention in the description or credits.',
      'LBL.PDF_PRINT.FULL': 'A label next to the image it concerns - a caption or an icon.',
      'LBL.PDF_PRINT.LIGHT': 'A note in the footer or credits.',
      'LBL.TEXT.FULL': 'A note next to the text - before it or at its start.',
    },
    always: 'Always: at the audience’s first exposure, legible and with alt text.',
    flagsTitle: 'Good to know',
    flags: {
      'F.META.01': 'The file has no metadata. If the generator added C2PA markers, do not strip them on export (Art. 50(2)).',
      'F.IMG.01': 'A real person’s likeness needs consent for distribution, regardless of AI.',
      'F.TM.01': 'Third-party logos or trademarks are visible.',
      'F.PLAT.META': 'Facebook and Instagram: turn on the “AI info” label when publishing realistic AI content.',
      'F.PLAT.TIKTOK': 'TikTok: mark realistic AI content with the “AI-generated content” toggle in post settings.',
      'F.PLAT.YOUTUBE': 'YouTube: disclose realistic altered or synthetic content in YouTube Studio when uploading.',
      'F.PLAT.LINKEDIN': 'LinkedIn: keep C2PA metadata - LinkedIn shows it as a “CR” icon on the post.',
    },
    overlay: {
      open: 'apply label',
      corner: 'corner',
      corners: { tl: 'top left', tr: 'top right', bl: 'bottom left', br: 'bottom right' },
      text: 'with text',
      generated: 'AI GENERATED',
      modified: 'AI MODIFIED',
      download: 'download PNG',
    },
  },
  contrast: {
    title: 'Contrast checker',
    line: 'Check whether text on a graphic is legible - contrast with the background, shadows under the letters, size - and download a fixed version.',
    privacy: 'The graphic is analysed in your browser and never uploaded anywhere.',
    method: 'Contrast uses the WCAG 2.2 formula. Text size is estimated from letter height in the graphic’s pixels.',
    drop: 'Drop a graphic, paste a screenshot (⌘V) or click to choose',
    dropMeta: 'key visuals, banners, posts, page screenshots - JPG, PNG, WebP',
    detect: 'detect text',
    hint: 'Select text on the graphic by dragging over it. You can select several places.',
    none: 'No text found - select it by hand.',
    level: 'level',
    mode: 'fix',
    modes: { auto: 'automatic', text: 'text only', bg: 'background only' },
    before: 'before', after: 'after',
    download: 'download fixed PNG',
    another: 'another graphic',
    remove: 'remove',
    region: 'Text {n}',
    size: 'letters approx. {px} px',
    large: 'large text', normal: 'normal text',
    typical: 'contrast with background',
    worst: 'at the weakest spot',
    edge: 'at letter edges',
    pass: 'passes {level}',
    fail: 'fails {level} - needs {min}:1',
    afterFix: 'after the fix: {r}:1',
    textColor: 'text',
    issues: {
      low: 'Contrast between the letters and the background is too low.',
      busy: 'The background under the text is uneven - the letters disappear in its lightest or darkest spots.',
      halo: 'The shadow or glow under the letters is close to the text’s brightness - it blurs the edges instead of sharpening them.',
      shadowOk: 'The shadow under the letters sharpens the edges - worth keeping.',
      small: 'The text is small - at this size it needs higher contrast, and shadows blur it easily.',
      ok: 'The text is legible.',
    },
    changes: {
      text: 'Text {dir} to {hex}.',
      lighter: 'lightened', darker: 'darkened',
      bg: 'Background under the text {dir} by {pct}% (soft, fading at the edges).',
      bgDarker: 'darkened', bgLighter: 'lightened',
      plate: 'The shape under the text (button, label) {dir} to {hex}.',
      none: 'Nothing needs to change.',
    },
  },
  generator: {
    title: 'Mark generator',
    brief: 'describe a brand, e.g. café, warmth, craft', briefLabel: 'brand brief',
    ai: 'Generate with me', thinking: 'designing…', picking: 'choosing from {n} versions…', aiError: 'I cannot answer right now - the algorithm rolled a mark instead.',
    color: 'mark colour', hex: 'colour as HEX', palette: 'colour palette',
    complexity: 'complexity', style: 'style: square - round',
    roll: 'Roll', download: 'download SVG', code: 'copy SVG code', copied: 'SVG code copied',
    no: 'mark no.', custom: 'custom mark',
  },

  cv: {
    file: 'Wojciech-Lumer-CV-EN.pdf',
    jobs: [
      { year: '2025.02 - now', logos: ['promotraffic'] },
      { year: '2025.01 - 2025.12', logos: ['Youniversity'] },
      { year: '2024.07 - 2024.12', logos: ['Ancy'] },
      { year: '2024.01 - 2024.07', logos: ['depilacja.pl'] },
      { year: '2022.01 - now', logos: ['loom.studio'] },
    ],
    projects: 'Projects',
    experience: 'Experience',
    skills: 'Skills',
    tools: 'Tools',
    view: 'view ↗\uFE0E',
    call: 'book a call ↗\uFE0E',
    portfolio: 'portfolio',
    skillsList: ['visual identity', 'UX/UI and web design', 'front-end: HTML, CSS, JS, Next.js', 'AI-assisted design and development', 'accessibility, WCAG 2.2', 'generative AI visuals and motion'],
    line: ['From idea, through continuous testing, all the way to final launch.'],
  },
  deck: {
    file: 'Wojciech-Lumer-Portfolio-1080-EN.pdf',
    label: 'portfolio 2026',
    back: 'contents',
    contactRow: 'contact',
    visit: 'view project ↗\uFE0E',
    soon: 'site coming soon',
    scope: 'Scope',
    facts: 'In short',
    contactTitle: 'Let’s talk.',
    site: 'portfolio online',
    projects: {
      teraz: { facts: ['1:1 video calls', 'experienced experts', '0% commission in beta'] },
      loom: { facts: ['client portal with a task board', 'flexible payments', 'AI assistant on the site, PL and EN versions'] },
      rehab: { facts: ['mental-health support where players already are', 'servers with a psychologist who plays', 'a 12-week pilot with 4 success measures'] },
    },
  },

  process: {
    title: 'How I work',
    get: 'Outcome:',
    steps: [
      { title: 'Discovery', text: 'I start with questions: what the goal is, who we are designing for and what limits us.', result: 'a clear brief and an action plan' },
      { title: 'Design', text: 'A moodboard and designs that follow the brief.', result: 'finished design and a consistent system' },
      { title: 'Launch', text: 'I ship, measure the results and iterate on the data.', result: 'a fully working design' },
    ],
  },
  booking: {
    title: 'Book a call',
    short: '30 minutes · online',
    steps: ['Pick a day', 'Pick a time', 'Your details'], back: 'back',
    intro: 'Let’s talk about your project. Pick a day and time.',
    facts: ['30 minutes', 'online - confirmation and meeting link sent to your e-mail right away'],
    length: 'Call length',
    loading: 'checking free slots',
    empty: 'No free slots in the coming weeks. Write to me:',
    day: 'Day',
    time: 'Time',
    tz: 'your time zone',
    name: 'Name',
    email: 'E-mail',
    note: 'What would you like to talk about? (optional)',
    submit: 'Book',
    sending: 'Booking…',
    change: 'change time',
    done: 'Done - your call is booked:',
    doneNote: 'The confirmation and meeting link are on their way to your e-mail.',
    error: 'The booking did not go through. Try again or write to me:',
    taken: 'This slot has just been taken - pick another one.',
    badEmail: 'The confirmation cannot be sent to this address - check the e-mail or use another one.',
    nojs: 'The calendar needs JavaScript. Write to me:',
  },
  agent: {
    button: 'ask AI',
    title: 'Ask me',
    hello: 'Hi! I am the AI assistant of this portfolio. Ask about Wojciech\'s projects, experience, tools or how to get in touch.',
    suggestions: ['What has Wojciech worked on?', 'Which tools does Wojciech use?', 'How can I book a call?'],
    faqTitle: 'FAQ',
    faqAsk: 'ask the assistant',
    faq: [
      { q: 'What does working together look like?', a: 'Three steps: discovery (the goal, the audience and the limits - the outcome is a clear brief and an action plan), design (a moodboard and designs that follow the brief) and launch (shipping, measuring the results and iterating on the data). The outcome is a fully working design.' },
      { q: 'How much does a project cost?', a: 'It depends on the scope. You get a quote and a plan after the first call.' },
      { q: 'Do you also build what you design?', a: 'Yes - I design from idea to launch, so you get a working thing, not just mockups.' },
      { q: 'How do you use AI?', a: 'AI helps me test more design options, faster. Day to day I work as an AI designer at Promotraffic.' },
      { q: 'What do you design?', a: 'Identities, websites and digital products. I also run loom.studio - an automated, AI-driven design studio.' },
      { q: 'Which AI tools has Wojciech built?', a: 'He built them himself with Claude: a Figma plugin, an AI Act checker (does a creative need an "AI" label?), a WCAG contrast checker and the AI assistant on this site (Claude + Cloudflare Worker). The checkers work right on this site.', links: [['AI Act checker', '#ai-act'], ['contrast checker', '#kontrast']] },
      { q: 'What is his advertising experience?', a: 'Since 02.2025 he has worked as an AI designer at a performance marketing agency, designing ad creatives for Meta campaigns, with AI in the workflow, and many variants for A/B tests (Higgsfield, Magnific, Adobe CC, Claude). He builds rich media ads in Adtron. In 2025 he also freelanced for Youniversity (AI designer), and in 2024 he worked at Ancy (designer) and Depilacja.pl (creative designer).' },
      { q: 'How can I get in touch?', a: 'Email is the fastest, or book a call in the calendar on the site: an online call, 30 minutes.' },
    ],
    label: 'Your question',
    placeholder: 'Ask a question…',
    send: 'Send',
    log: 'Conversation with the assistant',
    typing: 'assistant is typing',
    note: 'Answers come from this portfolio and may be incomplete. For anything important, send an email.',
    nojs: 'The chat needs JavaScript. Send an email:',
    offline: 'I cannot reach the AI right now - answering from the site content.',
    answers: {
      greeting: 'Hi! What would you like to know?',
      thanks: 'You are welcome. If you would like to talk about working together, write to Wojciech.',
      about: 'From the site:',
      projects: 'Projects in the portfolio:',
      process: 'Working together looks like this - 3 steps:',
      open: 'open project',
      site: 'project site ↗\uFE0E',
      contact: 'Email is the fastest:',
      call: 'book a call',
      tools: 'Tools:',
      experience: 'Experience:',
      education: 'Education:',
      languages: 'Languages:',
      brandLink: 'open the mark generator',
      pdf: 'The full portfolio is in the PDF:',
      pdfLink: 'download PDF',
      unknown: 'That is not in the portfolio. Ask Wojciech directly:',
    },
  },
  contact: {
    title: 'Contact',
    line: 'Happy to talk about your project.',
    rows: { mail: 'Email', agent: 'AI assistant' },
  },
};

// Assety zsynchronizowane ze stron projektów nadpisują wartości z `shared.projects`.
for (const p of shared.projects) {
  const s = synced[p.id];
  if (!s) continue;
  if (s.logo) p.logo = s.logo;
  if (s.sygnet) p.sygnet = s.sygnet;
  if (s.brand) p.brand = { ...p.brand, ...s.brand };
}

export const content = { shared, pl, en };
