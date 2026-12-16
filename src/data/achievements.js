// The achievements, in the order of the grid. Each one unlocks when its condition returns true.
// A condition gets the GameScene (game) and reads what it needs from it.
// - id: the number written in the save. Don't change it, or old saves give the wrong achievement.
// - icon: the name of its image, in Phaser and in public/assets/optimized/achievements/
// - secret: true for the ones that show "???" until they are unlocked

// One minute in milliseconds, the unit of playTime
const MINUTE = 60 * 1000;

// What each unlocked achievement adds to the production: 0.02 is +2 % (see getAchievementBonus in rules.js)
export const ACHIEVEMENT_BONUS = 0.02;

// How many buildings the player owns, all types together
function countBuildings(game) {
  let total = 0;
  for (const building of game.buildings) {
    total += building.count;
  }
  return total;
}

export const ACHIEVEMENTS = [
  // Clicks
  {
    id: 1,
    name: "Warm Fingers",
    description: "Click 100 times.",
    icon: "ach-clicks-1",
    condition: (game) => game.clickCount >= 100,
  },
  {
    id: 2,
    name: "Tap Dancer",
    description: "Click 1,000 times.",
    icon: "ach-clicks-2",
    condition: (game) => game.clickCount >= 1_000,
  },
  {
    id: 3,
    name: "Clickstorm",
    description: "Click 10,000 times.",
    icon: "ach-clicks-3",
    condition: (game) => game.clickCount >= 10_000,
  },

  // Points produced since the start
  {
    id: 4,
    name: "Pocket Change",
    description: "Produce 1,000 points in total.",
    icon: "ach-total-1",
    condition: (game) => game.totalProduced >= 1_000,
  },
  {
    id: 5,
    name: "First Million",
    description: "Produce 1 million points in total.",
    icon: "ach-total-2",
    condition: (game) => game.totalProduced >= 1_000_000,
  },
  {
    id: 6,
    name: "Hollow Tycoon",
    description: "Produce 1 billion points in total.",
    icon: "ach-total-3",
    condition: (game) => game.totalProduced >= 1_000_000_000,
  },
  {
    id: 7,
    name: "Beyond Counting",
    description: "Produce 1 trillion points in total.",
    icon: "ach-total-4",
    condition: (game) => game.totalProduced >= 1_000_000_000_000,
  },

  // Points per second
  {
    id: 8,
    name: "Humming Along",
    description: "Produce 10 points per second.",
    icon: "ach-pps-1",
    condition: (game) => game.getTotalProduction() >= 10,
  },
  {
    id: 9,
    name: "Busy Hollow",
    description: "Produce 1,000 points per second.",
    icon: "ach-pps-2",
    condition: (game) => game.getTotalProduction() >= 1_000,
  },
  {
    id: 10,
    name: "Well-Oiled Machine",
    description: "Produce 100,000 points per second.",
    icon: "ach-pps-3",
    condition: (game) => game.getTotalProduction() >= 100_000,
  },

  // Buildings
  {
    id: 11,
    name: "Growing Town",
    description: "Own 100 buildings.",
    icon: "ach-buildings-1",
    condition: (game) => countBuildings(game) >= 100,
  },
  {
    id: 12,
    name: "Specialist",
    description: "Own 25 of the same building.",
    icon: "ach-buildings-2",
    condition: (game) => game.buildings.some((b) => b.count >= 25),
  },
  {
    id: 13,
    name: "Lights On",
    description: "Own one of every building and light up the whole island.",
    icon: "ach-buildings-3",
    condition: (game) => game.buildings.every((b) => b.count >= 1),
  },

  // Upgrades
  {
    id: 14,
    name: "Shiny New Toy",
    description: "Buy your first upgrade.",
    icon: "ach-upgrades-1",
    condition: (game) => game.upgrades.some((u) => u.bought),
  },
  {
    id: 15,
    name: "Fully Upgraded",
    description: "Buy every upgrade.",
    icon: "ach-upgrades-2",
    condition: (game) => game.upgrades.every((u) => u.bought),
  },

  // Time played (like "Playing for" in the stats)
  {
    id: 16,
    name: "Settling In",
    description: "Play for 10 minutes.",
    icon: "ach-time-1",
    condition: (game) => game.playTime >= 10 * MINUTE,
  },
  {
    id: 17,
    name: "Here to Stay",
    description: "Play for 1 hour.",
    icon: "ach-time-2",
    condition: (game) => game.playTime >= 60 * MINUTE,
  },

  // Secrets: their name and description stay hidden ("???") until they are unlocked
  {
    id: 18,
    name: "Bird's-Eye View",
    description: "Open the big view of the island.",
    icon: "ach-secret-1",
    secret: true,
    condition: (game) => game.bigViewOpened,
  },
  {
    id: 19,
    name: "Into the Hollow",
    description: "Buy a hollow rift.",
    icon: "ach-secret-2",
    secret: true,
    condition: (game) => game.findBuildingById(10).count >= 1,
  },
  {
    id: 20,
    name: "Lightning Hands",
    description: "Click 10 times in one second.",
    icon: "ach-secret-3",
    secret: true,
    condition: (game) => game.clickTimes.length >= 10,
  },
];
