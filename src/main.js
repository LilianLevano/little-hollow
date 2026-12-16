import Phaser from "phaser";
import "@fontsource/lilita-one";
import "./style.css";
import GameScene from "./scenes/GameScene.js";
import StartScene from "./scenes/StartScene.js";
import BenchScene from "./scenes/BenchScene.js";
import VillageScene from "./scenes/VillageScene.js";
import {
  FONT,
  GAME_WIDTH,
  GAME_HEIGHT,
  RENDER_SCALE,
  updateRenderScale,
} from "./constants.js";
import { setupHardwareWarning } from "./hwWarning.js";

// ?bench=N in the URL starts the performance test (card 24) instead of the game
const isBench = new URLSearchParams(window.location.search).has("bench");

// AUTO: WebGL when the browser has it, Canvas otherwise. FIT: the canvas gets as big as the window allows, and keeps its 16:9 shape.
// width and height are the pixels that are really drawn: 1920x1080, times RENDER_SCALE.
// Only the first scene of the list starts on its own. The others wait until a scene starts them.
const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: Math.round(GAME_WIDTH * RENDER_SCALE),
  height: Math.round(GAME_HEIGHT * RENDER_SCALE),
  backgroundColor: "#1e1e2e",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: isBench ? [BenchScene] : [StartScene, GameScene, VillageScene],
};

// The canvas size, the camera zoom and the text sharpness all depend on RENDER_SCALE.
// When it changes, the canvas gets its new size, and each running scene its new zoom and texts. Scenes started later read the new value in their create().
function applyRenderScale(game) {
  game.scale.setGameSize(
    Math.round(GAME_WIDTH * RENDER_SCALE),
    Math.round(GAME_HEIGHT * RENDER_SCALE),
  );
  for (const scene of game.scene.getScenes(true)) {
    scene.cameras.main
      .setZoom(RENDER_SCALE)
      .centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    setTextResolution(scene.children.list);
  }
}

// A text is drawn once on its own small canvas, at RENDER_SCALE (see textStyle): it is drawn again at the new one. Texts inside containers too.
function setTextResolution(objects) {
  for (const object of objects) {
    if (object instanceof Phaser.GameObjects.Text) {
      object.setResolution(RENDER_SCALE);
    } else if (object instanceof Phaser.GameObjects.Container) {
      setTextResolution(object.list);
    }
  }
}

// Text is drawn once on a canvas: the font has to be ready before the game starts
document.fonts.load(`32px "${FONT}"`).finally(() => {
  const game = new Phaser.Game(config);
  setupHardwareWarning(game);

  // RENDER_SCALE is set for the screen the page loads on. Every second it is computed again:
  // if the window moved to another screen (or the browser zoom changed), the game is redrawn at the new size.
  setInterval(() => {
    if (updateRenderScale()) {
      applyRenderScale(game);
    }
  }, 1000);
});
