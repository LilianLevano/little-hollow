# Prestatietest Little Hollow – volledige resultaten (pc + laptop)

> **Instructies voor de Claude-sessie die het .docx-bestand maakt**
>
> - Dit bestand bevat ALLE gegevens van de prestatietest (Trello-kaart 24, deelvraag 4): elke poging, op twee machines.
> - Maak er een Word-document van **in het Nederlands**, in te dienen voor het vak Future Portfolio (project Little Hollow, Phaser 4 + Vite).
> - **Verzin geen gegevens** en herbereken de medianen niet: alles is hier al gecontroleerd. Neem de getallen over zoals ze er staan (decimale komma, punt voor de duizendtallen).
> - Aanbevolen structuur:
>   1. Deelvraag
>   2. Testopzet (methode)
>   3. Testomgeving (de 2 machines)
>   4. Resultaten: de vergelijkingstabel pc + laptop, daarna de grenzen
>   5. Analyse
>   6. Conclusie
>   7. Beperkingen
>   8. Bijlage: de gedetailleerde tabellen per poging
> - De gedetailleerde tabellen (elke poging) komen **in de bijlage**. Houd in de hoofdtekst de tabellen met medianen en de tabel met de grenzen.
> - Maak **nooit** een vergelijking tussen Phaser en "vanilla" JavaScript.
> - De versie van Zen is 1.24.3b, op beide machines.

---

## 1. Deelvraag

**Hoeveel sprites en animaties kan de game aan voordat de prestaties dalen (onder 60 fps)?**

- Kaart 24 – NTH: prestatietest voor deelvraag 4
- Data van de metingen: 3 en 4 december 2026

## 2. Testopzet

### De testscène

Voor de test is een aparte scène gemaakt: `src/scenes/BenchScene.js`.

- Ze start alleen met een parameter in de URL: `http://localhost:4173/?bench=N&anim=MODUS`.
  - Zonder `?bench` start het gewone spel. De test verandert dus niets aan de game zelf.
- Op het scherm staan N sprites van gebouwen (willekeurig gekozen uit de 10 gebouwen van het spel, max. 96 px groot), op de achtergrond van het spel.
- Elke sprite beweegt met een eigen snelheid (100–300 px/s per as) en botst terug tegen de randen van het speelveld (1920×1080).
- Er wordt dezelfde camera gebruikt als in het spel: de layout is in 1920×1080 en wordt vergroot op grotere schermen (`RENDER_SCALE`).

### De vier modi (`?anim=`)

| Modus       | Wat er extra draait                                                                                                                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `none`      | Alleen de bewegende sprites                                                                                                                                                                                  |
| `tweens`    | Per sprite één tween zonder einde: schaal ×1,3 en alpha 0,5, heen en terug (`yoyo`), `ease: "Sine.inOut"`, duur 1,5–2,5 s, willekeurige startvertraging 0–2,5 s (zoals de gloed van het portaal in het spel) |
| `particles` | Eén particle emitter met de vuurvliegjes van het spel, zo ingesteld dat er ongeveer N deeltjes tegelijk leven                                                                                                |
| `all`       | `tweens` + `particles` samen                                                                                                                                                                                 |

Details van de particles:

- Textuur: hetzelfde vuurvliegje als in het spel (32×32, getekend met Graphics).
- Levensduur: 4–8 s (gemiddeld 6 s).
- Snelheid: horizontaal −20 tot 20, verticaal −30 tot −5.
- Schaal: 0,4–1. Alpha: 0 → 0,8 → 0,3 → 0,9 → 0.
- Blend mode: `ADD`.
- `frequency` = 6.000 ms ÷ N, `quantity: 1`: één nieuw deeltje om de 6.000/N ms, dus ongeveer N deeltjes tegelijk.
- `advance: 8000`: het scherm is meteen vol bij de start.

Het aantal actieve tweens en particles staat live op het scherm en in de resultaten. Zo is gecontroleerd dat de test echt draait wat hij moet draaien.

### De meting

- Elke poging: **3 s opwarmen** (niet gemeten), daarna **10 s meten**.
- De frames worden zelf geteld, met `game.loop.rawDelta` (de echte tijd sinds de vorige frame, niet afgevlakt).
- Drie waarden per poging:
  - **Gem. FPS**: aantal frames ÷ gemeten tijd.
  - **Min. FPS**: de FPS van de slechtste volle seconde.
  - **Langste frame (ms)**: de traagste frame tijdens de meting.
- De resultaten verschijnen in een kader op het scherm en in de console (`console.table`).
- Er is gemeten in een productiebuild (`npm run build` + `npm run preview`), niet in de dev-server.
- Paliers: 50, 200, 500, 1.000, 2.000, 5.000, 10.000, 15.000 sprites.
- Per palier en per modus: **3 pogingen**, herladen met F5 tussenin. In de tabellen staat de **mediaan** van de 3 pogingen, apart berekend per kolom.

### Waarom `actualFps` van Phaser niet gebruikt is

