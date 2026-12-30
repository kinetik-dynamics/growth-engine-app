import type { AnimationFrameState, TemplateDefinition } from '../types';
import { AnimatedComponentStub } from './batch1';
import {
  animatedDefaults,
  buildAnimatedFields,
  drawIsoBox,
  drawOptionalHeadline,
  drawOptionalLogo,
  drawPaperTexture,
  drawRoundedRect,
  getEase,
  getStageMetrics,
  lerp,
  loopCos,
  loopSin,
} from './motionEngine';

/* ============================================================================
   171. THE INFINITE WORKFLOW (8s seamless loop, 30 FPS)
   Detailed isometric closed-loop industrial production line: raw documents
   enter a luminous teal scanner portal, transform into verified golden-emerald
   data modules, glide along rollers, and continuously recycle seamlessly!
============================================================================ */
function renderInfiniteWorkflow(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, duration, content } = state;
  const bg = content.bgColor || '#e7eef0';
  const accent = content.accentColor || '#0f766e';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.3, vignette: 0.12 });

  // Exact periodic normalized loop parameter u in [0, 1)
  const uLoop = (t % duration) / duration;

  ctx.save();
  ctx.translate(m.cx, m.cy + 45 * m.scale);
  ctx.scale(m.scale, m.scale);

  // Isometric Diamond Conveyor Loop Base Plinth
  drawIsoBox(ctx, 0, 225, 380, 380, 32, {
    top: '#d5e0e4',
    left: '#b0c2c9',
    right: '#8ca2ab',
    stroke: '#172530',
  });

  // Closed-loop isometric conveyor track path (4 vertices forming a crisp diamond!)
  const loopPts: Array<[number, number]> = [
    [0, -145],   // Top corner (Input feeder)
    [255, 2],    // Right corner (Processing portal)
    [0, 148],    // Bottom corner (Verified output)
    [-255, 2],   // Left corner (Return cycle)
  ];

  // Outer & Inner Conveyor Track Rails
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 44;
  ctx.beginPath();
  loopPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 28;
  ctx.stroke();

  // Animated Moving Conveyor Belt Slats (exact periodic dash offset!)
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 24]);
  ctx.lineDashOffset = -uLoop * 36 * 12;
  ctx.stroke();
  ctx.setLineDash([]);

  // Central Isometric Control Hub Island inside loop
  drawIsoBox(ctx, 0, 58, 108, 108, 86, {
    top: '#faf5eb',
    left: '#e2d7c5',
    right: '#c2b49d',
    stroke: '#172530',
  });
  // Gentle pulsing status beacon atop central island
  const pulse = 0.5 + 0.5 * loopSin(t, duration, 2);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(0, -68, 16 + pulse * 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ccfbf1';
  ctx.beginPath();
  ctx.arc(0, -68, 7, 0, Math.PI * 2);
  ctx.fill();

  // Helper: sample exact isometric point along the closed 4-segment track for s in [0, 1)
  const sampleTrack = (s: number): { x: number; y: number } => {
    const wrapped = ((s % 1) + 1) % 1;
    const segF = wrapped * 4;
    const idx = Math.floor(segF) % 4;
    const nextIdx = (idx + 1) % 4;
    const frac = segF - Math.floor(segF);
    return {
      x: lerp(loopPts[idx][0], loopPts[nextIdx][0], frac),
      y: lerp(loopPts[idx][1], loopPts[nextIdx][1], frac),
    };
  };

  // 8 TRAVELING ITEMS: Raw cream paper sheets on first half -> Glowing verified golden-teal cubes after portal!
  const itemCount = 8;
  const items = Array.from({ length: itemCount }, (_, i) => {
    const s = (uLoop + i / itemCount) % 1;
    const pos = sampleTrack(s);
    return { s, x: pos.x, y: pos.y };
  }).sort((a, b) => a.y - b.y); // Painter's depth sort!

  items.forEach(item => {
    // s in [0.25, 0.75] = post-portal organized verified module!
    const isOrganized = item.s > 0.25 && item.s < 0.78;
    ctx.save();
    if (isOrganized) {
      drawIsoBox(ctx, item.x, item.y + 8, 34, 34, 30, {
        top: '#f5c65c',
        left: accent,
        right: '#0b4f4a',
        stroke: '#172530',
      });
    } else {
      // Raw stack of loose paper forms
      drawIsoBox(ctx, item.x, item.y + 8, 36, 28, 16, {
        top: '#fffdf8',
        left: '#e2d9c8',
        right: '#c8bea8',
        stroke: '#172530',
      });
    }
    ctx.restore();
  });

  // RIGHT TRANSFORMATION SCANNER PORTAL ARCHWAY (at s = 0.25)
  ctx.save();
  ctx.translate(255, 2);
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#172530';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -68, 56, Math.PI, 0);
  ctx.lineTo(56, 24);
  ctx.lineTo(32, 24);
  ctx.lineTo(32, -62);
  ctx.arc(0, -62, 32, 0, Math.PI, true);
  ctx.lineTo(-32, 24);
  ctx.lineTo(-56, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Luminous scanning beam inside archway
  ctx.fillStyle = `rgba(254, 240, 138, ${0.28 + 0.22 * pulse})`;
  ctx.fillRect(-30, -62, 60, 82);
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
   172. THE BREATHING CITY (10s seamless loop, 30 FPS)
   Atmospheric architectural twilight cityscape alive with cruising vehicles,
   breathing glowing windows, gently swinging crane, drifting clouds & trees!
============================================================================ */
function renderBreathingCity(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, duration, content } = state;
  const bg = content.bgColor || '#192638';
  const accent = content.accentColor || '#f2b84b';
  const m = getStageMetrics(width, height, format);

  const u = (t % duration) / duration;

  // Deep atmospheric twilight gradient sky
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, bg);
  sky.addColorStop(0.68, '#2d3f59');
  sky.addColorStop(1, '#4a5568');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Soft glowing twilight moon & seamless drifting clouds
  ctx.fillStyle = 'rgba(254, 243, 199, 0.88)';
  ctx.beginPath();
  ctx.arc(width * 0.82, height * 0.22, 54 * m.scale, 0, Math.PI * 2);
  ctx.fill();

  for (let c = 0; c < 3; c++) {
    const cx = ((u + c * 0.34) % 1) * (width + 360) - 180;
    const cy = height * (0.18 + c * 0.09);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.1)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 130 * m.scale, 28 * m.scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const roadY = height * 0.78;

  // Distant silhouette towers
  ctx.save();
  ctx.translate(m.cx, roadY);
  ctx.scale(m.scale, m.scale);

  // Swinging Rooftop Construction Crane (exact seamless sine cycle!)
  const craneSwing = loopSin(t, duration, 1) * 0.28;
  ctx.save();
  ctx.translate(290, -245);
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.fillRect(-10, -180, 20, 180);
  ctx.strokeRect(-10, -180, 20, 180);
  const boomX = Math.cos(craneSwing) * 195;
  ctx.lineWidth = 10;
  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-65, -172);
  ctx.lineTo(boomX, -172 + Math.sin(craneSwing) * 24);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(boomX - 30, -170);
  ctx.lineTo(boomX - 30, -108 + loopSin(t, duration, 2) * 14);
  ctx.stroke();
  ctx.restore();

  // Architectural Cityscape Block (6 varied buildings with breathing illuminated windows!)
  const buildings = [
    { x: -580, w: 145, h: 280, fill: '#26384d', cols: 3, rows: 5 },
    { x: -420, w: 165, h: 385, fill: '#334a63', cols: 3, rows: 7 },
    { x: -240, w: 155, h: 245, fill: '#c8553d', cols: 3, rows: 4 },
    { x: -70, w: 185, h: 430, fill: '#1f3347', cols: 4, rows: 8 },
    { x: 130, w: 160, h: 315, fill: '#2a5f63', cols: 3, rows: 6 },
    { x: 305, w: 195, h: 265, fill: '#36495e', cols: 4, rows: 5 },
  ];

  buildings.forEach((b, bi) => {
    ctx.fillStyle = b.fill;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.fillRect(b.x, -b.h, b.w, b.h);
    ctx.strokeRect(b.x, -b.h, b.w, b.h);

    // Breathing & gently cycling warm apartment & studio windows!
    const padX = 20;
    const cellW = (b.w - padX * 2) / b.cols;
    for (let r = 0; r < b.rows; r++) {
      for (let col = 0; col < b.cols; col++) {
        const phase = (bi * 1.3 + r * 0.9 + col * 1.7) % (Math.PI * 2);
        const litWave = 0.5 + 0.5 * loopSin(t, duration, 1 + ((bi + r) % 2), phase);
        const isLit = litWave > 0.36;
        ctx.fillStyle = isLit
          ? `rgba(254, 232, 162, ${0.42 + litWave * 0.55})`
          : 'rgba(15, 23, 42, 0.52)';
        ctx.fillRect(
          b.x + padX + col * cellW + 5,
          -b.h + 26 + r * 46,
          cellW - 14,
          24
        );
      }
    }
  });

  // Gently swaying street-side trees
  const sway = loopSin(t, duration, 2) * 5;
  [-455, -92, 118, 495].forEach(tx => {
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(tx - 5, -36, 10, 36);
    ctx.fillStyle = '#2d7a5b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(tx + sway, -56, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();

  // Continuous Asphalt Boulevard & Seamless Cruising Vehicles (Both Directions!)
  ctx.fillStyle = '#121a26';
  ctx.fillRect(0, roadY, width, height - roadY);
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
  ctx.lineWidth = 4;
  ctx.setLineDash([28, 24]);
  ctx.beginPath();
  ctx.moveTo(0, roadY + (height - roadY) * 0.5);
  ctx.lineTo(width, roadY + (height - roadY) * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);

  // Seamless looping cars gliding left-to-right and right-to-left with warm headlight cones!
  const cars = [
    { offset: 0.0, dir: 1, lane: 0.32, color: accent },
    { offset: 0.52, dir: 1, lane: 0.32, color: '#e2e8f0' },
    { offset: 0.22, dir: -1, lane: 0.72, color: '#d45d3b' },
    { offset: 0.74, dir: -1, lane: 0.72, color: '#38bdf8' },
  ];
  cars.forEach(car => {
    const p = (u + car.offset) % 1;
    const cx = car.dir === 1 ? lerp(-120, width + 120, p) : lerp(width + 120, -120, p);
    const cy = roadY + (height - roadY) * car.lane;
    const cw = 72 * m.scale;
    const ch = 26 * m.scale;

    ctx.save();
    ctx.translate(cx, cy);
    // Warm headlight beam
    ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
    ctx.beginPath();
    ctx.moveTo(car.dir * cw * 0.45, 0);
    ctx.lineTo(car.dir * (cw * 1.8), -ch * 0.85);
    ctx.lineTo(car.dir * (cw * 1.8), ch * 0.85);
    ctx.closePath();
    ctx.fill();

    // Car body
    ctx.fillStyle = car.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 8 * m.scale);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#fbf6eb',
    fontFamily: '"Instrument Serif", Georgia, serif',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl, 'top-right');
}

/* ============================================================================
   173. PAPER WORLD (8s seamless loop, 30 FPS)
   Sculptural origami & paper-craft animation: 6 faceted paper triangles
   continuously fold & morph seamlessly between House -> Envelope -> Laptop ->
   Soaring Paper Crane -> back to House!
============================================================================ */
function renderPaperWorld(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, duration, content } = state;
  const bg = content.bgColor || '#eae4d8';
  const accent = content.accentColor || '#d4533b';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.4, vignette: 0.14 });

  // 4 Exact Seamless Origami Morph Keyframe States (each defined by 5 crisp folded paper triangles!)
  type Tri = [number, number, number, number, number, number, string];
  const shades = ['#fffdf8', '#e7dfd2', accent, '#2a7b76', '#e9b949'];

  const shapes: Tri[][] = [
    // Shape 0: ORIGAMI HOUSE
    [
      [-185, 10, 0, -210, 185, 10, shades[2]],
      [0, -210, 185, 10, 48, 10, '#a83622'],
      [-145, 10, 145, 10, -145, 205, shades[0]],
      [145, 10, 145, 205, -145, 205, shades[1]],
      [-38, 205, 38, 205, 0, 88, shades[3]],
    ],
    // Shape 1: ORIGAMI ENVELOPE / DOCUMENT
    [
      [-235, -135, 235, -135, 0, 38, shades[2]],
      [-235, -135, 0, 38, -235, 155, shades[1]],
      [235, -135, 235, 155, 0, 38, shades[0]],
      [-235, 155, 235, 155, 0, 12, '#dcd3c4'],
      [-45, 20, 45, 20, 0, -45, shades[4]],
    ],
    // Shape 2: ORIGAMI OPEN WORKSPACE LAPTOP / BOOK
    [
      [-205, -180, 205, -180, -205, 48, shades[3]],
      [205, -180, 205, 48, -205, 48, '#1e5b57'],
      [-205, 48, 205, 48, -255, 168, shades[0]],
      [205, 48, 255, 168, -255, 168, shades[1]],
      [-72, -110, 86, -68, -12, -12, shades[4]],
    ],
    // Shape 3: SOARING ORIGAMI PAPER CRANE
    [
      [-155, 55, 28, -42, 122, 65, shades[2]],
      [-28, 12, -185, -195, 58, -18, '#f07b63'],
      [12, 18, 198, -175, 92, 52, '#a83622'],
      [-155, 55, -245, -45, -185, 22, shades[0]],
      [122, 65, 245, -18, 92, 22, shades[4]],
    ],
  ];

  // Exact 4-beat seamless cycle (0->1->2->3->0) with safe modulo clamping!
  const safeT = Number.isFinite(t) ? ((t % duration) + duration) % duration : 0;
  const cycleF = (safeT / duration) * 4;
  const idxA = ((Math.floor(cycleF) % 4) + 4) % 4;
  const idxB = (idxA + 1) % 4;
  const local = cycleF - Math.floor(cycleF);
  // Hold crisp silhouette for 35% of beat, then fold cleanly through remaining 65%
  const easeFn = getEase('power3.inOut');
  const morphP = local < 0.35 ? 0 : easeFn((local - 0.35) / 0.65);
  const floatY = loopSin(t, duration, 2) * 14;

  ctx.save();
  ctx.translate(m.cx, m.cy + floatY * m.scale);
  ctx.scale(m.scale, m.scale);

  // Soft studio floating cast shadow beneath origami sculpture
  ctx.fillStyle = 'rgba(28, 25, 23, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 265 - floatY * 0.4, 195 - floatY * 0.5, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  const stateA = shapes[idxA];
  const stateB = shapes[idxB];

  for (let i = 0; i < 5; i++) {
    const a = stateA[i];
    const b = stateB[i];
    const x1 = lerp(a[0], b[0], morphP);
    const y1 = lerp(a[1], b[1], morphP);
    const x2 = lerp(a[2], b[2], morphP);
    const y2 = lerp(a[3], b[3], morphP);
    const x3 = lerp(a[4], b[4], morphP);
    const y3 = lerp(a[5], b[5], morphP);

    ctx.save();
    ctx.shadowColor = 'rgba(28, 25, 23, 0.18)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = morphP < 0.5 ? a[6] : b[6];
    ctx.strokeStyle = 'rgba(28, 25, 23, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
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
   174. THE CONNECTED UNIVERSE (8s seamless loop, 30 FPS)
   Abstract artistic orbital composition on deep velvet indigo: 7 textured
   illustrated business objects orbit around a warm golden sun core while
   organic luminous connection lines gently brighten & fade on proximity!
============================================================================ */
function renderConnectedUniverse(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, duration, content } = state;
  const bg = content.bgColor || '#111728';
  const accent = content.accentColor || '#f2b84b';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { dark: true, grainAlpha: 0.28, vignette: 0.22 });

  const u = (t % duration) / duration;
  const tau = Math.PI * 2;

  ctx.save();
  ctx.translate(m.cx, m.cy);
  ctx.scale(m.scale, m.scale);

  // Subtle concentric orbital constellations
  [165, 265, 365].forEach(r => {
    ctx.strokeStyle = 'rgba(255, 247, 230, 0.1)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.08, r * 0.84, -0.18, 0, tau);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // 7 Independently Orbiting Illustrated Objects (exact integer revolutions = 100% seamless loop!)
  const orbiters = [
    { r: 165, rev: 1, phase: 0.2, kind: 'house', color: '#e06d53' },
    { r: 165, rev: 1, phase: 3.3, kind: 'doc', color: '#fffaf0' },
    { r: 265, rev: -1, phase: 0.9, kind: 'coin', color: accent },
    { r: 265, rev: -1, phase: 3.0, kind: 'leaf', color: '#34d399' },
    { r: 265, rev: -1, phase: 5.1, kind: 'key', color: '#38bdf8' },
    { r: 365, rev: 1, phase: 1.5, kind: 'clock', color: '#fb7185' },
    { r: 365, rev: 1, phase: 4.7, kind: 'briefcase', color: '#a78bfa' },
  ];

  const positions = orbiters.map(o => {
    const a = u * tau * o.rev + o.phase;
    const rx = Math.cos(a) * o.r * 1.08;
    const ry = Math.sin(a) * o.r * 0.84;
    // Apply slight constellation tilt (-0.18 rad)
    const cosT = Math.cos(-0.18);
    const sinT = Math.sin(-0.18);
    return {
      ...o,
      x: rx * cosT - ry * sinT,
      y: rx * sinT + ry * cosT,
    };
  });

  // Dynamic Organic Connection Arcs brightening smoothly whenever objects pass near each other!
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const a = positions[i];
      const b = positions[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const maxDist = 340;
      if (d < maxDist) {
        const strength = Math.pow(1 - d / maxDist, 1.5);
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.globalAlpha = strength * 0.72;
        ctx.lineWidth = 2 + strength * 3;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) * 0.42, (a.y + b.y) * 0.42, b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Radiant Warm Central Sun Core
  const corePulse = 1 + 0.06 * loopSin(t, duration, 2);
  ctx.fillStyle = 'rgba(242, 184, 75, 0.2)';
  ctx.beginPath();
  ctx.arc(0, 0, 98 * corePulse, 0, tau);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#fffdf5';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 52 * corePulse, 0, tau);
  ctx.fill();
  ctx.stroke();

  // Draw Each Illustrated Orbiting Business Medallion
  positions.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#1b243b';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, tau);
    ctx.fill();
    ctx.stroke();

    // Custom crisp miniature editorial glyph inside each orbiter
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 3;
    if (p.kind === 'house') {
      ctx.beginPath();
      ctx.moveTo(-14, 2);
      ctx.lineTo(0, -14);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-10, 2, 20, 14);
    } else if (p.kind === 'doc') {
      ctx.fillRect(-11, -14, 22, 28);
    } else if (p.kind === 'coin') {
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, tau);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 8, -0.6, 0, tau);
      ctx.fill();
    } else if (p.kind === 'key') {
      ctx.beginPath();
      ctx.arc(-8, 0, 7, 0, tau);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.lineTo(15, 0);
      ctx.moveTo(11, 0);
      ctx.lineTo(11, 7);
      ctx.stroke();
    } else if (p.kind === 'clock') {
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, tau);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -9);
      ctx.moveTo(0, 0);
      ctx.lineTo(7, 3);
      ctx.stroke();
    } else {
      ctx.fillRect(-14, -8, 28, 20);
      ctx.strokeRect(-6, -14, 12, 6);
    }
    ctx.restore();
  });

  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#fbf6eb',
    fontFamily: '"Instrument Serif", Georgia, serif',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   175. CONTINUOUS TRANSFORMATION (8s seamless loop, 30 FPS)
   Contemporary Bauhaus geometric motion design: 12 bold colored geometric
   fragments smoothly assemble into Monumental Arch -> Compass Star -> Rising
   Skyline -> seamlessly dissolving & reforming in an endless loop!
