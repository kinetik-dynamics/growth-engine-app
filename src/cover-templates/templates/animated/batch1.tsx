import React from 'react';
import * as THREE from 'three';
import type { AnimationFrameState, TemplateDefinition, TemplateRenderProps } from '../types';
import {
  animatedDefaults,
  bell,
  buildAnimatedFields,
  drawIsoBox,
  drawOptionalHeadline,
  drawOptionalLogo,
  drawPaperTexture,
  drawRoundedRect,
  getStageMetrics,
  lerp,
  seg,
} from './motionEngine';
import { disposeThreeScene, renderThreeToCanvas2D } from './threeBridge';

/** Minimal React bridge component if an animated template is ever rendered statically */
export const AnimatedComponentStub: React.FC<TemplateRenderProps> = ({ width, height, content }) => (
  <div
    style={{ width, height, backgroundColor: content.bgColor || '#f2eadc' }}
    className="w-full h-full flex items-center justify-center"
  />
);

/* ============================================================================
   151. THE PAPERWORK AVALANCHE (8s, 30 FPS)
   Textured editorial illustration: a miniature character stands beside a desk
   as paperwork piles into an enormous swaying mountain, collapses, and morphs
   into a neatly organized digital filing system.
============================================================================ */
function renderPaperworkAvalanche(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f2eadc';
  const accent = content.accentColor || '#c84b31';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.36, vignette: 0.14 });

  // Editorial floor plane (full edge-to-edge bleed)
  const floorY = height * (m.isWide ? 0.82 : 0.8);
  ctx.fillStyle = '#ddd0ba';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = 'rgba(28,25,23,0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(width, floorY);
  ctx.stroke();

  // Timeline phases:
  // 0.0 - 3.4s: Paperwork rains & stacks into towering swaying mountain
  // 3.4 - 4.3s: Anticipation wobble + collapse burst
  // 4.3 - 6.6s: Morphing into 3 sleek floating emerald-verified digital filing trays
  // 6.6 - 8.0s: Calm organized hold + subtle breathing float
  const collapseP = seg(t, 3.65, 4.45, 'power3.in');
  const organizeP = seg(t, 4.45, 6.45, 'back.out(1.5)');
  const wobbleAmp = bell(t, 3.4, 0.55) * Math.sin(t * 26) * 0.08;
  const reliefP = seg(t, 5.2, 6.6, 'power3.out');

  ctx.save();
  ctx.translate(m.cx, floorY);
  ctx.scale(m.scale, m.scale);

  // Subtle ground contact shadow
  ctx.fillStyle = 'rgba(28,25,23,0.14)';
  ctx.beginPath();
  ctx.ellipse(30, 14, 290, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden desk on center-right
  const deskX = -70;
  const deskW = 340;
  const deskH = 148;
  ctx.fillStyle = '#8b5a34';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4;
  ctx.fillRect(deskX, -deskH, deskW, 20);
  ctx.strokeRect(deskX, -deskH, deskW, 20);
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(deskX + 22, -deskH + 20, 18, deskH - 20);
  ctx.strokeRect(deskX + 22, -deskH + 20, 18, deskH - 20);
  ctx.fillRect(deskX + deskW - 40, -deskH + 20, 18, deskH - 20);
  ctx.strokeRect(deskX + deskW - 40, -deskH + 20, 18, deskH - 20);

  // MINIATURE EDITORIAL CHARACTER STANDING LEFT OF DESK
  ctx.save();
  ctx.translate(-225, 0);
  const crouch = lerp(0, 24, seg(t, 1.4, 3.4, 'power2.out')) * (1 - reliefP);
  const headTilt = lerp(0, -0.35, seg(t, 1.0, 3.3, 'power2.out')) * (1 - reliefP);

  // Legs
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -88 + crouch);
  ctx.lineTo(-22, -6);
  ctx.moveTo(14, -88 + crouch);
  ctx.lineTo(24, -6);
  ctx.stroke();

  // Tailored charcoal coat torso
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-26, -184 + crouch);
  ctx.lineTo(28, -184 + crouch);
  ctx.lineTo(34, -82 + crouch);
  ctx.lineTo(-32, -82 + crouch);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent tie
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-4, -182 + crouch);
  ctx.lineTo(6, -182 + crouch);
  ctx.lineTo(9, -124 + crouch);
  ctx.lineTo(1, -112 + crouch);
  ctx.lineTo(-7, -124 + crouch);
  ctx.closePath();
  ctx.fill();

  // Expressive Arm (bracing during avalanche -> relaxed holding coffee cup when organized!)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(22, -166 + crouch);
  const armEndX = lerp(66, 56, reliefP);
  const armEndY = lerp(-212 + crouch, -158, reliefP);
  ctx.lineTo(armEndX, armEndY);
  ctx.stroke();

  if (reliefP > 0.3) {
    ctx.save();
    ctx.globalAlpha = reliefP;
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.8;
    ctx.fillRect(armEndX - 2, armEndY - 22, 22, 24);
    ctx.strokeRect(armEndX - 2, armEndY - 22, 22, 24);
    ctx.restore();
  }

  // Head looking up at growing mountain -> calm forward smile
  ctx.save();
  ctx.translate(2, -214 + crouch);
  ctx.rotate(headTilt);
  ctx.fillStyle = '#e5b08a';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Hair cap
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(0, -4, 26, Math.PI * 1.05, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // STAGE 1 & 2: TOWERING SWAYING PAPERWORK MOUNTAIN PILING ON DESK THEN COLLAPSING
  const layers = [
    { w: 280, h: 38, color: '#e6be7a', rot: -0.03, dropStart: 0.1 },
    { w: 265, h: 36, color: '#fffdf8', rot: 0.04, dropStart: 0.38 },
    { w: 290, h: 42, color: accent, rot: -0.05, dropStart: 0.68 },
    { w: 245, h: 38, color: '#fef3c7', rot: 0.06, dropStart: 0.98 },
    { w: 260, h: 36, color: '#334155', rot: -0.04, dropStart: 1.28 },
    { w: 230, h: 38, color: '#fffdf8', rot: 0.07, dropStart: 1.56 },
    { w: 248, h: 40, color: '#e6be7a', rot: -0.07, dropStart: 1.84 },
    { w: 215, h: 36, color: '#2a6f68', rot: 0.05, dropStart: 2.12 },
    { w: 200, h: 36, color: '#fffdf8', rot: -0.09, dropStart: 2.38 },
    { w: 185, h: 38, color: accent, rot: 0.08, dropStart: 2.66 },
    { w: 170, h: 34, color: '#fde68a', rot: -0.1, dropStart: 2.92 },
  ];

  const mountainAlpha = 1 - seg(t, 4.3, 4.85, 'power2.out');
  if (mountainAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = mountainAlpha;
    ctx.translate(deskX + deskW / 2, -deskH);
    ctx.rotate(wobbleAmp);

    let stackY = 0;
    layers.forEach((layer, idx) => {
      const dropP = seg(t, layer.dropStart, layer.dropStart + 0.55, 'bounce.out');
      const yBase = stackY - layer.h;
      stackY -= layer.h - 2;
      if (dropP <= 0.001) return;

      const fallOffsetY = lerp(-520, 0, dropP);
      // Collapse scatter outward & downward!
      const scatterDir = idx % 2 === 0 ? -1 : 1;
      const cx = scatterDir * collapseP * (120 + idx * 24);
      const cy = collapseP * (220 + idx * 28);
      const cRot = layer.rot + scatterDir * collapseP * (0.9 + idx * 0.12);

      ctx.save();
      ctx.translate(cx, yBase + fallOffsetY + cy);
      ctx.rotate(cRot);
      ctx.fillStyle = layer.color;
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -layer.w / 2, 0, layer.w, layer.h, 4);
      ctx.fill();
      ctx.stroke();

      // Subtle paper lines / invoice stripes
      ctx.strokeStyle = layer.color === '#fffdf8' || layer.color === '#fef3c7' ? '#94a3b8' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-layer.w * 0.34, layer.h * 0.5);
      ctx.lineTo(layer.w * 0.28, layer.h * 0.5);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  // STAGE 3: SLEEK ORGANIZED DIGITAL FILING SYSTEM EMERGING ABOVE DESK!
  if (organizeP > 0.01) {
    const floatBob = Math.sin(t * 2.4) * 6 * seg(t, 6.0, 7.0, 'power2.out');
    ctx.save();
    ctx.translate(deskX + deskW / 2, -deskH - 220 + floatBob);
    ctx.scale(lerp(0.55, 1, organizeP), lerp(0.55, 1, organizeP));
    ctx.globalAlpha = seg(t, 4.45, 5.1, 'power2.out');

    // Luminous organizing aura
    ctx.fillStyle = 'rgba(15, 118, 110, 0.12)';
    ctx.beginPath();
    ctx.arc(0, 0, 210, 0, Math.PI * 2);
    ctx.fill();

    // Sleek central glass-and-slate digital archive cabinet with 3 color-coded organized drawers
    ctx.fillStyle = '#182433';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -165, -155, 330, 300, 18);
    ctx.fill();
    ctx.stroke();

    const trays = [
      { y: -125, bar: '#0f766e', labelW: 150, delay: 4.7 },
      { y: -32, bar: '#2563eb', labelW: 132, delay: 5.05 },
      { y: 61, bar: '#eab308', labelW: 164, delay: 5.4 },
    ];

    trays.forEach(tr => {
      const tp = seg(t, tr.delay, tr.delay + 0.65, 'back.out(1.5)');
      ctx.save();
      ctx.translate(lerp(60, 0, tp), 0);
      ctx.globalAlpha = tp;
      ctx.fillStyle = '#faf7f0';
      drawRoundedRect(ctx, -138, tr.y, 276, 72, 10);
      ctx.fill();

      // Colored index tab bar
      ctx.fillStyle = tr.bar;
      drawRoundedRect(ctx, -124, tr.y + 16, 16, 40, 6);
      ctx.fill();

      // Neat sorted content bars
      ctx.fillStyle = '#1e293b';
      drawRoundedRect(ctx, -94, tr.y + 20, tr.labelW, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      drawRoundedRect(ctx, -94, tr.y + 42, tr.labelW * 0.65, 9, 4);
      ctx.fill();

      // Emerald checkmark seal
      const checkP = seg(t, tr.delay + 0.35, tr.delay + 0.7, 'back.out(1.9)');
      if (checkP > 0.01) {
        ctx.save();
        ctx.translate(106, tr.y + 36);
        ctx.scale(checkP, checkP);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-7, 1);
        ctx.lineTo(-2, 6);
        ctx.lineTo(8, -6);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#1c1917',
    fontFamily: '"Instrument Serif", Georgia, serif',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   152. REVENUE LEAKAGE (8s, 30 FPS)
   Isometric industrial illustration: metallic riveted pipe carries golden
   coins; cracks open allowing coins to escape; repair collars snap shut and
   golden revenue flows smoothly into the glowing destination vault.
============================================================================ */
function renderRevenueLeakage(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#e4eaec';
  const accent = content.accentColor || '#d99b26';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.32, vignette: 0.14 });

  // Isometric floor grid (subtle technical drafting lines across full canvas)
  ctx.save();
  ctx.strokeStyle = 'rgba(28,42,54,0.06)';
  ctx.lineWidth = 1.5;
  for (let i = -12; i <= 18; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 110, 0);
    ctx.lineTo(i * 110 + height * 1.4, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 110, 0);
    ctx.lineTo(i * 110 - height * 1.4, height);
    ctx.stroke();
  }
  ctx.restore();

  // Timeline:
  // 0.0 - 1.5s: Coins enter pipe smoothly
  // 1.5 - 4.7s: Cracks open & coins spill downward with parabolic bounce
  // 4.7 - 5.6s: Repair collars snap tightly onto the 2 cracks
  // 5.6 - 8.0s: Restored full flow pouring into the vault!
  const crackOpen = seg(t, 1.35, 1.95, 'power3.out') * (1 - seg(t, 4.9, 5.3, 'power2.in'));
  const collarP1 = seg(t, 4.65, 5.2, 'back.out(1.9)');
  const collarP2 = seg(t, 4.95, 5.5, 'back.out(1.9)');
  const flowBoost = seg(t, 5.3, 6.2, 'power2.out');

  ctx.save();
  ctx.translate(m.cx, m.cy + (m.isWide ? 24 : 30));
  ctx.scale(m.scale, m.scale);

  // Diagonal pipeline vector: from (-430, -200) -> (330, 175)
  const pStart = { x: -430, y: -200 };
  const pEnd = { x: 310, y: 165 };
  const pipeAngle = Math.atan2(pEnd.y - pStart.y, pEnd.x - pStart.x);
  const pipeLen = Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y);

  // Steel support trusses beneath pipe
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  [-210, 45].forEach(sx => {
    const sy = lerp(pStart.y, pEnd.y, (sx - pStart.x) / (pEnd.x - pStart.x));
    ctx.beginPath();
    ctx.moveTo(sx, sy + 28);
    ctx.lineTo(sx - 28, 310);
    ctx.moveTo(sx, sy + 28);
    ctx.lineTo(sx + 28, 310);
    ctx.stroke();
  });

  // Destination Isometric Treasury Vault (Lower Right)
  const vaultGlow = 0.2 + flowBoost * 0.5;
  ctx.fillStyle = `rgba(217, 155, 38, ${vaultGlow * 0.35})`;
  ctx.beginPath();
  ctx.ellipse(335, 225, 145, 76, 0, 0, Math.PI * 2);
  ctx.fill();
  drawIsoBox(ctx, 325, 255, 118, 118, 145 + flowBoost * 24, {
    top: '#2a7b76',
    left: '#1c5753',
    right: '#133d3a',
    stroke: '#0f172a',
  });
  // Glowing golden coin stack rising atop vault
  const stackCoins = Math.round(2 + flowBoost * 6);
  for (let c = 0; c < stackCoins; c++) {
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(325, 92 - c * 11, 44, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // LEAKING GOLDEN COINS FALLING FROM CRACKS (1.6s .. 5.4s)
  const leaks = [
    { frac: 0.36, seed: 0 },
    { frac: 0.62, seed: 1.7 },
  ];

  leaks.forEach(lk => {
    const lx = lerp(pStart.x, pEnd.x, lk.frac);
    const ly = lerp(pStart.y, pEnd.y, lk.frac) + 26;
    for (let k = 0; k < 7; k++) {
      const spawnT = 1.6 + k * 0.45 + lk.seed * 0.15;
      if (spawnT > 5.0) continue;
      const age = t - spawnT;
      if (age < 0 || age > 1.8) continue;
      const gx = lx + (k % 2 === 0 ? -1 : 1) * age * 44;
      const gyRaw = ly + 0.5 * 440 * age * age;
      const floorLimit = 310;
      const gy = gyRaw > floorLimit ? floorLimit - Math.abs(Math.sin(age * 9)) * 22 : gyRaw;
      const alpha = age > 1.45 ? 1 - (age - 1.45) / 0.35 : 1;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = accent;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(gx, gy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(gx - 4, gy - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  // METALLIC RIVETED INDUSTRIAL PIPE (Translucent Glass Window showing Gold Coins flowing inside!)
  ctx.save();
  ctx.translate(pStart.x, pStart.y);
  ctx.rotate(pipeAngle);

  // Pipe cylindrical metallic gradient
  const pipeGrad = ctx.createLinearGradient(0, -46, 0, 46);
  pipeGrad.addColorStop(0, '#64748b');
  pipeGrad.addColorStop(0.28, '#cbd5e1');
  pipeGrad.addColorStop(0.6, '#334155');
  pipeGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = pipeGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 0, -46, pipeLen, 92, 12);
  ctx.fill();
  ctx.stroke();

  // Viewing channel glass window along pipe center
  ctx.fillStyle = '#0f172a';
  drawRoundedRect(ctx, 28, -22, pipeLen - 56, 44, 14);
  ctx.fill();

  // Flowing golden coins marching deterministically through the pipe
  const speed = 175 + flowBoost * 85;
  for (let i = 0; i < 12; i++) {
    const rawPos = ((t * speed + i * 74) % (pipeLen - 64)) + 32;
    // During leakage phase, half the coins after the first crack vanish!
    const frac = rawPos / pipeLen;
    if (crackOpen > 0.4 && frac > 0.4 && i % 2 === 0) continue;
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rawPos, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Riveted flanged joints
  [0, pipeLen * 0.25, pipeLen * 0.78, pipeLen - 16].forEach(jx => {
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, jx - 8, -56, 22, 112, 5);
    ctx.fill();
    ctx.stroke();
  });

  // Jagged fractures during leakage phase
  if (crackOpen > 0.02) {
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = 5 * crackOpen;
    leaks.forEach(lk => {
      const cx = pipeLen * lk.frac;
      ctx.beginPath();
      ctx.moveTo(cx - 12, 46);
      ctx.lineTo(cx - 4, 24);
      ctx.lineTo(cx + 8, 12);
      ctx.lineTo(cx + 16, 46);
      ctx.stroke();
    });
  }

  // Emerald & Copper Repair Collars snapping tightly over the cracks!
  [
    { frac: 0.36, p: collarP1 },
    { frac: 0.62, p: collarP2 },
  ].forEach(c => {
    if (c.p <= 0.01) return;
    const cx = pipeLen * c.frac;
    ctx.save();
    ctx.translate(cx, lerp(-110, 0, c.p));
    ctx.fillStyle = '#0f766e';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, -34, -58, 68, 116, 8);
    ctx.fill();
    ctx.stroke();
    // Brass locking bolts
    ctx.fillStyle = '#f5c65c';
    [-38, 0, 38].forEach(by => {
      ctx.beginPath();
      ctx.arc(-16, by, 6, 0, Math.PI * 2);
      ctx.arc(16, by, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  });

  ctx.restore();
  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#172530',
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   153. UNTANGLING COMPLEXITY (6s, 30 FPS)
   Minimal artistic tactile thread motion graphics: six richly colored knotted
   threads smoothly untangle in staggered waves into parallel pathways with
   synchronized flowing beads.
============================================================================ */
function renderUntanglingComplexity(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f7f2e8';
  const accent = content.accentColor || '#d64531';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.4, vignette: 0.12 });

  const threadColors = [accent, '#1d4ed8', '#0f766e', '#d97706', '#6d28d9', '#1c1917'];
  const spanY = height * (m.isWide ? 0.54 : 0.46);
  const startY = height * 0.5 - spanY * 0.5;

  threadColors.forEach((color, idx) => {
    // Staggered untangling wave from 1.0s -> 4.3s
    const untangle = seg(t, 1.05 + idx * 0.24, 3.6 + idx * 0.22, 'power4.inOut');
    const chaos = 1 - untangle;
    const targetY = startY + (idx / (threadColors.length - 1)) * spanY;
    const breath = Math.sin(t * 2.2 + idx * 1.1) * 18 * chaos;

    // Tactile thread shadow + woven core
    const samples = 48;
    const pts: Array<[number, number]> = [];
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      const x = lerp(-30, width + 30, u);
      const env = Math.sin(u * Math.PI); // pin endpoints neatly near edges while center tangles wildly!
      const knotX =
        Math.sin(u * Math.PI * (3 + (idx % 3)) + idx * 1.9 + t * 0.45) *
        width *
        0.14 *
        env *
        chaos;
      const knotY =
        (Math.cos(u * Math.PI * (4 + (idx % 2)) + idx * 2.3) * height * 0.24 +
          Math.sin(u * Math.PI * 2 - idx) * height * 0.12 +
          breath) *
        env *
        chaos;
      pts.push([x + knotX, lerp(height * 0.5, targetY, 0.35 + 0.65 * untangle) + knotY]);
    }

    // Soft tactile cast shadow beneath thread
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(28,25,23,0.12)';
    ctx.lineWidth = Math.max(12, 18 * m.scale);
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px + 4, py + 9) : ctx.lineTo(px + 4, py + 9)));
    ctx.stroke();

    // Main woven thread stroke
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(10, 16 * m.scale);
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();

    // Subtle twisted fiber highlight stitch along thread center
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = Math.max(2, 3 * m.scale);
    ctx.setLineDash([10, 12]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Synchronized luminous flow beads gliding smoothly once untangled!
    const beadAlpha = seg(t, 4.1, 4.65, 'power2.out');
    if (beadAlpha > 0.01) {
      const glide = seg(t, 4.15 + idx * 0.06, 5.85, 'power2.inOut');
      const bx = lerp(width * 0.14, width * 0.86, glide);
      ctx.globalAlpha = beadAlpha;
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bx, targetY, Math.max(10, 14 * m.scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  });

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#1c1917',
    fontFamily: '"Instrument Serif", Georgia, serif',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   154. THE MISSING PIECE (7s, 30 FPS — TRUE THREE.JS 3D MINIATURE)
   Precision-engineered 3D architectural/mechanical structure attempts to run
   and shudders twice; a glowing 3D terracotta-gold keystone lowers cleanly into
   position, activating the entire synchronized 3D mechanism.
============================================================================ */
function renderMissingPiece(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#e9ecee';
  const accent = content.accentColor || '#d45a38';

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.25, vignette: 0.12 });

  // Deterministic timeline:
  // 0.0 - 2.6s: Two failed shudder attempts (anticipation!)
  // 2.6 - 4.4s: Missing 3D keystone descends & rotates cleanly into central bay
  // 4.4 - 7.0s: Full synchronized activation + smooth camera showcase orbit!
  const failPulse1 = bell(t, 0.9, 0.45) * Math.sin(t * 28) * 0.14;
  const failPulse2 = bell(t, 2.0, 0.45) * Math.sin(t * 28) * 0.16;
  const insertP = seg(t, 2.65, 4.35, 'back.out(1.5)');
  const activeP = seg(t, 4.35, 5.2, 'power2.out');
  const activeSpin = Math.max(0, t - 4.35) * 1.9;

  const rendered3D = renderThreeToCanvas2D(ctx, width, height, (renderer, w, h) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    const orbitAngle = lerp(-0.42, 0.35, seg(t, 0, 7, 'sine.inOut'));
    camera.position.set(Math.sin(orbitAngle) * 10.5, 6.2, Math.cos(orbitAngle) * 10.5);
    camera.lookAt(0, 0.6, 0);

    // Warm studio 3-point lighting
    const hemi = new THREE.HemisphereLight('#fffdf8', '#94a3b8', 1.15);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#fff4e0', 1.65);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#60a5fa', 0.65);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const slateMat = new THREE.MeshStandardMaterial({
      color: '#2c3e50',
      roughness: 0.38,
      metalness: 0.35,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#f5efe4',
      roughness: 0.45,
      metalness: 0.08,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d9a441',
      roughness: 0.25,
      metalness: 0.72,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accent,
      roughness: 0.28,
      metalness: 0.22,
      emissive: accent,
      emissiveIntensity: 0.12 + activeP * 0.25,
    });

    // Precision architectural base plinth
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 5.6), slateMat);
    base.position.set(0, -0.7, 0);
    scene.add(base);

    // Left & Right Architectural Structural Wings framing the empty central socket
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 2.2), creamMat);
    leftWing.position.set(-1.75, 0.75, 0);
    scene.add(leftWing);

    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 2.2), creamMat);
    rightWing.position.set(1.75, 0.75, 0);
    scene.add(rightWing);

    // Top Bridge Lintels spanning over the socket
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.42, 1.4), slateMat);
    topBar.position.set(0, 2.1, -0.5);
    scene.add(topBar);

    // Mechanical Brass Rotors mounted on left/right wings (shudder on fail, spin smoothly when active!)
    const rotorAngle = failPulse1 + failPulse2 + activeSpin;
    [-1.75, 1.75].forEach((rx, idx) => {
      const group = new THREE.Group();
      group.position.set(rx, 0.75, 1.25);
      group.rotation.z = idx === 0 ? rotorAngle : -rotorAngle;

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.26, 24), brassMat);
      hub.rotation.x = Math.PI / 2;
      group.add(hub);

      for (let tooth = 0; tooth < 8; tooth++) {
        const a = (tooth * Math.PI) / 4;
        const peg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.24), brassMat);
        peg.position.set(Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0);
        peg.rotation.z = a;
        group.add(peg);
      }
      scene.add(group);
    });

    // Upper Activating Beacon Crown (lifts & rotates once keystone clicks in!)
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), brassMat);
    crown.position.set(0, 2.85 + activeP * 0.45, -0.5);
    crown.rotation.y = activeSpin * 1.4;
    scene.add(crown);

    // THE MISSING 3D KEYSTONE COMPONENT DESCENDING & LOCKING INTO CENTER!
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.42, 1.42), accentMat);
    keystone.position.set(0, lerp(4.8, 0.72, insertP), lerp(1.2, 0.2, insertP));
    keystone.rotation.y = lerp(Math.PI * 0.85, 0, insertP);
    keystone.rotation.x = lerp(0.5, 0, insertP);
    scene.add(keystone);

    // Subtle activation shockwave ring when keystone clicks home
    const ringP = seg(t, 4.25, 5.15, 'power3.out');
    if (ringP > 0.01 && ringP < 0.99) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: (1 - ringP) * 0.65,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.28, 32), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, -0.4, 0);
      const s = 1 + ringP * 2.2;
      ring.scale.set(s, s, s);
      scene.add(ring);
    }

    renderer.setClearColor(0x000000, 0);
    renderer.render(scene, camera);
    disposeThreeScene(scene);
  });

  // Clean isometric Canvas2D fallback if WebGL is unavailable in headless mode
  if (!rendered3D) {
    const m = getStageMetrics(width, height, format);
    ctx.save();
    ctx.translate(m.cx, m.cy + 60);
    ctx.scale(m.scale, m.scale);
    drawIsoBox(ctx, -180, 120, 130, 130, 160, { top: '#f5efe4', left: '#cbd5e1', right: '#94a3b8', stroke: '#1e293b' });
    drawIsoBox(ctx, 180, 120, 130, 130, 160, { top: '#f5efe4', left: '#cbd5e1', right: '#94a3b8', stroke: '#1e293b' });
    drawIsoBox(ctx, 0, lerp(-260, 120, insertP), 120, 120, 120, { top: accent, left: '#9c3520', right: '#7c2210', stroke: '#1e293b' });
    ctx.restore();
  }

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#1e293b',
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   155. THE WEIGHT OF RESPONSIBILITY (8s, 30 FPS)
   Expressive hand-drawn editorial illustration: a character strains under an
   enormous pile of business objects; objects gently float away one by one as
   the character straightens upright into calm golden sunlight.