`game.loop.actualFps` is een glijdend gemiddelde: het begint op 60 en schuift elke seconde maar 25 % op naar de echte waarde. Op een scherm van 240 Hz toont het na 13 s nog ca. 235, terwijl er echt 240 frames per seconde getekend worden. Daarom telt de test de frames zelf.

## 3. Testomgeving

|          | Pc                                         | Laptop                                            |
| -------- | ------------------------------------------ | ------------------------------------------------- |
| Renderer | WebGL                                      | WebGL                                             |
| Canvas   | 2560×1440                                  | 1920×1080                                         |
| Scherm   | 240 Hz                                     | 60 Hz                                             |
| GPU      | NVIDIA GeForce RTX 5060 (aparte kaart)     | AMD Radeon 680M (geïntegreerd in de processor)    |
| CPU      | AMD Ryzen 7 5800X                          | AMD Ryzen 7 7735HS                                |
| RAM      | 32GO, DDR4 3200Mhz                         | 16GO (13,3GO vrij), ca. 30 % vrij tijdens de test |
| Browser  | Zen (gebaseerd op Firefox), versie 1.24.3b | Zen (gebaseerd op Firefox), versie 1.24.3b        |
| Stroom   | – (desktop)                                | op netstroom                                      |
| Datum    | 3 en 4 december 2026                       | 4 december 2026                                   |

Contextregels:

- **Pc**: Renderer: WebGL · Canvas 2560×1440 · Scherm 240 Hz · GPU NVIDIA GeForce RTX 5060 · CPU AMD Ryzen 7 5800X · Browser Zen, versie 1.24.3b
- **Laptop**: Renderer: WebGL · Canvas 1920×1080 · Scherm 60 Hz · GPU AMD Radeon 680M (geïntegreerd) · CPU AMD Ryzen 7 7735HS · RAM ca. 30 % vrij · Browser Zen, versie 1.24.3b · Op netstroom: ja

Opmerkingen bij de omgeving:

- Op de laptop meldt WebGL de GPU als "ANGLE (AMD, Radeon R9 200 Series …), or similar". Dat is een algemene naam die de browser toont in plaats van de echte GPU (bescherming tegen fingerprinting). De echte GPU is de Radeon 680M.
- **Het scherm begrenst de FPS.** De browser tekent maximaal één frame per verversing van het scherm (vsync):
  - pc: maximaal 240 FPS, één verversing = 4,17 ms;
  - laptop: maximaal 60 FPS (gemeten als 59,9), één verversing = 16,7 ms.
  - Daarom is de langste frame altijd ongeveer een veelvoud van 4,17 ms (pc) of 16,7 ms (laptop).
- De canvas van de laptop is kleiner (1920×1080 tegenover 2560×1440): de laptop moest 44 % minder pixels tekenen. Dat is in het voordeel van de laptop.

## 4. Resultaten

### 4.1 Vergelijkingstabel pc

Elke cel: gem. FPS (min. FPS), mediaan van 3 pogingen. Maximum op dit scherm: 240.

| Sprites | none          | tweens        | particles     | all           |
| ------- | ------------- | ------------- | ------------- | ------------- |
| 50      | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) |
| 200     | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) |
| 500     | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) |
| 1.000   | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) | 239,9 (239,0) |
| 2.000   | 240,0 (240,0) | 240,0 (240,0) | 240,0 (240,0) | 239,6 (237,0) |
| 5.000   | 239,8 (238,0) | 182,3 (171,0) | 142,7 (137,4) | 121,9 (115,5) |
| 10.000  | 153,7 (149,0) | 81,9 (77,7)   | 73,1 (70,7)   | 51,3 (49,6)   |
| 15.000  | 103,0 (97,0)  | 56,1 (54,8)   | 45,9 (43,3)   | 34,1 (32,9)   |

### 4.2 Vergelijkingstabel laptop

Elke cel: gem. FPS (min. FPS), mediaan van 3 pogingen. Maximum op dit scherm: 59,9.

| Sprites | none          | tweens        | particles     | all           |
| ------- | ------------- | ------------- | ------------- | ------------- |
| 50      | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   |
| 200     | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   |
| 500     | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   |
| 1.000   | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   | 59,9 (59,9)   |
| 2.000   | 59,9 (59,9)   | 59,9 (59,9)   | 59,8 (58,9)   | 56,9 (55,9)   |
| 5.000   | 27,2 (25,7)   | 23,7 (22,6)   | 23,4 (21,3)   | 19,2 (17,7)   |
| 10.000  | 12,6 (11,5)   | 10,2 (9,5)    | 10,6 (9,7)    | 8,6 (7,7)     |
| 15.000  | niet gemeten¹ | niet gemeten¹ | niet gemeten¹ | niet gemeten¹ |

¹ Stopregel: bij 10.000 sprites zat de laptop al rond of onder 10 FPS. Een hoger palier zou niets nieuws tonen.

### 4.3 Pc en laptop naast elkaar

Gem. FPS (min. FPS), mediaan van 3 pogingen.

