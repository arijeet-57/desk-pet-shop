// ─── physics.js ─────────────────────────────────────────────────
// Manages position, velocity, and gravity for the pet sprite.
// Provides boundary clamping so the pet can't leave the screen.
// ─────────────────────────────────────────────────────────────────

const Physics = (() => {
  // ─── State ─────────────────────────────────────────
  let x = 400;       // Current X position (logical px)
  let y = 0;         // Current Y position (logical px)
  let vx = 0;        // Horizontal velocity (px/s)
  let vy = 0;        // Vertical velocity (px/s)

  // ─── Config (can be overridden from pet config.json) ─
  let gravity = 980;              // px/s²
  let bounceCoefficient = 0.3;    // 0 = no bounce, 1 = perfect bounce
  let friction = 0.92;            // Horizontal deceleration per frame
  let groundY = 600;              // Will be set from Monitor.getGroundY()
  let minX = 0;
  let maxX = 1920;

  // ─── Drag momentum tracking ───────────────────────
  const dragHistory = [];         // Recent positions for velocity calc
  const DRAG_HISTORY_SIZE = 5;

  // ─── Getters / Setters ─────────────────────────────

  function getPosition() { return { x, y }; }
  function getVelocity() { return { vx, vy }; }

  function setPosition(newX, newY) {
    x = newX;
    y = newY;
  }

  function setVelocity(newVx, newVy) {
    vx = newVx;
    vy = newVy;
  }

  /**
   * Update boundary limits from monitor bounds + sprite size.
   * @param {object} bounds - { width, height } from Monitor
   * @param {{ width: number, height: number }} spriteSize
   * @param {number} taskbarMargin
   */
  function setBounds(bounds, spriteSize, taskbarMargin = 48) {
    minX = 0;
    maxX = bounds.width - spriteSize.width;
    groundY = bounds.height - taskbarMargin - spriteSize.height;
  }

  function setGravity(g) { gravity = g; }
  function setBounce(b) { bounceCoefficient = b; }

  // ─── Update Methods ────────────────────────────────

  /**
   * Apply gravity and velocity, clamp to screen bounds.
   * Called each frame when the pet is in "Falling" state.
   * @param {number} dt - Delta time in seconds
   * @returns {{ landed: boolean, hitWall: boolean }}
   */
  function updateFalling(dt) {
    let landed = false;
    let hitWall = false;

    // Apply gravity
    vy += gravity * dt;

    // Integrate position
    x += vx * dt;
    y += vy * dt;

    // Apply horizontal friction
    vx *= friction;

    // Ground collision
    if (y >= groundY) {
      y = groundY;
      if (Math.abs(vy) > 50) {
        vy = -vy * bounceCoefficient;  // bounce!
      } else {
        vy = 0;
        landed = true;
      }
    }

    // Wall clamping
    if (x <= minX) {
      x = minX;
      vx = Math.abs(vx) * 0.5;
      hitWall = true;
    } else if (x >= maxX) {
      x = maxX;
      vx = -Math.abs(vx) * 0.5;
      hitWall = true;
    }

    // Ceiling clamp
    if (y < 0) {
      y = 0;
      vy = Math.abs(vy) * 0.3;
    }

    return { landed, hitWall };
  }

  /**
   * Apply walking movement (no gravity, stays on ground).
   * @param {number} dt
   * @param {number} walkSpeed - px/s
   * @param {number} direction - -1 (left) or 1 (right)
   * @returns {{ hitWall: boolean }}
   */
  function updateWalking(dt, walkSpeed, direction) {
    x += walkSpeed * direction * dt;
    y = groundY;  // Stay on ground

    let hitWall = false;
    if (x <= minX) { x = minX; hitWall = true; }
    if (x >= maxX) { x = maxX; hitWall = true; }

    return { hitWall };
  }

  // ─── Drag Helpers ──────────────────────────────────

  /**
   * Record a drag position for momentum calculation.
   * @param {number} px
   * @param {number} py
   * @param {number} time - performance.now() timestamp
   */
  function recordDragPosition(px, py, time) {
    dragHistory.push({ x: px, y: py, t: time });
    if (dragHistory.length > DRAG_HISTORY_SIZE) {
      dragHistory.shift();
    }
  }

  /** Clear drag history (called on drag start). */
  function clearDragHistory() {
    dragHistory.length = 0;
  }

  /**
   * Compute throw velocity from recent drag positions.
   * @returns {{ vx: number, vy: number }}
   */
  function computeThrowVelocity() {
    if (dragHistory.length < 2) return { vx: 0, vy: 0 };

    const first = dragHistory[0];
    const last = dragHistory[dragHistory.length - 1];
    const dt = (last.t - first.t) / 1000;  // seconds

    if (dt <= 0) return { vx: 0, vy: 0 };

    const throwVx = ((last.x - first.x) / dt) * 0.6;  // damped
    const throwVy = ((last.y - first.y) / dt) * 0.6;

    // Cap maximum throw speed
    const maxSpeed = 1200;
    return {
      vx: Math.max(-maxSpeed, Math.min(maxSpeed, throwVx)),
      vy: Math.max(-maxSpeed, Math.min(maxSpeed, throwVy)),
    };
  }

  return {
    getPosition, getVelocity,
    setPosition, setVelocity,
    setBounds, setGravity, setBounce,
    updateFalling, updateWalking,
    recordDragPosition, clearDragHistory, computeThrowVelocity,
  };
})();