============================================================================ */
function renderWeightOfResponsibility(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f4ede0';
  const accent = content.accentColor || '#c8553d';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.38, vignette: 0.14 });

  const floorY = height * (m.isWide ? 0.84 : 0.82);
  ctx.fillStyle = '#e0d3be';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(width, floorY);
  ctx.stroke();

  // Warm sun rising behind the character as the burden lifts!
  const sunP = seg(t, 4.2, 7.2, 'power3.out');
  if (sunP > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(245, 198, 99, ${sunP * 0.55})`;
    ctx.beginPath();
    ctx.arc(m.cx, floorY - lerp(80, 260, sunP) * m.scale, 230 * m.scale * sunP, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Overall posture relief (0 = bent low under heavy burden -> 1 = standing tall & calm!)
  const standUpP = seg(t, 1.8, 6.2, 'power2.inOut');

  ctx.save();
  ctx.translate(m.cx, floorY);
  ctx.scale(m.scale, m.scale);

  // Ground shadow shrinks softly as load lifts
  ctx.fillStyle = 'rgba(28,25,23,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 12, lerp(165, 86, standUpP), 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // EXPRESSIVE CHARACTER STRAIGHTENING FROM HUNCHED TO UPRIGHT
  const bendAngle = lerp(0.58, 0, standUpP);
  const kneeBend = lerp(32, 0, standUpP);
  const strainShake = (1 - standUpP) * Math.sin(t * 28) * 2.5;

  ctx.save();
  ctx.translate(strainShake, 0);
  // Legs
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -110 + kneeBend);
  ctx.lineTo(-34, -8);
  ctx.moveTo(18, -110 + kneeBend);
  ctx.lineTo(32, -8);
  ctx.stroke();

  // Torso pivoting smoothly upright from hips
  ctx.save();
  ctx.translate(0, -108 + kneeBend);
  ctx.rotate(bendAngle);

  ctx.fillStyle = '#264653';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -36, -128, 72, 134, 18);
  ctx.fill();
  ctx.stroke();

  // Arms bracing overhead when burdened -> relaxing gently at sides when upright!
  ctx.strokeStyle = '#264653';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(-26, -104);
  ctx.lineTo(lerp(-58, -48, standUpP), lerp(-174, -22, standUpP));
  ctx.moveTo(26, -104);
  ctx.lineTo(lerp(58, 48, standUpP), lerp(-174, -22, standUpP));
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e5b08a';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(0, -158, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(0, -162, 32, Math.PI * 1.05, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();

  // Subtle serene smile once upright
  if (standUpP > 0.65) {
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -152, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // PILE OF 6 HEAVY BUSINESS OBJECTS FLOATING AWAY ONE BY ONE (cleanly spaced silhouette!)
  const burdens = [
    { kind: 'ledger', bx: 0, by: -275, floatStart: 1.4, driftX: -270, color: '#334155' },
    { kind: 'invoice', bx: -98, by: -355, floatStart: 2.0, driftX: -230, color: '#fffdf8' },
    { kind: 'clock', bx: 112, by: -350, floatStart: 2.6, driftX: 255, color: '#e9c46a' },
    { kind: 'briefcase', bx: -4, by: -435, floatStart: 3.2, driftX: 245, color: '#7c2d12' },
    { kind: 'house', bx: -96, by: -515, floatStart: 3.8, driftX: -220, color: accent },
    { kind: 'calendar', bx: 94, by: -510, floatStart: 4.4, driftX: 225, color: '#2a9d8f' },
  ];

  burdens.forEach((b, idx) => {
    const lift = seg(t, b.floatStart, b.floatStart + 2.2, 'power2.inOut');
    const alpha = 1 - seg(t, b.floatStart + 1.45, b.floatStart + 2.15, 'power2.out');
    if (alpha <= 0.01) return;

    const x = b.bx + b.driftX * lift + Math.sin(t * 2.5 + idx) * 14 * lift;
    const y = b.by - 560 * lift;
    const rot = (idx % 2 === 0 ? -1 : 1) * (0.08 + lift * 0.55);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3.5;

    if (b.kind === 'clock') {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -18);
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 6);
      ctx.stroke();
    } else if (b.kind === 'house') {
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(-44, -12, 88, 62);
      ctx.strokeRect(-44, -12, 88, 62);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(-56, -12);
      ctx.lineTo(0, -56);
      ctx.lineTo(56, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = b.color;
      drawRoundedRect(ctx, -64, -34, 128, 68, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = b.color === '#fffdf8' ? '#94a3b8' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, -8);
      ctx.lineTo(42, -8);
      ctx.moveTo(-42, 12);
      ctx.lineTo(20, 12);
      ctx.stroke();
    }
    ctx.restore();
  });

  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#1c1917',
    fontFamily: '"Fraunces", Georgia, serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   ANIMATED BATCH 1 REGISTRY EXPORT (Templates 151–155: Visual Metaphors)
============================================================================ */
export const ANIMATED_BATCH_1: TemplateDefinition[] = [
  {
    id: 'anim-151-paperwork-avalanche',
    name: 'The Paperwork Avalanche',
    category: 'Problem vs. solution',
    tags: ['animated', 'motion', 'editorial', 'paperwork', 'automation', 'metaphor', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f2eadc', accentColor: '#c84b31' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f2eadc', '#ebe6df', '#e5ece8', '#f5eae2'],
      accentSwatches: ['#c84b31', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 3.3,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderPaperworkAvalanche,
    },
  },
  {
    id: 'anim-152-revenue-leakage',
    name: 'Revenue Leakage',
    category: 'Problem vs. solution',
    tags: ['animated', 'motion', 'isometric', 'revenue', 'coins', 'cashflow', 'text-free'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#e4eaec', accentColor: '#d99b26' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#e4eaec', '#f1ece2', '#e5ece8', '#eae8f0'],
      accentSwatches: ['#d99b26', '#16a34a', '#c84b31', '#2563eb'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 3.4,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderRevenueLeakage,
    },
  },
  {
    id: 'anim-153-untangling-complexity',
    name: 'Untangling Complexity',
    category: 'Conceptual illustrations',
    tags: ['animated', 'motion', 'threads', 'clarity', 'workflow', 'minimal', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f7f2e8', accentColor: '#d64531' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f7f2e8', '#edf1ef', '#eef2f6', '#f5ece8'],
      accentSwatches: ['#d64531', '#1d4ed8', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 6,
      fps: 30,
      posterTime: 2.0,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderUntanglingComplexity,
    },
  },
  {
    id: 'anim-154-missing-piece',
    name: 'The Missing Piece',
    category: 'Conceptual illustrations',
    tags: ['animated', 'motion', '3d', 'threejs', 'mechanism', 'architecture', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#e9ecee', accentColor: '#d45a38' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#e9ecee', '#f2ece2', '#e6eee9', '#eae9f0'],
      accentSwatches: ['#d45a38', '#2563eb', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 7,
      fps: 30,
      posterTime: 3.3,
      loop: true,
      engine: 'threejs',
      renderFrame: renderMissingPiece,
    },
  },
  {
    id: 'anim-155-weight-of-responsibility',
    name: 'The Weight of Responsibility',
    category: 'Personal branding',
    tags: ['animated', 'motion', 'editorial', 'delegation', 'founder', 'relief', 'text-free'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f4ede0', accentColor: '#c8553d' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f4ede0', '#eaeef0', '#ebf0ec', '#f4eae6'],
      accentSwatches: ['#c8553d', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 3.6,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderWeightOfResponsibility,
    },
  },
];
