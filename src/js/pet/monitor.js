// ─── monitor.js ─────────────────────────────────────────────────
// Wraps Tauri's monitor/window APIs to provide screen boundary info
// that the physics engine uses to keep the pet on-screen.
// ─────────────────────────────────────────────────────────────────

const Monitor = (() => {
  /** Cached bounds — refreshed on demand. */
  let _bounds = null;

  /**
   * Fetch the current monitor's logical bounds.
   * Returns { x, y, width, height, scaleFactor }
   */
  async function fetchBounds() {
    try {
      // Use Tauri invoke to call our Rust command
      if (window.__TAURI__) {
        const result = await window.__TAURI__.core.invoke('get_monitor_bounds');
        _bounds = {
          x: result.x,
          y: result.y,
          width: result.width,
          height: result.height,
          scaleFactor: result.scale_factor,
        };
      } else {
        // Fallback for browser testing
        _bounds = {
          x: 0,
          y: 0,
          width: window.screen.availWidth,
          height: window.screen.availHeight,
          scaleFactor: window.devicePixelRatio || 1,
        };
      }
    } catch (err) {
      console.warn('[Monitor] Failed to fetch bounds, using screen fallback:', err);
      _bounds = {
        x: 0,
        y: 0,
        width: window.screen.availWidth,
        height: window.screen.availHeight,
        scaleFactor: window.devicePixelRatio || 1,
      };
    }
    return _bounds;
  }

  /**
   * Get cached bounds (or fetch if not yet loaded).
   */
  async function getBounds() {
    if (!_bounds) await fetchBounds();
    return _bounds;
  }

  /**
   * Compute the "ground level" Y coordinate — the lowest the pet can go.
   * Accounts for the Windows taskbar (configurable margin).
   * @param {number} spriteHeight - Height of the pet sprite in px.
   * @param {number} taskbarMargin - Taskbar height in px (default 48).
   */
  async function getGroundY(spriteHeight, taskbarMargin = 48) {
    const bounds = await getBounds();
    return bounds.height - taskbarMargin - spriteHeight;
  }

  /**
   * Toggle click-through on the pet window.
   * @param {boolean} ignore - true = clicks pass through; false = window captures clicks
   */
  async function setClickThrough(ignore) {
    try {
      if (window.__TAURI__) {
        await window.__TAURI__.core.invoke('toggle_click_through', { ignore });
      }
    } catch (err) {
      console.warn('[Monitor] Failed to toggle click-through:', err);
    }
  }

  /**
   * Move the pet window to a screen position.
   */
  async function setWindowPosition(x, y) {
    try {
      if (window.__TAURI__) {
        await window.__TAURI__.core.invoke('set_pet_position', { x, y });
      }
    } catch (err) {
      console.warn('[Monitor] Failed to set position:', err);
    }
  }

  return { fetchBounds, getBounds, getGroundY, setClickThrough, setWindowPosition };
})();
