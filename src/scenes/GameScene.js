import Phaser from "phaser";
import { BUILDINGS } from "../data/buildings.js";
import { UPGRADES } from "../data/upgrades.js";
import { ACHIEVEMENTS, ACHIEVEMENT_BONUS } from "../data/achievements.js";
import {
  formatNumber,
  compactNumber,
  exactNumber,
  capitalize,
  textStyle,
  fitInside,
  formatDuration,
  pointOnImage,
  makeRoundButton,
} from "../utils.js";
import { writeSave, readSave, deleteSave } from "../save.js";
import * as rules from "../rules.js";
import ScrollPanel from "../ui/ScrollPanel.js";
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  RENDER_SCALE,
  RIFT_LIGHT,
  PLAY_AREA_X,
  SCORE_FRAME_Y,
  CLICK_BUTTON_SCALE,
  SHOP_X,
  SHOP_WIDTH,
  HOVER_SCALE,
  MAX_VISIBLE_UPGRADES,
  UPGRADES_Y,
  UPGRADE_SIZE,
  UPGRADE_GAP,
  BUILDINGS_Y,
  SHOP_LIST_HEIGHT,
  CARD_GAP,
  CARD_WIDTH,
  CARD_HEIGHT,
  TOOLTIP_WIDTH,
  TOOLTIP_MIN_Y,
  TOOLTIP_LEFT,
  SCORE_TOOLTIP_RIGHT,
  SCORE_FRAME_SCALE,
  PORTAL_X,
  PORTAL_Y,
  STATS_X,
  STATS_Y,
  STATS_WIDTH,
  STATS_HEIGHT,
  STATS_LIST_Y,
  STATS_LIST_HEIGHT,
  STATS_SLIDE,
  ISLAND_X,
  ISLAND_Y,
  ISLAND_MAX_WIDTH,
  ISLAND_MAX_HEIGHT,
  ISLAND_BUILDING_SIZE,
  ISLAND_DARK_TINT,
  ZOOM_BUTTON_SPOT,
  ZONE_SHADOW_WIDTH,
  ZONE_SHADOW_HEIGHT,
  SPOTLIGHT_WIDTH,
  SPOTLIGHT_HEIGHT,
  SPOTLIGHT_ALPHA,
  SPOTLIGHT_OFFSET,
  SPOTLIGHT_TILT,
  SPOTLIGHT_SWEEP,
  ACHIEVEMENT_POPUP_X,
  ACHIEVEMENT_POPUP_Y,
  ACHIEVEMENT_LOGO_SIZE,
  ACHIEVEMENT_BANNER_WIDTH,
  ACHIEVEMENT_COLUMNS,
  ACHIEVEMENT_CELL,
  ACHIEVEMENT_ICON_SIZE,
  ACHIEVEMENT_GRID_Y,
  ACHIEVEMENT_LOCKED_TINT,
} from "../constants.js";

// The game itself, started by StartScene. The state of the player (score, buildings, upgrades, achievements) lives here, on `this`.
export default class GameScene extends Phaser.Scene {
  // ==================== SETUP AND GAME LOOP ====================
  // create() builds the whole scene once. update() runs every frame: production first, then the display.

  constructor() {
    super("GameScene");
  }

