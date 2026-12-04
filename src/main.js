import Phaser from "phaser";
import "@fontsource/lilita-one";
import "./style.css";
import GameScene from "./scenes/GameScene.js";
import StartScene from "./scenes/StartScene.js";
import BenchScene from "./scenes/BenchScene.js";
import VillageScene from "./scenes/VillageScene.js";
import { FONT, GAME_WIDTH, GAME_HEIGHT, RENDER_SCALE } from "./constants.js";
import { setupHardwareWarning } from "./hwWarning.js";

// ?bench=N in the URL starts the performance test (card 24) instead of the game
const isBench = new URLSearchParams(window.location.search).has("bench");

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

// Text is drawn once on a canvas: the font has to be ready before the game starts
document.fonts.load(`32px "${FONT}"`).finally(() => {
  const game = new Phaser.Game(config);
  setupHardwareWarning(game);
});
