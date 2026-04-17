/**
 * Generate a simple app icon for the Desktop Pet tray.
 * Run: node scripts/generate-icon.js
 */
const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const ICON_DIR = path.join(__dirname, '..', 'src-tauri', 'icons');
fs.mkdirSync(ICON_DIR, { recursive: true });

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background circle
  const grad = ctx.createRadialGradient(size/2, size/2, size*0.1, size/2, size/2, size*0.45);
  grad.addColorStop(0, '#c3a6f0');
  grad.addColorStop(1, '#7e5bbf');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(size/2, size/2, size*0.45, 0, Math.PI*2);
  ctx.fill();

  // Cat silhouette
  const s = size / 64;
  ctx.fillStyle = '#fff';

  // Head
  ctx.beginPath();
  ctx.ellipse(size/2, size*0.42, 12*s, 10*s, 0, 0, Math.PI*2);
  ctx.fill();

  // Body
  ctx.beginPath();
  ctx.ellipse(size/2, size*0.6, 10*s, 8*s, 0, 0, Math.PI*2);
  ctx.fill();

  // Ears
  ctx.beginPath();
  ctx.moveTo(size/2 - 10*s, size*0.35);
  ctx.lineTo(size/2 - 6*s, size*0.2);
  ctx.lineTo(size/2 - 2*s, size*0.35);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size/2 + 2*s, size*0.35);
  ctx.lineTo(size/2 + 6*s, size*0.2);
  ctx.lineTo(size/2 + 10*s, size*0.35);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#7e5bbf';
  ctx.beginPath();
  ctx.arc(size/2 - 4*s, size*0.4, 2*s, 0, Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size/2 + 4*s, size*0.4, 2*s, 0, Math.PI*2);
  ctx.fill();

  return canvas;
}

// Generate multiple sizes
const sizes = { '32x32.png': 32, '128x128.png': 128, '128x128@2x.png': 256, 'icon.png': 128 };

for (const [name, size] of Object.entries(sizes)) {
  const canvas = generateIcon(size);
  fs.writeFileSync(path.join(ICON_DIR, name), canvas.toBuffer('image/png'));
  console.log(`✅ Generated ${name} (${size}x${size})`);
}

console.log(`\nIcons saved to: ${ICON_DIR}`);
