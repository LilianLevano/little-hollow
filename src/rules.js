// The rules of the game: prices, click power and production.
// Plain functions with no Phaser: GameScene gives them its state, and the tests can check them on their own.

import { ACHIEVEMENT_BONUS } from "./data/achievements.js";

// Each building of a type costs 15 % more than the one before
export const COST_GROWTH = 1.15;

// The price of the next building of this type
export function getCost(building) {
  return Math.floor(building.cost * COST_GROWTH ** building.count);
}

// Points per click: 1, multiplied by each click upgrade bought
export function getClickPower(upgrades) {
  let power = 1;
  for (const u of upgrades) {
    if (u.bought && u.type === "click") power *= u.multiplier;
  }
  return power;
}

// Each unlocked achievement adds ACHIEVEMENT_BONUS to the production (1.02 with one, 1.04 with two...)
export function getAchievementBonus(achievements) {
  const unlocked = achievements.filter((a) => a.unlocked).length;
  return 1 + unlocked * ACHIEVEMENT_BONUS;
}

// Points per second of one building: its production, multiplied by its own upgrades, the global ones and the achievement bonus
export function getBuildingProduction(building, upgrades, achievements) {
  let production = building.production;
  for (const u of upgrades) {
    if (u.bought && u.type === "building" && u.target === building.id)
      production *= u.multiplier;
    if (u.bought && u.type === "global") production *= u.multiplier;
  }

  production *= getAchievementBonus(achievements);
  return production;
}

// Points per second of all the buildings owned
export function getTotalProduction(buildings, upgrades, achievements) {
  let totalProduction = 0;
  for (const building of buildings) {
    totalProduction +=
      building.count * getBuildingProduction(building, upgrades, achievements);
  }
  return totalProduction;
}

// An upgrade shows in the shop until it is bought. An upgrade of a building also waits until the player owns enough of that building.
export function isUpgradeAvailable(upgrade, buildings) {
  if (upgrade.bought) return false;
  if (upgrade.type !== "building") return true;
  const building = buildings.find((b) => b.id === upgrade.target);
  // Without unlockAt, the first building of that type is enough
  return building.count >= (upgrade.unlockAt ?? 1);
}