| Sprites | none pc       | none laptop  | tweens pc     | tweens laptop | particles pc  | particles laptop | all pc        | all laptop   |
| ------- | ------------- | ------------ | ------------- | ------------- | ------------- | ---------------- | ------------- | ------------ |
| 50      | 240,0 (240,0) | 59,9 (59,9)  | 240,0 (240,0) | 59,9 (59,9)   | 240,0 (240,0) | 59,9 (59,9)      | 240,0 (240,0) | 59,9 (59,9)  |
| 200     | 240,0 (240,0) | 59,9 (59,9)  | 240,0 (240,0) | 59,9 (59,9)   | 240,0 (240,0) | 59,9 (59,9)      | 240,0 (240,0) | 59,9 (59,9)  |
| 500     | 240,0 (240,0) | 59,9 (59,9)  | 240,0 (240,0) | 59,9 (59,9)   | 240,0 (240,0) | 59,9 (59,9)      | 240,0 (240,0) | 59,9 (59,9)  |
| 1.000   | 240,0 (240,0) | 59,9 (59,9)  | 240,0 (240,0) | 59,9 (59,9)   | 240,0 (240,0) | 59,9 (59,9)      | 239,9 (239,0) | 59,9 (59,9)  |
| 2.000   | 240,0 (240,0) | 59,9 (59,9)  | 240,0 (240,0) | 59,9 (59,9)   | 240,0 (240,0) | 59,8 (58,9)      | 239,6 (237,0) | 56,9 (55,9)  |
| 5.000   | 239,8 (238,0) | 27,2 (25,7)  | 182,3 (171,0) | 23,7 (22,6)   | 142,7 (137,4) | 23,4 (21,3)      | 121,9 (115,5) | 19,2 (17,7)  |
| 10.000  | 153,7 (149,0) | 12,6 (11,5)  | 81,9 (77,7)   | 10,2 (9,5)    | 73,1 (70,7)   | 10,6 (9,7)       | 51,3 (49,6)   | 8,6 (7,7)    |
| 15.000  | 103,0 (97,0)  | niet gemeten | 56,1 (54,8)   | niet gemeten  | 45,9 (43,3)   | niet gemeten     | 34,1 (32,9)   | niet gemeten |

### 4.4 Langste frame (mediaan van 3 pogingen, in ms)

| Sprites | none pc | none laptop  | tweens pc | tweens laptop | particles pc | particles laptop | all pc | all laptop   |
| ------- | ------- | ------------ | --------- | ------------- | ------------ | ---------------- | ------ | ------------ |
| 50      | 4,2     | 16,7         | 4,2       | 16,7          | 4,2          | 16,7             | 4,2    | 16,7         |
| 200     | 4,2     | 16,7         | 4,2       | 16,7          | 4,2          | 16,7             | 4,2    | 16,7         |
| 500     | 4,2     | 16,7         | 4,2       | 16,7          | 4,2          | 16,7             | 4,2    | 16,7         |
| 1.000   | 4,2     | 16,7         | 4,2       | 16,7          | 4,2          | 16,7             | 8,3    | 16,7         |
| 2.000   | 4,2     | 16,7         | 4,2       | 16,7          | 4,2          | 33,4             | 12,5   | 66,8         |
| 5.000   | 8,3     | 116,8        | 29,2      | 116,8         | 20,8         | 133,5            | 16,7   | 150,2        |
| 10.000  | 16,7    | 233,7        | 37,5      | 200,3         | 20,8         | 200,3            | 37,5   | 233,7        |
| 15.000  | 20,8    | niet gemeten | 25,0      | niet gemeten  | 50,0         | niet gemeten     | 41,7   | niet gemeten |

### 4.5 Geschatte grens onder 60 FPS

**Methode: interpolatie op de frametijd, niet op de FPS.**

- Frametijd (ms) = 1.000 ÷ FPS. 60 FPS komt overeen met een frametijd van **16,67 ms**.
- Elke extra sprite kost ongeveer evenveel tijd per frame. De frametijd stijgt dus ongeveer in een rechte lijn met het aantal sprites; de FPS doet dat niet. Daarom wordt de grens berekend waar de frametijd 16,67 ms bereikt.
- Formule (lineaire interpolatie tussen twee paliers N1 en N2 met frametijden T1 en T2):
  **grens = N1 + (16,67 − T1) ÷ (T2 − T1) × (N2 − N1)**
- Op de laptop staat 2.000 sprites voor none, tweens en particles op het plafond van het scherm (59,9). Daar weten we niet hoe snel de laptop echt was. Voor die drie modi is de lijn door de paliers 5.000 en 10.000 naar beneden doorgetrokken. Dat is een ruwere schatting: zeker is alleen dat de grens tussen 2.000 en 5.000 ligt.

Frametijd per palier (uit de mediaan van de gem. FPS):

