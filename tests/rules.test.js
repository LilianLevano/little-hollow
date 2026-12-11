import { describe, it, expect } from "vitest";
import {
  getCost,
  getClickPower,
  getAchievementBonus,
  getBuildingProduction,
  getTotalProduction,
  isUpgradeAvailable,
} from "../src/rules.js";
import { BUILDINGS } from "../src/data/buildings.js";
import { UPGRADES } from "../src/data/upgrades.js";
import { ACHIEVEMENTS } from "../src/data/achievements.js";

// Copies of the data, as GameScene makes them in create(): nothing owned, bought or unlocked
function newBuildings() {
  return BUILDINGS.map((b) => ({ ...b, count: 0 }));
}

// The upgrades, none bought
function newUpgrades() {
  return UPGRADES.map((u) => ({ ...u, bought: false }));
}

// The achievements, none unlocked
function newAchievements() {
  return ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false }));
}

// Marks the upgrades with these names as bought
function buy(upgrades, names) {
  for (const upgrade of upgrades) {
    if (names.includes(upgrade.name)) upgrade.bought = true;
  }
  return upgrades;
}

// Marks the first achievements (as many as number) as unlocked
function unlock(achievements, number) {
  achievements.forEach((a, index) => (a.unlocked = index < number));
  return achievements;
}

// The item of a list (building or upgrade) with this name
function findByName(list, name) {
  return list.find((item) => item.name === name);
}

describe("getCost", () => {
  it("is the base cost for the first building of a type", () => {
    const farm = findByName(newBuildings(), "farm");
    expect(getCost(farm)).toBe(15);
  });

  it("grows by 15 % with each building owned, rounded down", () => {
    const farm = findByName(newBuildings(), "farm");
    farm.count = 1;
    expect(getCost(farm)).toBe(17); // 15 * 1.15 = 17.25
    farm.count = 10;
    expect(getCost(farm)).toBe(60); // 15 * 1.15 ** 10 = 60.68
  });

  it("gives the exact price of a big building (the 9th bank)", () => {
    const bank = findByName(newBuildings(), "bank");
    bank.count = 8;
    expect(getCost(bank)).toBe(1135793);
  });
});

describe("getClickPower", () => {
  it("is 1 without upgrades", () => {
    expect(getClickPower(newUpgrades())).toBe(1);
  });

  it("multiplies the click upgrades bought together", () => {
    const upgrades = buy(newUpgrades(), [
      "Gloves",
      "Iron Knuckles",
      "Golden Touch",
    ]);
    expect(getClickPower(upgrades)).toBe(12); // 2 * 2 * 3
  });

  it("ignores the upgrades of buildings and the global ones", () => {
    const upgrades = buy(newUpgrades(), ["Better seeds", "Trade Routes"]);
    expect(getClickPower(upgrades)).toBe(1);
  });
});

describe("getAchievementBonus", () => {
  it("adds 2 % per unlocked achievement", () => {
    expect(getAchievementBonus(newAchievements())).toBe(1);
    expect(getAchievementBonus(unlock(newAchievements(), 5))).toBeCloseTo(1.1);
    expect(getAchievementBonus(unlock(newAchievements(), 20))).toBeCloseTo(1.4);
  });
});

describe("getBuildingProduction", () => {
  it("is the production of the data without upgrades", () => {
    const farm = findByName(newBuildings(), "farm");
    expect(getBuildingProduction(farm, newUpgrades(), newAchievements())).toBe(
      0.3,
    );
  });

  it("is multiplied by the upgrades of that building only", () => {
    const farm = findByName(newBuildings(), "farm");
    const upgrades = buy(newUpgrades(), ["Better seeds", "Stone age!"]);
    // Better seeds doubles the farms, Stone age! is for the mines
    expect(
      getBuildingProduction(farm, upgrades, newAchievements()),
    ).toBeCloseTo(0.6);
  });

  it("is multiplied by the global upgrades and the achievement bonus", () => {
    const farm = findByName(newBuildings(), "farm");
    const upgrades = buy(newUpgrades(), [
      "Better seeds",
      "Even more seeds!",
      "Trade Routes",
    ]);
    const achievements = unlock(newAchievements(), 10);
    // 0.3 * 2 * 2 * 1.5, then * 1.2 for 10 achievements
    expect(getBuildingProduction(farm, upgrades, achievements)).toBeCloseTo(
      2.16,
    );
  });
});

describe("getTotalProduction", () => {
  it("is 0 without buildings", () => {
    expect(
      getTotalProduction(newBuildings(), newUpgrades(), newAchievements()),
    ).toBe(0);
  });

  it("adds every building owned", () => {
    const buildings = newBuildings();
    findByName(buildings, "farm").count = 10;
    findByName(buildings, "mine").count = 2;
    // 10 * 0.3 + 2 * 1
    expect(
      getTotalProduction(buildings, newUpgrades(), newAchievements()),
    ).toBeCloseTo(5);
  });
});

describe("isUpgradeAvailable", () => {
  it("shows a click or global upgrade until it is bought", () => {
    const upgrades = newUpgrades();
    const gloves = findByName(upgrades, "Gloves");
    expect(isUpgradeAvailable(gloves, newBuildings())).toBe(true);
    gloves.bought = true;
    expect(isUpgradeAvailable(gloves, newBuildings())).toBe(false);
  });

  it("shows a building upgrade once the player owns one of that building", () => {
    const buildings = newBuildings();
    const betterSeeds = findByName(newUpgrades(), "Better seeds");
    expect(isUpgradeAvailable(betterSeeds, buildings)).toBe(false);
    findByName(buildings, "farm").count = 1;
    expect(isUpgradeAvailable(betterSeeds, buildings)).toBe(true);
  });

  it("waits for unlockAt buildings when the upgrade has one", () => {
    const buildings = newBuildings();
    const moreSeeds = findByName(newUpgrades(), "Even more seeds!");
    findByName(buildings, "farm").count = 9;
    expect(isUpgradeAvailable(moreSeeds, buildings)).toBe(false);
    findByName(buildings, "farm").count = 10;
    expect(isUpgradeAvailable(moreSeeds, buildings)).toBe(true);
  });
});
