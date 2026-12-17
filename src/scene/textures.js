import * as THREE from 'three';
import { EXPLORATIONS, PROJECTS } from '../data/portfolioData.js';

function configureTexture(tex, repeatX = 1, repeatY = 1, anisotropy = 4) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#4f2c17');
  grad.addColorStop(0.45, '#683b1f');
  grad.addColorStop(0.5, '#422312');
  grad.addColorStop(0.52, '#5e351c');
  grad.addColorStop(1, '#4a2915');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = 'rgba(18, 8, 3, 0.45)';
  ctx.fillRect(0, 127, 512, 2);
  ctx.fillRect(0, 64, 512, 1.5);
  ctx.fillRect(0, 192, 512, 1.5);

  for (let i = 0; i < 190; i++) {
    const y = Math.random() * 256;
    const h = 1 + Math.random() * 2.5;
    const alpha = 0.04 + Math.random() * 0.1;
    ctx.fillStyle = Math.random() > 0.45
      ? `rgba(25, 11, 4, ${alpha})`
      : `rgba(148, 92, 46, ${alpha * 0.85})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (Math.random() - 0.5) * 8;
    ctx.bezierCurveTo(160, y + wave, 350, y - wave, 512, y + wave * 0.4);
    ctx.lineTo(512, y + h);
    ctx.lineTo(0, y + h);
    ctx.closePath();
    ctx.fill();
  }

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createPegboardTextures() {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = '#262b36';
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#d8d8d8';
  bctx.fillRect(0, 0, size, size);

  const step = 16;
  for (let y = step / 2; y < size; y += step) {
    for (let x = step / 2; x < size; x += step) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.arc(x, y + 0.8, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = '#141414';
      bctx.beginPath();
      bctx.arc(x, y, 2.8, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  const map = configureTexture(new THREE.CanvasTexture(colorCanvas), 2.8, 2.2);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.8, 2.2);
  return { map, bumpMap };
}

export function createWallpaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d1c12';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 64;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      ctx.strokeStyle = 'rgba(138, 86, 46, 0.24)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 6, y + 6, cell - 12, cell - 12);
      ctx.strokeStyle = 'rgba(85, 50, 26, 0.34)';
      ctx.strokeRect(x + 15, y + 15, cell - 30, cell - 30);
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 4, 4);
}

// Static pre-baked night city skyline (ZERO per-frame canvas uploads! Traffic runs on lightweight 3D meshes)
export function createStaticCityTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#0f1624');
  sky.addColorStop(0.55, '#1e293b');
  sky.addColorStop(1, '#101620');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  const glow = ctx.createRadialGradient(270, 310, 20, 270, 310, 280);
  glow.addColorStop(0, 'rgba(94, 152, 196, 0.24)');
  glow.addColorStop(0.5, 'rgba(56, 86, 128, 0.12)');
  glow.addColorStop(1, 'rgba(10, 15, 25, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  const buildings = [
    { x: 10, w: 70, h: 330, tone: '#171e2b' },
    { x: 88, w: 95, h: 395, tone: '#1e2736' },
    { x: 190, w: 80, h: 360, tone: '#151c27' },
    { x: 275, w: 110, h: 430, tone: '#212a38' },
    { x: 390, w: 115, h: 380, tone: '#19212f' }
  ];

  buildings.forEach((b) => {
    ctx.fillStyle = b.tone;
    ctx.fillRect(b.x, 512 - b.h, b.w, b.h);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(b.x, 512 - b.h, 2, b.h);

    const topY = 512 - b.h;
    for (let wy = topY + 13; wy < 450; wy += 12) {
      for (let wx = b.x + 7; wx < b.x + b.w - 9; wx += 11) {
        if (Math.random() > 0.42) {
          const alpha = 0.18 + Math.random() * 0.56;
          ctx.fillStyle = Math.random() > 0.32
            ? `rgba(255, 224, 178, ${alpha})`
            : `rgba(170, 218, 255, ${alpha * 0.9})`;
          ctx.fillRect(wx, wy, 5.5, 6.5);
        }
      }
    }
  });

  // Vertical teal neon building sign
  ctx.save();
  ctx.shadowColor = '#2dd4bf';
  ctx.shadowBlur = 16;
  ctx.fillStyle = 'rgba(45, 212, 191, 0.88)';
  ctx.fillRect(210, 235, 19, 88);
  ctx.fillStyle = '#ecfeff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ['I', 'R', 'S', 'D', 'E', 'V'].forEach((ch, idx) => {
    ctx.fillText(ch, 219.5, 252 + idx * 12.5);
  });
  ctx.restore();

  // Elevated highway overpass
  ctx.fillStyle = '#0e131c';
  ctx.fillRect(0, 325, 512, 22);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.fillRect(0, 325, 512, 1.5);

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export class SignboardRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 768;
    this.canvas.height = 192;
    this.ctx = this.canvas.getContext('2d');
    this.texture = configureTexture(new THREE.CanvasTexture(this.canvas));
    this.lastRenderKey = '';
    this.update(0);
  }

  update(t) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const slides = [
      ['AVAILABLE FOR WORK', 'FULLSTACK DEVELOPER'],
      ['MAHASISWA UT', 'BASED IN INDONESIA'],
      ['IRSDEV · PORTFOLIO', `LOCAL TIME  ${hh}:${mm}`]
    ];

    const slideIndex = Math.floor(t / 5.5) % slides.length;
    const [line1, line2] = slides[slideIndex];
    const key = `${slideIndex}-${hh}:${mm}`;
    if (key === this.lastRenderKey) return;
    this.lastRenderKey = key;

    const ctx = this.ctx;
    const w = 768;
    const h = 192;

    ctx.fillStyle = '#0d1017';
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, 390);
    glow.addColorStop(0, 'rgba(220, 232, 255, 0.16)');
    glow.addColorStop(1, 'rgba(10, 12, 18, 0.0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const drawRow = (text, yCenter) => {
      const padded = text.toUpperCase();
      ctx.save();
      ctx.font = '700 40px "JetBrains Mono", "Space Grotesk", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(226, 238, 255, 0.72)';
      ctx.shadowBlur = 12;

      const chars = padded.split('');
      const slotW = 34.5;
      const startX = w / 2 - ((chars.length - 1) * slotW) / 2;

      chars.forEach((ch, idx) => {
        const cx = startX + idx * slotW;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.fillRect(cx - 14.5, yCenter - 27, 29, 54);
        ctx.fillStyle = '#f3f6fc';
        ctx.fillText(ch, cx, yCenter + 1);
      });

      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(18, yCenter - 1, w - 36, 2);
      ctx.restore();
    };

    drawRow(line1, 62);
    drawRow(line2, 132);

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(16, 11, 10, 4);

    this.texture.needsUpdate = true;
  }
}

// Dirty-checked CRT Renderer: only redraws ~2x/sec when idle (cursor blink) instead of 60x/sec!
export class CRTScreenRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 384;
    this.ctx = this.canvas.getContext('2d');
    this.texture = configureTexture(new THREE.CanvasTexture(this.canvas));
    this.mode = 'idle';
    this.progress = 0;
    this.lastKey = '';
    this.update(0, 0);
  }

  setMode(mode) {
    if (this.mode !== mode) {
      this.mode = mode;
      if (mode === 'reading') this.progress = 0;
      this.lastKey = '';
    }
  }

  update(t, dt = 0.016) {
    let key = '';
    if (this.mode === 'reading') {
      this.progress = Math.min(1, this.progress + dt * 1.65);
      key = `reading-${Math.round(this.progress * 25)}`;
    } else if (this.mode === 'idle') {
      const blink = Math.floor(t * 2) % 2;
      key = `idle-${blink}`;
    } else {
      key = this.mode;
    }

    if (key === this.lastKey) return;
    this.lastKey = key;

    const ctx = this.ctx;
    const w = 512;
    const h = 384;

    const bg = ctx.createRadialGradient(w * 0.45, h * 0.42, 30, w * 0.5, h * 0.5, 340);
    bg.addColorStop(0, '#1d54c8');
    bg.addColorStop(0.65, '#113a9b');
    bg.addColorStop(1, '#081d5c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (this.mode === 'reading') {
      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('C:\\> READ DISK A:', 38, 64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 44px "Space Grotesk", "Inter", sans-serif';
      ctx.fillText('WORKS', 38, 178);

      ctx.strokeStyle = '#bfdbfe';
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 206, 420, 20);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(42, 210, Math.floor(412 * this.progress), 12);

      ctx.fillStyle = '#bfdbfe';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(`READING DISK... ${Math.round(this.progress * 100)}%`, 38, 250);
    } else if (this.mode === 'about') {
      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('C:\\> WHOAMI /FULLSTACK', 38, 64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 46px "Space Grotesk", "Inter", sans-serif';
      ctx.fillText('IRSDEV', 38, 166);

      ctx.fillStyle = '#dbeafe';
      ctx.font = '500 16px "JetBrains Mono", monospace';
      ctx.fillText('MAHASISWA UNIVERSITAS TERBUKA', 38, 208);
      ctx.fillText('FULLSTACK WEB DEVELOPER', 38, 234);
    } else if (this.mode === 'resume') {
      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('C:\\> OPEN RESUME.PDF', 38, 64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 40px "Space Grotesk", "Inter", sans-serif';
      ctx.fillText('CURRICULUM VITAE', 38, 176);

      ctx.fillStyle = '#bfdbfe';
      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillText('LOADING CREDENTIALS...', 38, 214);
    } else if (this.mode === 'message') {
      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('C:\\> MAIL --TO IRSDEV', 38, 64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 42px "Space Grotesk", "Inter", sans-serif';
      ctx.fillText('SAY HELLO_', 38, 176);
    } else {
      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('C:\\> FULLSTACK DEVELOPER', 38, 64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 54px "Space Grotesk", "Inter", sans-serif';
      ctx.fillText('IRSDEV', 38, 190);

      if (Math.floor(t * 2) % 2 === 0) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(40, 212, 17, 24);
      }

      ctx.fillStyle = 'rgba(191, 219, 254, 0.78)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(`MAHASISWA UT · ${PROJECTS.length} LIVE PROJECTS READY`, 38, 334);
    }

    // Subtle scanlines
    ctx.fillStyle = 'rgba(0, 8, 28, 0.2)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    const gloss = ctx.createLinearGradient(0, 0, w * 0.7, h * 0.7);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    gloss.addColorStop(0.35, 'rgba(255, 255, 255, 0.01)');
    gloss.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, w, h);

    this.texture.needsUpdate = true;
  }
}

export class FlipClockRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 128;
    this.ctx = this.canvas.getContext('2d');
    this.texture = configureTexture(new THREE.CanvasTexture(this.canvas));
    this.lastTime = '';
    this.update();
  }

  update() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const key = `${hh}:${mm}`;
    if (key === this.lastTime) return;
    this.lastTime = key;

    const ctx = this.ctx;
    ctx.fillStyle = '#0e1116';
    ctx.fillRect(0, 0, 256, 128);

    const drawCard = (val, x) => {
      ctx.fillStyle = '#181c24';
      ctx.beginPath();
      ctx.roundRect(x, 12, 106, 104, 8);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.save();
      ctx.fillStyle = '#f8fafc';
      ctx.shadowColor = 'rgba(255,255,255,0.4)';
      ctx.shadowBlur = 8;
      ctx.font = '700 62px "Space Grotesk", "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(val, x + 53, 67);
      ctx.restore();

      ctx.fillStyle = '#080a0e';
      ctx.fillRect(x, 63, 106, 2.5);
    };

    drawCard(hh, 14);
    drawCard(mm, 136);

    this.texture.needsUpdate = true;
  }
}

// Cached Exploration Gadget: static screen redraws ONLY when activeIndex changes!
// Bottom ticker updates at a lightweight 12 FPS only when zoomed in.
export class ExplorationGadgetRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640;
    this.canvas.height = 640;
    this.ctx = this.canvas.getContext('2d');
    this.texture = configureTexture(new THREE.CanvasTexture(this.canvas));
    this.activeIndex = 0;
    this.lastTickerTick = -1;
    this.drawStaticLayout();
    this.drawTicker(0);
  }

  setIndex(idx) {
    this.activeIndex = (idx + EXPLORATIONS.length) % EXPLORATIONS.length;
    this.drawStaticLayout();
    this.drawTicker(0);
  }

  drawShowcaseVisual(ctx, item, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, item.bg[0]);
    grad.addColorStop(1, item.bg[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    const spot = ctx.createRadialGradient(x + w * 0.5, y + h * 0.45, 6, x + w * 0.5, y + h * 0.45, w * 0.55);
    spot.addColorStop(0, `${item.accent}44`);
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(x, y, w, h);

    const cardX = x + w * 0.09;
    const cardY = y + h * 0.16;
    const cardW = w * 0.82;
    const cardH = h * 0.64;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
    ctx.strokeStyle = `${item.accent}88`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cardX + 18 + i * 12, cardY + 16, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = `${item.accent}28`;
    ctx.beginPath();
    ctx.roundRect(cardX + 16, cardY + 34, 96, 20, 10);
    ctx.fill();
    ctx.fillStyle = item.accent;
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.fillText(item.tag, cardX + 26, cardY + 47);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 20px "Space Grotesk", "Inter", sans-serif';
    ctx.fillText(item.title, cardX + 16, cardY + 84);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 12.5px "Inter", sans-serif';
    ctx.fillText(item.subtitle, cardX + 16, cardY + 106);

    ctx.fillStyle = `${item.accent}22`;
    ctx.beginPath();
    ctx.roundRect(cardX + 16, cardY + 126, cardW - 32, 62, 8);
    ctx.fill();

    ctx.strokeStyle = item.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const px = cardX + 28 + (i / 14) * (cardW - 56);
      const py = cardY + 157 + Math.sin(i * 0.7 + this.activeIndex) * 14;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawStaticLayout() {
    const ctx = this.ctx;
    const item = EXPLORATIONS[this.activeIndex];
    const numStr = `${String(this.activeIndex + 1).padStart(2, '0')} / ${String(EXPLORATIONS.length).padStart(2, '0')}`;

    ctx.fillStyle = '#14171f';
    ctx.fillRect(0, 0, 640, 640);

    // Top LCD Header
    ctx.fillStyle = '#080d16';
    ctx.beginPath();
    ctx.roundRect(24, 21, 592, 72, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 27px "JetBrains Mono", monospace';
    ctx.fillText('EXPLORATION', 46, 66);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(298, 57);
    ctx.lineTo(416, 57);
    ctx.stroke();

    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillText(numStr, 590, 66);
    ctx.restore();

    // Main left display
    ctx.fillStyle = '#06090f';
    ctx.beginPath();
    ctx.roundRect(24, 114, 360, 406, 10);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(30, 120, 348, 394, 8);
    ctx.clip();
    this.drawShowcaseVisual(ctx, item, 30, 120, 348, 394);
    ctx.restore();

    // Thumbnail grid
    const gridX = 410;
    const gridY = 245;
    const gridW = 206;
    const gridH = 360;

    ctx.fillStyle = '#080b12';
    ctx.beginPath();
    ctx.roundRect(gridX, gridY, gridW, gridH, 10);
    ctx.fill();

    const thumbW = 90;
    const thumbH = 105;
    const gap = 9;

    EXPLORATIONS.forEach((exp, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = gridX + 9 + col * (thumbW + gap);
      const ty = gridY + 12 + row * (thumbH + gap);

      const g = ctx.createLinearGradient(tx, ty, tx + thumbW, ty + thumbH);
      g.addColorStop(0, exp.bg[0]);
      g.addColorStop(1, exp.bg[1]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(tx, ty, thumbW, thumbH, 7);
      ctx.fill();

      ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
      ctx.beginPath();
      ctx.roundRect(tx + 8, ty + 16, thumbW - 16, thumbH - 42, 5);
      ctx.fill();

      ctx.fillStyle = exp.accent;
      ctx.fillRect(tx + 14, ty + 26, 28, 5);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText(exp.title.slice(0, 11), tx + 8, ty + thumbH - 10);

      if (idx === this.activeIndex) {
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(tx, ty, thumbW, thumbH, 7);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(4, 7, 14, 0.45)';
        ctx.beginPath();
        ctx.roundRect(tx, ty, thumbW, thumbH, 7);
        ctx.fill();
      }
    });

    this.texture.needsUpdate = true;
  }

  drawTicker(t) {
    const ctx = this.ctx;
    const item = EXPLORATIONS[this.activeIndex];

    ctx.fillStyle = '#080d16';
    ctx.beginPath();
    ctx.roundRect(24, 540, 360, 65, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(30, 544, 348, 57, 7);
    ctx.clip();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    const tickerText = `  ${item.title}  •  ${item.subtitle.toUpperCase()}  •  IRSDEV LAB  •  `;
    const scrollX = -((t * 36) % 440);
    ctx.fillText(tickerText + tickerText, 34 + scrollX, 580);
    ctx.restore();

    this.texture.needsUpdate = true;
  }

  update(t, isZoomedIn) {
    if (!isZoomedIn) return;
    const tick = Math.floor(t * 12);
    if (tick === this.lastTickerTick) return;
    this.lastTickerTick = tick;
    this.drawTicker(t);
  }
}

// Static Iridescent CD Disc texture (spun on GPU via mesh rotation = ZERO CPU cost!)
export function createCDDiscTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.translate(128, 128);
  const discGrad = ctx.createConicGradient(0, 0, 0);
  discGrad.addColorStop(0, '#cbd5e1');
  discGrad.addColorStop(0.16, '#93c5fd');
  discGrad.addColorStop(0.32, '#f9a8d4');
  discGrad.addColorStop(0.48, '#e2e8f0');
  discGrad.addColorStop(0.66, '#67e8f9');
  discGrad.addColorStop(0.84, '#c4b5fd');
  discGrad.addColorStop(1, '#cbd5e1');

  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#090b10';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  return configureTexture(new THREE.CanvasTexture(canvas));
}

// Dirty-checked CD status strip (redraws ONLY when play/pause changes!)
export class CDStatusRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 64;
    this.ctx = this.canvas.getContext('2d');
    this.texture = configureTexture(new THREE.CanvasTexture(this.canvas));
    this.setPlaying(false);
  }

  setPlaying(playing) {
    const ctx = this.ctx;
    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, 256, 64);

    ctx.fillStyle = playing ? '#ef4444' : '#64748b';
    ctx.beginPath();
    ctx.arc(22, 32, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = playing ? '#f8fafc' : '#94a3b8';
    ctx.font = '700 17px "JetBrains Mono", monospace';
    ctx.fillText(playing ? 'ROSE · LUKREMBO' : 'PLAY MUSIC', 38, 38);

    this.texture.needsUpdate = true;
  }
}

export function createPosterTexture(variant = 'fullstack') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');

  if (variant === 'fullstack') {
    const grad = ctx.createLinearGradient(0, 0, 0, 340);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 340);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 46px "Space Grotesk", sans-serif';
    ctx.fillText('2026', 18, 63);

    ctx.strokeStyle = 'rgba(147, 197, 253, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(128, 185, 72, 0, Math.PI * 2);
    ctx.stroke();

    const orb = ctx.createRadialGradient(105, 160, 5, 128, 185, 65);
    orb.addColorStop(0, '#93c5fd');
    orb.addColorStop(0.6, '#2563eb');
    orb.addColorStop(1, '#0b132b');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(128, 185, 59, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#bfdbfe';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('FULLSTACK · DEV', 18, 308);
  } else if (variant === 'orbit') {
    ctx.fillStyle = '#0c0d12';
    ctx.fillRect(0, 0, 256, 340);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('UT · ORBIT', 18, 42);

    [35, 60, 88].forEach((rad) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(128, 180, rad, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(128, 180, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(188, 180, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText('UNIVERSITAS TERBUKA', 18, 312);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 256, 340);
    grad.addColorStop(0, '#2a0f12');
    grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 340);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(128, 145, 65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(50, 160, 156, 80);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 27px "Space Grotesk", sans-serif';
    ctx.fillText('SHIP IT', 71, 205);
  }

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createStickyNoteTexture(text = 'hi :)', bg = '#f5e7a4') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  ctx.fillRect(0, 0, 128, 17);

  ctx.fillStyle = '#1e293b';
  ctx.font = '700 34px "Caveat", "Comic Sans MS", cursive';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 69);

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createAboutPolaroidTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 290;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e2636';
  ctx.fillRect(0, 0, 256, 290);

  const bg = ctx.createLinearGradient(14, 14, 242, 220);
  bg.addColorStop(0, '#3b245c');
  bg.addColorStop(0.55, '#1e3a5f');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 210, 8);
  ctx.fill();

  const glow = ctx.createRadialGradient(128, 110, 10, 128, 110, 88);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(14, 14, 228, 210);

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(128, 223, 70, 59, 0, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#f1c29b';
  ctx.beginPath();
  ctx.arc(128, 106, 37, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(128, 99, 39, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(101, 100, 22, 14);
  ctx.strokeRect(133, 100, 22, 14);
  ctx.beginPath();
  ctx.moveTo(123, 107);
  ctx.lineTo(133, 107);
  ctx.stroke();

  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 123, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(71, 186, 114, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('<IRSDEV />', 128, 202);

  ctx.fillStyle = '#f97316';
  ctx.font = '800 27px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText('ABOUT', 128, 263);

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createResumePaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ede8dc';
  ctx.fillRect(0, 0, 256, 340);

  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(33, 35, 190, 54);

  ctx.fillStyle = '#b91c1c';
  ctx.font = '800 33px "Space Grotesk", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RESUME', 128, 73);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 12px "Inter", sans-serif';
  ctx.fillText('IRSDEV — FULLSTACK DEVELOPER', 33, 120);
  ctx.fillStyle = '#475569';
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillText('MAHASISWA UNIVERSITAS TERBUKA', 33, 138);

  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 9; i++) {
    const lineW = i % 3 === 2 ? 120 : 188;
    ctx.fillRect(33, 165 + i * 16, lineW, 6);
  }

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createEnvelopeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 170;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e7dfd3';
  ctx.fillRect(0, 0, 256, 170);

  ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(128, 92);
  ctx.lineTo(256, 0);
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(128, 89, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 2;
  ctx.stroke();

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createWorksCounterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(22, 32, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('WORKS', 37, 40);

  ctx.fillStyle = '#38bdf8';
  ctx.textAlign = 'right';
  ctx.fillText(String(PROJECTS.length).padStart(2, '0'), 237, 40);

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createMessageSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 64);
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '800 27px "Space Grotesk", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MESSAGE ME', 128, 33);

  return configureTexture(new THREE.CanvasTexture(canvas));
}

export function createSteamSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(0.5, 'rgba(220, 235, 255, 0.18)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

// Soft radial glow sprite texture (replaces expensive full-screen UnrealBloomPass!)
export function createGlowSpriteTexture(innerColor = 'rgba(125,211,252,0.55)', outerColor = 'rgba(56,189,248,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, innerColor.replace(/[\d.]+\)$/, '0.18)'));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
