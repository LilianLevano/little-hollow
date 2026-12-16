import Phaser from "phaser";

// The font of every text (main.js waits until it is loaded), and the folder of the images and sounds
export const FONT = "Lilita One";
export const ASSETS = "assets/optimized";

// The whole layout is written in these coordinates, whatever the size of the screen
export const GAME_WIDTH = 1920;
export const GAME_HEIGHT = 1080;

// How much bigger than 1920x1080 the screen is (about 1.33 on a 2K screen)
const getFitScale = (width, height) =>
  Math.min(width / GAME_WIDTH, height / GAME_HEIGHT) * devicePixelRatio;

// The scale for the screen the window is on right now. Never under 1 (it would be blurry) or above 2 (too many pixels to draw).
function getRenderScale() {
  const availableScale = Math.max(
    getFitScale(screen.width, screen.height),
    getFitScale(innerWidth, innerHeight),
  );
  return Phaser.Math.Clamp(availableScale, 1, 2);
}

// let, not const: updateRenderScale() can change it, and every file that imports it then sees the new value
export let RENDER_SCALE = getRenderScale();

// Computes the scale again, in case the window moved to another screen (see main.js). Returns true when it changed.
export function updateRenderScale() {
  const scale = getRenderScale();
  if (scale === RENDER_SCALE) {
    return false;
  }
  RENDER_SCALE = scale;
  return true;
}

// The light the screen turns into when the rift opens: the start screen fades out to it, the game fades in from it
export const RIFT_LIGHT = { r: 236, g: 220, b: 255 };

// Left side: score and click button
export const PLAY_AREA_X = 255;
export const SCORE_FRAME_Y = 130;
export const SCORE_FRAME_SCALE = 0.34;
export const CLICK_BUTTON_SCALE = 0.42;

// Right side: the shop
export const SHOP_WIDTH = 436;
export const SHOP_X = GAME_WIDTH - 28 - SHOP_WIDTH;

// How much a card, a tile or an achievement logo grows when it is hovered
export const HOVER_SCALE = 1.04;

// The upgrade tiles: one row above the buildings. The gap spreads them over the whole width of the shop.
export const MAX_VISIBLE_UPGRADES = 4;
export const UPGRADES_Y = 90;
export const UPGRADE_SIZE = 100;
export const UPGRADE_GAP =
  (SHOP_WIDTH - UPGRADE_SIZE * MAX_VISIBLE_UPGRADES) /
  (MAX_VISIBLE_UPGRADES - 1);

// The building cards: a list that scrolls, from BUILDINGS_Y to the bottom of the screen. A card is 3 times wider than high, like its frame image.
export const BUILDINGS_Y = 226;
export const SHOP_LIST_HEIGHT = GAME_HEIGHT - 20 - BUILDINGS_Y;
export const CARD_GAP = 8;
export const CARD_WIDTH = SHOP_WIDTH;
export const CARD_HEIGHT = CARD_WIDTH / 3;

// Right side: the Stats panel, and the Achievements panel at the same place. They slide over the upgrades and the shop, under the buttons that open them.
// STATS_LIST: the part that scrolls, under the title. STATS_SLIDE: how far to the right a closed panel waits, just outside the screen.
export const STATS_X = SHOP_X - 110;
export const STATS_Y = UPGRADES_Y;
export const STATS_WIDTH = SHOP_WIDTH + 110;
export const STATS_HEIGHT = GAME_HEIGHT - 20 - STATS_Y;
export const STATS_LIST_Y = STATS_Y + 90;
export const STATS_LIST_HEIGHT = STATS_HEIGHT - 110;
export const STATS_SLIDE = GAME_WIDTH - STATS_X;

// The tooltip, on the left of the shop. TOOLTIP_MIN_Y: the highest it can go there. TOOLTIP_LEFT: its left edge there.
export const TOOLTIP_WIDTH = 620;
export const TOOLTIP_MIN_Y = 290;
export const TOOLTIP_LEFT = SHOP_X - 12 - TOOLTIP_WIDTH;

// Middle: the column between the click button and the shop, where the little island stands
export const VILLAGE_X = 515;
export const VILLAGE_WIDTH = SHOP_X - 16 - VILLAGE_X;

// The tooltip of the score opens on the right of its frame, at the start of the middle column
export const SCORE_TOOLTIP_RIGHT = VILLAGE_X + TOOLTIP_WIDTH;

