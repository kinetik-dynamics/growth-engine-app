import * as THREE from 'three';
import type { AnimationFrameState, TemplateDefinition } from '../types';
import { AnimatedComponentStub } from './batch1';
import {
  animatedDefaults,
  buildAnimatedFields,
  drawMechanicalGear,
  drawOptionalHeadline,
  drawOptionalLogo,
  drawPaperTexture,
  drawRoundedRect,
  getStageMetrics,
  lerp,
  seg,
} from './motionEngine';
import { disposeThreeScene, renderThreeToCanvas2D } from './threeBridge';

function parseNum(raw: string | undefined, fallback: number): number {
  const n = parseFloat((raw || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

/* ============================================================================
   166. GROWING SKYLINE (7s, 30 FPS)
   Architectural infographic: 4 distinct miniature illustrated buildings rise
   from a sunlit horizon proportionally to 4 editable numerical values with
   glowing windows and counting spire labels.
============================================================================ */
function renderGrowingSkyline(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f2eadc';
  const accent = content.accentColor || '#c8553d';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.34, vignette: 0.12 });

  // Warm sun rising behind the growing skyline
  const sunP = seg(t, 0.2, 3.2, 'power2.out');
  ctx.fillStyle = `rgba(245, 198, 108, ${0.48 * sunP})`;
  ctx.beginPath();
  ctx.arc(width * 0.78, height * 0.28, 130 * m.scale * sunP, 0, Math.PI * 2);
  ctx.fill();

  const groundY = height * (m.isWide ? 0.82 : 0.8);
  ctx.fillStyle = '#d9cbb4';
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();

  const entries = [
    { label: content.label1 ?? 'Q1', val: parseNum(content.val1, 28), color: '#475569', roof: 'flat' },
    { label: content.label2 ?? 'Q2', val: parseNum(content.val2, 54), color: '#2a7b76', roof: 'step' },
    { label: content.label3 ?? 'Q3', val: parseNum(content.val3, 82), color: '#1e3a5f', roof: 'dome' },
    { label: content.label4 || 'Q4', val: parseNum(content.val4, 118), color: accent, roof: 'spire' },
  ];
  const maxVal = Math.max(1, ...entries.map(e => e.val));
  const unitSuffix = content.unit || '';

  const maxBldgH = height * (m.isWide ? 0.52 : 0.48);
  const bldgW = Math.min(132 * m.scale, (width * 0.66) / 4);
  const totalSpan = bldgW * 4 + bldgW * 0.45 * 3;
  const startX = width * 0.5 - totalSpan * 0.5;

  entries.forEach((item, idx) => {
    const riseP = seg(t, 0.35 + idx * 0.42, 2.55 + idx * 0.42, 'back.out(1.5)');
    const targetH = Math.max(48 * m.scale, (item.val / maxVal) * maxBldgH);
    const currH = targetH * Math.max(0.01, riseP);
    const x = startX + idx * (bldgW * 1.45);
    const topY = groundY - currH;

    ctx.save();
    // Building shadow
    ctx.fillStyle = 'rgba(28,25,23,0.1)';
    ctx.fillRect(x + 12 * m.scale, topY + 8, bldgW, currH);

    // Main architectural building body
    ctx.fillStyle = item.color;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3;
    ctx.fillRect(x, topY, bldgW, currH);
    ctx.strokeRect(x, topY, bldgW, currH);

    // Architectural Crown (unique silhouette per tower!)
    if (riseP > 0.3) {
      if (item.roof === 'step') {
        ctx.fillRect(x + bldgW * 0.16, topY - 22 * m.scale, bldgW * 0.68, 22 * m.scale);
        ctx.strokeRect(x + bldgW * 0.16, topY - 22 * m.scale, bldgW * 0.68, 22 * m.scale);
      } else if (item.roof === 'dome') {
        ctx.beginPath();
        ctx.arc(x + bldgW / 2, topY, bldgW * 0.34, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.roof === 'spire') {
        ctx.beginPath();
        ctx.moveTo(x + bldgW * 0.2, topY);
        ctx.lineTo(x + bldgW * 0.5, topY - 46 * m.scale);
        ctx.lineTo(x + bldgW * 0.8, topY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Lit architectural miniature windows blinking on floor-by-floor!
    const rows = Math.max(1, Math.floor((currH - 28 * m.scale) / (30 * m.scale)));
    for (let r = 0; r < rows; r++) {
      const litP = seg(t, 1.3 + idx * 0.35 + r * 0.08, 1.7 + idx * 0.35 + r * 0.08, 'power2.out');
      if (litP <= 0.01) continue;
      const wy = groundY - 28 * m.scale - r * 30 * m.scale;
      ctx.fillStyle = `rgba(254, 243, 199, ${0.88 * litP})`;
      ctx.fillRect(x + bldgW * 0.18, wy, bldgW * 0.24, 15 * m.scale);
      ctx.fillRect(x + bldgW * 0.58, wy, bldgW * 0.24, 15 * m.scale);
    }

    // Animated Counting Number hovering cleanly above spire
    const countVal = Math.round(item.val * seg(t, 0.35 + idx * 0.42, 2.8 + idx * 0.42, 'power3.out'));
    const labelY = topY - (item.roof === 'spire' ? 62 : item.roof === 'dome' ? 50 : 34) * m.scale;
    ctx.font = `800 ${Math.max(24, 34 * m.scale)}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = idx === 3 ? accent : '#1c1917';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${countVal}${unitSuffix}`, x + bldgW / 2, labelY);

    // Street-level building plaque label below ground line
    ctx.font = `700 ${Math.max(18, 24 * m.scale)}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#44403c';
    ctx.textBaseline = 'top';
    ctx.fillText(item.label, x + bldgW / 2, groundY + 18 * m.scale);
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
   167. FILLING THE PERCENTAGE (6s, 30 FPS — TRUE THREE.JS 3D LIQUID GLASS)
   Premium 3D studio glass vessel fills smoothly with luminous colored liquid
   to the exact editable percentage while a bold editorial numeral counts up!
============================================================================ */
function renderFillingPercentage(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#ece7df';
  const accent = content.accentColor || '#0f766e';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.24, vignette: 0.14 });

  const targetPct = Math.max(5, Math.min(100, parseNum(content.percentage, 84)));
  const fillP = seg(t, 0.45, 4.15, 'power3.inOut');
  const currentPct = targetPct * fillP;

  // Render studio-lit 3D transparent glass sculpture filling with luminous liquid!
  const ok3D = renderThreeToCanvas2D(ctx, width, height, (renderer, w, h) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
    const orbit = lerp(-0.18, 0.22, seg(t, 0, 6, 'sine.inOut'));
    camera.position.set(Math.sin(orbit) * 9.8 + (m.isWide ? -1.4 : 0), 3.4, Math.cos(orbit) * 9.8);
    camera.lookAt(m.isWide ? -1.4 : 0, 0.3, 0);

    scene.add(new THREE.HemisphereLight('#ffffff', '#b8b0a4', 1.3));
    const key = new THREE.DirectionalLight('#fff5e6', 1.8);
    key.position.set(6, 10, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#93c5fd', 0.9);
    rim.position.set(-7, 6, -5);
    scene.add(rim);

    // Warm travertine studio plinth
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.55, 0.48, 48),
      new THREE.MeshStandardMaterial({ color: '#d8cfc0', roughness: 0.72, metalness: 0.05 })
    );
    plinth.position.set(0, -1.95, 0);
    scene.add(plinth);

    // Inner rising colored liquid column with gentle surface shimmer wobble!
    const maxLiqH = 3.25;
    const liqH = Math.max(0.06, (currentPct / 100) * maxLiqH);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: accent,
      roughness: 0.14,
      metalness: 0.05,
      transmission: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, liqH, 48), liquidMat);
    liquid.position.set(0, -1.65 + liqH / 2, 0);
    liquid.rotation.z = Math.sin(t * 5.2) * 0.03 * (1 - seg(t, 4.1, 5.2, 'power2.out'));
    scene.add(liquid);

    // Meniscus top surface highlight disc
    const meniscus = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.36, 0.04, 48),
      new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, roughness: 0.1 })
    );
    meniscus.position.set(0, -1.65 + liqH, 0);
    scene.add(meniscus);

    // Outer transparent crystal glass vessel shell
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.06,
      metalness: 0.0,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const outerGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 3.65, 48, 1, true), glassMat);
    outerGlass.position.set(0, 0.12, 0);
    scene.add(outerGlass);

    // Crisp rim ring atop glass cylinder
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.055, 16, 64),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.12, metalness: 0.35 })
    );
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.set(0, 1.94, 0);
    scene.add(rimRing);

    renderer.setClearColor(0x000000, 0);
    renderer.render(scene, camera);
    disposeThreeScene(scene);
  });

  if (!ok3D) {
    // Clean 2D fallback glass beaker
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, m.cx - 120, m.cy - 180, 240, 360, 24);
    ctx.stroke();
    ctx.fillStyle = accent;
    const fh = 340 * (currentPct / 100);
    drawRoundedRect(ctx, m.cx - 110, m.cy + 170 - fh, 220, fh, 16);
    ctx.fill();
  }

  // BOLD EDITORIAL COUNTING PERCENTAGE DISPLAY
  const statX = m.isWide ? width * 0.68 : width * 0.5;
  const statY = m.isWide ? height * 0.46 : height * 0.125;
  ctx.save();
  ctx.font = `900 ${Math.max(80, (m.isWide ? 148 : 124) * m.scale)}px "Anton", sans-serif`;
  ctx.fillStyle = '#18181b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.round(currentPct)}%`, statX, statY);

  if (content.metricLabel && content.metricLabel.trim()) {
    ctx.font = `700 ${Math.max(18, 25 * m.scale)}px "DM Sans", sans-serif`;
    ctx.fillStyle = accent;
    ctx.fillText(content.metricLabel.trim().toUpperCase(), statX, statY + (m.isWide ? 92 : 70) * m.scale);
  }
  ctx.restore();

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#18181b',
    fontFamily: '"Instrument Serif", Georgia, serif',
    align: 'left',
    position: 'bottom',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl, 'top-right');
}

/* ============================================================================
   168. THE RESOURCE ALLOCATION (7s, 30 FPS)
   Colorful editorial pictogram illustration: 20 illustrated golden tokens
   dynamically separate along curved arcs into 3 color-coded trays according
   to 3 editable proportions!
============================================================================ */
function renderResourceAllocation(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f6f1e6';
  const accent = content.accentColor || '#c8553d';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.36, vignette: 0.12 });

  const v1 = parseNum(content.val1, 55);
  const v2 = parseNum(content.val2, 30);
  const v3 = parseNum(content.val3, 15);
  const totalV = Math.max(1, v1 + v2 + v3);
  const totalTokens = 20;
  const c1 = Math.max(1, Math.round((v1 / totalV) * totalTokens));
  const c2 = Math.max(1, Math.round((v2 / totalV) * totalTokens));
  const c3 = Math.max(0, totalTokens - c1 - c2);

  const groups = [
    { label: content.label1 ?? 'Growth', pct: Math.round((v1 / totalV) * 100), count: c1, color: accent },
    { label: content.label2 ?? 'Operations', pct: Math.round((v2 / totalV) * 100), count: c2, color: '#2a7b76' },
    { label: content.label3 ?? 'Reserve', pct: Math.round((v3 / totalV) * 100), count: c3, color: '#d99b26' },
  ];

  const colW = Math.min(265 * m.scale, (width * 0.84) / 3);
  const gap = 24 * m.scale;
  const rowW = colW * 3 + gap * 2;
  const startX = width * 0.5 - rowW * 0.5;
  const trayTop = height * (m.isWide ? 0.36 : 0.42);
  const trayH = height * (m.isWide ? 0.46 : 0.42);

  // Subtle Tray Frames fading in cleanly before tokens arrive
  const trayP = seg(t, 0.9, 1.9, 'power2.out');
  groups.forEach((g, gi) => {
    const tx = startX + gi * (colW + gap);
    ctx.save();
    ctx.globalAlpha = trayP;
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, tx, trayTop, colW, trayH, 14 * m.scale);
    ctx.fill();
    ctx.stroke();

    // Colored header bar
    ctx.fillStyle = g.color;
    drawRoundedRect(ctx, tx, trayTop, colW, 14 * m.scale, 8 * m.scale);
    ctx.fill();

    // Percentage & Group Name revealing as tokens land!
    const textP = seg(t, 3.6 + gi * 0.25, 4.6 + gi * 0.25, 'power3.out');
    ctx.globalAlpha = textP;
    ctx.fillStyle = g.color;
    ctx.font = `900 ${Math.max(30, 44 * m.scale)}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${Math.round(g.pct * textP)}%`, tx + colW / 2, trayTop - 16 * m.scale);

    ctx.fillStyle = '#1c1917';
    ctx.font = `700 ${Math.max(16, 22 * m.scale)}px "DM Sans", sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillText(g.label, tx + colW / 2, trayTop + trayH + 14 * m.scale);
    ctx.restore();
  });

  // 20 ILLUSTRATED EDITORIAL TOKENS: Clustered at center -> Flying gracefully into their 3 trays!
  let globalIdx = 0;
  groups.forEach((g, gi) => {
    const tx = startX + gi * (colW + gap);
    const colsPerTray = 3;
    for (let k = 0; k < g.count; k++) {
      const idx = globalIdx++;
      // Initial circular cluster near upper-center
      const a0 = (idx / totalTokens) * Math.PI * 2;
      const r0 = (42 + (idx % 3) * 34) * m.scale;
      const sx = width * 0.5 + Math.cos(a0) * r0;
      const sy = height * 0.28 + Math.sin(a0) * r0 * 0.65;

      // Target neatly gridded position inside tray
      const col = k % colsPerTray;
      const row = Math.floor(k / colsPerTray);
      const cellX = tx + colW * (0.24 + col * 0.26);
      const cellY = trayTop + trayH - (40 + row * 48) * m.scale;

      const delay = 1.2 + idx * 0.1;
      const flyP = seg(t, delay, delay + 1.35, 'power3.inOut');
      const arcLift = Math.sin(flyP * Math.PI) * 95 * m.scale;

      const x = lerp(sx, cellX, flyP);
      const y = lerp(sy, cellY, flyP) - arcLift;
      const tokenR = Math.max(12, 18 * m.scale);

      ctx.save();
      ctx.translate(x, y);
      // Tactile illustrated coin / token disc with inner rim
      ctx.fillStyle = g.color;
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, tokenR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-tokenR * 0.26, -tokenR * 0.26, tokenR * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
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
   169. RACING COMPARISON (8s, 30 FPS)
   Retro racing poster-inspired motion graphics: two contrasting sleek racers
   accelerate along parallel tracks proportionally to two editable values!
============================================================================ */
function renderRacingComparison(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f3ece0';
  const accent = content.accentColor || '#d63f2e';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.38, vignette: 0.14 });

  const valA = parseNum(content.valueA, 42);
  const valB = parseNum(content.valueB, 96);
  const maxVal = Math.max(1, valA, valB);
  const unit = content.unit || '';

  const trackLeft = m.padX * 1.1;
  const trackRight = width - m.padX * 1.15;
  const trackLen = trackRight - trackLeft;
  const laneH = Math.min(138 * m.scale, height * 0.22);
  const lane1Y = height * 0.44 - laneH * 0.6;
  const lane2Y = height * 0.62 + laneH * 0.1;

  // Checkered Finish Line Stripe on Right
  const sq = Math.max(10, 14 * m.scale);
  ctx.save();
  for (let row = 0; row < Math.ceil((lane2Y + laneH - lane1Y + 24) / sq); row++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#18181b' : '#ffffff';
      ctx.fillRect(trackRight - sq * 2 + col * sq, lane1Y - 12 + row * sq, sq, sq);
    }
  }
  ctx.restore();

  const lanes = [
    {
      y: lane1Y,
      val: valA,
      label: content.labelA ?? 'LEGACY PROCESS',
      body: '#2b4c6f',
      stripe: '#93c5fd',
      raceEnd: 5.4,
    },
    {
      y: lane2Y,
      val: valB,
      label: content.labelB ?? 'AUTOMATED ENGINE',
      body: accent,
      stripe: '#fde047',
      raceEnd: 5.0,
    },
  ];

  lanes.forEach((lane, idx) => {
    const p = seg(t, 0.75, lane.raceEnd, 'power3.inOut');
    const ratio = lane.val / maxVal;
    const carW = 104 * m.scale;
    const usableLen = trackLen - carW - sq * 2.5;
    const currDist = usableLen * ratio * p;
    const carX = trackLeft + currDist;
    const cy = lane.y + laneH * 0.5;

    // Parallel Vintage Track Lane
    ctx.save();
    ctx.fillStyle = idx === 0 ? '#e3dbd0' : '#eadfd2';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, trackLeft, lane.y, trackLen, laneH, 10 * m.scale);
    ctx.fill();
    ctx.stroke();

    // Dashed centerline racing stripe
    ctx.strokeStyle = 'rgba(24,24,27,0.22)';
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 16]);
    ctx.beginPath();
    ctx.moveTo(trackLeft + 16, cy);
    ctx.lineTo(trackRight - sq * 2.5, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dynamic Colored Exhaust / Progress Trail behind racer
    ctx.fillStyle = lane.body;
    ctx.globalAlpha = 0.24;
    ctx.fillRect(trackLeft + 4, lane.y + 6, currDist + carW * 0.5, laneH - 12);
    ctx.globalAlpha = 1;

    // Kinetic Speed Lines while actively accelerating!
    if (p > 0.05 && p < 0.96) {
      ctx.strokeStyle = lane.body;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      [-18, 0, 18].forEach((dy, si) => {
        ctx.beginPath();
        ctx.moveTo(carX - (18 + si * 12) * m.scale, cy + dy * m.scale);
        ctx.lineTo(carX - (58 + si * 18) * m.scale, cy + dy * m.scale);
        ctx.stroke();
      });
    }

    // SLEEK VINTAGE GRAND PRIX RACER CAPSULE
    ctx.save();
    ctx.translate(carX + carW * 0.5, cy);
    // Wheels
    ctx.fillStyle = '#18181b';
    drawRoundedRect(ctx, -carW * 0.36, -laneH * 0.34, carW * 0.24, laneH * 0.68, 5);
    ctx.fill();
    drawRoundedRect(ctx, carW * 0.14, -laneH * 0.34, carW * 0.24, laneH * 0.68, 5);
    ctx.fill();
    // Aerodynamic fuselage
    ctx.fillStyle = lane.body;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-carW * 0.48, -laneH * 0.2);
    ctx.lineTo(carW * 0.26, -laneH * 0.24);
    ctx.quadraticCurveTo(carW * 0.55, 0, carW * 0.26, laneH * 0.24);
    ctx.lineTo(-carW * 0.48, laneH * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Racing stripe & cockpit circle
    ctx.fillStyle = lane.stripe;
    ctx.fillRect(-carW * 0.44, -4 * m.scale, carW * 0.84, 8 * m.scale);
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(-carW * 0.08, 0, 14 * m.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Retro Poster Label & Counting Odometer Value above track
    ctx.font = `800 ${Math.max(15, 20 * m.scale)}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#18181b';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(lane.label, trackLeft + 4, lane.y - 10 * m.scale);

    const shownVal = Math.round(lane.val * p);
    ctx.font = `900 ${Math.max(26, 36 * m.scale)}px "Anton", sans-serif`;
    ctx.fillStyle = lane.body;
    ctx.textAlign = 'right';
    ctx.fillText(`${shownVal}${unit}`, trackRight - sq * 2.8, lane.y - 8 * m.scale);

    ctx.restore();
  });

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#18181b',
    fontFamily: '"Oswald", sans-serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   170. THE TIME SAVED (8s, 30 FPS)
   Detailed mechanical horological illustration on obsidian navy: interlocking
   brass gears spin smoothly while surrounding repetitive task slips dissolve
   away, revealing an editable time-saving statistic!
============================================================================ */
function renderTimeSaved(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#101724';
  const brass = content.accentColor || '#e2b04a';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { dark: true, grainAlpha: 0.24, vignette: 0.18 });

  const clockX = m.isWide ? width * 0.34 : width * 0.5;
  const clockY = m.isWide ? height * 0.52 : height * 0.42;

  ctx.save();
  ctx.translate(clockX, clockY);
  ctx.scale(m.scale, m.scale);

  // Interlocking Spinning Brass & Steel Horological Gears!
  const spin = t * 0.85;
  drawMechanicalGear(ctx, -155, -135, 92, 16, spin, '#475569', bg, '#94a3b8');
  drawMechanicalGear(ctx, 165, 130, 108, 18, -spin * 0.88, brass, bg, '#fef3c7');
  drawMechanicalGear(ctx, 155, -145, 68, 12, spin * 1.32, '#b4822e', bg, '#fef3c7');

  // Oversized Ornate Pocket-Clock Dial Ring
  ctx.fillStyle = '#172133';
  ctx.strokeStyle = brass;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 0, 215, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clock tick markers
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = i % 3 === 0 ? '#fef3c7' : 'rgba(254,243,199,0.45)';
    ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 168, Math.sin(a) * 168);
    ctx.lineTo(Math.cos(a) * 194, Math.sin(a) * 194);
    ctx.stroke();
  }

  // Sweeping Reclaimed-Time Arc glowing inside the clock face!
  const arcP = seg(t, 0.8, 5.2, 'power2.inOut');
  ctx.strokeStyle = brass;
  ctx.lineWidth = 18;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.arc(0, 0, 135, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.45 * arcP);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Rotating Clock Hands
  const minuteAngle = -Math.PI / 2 + t * 2.2;
  const hourAngle = -Math.PI / 2 + t * 0.42;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourAngle) * 104, Math.sin(hourAngle) * 104);
  ctx.stroke();
  ctx.strokeStyle = '#e0533c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minuteAngle) * 152, Math.sin(minuteAngle) * 152);
  ctx.stroke();
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  // 6 REPETITIVE TASK SLIPS ORBITING & DISSOLVING INTO GOLDEN SPARKS (0.6s -> 4.8s)!
  for (let i = 0; i < 6; i++) {
    const dissolveStart = 0.8 + i * 0.6;
    const vanishP = seg(t, dissolveStart, dissolveStart + 1.0, 'power3.in');
    if (vanishP >= 0.99) continue;
    const a = (i / 6) * Math.PI * 2 + t * 0.35;
    const dist = lerp(290, 215, vanishP);
    ctx.save();
    ctx.globalAlpha = 1 - vanishP;
    ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist);
    ctx.scale(1 - vanishP * 0.65, 1 - vanishP * 0.65);
    ctx.rotate(a + 0.3);
    ctx.fillStyle = '#fbf7ef';
    ctx.strokeStyle = brass;
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, -32, -22, 64, 44, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.lineTo(18, -6);
    ctx.moveTo(-18, 8);
    ctx.lineTo(8, 8);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // EDITABLE TIME-SAVING STATISTIC REVEAL
  const revealP = seg(t, 4.2, 5.8, 'back.out(1.5)');
  const statX = m.isWide ? width * 0.74 : width * 0.5;
  const statY = m.isWide ? height * 0.48 : height * 0.82;
  const hoursNum = parseNum(content.hoursSaved, 14);
  const unitTxt = content.statUnit ?? 'HRS / WK SAVED';

  if (revealP > 0.01) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, revealP * 1.4);
    ctx.translate(statX, statY);
    ctx.scale(lerp(0.82, 1, revealP), lerp(0.82, 1, revealP));

    const countVal = Math.round(hoursNum * seg(t, 4.2, 6.2, 'power3.out'));
    ctx.font = `900 ${Math.max(74, (m.isWide ? 132 : 118) * m.scale)}px "Anton", sans-serif`;
    ctx.fillStyle = brass;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${countVal}`, 0, -14 * m.scale);

    ctx.font = `700 ${Math.max(18, 25 * m.scale)}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(unitTxt.toUpperCase(), 0, 56 * m.scale);
    ctx.restore();
  }

  drawOptionalHeadline(ctx, width, height, format, content.headline, {
    color: '#fbf6eb',
    fontFamily: '"Playfair Display", Georgia, serif',
    fontWeight: '700',
    align: 'left',
    position: 'top',
  });
  drawOptionalLogo(ctx, width, height, format, content.logoUrl, 'top-right');
}

