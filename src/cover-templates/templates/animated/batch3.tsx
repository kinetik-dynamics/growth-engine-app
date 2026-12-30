import * as THREE from 'three';
import type { AnimationFrameState, TemplateDefinition } from '../types';
import { AnimatedComponentStub } from './batch1';
import {
  animatedDefaults,
  buildAnimatedFields,
  drawOptionalLogo,
  drawPaperTexture,
  drawRoundedRect,
  getStageMetrics,
  lerp,
  seg,
  splitLetters,
} from './motionEngine';
import { HAS_BENGALI } from '../../utils/fonts';
import { disposeThreeScene, renderThreeToCanvas2D } from './threeBridge';

/* ============================================================================
   161. WORDS THAT ASSEMBLE (5s, 30 FPS)
   Bold Swiss International Typographic motion poster: individual letters enter
   from opposite cardinal/diagonal trajectories, rotate cleanly into grid slots,
   and lock with a crisp vermilion Swiss anchor rule.
============================================================================ */
function renderWordsThatAssemble(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#131417';
  const accent = content.accentColor || '#e03e2d';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { dark: true, grainAlpha: 0.24, vignette: 0.16 });

  // Subtle Swiss drafting grid guides snapping in early
  const gridP = seg(t, 0, 1.0, 'power2.out');
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${0.08 * gridP})`;
  ctx.lineWidth = 1.5;
  [0.12, 0.5, 0.88].forEach(fx => {
    ctx.beginPath();
    ctx.moveTo(width * fx, 0);
    ctx.lineTo(width * fx, height * gridP);
    ctx.stroke();
  });
  [0.24, 0.5, 0.76].forEach(fy => {
    ctx.beginPath();
    ctx.moveTo(0, height * fy);
    ctx.lineTo(width * gridP, height * fy);
    ctx.stroke();
  });
  ctx.restore();

  const rawText = (content.headline ?? 'BUILD TO LAST.').trim().toUpperCase();
  const words = rawText.split(/\s+/).filter(Boolean);
  // Distribute nicely into 1-3 Swiss poster rows
  const lines: string[] = [];
  if (words.length <= 2) {
    lines.push(...words);
  } else if (words.length === 3) {
    lines.push(words[0], words[1], words[2]);
  } else {
    const mid = Math.ceil(words.length / 2);
    lines.push(words.slice(0, mid).join(' '), words.slice(mid).join(' '));
  }

  const longest = Math.max(4, ...lines.map(l => l.length));
  const baseFontSize = Math.min(
    (width * 0.78) / (longest * 0.62),
    (height * 0.64) / Math.max(1, lines.length)
  );
  const bengali = HAS_BENGALI.test(rawText);
  let fontSize = Math.max(54, Math.min(m.isWide ? 148 : 196, baseFontSize));
  if (bengali) {
    // The number of letters says little about the width of Bengali text, so it is measured.
    ctx.font = '700 100px "Anton", "Oswald", sans-serif';
    const widest = Math.max(1, ...lines.map(l => ctx.measureText(l).width));
    fontSize = Math.min(m.isWide ? 148 : 196, (width * 0.84 * 100) / widest, (height * 0.64) / lines.length);
  }
  const lineHeight = fontSize * (bengali ? 1.25 : 1.02);
  const totalH = lines.length * lineHeight;
  const startY = height * 0.5 - totalH * 0.5 + fontSize * 0.52;

  ctx.save();
  ctx.font = `700 ${fontSize}px "Anton", "Oswald", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let charGlobalIdx = 0;
  lines.forEach((line, lineIdx) => {
    const chars = splitLetters(line);
    const totalLineW = ctx.measureText(line).width;
    let cursorX = width * 0.5 - totalLineW * 0.5;
    const targetY = startY + lineIdx * lineHeight;

    chars.forEach((ch, cIdx) => {
      const chW = ctx.measureText(ch).width;
      const targetX = cursorX + chW * 0.5;
      cursorX += chW;
      if (ch === ' ') return;

      const idx = charGlobalIdx++;
      const delay = 0.15 + idx * 0.11;
      const p = seg(t, delay, delay + 1.15, 'back.out(1.5)');
      const alpha = seg(t, delay, delay + 0.35, 'power2.out');

      // Deterministic alternating entry vectors (left, top, right, bottom)
      const dir = idx % 4;
      const offX = dir === 0 ? -width * 0.42 : dir === 2 ? width * 0.42 : (idx % 3 - 1) * 120;
      const offY = dir === 1 ? -height * 0.42 : dir === 3 ? height * 0.42 : (idx % 2 === 0 ? -85 : 85);
      const startRot = (dir % 2 === 0 ? -1 : 1) * (0.45 + (idx % 3) * 0.25);

      const x = lerp(targetX + offX, targetX, p);
      const y = lerp(targetY + offY, targetY, p);
      const rot = lerp(startRot, 0, p);

      const isAccentGlyph = lineIdx === lines.length - 1 && cIdx === chars.length - 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = isAccentGlyph ? accent : '#fbf7ef';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  });

  // Crisp Swiss Vermilion Geometric Bar snapping cleanly beneath the assembled statement!
  const barP = seg(t, 2.55, 3.45, 'expo.out');
  if (barP > 0.01) {
    const barW = width * 0.62 * barP;
    const barH = Math.max(10, 16 * m.scale);
    ctx.fillStyle = accent;
    ctx.fillRect(width * 0.5 - barW * 0.5, startY + (lines.length - 1) * lineHeight + fontSize * 0.62, barW, barH);
  }

  ctx.restore();
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   162. THE EXPANDING IDEA (6s, 30 FPS)
   Experimental kinetic typography on warm ivory: a small central seed word
   expands dramatically into monumental full-canvas typography while geometric
   bars, rings, and architectural shapes react dynamically outward!
============================================================================ */
function renderExpandingIdea(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f5efe3';
  const accent = content.accentColor || '#1d4ed8';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.34, vignette: 0.12 });

  // Anticipation dip (0.4 - 0.8s) -> Powerful monumental expansion (0.8 - 3.6s) -> Kinetic resonance hold
  const dip = seg(t, 0.35, 0.75, 'power2.in') * (1 - seg(t, 0.75, 1.05, 'power2.out'));
  const expandP = seg(t, 0.8, 3.55, 'expo.inOut');
  const settleBreath = Math.sin(t * 2.4) * 0.015 * seg(t, 3.6, 4.4, 'power2.out');

  const word = (content.headline ?? 'SCALE').trim().toUpperCase();

  ctx.save();
  ctx.translate(m.cx, m.cy);

  // REACTIVE CONCENTRIC GRAPHIC RINGS & ARCHITECTURAL BARS PUSHED OUTWARD BY THE EXPANDING WORD!
  const ringR1 = lerp(70, Math.min(width, height) * 0.44, expandP);
  const ringR2 = lerp(42, Math.min(width, height) * 0.56, expandP);

  ctx.strokeStyle = accent;
  ctx.lineWidth = lerp(22, 5, expandP) * m.scale;
  ctx.beginPath();
  ctx.arc(0, 0, ringR1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(28,25,23,0.16)';
  ctx.lineWidth = 3 * m.scale;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, ringR2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Four Bold Framing Architectural Corners pushed dynamically toward canvas edges!
  const cornerPushX = lerp(95, width * 0.42, expandP);
  const cornerPushY = lerp(75, height * 0.38, expandP);
  const barLen = lerp(42, 118, expandP) * m.scale;
  const barThick = Math.max(8, 14 * m.scale);

  [
    [-1, -1, '#e0533c'],
    [1, -1, '#e9b949'],
    [-1, 1, '#0f766e'],
    [1, 1, accent],
  ].forEach(([sx, sy, col]) => {
    const cx = (sx as number) * cornerPushX;
    const cy = (sy as number) * cornerPushY;
    ctx.fillStyle = col as string;
    ctx.fillRect(cx - ((sx as number) > 0 ? barLen : 0), cy - barThick / 2, barLen, barThick);
    ctx.fillRect(cx - barThick / 2, cy - ((sy as number) > 0 ? barLen : 0), barThick, barLen);
  });

  // Measure exact rendered width of word at 100px so it NEVER clips left/right edges!
  ctx.font = '900 100px "Syne", "Space Grotesk", sans-serif';
  const refW = Math.max(120, ctx.measureText(word).width);
  const maxFont = Math.min((width * 0.78) * (100 / refW), height * 0.34);

  // Top & Bottom Kinetic Echo Outline Stripes pushed apart vertically (same safe width!)
  const echoDist = lerp(38, height * 0.28, expandP);
  ctx.save();
  ctx.globalAlpha = lerp(0, 0.22, seg(t, 1.4, 3.2, 'power2.out'));
  ctx.font = `900 ${maxFont * 0.92}px "Syne", "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3;
  ctx.strokeText(word, 0, -echoDist);
  ctx.strokeText(word, 0, echoDist);
  ctx.restore();

  // HERO EXPANDING WORD AT CENTER (starts tiny seed -> monumental graphic statement!)
  const currentScale = lerp(0.18 - dip * 0.05, 1.0 + settleBreath, expandP);

  ctx.save();
  ctx.scale(currentScale, currentScale);
  ctx.font = `900 ${maxFont}px "Syne", "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Hard offset editorial poster shadow emerging at full scale
  ctx.fillStyle = accent;
  ctx.fillText(word, lerp(2, 10, expandP), lerp(2, 10, expandP));
  ctx.fillStyle = '#161618';
  ctx.fillText(word, 0, 0);
  ctx.restore();

  ctx.restore();
  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   163. CUTOUT HEADLINES (7s, 30 FPS)
   Analog scrapbook & mixed-media torn-paper motion: textured construction
   paper strips slide, unfold, and reveal individual bold words with jagged
   torn borders, drop shadows & masking tape accents.
============================================================================ */
function renderCutoutHeadlines(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#e4dac9';
  const accent = content.accentColor || '#c9452e';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.48, vignette: 0.16 });

  const rawText = (content.headline ?? 'MAKE IT UNMISTAKABLE.').trim().toUpperCase();
  const rawWords = rawText.split(/\s+/).filter(Boolean).slice(0, 4);
  const words = rawWords.length > 0 ? rawWords : ['MAKE', 'IT', 'BOLD'];

  const paperStyles = [
    { fill: '#182433', text: '#fbf7ef', rot: -0.045 },
    { fill: accent, text: '#fffdf8', rot: 0.035 },
    { fill: '#fbf7ef', text: '#18181b', rot: -0.025 },
    { fill: '#e9b949', text: '#18181b', rot: 0.04 },
  ];

  // Helper to draw a realistic jagged torn-paper polygon strip!
  const drawTornStrip = (w: number, h: number, seed: number) => {
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      const x = lerp(-w / 2, w / 2, i / steps);
      const jag = Math.sin(i * 4.7 + seed) * 4.5;
      ctx.lineTo(x, -h / 2 + jag);
    }
    for (let i = 1; i <= 6; i++) {
      const y = lerp(-h / 2, h / 2, i / 6);
      const jag = Math.cos(i * 5.2 + seed) * 5;
      ctx.lineTo(w / 2 + jag, y);
    }
    for (let i = steps - 1; i >= 0; i--) {
      const x = lerp(-w / 2, w / 2, i / steps);
      const jag = Math.sin(i * 3.9 + seed + 2) * 4.5;
      ctx.lineTo(x, h / 2 + jag);
    }
    for (let i = 5; i >= 1; i--) {
      const y = lerp(-h / 2, h / 2, i / 6);
      const jag = Math.cos(i * 4.3 + seed + 1) * 5;
      ctx.lineTo(-w / 2 + jag, y);
    }
    ctx.closePath();
  };

  // Decorative background newsprint paper collage sheet unfolding behind strips
  const sheetP = seg(t, 0, 1.3, 'power3.out');
  ctx.save();
  ctx.translate(m.cx, m.cy);
  ctx.rotate(lerp(-0.18, -0.05, sheetP));
  ctx.fillStyle = 'rgba(255,253,248,0.68)';
  ctx.shadowColor = 'rgba(28,25,23,0.16)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  drawTornStrip(width * 0.78 * sheetP, height * 0.72 * sheetP, 11);
  ctx.fill();
  ctx.restore();

  const fontSize = Math.max(46, Math.min(m.isWide ? 96 : 124, (height * 0.54) / words.length));
  const rowGap = fontSize * 1.34;
  const startY = m.cy - ((words.length - 1) * rowGap) * 0.5;

  words.forEach((word, idx) => {
    const delay = 0.65 + idx * 0.85;
    const slideP = seg(t, delay, delay + 1.1, 'back.out(1.5)');
    const peelP = seg(t, delay + 0.2, delay + 1.2, 'power3.out');
    if (slideP <= 0.001) return;

    const style = paperStyles[idx % paperStyles.length];
    ctx.save();
    ctx.font = `900 ${fontSize}px "Anton", "Oswald", sans-serif`;
    const textW = ctx.measureText(word).width;
    const stripW = Math.min(width * 0.86, textW + fontSize * 0.95);
    const stripH = fontSize * 1.26;

    const fromX = idx % 2 === 0 ? -width * 0.65 : width * 0.65;
    const cx = lerp(fromX, m.cx + (idx % 2 === 0 ? -24 : 24) * m.scale, slideP);
    const cy = startY + idx * rowGap;
    const rot = lerp(style.rot * 4.5, style.rot, slideP);

    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(1, lerp(0.18, 1, peelP)); // Unfolding crease reveal!

    // Realistic paper drop shadow
    ctx.shadowColor = 'rgba(20, 18, 15, 0.28)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = style.fill;
    drawTornStrip(stripW, stripH, idx * 7 + 3);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Printed bold headline word on torn paper
    ctx.fillStyle = style.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word, 0, fontSize * 0.04);

    // Translucent masking tape piece securing top corner once settled!
    const tapeP = seg(t, delay + 0.85, delay + 1.25, 'power2.out');
    if (tapeP > 0.01) {
      ctx.save();
      ctx.globalAlpha = tapeP * 0.78;
      ctx.translate(idx % 2 === 0 ? -stripW * 0.42 : stripW * 0.42, -stripH * 0.48);
      ctx.rotate(idx % 2 === 0 ? -0.35 : 0.35);
      ctx.fillStyle = '#f2e4c4';
      ctx.fillRect(-38 * m.scale, -12 * m.scale, 76 * m.scale, 24 * m.scale);
      ctx.restore();
    }

    ctx.restore();
  });

  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   164. TYPOGRAPHIC DOMINOES (6s, 30 FPS — TRUE THREE.JS 3D SCULPTURAL TYPE)
   Sculptural 3D studio-lit domino monoliths stand in diagonal perspective,
   triggering a crisp chain reaction that reveals the intended message cleanly!
