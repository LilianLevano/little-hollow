import Phaser from "phaser";
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  RENDER_SCALE,
  BIG_VIEW_CLOSE_X,
  BIG_VIEW_CLOSE_Y,
  BIG_ISLAND_MAX_WIDTH,
  BIG_ISLAND_MAX_HEIGHT,
  BIG_BUILDING_SIZE,
  BIG_BUILDING_JUMP,
  ISLAND_DARK_TINT,
  CLEARING_WIDTH,
  CLEARING_HEIGHT,
  CLEARING_SLOTS,
  CLEARING_SHADOW_WIDTH,
  CLEARING_SHADOW_HEIGHT,
} from "../constants.js";
import {
  makeRoundButton,
  fitInside,
  pointOnImage,
  textStyle,
} from "../utils.js";

// The big view of the island, opened over GameScene by the round button of the little island. GameScene goes on behind it, so points keep coming in.
// Everything is drawn once, in create(): nothing can be bought while this view is open, so the buildings don't change.
export default class VillageScene extends Phaser.Scene {
  constructor() {
    super("VillageScene");
  }

  // data.buildings: the buildings of GameScene, with their counts
  create(data) {
    this.buildings = data.buildings;

    this.cameras.main
      .setZoom(RENDER_SCALE)
      .centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    this.cameras.main.fadeIn(250);

    // The background covers the whole game, and is interactive: it catches the pointer, so nothing in GameScene can be hovered or clicked
    this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a1f)
      .setOrigin(0)
      .setInteractive();

    this.island = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, "big-island");
    this.island.setScale(
      Math.min(
        BIG_ISLAND_MAX_WIDTH / this.island.width,
        BIG_ISLAND_MAX_HEIGHT / this.island.height,
      ),
    );

    for (const building of this.buildings) {
      this.makeClearing(building);
    }

    // The close button. The depth of a building is its y (see makeClearing), so GAME_HEIGHT is in front of all of them.
    makeRoundButton(
      this,
      BIG_VIEW_CLOSE_X,
      BIG_VIEW_CLOSE_Y,
      (icon) =>
        icon
          .lineStyle(6, 0xffd66b)
          .lineBetween(-11, -11, 11, 11)
          .lineBetween(-11, 11, 11, -11),
      () => this.scene.stop(),
    ).setDepth(GAME_HEIGHT);
  }

  // The buildings of one type in their clearing: one copy per building owned, up to the number of slots, and a small counter beyond.
  // Before the first purchase, a single dark copy shows where they will be.
  makeClearing(building) {
    const center = pointOnImage(this.island, building.clearingSpot);
    const scale = this.island.scale;
    const copies = Phaser.Math.Clamp(building.count, 1, CLEARING_SLOTS.length);

    if (building.count === 0) {
      this.add
        .image(center.x, center.y, "zone-shadow")
        .setDisplaySize(
          CLEARING_SHADOW_WIDTH * scale,
          CLEARING_SHADOW_HEIGHT * scale,
        );
    }

    // setDepth(y): a copy that stands lower on the screen is in front of the ones above it
    for (let i = 0; i < copies; i++) {
      const x = center.x + CLEARING_SLOTS[i][0] * CLEARING_WIDTH * scale;
      const y = center.y + CLEARING_SLOTS[i][1] * CLEARING_HEIGHT * scale;
      const copy = fitInside(
        this.add.image(x, y, building.icon).setOrigin(0.5, 0.75),
        BIG_BUILDING_SIZE * scale,
      ).setDepth(y);

      // pixelPerfect: only the drawn pixels react, not the transparent corners of the image, so the pointer finds
      // the building it is really over, even where copies overlap
      copy
        .setInteractive({ pixelPerfect: true })
        .on("pointerover", () => this.jump(copy));

      if (building.count === 0) {
        copy.setTint(ISLAND_DARK_TINT);
      }
    }

    if (building.count > copies) {
      this.add
        .text(
          center.x,
          center.y + (CLEARING_HEIGHT / 2) * scale,
          `x${building.count}`,
          textStyle(28),
        )
        .setOrigin(0.5)
        .setDepth(GAME_HEIGHT);
    }
  }

  // The building hops up and lands back on its spot. A hover during a jump is ignored, so it always lands where it stood.
  jump(copy) {
    if (this.tweens.isTweening(copy)) return;

    this.tweens.add({
      targets: copy,
      y: copy.y - BIG_BUILDING_JUMP,
      duration: 140,
      ease: "Quad.out",
      yoyo: true,
    });
  }
}
