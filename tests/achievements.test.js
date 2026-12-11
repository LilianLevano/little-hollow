import { describe, it, expect } from "vitest";
import { ACHIEVEMENTS } from "../src/data/achievements.js";
import { BUILDINGS } from "../src/data/buildings.js";
import { UPGRADES } from "../src/data/upgrades.js";

// The buildings of the fake game, with these counts in the order of BUILDINGS (the missing ones at 0)
function withCounts(counts) {
  return BUILDINGS.map((b, index) => ({ id: b.id, count: counts[index] ?? 0 }));
}

// The upgrades of the fake game: the first ones (as many as number) are bought
function withBought(number) {
  return UPGRADES.map((u, index) => ({ id: u.id, bought: index < number }));
}

// A fake GameScene with only what the conditions read, as at the start of a new game.
// changes replaces some of its values. No Phaser is needed: a condition only reads values.
function makeGame(changes = {}) {
  return {
    clickCount: 0,
    totalProduced: 0,
    production: 0, // what getTotalProduction() returns (only in the fake game)
    playTime: 0,
    bigViewOpened: false,
    clickTimes: [],
    buildings: withCounts([]),
    upgrades: withBought(0),
    getTotalProduction() {
      return this.production;
    },
    findBuildingById(id) {
      return this.buildings.find((b) => b.id === id);
    },
    ...changes,
  };
}

// Checks the condition of one achievement (by its id) on a fake game with these changes
function isUnlocked(id, changes) {
  const achievement = ACHIEVEMENTS.find((a) => a.id === id);
  return achievement.condition(makeGame(changes));
}

const MINUTE = 60 * 1000;

describe("a new game", () => {
  it("has no achievement unlocked", () => {
    for (const achievement of ACHIEVEMENTS) {
      expect(achievement.condition(makeGame()), achievement.name).toBe(false);
    }
  });
});

// Each achievement is checked just under its goal (still locked) and right on it (unlocked)
describe("clicks", () => {
  it("unlock at 100, 1,000 and 10,000 clicks", () => {
    expect(isUnlocked(1, { clickCount: 99 })).toBe(false);
    expect(isUnlocked(1, { clickCount: 100 })).toBe(true);
    expect(isUnlocked(2, { clickCount: 999 })).toBe(false);
    expect(isUnlocked(2, { clickCount: 1000 })).toBe(true);
    expect(isUnlocked(3, { clickCount: 9999 })).toBe(false);
    expect(isUnlocked(3, { clickCount: 10000 })).toBe(true);
  });
});

describe("points produced since the start", () => {
  it("unlock at 1 thousand, 1 million, 1 billion and 1 trillion", () => {
    expect(isUnlocked(4, { totalProduced: 999 })).toBe(false);
    expect(isUnlocked(4, { totalProduced: 1e3 })).toBe(true);
    expect(isUnlocked(5, { totalProduced: 1e6 - 1 })).toBe(false);
    expect(isUnlocked(5, { totalProduced: 1e6 })).toBe(true);
    expect(isUnlocked(6, { totalProduced: 1e9 - 1 })).toBe(false);
    expect(isUnlocked(6, { totalProduced: 1e9 })).toBe(true);
    expect(isUnlocked(7, { totalProduced: 1e12 - 1 })).toBe(false);
    expect(isUnlocked(7, { totalProduced: 1e12 })).toBe(true);
  });
});

describe("points per second", () => {
  it("unlock at 10, 1,000 and 100,000 points/s", () => {
    expect(isUnlocked(8, { production: 9.9 })).toBe(false);
    expect(isUnlocked(8, { production: 10 })).toBe(true);
    expect(isUnlocked(9, { production: 999.9 })).toBe(false);
    expect(isUnlocked(9, { production: 1000 })).toBe(true);
    expect(isUnlocked(10, { production: 99999.9 })).toBe(false);
    expect(isUnlocked(10, { production: 100000 })).toBe(true);
  });
});

describe("buildings", () => {
  it("Growing Town counts the buildings of every type together", () => {
    expect(isUnlocked(11, { buildings: withCounts([50, 49]) })).toBe(false);
    expect(isUnlocked(11, { buildings: withCounts([50, 50]) })).toBe(true);
  });

  it("Specialist needs 25 of the same building, not 25 in all", () => {
    expect(isUnlocked(12, { buildings: withCounts([24, 24, 24]) })).toBe(false);
    expect(isUnlocked(12, { buildings: withCounts([0, 25]) })).toBe(true);
  });

  it("Lights On needs one of every building", () => {
    const allButTheLast = withCounts([1, 1, 1, 1, 1, 1, 1, 1, 1, 0]);
    const all = withCounts([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
    expect(isUnlocked(13, { buildings: allButTheLast })).toBe(false);
    expect(isUnlocked(13, { buildings: all })).toBe(true);
  });
});

describe("upgrades", () => {
  it("Shiny New Toy unlocks with the first upgrade", () => {
    expect(isUnlocked(14, { upgrades: withBought(1) })).toBe(true);
  });

  it("Fully Upgraded needs every upgrade", () => {
    const allButOne = withBought(UPGRADES.length - 1);
    const all = withBought(UPGRADES.length);
    expect(isUnlocked(15, { upgrades: allButOne })).toBe(false);
    expect(isUnlocked(15, { upgrades: all })).toBe(true);
  });
});

describe("time played", () => {
  it("unlock at 10 minutes and 1 hour", () => {
    expect(isUnlocked(16, { playTime: 10 * MINUTE - 1 })).toBe(false);
    expect(isUnlocked(16, { playTime: 10 * MINUTE })).toBe(true);
    expect(isUnlocked(17, { playTime: 60 * MINUTE - 1 })).toBe(false);
    expect(isUnlocked(17, { playTime: 60 * MINUTE })).toBe(true);
  });
});

describe("secrets", () => {
  it("Bird's-Eye View unlocks when the big view was opened", () => {
    expect(isUnlocked(18, { bigViewOpened: true })).toBe(true);
  });

  it("Into the Hollow needs a hollow rift, not just any building", () => {
    expect(isUnlocked(19, { buildings: withCounts([5, 5, 5]) })).toBe(false);
    const oneRift = withCounts([0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
    expect(isUnlocked(19, { buildings: oneRift })).toBe(true);
  });

  it("Lightning Hands needs 10 clicks in the last second", () => {
    const nineClicks = Array(9).fill(0);
    const tenClicks = Array(10).fill(0);
    expect(isUnlocked(20, { clickTimes: nineClicks })).toBe(false);
    expect(isUnlocked(20, { clickTimes: tenClicks })).toBe(true);
  });
});