============================================================================ */
function renderTypographicDominoes(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#e7e2d9';
  const accent = content.accentColor || '#c9452e';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.25, vignette: 0.14 });

  const message = (content.headline ?? 'MOMENTUM COMPOUNDS.').trim().toUpperCase();
  const letters = splitLetters(message.replace(/\s+/g, '')).slice(0, 8);
  const bengali = HAS_BENGALI.test(message);
  const count = Math.max(5, letters.length);

  // Render crisp 3D studio domino slabs falling in staggered chain reaction!
  const ok3D = renderThreeToCanvas2D(ctx, width, height, (renderer, w, h) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
    const camShift = seg(t, 0.5, 5.2, 'sine.inOut');
    camera.position.set(lerp(-3.5, 2.2, camShift), 5.6, lerp(11.5, 10.2, camShift));
    camera.lookAt(0, 0.6, 0);

    const hemi = new THREE.HemisphereLight('#fffdf8', '#b8b0a2', 1.2);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight('#fff4e0', 1.6);
    dir.position.set(7, 12, 8);
    scene.add(dir);

    // Warm sunlit studio tabletop floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ color: '#ddd5c7', roughness: 0.85, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    scene.add(floor);

    const spacing = 1.18;
    const startX = -((count - 1) * spacing) / 2;

    for (let i = 0; i < count; i++) {
      // Staggered domino topple wave from left to right (0.7s -> 3.9s)
      const fallStart = 0.7 + i * 0.34;
      const fallP = seg(t, fallStart, fallStart + 0.78, 'power3.inOut');
      // Last tile lands almost flat; earlier tiles rest cleanly against neighbors (~1.22 rad)
      const maxTilt = i === count - 1 ? 1.44 : 1.16;

      // Paint crisp letter texture onto a tiny offscreen canvas for each 3D domino face!
      const texCanvas = document.createElement('canvas');
      texCanvas.width = 256;
      texCanvas.height = 512;
      const tctx = texCanvas.getContext('2d');
      const isHero = i === count - 1;
      if (tctx) {
        tctx.fillStyle = isHero ? accent : i % 2 === 0 ? '#1c2430' : '#faf6ee';
        tctx.fillRect(0, 0, 256, 512);
        tctx.fillStyle = isHero ? '#fffdf8' : i % 2 === 0 ? '#fbf7ef' : '#1c2430';
        tctx.font = '900 220px "Anton", sans-serif';
        tctx.textAlign = 'center';
        tctx.textBaseline = 'middle';
        // A Bengali conjunct can be wider than the tile.
        tctx.fillText(letters[i] || '•', 128, 260, bengali ? 228 : undefined);
      }
      const tex = new THREE.CanvasTexture(texCanvas);
      const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.08 });
      const sideMat = new THREE.MeshStandardMaterial({
        color: isHero ? '#9c2d1b' : i % 2 === 0 ? '#0f172a' : '#d6ccb8',
        roughness: 0.45,
      });

      const pivot = new THREE.Group();
      pivot.position.set(startX + i * spacing, 0, 0);
      pivot.rotation.z = -fallP * maxTilt;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.75, 1.55), [
        faceMat,
        faceMat,
        sideMat,
        sideMat,
        sideMat,
        sideMat,
      ]);
      slab.position.set(0, 1.375, 0);
      pivot.add(slab);
      scene.add(pivot);
    }

    renderer.setClearColor(0x000000, 0);
    renderer.render(scene, camera);
    disposeThreeScene(scene);
  });

  if (!ok3D) {
    // Graceful 2D fallback if WebGL unavailable
    ctx.fillStyle = '#1c2430';
    ctx.font = `900 ${72 * m.scale}px "Anton", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(message, m.cx, m.cy);
  }

  // Final bold architectural statement emerging cleanly along bottom once chain reaction completes!
  const revealP = seg(t, 3.6, 4.75, 'power3.out');
  if (revealP > 0.01) {
    ctx.save();
    ctx.globalAlpha = revealP;
    const fSize = Math.max(36, Math.min(72, (width * 0.8) / Math.max(8, message.length * 0.56)));
    ctx.font = `900 ${fSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = '#161922';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(message, m.cx, height - m.padY + lerp(28, 0, revealP));
    ctx.restore();
  }

  drawOptionalLogo(ctx, width, height, format, content.logoUrl, 'top-right');
}

