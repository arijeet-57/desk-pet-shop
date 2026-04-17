// ─── stateMachine.js ────────────────────────────────────────────
// Finite State Machine controlling pet behavior.
// States: Idle, Walking, Dragging, Falling
// ─────────────────────────────────────────────────────────────────

const StateMachine = (() => {
  // ─── Behaviour Config (overridden by pet config.json) ───
  let config = {
    walkSpeed: 120,        // px/s
    jumpHeight: 80,        // px (unused in v1, placeholder)
    idleFrequency: 5,      // seconds between idle→walk
    gravity: 980,          // px/s²
    bounceCoefficient: 0.3,
  };

  let currentState = null;
  let stateTimer = 0;

  // ─── State Definitions ─────────────────────────────

  const States = {
    // ═══════════════════════════════════════════════════
    // IDLE — Pet stands still, plays idle animation
    // ═══════════════════════════════════════════════════
    Idle: {
      name: 'Idle',

      enter() {
        SpriteEngine.play('idle');
        // Random time before transitioning to Walk
        stateTimer = 2 + Math.random() * config.idleFrequency;
      },

      update(dt) {
        stateTimer -= dt;
        if (stateTimer <= 0) {
          transition('Walking');
        }
      },

      exit() {},
    },

    // ═══════════════════════════════════════════════════
    // WALKING — Pet moves left or right
    // ═══════════════════════════════════════════════════
    Walking: {
      name: 'Walking',
      direction: 1,   // 1 = right, -1 = left

      enter() {
        SpriteEngine.play('walk');
        // Random direction
        this.direction = Math.random() > 0.5 ? 1 : -1;
        SpriteEngine.setFlipX(this.direction < 0);
        // Walk for a random duration
        stateTimer = 2 + Math.random() * 4;
      },

      update(dt) {
        stateTimer -= dt;

        const { hitWall } = Physics.updateWalking(dt, config.walkSpeed, this.direction);

        // If hit a wall, reverse or go idle
        if (hitWall) {
          this.direction *= -1;
          SpriteEngine.setFlipX(this.direction < 0);
        }

        if (stateTimer <= 0) {
          transition('Idle');
        }
      },

      exit() {},
    },

    // ═══════════════════════════════════════════════════
    // DRAGGING — User is holding the pet with the mouse
    // ═══════════════════════════════════════════════════
    Dragging: {
      name: 'Dragging',
      offsetX: 0,
      offsetY: 0,

      enter() {
        SpriteEngine.play('idle');
        Physics.clearDragHistory();
        // Click-through is disabled (we already did this on mousedown)
      },

      update(_dt) {
        // Position is updated by mouse events in main.js
        // We just record positions for momentum
      },

      exit() {
        // Compute throw velocity from drag history
        const vel = Physics.computeThrowVelocity();
        Physics.setVelocity(vel.vx, vel.vy);
      },
    },

    // ═══════════════════════════════════════════════════
    // FALLING — Pet was released from a drag; gravity applies
    // ═══════════════════════════════════════════════════
    Falling: {
      name: 'Falling',

      enter() {
        SpriteEngine.play('fall');
      },

      update(dt) {
        const { landed } = Physics.updateFalling(dt);
        if (landed) {
          transition('Idle');
        }
      },

      exit() {},
    },
  };

  // ─── Transition ────────────────────────────────────

  function transition(stateName) {
    if (currentState) currentState.exit();
    currentState = States[stateName];
    if (!currentState) {
      console.error(`[StateMachine] Unknown state: ${stateName}`);
      return;
    }
    currentState.enter();
  }

  // ─── Public API ────────────────────────────────────

  function update(dt) {
    if (currentState) currentState.update(dt);
  }

  function getCurrentState() {
    return currentState ? currentState.name : null;
  }

  function setConfig(newConfig) {
    Object.assign(config, newConfig);
    Physics.setGravity(config.gravity);
    Physics.setBounce(config.bounceCoefficient);
  }

  function getConfig() {
    return { ...config };
  }

  /**
   * Start dragging. Called from main.js on mousedown.
   * @param {number} offsetX - Mouse offset from sprite left
   * @param {number} offsetY - Mouse offset from sprite top
   */
  function startDrag(offsetX, offsetY) {
    States.Dragging.offsetX = offsetX;
    States.Dragging.offsetY = offsetY;
    transition('Dragging');
  }

  /**
   * End dragging. Called from main.js on mouseup.
   * Transitions to Falling (with throw velocity).
   */
  function endDrag() {
    if (currentState === States.Dragging) {
      transition('Falling');
    }
  }

  return {
    transition, update, getCurrentState,
    setConfig, getConfig,
    startDrag, endDrag,
    States,
  };
})();
