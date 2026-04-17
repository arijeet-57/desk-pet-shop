// ─── behaviorConfig.js ──────────────────────────────────────────
// Wires up dashboard sliders to pet behavior configuration.
// ─────────────────────────────────────────────────────────────────

const BehaviorConfig = (() => {
  'use strict';

  /** Current behavior values. */
  const values = {
    walkSpeed: 120,
    jumpHeight: 80,
    idleFrequency: 5,
    gravity: 980,
    bounceCoefficient: 0.3,
  };

  /** Slider → config mapping. */
  const sliders = [
    { id: 'slider-walk-speed',  valId: 'val-walk-speed',  key: 'walkSpeed',         transform: (v) => parseInt(v) },
    { id: 'slider-jump-height', valId: 'val-jump-height', key: 'jumpHeight',        transform: (v) => parseInt(v) },
    { id: 'slider-idle-freq',   valId: 'val-idle-freq',   key: 'idleFrequency',     transform: (v) => parseInt(v) },
    { id: 'slider-gravity',     valId: 'val-gravity',     key: 'gravity',           transform: (v) => parseInt(v) },
    { id: 'slider-bounce',      valId: 'val-bounce',      key: 'bounceCoefficient', transform: (v) => (parseInt(v) / 100).toFixed(2) },
  ];

  function init() {
    sliders.forEach(({ id, valId, key, transform }) => {
      const slider = document.getElementById(id);
      const valEl = document.getElementById(valId);
      if (!slider) return;

      // Set initial display
      if (valEl) valEl.textContent = transform(slider.value);

      // Update on input
      slider.addEventListener('input', () => {
        const val = transform(slider.value);
        values[key] = parseFloat(val);
        if (valEl) valEl.textContent = val;
      });
    });
  }

  /** Get current config object (for saving). */
  function getConfig() {
    return { ...values };
  }

  /** Set config values (for loading a saved config). */
  function setConfig(config) {
    Object.assign(values, config);

    // Update slider positions
    sliders.forEach(({ id, valId, key, transform }) => {
      const slider = document.getElementById(id);
      const valEl = document.getElementById(valId);
      if (!slider) return;

      if (key === 'bounceCoefficient') {
        slider.value = Math.round(values[key] * 100);
      } else {
        slider.value = values[key];
      }
      if (valEl) valEl.textContent = transform(slider.value);
    });
  }

  // Auto-init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { getConfig, setConfig };
})();
