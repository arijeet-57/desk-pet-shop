// ─── dashboard/main.js ──────────────────────────────────────────
// Dashboard entry point. Coordinates the sub-modules (asset manager,
// behavior config, export/import) and manages the preview canvas.
// ─────────────────────────────────────────────────────────────────

(function DashboardApp() {
  'use strict';

  // ─── Preview Canvas ────────────────────────────────
  const previewCanvas = document.getElementById('preview-canvas');
  let previewCtx = null;
  let previewAnim = null;  // current animation being previewed
  let previewFrame = 0;
  let previewElapsed = 0;
  let previewConfig = {
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 4,
    fps: 6,
  };

  if (previewCanvas) {
    previewCtx = previewCanvas.getContext('2d');
    previewCtx.imageSmoothingEnabled = false;
    previewCanvas.width = 128;
    previewCanvas.height = 128;
  }

  /**
   * Set the preview animation image and config.
   * @param {HTMLImageElement} img
   * @param {object} config
   */
  window.DashboardPreview = {
    setAnimation(img, config) {
      previewAnim = img;
      previewConfig = { ...previewConfig, ...config };
      previewFrame = 0;
      previewElapsed = 0;
    },

    clear() {
      previewAnim = null;
      if (previewCtx) {
        previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      }
    },
  };

  // ─── Preview Loop ──────────────────────────────────
  let lastTime = performance.now();

  function previewLoop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    if (previewAnim && previewCtx) {
      const cfg = previewConfig;
      const frameDuration = 1 / cfg.fps;

      previewElapsed += dt;
      while (previewElapsed >= frameDuration) {
        previewElapsed -= frameDuration;
        previewFrame = (previewFrame + 1) % cfg.frameCount;
      }

      const scale = 2;
      const dw = cfg.frameWidth * scale;
      const dh = cfg.frameHeight * scale;

      if (previewCanvas.width !== dw || previewCanvas.height !== dh) {
        previewCanvas.width = dw;
        previewCanvas.height = dh;
        previewCtx.imageSmoothingEnabled = false;
      }

      previewCtx.clearRect(0, 0, dw, dh);
      previewCtx.drawImage(
        previewAnim,
        previewFrame * cfg.frameWidth, 0, cfg.frameWidth, cfg.frameHeight,
        0, 0, dw, dh
      );
    }

    requestAnimationFrame(previewLoop);
  }

  requestAnimationFrame(previewLoop);

  // ─── Preview Buttons ───────────────────────────────
  ['idle', 'walk', 'fall'].forEach((anim) => {
    const btn = document.getElementById(`btn-preview-${anim}`);
    if (btn) {
      btn.addEventListener('click', () => {
        // Try to preview the uploaded asset, or the default
        if (window.AssetManager && window.AssetManager.getImage(anim)) {
          const img = window.AssetManager.getImage(anim);
          const frames = document.getElementById(`${anim}-frames`);
          const fps = document.getElementById(`${anim}-fps`);
          window.DashboardPreview.setAnimation(img, {
            frameWidth: 64,
            frameHeight: 64,
            frameCount: frames ? parseInt(frames.value) : 4,
            fps: fps ? parseInt(fps.value) : 6,
          });
        }
      });
    }
  });

  console.log('[Dashboard] Creator Dashboard loaded');
})();
