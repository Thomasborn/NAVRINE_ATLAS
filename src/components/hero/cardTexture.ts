import * as THREE from 'three';

export interface OrbitCardData {
  id: string;
  title: string;
  category: string;
  palette: string[];
  image?: string;
}

const W = 512;
const H = 640;

function drawCardBase(
  ctx: CanvasRenderingContext2D,
  card: OrbitCardData,
  loadedImg?: HTMLImageElement,
) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();

  const r = 28;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, r);
  ctx.clip();

  ctx.fillStyle = '#09090d';
  ctx.fillRect(0, 0, W, H);

  const glowA = ctx.createRadialGradient(W * 0.78, H * 0.18, 30, W * 0.78, H * 0.18, W * 0.85);
  glowA.addColorStop(0, hexWithAlpha(card.palette[0] ?? '#4d8dff', 0.45));
  glowA.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);

  const glowB = ctx.createRadialGradient(W * 0.15, H * 0.92, 30, W * 0.15, H * 0.92, W * 0.75);
  glowB.addColorStop(0, hexWithAlpha(card.palette[1] ?? '#ff4fd8', 0.3));
  glowB.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  // Top artwork frame (16:9 inside upper card)
  const frameX = 28;
  const frameY = 76;
  const frameW = W - 56;
  const frameH = 260;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 16);
  ctx.clip();

  if (loadedImg && loadedImg.naturalWidth > 0) {
    const imgRatio = loadedImg.naturalWidth / loadedImg.naturalHeight;
    const boxRatio = frameW / frameH;
    let sx = 0;
    let sy = 0;
    let sw = loadedImg.naturalWidth;
    let sh = loadedImg.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = sh * boxRatio;
      sx = (loadedImg.naturalWidth - sw) / 2;
    } else {
      sh = sw / boxRatio;
      sy = (loadedImg.naturalHeight - sh) / 2;
    }
    ctx.drawImage(loadedImg, sx, sy, sw, sh, frameX, frameY, frameW, frameH);
  } else {
    const artGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
    artGrad.addColorStop(0, hexWithAlpha(card.palette[0] ?? '#4d8dff', 0.55));
    artGrad.addColorStop(0.5, hexWithAlpha(card.palette[1] ?? '#ff4fd8', 0.35));
    artGrad.addColorStop(1, '#121218');
    ctx.fillStyle = artGrad;
    ctx.fillRect(frameX, frameY, frameW, frameH);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 16);
  ctx.stroke();

  // Swatches header row
  card.palette.slice(0, 4).forEach((hex, i) => {
    ctx.beginPath();
    ctx.arc(44 + i * 38, 42, 11, 0, Math.PI * 2);
    ctx.fillStyle = hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Category tag
  ctx.fillStyle = '#b8ff4d';
  ctx.font = '600 20px "Geist Pixel", ui-monospace, monospace';
  ctx.fillText(card.category.toUpperCase(), 32, 396);

  // Title
  ctx.fillStyle = '#f5f5f0';
  ctx.font = 'italic 46px Georgia, "Times New Roman", serif';
  wrapText(ctx, card.title, 32, H - 56, W - 64, 52);

  // Crisp outer Framer hairline border
  ctx.strokeStyle = 'rgba(216,216,216,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, W - 3, H - 3, r);
  ctx.stroke();

  ctx.restore();
}

/** Renders one signal card with real artwork texture (progressive load) to a Three.js texture. */
export function makeCardTexture(card: OrbitCardData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawCardBase(ctx, card);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  if (card.image && typeof window !== 'undefined') {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawCardBase(ctx, card, img);
      tex.needsUpdate = true;
    };
    img.src = card.image;
  }

  return tex;
}

/** Soft radial glow used as additive backdrop sprites in the scene. */
export function makeGlowTexture(hex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, hexWithAlpha(hex, 0.8));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hexWithAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  bottomY: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  lines.push(line);
  lines.slice(0, 3).forEach((l, i, arr) => {
    ctx.fillText(l, x, bottomY - (arr.length - 1 - i) * lineHeight);
  });
}
