# Prestatietest laptop – deelvraag 4

Kaart 24 – NTH: prestatietest voor deelvraag 4
Deelvraag: *Hoeveel sprites en animaties kan de game aan voordat de prestaties dalen (onder 60 fps)?*

Dezelfde test als op de pc, nu uitgevoerd op een minder krachtige laptop. Datum: 4 december 2026.

## Machine

| | |
|---|---|
| Renderer | WebGL |
| Canvas | 1920×1080 |
| Scherm | 60 Hz |
| GPU | AMD Radeon 680M (geïntegreerd, geen aparte grafische kaart). WebGL meldt "ANGLE (AMD, Radeon R9 200 Series Direct3D11 vs_5_0 ps_5_0), or similar": dat is een generieke naam die de browser toont in plaats van de echte GPU (bescherming tegen fingerprinting). |
| CPU | AMD Ryzen 7 7735HS |
| RAM | ca. 30 % vrij tijdens de test |
| Browser | Zen, laatste versie (versienummer niet genoteerd) |
| Op netstroom | ja |

Contextregel:
Renderer: WebGL · Canvas 1920×1080 · Scherm 60 Hz · GPU AMD Radeon 680M (geïntegreerd; WebGL meldt "Radeon R9 200 Series", gemaskeerd door de browser) · CPU AMD Ryzen 7 7735HS · RAM ca. 30 % vrij tijdens de test · Browser Zen, versie … · Op netstroom: ja

## Methode

- Test: `src/scenes/BenchScene.js` (niet aangepast), productiebuild via `npm run build` + `npm run preview`.
- URL: `http://localhost:4173/?bench=N&anim=MODE`
- Modi: `none` (alleen sprites), `tweens` (1 tween per sprite), `particles` (ongeveer N levende particles), `all` (tweens + particles).
- Per meting: 3 s opwarmen, daarna 10 s meten.
- Gemeten: gemiddelde FPS, minimum FPS (slechtste volle seconde), langste frame (ms).
- Paliers: 50, 200, 500, 1.000, 2.000, 5.000, 10.000, 15.000 sprites.
- Volgorde: eerst alle paliers van `none`, dan `tweens`, `particles`, `all`.
- 3 pogingen per palier en per modus, herladen met F5 tussen de pogingen.
- Stopregel: browser bevriest of een poging zakt onder ca. 10 FPS: die modus wordt gestopt.
- Geen enkel palier had meer dan 15 % verschil tussen de pogingen, dus er was nergens een 4e poging nodig.

Let op bij 60 Hz: het scherm begrenst de FPS. 59,9 is hier het plafond (de 0,1 die ontbreekt is afronding). Eén verversing duurt 16,7 ms; een langste frame van 33,3 ms betekent dat er minstens één beeld werd overgeslagen.

## Vergelijkingstabel

Elke cel: mediaan van de 3 pogingen, gem. FPS (min. FPS). Mediaan apart berekend per kolom.

| Sprites | none | tweens | particles | all |
|---|---|---|---|---|
| 50 | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) |
| 200 | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) |
| 500 | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) |
| 1.000 | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) | 59,9 (59,9) |
| 2.000 | 59,9 (59,9) | 59,9 (59,9) | 59,8 (58,9) | 56,9 (55,9) |
| 5.000 | 27,2 (25,7) | 23,7 (22,6) | 23,4 (21,3) | 19,2 (17,7) |
| 10.000 | 12,6 (11,5) | 10,2 (9,5) | 10,6 (9,7) | 8,6 (7,7) |
| 15.000 | niet gemeten¹ | niet gemeten² | niet gemeten³ | niet gemeten⁴ |

¹ Niet gemeten: het vorige palier (10.000) zat al laag genoeg (12,6 FPS gem.).
² Niet gemeten: stopregel bereikt op 10.000 (≈ 10 FPS gem., minimum onder 10 FPS).
³ Niet gemeten: stopregel bereikt op 10.000 (10,6 FPS gem., minimum onder 10 FPS).
⁴ Niet gemeten: stopregel bereikt op 10.000 (8,6 FPS gem.).

## Geschatte grens onder 60 FPS

Lineaire interpolatie op de gemiddelde FPS (mediaan) tussen de twee paliers rond de drempel:
grens = N1 + (FPS1 − drempel) / (FPS1 − FPS2) × (N2 − N1)

