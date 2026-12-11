import { describe, it, expect } from "vitest";
import { BUILDINGS } from "../src/data/buildings.js";
import { UPGRADES } from "../src/data/upgrades.js";
import { ACHIEVEMENTS } from "../src/data/achievements.js";

// The values that appear more than once in a list. Empty when they are all different.
function findDuplicates(values) {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

describe("ids and icons", () => {
  it("each list has different ids", () => {
    expect(findDuplicates(BUILDINGS.map((b) => b.id))).toEqual([]);
    expect(findDuplicates(UPGRADES.map((u) => u.id))).toEqual([]);
    expect(findDuplicates(ACHIEVEMENTS.map((a) => a.id))).toEqual([]);
  });

  it("every icon is different, because the icon is also the name of the image in Phaser", () => {
    const icons = [
      ...BUILDINGS.map((b) => b.icon),
      ...UPGRADES.map((u) => u.icon),
      ...ACHIEVEMENTS.map((a) => a.icon),
    ];
    expect(findDuplicates(icons)).toEqual([]);
  });
});

describe("buildings", () => {
  it("cost and produce more than 0", () => {
    for (const building of BUILDINGS) {
      expect(building.cost, building.name).toBeGreaterThan(0);
      expect(building.production, building.name).toBeGreaterThan(0);
    }
  });

  it("have a spot on the little island and on the big one, inside the image", () => {
    for (const building of BUILDINGS) {
      for (const spot of [building.islandSpot, building.clearingSpot]) {
        expect(spot, building.name).toHaveLength(2);
        for (const value of spot) {
          expect(value, building.name).toBeGreaterThanOrEqual(0);
          expect(value, building.name).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe("upgrades", () => {
  it("have a known type", () => {
    for (const upgrade of UPGRADES) {
      expect(["click", "global", "building"], upgrade.name).toContain(
        upgrade.type,
      );
    }
  });

  it("cost more than 0 and multiply by more than 1", () => {
    for (const upgrade of UPGRADES) {
      expect(upgrade.cost, upgrade.name).toBeGreaterThan(0);
      expect(upgrade.multiplier, upgrade.name).toBeGreaterThan(1);
    }
  });

  it("of a building target a building that exists", () => {
    const buildingIds = BUILDINGS.map((b) => b.id);
    for (const upgrade of UPGRADES) {
      if (upgrade.type === "building") {
        expect(buildingIds, upgrade.name).toContain(upgrade.target);
      }
    }
  });

  it("are sorted from the cheapest to the most expensive", () => {
    for (let i = 1; i < UPGRADES.length; i++) {
      expect(UPGRADES[i].cost, UPGRADES[i].name).toBeGreaterThanOrEqual(
        UPGRADES[i - 1].cost,
      );
    }
  });
});

describe("achievements", () => {
  it("each have a condition to check", () => {
    for (const achievement of ACHIEVEMENTS) {
      expect(achievement.condition, achievement.name).toBeTypeOf("function");
    }
  });
});
