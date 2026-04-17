// ─── storage.js ─────────────────────────────────────────────────
// Local filesystem helpers using Tauri's FS plugin.
// Shared between pet window and dashboard.
// ─────────────────────────────────────────────────────────────────

const Storage = (() => {
  'use strict';

  const PETS_DIR = 'pets';

  /**
   * Check if running inside Tauri.
   * @returns {boolean}
   */
  function isTauri() {
    return !!window.__TAURI__;
  }

  /**
   * Read a JSON config file for a pet.
   * @param {string} petName - Pet folder name (e.g. "my-cat")
   * @returns {Promise<object|null>}
   */
  async function readPetConfig(petName) {
    if (!isTauri()) {
      // Browser fallback
      const data = localStorage.getItem(`pet-config-${petName}`);
      return data ? JSON.parse(data) : null;
    }

    try {
      const path = `${PETS_DIR}/${petName}/config.json`;
      const text = await window.__TAURI__.fs.readTextFile(path, { baseDir: 'appData' });
      return JSON.parse(text);
    } catch (err) {
      console.warn(`[Storage] Could not read config for "${petName}":`, err);
      return null;
    }
  }

  /**
   * Write a JSON config file for a pet.
   * @param {string} petName
   * @param {object} config
   */
  async function writePetConfig(petName, config) {
    if (!isTauri()) {
      localStorage.setItem(`pet-config-${petName}`, JSON.stringify(config));
      return;
    }

    try {
      const dir = `${PETS_DIR}/${petName}`;
      await window.__TAURI__.fs.mkdir(dir, { recursive: true, baseDir: 'appData' });
      await window.__TAURI__.fs.writeTextFile(
        `${dir}/config.json`,
        JSON.stringify(config, null, 2),
        { baseDir: 'appData' }
      );
    } catch (err) {
      console.error(`[Storage] Failed to write config for "${petName}":`, err);
      throw err;
    }
  }

  /**
   * List all saved pets.
   * @returns {Promise<string[]>} Array of pet folder names.
   */
  async function listPets() {
    if (!isTauri()) {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith('pet-config-'));
      return keys.map((k) => k.replace('pet-config-', ''));
    }

    try {
      const entries = await window.__TAURI__.fs.readDir(PETS_DIR, { baseDir: 'appData' });
      return entries
        .filter((e) => e.isDirectory)
        .map((e) => e.name);
    } catch {
      return [];
    }
  }

  /**
   * Copy a sprite file to a pet's sprites folder.
   * @param {string} petName
   * @param {string} fileName
   * @param {Uint8Array} data
   */
  async function saveSpriteFile(petName, fileName, data) {
    if (!isTauri()) {
      // Browser: store as base64 in localStorage
      const blob = new Blob([data]);
      const reader = new FileReader();
      return new Promise((resolve) => {
        reader.onload = () => {
          localStorage.setItem(`pet-sprite-${petName}-${fileName}`, reader.result);
          resolve();
        };
        reader.readAsDataURL(blob);
      });
    }

    try {
      const dir = `${PETS_DIR}/${petName}/sprites`;
      await window.__TAURI__.fs.mkdir(dir, { recursive: true, baseDir: 'appData' });
      await window.__TAURI__.fs.writeBinaryFile(
        `${dir}/${fileName}`,
        data,
        { baseDir: 'appData' }
      );
    } catch (err) {
      console.error(`[Storage] Failed to save sprite "${fileName}":`, err);
      throw err;
    }
  }

  return { isTauri, readPetConfig, writePetConfig, listPets, saveSpriteFile };
})();