Drempel: **59** in plaats van 60. Op een scherm van 60 Hz is 59,9 het plafond; met 60 als strikte drempel zou zelfs 50 sprites al "onder 60" vallen.

| Modus | Paliers rond de drempel | Berekening | Grens |
|---|---|---|---|
| none | 2.000 (59,9) → 5.000 (27,2) | 2.000 + 0,9 / 32,7 × 3.000 | ≈ 2.080 |
| tweens | 2.000 (59,9) → 5.000 (23,7) | 2.000 + 0,9 / 36,2 × 3.000 | ≈ 2.075 |
| particles | 2.000 (59,8) → 5.000 (23,4) | 2.000 + 0,8 / 36,4 × 3.000 | ≈ 2.065 |
| all | 1.000 (59,9) → 2.000 (56,9) | 1.000 + 0,9 / 3,0 × 1.000 | ≈ 1.300 |

Tussen 2.000 en 5.000 is er geen tussenpalier gemeten: voor none, tweens en particles is alleen zeker dat de grens ergens in dat interval ligt.

Ter info, pc (WebGL, canvas 2560×1440, scherm 240 Hz, RTX 5060, Ryzen 7 5800X, Zen): none > 15.000, tweens ≈ 14.000, particles ≈ 12.000, all ≈ 9.400.

## Detail per modus

### none

| Sprites | Poging | Gem. FPS | Min. FPS | Langste frame (ms) |
|---|---|---|---|---|
| 50 | 1 | 59,9 | 59,9 | 16,7 |
| 50 | 2 | 59,9 | 59,9 | 16,7 |
| 50 | 3 | 59,9 | 59,9 | 16,7 |
| 200 | 1 | 59,9 | 59,9 | 16,7 |
| 200 | 2 | 59,9 | 59,9 | 16,7 |
| 200 | 3 | 59,9 | 59,9 | 16,7 |
| 500 | 1 | 59,9 | 59,9 | 16,7 |
| 500 | 2 | 59,9 | 59,9 | 16,7 |
| 500 | 3 | 59,9 | 59,9 | 16,7 |
| 1.000 | 1 | 59,9 | 59,9 | 16,7 |
| 1.000 | 2 | 59,9 | 59,9 | 16,7 |
| 1.000 | 3 | 59,9 | 59,9 | 16,7 |
| 2.000 | 1 | 59,9 | 59,9 | 16,7 |
| 2.000 | 2 | 59,9 | 59,9 | 16,7 |
| 2.000 | 3 | 59,9 | 59,9 | 16,7 |
| 5.000 | 1 | 27,2 | 24,9 | 133,5 |
| 5.000 | 2 | 28,0 | 27,1 | 100,1 |
| 5.000 | 3 | 26,7 | 25,7 | 116,8 |
| 10.000 | 1 | 12,6 | 11,5 | 233,7 |
| 10.000 | 2 | 12,5 | 11,4 | 233,7 |
| 10.000 | 3 | 12,9 | 11,8 | 233,7 |

### tweens

| Sprites | Poging | Tweens | Gem. FPS | Min. FPS | Langste frame (ms) |
|---|---|---|---|---|---|
| 50 | 1 | 50 | 59,9 | 59,9 | 16,7 |
| 50 | 2 | 50 | 59,9 | 59,9 | 16,7 |
| 50 | 3 | 50 | 59,9 | 59,9 | 16,7 |
| 200 | 1 | 200 | 59,9 | 59,9 | 16,7 |
| 200 | 2 | 200 | 59,9 | 59,9 | 16,7 |
| 200 | 3 | 200 | 59,9 | 59,9 | 16,7 |
| 500 | 1 | 500 | 59,9 | 59,9 | 16,7 |
| 500 | 2 | 500 | 59,9 | 59,9 | 16,7 |
| 500 | 3 | 500 | 59,9 | 59,9 | 16,7 |
| 1.000 | 1 | 1.000 | 59,9 | 59,9 | 16,7 |
| 1.000 | 2 | 1.000 | 59,9 | 59,9 | 16,7 |
| 1.000 | 3 | 1.000 | 59,9 | 59,9 | 16,7 |
| 2.000 | 1 | 2.000 | 59,9 | 59,9 | 16,7 |
| 2.000 | 2 | 2.000 | 59,9 | 59,9 | 16,7 |
| 2.000 | 3 | 2.000 | 59,9 | 59,9 | 17,0 |
| 5.000 | 1 | 5.000 | 23,6 | 22,6 | 116,8 |
| 5.000 | 2 | 5.000 | 23,7 | 21,9 | 133,5 |
| 5.000 | 3 | 5.000 | 24,0 | 22,6 | 116,8 |
| 10.000 | 1 | 10.000 | 10,1 | 9,0 | 200,3 |
| 10.000 | 2 | 10.000 | 10,5 | 9,7 | 250,3 |
| 10.000 | 3 | 10.000 | 10,2 | 9,5 | 200,3 |

