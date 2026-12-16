import Phaser from "phaser";

import { ASSETS, GAME_WIDTH, GAME_HEIGHT, RENDER_SCALE } from "../constants.js";
import { BUILDINGS } from "../data/buildings.js";

import { textStyle, fitInside } from "../utils.js";

// Longest side of a sprite, in the 1920x1080 layout
const SPRITE_SIZE = 96;

// The test: a warm-up first (not measured), then the measure itself. Times in ms.
const WARMUP_TIME = 3000;
const MEASURE_TIME = 10000;

// The animations the test can add on top of the moving sprites (?anim=...). "none" is the first test.
const ANIM_MODES = ["none", "tweens", "particles", "all"];

// Particles live 4 to 8 s, like the fireflies of the game (6 s on average)
const PARTICLE_LIFESPAN = { min: 4000, max: 8000 };

// Performance test (card 24): N building sprites move around and the FPS are measured.
// Only started with ?bench=N in the URL (see main.js): the normal game never uses it.
// ?anim=tweens|particles|all adds animations that Phaser runs itself, like in the game.
export default class BenchScene extends Phaser.Scene {
  constructor() {
    super("BenchScene");
  }

  init() {
    const params = new URLSearchParams(window.location.search);

    // ?bench=200 -> 200 sprites. A missing or wrong number falls back to 200.
    this.spriteCount = Number(params.get("bench")) || 200;

    // ?anim=tweens -> which animations run on top of the sprites. Missing or unknown -> "none".
    const mode = params.get("anim");
    this.animMode = ANIM_MODES.includes(mode) ? mode : "none";
    this.useTweens = this.animMode === "tweens" || this.animMode === "all";
    this.useParticles = this.animMode === "particles" || this.animMode === "all";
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

    // Particles first, so they stay behind the sprites (like the fireflies in the game)
    if (this.useParticles) this.makeParticles();
    this.makeSprites();

    // How many tweens and particles are running, counted once per second. Counted every frame, the numbers
    // would change (and redraw) the text every frame, and that would weigh on the measure.
    this.countAnimations();
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => this.countAnimations(),
    });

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

      if (this.useTweens) {
        // Like the portal glow in the game: grows and fades, then back, forever.
        // A random duration and delay, so the sprites don't all pulse together.
        this.tweens.add({
          targets: sprite,
          scale: sprite.scale * 1.3,
          alpha: 0.5,
          duration: Phaser.Math.Between(1500, 2500),
          delay: Phaser.Math.Between(0, 2500),
          ease: "Sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      }

      this.movers.push({
        sprite,
        speedX: Phaser.Math.Between(100, 300) * Phaser.Math.RND.sign(),
        speedY: Phaser.Math.Between(100, 300) * Phaser.Math.RND.sign(),
      });
    }
  }

  // Moves every sprite by its speed. delta: the time since the last frame, in ms.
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

  // ==================== PARTICLES ====================

  // The firefly texture is drawn by StartScene, which doesn't run in the test: same drawing here
  makeFireflyTexture() {
    const glow = this.make.graphics();
    for (let radius = 16; radius > 0; radius -= 2) {
      glow.fillStyle(0xffd66b, 0.15);
      glow.fillCircle(16, 16, radius);
    }
    glow.fillStyle(0xffffff, 1);
    glow.fillCircle(16, 16, 3);
    glow.generateTexture("firefly", 32, 32);
    glow.destroy();
  }

  // Fireflies like in the game, but about N of them alive at once instead of about 15
  makeParticles() {
    this.makeFireflyTexture();

    // Alive particles = particles born per ms x how long they live.
    // One particle every (average lifespan / N) ms -> about N alive at once.
    const averageLifespan = (PARTICLE_LIFESPAN.min + PARTICLE_LIFESPAN.max) / 2;

    this.emitter = this.add.particles(0, 0, "firefly", {
      x: { min: 0, max: GAME_WIDTH },
      y: { min: 0, max: GAME_HEIGHT },
      lifespan: PARTICLE_LIFESPAN,
      speedX: { min: -20, max: 20 },
      speedY: { min: -30, max: -5 },
      scale: { min: 0.4, max: 1 },
      alpha: { values: [0, 0.8, 0.3, 0.9, 0] },
      blendMode: "ADD",
      frequency: averageLifespan / this.spriteCount,
      quantity: 1,
      // Runs the emitter 8 s ahead when it is made: the screen is already full at the start
      advance: PARTICLE_LIFESPAN.max,
    });
  }

  // Without ?anim=particles or all, there is no emitter, so no particles
  countAnimations() {
    this.tweenCount = this.tweens.getTweens().length;
    this.particleCount = this.emitter
      ? this.emitter.getAliveParticleCount()
      : 0;
  }

  // ==================== MEASURE ====================

  // Called every frame: waits for the end of the warm-up, then counts the frames and the time until MEASURE_TIME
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

  // The text at the top of the screen: the settings of the test and how far it is
  updateInfo() {
    let status = "done";
    if (this.phase === "warmup") status = "warm-up";
    if (this.phase === "measure") {
      const left = Math.ceil((MEASURE_TIME - this.phaseTime) / 1000);
      status = `measuring, ${left} s left`;
    }

    // setText only redraws the text when it changes: a few times a second here
    this.infoText.setText(
      [
        `Bench: ${this.spriteCount} sprites | anim: ${this.animMode} | tweens: ${this.tweenCount} | particles: ${this.particleCount}`,
        `${status} | actualFps: ${Math.round(this.game.loop.actualFps)}`,
      ].join("\n"),
    );
  }

  // ==================== RESULTS ====================

  // The results, in the console (to copy them) and on the screen
  showResults() {
    // The counts at the very end of the measure
    this.countAnimations();

    const averageFps = ((this.frames * 1000) / this.phaseTime).toFixed(1);
    const minFps = this.minFps.toFixed(1);
    const longestFrameMs = this.longestFrame.toFixed(1);
    const renderer =
      this.game.renderer.type === Phaser.WEBGL ? "WebGL" : "Canvas";
    const canvas = `${this.game.canvas.width}x${this.game.canvas.height}`;

    console.table({
      sprites: this.spriteCount,
      animations: this.animMode,
      tweens: this.tweenCount,
      particles: this.particleCount,
      averageFps,
      minFps,
      longestFrameMs,
      actualFps: this.game.loop.actualFps.toFixed(1),
      renderer,
      canvas,
      gpu: this.getGpuName(),
    });
    // One line ready to paste in a Markdown table: sprites, animations, average FPS, minimum FPS, longest frame (ms)
    console.log(
      `| ${this.spriteCount} | ${this.animMode} | ${averageFps} | ${minFps} | ${longestFrameMs} |`,
    );

    const lines = [
      `${this.spriteCount} sprites, anim: ${this.animMode}`,
      `Tweens: ${this.tweenCount}, particles: ${this.particleCount}`,
      `Average: ${averageFps} FPS`,
      `Minimum: ${minFps} FPS`,
      `Longest frame: ${longestFrameMs} ms`,
      `${renderer}, canvas ${canvas}`,
      "F5 to run again",
    ];

    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 900, 600, 0x1a0f2e, 0.9)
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
