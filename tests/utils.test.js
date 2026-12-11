import { describe, it, expect, vi } from "vitest";
import {
  formatNumber,
  exactNumber,
  formatDuration,
  capitalize,
} from "../src/utils.js";

// utils.js imports constants.js, which imports Phaser: Phaser can't run outside a browser.
// The test replaces constants.js with the two values utils.js needs from it.
vi.mock("../src/constants.js", () => ({ FONT: "Lilita One", RENDER_SCALE: 1 }));

describe("formatNumber", () => {
  it("shows whole numbers under a million, rounded down", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(12.9)).toBe("12");
    expect(formatNumber(999999.9)).toBe("999999");
  });

  it("shows a short number from a million", () => {
    expect(formatNumber(1000000)).toBe("1M");
    expect(formatNumber(1135793)).toBe("1.14M");
    expect(formatNumber(2500000000)).toBe("2.5B");
  });
});

describe("exactNumber", () => {
  it("adds a comma every 3 digits and drops the decimals", () => {
    expect(exactNumber(999)).toBe("999");
    expect(exactNumber(1135793.7)).toBe("1,135,793");
  });

  it("tells apart two numbers that formatNumber rounds the same (fix 10)", () => {
    expect(formatNumber(1135500)).toBe(formatNumber(1135793));
    expect(exactNumber(1135500)).not.toBe(exactNumber(1135793));
  });
});

describe("formatDuration", () => {
  it("shows minutes and seconds under an hour", () => {
    expect(formatDuration(0)).toBe("0m 0s");
    expect(formatDuration(90 * 1000)).toBe("1m 30s");
  });

  it("shows hours and minutes under a day", () => {
    expect(formatDuration((2 * 60 + 5) * 60 * 1000)).toBe("2h 5m");
  });

  it("shows days and hours from a day", () => {
    expect(formatDuration((3 * 24 + 4) * 60 * 60 * 1000)).toBe("3d 4h");
  });
});

describe("capitalize", () => {
  it("puts the first letter in capital and keeps the rest", () => {
    expect(capitalize("farm")).toBe("Farm");
    expect(capitalize("hollow rift")).toBe("Hollow rift");
  });
});