| Machine | Modus     | Paliers gebruikt               | T1 (ms) | T2 (ms) | Berekening                              | Grens                                             |
| ------- | --------- | ------------------------------ | ------- | ------- | --------------------------------------- | ------------------------------------------------- |
| Pc      | none      | 10.000 → 15.000                | 6,51    | 9,71    | 10.000 + 10,16 ÷ 3,20 × 5.000           | > 15.000 (niet bereikt; doorgetrokken ca. 26.000) |
| Pc      | tweens    | 10.000 → 15.000                | 12,21   | 17,83   | 10.000 + 4,46 ÷ 5,62 × 5.000            | ≈ 14.000                                          |
| Pc      | particles | 10.000 → 15.000                | 13,68   | 21,79   | 10.000 + 2,99 ÷ 8,11 × 5.000            | ≈ 11.800                                          |
| Pc      | all       | 5.000 → 10.000                 | 8,20    | 19,49   | 5.000 + 8,47 ÷ 11,29 × 5.000            | ≈ 8.750                                           |
| Laptop  | none      | 5.000 → 10.000 (doorgetrokken) | 36,76   | 79,37   | 5.000 + (16,67 − 36,76) ÷ 42,61 × 5.000 | ≈ 2.600                                           |
| Laptop  | tweens    | 5.000 → 10.000 (doorgetrokken) | 42,19   | 98,04   | 5.000 + (16,67 − 42,19) ÷ 55,85 × 5.000 | ≈ 2.700                                           |
| Laptop  | particles | 5.000 → 10.000 (doorgetrokken) | 42,74   | 94,34   | 5.000 + (16,67 − 42,74) ÷ 51,60 × 5.000 | ≈ 2.500                                           |
| Laptop  | all       | 2.000 → 5.000                  | 17,57   | 52,08   | 2.000 + (16,67 − 17,57) ÷ 34,51 × 3.000 | ≈ 1.900                                           |

Samenvatting:

| Modus     | Pc       | Laptop  | Pc ÷ laptop |
| --------- | -------- | ------- | ----------- |
| none      | > 15.000 | ≈ 2.600 | > 5,8×      |
| tweens    | ≈ 14.000 | ≈ 2.700 | ≈ 5,2×      |
| particles | ≈ 11.800 | ≈ 2.500 | ≈ 4,7×      |
| all       | ≈ 8.750  | ≈ 1.900 | ≈ 4,6×      |

Opmerking bij de laptop:

- Bij particles toont 2.000 sprites al de eerste overgeslagen frames (gem. 59,8, min. 58,9, langste frame 33,4 ms). De echte grens voor particles ligt dus eerder rond 2.000–2.500.
- Bij all is 2.000 sprites al net onder 60 (56,9). De grens van ≈ 1.900 is daarom betrouwbaar.

## 5. Analyse

- **Tot 2.000 sprites merkt de pc niets.** In alle modi blijft hij op of vlak bij het maximum van het scherm (240 FPS). Pas vanaf 5.000 sprites daalt de FPS duidelijk.
- **Tot 1.000 sprites merkt de laptop niets.** In alle modi blijft hij op het maximum van zijn scherm (59,9 FPS). Tussen 2.000 en 5.000 sprites zakt hij snel weg: bij 5.000 haalt hij nog maar 19–27 FPS.
- **Particles kosten meer dan tweens.** Op de pc bij 5.000 sprites: tweens 182,3 FPS, particles 142,7 FPS. Een particle wordt elke frame verplaatst, vervaagd en apart getekend met `ADD`-blending. Een tween past alleen twee waarden aan van een sprite die al getekend werd.
- **De kosten tellen gewoon op.** Frametijd op de pc bij 10.000 sprites, waar none 6,5 ms duurt:
  - tweens: 12,2 ms, dus 5,7 ms extra;
  - particles: 13,7 ms, dus 7,2 ms extra;
  - all: 19,5 ms, dus 13,0 ms extra.
  - Dat is bijna precies de som van de twee (12,9 ms). Bij 5.000 sprites is dit niet te berekenen, omdat none daar nog tegen het maximum van het scherm zit (239,8 FPS).
- **De pc heeft ongeveer 4,5 tot 6 keer meer marge dan de laptop.** De laptop tekende bovendien een kleinere canvas (44 % minder pixels). Met hetzelfde scherm zou het verschil nog iets groter zijn.
- **Schokken.** Ook als de gemiddelde FPS hoog blijft, kan één frame lang duren (bv. pc none 5.000, poging 2: één frame van 50,0 ms). Daarom worden 3 pogingen gedaan en de mediaan genomen. Bij hoge aantallen worden de langste frames duidelijk langer: op de laptop tot meer dan 200 ms bij 10.000 sprites, wat zichtbaar hapert.

### Vergelijking met het echte spel

In Little Hollow staan veel minder objecten op het scherm dan in deze test:

- de grote weergave van het eiland toont max. 12 kopieën per gebouw, voor 10 gebouwen (max. 120 icoontjes);
- daarbij komen de interface (shop, upgrades, score) en ca. 15 vuurvliegjes;
- en enkele tweens (gloed van het portaal, hover-effecten).

Dat is ruim onder 1.000 objecten. Zelfs de laptop, met tweens en particles samen, blijft daar op 60 FPS.

## 6. Conclusie

