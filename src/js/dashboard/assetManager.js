// ─── assetManager.js ────────────────────────────────────────────
// Handles sprite sheet uploads, previews, and file management.
// ─────────────────────────────────────────────────────────────────

const AssetManager = (() => {
  'use strict';

  /** Loaded images keyed by animation name. */
  const images = {};

  /** File data (base64) keyed by animation name — for export. */
  const fileData = {};

  /**
   * Get the loaded image for an animation.
   * @param {string} animName
   * @returns {HTMLImageElement|null}
   */
  function getImage(animName) {
    return images[animName] || null;
  }

  /**
   * Get raw file data (base64 data URL) for export.
   * @param {string} animName
   * @returns {string|null}
   */
  function getFileData(animName) {
    return fileData[animName] || null;
  }

  /**
   * Load an image from a File object.
   * @param {string} animName
   * @param {File} file
   * @returns {Promise<HTMLImageElement>}
   */
  function loadFromFile(animName, file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        fileData[animName] = dataUrl;

        const img = new Image();
        img.onload = () => {
          images[animName] = img;
          resolve(img);
        };
        img.onerror = () => reject(new Error(`Failed to load image: ${file.name}`));
        img.src = dataUrl;
      };
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Load an image from a URL/path (for defaults).
   * @param {string} animName
   * @param {string} src
   * @returns {Promise<HTMLImageElement>}
   */
  function loadFromUrl(animName, src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        images[animName] = img;
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load: ${src}`));
      img.src = src;
    });
  }

  // ─── Wire up file inputs ──────────────────────────
  function init() {
    document.querySelectorAll('.asset-input').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const animName = input.dataset.anim;
        const file = e.target.files[0];
        if (!file) return;

        try {
          const img = await loadFromFile(animName, file);

          // Mark dropzone as having a file
          const dropzone = input.closest('.asset-dropzone');
          if (dropzone) {
            dropzone.classList.add('has-file');
            const textEl = dropzone.querySelector('.dropzone-text');
            if (textEl) textEl.textContent = file.name;
            const iconEl = dropzone.querySelector('.dropzone-icon');
            if (iconEl) iconEl.textContent = '✅';
          }

          // Auto-preview
          const frames = document.getElementById(`${animName}-frames`);
          const fps = document.getElementById(`${animName}-fps`);
          if (window.DashboardPreview) {
            window.DashboardPreview.setAnimation(img, {
              frameWidth: 64,
              frameHeight: 64,
              frameCount: frames ? parseInt(frames.value) : 4,
              fps: fps ? parseInt(fps.value) : 6,
            });
          }

          console.log(`[AssetManager] Loaded ${animName} sprite: ${file.name}`);
        } catch (err) {
          console.error(`[AssetManager] Error loading ${animName}:`, err);
          alert(`Failed to load sprite: ${err.message}`);
        }
      });
    });

    // Load default sprites for preview
    ['idle', 'walk', 'fall'].forEach(async (anim) => {
      try {
        await loadFromUrl(anim, `assets/default-pet/${anim}.png`);
      } catch {
        // Default assets may not exist yet
      }
    });
  }

  // Auto-init when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose globally for dashboard coordination
  window.AssetManager = { getImage, getFileData, loadFromFile, loadFromUrl };

  return { getImage, getFileData, loadFromFile, loadFromUrl };
})();