  create() {
    this.cameras.main
      .setZoom(RENDER_SCALE)
      .centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    // Fades in from the light of the rift, the color the start screen ends on
    this.cameras.main.fadeIn(900, RIFT_LIGHT.r, RIFT_LIGHT.g, RIFT_LIGHT.b);

    // Background: the image, the glow on its portal and the fireflies. They are made first, so they stay behind everything.
    this.background = this.add.image(0, 0, "background").setOrigin(0);
    this.background.setScale(
      Math.max(
        GAME_WIDTH / this.background.width,
        GAME_HEIGHT / this.background.height,
      ),
    );

    this.portalGlow = this.add
      .image(PORTAL_X, PORTAL_Y, "portal-glow")
      .setBlendMode("ADD");
    this.tweens.add({
      targets: this.portalGlow,
      alpha: { from: 0.3, to: 0.8 },
      scale: { from: 1, to: 1.3 },
      duration: 2500,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1,
    });

    this.fireflies = this.add.particles(0, 0, "firefly", {
      x: { min: 0, max: GAME_WIDTH },
      y: { min: 0, max: GAME_HEIGHT },
      lifespan: { min: 4000, max: 8000 },
      speedX: { min: -20, max: 20 },
      speedY: { min: -30, max: -5 },
      scale: { min: 0.4, max: 1 },
      alpha: { values: [0, 0.8, 0.3, 0.9, 0] },
      frequency: 400,
      blendMode: "ADD",
      advance: 6000,
    });

    // Game state: a new game, then the save (if there is one) on top of it
    this.score = 0;
    this.totalProduced = 0; // every point ever earned: spending points doesn't lower it
    this.clickProduced = 0; // the part of it that comes from clicks
    this.clickCount = 0;
    this.startedAt = Date.now();
    this.cheated = false; // see ANTI-CHEAT
    this.playTime = 0; // in ms

    // Copies of the data ({ ...b }), with what the player owns added to them: the data files themselves never change.
    // The upgrades are sorted from the cheapest, because layoutUpgrades() shows the first ones that are available.
    this.buildings = BUILDINGS.map((b) => ({ ...b, count: 0, produced: 0 }));
    this.upgrades = UPGRADES.map((u) => ({ ...u, bought: false })).sort(
      (a, b) => a.cost - b.cost,
    );

    this.achievements = ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false }));
    this.bigViewOpened = false; // for the achievement Bird's-Eye View
    this.clickTimes = []; // when the clicks of the last second were made, for Lightning Hands

    // The achievements whose popup still has to be shown, one at a time
    this.achievementQueue = [];
    this.showingAchievement = false;

    this.otherTabPlaying = false; // see OTHER TAB

    this.loadGame();

    // Left column: score, click button and reset button
    this.scoreFrame = this.add
      .image(PLAY_AREA_X, SCORE_FRAME_Y, "score-contour")
      .setScale(SCORE_FRAME_SCALE);
    this.scoreRubis = fitInside(
      this.add.image(PLAY_AREA_X - 134, SCORE_FRAME_Y + 4, "rubis"),
      50,
    );
    this.scoreText = this.add
      .text(PLAY_AREA_X, SCORE_FRAME_Y + 4, `0`, textStyle(40, "#ffd66b"))
      .setOrigin(0.5);
    this.totalProductionText = this.add
      .text(PLAY_AREA_X, SCORE_FRAME_Y + 96, `0 points/s`, textStyle(28))
      .setOrigin(0.5);
    this.makeClickButton();

    this.resetButton = this.add
      .text(PLAY_AREA_X, 1030, "Reset Game", textStyle(22))
      .setOrigin(0.5)
      .setInteractive()
      .on("pointerdown", () => {
        deleteSave();
        this.scene.restart();
      });

    // Right column, the shop. The building cards scroll under the upgrades. The window is 20px wider on each side, so a hovered card isn't cut.
    // It must be made before the upgrade tiles, so the tiles stay on top of the zones that block the hidden cards.
    this.shopPanel = new ScrollPanel(
      this,
      SHOP_X - 20,
      BUILDINGS_Y,
      SHOP_WIDTH + 40,
      SHOP_LIST_HEIGHT,
      CARD_HEIGHT + CARD_GAP,
      { blockOutside: true },
    );
    this.shopList = this.shopPanel.content;

    this.buildings.forEach((building, index) => {
      this.makeBuildingRow(building, index);
    });
    this.shopPanel.setContentHeight(
      this.buildings.length * (CARD_HEIGHT + CARD_GAP) - CARD_GAP,
    );

    this.upgrades.forEach((upgrade) => {
      this.makeUpgradeTile(upgrade);
    });

    // Middle column: the little island, as big as it can be without leaving the column
    this.island = this.add.image(ISLAND_X, ISLAND_Y, "little-island");
    this.island.setScale(
      Math.min(
        ISLAND_MAX_WIDTH / this.island.width,
        ISLAND_MAX_HEIGHT / this.island.height,
      ),
    );

    for (const building of this.buildings) {
      this.makeIslandZone(building);
    }

    const zoom = pointOnImage(this.island, ZOOM_BUTTON_SPOT);
    makeRoundButton(
      this,
      zoom.x,
      zoom.y,
      (icon) =>
        icon
          .strokeCircle(-5, -5, 12)
          .lineStyle(6, 0xffd66b)
          .lineBetween(4, 4, 15, 15),
      () => {
        this.bigViewOpened = true;
        this.scene.launch("VillageScene", { buildings: this.buildings });
      },
    );

    this.makeStatsPanel();
    this.makeAchievementsPanel();

    // Tooltip, hidden until something that has one is hovered (a card, a tile, an achievement or the score)
    this.tooltipFrame = this.add
      .image(SHOP_X - 12, 0, "building-contour")
      .setOrigin(1, 0)
      .setDepth(10)
      .setVisible(false);
    this.tooltipIcon = this.add
      .image(TOOLTIP_LEFT + 104, 0, "rubis")
      .setDepth(10)
      .setVisible(false);
    this.tooltip = this.add
      .text(TOOLTIP_LEFT + 176, 0, "", {
        ...textStyle(26),
        wordWrap: { width: 388 },
      })
      .setDepth(10)
      .setVisible(false);

    // Hovering the score shows it exactly, in the tooltip on the right of its frame (above a million, the frame shows it rounded)
    this.scoreFrame
      .setInteractive()
      .on("pointerover", () => {
        this.showTooltip(
          this.scoreFrame,
          () => this.getScoreInfo(),
          "rubis",
          SCORE_TOOLTIP_RIGHT,
          0,
        );
      })
      .on("pointerout", () => this.hideTooltip());

    // Small rubies that burst out on clicks and purchases. Nothing is emitted until explode() is called.
    this.particles = this.add
      .particles(0, 0, "rubis", {
        speed: { min: 160, max: 420 },
        angle: { min: 200, max: 340 }, // upwards, in a fan
        scale: { start: 0.22, end: 0 },
        gravityY: 800,
        lifespan: 650,
        emitting: false,
      })
      .setDepth(5);

    // Gold stars that burst out in every direction when an achievement is unlocked
    this.achievementParticles = this.add
      .particles(0, 0, "sparkle", {
        speed: { min: 200, max: 550 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.7, end: 0 },
        rotate: { min: 0, max: 360 },
        tint: 0xffd66b,
        lifespan: 900,
        emitting: false,
      })
      .setDepth(21);

    this.layoutUpgrades();

    // When a list scrolls, cards move under a pointer that doesn't: check what is under it every frame, not only when it moves
    this.input.setPollAlways();

    // Timer: autosave every 5 seconds, after a look for impossible values
    this.time.addEvent({
      delay: 5000,
      loop: true,
      callback: () => {
        this.checkConsistency();
        this.saveGame();
      },
    });

    // Also save when the tab is hidden: the browser does it before a close or a reload, so nothing since the last autosave is lost.
    // And when the window loses focus: the player may go to another tab or window of the game, which will load this save.
    this.game.events.on("hidden", this.saveGame, this);
    this.game.events.on("blur", this.saveGame, this);

    // A hidden tab doesn't run: the browser stops drawing it, and Phaser pauses. When it is shown again, Phaser sends "resume" with the time it was away.
    this.game.events.on("resume", this.catchUp, this);

    // Only one tab plays at a time, or each one would overwrite the other's save. When the game starts here, it tells the other tabs, and they stop.
    this.tabChannel = new BroadcastChannel("little-hollow");
    this.tabChannel.onmessage = () => this.showOtherTabScreen();
    this.tabChannel.postMessage("playing");

    // These listeners are on the game and the browser, not the scene, so they are removed when the scene stops (Reset Game restarts it).
    this.events.once("shutdown", () => {
      this.game.events.off("hidden", this.saveGame, this);
      this.game.events.off("blur", this.saveGame, this);
      this.game.events.off("resume", this.catchUp, this);
      this.tabChannel.close();
    });

    // Timers: the rubies that sparkle (the score one, then the shop ones the player can afford), and the achievements
    this.time.addEvent({
      delay: 1700,
      loop: true,
      callback: () => this.sparkle(this.scoreRubis),
    });

    this.time.addEvent({
      delay: 500,
      loop: true,
      callback: () => this.sparkleShop(),
    });

    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => this.checkAchievements(),
    });
  }

  update() {
    if (this.otherTabPlaying) return;

    // rawDelta: the real time since the last frame, in ms. Phaser's delta is smoothed, and capped at 16.7 ms when the window has no focus,
    // so under 60 FPS it would make production and play time run slower than real time.
    this.produce(this.game.loop.rawDelta);
    this.refreshUi();
  }

  // Adds what the buildings produce in this time (in ms), and counts it as played
  produce(time) {
    this.playTime += time;
    const elapsedTime = time / 1000;

    for (const building of this.buildings) {
      const gain =
        building.count * this.getBuildingProduction(building) * elapsedTime;
      building.produced += gain;
      this.earnPoints(gain);
    }
  }

  // The tab is shown again: the time it was hidden is produced at once, so the game went on in the background
  catchUp(hiddenTime) {
    if (this.otherTabPlaying) return;
    this.produce(hiddenTime);
  }

  // Writes the state of the game on the screen, every frame
  refreshUi() {
    this.updateScoreText();
    this.updateShopState();
    this.updateTooltip();
    this.updateStats();
  }

  // ==================== RULES ====================
  // The score, prices, click power and production. Nothing here touches the screen.
  // The calculations are in rules.js (tested without Phaser): these methods give them the state of this game.

  // Changes the score only. Purchases use it with a negative amount.
  addScore(amount) {
    this.score += amount;
  }

  // Points the player wins (clicks and production): they also count in the total produced
  earnPoints(amount) {
    this.addScore(amount);
    this.totalProduced += amount;
  }

  getCost(building) {
    return rules.getCost(building);
  }

  getClickPower() {
    return rules.getClickPower(this.upgrades);
  }

  getBuildingProduction(building) {
    return rules.getBuildingProduction(
      building,
      this.upgrades,
      this.achievements,
    );
  }

  getTotalProduction() {
    return rules.getTotalProduction(
      this.buildings,
      this.upgrades,
      this.achievements,
    );
  }

  findBuildingById(buildingId) {
    return this.buildings.find((b) => b.id === buildingId);
  }

  isUpgradeAvailable(upgrade) {
    return rules.isUpgradeAvailable(upgrade, this.buildings);
  }

  // ==================== SCORE AND CLICK BUTTON ====================
  // Left column: the button the player clicks, its effects, and the score above it.

  // The button reacts in a circle, so its transparent corners don't. The circle is in pixels of the original image (940 x 940).
  makeClickButton() {
    const hitArea = new Phaser.Geom.Circle(470, 430, 380);
    this.clickButton = this.add
      .image(PLAY_AREA_X, 560, "click-image")
      .setScale(CLICK_BUTTON_SCALE)
      .setInteractive({
        hitArea,
        hitAreaCallback: Phaser.Geom.Circle.Contains,
        useHandCursor: true,
      })
      .on("pointerdown", (pointer) => {
        // isTrusted comes from the browser: it is false for a click made by a script instead of a mouse or a finger
        if (!pointer.event.isTrusted) {
          this.flagCheat("synthetic click");
          return;
        }
        const gain = this.getClickPower();
        this.earnPoints(gain);
        this.clickProduced += gain;
        this.clickCount++;
        // Keeps only the clicks of the last second
        this.clickTimes.push(this.time.now);
        this.clickTimes = this.clickTimes.filter(
          (t) => this.time.now - t < 1000,
        );
        this.checkAchievements();
        this.playClickEffects(pointer, gain);
      });
  }

  // What a click shows and plays: the button sinks, a pop (a little higher or lower each time), rubies, and the points won
  playClickEffects(pointer, gain) {
    // The button sinks a little, then springs back to its size
    this.tweens.killTweensOf(this.clickButton);
    this.clickButton.setScale(CLICK_BUTTON_SCALE * 0.94);
    this.tweens.add({
      targets: this.clickButton,
      scale: CLICK_BUTTON_SCALE,
      duration: 180,
      ease: "Back.out",
    });

    this.sound.play("click-sound", {
      volume: 0.2,
      detune: Phaser.Math.Between(-150, 150),
    });

    // A few rubies where the player clicked
    this.particles.explode(4, pointer.worldX, pointer.worldY);

    // "+N" rises and fades out, then is removed
    const gainText = this.add
      .text(
        pointer.worldX,
        pointer.worldY - 30,
        `+${formatNumber(gain)}`,
        textStyle(42, "#ffd66b"),
      )
      .setOrigin(0.5)
      .setDepth(5);
    this.tweens.add({
      targets: gainText,
      y: gainText.y - 110,
      alpha: 0,
      duration: 800,
      ease: "Cubic.out",
      onComplete: () => gainText.destroy(),
    });
  }

  // compactNumber for the production: it keeps the decimals, which matter at the start (0.3 points/s)
  updateScoreText() {
    this.scoreText.setText(`${formatNumber(this.score)}`);
    this.totalProductionText.setText(
      `${compactNumber.format(this.getTotalProduction())} points/s`,
    );
  }

  // ==================== VILLAGE ====================
  // Middle column: the little island, with one zone per type of building. A zone is dark until the player buys the first one.
  // Its round button opens the big view (VillageScene), with a copy for each building owned (12 at most per type).

  // One zone of the little island: its dark patch, its two searchlights, then the building in front of them
  makeIslandZone(building) {
    const { x, y } = pointOnImage(this.island, building.islandSpot);

    building.islandShadow = this.add
      .image(x, y, "zone-shadow")
      .setDisplaySize(
        ZONE_SHADOW_WIDTH * this.island.scale,
        ZONE_SHADOW_HEIGHT * this.island.scale,
      );

    const offset = SPOTLIGHT_OFFSET * this.island.scale;
    building.spotlights = [
      this.makeSpotlight(x - offset, y, -SPOTLIGHT_TILT),
      this.makeSpotlight(x + offset, y, SPOTLIGHT_TILT),
    ];

    // The origin is low in the image (0.75), so the building stands on the zone instead of being centered on it
    building.islandImage = fitInside(
      this.add.image(x, y, building.icon).setOrigin(0.5, 0.75),
      ISLAND_BUILDING_SIZE * this.island.scale,
    );

    this.updateIslandZone(building, false);
  }

  // Makes a zone dark or lit, depending on whether the player owns the building.
  // animate: true right after the purchase (pop, rubies, the light fades in), false when the scene starts (lit at once).
  updateIslandZone(building, animate) {
    const image = building.islandImage;

    if (building.count === 0) {
      image.setTint(ISLAND_DARK_TINT);
      return;
    }

    image.clearTint();

    if (animate) {
      const size = image.scale;
      image.setScale(size * 0.6);
      this.tweens.add({
        targets: image,
        scale: size,
        duration: 400,
        ease: "Back.out",
      });
      this.particles.explode(10, image.x, image.y);
      this.tweens.add({
        targets: building.islandShadow,
        alpha: 0,
        duration: 500,
      });

      this.tweens.add({
        targets: building.spotlights,
        alpha: SPOTLIGHT_ALPHA,
        duration: 500,
        delay: 300,
      });
    } else {
      building.islandShadow.setAlpha(0);
      for (const beam of building.spotlights) {
        beam.setAlpha(SPOTLIGHT_ALPHA);
      }
    }
  }

  // A searchlight beam that rises from (x, y) towards the sky, leaning by `angle` degrees and swaying a little around it.
  // It stays hidden (alpha 0) until its zone lights up.
  makeSpotlight(x, y, angle) {
    const beam = this.add
      .image(x, y, "spotlight")
      .setOrigin(0.5, 1)
      .setDisplaySize(
        SPOTLIGHT_WIDTH * this.island.scale,
        SPOTLIGHT_HEIGHT * this.island.scale,
      )
      .setBlendMode("ADD")
      .setAlpha(0);

    this.tweens.add({
      targets: beam,
      angle: { from: angle - SPOTLIGHT_SWEEP, to: angle + SPOTLIGHT_SWEEP },
      duration: Phaser.Math.Between(2500, 4000),
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1,
      delay: Phaser.Math.Between(0, 2000),
    });

    return beam;
  }

  // ==================== SHOP ====================
  // Right column: the building cards and the upgrade tiles, buying them, and dimming what the player can't afford.

  // One card of the shop. Everything in it is placed from the center of the card, so `left` is its left edge.
  // hitArea is an invisible zone over the whole card, and the one that is hovered and clicked.
  makeBuildingRow(building, index) {
    const x = SHOP_X + CARD_WIDTH / 2;
    const y = BUILDINGS_Y + CARD_HEIGHT / 2 + index * (CARD_HEIGHT + CARD_GAP);
    const left = -CARD_WIDTH / 2;

    const frame = this.add
      .image(0, 0, "building-contour")
      .setDisplaySize(CARD_WIDTH, CARD_HEIGHT);
    const image = fitInside(this.add.image(left + 76, -2, building.icon), 122);
    const name = this.add.text(
      left + 146,
      -40,
      capitalize(building.name),
      textStyle(32),
    );
    const rubis = fitInside(this.add.image(left + 158, 20, "rubis"), 30);
    building.costText = this.add
      .text(left + 176, 20, "", textStyle(26, "#ffd66b"))
      .setOrigin(0, 0.5);
    building.countText = this.add
      .text(-left - 34, 0, "", textStyle(46))
      .setOrigin(1, 0.5);

    const hitArea = this.add.zone(0, 0, CARD_WIDTH, CARD_HEIGHT);

    building.row = this.add.container(x, y, [
      frame,
      image,
      name,
      rubis,
      building.costText,
      building.countText,
      hitArea,
    ]);
    this.shopList.add(building.row);

    this.addHover(
      hitArea,
      () => this.getBuildingInfo(building),
      building.icon,
    ).on("pointerdown", () => {
      this.buyBuilding(building);
    });

    building.rubis = rubis;
  }

  // Buys one building, if the player has enough points. The first one of a type lights up its zone on the island.
  buyBuilding(building) {
    const cost = this.getCost(building);

    if (this.score >= cost) {
      this.addScore(-cost);
      building.count++;
      if (building.count === 1) {
        this.updateIslandZone(building, true);
      }
      // The card is inside the list: its place on screen is its y in the list, plus how far the list has scrolled
      this.particles.explode(
        8,
        building.row.x,
        building.row.y + this.shopList.y,
      );
      this.sound.play("buy-building-sound", {
        volume: 0.2,
        detune: Phaser.Math.Between(-150, 150),
      });
      this.layoutUpgrades();
      this.saveGame();
    }
  }

  // One tile of the shop. It starts hidden: layoutUpgrades() places it and shows it when the upgrade is available.
  makeUpgradeTile(upgrade) {
    // Origin 0.46: the frame is drawn a little above the middle of its image
    const frame = this.add
      .image(0, 0, "upgrade-contour")
      .setOrigin(0.5, 0.46)
      .setScale(0.468);
    const icon = fitInside(
      this.add.image(0, 0, upgrade.icon),
      UPGRADE_SIZE * 0.72,
    );
    const hitArea = this.add.zone(0, 0, UPGRADE_SIZE, UPGRADE_SIZE);

    upgrade.tile = this.add
      .container(SHOP_X, UPGRADES_Y + UPGRADE_SIZE / 2, [frame, icon, hitArea])
      .setVisible(false);

    this.addHover(hitArea, () => this.getUpgradeInfo(upgrade), upgrade.icon).on(
      "pointerdown",
      () => {
        this.buyUpgrade(upgrade);
      },
    );
  }

  // Buys an upgrade, if the player has enough points. Its tile disappears, so its tooltip has to be closed too.
  buyUpgrade(upgrade) {
    if (upgrade.bought) return;
    if (this.score < upgrade.cost) return;
    this.addScore(-upgrade.cost);
    upgrade.bought = true;
    this.particles.explode(8, upgrade.tile.x, upgrade.tile.y);
    this.sound.play("buy-upgrade-sound", {
      volume: 0.2,
      detune: Phaser.Math.Between(-150, 150),
    });
    this.hideTooltip();
    this.layoutUpgrades();
    this.saveGame();
  }

  // Shows the cheapest available upgrades in a row (MAX_VISIBLE_UPGRADES at most) and hides the others.
  // A tile that was already there slides to its new place, a new one appears right on it.
  layoutUpgrades() {
    const shown = this.upgrades
      .filter((u) => this.isUpgradeAvailable(u))
      .slice(0, MAX_VISIBLE_UPGRADES);
    let x = SHOP_X + UPGRADE_SIZE / 2;
    for (const upgrade of this.upgrades) {
      if (!shown.includes(upgrade)) {
        upgrade.tile.setVisible(false);
      } else {
        if (upgrade.tile.visible) {
          this.tweens.add({ targets: upgrade.tile, x: x, duration: 200 });
        } else {
          upgrade.tile.setX(x).setVisible(true);
        }
        x += UPGRADE_SIZE + UPGRADE_GAP;
      }
    }
  }

  // The current prices and the numbers owned. What the player can't afford is dimmed.
  updateShopState() {
    for (const building of this.buildings) {
      const cost = this.getCost(building);
      building.row.setAlpha(this.score >= cost ? 1 : 0.6);
      building.costText.setText(formatNumber(cost));
      building.countText.setText(`${building.count}`);
    }
    for (const upgrade of this.upgrades) {
      upgrade.tile.setAlpha(this.score >= upgrade.cost ? 1 : 0.6);
    }
  }

  // ==================== TOOLTIP ====================
  // One tooltip for the whole game, moved and filled again for what is hovered: shop cards, upgrade tiles, achievements and the score.

  // Makes a card or a tile of the shop grow when it is hovered, and shows its tooltip. Returns target, so the caller can add its click.
  addHover(target, getInfo, icon) {
    // target is inside a card or a tile: parentContainer is that card, which grows a little on hover
    return target
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => {
        target.parentContainer.setScale(HOVER_SCALE);
        this.showTooltip(target, getInfo, icon);
      })
      .on("pointerout", () => {
        target.parentContainer.setScale(1);
        this.hideTooltip();
      });
  }

  // Opens the tooltip next to target. getInfo is a function and not a text, so updateTooltip() can ask for fresh numbers every frame.
  // right: where the tooltip ends on the right. minY: the highest it can go (the score one can go higher than the shop ones).
  showTooltip(
    target,
    getInfo,
    icon,
    right = SHOP_X - 12,
    minY = TOOLTIP_MIN_Y,
  ) {
    this.tooltipTarget = target;
    this.tooltipInfo = getInfo;
    this.tooltipMinY = minY;
    this.tooltipFrame.setX(right);
    this.tooltipIcon.setX(right - TOOLTIP_WIDTH + 104);
    this.tooltip.setX(right - TOOLTIP_WIDTH + 176);
    this.tooltipIcon.setTexture(icon);
    fitInside(this.tooltipIcon, 96);
    this.tooltipIcon.setVisible(true);
    this.tooltip.setVisible(true);
    this.tooltipFrame.setVisible(true);
    this.updateTooltip();
  }

  hideTooltip() {
    this.tooltipInfo = null;
    this.tooltip.setVisible(false);
    this.tooltipFrame.setVisible(false);
    this.tooltipIcon.setVisible(false);
  }

  // Writes the text again, fits the frame to its height, and keeps the tooltip level with its target without leaving the screen.
  // Called every frame, because the numbers change and the target can scroll.
  updateTooltip() {
    if (!this.tooltipInfo) return;
    this.tooltip.setText(this.tooltipInfo());
    const frameHeight = this.tooltip.height + 96;
    const top = this.tooltipTarget.getBounds().y;
    const y = Math.min(
      Math.max(top, this.tooltipMinY),
      GAME_HEIGHT - frameHeight - 20,
    );

    this.tooltipFrame.setY(y).setDisplaySize(TOOLTIP_WIDTH, frameHeight);
    this.tooltip.setY(y + 48);
    this.tooltipIcon.setY(y + frameHeight / 2);
  }

  // The text of a building tooltip
  getBuildingInfo(building) {
    const each = this.getBuildingProduction(building);
    return [
      capitalize(building.name),
      `Owned: ${building.count}`,
      ...this.getCostLines(this.getCost(building)),
      `Each: ${compactNumber.format(each)} points/s`,
      `Total: ${compactNumber.format(each * building.count)} points/s`,
      `Produced: ${formatNumber(building.produced)} points`,
    ].join("\n");
  }

  // The text of an upgrade tooltip
  getUpgradeInfo(upgrade) {
    return [
      capitalize(upgrade.name),
      ...this.getCostLines(upgrade.cost),
      upgrade.description,
    ].join("\n");
  }

  // The cost lines of a tooltip. Above a million the cost is rounded ("1.14M"), so a second line gives it exactly.
  getCostLines(cost) {
    const lines = [`Cost: ${formatNumber(cost)} points`];
    if (cost >= 1000000) {
      lines.push(`Exact: ${exactNumber(cost)}`);
    }
    return lines;
  }

  // The text of the score tooltip: the score with every digit
  getScoreInfo() {
    return ["Score", `${exactNumber(this.score)} points`].join("\n");
  }

  // ==================== PASSIVE ANIMATIONS ====================
  // Small effects that play on their own, started by the timers in create(). The portal glow and the fireflies are made in create().

  // A star pops up on a random spot of the ruby, turns a little and disappears
  sparkle(rubis) {
    const x =
      rubis.x + Phaser.Math.FloatBetween(-0.2, 0.2) * rubis.displayWidth;
    const y =
      rubis.y + Phaser.Math.FloatBetween(-0.3, 0.3) * rubis.displayHeight;

    const sparkle = this.add.image(x, y, "sparkle").setScale(0);
    const size = (rubis.displayHeight * 0.5) / 64;

    this.tweens.add({
      targets: sparkle,
      scale: { value: size, duration: 250, yoyo: true },
      angle: 18,
      duration: 500,
      ease: "Sine.inOut",
      onComplete: () => sparkle.destroy(),
    });

    // A ruby on a shop card is placed inside that card: the star goes in the card too, to scroll and grow with it
    if (rubis.parentContainer) {
      rubis.parentContainer.add(sparkle);
    }
  }

  // Picks a building at random, and only sparkles its ruby if the player can afford it
  sparkleShop() {
    const building = Phaser.Utils.Array.GetRandom(this.buildings);

    if (this.score >= this.getCost(building)) {
      this.sparkle(building.rubis);
    }
  }

  // ==================== ACHIEVEMENTS ====================
  // Checked every second by a timer in create(), and at each click. Each unlocked one adds ACHIEVEMENT_BONUS to the production.

  // Unlocks the ones whose condition is now true. It also shows a popup that had to wait until the big view was closed.
  checkAchievements() {
    for (const achievement of this.achievements) {
      if (!achievement.unlocked && achievement.condition(this)) {
        this.unlockAchievement(achievement);
      }
    }
    this.showNextAchievement();
  }

  // Marks it as unlocked, puts its popup in the queue and saves
  unlockAchievement(achievement) {
    achievement.unlocked = true;
    this.refreshAchievementsPanel();
    this.achievementQueue.push(achievement);
    this.showNextAchievement();
    this.saveGame();
  }

  // The banner of the popup, under the logo: the name, the description and the bonus.
  // The background is made after the texts, because it needs their height, but it comes first in the container, so it stays behind them.
  makeAchievementBanner(achievement) {
    const top = ACHIEVEMENT_LOGO_SIZE / 2 + 12;
    const left = -ACHIEVEMENT_BANNER_WIDTH / 2;
    const bonus = Math.round(ACHIEVEMENT_BONUS * 100);

    const name = this.add
      .text(0, top + 18, achievement.name, textStyle(34, "#ffd66b"))
      .setOrigin(0.5, 0);
    const details = this.add
      .text(0, top + 66, `${achievement.description}\n+${bonus}% production`, {
        ...textStyle(24),
        align: "center",
        wordWrap: { width: ACHIEVEMENT_BANNER_WIDTH - 40 },
      })
      .setOrigin(0.5, 0);

    const height = details.y + details.height + 18 - top;
    const background = this.add
      .graphics()
      .fillStyle(0x1a0f2e, 0.95)
      .fillRoundedRect(left, top, ACHIEVEMENT_BANNER_WIDTH, height, 16)
      .lineStyle(3, 0xffd66b)
      .strokeRoundedRect(left, top, ACHIEVEMENT_BANNER_WIDTH, height, 16);

    return this.add.container(0, 0, [background, name, details]);
  }

  // Slides the Achievements panel in or out. Only one panel is open at a time, and the shop list under it stops scrolling.
  // The panel itself only scrolls once it has arrived (onComplete).
  toggleAchievements() {
    if (this.statsOpen) this.toggleStats();
    this.achievementsOpen = !this.achievementsOpen;

    this.achievementsPanel.setEnabled(false);
    this.shopPanel.setEnabled(!this.achievementsOpen);
    this.tweens.killTweensOf(this.achievementsFrame);
    this.tweens.add({
      targets: [this.achievementsFrame, this.achievementsPanel.content],
      x: this.achievementsOpen ? 0 : STATS_SLIDE,
      duration: 400,
      ease: "Cubic.out",
      onComplete: () =>
        this.achievementsPanel.setEnabled(this.achievementsOpen),
    });
  }

  // Shows the next achievement of the queue, unless a popup is already on screen or the big view covers the game
  showNextAchievement() {
    if (this.showingAchievement) return;
    if (this.achievementQueue.length === 0) return;
    if (this.scene.isActive("VillageScene")) return;

    this.showingAchievement = true;
    this.showAchievementPopup(this.achievementQueue.shift());
    // No unlock sound of its own yet: the upgrade one, a little higher, in the meantime
    this.sound.play("buy-upgrade-sound", { volume: 0.3, detune: 400 });
  }

  // The logo pops at the top of the screen in a burst of stars, the banner slides in under it, and everything fades out after 3 seconds
  showAchievementPopup(achievement) {
    const logo = fitInside(
      this.add.image(0, 0, achievement.icon),
      ACHIEVEMENT_LOGO_SIZE,
    );
    const logoScale = logo.scale;
    logo.setScale(0);

    const banner = this.makeAchievementBanner(achievement).setAlpha(0);

    const popup = this.add
      .container(ACHIEVEMENT_POPUP_X, ACHIEVEMENT_POPUP_Y, [banner, logo])
      .setDepth(20);

    this.achievementParticles.explode(
      30,
      ACHIEVEMENT_POPUP_X,
      ACHIEVEMENT_POPUP_Y,
    );

    this.tweens.add({
      targets: logo,
      scale: logoScale,
      duration: 600,
      ease: "Back.out",
    });
    this.tweens.add({
      targets: banner,
      alpha: 1,
      y: { from: -20, to: 0 },
      duration: 300,
      delay: 300,
      ease: "Cubic.out",
    });
    this.tweens.add({
      targets: popup,
      alpha: 0,
      duration: 500,
      delay: 3000,
      onComplete: () => {
        popup.destroy();
        this.showingAchievement = false;
        this.showNextAchievement();
      },
    });
  }

  // The Achievements panel: same place and same slide as the Stats one. Its button stands left of the Stats button.
  makeAchievementsPanel() {
    this.achievementsFrame = this.makeSidePanelFrame("Achievements");

    this.achievementsPanel = new ScrollPanel(
      this,
      STATS_X,
      STATS_LIST_Y,
      STATS_WIDTH,
      STATS_LIST_HEIGHT,
      100,
    );

    this.achievementsHeader = this.add
      .text(STATS_X + STATS_WIDTH / 2, STATS_LIST_Y + 10, "", textStyle(28))
      .setOrigin(0.5, 0);
    this.achievementsPanel.content.add(this.achievementsHeader);

    this.achievements.forEach((achievement, index) => {
      this.makeAchievementTile(achievement, index);
    });

    const rows = Math.ceil(this.achievements.length / ACHIEVEMENT_COLUMNS);
    this.achievementsPanel.setContentHeight(
      ACHIEVEMENT_GRID_Y - STATS_LIST_Y + rows * ACHIEVEMENT_CELL,
    );
    this.refreshAchievementsPanel();

    this.achievementsOpen = false;
    this.achievementsFrame.setX(STATS_SLIDE);
    this.achievementsPanel.content.setX(STATS_SLIDE);
    this.achievementsPanel.setEnabled(false);

    this.achievementsButton = this.add
      .text(
        this.statsButton.x - this.statsButton.width - 40,
        STATS_Y / 2,
        "Achievements",
        textStyle(30),
      )
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.toggleAchievements());
  }

  // The logo to show: the "???" one for a secret not unlocked yet
  getAchievementIcon(achievement) {
    if (achievement.secret && !achievement.unlocked) return "ach-locked";
    return achievement.icon;
  }

  // The text of an achievement tooltip. A secret that isn't unlocked yet gives nothing away.
  getAchievementInfo(achievement) {
    if (achievement.secret && !achievement.unlocked) {
      return ["???", "A secret achievement.", "Keep playing to find it!"].join(
        "\n",
      );
    }
    const bonus = Math.round(ACHIEVEMENT_BONUS * 100);
    return [
      achievement.name,
      achievement.description,
      achievement.unlocked
        ? `Unlocked: +${bonus}% production`
        : "Not unlocked yet",
    ].join("\n");
  }

  // One logo of the grid, in its cell. Hovering it shows the tooltip on the left of the panel.
  makeAchievementTile(achievement, index) {
    const column = index % ACHIEVEMENT_COLUMNS;
    const row = Math.floor(index / ACHIEVEMENT_COLUMNS);
    const x = STATS_X + (column + 0.5) * ACHIEVEMENT_CELL;
    const y = ACHIEVEMENT_GRID_Y + (row + 0.5) * ACHIEVEMENT_CELL;

    achievement.tileIcon = this.add.image(0, 0, achievement.icon);
    const hitArea = this.add.zone(
      0,
      0,
      ACHIEVEMENT_ICON_SIZE,
      ACHIEVEMENT_ICON_SIZE,
    );
    const tile = this.add.container(x, y, [achievement.tileIcon, hitArea]);
    this.achievementsPanel.content.add(tile);

    hitArea
      .setInteractive()
      .on("pointerover", () => {
        tile.setScale(HOVER_SCALE);
        this.showTooltip(
          hitArea,
          () => this.getAchievementInfo(achievement),
          this.getAchievementIcon(achievement),
          STATS_X - 12,
        );
      })
      .on("pointerout", () => {
        tile.setScale(1);
        this.hideTooltip();
      });
  }

  // Shows each logo as it is now (in color, darkened, or "???"), and the count and the bonus at the top
  refreshAchievementsPanel() {
    for (const achievement of this.achievements) {
      const icon = achievement.tileIcon;
      icon.setTexture(this.getAchievementIcon(achievement));
      fitInside(icon, ACHIEVEMENT_ICON_SIZE);

      // A locked logo is darkened, except the "???" of a secret, which already looks locked
      if (achievement.unlocked || achievement.secret) {
        icon.clearTint();
      } else {
        icon.setTint(ACHIEVEMENT_LOCKED_TINT);
      }
    }

    const unlocked = this.achievements.filter((a) => a.unlocked).length;
    const bonus = Math.round(unlocked * ACHIEVEMENT_BONUS * 100);
    this.achievementsHeader.setText(
      `${unlocked} / ${this.achievements.length}  ·  +${bonus}% production`,
    );
  }

  // ==================== STATS ====================
  // The panel opened by the Stats button. It slides in from the right, over the shop.

  // The frame of a panel that slides in over the shop (Stats or Achievements): its background, its title,
  // and a zone that stops clicks from reaching the shop under it
  makeSidePanelFrame(title) {
    const background = this.add
      .graphics()
      .fillStyle(0x1a0f2e, 0.95)
      .fillRoundedRect(STATS_X, STATS_Y, STATS_WIDTH, STATS_HEIGHT, 16)
      .lineStyle(3, 0xffd66b)
      .strokeRoundedRect(STATS_X, STATS_Y, STATS_WIDTH, STATS_HEIGHT, 16);

    const titleText = this.add
      .text(
        STATS_X + STATS_WIDTH / 2,
        STATS_Y + 45,
        title,
        textStyle(40, "#ffd66b"),
      )
      .setOrigin(0.5);

    const blocker = this.add
      .zone(STATS_X, STATS_Y, STATS_WIDTH, STATS_HEIGHT)
      .setOrigin(0)
      .setInteractive();

    return this.add.container(0, 0, [background, titleText, blocker]);
  }

  // The Stats panel: two texts side by side, with one stat per line. The labels never change, updateStats() writes the values.
  makeStatsPanel() {
    this.statsFrame = this.makeSidePanelFrame("Stats");

    this.statsPanel = new ScrollPanel(
      this,
      STATS_X,
      STATS_LIST_Y,
      STATS_WIDTH,
      STATS_LIST_HEIGHT,
      100,
    );

    this.statsLabels = this.add.text(
      STATS_X + 28,
      STATS_LIST_Y + 10,
      [
        "Points",
        "Playing for",
        "Buildings owned",
        "Points per second",
        "Click power",
        "Clicks",
        "Points from clicks",
        "Points from buildings",
        "Total produced",
        "Cheated",
      ].join("\n"),
      { ...textStyle(26), lineSpacing: 14 },
    );

    this.statsValues = this.add
      .text(STATS_X + STATS_WIDTH - 28, STATS_LIST_Y + 10, "", {
        ...textStyle(26, "#ffd66b"),
        lineSpacing: 14,
        align: "right",
      })
      .setOrigin(1, 0);

    this.statsPanel.content.add([this.statsLabels, this.statsValues]);
    this.statsPanel.setContentHeight(this.statsLabels.height + 20);
    this.statsOpen = false;
    this.statsFrame.setX(STATS_SLIDE);
    this.statsPanel.content.setX(STATS_SLIDE);
    this.statsPanel.setEnabled(false);

    this.statsButton = this.add
      .text(STATS_X + STATS_WIDTH, STATS_Y / 2, "Stats", textStyle(30))
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.toggleStats());
  }

  // Slides the Stats panel in or out, like toggleAchievements()
  toggleStats() {
    if (this.achievementsOpen) this.toggleAchievements();
    this.statsOpen = !this.statsOpen;

    this.statsPanel.setEnabled(false);
    this.shopPanel.setEnabled(!this.statsOpen);
    this.tweens.killTweensOf(this.statsFrame);
    this.tweens.add({
      targets: [this.statsFrame, this.statsPanel.content],
      x: this.statsOpen ? 0 : STATS_SLIDE,
      duration: 400,
      ease: "Cubic.out",
      onComplete: () => this.statsPanel.setEnabled(this.statsOpen),
    });
  }

  // Writes the values, in the same order as the labels of makeStatsPanel(). Nothing to do while the panel is closed.
  updateStats() {
    if (!this.statsOpen) return;

    let buildingsOwned = 0;
    let buildingsProduced = 0;

    for (const building of this.buildings) {
      buildingsOwned += building.count;
      buildingsProduced += building.produced;
    }

    this.statsValues.setText(
      [
        formatNumber(this.score),
        formatDuration(this.playTime),
        `${buildingsOwned}`,
        compactNumber.format(this.getTotalProduction()),
        formatNumber(this.getClickPower()),
        `${this.clickCount}`,
        formatNumber(this.clickProduced),
        formatNumber(buildingsProduced),
        formatNumber(this.totalProduced),
        this.cheated ? "yes" : "no",
      ].join("\n"),
    );
  }

  // ==================== ANTI-CHEAT ====================
  // There is no server: the game can't stop a cheater, it only marks them with this.cheated.

  // Marks the player as a cheater for good and logs the reason. The game goes on as usual: nothing is taken away.
  flagCheat(reason) {
    this.cheated = true;
    console.warn(`Cheat detected: ${reason}`);
  }

  // Looks for values that normal play can never reach. Called when the save is loaded and at every autosave.
  checkConsistency() {
    // 1.000001: a tiny margin for the rounding of decimal numbers
    if (this.score > this.totalProduced * 1.000001) {
      this.flagCheat("score higher than total produced");
    }

    const amounts = [
      this.score,
      this.totalProduced,
      this.clickProduced,
      this.startedAt,
      this.playTime,
      ...this.buildings.map((b) => b.produced),
    ];
    if (amounts.some((n) => !Number.isFinite(n) || n < 0)) {
      this.flagCheat("invalid number");
    }

    const counts = [this.clickCount, ...this.buildings.map((b) => b.count)];
    if (counts.some((n) => !Number.isInteger(n) || n < 0)) {
      this.flagCheat("invalid count");
    }
  }

  // ==================== OTHER TAB ====================
  // When the game is started in another tab, this one stops: no more production and no more saves, until the player clicks to play here again.

  // Stops this tab and covers it with a dark screen. Called when another tab sends "playing".
  showOtherTabScreen() {
    if (this.otherTabPlaying) return;
    this.otherTabPlaying = true;
    this.scene.stop("VillageScene");
    this.hideTooltip();

    // The dark screen catches every click, so nothing under it can be bought. A click reloads the save and takes the game back to this tab.
    this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.8)
      .setOrigin(0)
      .setDepth(30)
      .setInteractive()
      .on("pointerdown", () => this.scene.restart());
    this.add
      .text(
        GAME_WIDTH / 2,
        480,
        "Little Hollow is open in another tab",
        textStyle(56, "#ffd66b"),
      )
      .setOrigin(0.5)
      .setDepth(30);
    this.add
      .text(GAME_WIDTH / 2, 580, "Click to play here", textStyle(36))
      .setOrigin(0.5)
      .setDepth(30);
  }

  // ==================== SAVE ====================
  // The game saves itself every 5 seconds, after each purchase, when an achievement is unlocked, when the tab is hidden and when the window
  // loses focus (see create()). It loads the save when the scene starts.

  // Gives the state of the game to writeSave(). Only what can't be found again in the data files is kept: ids, numbers owned, points.
  // version: to raise when the shape of the save changes. Nothing reads it yet.
  saveGame() {
    if (this.otherTabPlaying) return;

    writeSave({
      version: 5,
      score: this.score,
      totalProduced: this.totalProduced,
      clickProduced: this.clickProduced,
      clickCount: this.clickCount,
      startedAt: this.startedAt,
      playTime: this.playTime,
      cheated: this.cheated,
      buildings: this.buildings.map((building) => ({
        id: building.id,
        count: building.count,
        produced: building.produced,
      })),
      upgrades: this.upgrades.filter((u) => u.bought).map((u) => u.id),
      achievements: this.achievements
        .filter((a) => a.unlocked)
        .map((a) => a.id),
    });
  }

  // Puts the save on top of the new game. With ??, a value that an older save doesn't have keeps the one of a new game.
  // An id that no longer exists in the data is skipped.
  loadGame() {
    const { save, tampered } = readSave();
    if (save == null) {
      return;
    }

    this.score = save.score ?? this.score;
    this.totalProduced = save.totalProduced ?? this.totalProduced;
    this.clickProduced = save.clickProduced ?? this.clickProduced;
    this.clickCount = save.clickCount ?? this.clickCount;
    this.startedAt = save.startedAt ?? this.startedAt;
    this.playTime = save.playTime ?? this.playTime;
    this.cheated = save.cheated ?? this.cheated;
    if (tampered) {
      this.flagCheat("save edited");
    }
    if (this.startedAt > Date.now()) {
      this.flagCheat("clock moved back");
    }

    for (const savedBuilding of save.buildings) {
      const buildingToRestore = this.findBuildingById(savedBuilding.id);

      if (buildingToRestore == null) {
        continue;
      }
      buildingToRestore.count = savedBuilding.count;
      buildingToRestore.produced =
        savedBuilding.produced ?? buildingToRestore.produced;
    }

    for (const savedUpgradeId of save.upgrades ?? []) {
      const upgradeToRestore = this.upgrades.find(
        (u) => u.id === savedUpgradeId,
      );
      if (upgradeToRestore) {
        upgradeToRestore.bought = true;
      }
    }

    for (const savedAchievementId of save.achievements ?? []) {
      const achievementToRestore = this.achievements.find(
        (a) => a.id === savedAchievementId,
      );
      if (achievementToRestore) {
        achievementToRestore.unlocked = true;
      }
    }
    this.checkConsistency();
  }
}
