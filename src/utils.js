import { FONT, RENDER_SCALE } from "./constants.js";

// Small helpers used everywhere in the game: number formatting and display shortcuts

export const compactNumber = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 2,
});

export function formatNumber(value) {
  return value < 1000000 ? `${Math.floor(value)}` : compactNumber.format(value);
}

// The whole number, with a comma every 3 digits (1135793 → "1,135,793"): for the tooltips, where the rounded one isn't enough
export function exactNumber(value) {
  return Math.floor(value).toLocaleString("en");
}

export function capitalize(name) {
  return name[0].toUpperCase() + name.slice(1);
}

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

export function fitInside(image, size) {
  return image.setScale(size / Math.max(image.width, image.height));
}

export function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60000) % 60;
  const hours = Math.floor(ms / 3600000) % 24;
  const days = Math.floor(ms / 86400000);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${seconds}s`;
}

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