/* ============================================================================
   ANIMATED BATCH 4 REGISTRY EXPORT (Templates 166–170: Visual Statistics)
============================================================================ */
export const ANIMATED_BATCH_4: TemplateDefinition[] = [
  {
    id: 'anim-166-growing-skyline',
    name: 'Growing Skyline',
    category: 'Statistics and research',
    tags: ['animated', 'statistics', 'infographic', 'skyline', 'buildings', 'data', 'motion'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      headline: '',
      label1: 'Q1',
      val1: '28',
      label2: 'Q2',
      val2: '54',
      label3: 'Q3',
      val3: '82',
      label4: 'Q4',
      val4: '118',
      unit: '%',
      bgColor: '#f2eadc',
      accentColor: '#c8553d',
    }),
    fields: buildAnimatedFields({
      extraFields: [
        { key: 'label1', label: 'Tower 1 Label', type: 'text', group: 'metrics', maxLength: 10 },
        { key: 'val1', label: 'Tower 1 Value', type: 'stat', group: 'metrics', maxLength: 6 },
        { key: 'label2', label: 'Tower 2 Label', type: 'text', group: 'metrics', maxLength: 10 },
        { key: 'val2', label: 'Tower 2 Value', type: 'stat', group: 'metrics', maxLength: 6 },
        { key: 'label3', label: 'Tower 3 Label', type: 'text', group: 'metrics', maxLength: 10 },
        { key: 'val3', label: 'Tower 3 Value', type: 'stat', group: 'metrics', maxLength: 6 },
        { key: 'label4', label: 'Tower 4 Label', type: 'text', group: 'metrics', maxLength: 10 },
        { key: 'val4', label: 'Tower 4 Value', type: 'stat', group: 'metrics', maxLength: 6 },
        { key: 'unit', label: 'Unit Suffix (e.g. %, k, M)', type: 'text', group: 'metrics', maxLength: 4 },
      ],
      bgSwatches: ['#f2eadc', '#e9eef2', '#edf1eb', '#f5eae3'],
      accentSwatches: ['#c8553d', '#1d4ed8', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 7,
      fps: 30,
      posterTime: 5.5,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderGrowingSkyline,
    },
  },
  {
    id: 'anim-167-filling-percentage',
    name: 'Filling the Percentage',
    category: 'Statistics and research',
    tags: ['animated', 'statistics', '3d', 'threejs', 'glass', 'liquid', 'percentage'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      percentage: '84',
      metricLabel: 'ON-TIME DELIVERY',
      bgColor: '#ece7df',
      accentColor: '#0f766e',
    }),
    fields: buildAnimatedFields({
      extraFields: [
        { key: 'percentage', label: 'Percentage (5–100)', type: 'stat', group: 'metrics', maxLength: 3 },
        { key: 'metricLabel', label: 'Short Metric Label', type: 'text', group: 'metrics', maxLength: 24 },
      ],
      bgSwatches: ['#ece7df', '#e7edf2', '#ebf0eb', '#f4ebe6'],
      accentSwatches: ['#0f766e', '#2563eb', '#c8553d', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 6,
      fps: 30,
      posterTime: 4.5,
      loop: true,
      engine: 'threejs',
      renderFrame: renderFillingPercentage,
    },
  },
  {
    id: 'anim-168-resource-allocation',
    name: 'The Resource Allocation',
    category: 'Statistics and research',
    tags: ['animated', 'statistics', 'pictogram', 'allocation', 'editorial', 'coins'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      label1: 'Growth',
      val1: '55',
      label2: 'Operations',
      val2: '30',
      label3: 'Reserve',
      val3: '15',
      bgColor: '#f6f1e6',
      accentColor: '#c8553d',
    }),
    fields: buildAnimatedFields({
      extraFields: [
        { key: 'label1', label: 'Group 1 Label', type: 'text', group: 'metrics', maxLength: 14 },
        { key: 'val1', label: 'Group 1 Share', type: 'stat', group: 'metrics', maxLength: 4 },
        { key: 'label2', label: 'Group 2 Label', type: 'text', group: 'metrics', maxLength: 14 },
        { key: 'val2', label: 'Group 2 Share', type: 'stat', group: 'metrics', maxLength: 4 },
        { key: 'label3', label: 'Group 3 Label', type: 'text', group: 'metrics', maxLength: 14 },
        { key: 'val3', label: 'Group 3 Share', type: 'stat', group: 'metrics', maxLength: 4 },
      ],
      bgSwatches: ['#f6f1e6', '#ebf0ee', '#edf1f5', '#f5ece8'],
      accentSwatches: ['#c8553d', '#1d4ed8', '#0f766e', '#7c3aed'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 7,
      fps: 30,
      posterTime: 5.5,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderResourceAllocation,
    },
  },
  {
    id: 'anim-169-racing-comparison',
    name: 'Racing Comparison',
    category: 'Statistics and research',
    tags: ['animated', 'statistics', 'comparison', 'retro', 'racing', 'poster'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      labelA: 'MANUAL PROCESS',
      valueA: '42',
      labelB: 'AUTOMATED ENGINE',
      valueB: '96',
      unit: '%',
      bgColor: '#f3ece0',
      accentColor: '#d63f2e',
    }),
    fields: buildAnimatedFields({
      extraFields: [
        { key: 'labelA', label: 'Track 1 Label', type: 'text', group: 'metrics', maxLength: 20 },
        { key: 'valueA', label: 'Track 1 Value', type: 'stat', group: 'metrics', maxLength: 6 },
        { key: 'labelB', label: 'Track 2 Label', type: 'text', group: 'metrics', maxLength: 20 },
        { key: 'valueB', label: 'Track 2 Value', type: 'stat', group: 'metrics', maxLength: 6 },
        { key: 'unit', label: 'Unit Suffix', type: 'text', group: 'metrics', maxLength: 4 },
      ],
      bgSwatches: ['#f3ece0', '#e9eef2', '#f1ebe4', '#ebf0ec'],
      accentSwatches: ['#d63f2e', '#1d4ed8', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 5.6,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderRacingComparison,
    },
  },
  {
    id: 'anim-170-time-saved',
    name: 'The Time Saved',
    category: 'Statistics and research',
    tags: ['animated', 'statistics', 'clock', 'gears', 'time-saved', 'mechanical'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      hoursSaved: '14',
      statUnit: 'HRS / WK SAVED',
      bgColor: '#101724',
      accentColor: '#e2b04a',
    }),
    fields: buildAnimatedFields({
      extraFields: [
        { key: 'hoursSaved', label: 'Time Saved Number', type: 'stat', group: 'metrics', maxLength: 4 },
        { key: 'statUnit', label: 'Time Unit Label', type: 'text', group: 'metrics', maxLength: 20 },
      ],
      bgSwatches: ['#101724', '#17151f', '#0e1d1c', '#1c1917'],
      accentSwatches: ['#e2b04a', '#e07a5f', '#38bdf8', '#34d399'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 6.4,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderTimeSaved,
    },
  },
];