- Op de **pc** draait de game op het maximum van het scherm (240 FPS) tot 2.000 sprites met animaties. Hij zakt pas onder 60 FPS rond **8.750 sprites met tweens en particles samen**, en rond 11.800 (particles), 14.000 (tweens) of meer dan 15.000 (alleen sprites).
- Op de **laptop** zakt de game onder 60 FPS rond **1.900 sprites met tweens en particles samen**, en rond 2.500–2.700 sprites in de andere modi.
- Het echte spel gebruikt ruim minder dan 1.000 objecten. Er is dus op beide machines een **marge van minstens 2 keer** voordat de prestaties dalen.

## 7. Beperkingen

- **Maar twee machines en één browser** (Zen, gebaseerd op Firefox). Chrome of Safari kunnen andere resultaten geven.
- **Schermplafond.** Op de laptop is het plafond 60 Hz. Onder dat plafond is niet zichtbaar hoeveel marge er nog was, dus de grenzen voor none, tweens en particles op de laptop zijn een ruwere schatting.
- **Geen tussenpalier tussen 2.000 en 5.000.** Een extra palier (bv. 3.000) op de laptop zou de grens nauwkeuriger maken.
- **Verschillende canvasgroottes** (2560×1440 tegenover 1920×1080), omdat de game zich aanpast aan het scherm.
- **De test is zwaarder en eenvoudiger dan het spel.** Alle sprites bewegen tegelijk, en er is geen interface, geen klikken en geen geluid. Het is een stresstest, geen meting van het echte spel.
- **Pc none 15.000** had een grote spreiding tussen de pogingen (97,0 tot 116,8 FPS). De mediaan (103,0) is gebruikt.
- Er draaiden andere programma's op de achtergrond van het besturingssysteem die niet volledig uit te schakelen zijn. De 3 pogingen en de mediaan beperken die invloed.

## 8. Rol van Phaser in de test (koppeling met deelvraag 1)

- **Phaser**:
  - `TweenManager` (`this.tweens.add`) berekent elke frame de tussenwaarden van de tweens (easing, yoyo, herhaling).
  - `ParticleEmitter` (`this.add.particles`) maakt de deeltjes aan, beweegt ze, laat ze vervagen en ruimt ze op.
  - De WebGL-renderer tekent alle sprites en deeltjes.
  - `game.loop` (TimeStep) geeft de echte frametijd (`rawDelta`).
  - `Graphics.generateTexture` maakt de textuur van het vuurvliegje. `this.time.addEvent` ververst de tellers één keer per seconde.
- **Zelf geschreven**: de testscène, het bewegen en terugkaatsen van de sprites, en de meting zelf (frames tellen, slechtste seconde, langste frame, mediaan).
- **De browser**: `requestAnimationFrame` (begrensd door het scherm), WebGL, `URLSearchParams` voor de parameters in de URL.

---

## Bijlage A – Pc: alle pogingen

Pc: none 50–10.000 gemeten op 3 december 2026; al de rest op 4 december 2026.

### Pc – none

| Sprites | Poging | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | -------- | -------- | ------------------ |
| 50      | 1      | 240,0    | 240,0    | 4,2                |
| 50      | 2      | 240,0    | 240,0    | 4,2                |
| 50      | 3      | 239,9    | 239,0    | 8,3                |
| 200     | 1      | 240,0    | 240,0    | 4,2                |
| 200     | 2      | 240,0    | 240,0    | 4,2                |
| 200     | 3      | 240,0    | 240,0    | 4,2                |
| 500     | 1      | 240,0    | 240,0    | 4,2                |
| 500     | 2      | 240,0    | 240,0    | 4,2                |
| 500     | 3      | 240,0    | 240,0    | 4,2                |
| 1.000   | 1      | 240,0    | 240,0    | 4,2                |
| 1.000   | 2      | 239,8    | 238,0    | 8,3                |
| 1.000   | 3      | 240,0    | 240,0    | 4,2                |
| 2.000   | 1      | 240,0    | 240,0    | 4,2                |
| 2.000   | 2      | 240,0    | 240,0    | 4,2                |
| 2.000   | 3      | 240,0    | 240,0    | 4,2                |
| 5.000   | 1      | 239,8    | 238,0    | 8,3                |
| 5.000   | 2      | 235,9    | 204,0    | 50,0               |
| 5.000   | 3      | 239,8    | 239,0    | 8,3                |
| 10.000  | 1      | 154,4    | 149,4    | 12,5               |
| 10.000  | 2      | 153,7    | 149,0    | 33,3               |
| 10.000  | 3      | 151,4    | 142,0    | 16,7               |
| 15.000  | 1      | 97,0     | 93,0     | 50,0               |
| 15.000  | 2      | 103,0    | 97,0     | 20,8               |
| 15.000  | 3      | 116,8    | 112,0    | 20,8               |

**Controlemeting.** none 10.000 werd op 3 december gemeten, vóór de modi tweens, particles en all aan de code werden toegevoegd. Op 4 december is dit palier opnieuw gemeten met de nieuwe code.

