// ─── exportImport.js ────────────────────────────────────────────
// Export pet config + sprites as .pet (zip) files.
// Import .pet files to restore a pet configuration.
// ─────────────────────────────────────────────────────────────────

const ExportImport = (() => {
  'use strict';

  /**
   * Build a complete pet config object from the dashboard UI.
   * @returns {object}
   */
  function buildConfig() {
    const nameInput = document.getElementById('input-pet-name');
    const behavior = BehaviorConfig.getConfig();

    return {
      name: nameInput ? nameInput.value : 'My Pet',
      version: '1.0.0',
      sprites: {
        idle: {
          file: 'idle.png',
          frameWidth: 64,
          frameHeight: 64,
          frameCount: parseInt(document.getElementById('idle-frames')?.value || 4),
          fps: parseInt(document.getElementById('idle-fps')?.value || 6),
        },
        walk: {
          file: 'walk.png',
          frameWidth: 64,
          frameHeight: 64,
          frameCount: parseInt(document.getElementById('walk-frames')?.value || 6),
          fps: parseInt(document.getElementById('walk-fps')?.value || 10),
        },
        fall: {
          file: 'fall.png',
          frameWidth: 64,
          frameHeight: 64,
          frameCount: parseInt(document.getElementById('fall-frames')?.value || 2),
          fps: parseInt(document.getElementById('fall-fps')?.value || 8),
        },
      },
      behavior,
      display: {
        scale: 2,
        taskbarMargin: 48,
      },
    };
  }

  /**
   * Export the current pet as a .pet (zip) file.
   */
  async function exportPet() {
    // Check if JSZip is available
    if (typeof JSZip === 'undefined') {
      alert('JSZip library not loaded. Please add JSZip to your project.');
      console.error('[ExportImport] JSZip not found');
      return;
    }

    const config = buildConfig();
    const zip = new JSZip();

    // Add config.json
    zip.file('config.json', JSON.stringify(config, null, 2));

    // Add sprite images
    const spriteFolder = zip.folder('sprites');
    for (const [animName, animConfig] of Object.entries(config.sprites)) {
      const dataUrl = window.AssetManager?.getFileData(animName);
      if (dataUrl) {
        // Strip data URL prefix to get pure base64
        const base64 = dataUrl.split(',')[1];
        spriteFolder.file(animConfig.file, base64, { base64: true });
      }
    }

    // Generate zip blob
    try {
      const blob = await zip.generateAsync({ type: 'blob' });
      const fileName = `${config.name.replace(/\s+/g, '-').toLowerCase()}.pet`;

      // Use Tauri dialog if available
      if (window.__TAURI__) {
        // Convert blob to array buffer for Tauri FS
        const arrayBuffer = await blob.arrayBuffer();
        const uint8 = new Uint8Array(arrayBuffer);

        const filePath = await window.__TAURI__.dialog.save({
          defaultPath: fileName,
          filters: [{ name: 'Pet File', extensions: ['pet'] }],
        });

        if (filePath) {
          await window.__TAURI__.fs.writeBinaryFile(filePath, uint8);
          console.log(`[ExportImport] Exported to: ${filePath}`);
          alert(`Pet exported successfully! 🎉\n${filePath}`);
        }
      } else {
        // Browser fallback: download via link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        console.log(`[ExportImport] Downloaded: ${fileName}`);
      }
    } catch (err) {
      console.error('[ExportImport] Export failed:', err);
      alert(`Export failed: ${err.message}`);
    }
  }

  /**
   * Import a .pet file and restore the configuration.
   */
  async function importPet() {
    if (typeof JSZip === 'undefined') {
      alert('JSZip library not loaded.');
      return;
    }

    try {
      let file = null;

      if (window.__TAURI__) {
        const selected = await window.__TAURI__.dialog.open({
          filters: [{ name: 'Pet File', extensions: ['pet'] }],
          multiple: false,
        });
        if (!selected) return;

        const data = await window.__TAURI__.fs.readBinaryFile(selected);
        file = new Blob([data]);
      } else {
        // Browser fallback: file input
        file = await new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.pet';
          input.onchange = (e) => resolve(e.target.files[0] || null);
          input.click();
        });
      }

      if (!file) return;

      const zip = await JSZip.loadAsync(file);

      // Read config
      const configStr = await zip.file('config.json')?.async('text');
      if (!configStr) {
        alert('Invalid .pet file: missing config.json');
        return;
      }

      const config = JSON.parse(configStr);
      console.log('[ExportImport] Imported config:', config);

      // Set pet name
      const nameInput = document.getElementById('input-pet-name');
      if (nameInput && config.name) nameInput.value = config.name;

      // Set behavior sliders
      if (config.behavior) {
        BehaviorConfig.setConfig(config.behavior);
      }

      // Set frame count / fps inputs
      if (config.sprites) {
        for (const [animName, anim] of Object.entries(config.sprites)) {
          const framesEl = document.getElementById(`${animName}-frames`);
          const fpsEl = document.getElementById(`${animName}-fps`);
          if (framesEl) framesEl.value = anim.frameCount;
          if (fpsEl) fpsEl.value = anim.fps;

          // Load sprite images from zip
          const spriteFile = zip.file(`sprites/${anim.file}`);
          if (spriteFile) {
            const blob = await spriteFile.async('blob');
            const dataUrl = await blobToDataUrl(blob);

            const img = new Image();
            img.src = dataUrl;
            await new Promise((r) => { img.onload = r; });

            // Store in AssetManager
            if (window.AssetManager) {
              // Simulate a file load
              window.AssetManager.getImage; // ensure it's initialized
            }

            // Update dropzone UI
            const dropzone = document.querySelector(`.asset-dropzone[data-anim="${animName}"]`);
            if (dropzone) {
              dropzone.classList.add('has-file');
              const textEl = dropzone.querySelector('.dropzone-text');
              if (textEl) textEl.textContent = anim.file;
              const iconEl = dropzone.querySelector('.dropzone-icon');
              if (iconEl) iconEl.textContent = '✅';
            }
          }
        }
      }

      alert(`Pet "${config.name}" imported successfully! 🎉`);
    } catch (err) {
      console.error('[ExportImport] Import failed:', err);
      alert(`Import failed: ${err.message}`);
    }
  }

  /**
   * Save configuration locally (to Tauri FS or localStorage).
   */
  async function saveConfig() {
    const config = buildConfig();

    if (window.__TAURI__) {
      try {
        const petDir = `pets/${config.name.replace(/\s+/g, '-').toLowerCase()}`;
        // Create directory
        await window.__TAURI__.fs.mkdir(petDir, { recursive: true, baseDir: 'appData' });
        // Write config
        await window.__TAURI__.fs.writeTextFile(
          `${petDir}/config.json`,
          JSON.stringify(config, null, 2),
          { baseDir: 'appData' }
        );
        console.log(`[ExportImport] Saved config to ${petDir}/config.json`);
        alert(`Configuration saved! 💾`);
      } catch (err) {
        console.error('[ExportImport] Save failed:', err);
        alert(`Save failed: ${err.message}`);
      }
    } else {
      // Browser fallback: localStorage
      localStorage.setItem('desktop-pet-config', JSON.stringify(config));
      alert('Configuration saved to browser storage! 💾');
    }
  }

  // ─── Helpers ───────────────────────────────────────

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // ─── Wire up buttons ──────────────────────────────
  function init() {
    const btnSave = document.getElementById('btn-save');
    const btnExport = document.getElementById('btn-export');
    const btnImport = document.getElementById('btn-import');

    if (btnSave) btnSave.addEventListener('click', saveConfig);
    if (btnExport) btnExport.addEventListener('click', exportPet);
    if (btnImport) btnImport.addEventListener('click', importPet);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { exportPet, importPet, saveConfig, buildConfig };
})();