// Middle: the little island. It is as big as it can be in the middle column, with a margin above and below, and centered in it.
export const ISLAND_X = VILLAGE_X + VILLAGE_WIDTH / 2;
export const ISLAND_Y = GAME_HEIGHT / 2;
export const ISLAND_MAX_WIDTH = VILLAGE_WIDTH;
export const ISLAND_MAX_HEIGHT = GAME_HEIGHT - 40;

// Size of a building on its zone, in pixels of the original image (a zone is about 250 px wide)
export const ISLAND_BUILDING_SIZE = 200;

// Tint of a building the player doesn't own yet: its colors are multiplied by this one (0x181818 keeps about 9% of the light)
export const ISLAND_DARK_TINT = 0x181818;

// The dark patch over a zone the player hasn't lit yet, in pixels of the original image: a little bigger than the zone, so its soft edge covers the ring.
// ZONE_SHADOW is for the little island, CLEARING_SHADOW for the big one.
export const ZONE_SHADOW_WIDTH = 300;
export const ZONE_SHADOW_HEIGHT = 160;
export const CLEARING_SHADOW_WIDTH = 340;
export const CLEARING_SHADOW_HEIGHT = 200;

// The two searchlights of a lit zone on the little island. Sizes are in pixels of the original image, like the zones.
// Each lamp stands SPOTLIGHT_OFFSET to the left or right of the zone, its beam leans outwards by SPOTLIGHT_TILT degrees
// and sways SPOTLIGHT_SWEEP degrees to each side of that lean.
export const SPOTLIGHT_WIDTH = 90;
export const SPOTLIGHT_HEIGHT = 450;
export const SPOTLIGHT_ALPHA = 0.5;
export const SPOTLIGHT_OFFSET = 70;
export const SPOTLIGHT_TILT = 15;
export const SPOTLIGHT_SWEEP = 10;

// The button that opens the big view, on the top right corner of the little island (in proportion of the image, like islandSpot)
export const ZOOM_BUTTON_SPOT = [0.92, 0.05];

// The big view of the village (VillageScene): its close button, in the top right corner of the screen
export const BIG_VIEW_CLOSE_X = GAME_WIDTH - 60;
export const BIG_VIEW_CLOSE_Y = 60;

// The big island, as big as it can be with a margin around it
export const BIG_ISLAND_MAX_WIDTH = GAME_WIDTH - 80;
export const BIG_ISLAND_MAX_HEIGHT = GAME_HEIGHT - 80;

// Size of a building in its clearing, in pixels of the original image (a clearing is about 300 x 170 px)
export const BIG_BUILDING_SIZE = 80;

// How high a building of the big island jumps when the pointer goes over it, in pixels on screen
export const BIG_BUILDING_JUMP = 14;

// A clearing of the big island is about 300 x 170 px in the original image. The copies of a building stand on these slots,
// in proportion of the clearing ([0, 0] = its center), filled from the center outwards: 3 staggered rows of 4.
export const CLEARING_WIDTH = 300;
export const CLEARING_HEIGHT = 170;
export const CLEARING_SLOTS = [
  [-0.05, 0],
  [0.15, 0],
  [0.05, -0.28],
  [0.05, 0.28],
  [-0.15, -0.28],
  [-0.15, 0.28],
  [-0.25, 0],
  [0.25, -0.28],
  [0.25, 0.28],
  [0.35, 0],
  [-0.35, -0.28],
  [-0.35, 0.28],
];

// Scrolling lists (shop, Stats and Achievements): how close to an edge the items start to fade out
export const SCROLL_FADE = 64;

// Center of the portal of the background, where its glow pulses. In the 1920x1080 layout, not in pixels of the image.
export const PORTAL_X = 558;
export const PORTAL_Y = 257;

// The popup of a newly unlocked achievement, at the top of the screen: the center of its logo, the logo size, and the width of the banner under it
export const ACHIEVEMENT_POPUP_X = GAME_WIDTH / 2;
export const ACHIEVEMENT_POPUP_Y = 150;
export const ACHIEVEMENT_LOGO_SIZE = 200;
export const ACHIEVEMENT_BANNER_WIDTH = 600;

// The grid of the Achievements panel: 4 logos per row, each one centered in a square cell, under the "X / 20" line
export const ACHIEVEMENT_COLUMNS = 4;
export const ACHIEVEMENT_CELL = STATS_WIDTH / ACHIEVEMENT_COLUMNS;
export const ACHIEVEMENT_ICON_SIZE = 110;
export const ACHIEVEMENT_GRID_Y = STATS_LIST_Y + 70;

// Tint of a logo not unlocked yet: dark enough to look locked, light enough to guess the drawing
export const ACHIEVEMENT_LOCKED_TINT = 0x484848;
