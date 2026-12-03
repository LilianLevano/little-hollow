import Phaser from "phaser";

import { ASSETS, GAME_WIDTH, GAME_HEIGHT, RENDER_SCALE } from "../constants.js";
import { BUILDINGS } from "../data/buildings.js";

import { textStyle, fitInside } from "../utils.js";

const SPRITE_SIZE = 96;

// The test: a warm-up first (not measured), then the measure itself. Times in ms.
const WARMUP_TIME = 3000;
const MEASURE_TIME = 10000;

// Performance test (card 24): N building sprites move around and the FPS are measured.
// Only started with ?bench=N in the URL (see main.js): the normal game never uses it.
export default class BenchScene extends Phaser.Scene {
  constructor() {
    super("BenchScene");
  }

  init() {
    // ?bench=200 -> 200 sprites. A missing or wrong number falls back to 200.
    const params = new URLSearchParams(window.location.search);
    this.spriteCount = Number(params.get("bench")) || 200;
  }

  preload() {
    this.load.image("background", `${ASSETS}/background.webp`);
    for (const building of BUILDINGS) {
      this.load.image(
        building.icon,
        `${ASSETS}/buildings/${building.icon}.png`,
      );
    }
  }

  create() {
    // Same camera as the game: the layout is in 1920x1080, drawn RENDER_SCALE times bigger
    this.cameras.main
      .setZoom(RENDER_SCALE)
      .centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);

    this.background = this.add.image(0, 0, "background").setOrigin(0);
    this.background.setScale(
      Math.max(
        GAME_WIDTH / this.background.width,
        GAME_HEIGHT / this.background.height,
      ),
    );

    this.infoText = this.add
      .text(20, 20, `Bench: ${this.spriteCount} sprites`, textStyle(32))
      .setDepth(10);

    this.makeSprites();

    // The measure goes through 3 phases: "warmup" -> "measure" -> "done"
    this.phase = "warmup";
    this.phaseTime = 0; // ms spent in the current phase
    this.frames = 0; // frames drawn during the measure
    this.secondTime = 0; // ms in the current second of the measure
    this.secondFrames = 0; // frames in the current second
    this.minFps = Infinity; // lowest FPS of one whole second
    this.longestFrame = 0; // longest frame, in ms
  }

  update(time, delta) {
    this.moveSprites(delta);
    this.measure();
    this.updateInfo();
  }

  // ==================== SPRITES ====================

  makeSprites() {
    // Each sprite gets its own speed (pixels per second), kept next to it in this.movers
    this.movers = [];

    for (let i = 0; i < this.spriteCount; i++) {
      const building = Phaser.Utils.Array.GetRandom(BUILDINGS);
      const sprite = this.add.sprite(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT),
        building.icon,
      );
      fitInside(sprite, SPRITE_SIZE);

      this.movers.push({
        sprite,
        speedX: Phaser.Math.Between(100, 300) * Phaser.Math.RND.sign(),
        speedY: Phaser.Math.Between(100, 300) * Phaser.Math.RND.sign(),
      });
    }
  }

  moveSprites(delta) {
    const seconds = delta / 1000;

    for (const mover of this.movers) {
      const sprite = mover.sprite;
      sprite.x += mover.speedX * seconds;
      sprite.y += mover.speedY * seconds;

      // Bounce on the edges: the speed always points back inside the 1920x1080 area
      if (sprite.x < 0) mover.speedX = Math.abs(mover.speedX);
      if (sprite.x > GAME_WIDTH) mover.speedX = -Math.abs(mover.speedX);
      if (sprite.y < 0) mover.speedY = Math.abs(mover.speedY);
      if (sprite.y > GAME_HEIGHT) mover.speedY = -Math.abs(mover.speedY);
    }
  }

  // ==================== MEASURE ====================

  measure() {
    if (this.phase === "done") return;

    // rawDelta: the real time since the last frame, in ms (delta is smoothed over 10 frames)
    const frameTime = this.game.loop.rawDelta;
    this.phaseTime += frameTime;

    if (this.phase === "warmup") {
      if (this.phaseTime >= WARMUP_TIME) {
        this.phase = "measure";
        this.phaseTime = 0;
      }
      return;
    }

    this.frames++;
    this.longestFrame = Math.max(this.longestFrame, frameTime);

    // Every whole second: its FPS. The lowest one is the minimum.
    this.secondFrames++;
    this.secondTime += frameTime;
    if (this.secondTime >= 1000) {
      this.minFps = Math.min(
        this.minFps,
        (this.secondFrames * 1000) / this.secondTime,
      );
      this.secondFrames = 0;
      this.secondTime = 0;
    }

    if (this.phaseTime >= MEASURE_TIME) {
      this.phase = "done";
      this.showResults();
    }
  }

  updateInfo() {
    let status = "done";
    if (this.phase === "warmup") status = "warm-up";
    if (this.phase === "measure") {
      const left = Math.ceil((MEASURE_TIME - this.phaseTime) / 1000);
      status = `measuring, ${left} s left`;
    }

    // setText only redraws the text when it changes: about twice a second here
    this.infoText.setText(
      `Bench: ${this.spriteCount} sprites | ${status} | actualFps: ${Math.round(this.game.loop.actualFps)}`,
    );
  }

  // ==================== RESULTS ====================

  showResults() {
    const averageFps = ((this.frames * 1000) / this.phaseTime).toFixed(1);
    const minFps = this.minFps.toFixed(1);
    const longestFrameMs = this.longestFrame.toFixed(1);
    const renderer =
      this.game.renderer.type === Phaser.WEBGL ? "WebGL" : "Canvas";
    const canvas = `${this.game.canvas.width}x${this.game.canvas.height}`;

    console.table({
      sprites: this.spriteCount,
      averageFps,
      minFps,
      longestFrameMs,
      actualFps: this.game.loop.actualFps.toFixed(1),
      renderer,
      canvas,
      gpu: this.getGpuName(),
    });
    // One line ready to paste in a Markdown table
    console.log(
      `| ${this.spriteCount} | ${averageFps} | ${minFps} | ${longestFrameMs} |`,
    );

    const lines = [
      `${this.spriteCount} sprites`,
      `Average: ${averageFps} FPS`,
      `Minimum: ${minFps} FPS`,
      `Longest frame: ${longestFrameMs} ms`,
      `${renderer}, canvas ${canvas}`,
      "F5 to run again",
    ];

    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 900, 520, 0x1a0f2e, 0.9)
      .setDepth(20);
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, lines.join("\n"), {
        ...textStyle(44),
        align: "center",
        lineSpacing: 12,
      })
      .setOrigin(0.5)
      .setDepth(21);
  }

  // Name of the graphics card, as the browser gives it (WebGL only)
  getGpuName() {
    const gl = this.game.renderer.gl;
    if (!gl) return "unknown";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown";
  }
}
