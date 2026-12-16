# Little Hollow

![Het landschap van Little Hollow: een paarse rift boven zwevende eilanden](public/assets/optimized/background.webp)

Little Hollow is een 2D clicker game in de browser, in de geest van Cookie Clicker, gebouwd met **Phaser 4** en **Vite**.
Je klikt om punten te verdienen, koopt buildings die automatisch punten opleveren en verlicht zo stap voor stap een heel eiland, van de eerste farm tot de hollow rift.

**Speel het spel: [little-hollow.lilianlevano.com](https://little-hollow.lilianlevano.com/)**
(het spel draait op een kleine persoonlijke server, online tussen 7 uur 's ochtends en middernacht)

Dit project is het werkstuk van Lilian Levano voor het vak **Future Portfolio** aan de Erasmushogeschool Brussel (2026-2027).

## Inhoud

- [Het onderzoek](#het-onderzoek)
- [Het spel](#het-spel)
- [Zelf uitvoeren](#zelf-uitvoeren)
- [Documentatie](#documentatie)
- [Structuur van de code](#structuur-van-de-code)
- [Hoe het werkt](#hoe-het-werkt)
- [Tests](#tests)
- [Prestatietest](#prestatietest)
- [Online zetten](#online-zetten)
- [AI-gebruik en credits](#ai-gebruik-en-credits)

## Het onderzoek

> In hoeverre is Phaser (met Vite) geschikt om een volledige 2D clicker game in de browser te bouwen?

Het onderzoek is hybride: het spel is het praktische deel, en vier deelvragen worden beantwoord met metingen, bronnen en eigen observaties.

| # | Deelvraag | Kort antwoord | Uitwerking |
| --- | --- | --- | --- |
| 1 | Welke onderdelen neemt Phaser uit handen en wat moet ik nog zelf bouwen? | Phaser doet bijna alles voor rendering, input, animaties, scènes en geluid, en het grootste deel van de schaling. Opslag, economie, achievements en anti-cheat zijn eigen code. | [deelvraag 1](docs/verslag/deelvragen/deelvraag%201.docx) |
| 2 | Welke kostencurve houdt de game uitdagend zonder frustrerend te worden? | Een optimale speler bereikt de hollow rift na 1u43. Niet de prijsstijging per aankoop bepaalt de speelduur, maar het prijsverschil tussen de buildings. In het eerste uur wacht die speler één keer langer dan de beoogde 10 minuten (ruim 13 minuten). | [SIMULATIE.md](SIMULATIE.md) |
| 3 | Welke client-side maatregelen helpen tegen cheaten en wat zijn hun beperkingen? | Van negen cheatpogingen worden er zes gedetecteerd, één levert niets meer op en twee gaan erdoor. Alleen een server kan cheaten echt tegenhouden. | [deelvraag 3](docs/verslag/deelvragen/deelvraag%203.docx) |
| 4 | Hoeveel sprites en animaties kan de game aan voordat de prestaties dalen (onder 60 fps)? | Met tweens en particles ongeveer 8.750 sprites op de pc en 1.900 op de laptop. Het echte spel toont er ruim minder dan 1.000. | [deelvraag 4](docs/verslag/deelvragen/deelvraag%204.docx), [BENCHMARK_RESULTATEN.md](BENCHMARK_RESULTATEN.md) |

De volledige conclusie staat in het [eindverslag](docs/verslag/finale-verslag-little-hollow.docx).

## Het spel

- **Klikken**: elke klik geeft punten. Vier klik-upgrades maken een klik sterker.
- **10 buildings** die punten per seconde opleveren. Elk volgend exemplaar van hetzelfde type kost 15 % meer.
- **24 upgrades**: 4 voor de klik, 4 voor alle buildings samen en 16 voor één type building.
- **Het eiland**: de plek van een building licht op bij de eerste aankoop. De vergrootglasknop opent een grote weergave met alle gekochte buildings.
- **20 achievements**, waarvan 3 geheime. Elke achievement geeft 2 % extra productie.
- **Statistieken**: speeltijd, aantal klikken, punten per bron en meer.
- **Automatisch opslaan** in de browser, zonder account.

De buildings, met hun startprijs en productie:

| | Building | Startprijs | Punten/s |
| --- | --- | ---: | ---: |
| <img src="public/assets/optimized/buildings/farm.png" alt="" height="36"> | Farm | 15 | 0,3 |
| <img src="public/assets/optimized/buildings/mine.png" alt="" height="36"> | Mine | 65 | 1 |
| <img src="public/assets/optimized/buildings/factory.png" alt="" height="36"> | Factory | 338 | 5 |
| <img src="public/assets/optimized/buildings/railway.png" alt="" height="36"> | Railway | 3.296 | 25 |
| <img src="public/assets/optimized/buildings/harbor.png" alt="" height="36"> | Harbor | 34.273 | 130 |
| <img src="public/assets/optimized/buildings/bank.png" alt="" height="36"> | Bank | 371.293 | 750 |
| <img src="public/assets/optimized/buildings/laboratory.png" alt="" height="36"> | Laboratory | 4.344.128 | 4.500 |
| <img src="public/assets/optimized/buildings/observatory.png" alt="" height="36"> | Observatory | 53.336.239 | 28.000 |
| <img src="public/assets/optimized/buildings/spaceport.png" alt="" height="36"> | Spaceport | 693.371.113 | 190.000 |
| <img src="public/assets/optimized/buildings/hollow-rift.png" alt="" height="36"> | Hollow rift | 9.544.049.436 | 1.300.000 |

## Zelf uitvoeren

Nodig: [Node.js](https://nodejs.org/) 24 (of 22 vanaf versie 22.12) en een browser met WebGL.

```bash
git clone https://github.com/LilianLevano/little-hollow.git
cd little-hollow
npm install
npm run dev
```

Open daarna de link die Vite toont, meestal http://localhost:5173.

| Commando | Wat het doet |
| --- | --- |
| `npm run dev` | Start het spel lokaal en herlaadt bij elke wijziging |
| `npm run build` | Maakt de productiebuild in `dist/` |
| `npm run preview` | Toont de productiebuild lokaal, meestal op http://localhost:4173 |
| `npm test` | Draait de automatische tests |
| `node scripts/simulate.js` | Simuleert een hele partij om de prijzen te controleren |

Loopt het spel traag? Controleer of grafische versnelling aan staat in je browser. Het spel toont een waarschuwing als ze uit staat.

## Documentatie

### Het verslag (`docs/verslag/`)

| Document | Inhoud |
| --- | --- |
| [topic/keuze topic.docx](docs/verslag/topic/keuze%20topic.docx) ([pdf](docs/verslag/topic/keuze_topic_lilian_levano.pdf)) | Het startpunt: topic, eerste onderzoeksvraag, einddoelen en plan van aanpak |
| [pitchs/Pitch1.docx](docs/verslag/pitchs/Pitch1.docx) | Eerste pitch (21/10): het idee, het plan en de kern van het spel |
| [pitchs/pitch 2.docx](docs/verslag/pitchs/pitch%202.docx) | Tweede pitch (18/11): stand van zaken en wat nog moest gebeuren |
| [deelvragen/deelvraag 1.docx](docs/verslag/deelvragen/deelvraag%201.docx) | Wat Phaser doet en wat zelf geschreven is, per onderdeel |
| [deelvragen/deelvraag 3.docx](docs/verslag/deelvragen/deelvraag%203.docx) | De anti-cheatmaatregelen, de cheatpogingen en de beperkingen |
| [deelvragen/deelvraag 4.docx](docs/verslag/deelvragen/deelvraag%204.docx) | De prestatietest op pc en laptop, met en zonder animaties, en alle pogingen |
| [finale-verslag-little-hollow.docx](docs/verslag/finale-verslag-little-hollow.docx) | Het eindverslag: aanpak, resultaten per deelvraag, conclusie en bronnen |
| [reflectieverslag-little-hollow.docx](docs/verslag/reflectieverslag-little-hollow.docx) | De reflectie per leerdoel (STARR), wat goed en minder goed ging |

Deelvraag 2 heeft geen apart Word-document: de uitwerking staat in `SIMULATIE.md`.

### Technische documenten

| Document | Inhoud |
| --- | --- |
| [SIMULATIE.md](SIMULATIE.md) | De economie van het spel, het simulatiescript en de gekozen prijzen |
| [BENCHMARK_RESULTATEN.md](BENCHMARK_RESULTATEN.md) | De volledige prestatietest op pc en laptop, met en zonder animaties |
| [BENCHMARK_LAPTOP.md](BENCHMARK_LAPTOP.md) | De metingen op de laptop |
| [TESTS.md](TESTS.md) | De automatische tests en de lijst van 30 manuele tests |
| [CLAUDE.md](CLAUDE.md) | Instructies voor de AI-assistent (in het Frans) |

## Structuur van de code

```
little-hollow/
├── index.html              de pagina, met de waarschuwing over grafische versnelling
├── src/
│   ├── main.js             configuratie van Phaser, start het spel of de prestatietest
│   ├── constants.js        alle posities en maten (layout in 1920 × 1080)
│   ├── rules.js            de spelregels: prijzen, klikkracht, productie (zonder Phaser)
│   ├── save.js             opslaan en laden via localStorage
│   ├── utils.js            getallen en tijd tonen, tekststijlen, kleine helpers
│   ├── hwWarning.js        detecteert of grafische versnelling uit staat
│   ├── style.css           stijl van de pagina
│   ├── data/
│   │   ├── buildings.js    de 10 buildings
│   │   ├── upgrades.js     de 24 upgrades
│   │   └── achievements.js de 20 achievements en hun voorwaarden
│   ├── scenes/
│   │   ├── StartScene.js   laadt alle assets en toont het startscherm
│   │   ├── GameScene.js    het spel zelf
│   │   ├── VillageScene.js de grote weergave van het eiland
│   │   └── BenchScene.js   de prestatietest
│   └── ui/
│       └── ScrollPanel.js  scrollende lijst met vervaagde randen
├── public/assets/optimized/ afbeeldingen en geluiden
├── scripts/simulate.js     simulatie van de kostencurve, in Node
├── tests/                  automatische tests (Vitest)
├── docs/verslag/           topic, pitches, deelvragen, eindverslag en reflectie
├── Dockerfile              productie-image: build met Vite, daarna nginx
└── docker-compose.yml      start de container op de server
```

## Hoe het werkt

**Scènes.** `StartScene` laadt alle assets en gaat over in `GameScene`. `VillageScene` opent boven het spel zonder het te pauzeren, dus de productie loopt door.

**Regels los van Phaser.** Prijzen, klikkracht en productie staan als gewone functies in `src/rules.js`. Daardoor kunnen de tests ze in Node controleren, zonder browser.

**Data-driven.** Een building, upgrade of achievement is een object in `src/data/`. Een upgrade toevoegen vraagt één nieuwe regel in `upgrades.js` en een icoon met dezelfde naam in `public/assets/optimized/upgrades/`.

**Tijd.** De productie wordt per frame berekend met de echte tijd sinds de vorige frame, dus ze hangt niet af van de framerate. Was het tabblad verborgen, dan wordt die tijd bij terugkeer ingehaald. Als het spel gesloten is, produceert het niets.

**Opslag.** Het spel slaat op om de 5 seconden, na elke aankoop of achievement, en wanneer het tabblad verborgen wordt of het venster de focus verliest. Er speelt maar één tabblad tegelijk, zodat twee tabbladen elkaars save niet overschrijven.

**Anti-cheat.** De save heeft een vingerafdruk, onmogelijke waarden worden opgespoord en klikken die door JavaScript gemaakt zijn, tellen niet mee. Wie cheat, wordt gemarkeerd in de statistieken maar niet gestraft.

**Scherpte.** De layout staat vast in 1920 × 1080. Op grotere schermen krijgt het canvas tot twee keer zoveel pixels in elke richting en zoomt de camera mee, zodat beeld en tekst scherp blijven.

## Tests

```bash
npm test
```

De 52 automatische tests (Vitest, 5 bestanden) controleren alles wat geen scherm nodig heeft: de helpers, de save, de data, de achievements en de spelregels.
Wat je moet zien of doen (klikken, tabbladen, schermen, animaties) staat in een lijst van 30 manuele tests in [TESTS.md](TESTS.md).

## Prestatietest

De prestatietest is een aparte scène die alleen start met een parameter in de URL. Het gewone spel en de save worden niet aangeraakt.

```bash
npm run build
npm run preview
```

Open daarna bijvoorbeeld `http://localhost:4173/?bench=2000&anim=all`.

| Parameter | Waarden | Betekenis |
| --- | --- | --- |
| `bench` | een getal, bv. `500` | Aantal bewegende sprites |
| `anim` | `none` (standaard), `tweens`, `particles`, `all` | Welke animaties er extra draaien |

Na 3 seconden opwarmen en 10 seconden meten verschijnen de resultaten op het scherm en in de console. Geschat aantal sprites waarbij de test onder 60 FPS zakt:

| Animaties | Pc (RTX 5060, Ryzen 7 5800X) | Laptop (Radeon 680M, Ryzen 7 7735HS) |
| --- | ---: | ---: |
| Geen | > 15.000 sprites | ≈ 2.600 sprites |
| Tweens | ≈ 14.000 | ≈ 2.700 |
| Particles | ≈ 11.800 | ≈ 2.500 |
| Tweens en particles | ≈ 8.750 | ≈ 1.900 |

De methode, alle pogingen en de beperkingen staan in [BENCHMARK_RESULTATEN.md](BENCHMARK_RESULTATEN.md).

## Online zetten

Het spel bestaat na de build alleen uit statische bestanden. De `Dockerfile` bouwt het met Vite en serveert het resultaat met nginx, zonder root-rechten en met beveiligingsheaders en caching.

Lokaal testen met Docker, daarna te openen op http://localhost:8080:

```bash
docker build -t little-hollow .
docker run --rm -p 8080:8080 little-hollow
```

Op de server:

```bash
docker compose up -d --build
```

`docker-compose.yml` publiceert bewust geen poort: de container is alleen bereikbaar via de Cloudflare Tunnel van de server.

## AI-gebruik en credits

- **Claude** was de gids tijdens het hele project: stappenplannen, uitleg over Phaser en game development, en voorbeeldcode. De prestatietest, de `StartScene`, de automatische tests en de Docker-bestanden zijn volledig door AI gegenereerd. Meer uitleg staat in het [eindverslag](docs/verslag/finale-verslag-little-hollow.docx).
- **Afbeeldingen**: gegenereerd met ChatGPT, in een stijl geïnspireerd op Breath of the Wild.
- **[Phaser](https://phaser.io/) 4**, **[Vite](https://vite.dev/)** en **[Vitest](https://vitest.dev/)**: MIT-licentie.
- **Lettertype**: [Lilita One](https://fontsource.org/fonts/lilita-one), SIL Open Font License 1.1.
