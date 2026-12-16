# Little Hollow

## Le projet

Little Hollow est un clicker game 2D (dans l'esprit de Cookie Clicker) fait avec **Phaser 4** et **Vite**, pour le cours **Future Portfolio**.
Le joueur clique pour gagner des points, achète des bâtiments (de la ferme jusqu'au "hollow rift") qui produisent des points automatiquement, et des upgrades qui multiplient les gains. Les bâtiments achetés apparaissent dans un village au centre de l'écran.

## Le but et la finalité

- Question du projet : est-ce que Phaser + Vite convient pour faire un clicker game 2D complet ?
- Deelvraag 1 : "Wat doet Phaser voor mij?" (ce que Phaser fournit, et ce que j'ai écrit moi-même).
- Livrables pour le **4 janvier 2027** : le werkstuk (le jeu fini, idéalement en ligne) et le reflectieverslag.

## Qui je suis et comment m'aider

- Je n'ai jamais fait de jeu et je connais peu Phaser. Aide très concrète : snippets de code, explications détaillées des concepts et des noms d'API Phaser, liens vers la doc. Le code n'a pas à être défendu.
- Réponds en **français**.
- Ne modifie pas les fichiers toi-même : montre le code et explique-le, c'est moi qui le tape.
- Je gère mon propre plan dans Trello (cartes numérotées) : ne propose pas de plan. Reste dans la carte en cours ; si quelque chose appartient à une carte suivante, dis juste laquelle.
- Ne fais **jamais** de comparaison Phaser vs vanilla JS.

## Format quand je demande une tâche

1. D'abord un **sommaire** de la tâche (ce qu'on va faire, en quelques lignes).
2. Puis **seulement la première étape**.
3. Attends que je dise **"go"** pour donner l'étape suivante. Une étape à la fois.

## Tijdslog (après chaque tâche)

Une entrée en **néerlandais**, en lisant le code depuis mon dernier commit :

- `Kaart N – Titel`
- `Tijd: ca. HH:MM – HH:MM (± X min)`
- **Wat gedaan** : puces concrètes (méthodes, techniques utilisées)
- **Wat Phaser deed** : puces (ce que Phaser a fourni, et ce qui vient du navigateur)

## Structure du code

- `src/main.js` : config Phaser (`Phaser.AUTO`, scale `FIT`), attend la police puis lance le jeu.
- `src/constants.js` : toutes les positions et tailles (layout en 1920x1080, `RENDER_SCALE` pour les écrans plus grands).
- `src/scenes/StartScene.js` : écran de départ, preload des assets.
- `src/scenes/GameScene.js` : le jeu (score, bouton de clic, shop, upgrades, village, production).
- `src/scenes/VillageScene.js` : la grande vue de l'île, ouverte par-dessus GameScene (le jeu continue derrière).
- `src/scenes/BenchScene.js` : le test de performance, lancé seulement avec `?bench=N` (et `&anim=none|tweens|particles|all`).
- `src/ui/ScrollPanel.js` : listes qui défilent (shop, stats et achievements) avec fondu sur les bords.
- `src/data/buildings.js` : les 10 bâtiments (coût, production).
- `src/data/upgrades.js` : les upgrades (click, global, par bâtiment), data-driven.
- `src/data/achievements.js` : les 20 achievements (dont 3 secrets), +2 % de production chacun.
- `src/save.js` : sauvegarde dans `localStorage`.
- `src/utils.js` : formatage des nombres, styles de texte.
- `src/hwWarning.js` : avertissement si le navigateur n'a pas d'accélération graphique.
- `src/rules.js` : les règles du jeu (prix, clic, production), sans Phaser, utilisées par GameScene.
- `tests/` : les tests Vitest (utils, save, data, achievements, rules).
- `TESTS.md` : comment lancer les tests, et la liste des tests manuels.
- `scripts/simulate.js` + `SIMULATIE.md` : simulation de la courbe des coûts.
- `BENCHMARK_RESULTATEN.md` + `BENCHMARK_LAPTOP.md` : résultats du test de performance (pc et laptop).
- `public/assets/optimized/` : images et sons du jeu.
- `Dockerfile` + `docker-compose.yml` : mise en ligne (build Vite, puis nginx derrière un Cloudflare Tunnel).
- `docs/verslag/` : les documents Word du cours, en néerlandais (topic, pitchs, deelvragen, verslag final).
- `README.md` : présentation du projet, en néerlandais.

## Commandes

- `npm run dev` : lancer en local
- `npm run build` : build de production
- `npm run preview` : tester le build
- `npm test` : lancer les tests automatiques (Vitest)
