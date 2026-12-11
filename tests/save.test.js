import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { writeSave, readSave, deleteSave } from "../src/save.js";

// The key save.js stores the game under
const SAVE_KEY = "little-hollow-save";

// A save like the ones the game writes, shorter
const SAVE = {
  version: 5,
  score: 1234.5,
  buildings: [{ id: 1, count: 3, produced: 10 }],
  upgrades: [2],
  achievements: [],
};

// Node has no localStorage. This small object does the same with a plain object, with the 3 methods save.js uses.
function makeFakeStorage() {
  const items = {};
  return {
    getItem: (key) => items[key] ?? null,
    setItem: (key, value) => {
      items[key] = String(value);
    },
    removeItem: (key) => {
      delete items[key];
    },
  };
}

// Each test starts with a new, empty storage
beforeEach(() => {
  vi.stubGlobal("localStorage", makeFakeStorage());
});

// And puts back what a test replaced (console.warn)
afterEach(() => {
  vi.restoreAllMocks();
});

describe("writeSave and readSave", () => {
  it("returns no save when there is none", () => {
    expect(readSave()).toEqual({ save: null, tampered: false });
  });

  it("reads back what was written, not tampered", () => {
    writeSave(SAVE);
    expect(readSave()).toEqual({ save: SAVE, tampered: false });
  });

  it("marks a save edited by hand as tampered", () => {
    writeSave(SAVE);
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
    stored.data = JSON.stringify({ ...SAVE, score: 999999999 });
    localStorage.setItem(SAVE_KEY, JSON.stringify(stored));

    const { save, tampered } = readSave();
    expect(tampered).toBe(true);
    expect(save.score).toBe(999999999);
  });

  it("loads a save from before version 5, but marks it as tampered", () => {
    const oldSave = { score: 50, buildings: [{ id: 1, count: 2 }] };
    localStorage.setItem(SAVE_KEY, JSON.stringify(oldSave));
    expect(readSave()).toEqual({ save: oldSave, tampered: true });
  });

  it("returns no save for broken text, and warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    localStorage.setItem(SAVE_KEY, "{not json");
    expect(readSave()).toEqual({ save: null, tampered: false });
    expect(warn).toHaveBeenCalled();
  });
});

describe("deleteSave", () => {
  it("removes the save", () => {
    writeSave(SAVE);
    deleteSave();
    expect(readSave()).toEqual({ save: null, tampered: false });
  });
});

describe("when the browser blocks localStorage (fix 6)", () => {
  it("nothing throws: the game goes on without saving", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const blocked = () => {
      throw new Error("SecurityError");
    };
    localStorage.getItem = blocked;
    localStorage.setItem = blocked;
    localStorage.removeItem = blocked;

    expect(() => writeSave(SAVE)).not.toThrow();
    expect(() => deleteSave()).not.toThrow();
    expect(readSave()).toEqual({ save: null, tampered: false });
    expect(warn).toHaveBeenCalledTimes(3);
  });
});
