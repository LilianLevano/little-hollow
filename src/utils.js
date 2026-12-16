import { FONT, RENDER_SCALE } from "./constants.js";

// Small helpers used everywhere in the game: number formatting and display shortcuts

// Short numbers: 1135793 → "1.14M". It keeps up to 2 decimals, so it is also used for the production, which can be under 1 (0.3 points/s).
// Intl.NumberFormat comes from the browser. It is made once and reused, because making one is slow.
export const compactNumber = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 2,
});

// A number of points: whole and rounded down under a million, short from a million (999999.9 → "999999", 1135793 → "1.14M")
export function formatNumber(value) {
  return value < 1000000 ? `${Math.floor(value)}` : compactNumber.format(value);
}

// The whole number, with a comma every 3 digits (1135793 → "1,135,793"): for the tooltips, where the rounded one isn't enough
export function exactNumber(value) {
  return Math.floor(value).toLocaleString("en");
}

// The first letter in capital: "hollow rift" → "Hollow rift"
export function capitalize(name) {
  return name[0].toUpperCase() + name.slice(1);
}

// The style of every text of the game: one font and one dark outline, only the size and the color change.
// resolution: the text is drawn at the scale of the screen, so it stays sharp when the camera zooms in.
export function textStyle(size, color = "#ffffff") {
  return {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    stroke: "#1a0f2e",
    strokeThickness: Math.ceil(size / 8),
    resolution: RENDER_SCALE,
  };
}

// Scales an image so that its longest side is `size` pixels, and keeps its shape. Returns the image.
export function fitInside(image, size) {
  return image.setScale(size / Math.max(image.width, image.height));
}

// A duration in ms, as its two biggest units: "3d 4h", "2h 5m" or "1m 30s"
export function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60000) % 60;
  const hours = Math.floor(ms / 3600000) % 24;
  const days = Math.floor(ms / 86400000);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${seconds}s`;
}

// Where a spot of an image is in the scene. The spot is in proportion of the image ([0, 0] = top left corner, [1, 1] = bottom right one),
// so it stays right whatever the size of the image. The origin of the image must be its center, as it is by default in Phaser.
export function pointOnImage(image, spot) {
  return {
    x: image.x + (spot[0] - 0.5) * image.displayWidth,
    y: image.y + (spot[1] - 0.5) * image.displayHeight,
  };
}

// A round button in the style of the scroll arrows: a dark disc, a gold ring, and an icon that drawIcon(graphics) draws on it.
// It grows a little when hovered, and calls onClick when clicked.
export function makeRoundButton(scene, x, y, drawIcon, onClick) {
  const shape = scene.add
    .graphics()
    .fillStyle(0x1a0f2e, 0.9)
    .fillCircle(0, 0, 32)
    .lineStyle(4, 0xffd66b)
    .strokeCircle(0, 0, 32);
  drawIcon(shape);

  const button = scene.add
    .container(x, y, [shape])
    .setSize(72, 72)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", onClick)
    .on("pointerover", () => button.setScale(1.15))
    .on("pointerout", () => button.setScale(1));
  return button;
}
