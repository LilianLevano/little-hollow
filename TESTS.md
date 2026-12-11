# Tests van Little Hollow

Little Hollow wordt op twee manieren getest:

- **Automatische tests** (Vitest) voor alles wat geen scherm nodig heeft: getallen, de save, de data, de achievements en de spelregels.
- **Manuele tests** in de browser voor alles wat je moet zien of doen: klikken, tabbladen, tijd, scherm, Phaser-scènes.

## Automatische tests

```
npm test
```

Verwacht resultaat: `Test Files 5 passed` en `Tests 52 passed`, alles in het groen.
Een rode test toont de verwachte waarde (`Expected`) naast de gekregen waarde (`Received`) en de regel waar het misloopt.

Tijdens het schrijven van tests: `npx vitest` start de tests opnieuw bij elke opgeslagen wijziging (stoppen met `q`).

| Bestand | Wat er getest wordt |
| --- | --- |
| `tests/utils.test.js` | `formatNumber`, `exactNumber`, `formatDuration`, `capitalize` |
| `tests/save.test.js` | Save schrijven en lezen, save met de hand aangepast, oude save (voor versie 5), kapotte save, geen save, geblokkeerde `localStorage` |
| `tests/data.test.js` | Unieke id's en iconen, kosten en productie > 0, upgrades gesorteerd en gericht op een bestaand building, posities op het eiland |
| `tests/achievements.test.js` | Elke voorwaarde net onder en net op het doel, met een nep-`game` zonder Phaser |
| `tests/rules.test.js` | Prijs (`× 1.15`), klikkracht, productie per building en in totaal, wanneer een upgrade verschijnt |

## Manuele tests

Starten met `npm run dev` en de link openen die Vite toont (meestal http://localhost:5173).
Voor een nieuwe partij: **Reset Game** linksonder.
Houd de console open (F12 → Console): tijdens alle tests mag er **geen rode fout** verschijnen. Gele waarschuwingen zijn bij test 6 normaal.

Getest op: browser ……………… · datum ……………… · door ………………

### Start en save

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 1 | Startscherm | Pagina openen, dan klikken | "Click to enter..." knippert. Na de klik: geluid, het beeld wordt zwart en het spel verschijnt | |
| 2 | Klikken | Op de grote knop klikken | Score +1, robijnen springen eruit, "+1" stijgt op, klikgeluid | |
| 3 | Save na een aankoop | Een farm kopen en meteen F5 | De farm is er nog, de score is niet teruggegaan | |
| 4 | Save bij sluiten | 20 keer klikken, het tabblad binnen 5 s sluiten, het spel opnieuw openen | De 20 punten zijn er nog | |
| 5 | Reset Game | Iets kopen, dan Reset Game, dan F5 | Nieuwe partij (score 0, niets gekocht), ook na F5 | |
| 6 | Opslag geblokkeerd | In `chrome://settings/content/siteData` de site blokkeren, het spel 10 s spelen. Daarna terugzetten | Het spel blijft lopen. Gele waarschuwingen "Save failed" in de console, geen rode fout | |

### Twee tabbladen

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 7 | Tweede tabblad | Spelen in tabblad A, het spel openen in tabblad B en binnengaan, terug naar A | A toont een donker scherm "Little Hollow is open in another tab" en produceert niets meer | |
| 8 | Terugnemen | In B wat spelen, terug naar A en klikken | A gaat verder met de punten uit B. B toont nu het donkere scherm | |
| 9 | Reset in één tabblad | Reset Game in A, 10 s wachten in B, A herladen | De reset blijft: B heeft de save niet overschreven | |

### Tijd en productie

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 10 | Productie | Eén farm kopen, 10 s wachten | "0.3 points/s", de score stijgt met ongeveer 3 | |
| 11 | Venster zonder focus | F12 → Performance → CPU "6x slowdown". Stats openen, in een ander programma klikken (spel zichtbaar laten), 60 s vergelijken met een chrono | "Playing for" loopt even snel als de chrono | |
| 12 | Tabblad op de achtergrond | Score en "Playing for" noteren, 30 s naar een ander tabblad, terugkomen | De score is gestegen met ongeveer 30 × de punten/s, "Playing for" met 30 s | |
| 13 | Geen valse cheat | 5 minuten normaal spelen, ook heel snel klikken, dan Stats openen | "Cheated: no" | |

### Shop en upgrades

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 14 | Prijs | Twee farms kopen | De eerste kost 15, de tweede 17. Een kaart die je niet kunt betalen is doffer | |
| 15 | Upgrades verschijnen | De eerste farm kopen, daarna tot 10 farms | "Better seeds" verschijnt na de eerste farm, "Even more seeds!" na de tiende | |
| 16 | Upgrade kopen | Gloves kopen, dan klikken | Een klik geeft 2. De tegel verdwijnt en de andere schuiven op | |
| 17 | Shop scrollen | Muiswiel en pijlen in de shop | De lijst scrollt, met een fade aan de randen. Een verborgen kaart is niet klikbaar | |

### Tooltips

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 18 | Tooltip van een building | Over een kaart van de shop gaan | De kaart wordt groter. De tooltip toont Owned, Cost, Each, Total en Produced | |
| 19 | Exacte prijs | Over een building of upgrade gaan die meer dan 1 miljoen kost, dan over een goedkopere | Boven 1 miljoen een extra regel "Exact: …" met alle cijfers, eronder niet | |
| 20 | Exacte score | Over het kader van de score gaan | Tooltip rechts van het kader, bovenaan gelijk ermee: "Score" en de score met alle cijfers, die meetelt | |

### Panelen, eiland en achievements

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 21 | Stats | Stats openen en sluiten | Het paneel schuift in en uit, de waarden lopen mee | |
| 22 | Achievements-paneel | Achievements openen, over de logo's gaan | Vergrendelde logo's zijn donker, geheime tonen "???". De tooltip staat links van het paneel | |
| 23 | Klein eiland | De eerste building van een type kopen | Zijn plek op het eiland licht op | |
| 24 | Grote weergave | Op de vergrootglasknop klikken, over de buildings gaan, sluiten met het kruis | Het grote eiland verschijnt, de buildings springen bij hover. Het kruis brengt je terug naar het spel | |
| 25 | Achievement | 100 keer klikken | Popup "Warm Fingers" met sterren. In het paneel staat het logo in kleur en de bonus is +2 % | |

### Scherm

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 26 | Venster vergroten en verkleinen | Het venster van de browser groter en kleiner maken | Het spel blijft gecentreerd en past in het venster. Geen herlading | |
| 27 | Zoom of ander scherm | Ctrl + een paar keer (of het venster naar een ander scherm slepen). Daarna klikken, de shop scrollen, de grote weergave openen | Je blijft in het spel. Teksten blijven scherp, klikken komen op de juiste plek, de fade van de shop klopt | |

### Waarschuwing grafische versnelling

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 28 | Trage pc | F12 → Performance → CPU "6x slowdown", de pagina herladen, 10 s wachten | Geen waarschuwingsbalk bovenaan | |
| 29 | Versnelling uit | In Chrome: Instellingen → Systeem → grafische versnelling uitzetten, Chrome herstarten. Daarna terugzetten | De waarschuwingsbalk ("hardware acceleration seems to be disabled") verschijnt meteen bij het laden | |

### Build

| # | Test | Stappen | Verwacht resultaat | OK ? |
| --- | --- | --- | --- | --- |
| 30 | Productiebuild | `npm run build`, dan `npm run preview` en de link openen | Het spel werkt zoals met `npm run dev`, zonder rode fout in de console | |
