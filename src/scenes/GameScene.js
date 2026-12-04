import Phaser from "phaser";
import { BUILDINGS } from "../data/buildings.js";
import { UPGRADES } from "../data/upgrades.js";
import {
  formatNumber,
  compactNumber,
  capitalize,
  textStyle,
  fitInside,
  formatDuration,
  pointOnImage,
  makeRoundButton,
} from "../utils.js";
import { writeSave, readSave, deleteSave } from "../save.js";
import ScrollPanel from "../ui/ScrollPanel.js";
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  RENDER_SCALE,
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
  SCORE_FRAME_SCALE,
  VILLAGE_X,
  VILLAGE_Y,
  VILLAGE_WIDTH,
  VILLAGE_HEIGHT,
  VILLAGE_ROW_HEIGHT,
  VILLAGE_ROW_GAP,
  VILLAGE_ICON,
  VILLAGE_COPY_X,
  VILLAGE_COPY_STEP,
  VILLAGE_MAX_COPIES,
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
} from "../constants.js";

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
    this.cameras.main.fadeIn(800);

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
    this.totalProduced = 0;
    this.clickProduced = 0;
    this.clickCount = 0;
    this.startedAt = Date.now();

    this.buildings = BUILDINGS.map((b) => ({ ...b, count: 0, produced: 0 }));
    this.upgrades = UPGRADES.map((u) => ({ ...u, bought: false })).sort(
      (a, b) => a.cost - b.cost,
    );

    this.loadGame();

    // Left column: score, click button and reset button
    this.add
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
      () => this.scene.launch("VillageScene", { buildings: this.buildings }),
    );

    this.makeStatsPanel();

    // Tooltip, hidden until a card or a tile is hovered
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

    this.layoutUpgrades();

    // When a list scrolls, cards move under a pointer that doesn't: check what is under it every frame, not only when it moves
    this.input.setPollAlways();

    // Timers: autosave, and the rubies that sparkle (the score one, and the shop ones the player can afford)
    this.time.addEvent({
      delay: 5000,
      loop: true,
      callback: () => this.saveGame(),
    });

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
  }

  update(time, delta) {
    const elapsedTime = delta / 1000;

    for (const building of this.buildings) {
      const gain =
        building.count * this.getBuildingProduction(building) * elapsedTime;
      building.produced += gain;
      this.earnPoints(gain);
    }

    this.refreshUi();
  }

  refreshUi() {
    this.updateScoreText();
    this.updateShopState();
    this.updateTooltip();
    this.updateStats();
  }

  // ==================== RULES ====================
  // The score, prices, click power and production. Nothing here touches the screen.

  addScore(amount) {
    this.score += amount;
  }

  earnPoints(amount) {
    this.addScore(amount);
    this.totalProduced += amount;
  }

  getCost(building) {
    return Math.floor(building.cost * 1.15 ** building.count);
  }

  getClickPower() {
    let power = 1;
    for (const u of this.upgrades) {
      if (u.bought && u.type === "click") power *= u.multiplier;
    }
    return power;
  }

  getBuildingProduction(building) {
    let production = building.production;
    for (const u of this.upgrades) {
      if (u.bought && u.type === "building" && u.target === building.id)
        production *= u.multiplier;
      if (u.bought && u.type === "global") production *= u.multiplier;
    }
    return production;
  }

  getTotalProduction() {
    let totalProduction = 0;
    for (const building of this.buildings) {
      totalProduction += building.count * this.getBuildingProduction(building);
    }
    return totalProduction;
  }

  findBuildingById(buildingId) {
    return this.buildings.find((b) => b.id === buildingId);
  }

  isUpgradeAvailable(upgrade) {
    if (upgrade.bought) return false;
    if (upgrade.type !== "building") return true;
    return (
      this.findBuildingById(upgrade.target).count >= (upgrade.unlockAt ?? 1)
    );
  }

  // ==================== SCORE AND CLICK BUTTON ====================
  // Left column: the button the player clicks, its effects, and the score above it.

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
        const gain = this.getClickPower();
        this.earnPoints(gain);
        this.clickProduced += gain;
        this.clickCount++;
        this.playClickEffects(pointer, gain);
      });
  }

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

  updateScoreText() {
    this.scoreText.setText(`${formatNumber(this.score)}`);
    this.totalProductionText.setText(
      `${compactNumber.format(this.getTotalProduction())} points/s`,
    );
  }

  // ==================== VILLAGE ====================
  // Middle column: one row per type of building the player owns, with a copy of the building for each one bought.

  // One building on its zone of the little island
  makeIslandZone(building) {
    const { x, y } = pointOnImage(this.island, building.islandSpot);
    building.islandImage = fitInside(
      this.add.image(x, y, building.icon).setOrigin(0.5, 0.75),
      ISLAND_BUILDING_SIZE * this.island.scale,
    );

    this.updateIslandZone(building, false);
  }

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
    }
  }

  makeVillageRow(building, index) {
    const y = VILLAGE_Y + index * (VILLAGE_ROW_HEIGHT + VILLAGE_ROW_GAP);

    const band = this.add
      .graphics()
      .fillStyle(0x1a0f2e, 0.6)
      .fillRoundedRect(0, 0, VILLAGE_WIDTH, VILLAGE_ROW_HEIGHT, 16);
    building.villageCount = this.add
      .text(VILLAGE_WIDTH - 12, VILLAGE_ROW_HEIGHT / 2, "", textStyle(34))
      .setOrigin(1, 0.5);

    building.villageRow = this.add.container(VILLAGE_X, y, [
      band,
      building.villageCount,
    ]);
    this.villagePanel.content.add(building.villageRow);
    building.villageCopies = 0;
    this.updateVillageRow(building, false);
  }

  updateVillageRow(building, animate) {
    const row = building.villageRow;
    row.setVisible(building.count > 0);
    building.villageCount.setText(`x${building.count}`);

    while (
      building.villageCopies < Math.min(building.count, VILLAGE_MAX_COPIES)
    ) {
      const i = building.villageCopies;
      const x = VILLAGE_COPY_X + i * VILLAGE_COPY_STEP;
      const y = VILLAGE_ROW_HEIGHT - 8 - (i % 2) * 8;
      const copy = fitInside(
        this.add.image(x, y, building.icon).setOrigin(0.5, 1),
        VILLAGE_ICON,
      );

      row.add(copy);

      if (animate) {
        const size = copy.scale;
        copy.setScale(0);
        this.tweens.add({
          targets: copy,
          scale: size,
          duration: 300,
          ease: "Back.out",
        });
      }
      building.villageCopies++;
    }
    row.bringToTop(building.villageCount);

    // A new type of building adds a row: the village may now be taller than its window
    this.villagePanel.setContentHeight(this.getVillageHeight());
  }

  // Height of the village, from its first row down to the last row the player owns (empty rows below don't count)
  getVillageHeight() {
    const lastOwned = this.buildings.findLastIndex(
      (building) => building.count > 0,
    );
    return (
      (lastOwned + 1) * (VILLAGE_ROW_HEIGHT + VILLAGE_ROW_GAP) - VILLAGE_ROW_GAP
    );
  }

  // ==================== SHOP ====================
  // Right column: the building cards and the upgrade tiles, buying them, and dimming what the player can't afford.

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

  buyBuilding(building) {
    const cost = this.getCost(building);

    if (this.score >= cost) {
      this.addScore(-cost);
      building.count++;
      if (building.count === 1) {
        this.updateIslandZone(building, true);
      }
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
    }
  }

  makeUpgradeTile(upgrade) {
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
  }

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
  // Hovering a shop card or an upgrade tile makes it grow, and shows its details next to the shop.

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

  showTooltip(target, getInfo, icon) {
    this.tooltipTarget = target;
    this.tooltipInfo = getInfo;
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

  updateTooltip() {
    if (!this.tooltipInfo) return;
    this.tooltip.setText(this.tooltipInfo());
    const frameHeight = this.tooltip.height + 96;
    const top = this.tooltipTarget.getBounds().y;
    const y = Math.min(
      Math.max(top, TOOLTIP_MIN_Y),
      GAME_HEIGHT - frameHeight - 20,
    );

    this.tooltipFrame.setY(y).setDisplaySize(TOOLTIP_WIDTH, frameHeight);
    this.tooltip.setY(y + 48);
    this.tooltipIcon.setY(y + frameHeight / 2);
  }

  getBuildingInfo(building) {
    const each = this.getBuildingProduction(building);
    return [
      capitalize(building.name),
      `Owned: ${building.count}`,
      `Cost: ${formatNumber(this.getCost(building))} points`,
      `Each: ${compactNumber.format(each)} points/s`,
      `Total: ${compactNumber.format(each * building.count)} points/s`,
      `Produced: ${formatNumber(building.produced)} points`,
    ].join("\n");
  }

  getUpgradeInfo(upgrade) {
    return [
      capitalize(upgrade.name),
      `Cost: ${formatNumber(upgrade.cost)} points`,
      upgrade.description,
    ].join("\n");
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

  // ==================== STATS ====================
  // The panel opened by the Stats button. It slides in from the right, over the shop.

  makeStatsPanel() {
    const background = this.add
      .graphics()
      .fillStyle(0x1a0f2e, 0.95)
      .fillRoundedRect(STATS_X, STATS_Y, STATS_WIDTH, STATS_HEIGHT, 16)
      .lineStyle(3, 0xffd66b)
      .strokeRoundedRect(STATS_X, STATS_Y, STATS_WIDTH, STATS_HEIGHT, 16);

    const title = this.add
      .text(
        STATS_X + STATS_WIDTH / 2,
        STATS_Y + 45,
        "Stats",
        textStyle(40, "#ffd66b"),
      )
      .setOrigin(0.5);

    const blocker = this.add
      .zone(STATS_X, STATS_Y, STATS_WIDTH, STATS_HEIGHT)
      .setOrigin(0)
      .setInteractive();

    this.statsFrame = this.add.container(0, 0, [background, title, blocker]);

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

  toggleStats() {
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
        formatDuration(Date.now() - this.startedAt),
        `${buildingsOwned}`,
        compactNumber.format(this.getTotalProduction()),
        formatNumber(this.getClickPower()),
        `${this.clickCount}`,
        formatNumber(this.clickProduced),
        formatNumber(buildingsProduced),
        formatNumber(this.totalProduced),
      ].join("\n"),
    );
  }

  // ==================== SAVE ====================
  // The game saves itself every 5 seconds (see the timer in create()), and loads the save when the scene starts.

  saveGame() {
    writeSave({
      version: 3,
      score: this.score,
      totalProduced: this.totalProduced,
      clickProduced: this.clickProduced,
      clickCount: this.clickCount,
      startedAt: this.startedAt,
      buildings: this.buildings.map((building) => ({
        id: building.id,
        count: building.count,
        produced: building.produced,
      })),
      upgrades: this.upgrades.filter((u) => u.bought).map((u) => u.id),
    });
  }

  loadGame() {
    const save = readSave();
    if (save == null) {
      return;
    }

    this.score = save.score ?? this.score;
    this.totalProduced = save.totalProduced ?? this.totalProduced;
    this.clickProduced = save.clickProduced ?? this.clickProduced;
    this.clickCount = save.clickCount ?? this.clickCount;
    this.startedAt = save.startedAt ?? this.startedAt;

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
  }
}