/* ============================================================================
   165. THE LIVING QUOTE (8s, 30 FPS)
   Elegant textured cotton paper with realistic cursive fountain-pen reveal,
   live moving brass nib, subtle ink flourish & animated terracotta underline.
============================================================================ */
function renderLivingQuote(ctx: CanvasRenderingContext2D, state: AnimationFrameState) {
  const { width, height, format, time: t, content } = state;
  const bg = content.bgColor || '#f7f1e3';
  const accent = content.accentColor || '#c84b31';
  const m = getStageMetrics(width, height, format);

  drawPaperTexture(ctx, width, height, bg, { grainAlpha: 0.44, vignette: 0.16 });

  // Delicate archival watermark border rule
  ctx.save();
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(m.padX * 0.6, m.padY * 0.6, width - m.padX * 1.2, height - m.padY * 1.2);
  ctx.restore();

  const quote = (content.quote ?? 'Simplicity is the highest form of craft.').trim();
  const author = (content.author || '').trim();

  // Wrap quote cleanly into 2-4 expressive lines
  const fontSize = format === 'blog' ? 78 : m.isWide ? 60 : m.isTall ? 84 : 74;
  ctx.font = `700 ${fontSize}px "Caveat", "Instrument Serif", cursive`;
  const maxW = width - m.padX * 2.4;
  const words = quote.split(/\s+/);
  const lines: string[] = [];
  let curr = '';
  for (const w of words) {
    const next = curr ? `${curr} ${w}` : w;
    if (ctx.measureText(next).width > maxW && curr) {
      lines.push(curr);
      curr = w;
    } else {
      curr = next;
    }
  }
  if (curr) lines.push(curr);

  const lineH = fontSize * 1.18;
  const blockH = lines.length * lineH;
  const startY = height * 0.48 - blockH * 0.5 + fontSize * 0.45;
  const leftX = m.padX * 1.2;

  // Opening ink quotation mark flourishes softly
  const openP = seg(t, 0.05, 0.7, 'back.out(1.5)');
  ctx.save();
  ctx.globalAlpha = openP * 0.32;
  ctx.fillStyle = accent;
  ctx.font = `700 ${fontSize * 2.4}px "Playfair Display", Georgia, serif`;
  ctx.fillText('“', leftX - fontSize * 0.32, startY - fontSize * 0.15);
  ctx.restore();

  // Progressive line-by-line handwriting clip reveal (0.4s -> 5.6s) + live moving fountain pen!
  const writeStart = 0.4;
  const writeEnd = 5.6;
  const totalWriteDur = writeEnd - writeStart;
  const perLineDur = totalWriteDur / Math.max(1, lines.length);

  let activePenX: number | null = null;
  let activePenY: number | null = null;

  ctx.save();
  ctx.font = `700 ${fontSize}px "Caveat", cursive`;
  ctx.fillStyle = '#1b1917';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  lines.forEach((line, idx) => {
    const lStart = writeStart + idx * perLineDur;
    const lEnd = lStart + perLineDur * 0.94;
    const p = seg(t, lStart, lEnd, 'power1.out');
    if (p <= 0.001) return;

    const lineW = ctx.measureText(line).width + 24;
    const y = startY + idx * lineH;

    // Subtle organic vertical ink-wave breathing while writing
    ctx.save();
    ctx.beginPath();
    ctx.rect(leftX - 10, y - lineH * 0.65, lineW * p + 12, lineH * 1.3);
    ctx.clip();
    ctx.fillText(line, leftX, y);
    ctx.restore();

    if (t >= lStart && t <= lEnd) {
      activePenX = leftX + lineW * p;
      activePenY = y + Math.sin(t * 26) * 5;
    }
  });
  ctx.restore();

  // EXPRESSIVE HAND-DRAWN TERRACOTTA DOUBLE UNDERLINE SWEEPING BENEATH LAST LINE (5.6s -> 6.8s)
  const underlineP = seg(t, 5.65, 6.75, 'power3.out');
  if (underlineP > 0.01 && lines.length > 0) {
    ctx.save();
    ctx.font = `700 ${fontSize}px "Caveat", cursive`;
    const lastW = Math.min(maxW, ctx.measureText(lines[lines.length - 1]).width);
    const uy = startY + (lines.length - 1) * lineH + fontSize * 0.44;
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(5, 7 * m.scale);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftX, uy);
    ctx.quadraticCurveTo(leftX + lastW * 0.5 * underlineP, uy - 9, leftX + lastW * underlineP, uy + 3);
    ctx.stroke();

    const subP = seg(t, 6.0, 6.95, 'power3.out');
    if (subP > 0.01) {
      ctx.lineWidth = Math.max(3, 4.5 * m.scale);
      ctx.beginPath();
      ctx.moveTo(leftX + 16, uy + 14);
      ctx.quadraticCurveTo(leftX + lastW * 0.45 * subP, uy + 8, leftX + lastW * 0.78 * subP, uy + 17);
      ctx.stroke();
    }
    ctx.restore();

    if (t >= 5.65 && t <= 6.75) {
      activePenX = leftX + lastW * underlineP;
      activePenY = uy;
    }
  }

  // Optional author attribution fading in gracefully after underline
  if (author) {
    const authP = seg(t, 6.4, 7.3, 'power2.out');
    ctx.save();
    ctx.globalAlpha = authP;
    ctx.font = `600 ${Math.max(20, 26 * m.scale)}px "DM Sans", sans-serif`;
    ctx.fillStyle = '#57534e';
    ctx.textAlign = 'left';
    ctx.fillText(`— ${author}`, leftX, startY + lines.length * lineH + 46 * m.scale);
    ctx.restore();
  }

  // ANIMATED BRASS FOUNTAIN PEN NIB TRACING THE LIVE INK STROKE!
  if (activePenX !== null && activePenY !== null) {
    ctx.save();
    ctx.translate(activePenX, activePenY);
    ctx.rotate(-0.55);
    // Brass nib tip
    ctx.fillStyle = '#d9a441';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, -32);
    ctx.lineTo(-10, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lacquered fountain pen barrel
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, -12, -165, 32, 132, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-12, -52, 32, 10);
    ctx.restore();
  }

  drawOptionalLogo(ctx, width, height, format, content.logoUrl);
}

