import * as THREE from 'three';

export function createClockDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  // Deep slate dial face
  const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
  grad.addColorStop(0, '#10203a');
  grad.addColorStop(0.75, '#0b1526');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Outer brass & cyan rings
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Minute ticks
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const inner = r * (isMajor ? 0.8 : 0.86);
    const outer = r * 0.92;
    ctx.strokeStyle = isMajor ? '#fbbf24' : 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = isMajor ? 4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  // Roman numerals
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((num, idx) => {
    const angle = (idx / 12) * Math.PI * 2 - Math.PI / 2;
    const nr = r * 0.6;
    ctx.fillText(num, cx + Math.cos(angle) * nr, cy + Math.sin(angle) * nr);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createFloorCompassTexture(
  maxAnisotropy: number,
  primaryHex = '#1e293b',
  accentHex = '#38bdf8',
  trimHex = '#f59e0b'
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const cx = size / 2;
  const cy = size / 2;

  // Concentric temporal rings
  [440, 340, 220, 110].forEach((radius, i) => {
    ctx.strokeStyle = i % 2 === 0 ? accentHex : trimHex;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = i === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Radial spokes
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
    ctx.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createVortexTexture(maxAnisotropy: number, hueHex = '#38bdf8'): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.48);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, hueHex);
  grad.addColorStop(0.68, 'rgba(14, 116, 144, 0.55)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Spiral arms
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 4;
  for (let arm = 0; arm < 6; arm++) {
    ctx.beginPath();
    const baseAngle = (arm / 6) * Math.PI * 2;
    for (let t = 0; t < 40; t++) {
      const r = t * 5.6;
      const a = baseAngle + t * 0.12;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBuildingFacadeTexture(
  maxAnisotropy: number,
  wallHex = '#e2e8f0',
  glassHex = '#38bdf8'
): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal concrete bands
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  const rows = 14;
  const cols = 6;
  const padX = 14;
  const padY = 18;
  const cellW = (w - padX * 2) / cols;
  const cellH = (h - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    ctx.fillRect(0, padY + r * cellH - 3, w, 3);
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * cellW + 5;
      const wy = padY + r * cellH + 5;
      const ww = cellW - 10;
      const wh = cellH - 12;

      const winGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      winGrad.addColorStop(0, '#bae6fd');
      winGrad.addColorStop(0.55, glassHex);
      winGrad.addColorStop(1, '#1e40af');
      ctx.fillStyle = winGrad;
      ctx.fillRect(wx, wy, ww, wh);

      // Sunlit reflection diagonal
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + ww * 0.55, wy);
      ctx.lineTo(wx, wy + wh * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCityPlazaTexture(
  maxAnisotropy: number,
  plazaHex = '#e2e8f0',
  accentHex = '#0284c7',
  trimHex = '#d97706'
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Outer grass / city park ground beyond the avenue
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 0, size, size);

  // Subtle grass texture
  ctx.fillStyle = 'rgba(22, 163, 74, 0.28)';
  for (let i = 0; i < 400; i++) {
    const gx = ((i * 73) % size);
    const gy = ((i * 137) % size);
    ctx.fillRect(gx, gy, 10, 4);
  }

  // City Avenue Asphalt Ring
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(cx, cy, 420, 0, Math.PI * 2);
  ctx.fill();

  // Dashed lane lines on the circular city avenue
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.setLineDash([22, 22]);
  ctx.beginPath();
  ctx.arc(cx, cy, 370, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Curb / Sidewalk ring
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx, cy, 325, 0, Math.PI * 2);
  ctx.fill();

  // Central Sunlit Stone Plaza
  ctx.fillStyle = plazaHex;
  ctx.beginPath();
  ctx.arc(cx, cy, 305, 0, Math.PI * 2);
  ctx.fill();

  // Crisp paving tile grid clipped to central plaza
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 305, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }
  ctx.restore();

  // Decorative plaza rings
  [280, 210, 120].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? accentHex : trimHex;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = idx === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