============================================================================ */
function renderContinuousTransformation(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, duration, content } = state;
  const bg = content.bgColor || '#f4efe4';
  const accent = content.accentColor || '#d44c31';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.36, vignette: 0.12 });

  // 12 Geometric Fragments with 3 Choreographed Formations (seamless cycle 0 -> 1 -> 2 -> 0!)
  const palette = [accent, '#1e3a5f', '#2a7b76', '#e9b949'];
  type PiecePose = { x: number; y: number; rot: number; w: number; h: number; shape: 'rect' | 'circle' | 'tri' };

  const formations: PiecePose[][] = [
    // Formation 0: MONUMENTAL ARCHITECTURAL ARCHWAY
    [
      { x: -165, y: 120, rot: 0, w: 72, h: 220, shape: 'rect' },
      { x: 165, y: 120, rot: 0, w: 72, h: 220, shape: 'rect' },
      { x: -165, y: -45, rot: 0, w: 72, h: 90, shape: 'rect' },
      { x: 165, y: -45, rot: 0, w: 72, h: 90, shape: 'rect' },
      { x: 0, y: -155, rot: 0, w: 405, h: 68, shape: 'rect' },
      { x: 0, y: -232, rot: 0, w: 120, h: 78, shape: 'tri' },
      { x: 0, y: -55, rot: 0, w: 112, h: 112, shape: 'circle' },
      { x: 0, y: 248, rot: 0, w: 460, h: 42, shape: 'rect' },
      { x: -72, y: 145, rot: 0, w: 54, h: 54, shape: 'circle' },
      { x: 72, y: 145, rot: 0, w: 54, h: 54, shape: 'circle' },
      { x: -255, y: -155, rot: 0.78, w: 44, h: 44, shape: 'rect' },
      { x: 255, y: -155, rot: 0.78, w: 44, h: 44, shape: 'rect' },
    ],
    // Formation 1: RADIANT GEOMETRIC COMPASS ROSETTE
    Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 185 : 102;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        rot: a + Math.PI / 2,
        w: i % 2 === 0 ? 74 : 52,
        h: i % 2 === 0 ? 112 : 52,
        shape: i % 3 === 0 ? 'tri' : i % 3 === 1 ? 'circle' : 'rect',
      };
    }),
    // Formation 2: STEPPED MODERNIST CITY PYRAMID
    [
      { x: -195, y: 145, rot: 0, w: 88, h: 185, shape: 'rect' },
      { x: -95, y: 85, rot: 0, w: 88, h: 305, shape: 'rect' },
      { x: 10, y: 20, rot: 0, w: 96, h: 435, shape: 'rect' },
      { x: 118, y: 95, rot: 0, w: 88, h: 285, shape: 'rect' },
      { x: 215, y: 155, rot: 0, w: 82, h: 165, shape: 'rect' },
      { x: 10, y: -245, rot: 0, w: 96, h: 86, shape: 'tri' },
      { x: -195, y: 8, rot: 0, w: 72, h: 72, shape: 'circle' },
      { x: 0, y: 256, rot: 0, w: 520, h: 38, shape: 'rect' },
      { x: -95, y: -95, rot: 0, w: 52, h: 52, shape: 'circle' },
      { x: 118, y: -76, rot: 0, w: 68, h: 68, shape: 'tri' },
      { x: 215, y: 38, rot: 0, w: 56, h: 56, shape: 'circle' },
      { x: -275, y: -155, rot: 0, w: 88, h: 88, shape: 'circle' },
    ],
  ];

  const safeT = Number.isFinite(t) ? ((t % duration) + duration) % duration : 0;
  const cycleF = (safeT / duration) * 3;
  const idxA = ((Math.floor(cycleF) % 3) + 3) % 3;
  const idxB = (idxA + 1) % 3;
  const local = cycleF - Math.floor(cycleF);
  const easeFn = getEase('power3.inOut');
  // Hold crisp formation for 28% of phase, dissolve outward slightly mid-morph, then lock into next formation!
  const morphP = local < 0.28 ? 0 : easeFn((local - 0.28) / 0.72);
  const burstOut = Math.sin(morphP * Math.PI);

  ctx.save();
  ctx.translate(m.cx, m.cy);
  ctx.scale(m.scale, m.scale);

  // Subtle geometric reference ring breathing smoothly with transformation
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.1)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 290 + burstOut * 36, 0, Math.PI * 2);
  ctx.stroke();

  const fA = formations[idxA];
  const fB = formations[idxB];

  for (let i = 0; i < 12; i++) {
    const a = fA[i];
    const b = fB[i];
    const explodeAngle = (i / 12) * Math.PI * 2;
    const x = lerp(a.x, b.x, morphP) + Math.cos(explodeAngle) * burstOut * 64;
    const y = lerp(a.y, b.y, morphP) + Math.sin(explodeAngle) * burstOut * 64;
    const rot = lerp(a.rot, b.rot, morphP) + burstOut * (i % 2 === 0 ? 0.65 : -0.65);
    const w = lerp(a.w, b.w, morphP);
    const h = lerp(a.h, b.h, morphP);
    const shape = morphP < 0.5 ? a.shape : b.shape;
    const fill = palette[i % palette.length];

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3.2;

    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (shape === 'tri') {
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.5);
      ctx.lineTo(w * 0.5, h * 0.5);
      ctx.lineTo(-w * 0.5, h * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle decorative orbit dot
  const dotX = loopCos(t, duration, 1) * 320;
  const dotY = loopSin(t, duration, 1) * 320;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#1c1917',
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   ANIMATED BATCH 5 REGISTRY EXPORT (Templates 171–175: Seamless Motion Loops)
============================================================================ */
export const ANIMATED_BATCH_5: TemplateDefinition[] = [
  {
    id: 'anim-171-infinite-workflow',
    name: 'The Infinite Workflow',
    category: 'Conceptual illustrations',
    tags: ['animated', 'loop', 'seamless', 'isometric', 'workflow', 'conveyor', 'text-free'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#e7eef0', accentColor: '#0f766e' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#e7eef0', '#f2ece1', '#eaedf2', '#ebf0eb'],
      accentSwatches: ['#0f766e', '#1d4ed8', '#c8553d', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 1.5,
      loop: true,
      seamlessLoop: true,
      engine: 'gsap-canvas',
      renderFrame: renderInfiniteWorkflow,
    },
  },
  {
    id: 'anim-172-breathing-city',
    name: 'The Breathing City',
    category: 'Editorial and magazine-style',
    tags: ['animated', 'loop', 'seamless', 'city', 'real-estate', 'architecture', 'text-free'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#192638', accentColor: '#f2b84b' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#192638', '#151b2b', '#142624', '#22182b'],
      accentSwatches: ['#f2b84b', '#e07a5f', '#38bdf8', '#34d399'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 10,
      fps: 30,
      posterTime: 2.5,
      loop: true,
      seamlessLoop: true,
      engine: 'gsap-canvas',
      renderFrame: renderBreathingCity,
    },
  },
  {
    id: 'anim-173-paper-world',
    name: 'Paper World',
    category: 'Conceptual illustrations',
    tags: ['animated', 'loop', 'seamless', 'origami', 'paper-craft', 'morph', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#eae4d8', accentColor: '#d4533b' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#eae4d8', '#e2e9ed', '#ecefe9', '#f2e8e2'],
      accentSwatches: ['#d4533b', '#1d4ed8', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 0.4,
      loop: true,
      seamlessLoop: true,
      engine: 'gsap-canvas',
      renderFrame: renderPaperWorld,
    },
  },
  {
    id: 'anim-174-connected-universe',
    name: 'The Connected Universe',
    category: 'Conceptual illustrations',
    tags: ['animated', 'loop', 'seamless', 'orbit', 'ecosystem', 'network', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#111728', accentColor: '#f2b84b' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#111728', '#171524', '#0f1f21', '#1c181d'],
      accentSwatches: ['#f2b84b', '#38bdf8', '#34d399', '#fb7185'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 1.8,
      loop: true,
      seamlessLoop: true,
      engine: 'gsap-canvas',
      renderFrame: renderConnectedUniverse,
    },
  },
  {
    id: 'anim-175-continuous-transformation',
    name: 'Continuous Transformation',
    category: 'Conceptual illustrations',
    tags: ['animated', 'loop', 'seamless', 'bauhaus', 'geometric', 'motion-design', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f4efe4', accentColor: '#d44c31' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f4efe4', '#e8edf2', '#ebf0eb', '#f3e9e4'],
      accentSwatches: ['#d44c31', '#1d4ed8', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 0.3,
      loop: true,
      seamlessLoop: true,
      engine: 'gsap-canvas',
      renderFrame: renderContinuousTransformation,
    },
  },
];