### particles

| Sprites | Poging | Particles | Gem. FPS | Min. FPS | Langste frame (ms) |
|---|---|---|---|---|---|
| 50 | 1 | 51 | 59,9 | 59,9 | 16,7 |
| 50 | 2 | 54 | 59,9 | 59,9 | 16,7 |
| 50 | 3 | 53 | 59,9 | 59,9 | 16,7 |
| 200 | 1 | 205 | 59,9 | 59,9 | 16,7 |
| 200 | 2 | 205 | 59,9 | 59,9 | 23,5 |
| 200 | 3 | 201 | 59,9 | 59,9 | 16,7 |
| 500 | 1 | 495 | 59,9 | 59,9 | 16,7 |
| 500 | 2 | 497 | 59,9 | 59,9 | 17,6 |
| 500 | 3 | 511 | 59,9 | 59,9 | 16,7 |
| 1.000 | 1 | 1.015 | 59,9 | 59,9 | 16,7 |
| 1.000 | 2 | 1.014 | 59,9 | 59,9 | 16,7 |
| 1.000 | 3 | 1.003 | 59,9 | 59,9 | 16,7 |
| 2.000 | 1 | 1.990 | 58,8 | 57,9 | 33,4 |
| 2.000 | 2 | 2.013 | 59,8 | 58,9 | 33,4 |
| 2.000 | 3 | 2.024 | 59,9 | 59,9 | 16,7 |
| 5.000 | 1 | 5.020 | 23,0 | 21,3 | 133,5 |
| 5.000 | 2 | 4.998 | 23,4 | 22,0 | 116,8 |
| 5.000 | 3 | 4.990 | 23,4 | 21,2 | 133,5 |
| 10.000 | 1 | 9.981 | 10,6 | 9,7 | 200,3 |
| 10.000 | 2 | 9.970 | 10,6 | 9,7 | 200,3 |
| 10.000 | 3 | 9.997 | 10,6 | 9,7 | 250,3 |

### all

| Sprites | Poging | Tweens | Particles | Gem. FPS | Min. FPS | Langste frame (ms) |
|---|---|---|---|---|---|---|
| 50 | 1 | 50 | 52 | 59,9 | 59,9 | 16,7 |
| 50 | 2 | 50 | 52 | 59,9 | 59,9 | 16,7 |
| 50 | 3 | 50 | 51 | 59,9 | 59,9 | 16,7 |
| 200 | 1 | 200 | 195 | 59,9 | 59,9 | 16,7 |
| 200 | 2 | 200 | 207 | 59,9 | 59,9 | 16,7 |
| 200 | 3 | 200 | 194 | 59,9 | 59,9 | 16,7 |
| 500 | 1 | 500 | 502 | 59,9 | 59,9 | 16,7 |
| 500 | 2 | 500 | 503 | 59,9 | 59,9 | 16,7 |
| 500 | 3 | 500 | 489 | 59,9 | 59,9 | 16,7 |
| 1.000 | 1 | 1.000 | 991 | 59,9 | 59,9 | 16,7 |
| 1.000 | 2 | 1.000 | 993 | 59,9 | 59,9 | 16,7 |
| 1.000 | 3 | 1.000 | 1.008 | 59,9 | 59,9 | 16,9 |
| 2.000 | 1 | 2.000 | 1.999 | 56,9 | 55,9 | 66,8 |
| 2.000 | 2 | 2.000 | 2.034 | 57,2 | 55,9 | 50,1 |
| 2.000 | 3 | 2.000 | 2.033 | 56,2 | 53,9 | 66,8 |
| 5.000 | 1 | 5.000 | 5.021 | 19,2 | 17,0 | 150,2 |
| 5.000 | 2 | 5.000 | 5.023 | 19,2 | 18,4 | 166,9 |
| 5.000 | 3 | 5.000 | 5.005 | 18,9 | 17,7 | 150,2 |
| 10.000 | 1 | 10.000 | 9.978 | 8,6 | 7,7 | 233,7 |
| 10.000 | 2 | 10.000 | 10.017 | 8,6 | 8,0 | 300,4 |
| 10.000 | 3 | 10.000 | 9.999 | 8,7 | 7,7 | 233,7 |