| Sprites           | Poging | Gem. FPS | Min. FPS | Langste frame (ms) |
| ----------------- | ------ | -------- | -------- | ------------------ |
| 10.000 (controle) | 1      | 146,4    | 140,0    | 45,8               |
| 10.000 (controle) | 2      | 156,5    | 150,0    | 16,7               |
| 10.000 (controle) | 3      | 156,7    | 149,0    | 25,0               |

- Mediaan van de controle: 156,5 (149,0). Op 3 december: 153,7 (149,0).
- Het verschil is klein. De resultaten van 3 december blijven dus geldig en worden gebruikt in de tabellen.

### Pc – tweens

| Sprites | Poging | Tweens | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | ------ | -------- | -------- | ------------------ |
| 50      | 1      | 50     | 240,0    | 240,0    | 4,2                |
| 50      | 2      | 50     | 240,0    | 240,0    | 4,2                |
| 50      | 3      | 50     | 240,0    | 240,0    | 4,2                |
| 200     | 1      | 200    | 240,0    | 240,0    | 6,3                |
| 200     | 2      | 200    | 240,0    | 240,0    | 4,2                |
| 200     | 3      | 200    | 240,0    | 240,0    | 4,2                |
| 500     | 1      | 500    | 240,0    | 240,0    | 4,2                |
| 500     | 2      | 500    | 240,0    | 240,0    | 4,2                |
| 500     | 3      | 500    | 240,0    | 240,0    | 4,2                |
| 1.000   | 1      | 1.000  | 239,9    | 239,0    | 8,3                |
| 1.000   | 2      | 1.000  | 240,0    | 240,0    | 4,2                |
| 1.000   | 3      | 1.000  | 240,0    | 240,0    | 4,2                |
| 2.000   | 1      | 2.000  | 239,9    | 239,0    | 8,3                |
| 2.000   | 2      | 2.000  | 240,0    | 240,0    | 4,2                |
| 2.000   | 3      | 2.000  | 240,0    | 240,0    | 4,2                |
| 5.000   | 1      | 5.000  | 186,1    | 173,0    | 20,8               |
| 5.000   | 2      | 5.000  | 182,3    | 160,0    | 29,2               |
| 5.000   | 3      | 5.000  | 179,7    | 171,0    | 33,3               |
| 10.000  | 1      | 10.000 | 85,5     | 83,3     | 25,0               |
| 10.000  | 2      | 10.000 | 81,2     | 77,7     | 37,5               |
| 10.000  | 3      | 10.000 | 81,9     | 72,7     | 41,7               |
| 15.000  | 1      | 15.000 | 55,4     | 54,8     | 25,0               |
| 15.000  | 2      | 15.000 | 56,1     | 55,0     | 25,0               |
| 15.000  | 3      | 15.000 | 56,3     | 54,3     | 54,2               |

### Pc – particles

| Sprites | Poging | Particles | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | --------- | -------- | -------- | ------------------ |
| 50      | 1      | 52        | 240,0    | 240,0    | 4,2                |
| 50      | 2      | 49        | 240,0    | 240,0    | 4,2                |
| 50      | 3      | 48        | 240,0    | 240,0    | 4,2                |
| 200     | 1      | 194       | 240,0    | 240,0    | 4,2                |
| 200     | 2      | 200       | 240,0    | 240,0    | 4,2                |
| 200     | 3      | 204       | 240,0    | 240,0    | 4,2                |
| 500     | 1      | 495       | 240,0    | 240,0    | 6,3                |
| 500     | 2      | 496       | 240,0    | 240,0    | 4,2                |
| 500     | 3      | 495       | 240,0    | 240,0    | 4,2                |
| 1.000   | 1      | 1.008     | 240,0    | 240,0    | 4,2                |
| 1.000   | 2      | 1.005     | 240,0    | 240,0    | 4,2                |
| 1.000   | 3      | 1.008     | 240,0    | 240,0    | 4,2                |
| 2.000   | 1      | 1.993     | 239,3    | 234,0    | 8,3                |
| 2.000   | 2      | 1.998     | 240,0    | 240,0    | 4,2                |
| 2.000   | 3      | 2.020     | 240,0    | 240,0    | 4,2                |
| 5.000   | 1      | 5.004     | 142,7    | 137,4    | 20,8               |
| 5.000   | 2      | 4.997     | 132,1    | 125,0    | 20,8               |
| 5.000   | 3      | 4.983     | 161,6    | 151,4    | 16,7               |
| 10.000  | 1      | 10.021    | 73,1     | 70,7     | 20,8               |
| 10.000  | 2      | 10.032    | 73,2     | 71,1     | 29,2               |
| 10.000  | 3      | 10.001    | 71,1     | 70,0     | 20,8               |
| 15.000  | 1      | 14.965    | 45,4     | 43,1     | 50,0               |
| 15.000  | 2      | 15.041    | 46,3     | 44,8     | 33,3               |
| 15.000  | 3      | 14.940    | 45,9     | 43,3     | 62,5               |

### Pc – all

