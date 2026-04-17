// ─── main.js ────────────────────────────────────────────────────
// Pet window entry point. Boots the sprite engine, state machine,
// wires up mouse events for dragging, and runs the game loop.
// ─────────────────────────────────────────────────────────────────

(async function PetApp() {
  'use strict';

  // ─── DOM ───────────────────────────────────────────
  const canvas = document.getElementById('pet-canvas');
  if (!canvas) { console.error('Missing #pet-canvas'); return; }

  // ─── Default pet config ────────────────────────────
  const DEFAULT_CONFIG = {
    sprites: {
      idle: { file: 'assets/default-pet/idle.png', frameWidth: 64, frameHeight: 64, frameCount: 4, fps: 6 },
      walk: { file: 'assets/default-pet/walk.png', frameWidth: 64, frameHeight: 64, frameCount: 6, fps: 10 },
      fall: { file: 'assets/default-pet/fall.png', frameWidth: 64, frameHeight: 64, frameCount: 2, fps: 8 },
    },
    behavior: {
      walkSpeed: 120,
      jumpHeight: 80,
      idleFrequency: 5,
      gravity: 980,
      bounceCoefficient: 0.3,
    },
    display: {
      scale: 2,
      taskbarMargin: 48,
    },
  };

  let petConfig = DEFAULT_CONFIG;

  // ─── Try to load user config ───────────────────────
  // (In v1, we just use defaults; dashboard can override later)

  // ─── Init Sprite Engine ────────────────────────────
  SpriteEngine.init(canvas, petConfig.display.scale);

  // Register animations
  const sprites = petConfig.sprites;
  await Promise.all([
    SpriteEngine.register('idle', sprites.idle.file, sprites.idle),
    SpriteEngine.register('walk', sprites.walk.file, sprites.walk),
    SpriteEngine.register('fall', sprites.fall.file, sprites.fall),
  ]);

  // ─── Init Monitor Bounds ───────────────────────────
  const bounds = await Monitor.getBounds();
  const spriteSize = SpriteEngine.getDisplaySize();
  Physics.setBounds(bounds, spriteSize, petConfig.display.taskbarMargin);

  // Put pet at ground level, horizontally centered
  const groundY = await Monitor.getGroundY(spriteSize.height, petConfig.display.taskbarMargin);
  Physics.setPosition(bounds.width / 2 - spriteSize.width / 2, groundY);

  // ─── Init State Machine ────────────────────────────
  StateMachine.setConfig(petConfig.behavior);
  StateMachine.transition('Idle');

  // ─── Resize window to fit sprite ───────────────────
  if (window.__TAURI__) {
    try {
      await window.__TAURI__.core.invoke('set_pet_size', {
        width: spriteSize.width,
        height: spriteSize.height,
      });
    } catch (e) {
      console.warn('[PetApp] Could not resize window:', e);
    }
  }

  // ─── Mouse / Drag Events ──────────────────────────
  let isDragging = false;

  canvas.addEventListener('mouseenter', async () => {
    // When mouse enters the canvas, check if it's over opaque pixels
    await Monitor.setClickThrough(false);
  });

  canvas.addEventListener('mouseleave', async () => {
    if (!isDragging) {
      await Monitor.setClickThrough(true);
    }
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    // Check if click is on an opaque sprite pixel
    if (!SpriteEngine.isOpaqueAt(e.offsetX, e.offsetY)) return;

    isDragging = true;
    const pos = Physics.getPosition();
    StateMachine.startDrag(e.clientX - pos.x, e.clientY - pos.y);
    Physics.recordDragPosition(e.screenX, e.screenY, performance.now());
  });

  // Use window-level events so dragging works even outside the canvas
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const offsetX = StateMachine.States.Dragging.offsetX;
    const offsetY = StateMachine.States.Dragging.offsetY;
    const newX = e.screenX - offsetX;
    const newY = e.screenY - offsetY;
    Physics.setPosition(newX, newY);
    Physics.recordDragPosition(e.screenX, e.screenY, performance.now());
  });

  window.addEventListener('mouseup', async () => {
    if (!isDragging) return;
    isDragging = false;
    StateMachine.endDrag();
    await Monitor.setClickThrough(true);
  });

  // ─── Game Loop ─────────────────────────────────────
  let lastTime = performance.now();

  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1); // cap at 100ms
    lastTime = now;

    // Update state machine (which updates physics)
    StateMachine.update(dt);

    // Update sprite animation & draw
    SpriteEngine.update(dt);

    // Sync window position to pet position
    const pos = Physics.getPosition();
    Monitor.setWindowPosition(pos.x, pos.y);

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);

  // ─── Initial click-through ─────────────────────────
  // Start with click-through enabled so transparent areas pass clicks
  await Monitor.setClickThrough(true);

  console.log('[PetApp] Desktop pet is alive! 🐱');
})();