## Ruwe data

Formaat: `machine | modus | N | poging | gem | min | langste | tweens | particles` (decimale punt, geen scheidingsteken voor duizendtallen).

```
laptop | none | 50 | 1 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 50 | 2 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 50 | 3 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 200 | 1 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 200 | 2 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 200 | 3 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 500 | 1 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 500 | 2 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 500 | 3 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 1000 | 1 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 1000 | 2 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 1000 | 3 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 2000 | 1 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 2000 | 2 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 2000 | 3 | 59.9 | 59.9 | 16.7 | 0 | 0
laptop | none | 5000 | 1 | 27.2 | 24.9 | 133.5 | 0 | 0
laptop | none | 5000 | 2 | 28.0 | 27.1 | 100.1 | 0 | 0
laptop | none | 5000 | 3 | 26.7 | 25.7 | 116.8 | 0 | 0
laptop | none | 10000 | 1 | 12.6 | 11.5 | 233.7 | 0 | 0
laptop | none | 10000 | 2 | 12.5 | 11.4 | 233.7 | 0 | 0
laptop | none | 10000 | 3 | 12.9 | 11.8 | 233.7 | 0 | 0
laptop | tweens | 50 | 1 | 59.9 | 59.9 | 16.7 | 50 | 0
laptop | tweens | 50 | 2 | 59.9 | 59.9 | 16.7 | 50 | 0
laptop | tweens | 50 | 3 | 59.9 | 59.9 | 16.7 | 50 | 0
laptop | tweens | 200 | 1 | 59.9 | 59.9 | 16.7 | 200 | 0
laptop | tweens | 200 | 2 | 59.9 | 59.9 | 16.7 | 200 | 0
laptop | tweens | 200 | 3 | 59.9 | 59.9 | 16.7 | 200 | 0
laptop | tweens | 500 | 1 | 59.9 | 59.9 | 16.7 | 500 | 0
laptop | tweens | 500 | 2 | 59.9 | 59.9 | 16.7 | 500 | 0
laptop | tweens | 500 | 3 | 59.9 | 59.9 | 16.7 | 500 | 0
laptop | tweens | 1000 | 1 | 59.9 | 59.9 | 16.7 | 1000 | 0
laptop | tweens | 1000 | 2 | 59.9 | 59.9 | 16.7 | 1000 | 0
laptop | tweens | 1000 | 3 | 59.9 | 59.9 | 16.7 | 1000 | 0
laptop | tweens | 2000 | 1 | 59.9 | 59.9 | 16.7 | 2000 | 0
laptop | tweens | 2000 | 2 | 59.9 | 59.9 | 16.7 | 2000 | 0
laptop | tweens | 2000 | 3 | 59.9 | 59.9 | 17.0 | 2000 | 0
laptop | tweens | 5000 | 1 | 23.6 | 22.6 | 116.8 | 5000 | 0
laptop | tweens | 5000 | 2 | 23.7 | 21.9 | 133.5 | 5000 | 0
laptop | tweens | 5000 | 3 | 24.0 | 22.6 | 116.8 | 5000 | 0
laptop | tweens | 10000 | 1 | 10.1 | 9.0 | 200.3 | 10000 | 0
laptop | tweens | 10000 | 2 | 10.5 | 9.7 | 250.3 | 10000 | 0
laptop | tweens | 10000 | 3 | 10.2 | 9.5 | 200.3 | 10000 | 0
laptop | particles | 50 | 1 | 59.9 | 59.9 | 16.7 | 0 | 51
laptop | particles | 50 | 2 | 59.9 | 59.9 | 16.7 | 0 | 54
laptop | particles | 50 | 3 | 59.9 | 59.9 | 16.7 | 0 | 53
laptop | particles | 200 | 1 | 59.9 | 59.9 | 16.7 | 0 | 205
laptop | particles | 200 | 2 | 59.9 | 59.9 | 23.5 | 0 | 205
laptop | particles | 200 | 3 | 59.9 | 59.9 | 16.7 | 0 | 201
laptop | particles | 500 | 1 | 59.9 | 59.9 | 16.7 | 0 | 495
laptop | particles | 500 | 2 | 59.9 | 59.9 | 17.6 | 0 | 497
laptop | particles | 500 | 3 | 59.9 | 59.9 | 16.7 | 0 | 511
laptop | particles | 1000 | 1 | 59.9 | 59.9 | 16.7 | 0 | 1015
laptop | particles | 1000 | 2 | 59.9 | 59.9 | 16.7 | 0 | 1014
laptop | particles | 1000 | 3 | 59.9 | 59.9 | 16.7 | 0 | 1003
laptop | particles | 2000 | 1 | 58.8 | 57.9 | 33.4 | 0 | 1990
laptop | particles | 2000 | 2 | 59.8 | 58.9 | 33.4 | 0 | 2013
laptop | particles | 2000 | 3 | 59.9 | 59.9 | 16.7 | 0 | 2024
laptop | particles | 5000 | 1 | 23.0 | 21.3 | 133.5 | 0 | 5020
laptop | particles | 5000 | 2 | 23.4 | 22.0 | 116.8 | 0 | 4998
laptop | particles | 5000 | 3 | 23.4 | 21.2 | 133.5 | 0 | 4990
laptop | particles | 10000 | 1 | 10.6 | 9.7 | 200.3 | 0 | 9981
laptop | particles | 10000 | 2 | 10.6 | 9.7 | 200.3 | 0 | 9970
laptop | particles | 10000 | 3 | 10.6 | 9.7 | 250.3 | 0 | 9997
laptop | all | 50 | 1 | 59.9 | 59.9 | 16.7 | 50 | 52
laptop | all | 50 | 2 | 59.9 | 59.9 | 16.7 | 50 | 52
laptop | all | 50 | 3 | 59.9 | 59.9 | 16.7 | 50 | 51
laptop | all | 200 | 1 | 59.9 | 59.9 | 16.7 | 200 | 195
laptop | all | 200 | 2 | 59.9 | 59.9 | 16.7 | 200 | 207
laptop | all | 200 | 3 | 59.9 | 59.9 | 16.7 | 200 | 194
laptop | all | 500 | 1 | 59.9 | 59.9 | 16.7 | 500 | 502
laptop | all | 500 | 2 | 59.9 | 59.9 | 16.7 | 500 | 503
laptop | all | 500 | 3 | 59.9 | 59.9 | 16.7 | 500 | 489
laptop | all | 1000 | 1 | 59.9 | 59.9 | 16.7 | 1000 | 991
laptop | all | 1000 | 2 | 59.9 | 59.9 | 16.7 | 1000 | 993
laptop | all | 1000 | 3 | 59.9 | 59.9 | 16.9 | 1000 | 1008
laptop | all | 2000 | 1 | 56.9 | 55.9 | 66.8 | 2000 | 1999
laptop | all | 2000 | 2 | 57.2 | 55.9 | 50.1 | 2000 | 2034
laptop | all | 2000 | 3 | 56.2 | 53.9 | 66.8 | 2000 | 2033
laptop | all | 5000 | 1 | 19.2 | 17.0 | 150.2 | 5000 | 5021
laptop | all | 5000 | 2 | 19.2 | 18.4 | 166.9 | 5000 | 5023
laptop | all | 5000 | 3 | 18.9 | 17.7 | 150.2 | 5000 | 5005
laptop | all | 10000 | 1 | 8.6 | 7.7 | 233.7 | 10000 | 9978
laptop | all | 10000 | 2 | 8.6 | 8.0 | 300.4 | 10000 | 10017
laptop | all | 10000 | 3 | 8.7 | 7.7 | 233.7 | 10000 | 9999
```