| Sprites | Poging | Tweens | Particles | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | ------ | --------- | -------- | -------- | ------------------ |
| 50      | 1      | 50     | 51        | 239,8    | 238,0    | 8,3                |
| 50      | 2      | 50     | 47        | 240,0    | 240,0    | 4,2                |
| 50      | 3      | 50     | 51        | 240,0    | 240,0    | 4,2                |
| 200     | 1      | 200    | 206       | 240,0    | 240,0    | 4,2                |
| 200     | 2      | 200    | 193       | 240,0    | 240,0    | 4,2                |
| 200     | 3      | 200    | 208       | 240,0    | 240,0    | 4,2                |
| 500     | 1      | 500    | 504       | 240,0    | 240,0    | 4,2                |
| 500     | 2      | 500    | 495       | 240,0    | 240,0    | 4,2                |
| 500     | 3      | 500    | 508       | 240,0    | 240,0    | 4,2                |
| 1.000   | 1      | 1.000  | 991       | 239,9    | 239,0    | 8,3                |
| 1.000   | 2      | 1.000  | 996       | 240,0    | 240,0    | 4,2                |
| 1.000   | 3      | 1.000  | 1.000     | 239,3    | 236,0    | 12,5               |
| 2.000   | 1      | 2.000  | 1.996     | 239,6    | 237,0    | 12,5               |
| 2.000   | 2      | 2.000  | 1.998     | 240,0    | 240,0    | 4,2                |
| 2.000   | 3      | 2.000  | 1.996     | 238,7    | 232,0    | 16,7               |
| 5.000   | 1      | 5.000  | 5.026     | 108,0    | 102,0    | 16,7               |
| 5.000   | 2      | 5.000  | 5.003     | 122,6    | 115,5    | 12,5               |
| 5.000   | 3      | 5.000  | 5.032     | 121,9    | 117,0    | 25,0               |
| 10.000  | 1      | 10.000 | 10.036    | 51,3     | 49,6     | 37,5               |
| 10.000  | 2      | 10.000 | 10.022    | 51,6     | 49,2     | 45,8               |
| 10.000  | 3      | 10.000 | 10.061    | 51,3     | 50,0     | 33,3               |
| 15.000  | 1      | 15.000 | 15.083    | 35,7     | 31,3     | 70,8               |
| 15.000  | 2      | 15.000 | 15.004    | 34,1     | 33,4     | 33,3               |
| 15.000  | 3      | 15.000 | 15.024    | 34,0     | 32,9     | 41,7               |

## Bijlage B – Laptop: alle pogingen

Alle metingen op 4 december 2026. Geen enkel palier had meer dan 15 % verschil tussen de pogingen.

### Laptop – none

| Sprites | Poging | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | -------- | -------- | ------------------ |
| 50      | 1      | 59,9     | 59,9     | 16,7               |
| 50      | 2      | 59,9     | 59,9     | 16,7               |
| 50      | 3      | 59,9     | 59,9     | 16,7               |
| 200     | 1      | 59,9     | 59,9     | 16,7               |
| 200     | 2      | 59,9     | 59,9     | 16,7               |
| 200     | 3      | 59,9     | 59,9     | 16,7               |
| 500     | 1      | 59,9     | 59,9     | 16,7               |
| 500     | 2      | 59,9     | 59,9     | 16,7               |
| 500     | 3      | 59,9     | 59,9     | 16,7               |
| 1.000   | 1      | 59,9     | 59,9     | 16,7               |
| 1.000   | 2      | 59,9     | 59,9     | 16,7               |
| 1.000   | 3      | 59,9     | 59,9     | 16,7               |
| 2.000   | 1      | 59,9     | 59,9     | 16,7               |
| 2.000   | 2      | 59,9     | 59,9     | 16,7               |
| 2.000   | 3      | 59,9     | 59,9     | 16,7               |
| 5.000   | 1      | 27,2     | 24,9     | 133,5              |
| 5.000   | 2      | 28,0     | 27,1     | 100,1              |
| 5.000   | 3      | 26,7     | 25,7     | 116,8              |
| 10.000  | 1      | 12,6     | 11,5     | 233,7              |
| 10.000  | 2      | 12,5     | 11,4     | 233,7              |
| 10.000  | 3      | 12,9     | 11,8     | 233,7              |

### Laptop – tweens

| Sprites | Poging | Tweens | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | ------ | -------- | -------- | ------------------ |
| 50      | 1      | 50     | 59,9     | 59,9     | 16,7               |
| 50      | 2      | 50     | 59,9     | 59,9     | 16,7               |
| 50      | 3      | 50     | 59,9     | 59,9     | 16,7               |
| 200     | 1      | 200    | 59,9     | 59,9     | 16,7               |
| 200     | 2      | 200    | 59,9     | 59,9     | 16,7               |
| 200     | 3      | 200    | 59,9     | 59,9     | 16,7               |
| 500     | 1      | 500    | 59,9     | 59,9     | 16,7               |
| 500     | 2      | 500    | 59,9     | 59,9     | 16,7               |
| 500     | 3      | 500    | 59,9     | 59,9     | 16,7               |
| 1.000   | 1      | 1.000  | 59,9     | 59,9     | 16,7               |
| 1.000   | 2      | 1.000  | 59,9     | 59,9     | 16,7               |
| 1.000   | 3      | 1.000  | 59,9     | 59,9     | 16,7               |
| 2.000   | 1      | 2.000  | 59,9     | 59,9     | 16,7               |
| 2.000   | 2      | 2.000  | 59,9     | 59,9     | 16,7               |
| 2.000   | 3      | 2.000  | 59,9     | 59,9     | 17,0               |
| 5.000   | 1      | 5.000  | 23,6     | 22,6     | 116,8              |
| 5.000   | 2      | 5.000  | 23,7     | 21,9     | 133,5              |
| 5.000   | 3      | 5.000  | 24,0     | 22,6     | 116,8              |
| 10.000  | 1      | 10.000 | 10,1     | 9,0      | 200,3              |
| 10.000  | 2      | 10.000 | 10,5     | 9,7      | 250,3              |
| 10.000  | 3      | 10.000 | 10,2     | 9,5      | 200,3              |

