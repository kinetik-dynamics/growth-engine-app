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
  getStageMetrics,
  lerp,
  seg,
} from './motionEngine';

/* ============================================================================
   156. THE BUSINESS OWNER'S DAY (10s, 30 FPS)
   Continuous panoramic horizontal camera pan following a business owner
   through meetings, emails, paperwork & phone calls before arriving at a
   serene sunlit workspace at golden hour.
============================================================================ */
function renderBusinessOwnersDay(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const accent = content.accentColor || '#d45d3b';
  const m = getStageMetrics(width, height, format);

  // Seamless panoramic camera travel (0 -> 1 across 10s, settling peacefully at 8.2s)
  const camP = seg(t, 0.25, 8.4, 'power2.inOut');

  // Atmospheric sky gradient smoothly evolving from brisk morning -> golden afternoon calm
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  const topR = Math.round(lerp(220, 248, camP));
  const topG = Math.round(lerp(232, 224, camP));
  const topB = Math.round(lerp(240, 192, camP));
  skyGrad.addColorStop(0, `rgb(${topR},${topG},${topB})`);
  skyGrad.addColorStop(1, content.bgColor || '#f4ead8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Parallax sun arc gliding across horizon
  const sunX = lerp(width * 0.16, width * 0.84, camP);
  const sunY = height * (0.28 - Math.sin(camP * Math.PI) * 0.12);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.78)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 92 * m.scale, 0, Math.PI * 2);
  ctx.fill();

  const floorY = height * 0.76;

  // Parallax distant architectural skyline (moves at 0.35x camera speed!)
  ctx.save();
  const bgPanX = -lerp(0, 720, camP) * m.scale;
  ctx.translate(bgPanX, floorY);
  ctx.scale(m.scale, m.scale);
  ctx.fillStyle = 'rgba(42, 68, 82, 0.16)';
  for (let i = 0; i < 16; i++) {
    const bx = i * 190 - 120;
    const bh = 160 + ((i * 73) % 190);
    ctx.fillRect(bx, -bh, 132, bh);
  }
  ctx.restore();

  // Continuous foreground sidewalk / path
  ctx.fillStyle = '#dfd2bc';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(width, floorY);
  ctx.stroke();

  // WORLD PANORAMA (5 Continuous Chapters along a 2400px illustrated street!)
  const worldSpan = 1950;
  const worldOffset = -lerp(0, worldSpan, camP);

  ctx.save();
  ctx.translate(m.cx + worldOffset * m.scale, floorY);
  ctx.scale(m.scale, m.scale);

  // CHAPTER 1 (x = 0): Morning Meeting Table + Coffee & Speech Bubbles
  ctx.save();
  ctx.translate(0, 0);
  ctx.fillStyle = '#8b5a34';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.fillRect(-140, -110, 280, 16);
  ctx.strokeRect(-140, -110, 280, 16);
  ctx.fillRect(-116, -94, 14, 94);
  ctx.fillRect(102, -94, 14, 94);
  // Animated rising meeting speech bubbles
  const bBob = Math.sin(t * 4) * 8;
  ctx.fillStyle = '#fffdf8';
  drawRoundedRect(ctx, -110, -255 + bBob, 96, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  drawRoundedRect(ctx, 20, -280 - bBob, 108, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // CHAPTER 2 (x = 500): Swarm of Floating Emails & Ringing Phone
  ctx.save();
  ctx.translate(500, 0);
  for (let e = 0; e < 4; e++) {
    const ey = -195 - e * 44 + Math.sin(t * 4.5 + e * 1.4) * 14;
    const ex = (e % 2 === 0 ? -75 : 55) + Math.cos(t * 3 + e) * 12;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(Math.sin(t * 3 + e) * 0.14);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3;
    ctx.fillRect(-42, -26, 84, 52);
    ctx.strokeRect(-42, -26, 84, 52);
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-42, -26);
    ctx.lineTo(0, 6);
    ctx.lineTo(42, -26);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // CHAPTER 3 (x = 1000): Towering Paperwork Filing Cabinets & Clock
  ctx.save();
  ctx.translate(1000, 0);
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.fillRect(-95, -295, 190, 295);
  ctx.strokeRect(-95, -295, 190, 295);
  [-240, -155, -70].forEach(dy => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-75, dy, 150, 68);
    ctx.strokeRect(-75, dy, 150, 68);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-20, dy + 28, 40, 10);
  });
  // Spinning wall clock above cabinet
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(0, -365, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -365);
  ctx.lineTo(Math.cos(t * 4) * 28, -365 + Math.sin(t * 4) * 28);
  ctx.stroke();
  ctx.restore();

  // CHAPTER 4 (x = 1480): Admin Checkpoint Archway clearing the clutter
  ctx.save();
  ctx.translate(1480, 0);
  ctx.fillStyle = '#2a7b76';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -195, 130, Math.PI, 0);
  ctx.lineTo(130, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(90, -195);
  ctx.arc(0, -195, 90, 0, Math.PI, true);
  ctx.lineTo(-90, 0);
  ctx.lineTo(-130, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // CHAPTER 5 (x = 1950): Peaceful Sunlit Workspace with Monstera, Window & Golden Light
  ctx.save();
  ctx.translate(1950, 0);
  // Warm studio window frame pouring sunlit beam
  ctx.fillStyle = '#d9eff5';
  ctx.strokeStyle = '#8b5a34';
  ctx.lineWidth = 10;
  ctx.fillRect(-45, -420, 260, 260);
  ctx.strokeRect(-45, -420, 260, 260);
  ctx.beginPath();
  ctx.moveTo(85, -420);
  ctx.lineTo(85, -160);
  ctx.moveTo(-45, -290);
  ctx.lineTo(215, -290);
  ctx.stroke();

  // Golden sunbeam diagonal wash
  ctx.fillStyle = 'rgba(255, 243, 196, 0.32)';
  ctx.beginPath();
  ctx.moveTo(-45, -420);
  ctx.lineTo(215, -420);
  ctx.lineTo(65, 0);
  ctx.lineTo(-220, 0);
  ctx.closePath();
  ctx.fill();

  // Clean oak creative studio desk & steaming coffee mug
  ctx.fillStyle = '#b08256';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.fillRect(-175, -118, 320, 18);
  ctx.strokeRect(-175, -118, 320, 18);
  ctx.fillRect(-150, -100, 14, 100);
  ctx.fillRect(110, -100, 14, 100);
  // Potted monstera plant
  ctx.fillStyle = accent;
  ctx.fillRect(185, -62, 58, 62);
  ctx.strokeRect(185, -62, 58, 62);
  ctx.fillStyle = '#2d7a5b';
  ctx.beginPath();
  ctx.arc(214, -96, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // FOREGROUND WALKING BUSINESS OWNER (stays centered while world pans, then sits peacefully!)
  const isWalking = t > 0.25 && t < 8.2;
  const stride = isWalking ? Math.sin(t * 10) : 0;
  const sitP = seg(t, 8.1, 9.1, 'power3.out');

  ctx.save();
  ctx.translate(m.cx - 40 * m.scale, floorY);
  ctx.scale(m.scale, m.scale);

  // Character shadow
  ctx.fillStyle = 'rgba(28,25,23,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs striding -> resting calmly
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -92 + sitP * 24);
  ctx.lineTo(-8 + stride * 34 * (1 - sitP), -6);
  ctx.moveTo(8, -92 + sitP * 24);
  ctx.lineTo(8 - stride * 34 * (1 - sitP), -6);
  ctx.stroke();

  // Expressive Coat Torso
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.8;
  drawRoundedRect(ctx, -30, -196 + sitP * 24, 60, 112, 16);
  ctx.fill();
  ctx.stroke();

  // Briefcase swinging in hand while walking
  if (sitP < 0.85) {
    ctx.save();
    ctx.globalAlpha = 1 - sitP;
    ctx.translate(22 - stride * 18, -110);
    ctx.rotate(-stride * 0.22);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -18, 0, 42, 30, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head
  ctx.fillStyle = '#e5b08a';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(2, -228 + sitP * 24, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(2, -233 + sitP * 24, 28, Math.PI * 1.05, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();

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
   157. FROM BLUEPRINT TO BUILDING (8s, 30 FPS)
   Architectural pencil lines draw themselves across blueprint cobalt; walls
   extrude upward into a vibrant 3D isometric building as sky warms to daylight.
============================================================================ */
function renderBlueprintToBuilding(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const accent = content.accentColor || '#d45d3b';
  const m = getStageMetrics(width, height, format);

  // Timeline:
  // 0.0 - 2.6s: Crisp architectural blueprint line drawing on cobalt paper
  // 2.6 - 5.4s: Paper morphs cobalt -> sunlit cream while 3D isometric walls extrude upward!
  // 5.4 - 8.0s: Windows pop on, trees sprout, birds glide across finished architecture!
  const drawP = seg(t, 0.1, 2.5, 'power2.inOut');
  const morphP = seg(t, 2.5, 4.3, 'power3.inOut');
  const extrudeP = seg(t, 2.6, 5.2, 'back.out(1.5)');
  const detailP = seg(t, 4.8, 6.4, 'back.out(1.9)');

  // Smooth background interpolation: blueprint cobalt (#163868) -> warm alabaster (#f3ece0)
  const bgR = Math.round(lerp(22, 243, morphP));
  const bgG = Math.round(lerp(56, 236, morphP));
  const bgB = Math.round(lerp(104, 224, morphP));
  drawPaperTexture(ctx, width, height, `rgb(${bgR},${bgG},${bgB})`, {
    dark: morphP < 0.5,
    grainAlpha: 0.3,
    vignette: 0.12,
  });

  // Blueprint drafting grid fading gently as reality emerges
  const gridAlpha = lerp(0.22, 0.05, morphP);
  ctx.save();
  ctx.strokeStyle = morphP < 0.5 ? `rgba(255,255,255,${gridAlpha})` : `rgba(28,36,48,${gridAlpha})`;
  ctx.lineWidth = 1.2;
  const step = 48 * m.scale;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(m.cx, m.cy + 145 * m.scale);
  ctx.scale(m.scale, m.scale);

  // Blueprint Base Isometric Footprint Diamond (self-drawing stroke!)
  const footprintPts: Array<[number, number]> = [
    [0, -145],
    [250, 0],
    [0, 145],
    [-250, 0],
    [0, -145],
  ];
  ctx.save();
  ctx.strokeStyle = morphP < 0.5 ? '#dbeafe' : '#1e293b';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([1200]);
  ctx.lineDashOffset = 1200 * (1 - drawP);
  ctx.beginPath();
  footprintPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  // Wireframe vertical rising blueprint construction guide lines
  if (drawP > 0.35 && morphP < 0.92) {
    const wfP = seg(t, 0.9, 2.5, 'power2.out');
    ctx.globalAlpha = (1 - morphP) * 0.95;
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2.5;
    [
      [-150, -35, 290],
      [0, 50, 340],
      [150, -35, 260],
      [0, -120, 310],
    ].forEach(([gx, gy, gh]) => {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy - gh * wfP);
      ctx.stroke();
    });
  }
  ctx.setLineDash([]);
  ctx.restore();

  // Animated Drafting Pencil sketching along the blueprint lines during Act 1!
  if (t < 2.75) {
    const pIdx = Math.min(3, Math.floor(drawP * 4));
    const localP = (drawP * 4) % 1;
    const px = lerp(footprintPts[pIdx][0], footprintPts[pIdx + 1][0], localP);
    const py = lerp(footprintPts[pIdx][1], footprintPts[pIdx + 1][1], localP);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.65);
    ctx.globalAlpha = 1 - seg(t, 2.35, 2.75, 'power2.out');
    ctx.fillStyle = '#f5b82e';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.5;
    ctx.fillRect(0, -120, 18, 98);
    ctx.strokeRect(0, -120, 18, 98);
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, -22);
    ctx.lineTo(9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // EXTRUDING 3D ISOMETRIC BUILDING VOLUMES (ACT 2 & 3)
  if (extrudeP > 0.01) {
    const baseH = Math.max(4, 34 * extrudeP);
    // Landscaped travertine podium base
    drawIsoBox(ctx, 0, 130, 250, 250, baseH, {
      top: '#d6e3d4',
      left: '#b8c7b6',
      right: '#8fa38d',
      stroke: '#1c1917',
    });

    // Main Limestone Architectural Tower rising smoothly
    const mainH = Math.max(6, 290 * seg(t, 2.7, 4.9, 'power3.out'));
    drawIsoBox(ctx, -32, 65, 165, 145, mainH, {
      top: '#fffaf0',
      left: '#e8dec9',
      right: '#cbbca4',
      stroke: '#1c1917',
    });

    // Secondary Terracotta Accent Wing rising staggered
    const wingH = Math.max(6, 175 * seg(t, 3.2, 5.2, 'back.out(1.5)'));
    drawIsoBox(ctx, 108, 128, 122, 118, wingH, {
      top: '#f0876b',
      left: accent,
      right: '#993722',
      stroke: '#1c1917',
    });

    // Crisp Isometric Glass Windows aligned FLUSH along the left downward-sloping isometric facade!
    if (detailP > 0.02) {
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          const wp = seg(t, 4.7 + row * 0.16 + col * 0.08, 5.3 + row * 0.16 + col * 0.08, 'back.out(1.9)');
          if (wp <= 0.01) continue;
          const wx = -142 + col * 40;
          const wy = 112 + col * 23 - row * 56;
          ctx.save();
          ctx.translate(wx, wy);
          ctx.scale(wp, wp);
          ctx.fillStyle = (row + col) % 3 === 0 ? '#fde68a' : '#7dd3fc';
          ctx.strokeStyle = '#1c1917';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(24, 14);
          ctx.lineTo(24, -18);
          ctx.lineTo(0, -32);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Sprouting architectural trees firmly grounded inside the front sage podium diamond
      [
        [-138, 178],
        [-78, 212],
        [44, 248],
      ].forEach(([tx, ty], i) => {
        const tp = seg(t, 5.4 + i * 0.18, 6.2 + i * 0.18, 'back.out(1.9)');
        if (tp <= 0.01) return;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(tp, tp);
        ctx.fillStyle = 'rgba(28,25,23,0.18)';
        ctx.beginPath();
        ctx.ellipse(0, 4, 22, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(-5, -20, 10, 24);
        ctx.fillStyle = i % 2 === 0 ? '#2f6f5e' : '#4d9b77';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, -40, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
  }

  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: morphP < 0.5 ? '#fbf6eb' : '#1c1917',
    fontFamily: '"Instrument Serif", Georgia, serif',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   158. THE PROPERTY HUNT (7s, 30 FPS)
   Playful architectural editorial illustration: rows of colorful illustrated
   houses glide past as a gleaming brass magnifying glass scans, pauses, and
   highlights the single ideal golden property!
============================================================================ */
function renderPropertyHunt(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f6f1e6';
  const accent = content.accentColor || '#d45a38';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.36, vignette: 0.12 });

  // Scroll houses smoothly during search (0 -> 4.3s), then brake smoothly so target house centers!
  const scrollP = seg(t, 0, 4.4, 'power2.out');
  const lockP = seg(t, 4.35, 5.4, 'back.out(1.9)');
  const palettes = [
    { wall: '#dde3e8', roof: '#475569' },
    { wall: '#e8dfd1', roof: '#64748b' },
    { wall: '#dce5df', roof: '#334155' },
    { wall: '#e6ded4', roof: '#52525b' },
  ];

  const drawHouse = (x: number, y: number, w: number, h: number, wall: string, roof: string, hero = false) => {
    ctx.save();
    ctx.translate(x, y);
    if (hero) {
      // Golden highlight radiance behind the discovered dream home!
      ctx.fillStyle = `rgba(242, 184, 75, ${0.28 + lockP * 0.32})`;
      ctx.beginPath();
      ctx.arc(0, -h * 0.45, w * 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = wall;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = hero ? 4.5 : 3;
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.strokeRect(-w / 2, -h, w, h);

    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(-w * 0.62, -h);
    ctx.lineTo(0, -h - w * 0.48);
    ctx.lineTo(w * 0.62, -h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Windows & door
    ctx.fillStyle = hero ? '#f5c65c' : '#94a3b8';
    ctx.fillRect(-w * 0.32, -h * 0.74, w * 0.22, h * 0.24);
    ctx.strokeRect(-w * 0.32, -h * 0.74, w * 0.22, h * 0.24);
    ctx.fillRect(w * 0.1, -h * 0.74, w * 0.22, h * 0.24);
    ctx.strokeRect(w * 0.1, -h * 0.74, w * 0.22, h * 0.24);

    ctx.fillStyle = hero ? '#0f766e' : '#475569';
    ctx.fillRect(-w * 0.12, -h * 0.38, w * 0.24, h * 0.38);
    ctx.strokeRect(-w * 0.12, -h * 0.38, w * 0.24, h * 0.38);
    ctx.restore();
  };

  ctx.save();
  ctx.translate(m.cx, m.cy + 40 * m.scale);
  ctx.scale(m.scale, m.scale);

  // Back row of browsing houses gliding smoothly right-to-left
  const backShift = lerp(420, -180, scrollP);
  for (let i = -3; i <= 5; i++) {
    const hx = i * 210 + backShift;
    const p = palettes[Math.abs(i) % palettes.length];
    ctx.save();
    ctx.globalAlpha = lerp(0.82, 0.38, lockP);
    drawHouse(hx, -95, 118, 108, p.wall, p.roof, false);
    ctx.restore();
  }

  // Front parade row containing THE ONE GOLDEN HERO PROPERTY (index 2 lands dead-center!)
  const frontShift = lerp(-620, 0, scrollP);
  for (let i = -3; i <= 4; i++) {
    const isHero = i === 0;
    const hx = i * 235 + frontShift;
    const p = palettes[Math.abs(i + 1) % palettes.length];
    const heroScale = isHero ? 1 + lockP * 0.16 : 1;
    ctx.save();
    ctx.globalAlpha = isHero ? 1 : lerp(0.95, 0.42, lockP);
    ctx.translate(hx, 215);
    ctx.scale(heroScale, heroScale);
    drawHouse(0, 0, 142, 134, isHero ? '#fffaf0' : p.wall, isHero ? accent : p.roof, isHero);
    ctx.restore();
  }

  // ANIMATED BRASS MAGNIFYING GLASS SCANNING ACROSS HOUSES THEN LOCKING ONTO HERO HOME
  const glassX =
    t < 4.35
      ? Math.sin(t * 2.15) * 320 * (1 - seg(t, 3.6, 4.35, 'power2.inOut'))
      : 0;
  const glassY =
    t < 4.35
      ? lerp(-85, 85, 0.5 + 0.5 * Math.cos(t * 1.65))
      : lerp(90, 118, lockP);

  ctx.save();
  ctx.translate(glassX, glassY);
  // Wooden handle
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 96);
  ctx.lineTo(205, 205);
  ctx.stroke();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4;
  // Translucent lens tint + gleaming brass bezel
  ctx.fillStyle = `rgba(254, 240, 138, ${0.14 + lockP * 0.14})`;
  ctx.beginPath();
  ctx.arc(0, 0, 132, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 141, 0, Math.PI * 2);
  ctx.stroke();
  // Specular glass crescent glint
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 102, Math.PI * 1.12, Math.PI * 1.45);
  ctx.stroke();

  // Golden Verified Key Sparkle popping beside glass on discovery!
  if (lockP > 0.1) {
    ctx.save();
    ctx.translate(128, -112);
    ctx.scale(lockP, lockP);
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.lineTo(-3, 11);
    ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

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
   159. THE CONSTRUCTION SYMPHONY (10s, 30 FPS)
   Animated isometric construction diorama: rotating golden crane hoists
   beams, cement vehicle glides down access road, and a 4-story architectural
   building assembles floor-by-floor into a flourishing finished tower!
============================================================================ */
function renderConstructionSymphony(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#e9eff1';
  const accent = content.accentColor || '#e09f24';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.3, vignette: 0.12 });

  ctx.save();
  ctx.translate(m.cx, m.cy + 145 * m.scale);
  ctx.scale(m.scale, m.scale);

  // Isometric Site Slab & Perimeter Road
  drawIsoBox(ctx, 0, 210, 420, 420, 34, {
    top: '#dce4de',
    left: '#b8c4bc',
    right: '#8d9b92',
    stroke: '#1c242b',
  });

  // Asphalt service lane across foreground-right
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(45, 222);
  ctx.lineTo(395, 20);
  ctx.lineTo(445, 48);
  ctx.lineTo(95, 250);
  ctx.closePath();
  ctx.fill();

  // Animated Mini Delivery Truck driving along the isometric road!
  const truckP = (t * 0.16) % 1;
  const tx = lerp(390, 95, truckP);
  const ty = lerp(22, 195, truckP);
  drawIsoBox(ctx, tx, ty, 44, 28, 28, {
    top: '#fbf5e6',
    left: '#d45d3b',
    right: '#9c3a20',
    stroke: '#1c242b',
  });
  drawIsoBox(ctx, tx - 30, ty + 18, 22, 24, 22, {
    top: accent,
    left: '#b47812',
    right: '#784e09',
    stroke: '#1c242b',
  });

  // 4-STORY ISOMETRIC BUILDING ASSEMBLING FLOOR-BY-FLOOR IN SYNCHRONIZED RHYTHM
  const floors = [
    { start: 0.4, end: 2.0, h: 74, colors: { top: '#faf5eb', left: '#e5dac6', right: '#c4b49a', stroke: '#1c242b' } },
    { start: 2.1, end: 3.7, h: 74, colors: { top: '#e0f2fe', left: '#3a7d8c', right: '#22535e', stroke: '#1c242b' } },
    { start: 3.8, end: 5.4, h: 74, colors: { top: '#faf5eb', left: '#e5dac6', right: '#c4b49a', stroke: '#1c242b' } },
    { start: 5.5, end: 7.2, h: 74, colors: { top: '#f0876b', left: '#d45d3b', right: '#9c3a20', stroke: '#1c242b' } },
  ];

  let currZ = 34;
  floors.forEach(fl => {
    const p = seg(t, fl.start, fl.end, 'back.out(1.5)');
    if (p > 0.01) {
      const dropLift = lerp(180, 0, p);
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.4);
      drawIsoBox(ctx, -40, 125 - currZ - dropLift, 195, 195, fl.h, fl.colors);
      ctx.restore();
    }
    currZ += fl.h;
  });

  // Rooftop Solar & Garden Crown popping cleanly atop the completed building (7.2s - 9.2s)
  const roofP = seg(t, 7.2, 8.6, 'back.out(1.9)');
  if (roofP > 0.01) {
    ctx.save();
    ctx.translate(-40, 125 - currZ);
    ctx.scale(roofP, roofP);
    drawIsoBox(ctx, 0, 0, 130, 130, 24, {
      top: '#4d9b77',
      left: '#2f6f5e',
      right: '#1e4d40',
      stroke: '#1c242b',
    });
    ctx.restore();
  }

  // ROTATING GOLDEN TOWER CRANE SWEEPING & HOISTING BEAMS ON LEFT (Firm Concrete Footing!)
  const craneBoomSwing = Math.sin(t * 1.25) * 0.42;
  const craneBaseX = -275;
  const craneBaseY = 42;
  // Grounded concrete ballast footing pad under tower mast
  drawIsoBox(ctx, craneBaseX, craneBaseY + 26, 62, 62, 24, {
    top: '#94a3b8',
    left: '#64748b',
    right: '#475569',
    stroke: '#1c242b',
  });
  // Vertical mast lattice
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#1c242b';
  ctx.lineWidth = 3.5;
  ctx.fillRect(craneBaseX - 14, craneBaseY - 430, 28, 430);
  ctx.strokeRect(craneBaseX - 14, craneBaseY - 430, 28, 430);

  // Rotating horizontal jib boom + swaying cable & hoisted girder
  const jibLen = 340;
  const jibEndX = craneBaseX + Math.cos(craneBoomSwing - 0.12) * jibLen;
  const jibEndY = craneBaseY - 418 + Math.sin(craneBoomSwing - 0.12) * 85;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(craneBaseX - 95, craneBaseY - 412);
  ctx.lineTo(jibEndX, jibEndY);
  ctx.stroke();
  ctx.strokeStyle = '#1c242b';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Hoist cable & swinging structural steel girder
  const hoistDrop = 85 + Math.sin(t * 2.5) * 35;
  ctx.strokeStyle = '#1c242b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(jibEndX - 45, jibEndY + 6);
  ctx.lineTo(jibEndX - 45, jibEndY + hoistDrop);
  ctx.stroke();
  ctx.fillStyle = '#c84b31';
  ctx.fillRect(jibEndX - 95, jibEndY + hoistDrop, 100, 16);
  ctx.strokeRect(jibEndX - 95, jibEndY + hoistDrop, 100, 16);

  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#1c242b',
    fontFamily: '"Oswald", sans-serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   160. FROM MANUAL TO AUTOMATED (10s, 30 FPS)
   Warm human-centered editorial animation: a character repeatedly stamps &
   sorts paperwork by hand -> surrounding objects lift into a self-running
   orbiting system -> the owner walks over to sketch at a sunlit creative easel!
============================================================================ */
function renderManualToAutomated(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f5efe4';
  const accent = content.accentColor || '#2f6f5e';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.36, vignette: 0.14 });

  const floorY = height * (m.isWide ? 0.82 : 0.8);
  ctx.fillStyle = '#e2d6c3';
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(width, floorY);
  ctx.stroke();

  // Timeline:
  // 0.0 - 4.0s: Manual repetitive stamping at left desk
  // 4.0 - 6.6s: Objects lift into serene orbiting automated system at upper center
  // 6.0 - 8.4s: Character walks smoothly from left desk to right creative studio easel!
  // 8.4 - 10.0s: Owner sketches calmly in sunlit spotlight while automated ring runs effortlessly!
  const autoP = seg(t, 4.0, 6.4, 'power3.inOut');
  const walkP = seg(t, 5.8, 8.2, 'power2.inOut');
  const sketchP = seg(t, 8.2, 9.6, 'power2.out');

  ctx.save();
  ctx.translate(m.cx, floorY);
  ctx.scale(m.scale, m.scale);

  // LEFT: Cluttered Wooden Admin Desk (gradually empties as tasks lift into automation!)
  ctx.fillStyle = '#8b5a34';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.fillRect(-430, -135, 225, 18);
  ctx.strokeRect(-430, -135, 225, 18);
  ctx.fillRect(-410, -117, 14, 117);
  ctx.fillRect(-230, -117, 14, 117);

  // RIGHT: Sunlit Creative Architectural Drafting Easel (glows softly as owner arrives!)
  ctx.save();
  ctx.translate(290, 0);
  if (walkP > 0.3) {
    ctx.fillStyle = `rgba(245, 198, 99, ${walkP * 0.36})`;
    ctx.beginPath();
    ctx.arc(0, -205, 185, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-62, 0);
  ctx.lineTo(-10, -295);
  ctx.moveTo(62, 0);
  ctx.lineTo(10, -295);
  ctx.stroke();
  ctx.fillStyle = '#fffdf8';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.5;
  ctx.fillRect(-92, -268, 184, 144);
  ctx.strokeRect(-92, -268, 184, 144);
  // Creative golden architectural sketch drawing onto easel as owner works!
  if (sketchP > 0.02) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-64, -152);
    ctx.lineTo(-64, -152 - 76 * sketchP);
    ctx.lineTo(-64 + 68 * sketchP, -228);
    ctx.lineTo(4, -152);
    ctx.stroke();
    ctx.strokeStyle = '#d45d3b';
    ctx.beginPath();
    ctx.arc(38, -202, 26 * sketchP, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // BACKGROUND AUTOMATED SYSTEM: Glowing Orbiting Ring of Self-Sorting Business Modules!
  if (autoP > 0.02) {
    ctx.save();
    ctx.translate(-30, -345);
    ctx.globalAlpha = autoP;
    // Soft serene dashed orbital track
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 215, 76, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Central calm core hub
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 36 * autoP, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.lineTo(-3, 10);
    ctx.lineTo(13, -10);
    ctx.stroke();
    ctx.restore();
  }

  // 5 PAPER/TASK OBJECTS: Piled on left desk initially -> lifting smoothly onto the automated orbit!
  const taskColors = ['#fffdf8', '#fef08a', '#bae6fd', '#fda4af', '#bbf7d0'];
  taskColors.forEach((col, i) => {
    const startX = -355 + (i % 3) * 32;
    const startY = -152 - i * 16;
    const angle = (i / taskColors.length) * Math.PI * 2 + t * 1.15;
    const orbitX = -30 + Math.cos(angle) * 215;
    const orbitY = -345 + Math.sin(angle) * 76;

    const px = lerp(startX, orbitX, autoP);
    const py = lerp(startY, orbitY, autoP);

    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = col;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.8;
    drawRoundedRect(ctx, -28, -20, 56, 40, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // THE HUMAN CHARACTER: Stamping frantically at Left -> Walking Right -> Sketching Calmly!
  const charX = lerp(-245, 175, walkP);
  const walkStride = walkP > 0.02 && walkP < 0.98 ? Math.sin(t * 11) : 0;
  const manualStamp = t < 4.2 ? Math.abs(Math.sin(t * 6.5)) : 0;

  ctx.save();
  ctx.translate(charX, 0);
  // Legs
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -96);
  ctx.lineTo(-10 + walkStride * 32, -6);
  ctx.moveTo(10, -96);
  ctx.lineTo(10 - walkStride * 32, -6);
  ctx.stroke();
  // Warm sage sweater torso
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.8;
  drawRoundedRect(ctx, -30, -198, 60, 108, 16);
  ctx.fill();
  ctx.stroke();
  // Expressive Arm: Stamping down on left desk -> sketching smoothly on right easel!
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.beginPath();
  if (walkP < 0.5) {
    ctx.moveTo(-22, -168);
    ctx.lineTo(-86, -155 + manualStamp * 26);
  } else {
    ctx.moveTo(22, -168);
    ctx.lineTo(86, -190 + Math.sin(t * 4) * 12 * sketchP);
  }
  ctx.stroke();
  // Head
  ctx.fillStyle = '#e5b08a';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(0, -230, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(0, -235, 28, Math.PI * 1.05, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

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
   ANIMATED BATCH 2 REGISTRY EXPORT (Templates 156–160: Illustrated Storytelling)
============================================================================ */
export const ANIMATED_BATCH_2: TemplateDefinition[] = [
  {
    id: 'anim-156-business-owners-day',
    name: "The Business Owner's Day",
    category: 'Personal branding',
    tags: ['animated', 'motion', 'panoramic', 'storytelling', 'founder', 'day', 'text-free'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f4ead8', accentColor: '#d45d3b' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f4ead8', '#ece8df', '#e5eef0', '#f3e7de'],
      accentSwatches: ['#d45d3b', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 10,
      fps: 30,
      posterTime: 8.6,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderBusinessOwnersDay,
    },
  },
  {
    id: 'anim-157-blueprint-to-building',
    name: 'From Blueprint to Building',
    category: 'Editorial and magazine-style',
    tags: ['animated', 'motion', 'blueprint', 'architecture', 'construction', 'isometric', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ accentColor: '#d45d3b' }),
    fields: buildAnimatedFields({
      accentSwatches: ['#d45d3b', '#2563eb', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 5.5,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderBlueprintToBuilding,
    },
  },
  {
    id: 'anim-158-property-hunt',
    name: 'The Property Hunt',
    category: 'Conceptual illustrations',
    tags: ['animated', 'motion', 'real-estate', 'housing', 'magnifying-glass', 'search', 'text-free'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f6f1e6', accentColor: '#d45a38' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f6f1e6', '#ebf0ee', '#edf1f5', '#f4ebe4'],
      accentSwatches: ['#d45a38', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 7,
      fps: 30,
      posterTime: 5.6,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderPropertyHunt,
    },
  },
  {
    id: 'anim-159-construction-symphony',
    name: 'The Construction Symphony',
    category: 'Conceptual illustrations',
    tags: ['animated', 'motion', 'construction', 'crane', 'isometric', 'diorama', 'text-free'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#e9eff1', accentColor: '#e09f24' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#e9eff1', '#f2ece1', '#eaedf2', '#ebf0eb'],
      accentSwatches: ['#e09f24', '#d45d3b', '#2563eb', '#0f766e'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 10,
      fps: 30,
      posterTime: 7.4,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderConstructionSymphony,
    },
  },
  {
    id: 'anim-160-manual-to-automated',
    name: 'From Manual to Automated',
    category: 'Problem vs. solution',
    tags: ['animated', 'motion', 'automation', 'human-centered', 'workflow', 'editorial', 'text-free'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({ bgColor: '#f5efe4', accentColor: '#2f6f5e' }),
    fields: buildAnimatedFields({
      bgSwatches: ['#f5efe4', '#eef1f4', '#f4ebe6', '#edf2ee'],
      accentSwatches: ['#2f6f5e', '#1d4ed8', '#c84b31', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 10,
      fps: 30,
      posterTime: 8.6,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderManualToAutomated,
    },
  },
];
