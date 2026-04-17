// ─── spriteEngine.js ────────────────────────────────────────────
// Handles sprite sheet loading, frame-by-frame animation with
// time-based stepping, and rendering to the pet canvas.
// ─────────────────────────────────────────────────────────────────

const SpriteEngine = (() => {
  /** @type {HTMLCanvasElement} */
  let canvas = null;
  /** @type {CanvasRenderingContext2D} */
  let ctx = null;

  /**
   * Animation definition:
   * {
   *   name: string,
   *   image: HTMLImageElement,
   *   frameWidth: number,
   *   frameHeight: number,
   *   frameCount: number,
   *   fps: number,
   *   loop: boolean
   * }
   */
  const animations = {};
  let currentAnim = null;
  let currentFrame = 0;
  let elapsed = 0;
  let flipX = false;     // Mirror sprite when walking left

  /** Sprite scale multiplier (for pixel art upscaling). */
  let scale = 2;

  /**
   * Initialise the sprite engine with a canvas element.
   * @param {HTMLCanvasElement} canvasEl
   * @param {number} [spriteScale=2]
   */
  function init(canvasEl, spriteScale = 2) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;       // keep pixel-art crisp
    scale = spriteScale;
  }

  /**
   * Register a named animation from a horizontal sprite sheet.
   * @param {string} name - e.g. "idle", "walk", "fall"
   * @param {string} src  - image URL / path
   * @param {object} config - { frameWidth, frameHeight, frameCount, fps, loop }
   * @returns {Promise<void>}
   */
  function register(name, src, config) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        animations[name] = {
          name,
          image: img,
          frameWidth: config.frameWidth || 64,
          frameHeight: config.frameHeight || 64,
          frameCount: config.frameCount || 1,
          fps: config.fps || 8,
          loop: config.loop !== false,
        };
        resolve();
      };
      img.onerror = () => reject(new Error(`Failed to load sprite: ${src}`));
      img.src = src;
    });
  }

  /**
   * Switch to a named animation. Resets frame counter.
   * @param {string} name
   */
  function play(name) {
    if (currentAnim && currentAnim.name === name) return; // already playing
    if (!animations[name]) {
      console.warn(`[SpriteEngine] Animation "${name}" not registered`);
      return;
    }
    currentAnim = animations[name];
    currentFrame = 0;
    elapsed = 0;
  }

  /**
   * Set horizontal flip (for walking direction).
   * @param {boolean} flip
   */
  function setFlipX(flip) {
    flipX = flip;
  }

  /**
   * Advance the animation by `dt` seconds and draw the current frame.
   * @param {number} dt - Delta time in seconds.
   */
  function update(dt) {
    if (!currentAnim || !ctx) return;

    const anim = currentAnim;
    const frameDuration = 1 / anim.fps;

    // Accumulate time and advance frames
    elapsed += dt;
    while (elapsed >= frameDuration) {
      elapsed -= frameDuration;
      currentFrame++;
      if (currentFrame >= anim.frameCount) {
        currentFrame = anim.loop ? 0 : anim.frameCount - 1;
      }
    }

    // Draw
    const dw = anim.frameWidth * scale;
    const dh = anim.frameHeight * scale;

    // Resize canvas to match sprite dimensions (logical)
    if (canvas.width !== dw || canvas.height !== dh) {
      canvas.width = dw;
      canvas.height = dh;
      ctx.imageSmoothingEnabled = false;
    }

    ctx.clearRect(0, 0, dw, dh);
    ctx.save();

    if (flipX) {
      ctx.translate(dw, 0);
      ctx.scale(-1, 1);
    }

    // Source rectangle from sprite sheet (horizontal strip)
    const sx = currentFrame * anim.frameWidth;
    const sy = 0;

    ctx.drawImage(
      anim.image,
      sx, sy, anim.frameWidth, anim.frameHeight,  // source rect
      0, 0, dw, dh                                  // dest rect
    );

    ctx.restore();
  }

  /**
   * Get current sprite display dimensions.
   * @returns {{ width: number, height: number }}
   */
  function getDisplaySize() {
    if (!currentAnim) return { width: 64 * scale, height: 64 * scale };
    return {
      width: currentAnim.frameWidth * scale,
      height: currentAnim.frameHeight * scale,
    };
  }

  /**
   * Check if a pixel coordinate is on a non-transparent sprite pixel.
   * Used for precise click-through detection.
   * @param {number} x - X relative to canvas
   * @param {number} y - Y relative to canvas
   * @returns {boolean}
   */
  function isOpaqueAt(x, y) {
    if (!ctx) return false;
    try {
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      return pixel[3] > 10;  // alpha > ~4%
    } catch {
      return false;
    }
  }

  return { init, register, play, setFlipX, update, getDisplaySize, isOpaqueAt };
})();