/* ============================================================================
   ANIMATED BATCH 3 REGISTRY EXPORT (Templates 161–165: Kinetic Typography)
============================================================================ */
export const ANIMATED_BATCH_3: TemplateDefinition[] = [
  {
    id: 'anim-161-words-that-assemble',
    name: 'Words That Assemble',
    category: 'Minimal typography',
    tags: ['animated', 'kinetic-typography', 'swiss', 'poster', 'statement', 'motion'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      headline: 'BUILD TO LAST.',
      bgColor: '#131417',
      accentColor: '#e03e2d',
    }),
    fields: buildAnimatedFields({
      headlineLabel: 'Statement (2–5 words)',
      headlinePlaceholder: 'BUILD TO LAST.',
      headlineMax: 24,
      bgSwatches: ['#131417', '#162133', '#1c1917', '#132620'],
      accentSwatches: ['#e03e2d', '#f5b82e', '#38bdf8', '#34d399'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 5,
      fps: 30,
      posterTime: 3.6,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderWordsThatAssemble,
    },
  },
  {
    id: 'anim-162-expanding-idea',
    name: 'The Expanding Idea',
    category: 'Minimal typography',
    tags: ['animated', 'kinetic-typography', 'experimental', 'scale', 'idea', 'motion'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      headline: 'SCALE',
      bgColor: '#f5efe3',
      accentColor: '#1d4ed8',
    }),
    fields: buildAnimatedFields({
      headlineLabel: 'Focal Word (1–2 words)',
      headlinePlaceholder: 'SCALE',
      headlineMax: 14,
      bgSwatches: ['#f5efe3', '#ebeef2', '#f4ebe6', '#ebf0ec'],
      accentSwatches: ['#1d4ed8', '#c84b31', '#0f766e', '#7c3aed'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 6,
      fps: 30,
      posterTime: 4.0,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderExpandingIdea,
    },
  },
  {
    id: 'anim-163-cutout-headlines',
    name: 'Cutout Headlines',
    category: 'Editorial and magazine-style',
    tags: ['animated', 'kinetic-typography', 'scrapbook', 'paper-cutout', 'mixed-media', 'motion'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      headline: 'MAKE IT UNMISTAKABLE.',
      bgColor: '#e4dac9',
      accentColor: '#c9452e',
    }),
    fields: buildAnimatedFields({
      headlineLabel: 'Headline (2–4 words)',
      headlinePlaceholder: 'MAKE IT UNMISTAKABLE.',
      headlineMax: 30,
      bgSwatches: ['#e4dac9', '#ebe8e0', '#dce4e2', '#e8e0dc'],
      accentSwatches: ['#c9452e', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 7,
      fps: 30,
      posterTime: 4.5,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderCutoutHeadlines,
    },
  },
  {
    id: 'anim-164-typographic-dominoes',
    name: 'Typographic Dominoes',
    category: 'Minimal typography',
    tags: ['animated', 'kinetic-typography', '3d', 'threejs', 'dominoes', 'sculptural', 'motion'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      headline: 'MOMENTUM COMPOUNDS.',
      bgColor: '#e7e2d9',
      accentColor: '#c9452e',
    }),
    fields: buildAnimatedFields({
      headlineLabel: 'Revealed Statement',
      headlinePlaceholder: 'MOMENTUM COMPOUNDS.',
      headlineMax: 26,
      bgSwatches: ['#e7e2d9', '#e4eaee', '#eee6dc', '#e5ebe6'],
      accentSwatches: ['#c9452e', '#1d4ed8', '#0f766e', '#d97706'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 6,
      fps: 30,
      posterTime: 4.6,
      loop: true,
      engine: 'threejs',
      renderFrame: renderTypographicDominoes,
    },
  },
  {
    id: 'anim-165-living-quote',
    name: 'The Living Quote',
    category: 'Quotes and thought leadership',
    tags: ['animated', 'handwriting', 'quote', 'fountain-pen', 'paper', 'thought-leadership'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    templateType: 'animated',
    version: '1.0.0',
    defaultContent: animatedDefaults({
      quote: 'Simplicity is the highest form of craft.',
      author: 'Studio Notes',
      bgColor: '#f7f1e3',
      accentColor: '#c84b31',
    }),
    fields: buildAnimatedFields({
      includeHeadline: false,
      extraFields: [
        {
          key: 'quote',
          label: 'Handwritten Quote',
          type: 'textarea',
          group: 'content',
          maxLength: 72,
          placeholder: 'Simplicity is the highest form of craft.',
        },
        {
          key: 'author',
          label: 'Optional Attribution',
          type: 'text',
          group: 'author',
          maxLength: 32,
          placeholder: 'Leave blank for quote-only',
        },
      ],
      bgSwatches: ['#f7f1e3', '#f2ece1', '#edf0ee', '#f3e9e4'],
      accentSwatches: ['#c84b31', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: AnimatedComponentStub,
    animation: {
      duration: 8,
      fps: 30,
      posterTime: 7.2,
      loop: true,
      engine: 'gsap-canvas',
      renderFrame: renderLivingQuote,
    },
  },
];
