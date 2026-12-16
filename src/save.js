// Everything about keeping the game in the browser (localStorage)

const SAVE_KEY = "little-hollow-save";

// Mixed into the fingerprint. It is only "secret" until someone reads the game's code.
const SALT = "hollow-rift-7f3a";

// FNV-1a hash (32 bits) of a text, written in hexadecimal. Math.imul keeps the multiplication on 32 bits.
function fingerprint(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

// Stores the save as text (data) next to its fingerprint (check).
// If the browser refuses (site data blocked, storage full), the game goes on without saving instead of freezing.
export function writeSave(save) {
  const data = JSON.stringify(save);
  const check = fingerprint(SALT + data);
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ data, check }));
  } catch (err) {
    console.warn(`Save failed (${err})`);
  }
}

// Returns { save, tampered }: save is null when there is none or it is broken,
// tampered is true when the fingerprint is missing or doesn't match the data
export function readSave() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (stored == null) {
      return { save: null, tampered: false };
    }
    // A save made before version 5 has no data and no check: it is loaded as it is, but marked
    if (typeof stored.data !== "string") {
      return { save: stored, tampered: true };
    }
    const tampered = stored.check !== fingerprint(SALT + stored.data);
    return { save: JSON.parse(stored.data), tampered };
  } catch (err) {
    console.warn(`Faulty save (${err})`);
    return { save: null, tampered: false };
  }
}

// Removes the save, for Reset Game: the scene restarts, finds none, and begins a new game
export function deleteSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    console.warn(`Save not deleted (${err})`);
  }
}
