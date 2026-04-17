/**
 * Generate placeholder cat sprite sheets as simple pixel art using Canvas.
 * Run: node scripts/generate-sprites.js
 * Requires: npm install canvas
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'assets', 'default-pet');

// cat colors
const BODY = '#f4a460';   // sandy brown
const DARK = '#c87137';   // darker brown (stripes/outline)
const EYE = '#2ecc71';    // green eyes
const PUPIL = '#1a1a2e';  // dark pupil
const NOSE = '#e07070';   // pink nose
const WHITE = '#ffe8cc';  // light belly

function drawCatBase(ctx, x, y, legOffset = 0, eyeOpen = true) {
  // Body (oval)
  ctx.fillStyle = BODY;
  ctx.beginPath();
  ctx.ellipse(x + 32, y + 38, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.ellipse(x + 32, y + 40, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = BODY;
  ctx.beginPath();
  ctx.ellipse(x + 32, y + 22, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = BODY;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 14);
  ctx.lineTo(x + 24, y + 4);
  ctx.lineTo(x + 28, y + 14);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 14);
  ctx.lineTo(x + 40, y + 4);
  ctx.lineTo(x + 44, y + 14);
  ctx.fill();

  // Inner ears
  ctx.fillStyle = NOSE;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 14);
  ctx.lineTo(x + 24, y + 8);
  ctx.lineTo(x + 26, y + 14);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 14);
  ctx.lineTo(x + 40, y + 8);
  ctx.lineTo(x + 42, y + 14);
  ctx.fill();

  // Eyes
  if (eyeOpen) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 20, 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 38, y + 20, 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = EYE;
    ctx.beginPath();
    ctx.ellipse(x + 27, y + 20, 2.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 39, y + 20, 2.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PUPIL;
    ctx.beginPath();
    ctx.arc(x + 27, y + 20, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 39, y + 20, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Closed eyes (blink)
    ctx.strokeStyle = PUPIL;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 23, y + 20);
    ctx.lineTo(x + 30, y + 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 35, y + 20);
    ctx.lineTo(x + 42, y + 20);
    ctx.stroke();
  }

  // Nose
  ctx.fillStyle = NOSE;
  ctx.beginPath();
  ctx.arc(x + 32, y + 25, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = DARK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 26.5);
  ctx.lineTo(x + 30, y + 28);
  ctx.moveTo(x + 32, y + 26.5);
  ctx.lineTo(x + 34, y + 28);
  ctx.stroke();

  // Tail
  ctx.strokeStyle = BODY;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 38);
  ctx.quadraticCurveTo(x + 56, y + 30, x + 54, y + 22);
  ctx.stroke();

  // Legs
  ctx.fillStyle = BODY;
  const legY = y + 48;
  // Front legs
  ctx.fillRect(x + 22 + legOffset, legY, 5, 10);
  ctx.fillRect(x + 36 - legOffset, legY, 5, 10);
  // Back legs
  ctx.fillRect(x + 18, legY, 5, 10);
  ctx.fillRect(x + 40, legY, 5, 10);

  // Paws
  ctx.fillStyle = WHITE;
  ctx.fillRect(x + 22 + legOffset, legY + 8, 5, 3);
  ctx.fillRect(x + 36 - legOffset, legY + 8, 5, 3);
  ctx.fillRect(x + 18, legY + 8, 5, 3);
  ctx.fillRect(x + 40, legY + 8, 5, 3);

  // Stripes on head
  ctx.strokeStyle = DARK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 12);
  ctx.lineTo(x + 30, y + 16);
  ctx.moveTo(x + 34, y + 12);
  ctx.lineTo(x + 34, y + 16);
  ctx.moveTo(x + 32, y + 10);
  ctx.lineTo(x + 32, y + 15);
  ctx.stroke();
}

// ─── Idle (4 frames) ────────────────────────────
function generateIdle() {
  const w = 64 * 4, h = 64;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Frame 0: neutral
  drawCatBase(ctx, 0, 0, 0, true);
  // Frame 1: slight bob down
  drawCatBase(ctx, 64, 1, 0, true);
  // Frame 2: blink
  drawCatBase(ctx, 128, 0, 0, false);
  // Frame 3: slight bob up
  drawCatBase(ctx, 192, -1, 0, true);

  return canvas;
}

// ─── Walk (6 frames) ────────────────────────────
function generateWalk() {
  const w = 64 * 6, h = 64;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  const legOffsets = [0, 2, 4, 2, 0, -2];
  for (let i = 0; i < 6; i++) {
    drawCatBase(ctx, i * 64, Math.sin(i * 0.8) * 2, legOffsets[i], true);
  }

  return canvas;
}

// ─── Fall (2 frames) ────────────────────────────
function generateFall() {
  const w = 64 * 2, h = 64;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Frame 0: surprised, legs out
  drawCatBase(ctx, 0, -3, 4, true);
  // Frame 1: slightly different
  drawCatBase(ctx, 64, -1, 6, true);

  return canvas;
}

// ─── Write files ─────────────────────────────────
fs.mkdirSync(OUT_DIR, { recursive: true });

const idle = generateIdle();
fs.writeFileSync(path.join(OUT_DIR, 'idle.png'), idle.toBuffer('image/png'));
console.log('✅ Generated idle.png (4 frames)');

const walk = generateWalk();
fs.writeFileSync(path.join(OUT_DIR, 'walk.png'), walk.toBuffer('image/png'));
console.log('✅ Generated walk.png (6 frames)');

const fall = generateFall();
fs.writeFileSync(path.join(OUT_DIR, 'fall.png'), fall.toBuffer('image/png'));
console.log('✅ Generated fall.png (2 frames)');

console.log(`\nSprites saved to: ${OUT_DIR}`);