### Laptop – particles

| Sprites | Poging | Particles | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | --------- | -------- | -------- | ------------------ |
| 50      | 1      | 51        | 59,9     | 59,9     | 16,7               |
| 50      | 2      | 54        | 59,9     | 59,9     | 16,7               |
| 50      | 3      | 53        | 59,9     | 59,9     | 16,7               |
| 200     | 1      | 205       | 59,9     | 59,9     | 16,7               |
| 200     | 2      | 205       | 59,9     | 59,9     | 23,5               |
| 200     | 3      | 201       | 59,9     | 59,9     | 16,7               |
| 500     | 1      | 495       | 59,9     | 59,9     | 16,7               |
| 500     | 2      | 497       | 59,9     | 59,9     | 17,6               |
| 500     | 3      | 511       | 59,9     | 59,9     | 16,7               |
| 1.000   | 1      | 1.015     | 59,9     | 59,9     | 16,7               |
| 1.000   | 2      | 1.014     | 59,9     | 59,9     | 16,7               |
| 1.000   | 3      | 1.003     | 59,9     | 59,9     | 16,7               |
| 2.000   | 1      | 1.990     | 58,8     | 57,9     | 33,4               |
| 2.000   | 2      | 2.013     | 59,8     | 58,9     | 33,4               |
| 2.000   | 3      | 2.024     | 59,9     | 59,9     | 16,7               |
| 5.000   | 1      | 5.020     | 23,0     | 21,3     | 133,5              |
| 5.000   | 2      | 4.998     | 23,4     | 22,0     | 116,8              |
| 5.000   | 3      | 4.990     | 23,4     | 21,2     | 133,5              |
| 10.000  | 1      | 9.981     | 10,6     | 9,7      | 200,3              |
| 10.000  | 2      | 9.970     | 10,6     | 9,7      | 200,3              |
| 10.000  | 3      | 9.997     | 10,6     | 9,7      | 250,3              |

### Laptop – all

| Sprites | Poging | Tweens | Particles | Gem. FPS | Min. FPS | Langste frame (ms) |
| ------- | ------ | ------ | --------- | -------- | -------- | ------------------ |
| 50      | 1      | 50     | 52        | 59,9     | 59,9     | 16,7               |
| 50      | 2      | 50     | 52        | 59,9     | 59,9     | 16,7               |
| 50      | 3      | 50     | 51        | 59,9     | 59,9     | 16,7               |
| 200     | 1      | 200    | 195       | 59,9     | 59,9     | 16,7               |
| 200     | 2      | 200    | 207       | 59,9     | 59,9     | 16,7               |
| 200     | 3      | 200    | 194       | 59,9     | 59,9     | 16,7               |
| 500     | 1      | 500    | 502       | 59,9     | 59,9     | 16,7               |
| 500     | 2      | 500    | 503       | 59,9     | 59,9     | 16,7               |
| 500     | 3      | 500    | 489       | 59,9     | 59,9     | 16,7               |
| 1.000   | 1      | 1.000  | 991       | 59,9     | 59,9     | 16,7               |
| 1.000   | 2      | 1.000  | 993       | 59,9     | 59,9     | 16,7               |
| 1.000   | 3      | 1.000  | 1.008     | 59,9     | 59,9     | 16,9               |
| 2.000   | 1      | 2.000  | 1.999     | 56,9     | 55,9     | 66,8               |
| 2.000   | 2      | 2.000  | 2.034     | 57,2     | 55,9     | 50,1               |
| 2.000   | 3      | 2.000  | 2.033     | 56,2     | 53,9     | 66,8               |
| 5.000   | 1      | 5.000  | 5.021     | 19,2     | 17,0     | 150,2              |
| 5.000   | 2      | 5.000  | 5.023     | 19,2     | 18,4     | 166,9              |
| 5.000   | 3      | 5.000  | 5.005     | 18,9     | 17,7     | 150,2              |
| 10.000  | 1      | 10.000 | 9.978     | 8,6      | 7,7      | 233,7              |
| 10.000  | 2      | 10.000 | 10.017    | 8,6      | 8,0      | 300,4              |
| 10.000  | 3      | 10.000 | 9.999     | 8,7      | 7,7      | 233,7              |
