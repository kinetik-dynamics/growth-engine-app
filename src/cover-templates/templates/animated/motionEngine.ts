import gsap from 'gsap';
import type { EditableFieldSchema, TemplateContent, TemplateFormat } from '../types';
import { HAS_BENGALI } from '../../utils/fonts';

type Segmenter = { segment(text: string): Iterable<{ segment: string }> };

/** Letters as they are read. A Bengali letter with its signs and conjuncts stays one piece. */
export function splitLetters(text: string): string[] {
  // The TypeScript library this project targets does not know Intl.Segmenter yet.
  const Segmenter = (Intl as unknown as { Segmenter?: new (locale: string, options: { granularity: 'grapheme' }) => Segmenter })
    .Segmenter;
  if (!Segmenter || !HAS_BENGALI.test(text)) return Array.from(text);
  return Array.from(new Segmenter('bn', { granularity: 'grapheme' }).segment(text), part => part.segment);
}

/* ============================================================================
   DETERMINISTIC GSAP-POWERED MOTION MATH & EASING PRIMITIVES
   Every animated template computes its exact state purely as a function of
   timestamp `t` (seconds), guaranteeing bit-for-bit consistency between live
   preview, scrubbing, poster frames, and 30 FPS MP4 / GIF exports.
============================================================================ */

export type EaseName =
  | 'none'
  | 'power1.out'
  | 'power2.out'
  | 'power2.in'
  | 'power2.inOut'
  | 'power3.out'
  | 'power3.in'
  | 'power3.inOut'
  | 'power4.out'
  | 'power4.inOut'
  | 'back.out(1.5)'
  | 'back.out(1.9)'
  | 'back.inOut(1.5)'
  | 'elastic.out(1, 0.5)'
  | 'expo.out'
  | 'expo.inOut'
  | 'sine.inOut'
  | 'circ.out'
  | 'bounce.out';

const easeCache = new Map<string, (p: number) => number>();

export function getEase(name: EaseName = 'power3.out'): (p: number) => number {
  let fn = easeCache.get(name);
  if (!fn) {
    fn = gsap.parseEase(name) || ((p: number) => p);
    easeCache.set(name, fn);
  }
  return fn;
}

export function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

/**
 * Deterministic timeline segment helper: maps timestamp `t` in `[start, end]`
 * through a GSAP easing function into `[0, 1]`.
 */
export function seg(t: number, start: number, end: number, ease: EaseName = 'power3.out'): number {
  if (end <= start) return t >= end ? 1 : 0;
  const raw = clamp01((t - start) / (end - start));
  return getEase(ease)(raw);
}

/** Smooth bell pulse peaking at 1 when t === center */
export function bell(t: number, center: number, radius: number): number {
  const d = Math.abs(t - center) / Math.max(0.0001, radius);
  if (d >= 1) return 0;
  return 0.5 * (1 + Math.cos(Math.PI * d));
}

/** Seamless looping sine wave (exact integer cycles per `duration`!) */
export function loopSin(t: number, duration: number, cycles = 1, phase = 0): number {
  return Math.sin((t / duration) * Math.PI * 2 * cycles + phase);
}

export function loopCos(t: number, duration: number, cycles = 1, phase = 0): number {
  return Math.cos((t / duration) * Math.PI * 2 * cycles + phase);
}

/* ============================================================================
   CACHED PROCEDURAL PAPER TEXTURES & IMAGE ASSETS (ZERO PER-FRAME ALLOCATION)
============================================================================ */

let lightGrainCanvas: HTMLCanvasElement | null = null;
let darkGrainCanvas: HTMLCanvasElement | null = null;

function createGrainTile(dark: boolean): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 160;
  tile.height = 160;
  const tctx = tile.getContext('2d');
  if (!tctx) return tile;
  const img = tctx.createImageData(160, 160);
  const d = img.data;
  // Deterministic pseudo-random LCG so grain never flickers across frames!
  let seed = dark ? 987654321 : 123456789;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = (seed >>> 24) & 255;
    const v = dark ? (n > 128 ? 255 : 220) : n < 128 ? 25 : 55;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = Math.round(((n % 64) / 64) * 28);
  }
  tctx.putImageData(img, 0, 0);
  return tile;
}

export function drawPaperTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bgColor: string,
  opts?: { dark?: boolean; grainAlpha?: number; vignette?: number }
) {
  const dark = Boolean(opts?.dark);
  const grainAlpha = opts?.grainAlpha ?? 0.38;
  const vignette = opts?.vignette ?? 0.12;

  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  if (vignette > 0) {
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.25,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, dark ? `rgba(0,0,0,${vignette * 1.8})` : `rgba(45,35,24,${vignette})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  if (grainAlpha > 0 && typeof document !== 'undefined') {
    if (dark) {
      if (!darkGrainCanvas) darkGrainCanvas = createGrainTile(true);
    } else {
      if (!lightGrainCanvas) lightGrainCanvas = createGrainTile(false);
    }
    const tile = dark ? darkGrainCanvas : lightGrainCanvas;
    if (tile) {
      const pattern = ctx.createPattern(tile, 'repeat');
      if (pattern) {
        ctx.globalAlpha = grainAlpha;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }
    }
  }
  ctx.restore();
}

const imageCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();

export function getCachedImage(url?: string): HTMLImageElement | null {
  if (!url || !url.trim()) return null;
  const cached = imageCache.get(url);
  if (cached && cached !== 'loading' && cached !== 'error') {
    return cached;
  }
  if (!cached && typeof window !== 'undefined') {
    imageCache.set(url, 'loading');
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => imageCache.set(url, img);
    img.onerror = () => imageCache.set(url, 'error');
    img.src = url;
  }
  return null;
}

/* ============================================================================
   RESPONSIVE STAGE COORDINATE SYSTEM
   Maps any native format (1080x1080, 1080x1350, 1200x628, 1600x900) cleanly
   into a centered editorial coordinate frame while keeping background bleed
   100% edge-to-edge.
============================================================================ */

export interface StageTransform {
  cx: number;
  cy: number;
  scale: number;
  isWide: boolean;
  isTall: boolean;
  padX: number;
  padY: number;
}

export function getStageMetrics(width: number, height: number, format: TemplateFormat): StageTransform {
  const isWide = format === 'landscape' || format === 'blog';
  const isTall = format === 'portrait' || format === 'vertical';
  const scale = Math.min(width / 1000, height / 1000);
  return {
    cx: width * 0.5,
    cy: height * 0.5,
    scale,
    isWide,
    isTall,
    padX: format === 'blog' ? 78 : isWide ? 56 : 58,
    padY: format === 'vertical' ? 260 : format === 'blog' ? 54 : isWide ? 38 : isTall ? 68 : 54,
  };
}

/* ============================================================================
   CANVAS 2D EDITORIAL ARTWORK & OVERLAY DRAWING UTILITIES
============================================================================ */

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Crisp Isometric 3D Extruded Block for Isometric Diorama Animations */
export function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  d: number,
  h: number,
  colors: { top: string; left: string; right: string; stroke?: string }
) {
  const isoX = (x: number, y: number) => cx + (x - y) * 0.866;
  const isoY = (x: number, y: number, z: number) => cy + (x + y) * 0.5 - z;

  const p0 = [isoX(0, 0), isoY(0, 0, h)];
  const p1 = [isoX(w, 0), isoY(w, 0, h)];
  const p2 = [isoX(w, d), isoY(w, d, h)];
  const p3 = [isoX(0, d), isoY(0, d, h)];

  const b1 = [isoX(w, 0), isoY(w, 0, 0)];
  const b2 = [isoX(w, d), isoY(w, d, 0)];
  const b3 = [isoX(0, d), isoY(0, d, 0)];

  ctx.lineJoin = 'round';
  // Left face
  ctx.beginPath();
  ctx.moveTo(p3[0], p3[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.lineTo(b2[0], b2[1]);
  ctx.lineTo(b3[0], b3[1]);
  ctx.closePath();
  ctx.fillStyle = colors.left;
  ctx.fill();
  if (colors.stroke) {
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Right face
  ctx.beginPath();
  ctx.moveTo(p1[0], p1[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.lineTo(b2[0], b2[1]);
  ctx.lineTo(b1[0], b1[1]);
  ctx.closePath();
  ctx.fillStyle = colors.right;
  ctx.fill();
  if (colors.stroke) ctx.stroke();

  // Top face
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.lineTo(p1[0], p1[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.lineTo(p3[0], p3[1]);
  ctx.closePath();
  ctx.fillStyle = colors.top;
  ctx.fill();
  if (colors.stroke) ctx.stroke();
}

/** Mechanical toothed brass/steel gear */
export function drawMechanicalGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  rotationRad: number,
  fill: string,
  holeColor: string,
  strokeColor = '#1c1917'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);

  const toothDepth = Math.max(8, radius * 0.16);
  const outerR = radius + toothDepth;
  const step = (Math.PI * 2) / teeth;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.5;
    const a3 = a0 + step * 0.72;
    if (i === 0) ctx.moveTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
    else ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * radius, Math.sin(a3) * radius);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner cutout spokes
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
  ctx.fillStyle = holeColor;
  ctx.fill();
  ctx.stroke();

  for (let s = 0; s < 3; s++) {
    ctx.save();
    ctx.rotate((s * Math.PI) / 3);
    ctx.fillStyle = fill;
    ctx.fillRect(-radius * 0.66, -radius * 0.09, radius * 1.32, radius * 0.18);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = strokeColor;
  ctx.fill();
  ctx.restore();
}

/**
 * Optional minimal editorial headline overlay (renders NOTHING when blank).
 * Automatically wraps cleanly across max 2 lines and respects aspect ratio margins.
 */
export function drawOptionalHeadline(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  format: TemplateFormat,
  headline?: string,
  opts?: {
    color?: string;
    fontFamily?: string;
    fontWeight?: string;
    align?: 'left' | 'center' | 'right';
    position?: 'top' | 'bottom';
    alpha?: number;
    yOffset?: number;
    scrim?: boolean;
    darkScrim?: boolean;
  }
) {
  if (!headline || !headline.trim()) return;
  const m = getStageMetrics(width, height, format);
  const align = opts?.align || 'left';
  const pos = opts?.position || 'top';
  const color = opts?.color || '#1c1917';
  const fontSize = format === 'blog' ? 62 : m.isWide ? 44 : m.isTall ? 60 : 54;
  const fontFamily = opts?.fontFamily || '"Instrument Serif", Georgia, serif';
  const fontWeight = opts?.fontWeight || '400';

  ctx.save();
  ctx.globalAlpha = opts?.alpha ?? 1;

  if (opts?.scrim) {
    const scrimH = height * (m.isWide ? 0.3 : 0.24);
    const y0 = pos === 'top' ? 0 : height - scrimH;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + scrimH);
    const rgb = opts.darkScrim ? '10,14,22' : '248,244,236';
    if (pos === 'top') {
      g.addColorStop(0, `rgba(${rgb}, 0.78)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
    } else {
      g.addColorStop(0, `rgba(${rgb}, 0)`);
      g.addColorStop(1, `rgba(${rgb}, 0.82)`);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, width, scrimH);
  }

  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';

  const maxW = width - m.padX * 2;
  const words = headline.trim().split(/\s+/);
  const lines: string[] = [];
  let curr = '';
  for (const w of words) {
    const next = curr ? `${curr} ${w}` : w;
    if (ctx.measureText(next).width > maxW && curr) {
      lines.push(curr);
      curr = w;
      if (lines.length === 2) break;
    } else {
      curr = next;
    }
  }
  if (curr && lines.length < 2) lines.push(curr);

  const lineH = fontSize * (HAS_BENGALI.test(headline) ? 1.25 : 1.08);
  const x = align === 'center' ? width / 2 : align === 'right' ? width - m.padX : m.padX;
  const baseY =
    pos === 'top'
      ? m.padY + (opts?.yOffset ?? 0)
      : height - m.padY - lines.length * lineH + (opts?.yOffset ?? 0);

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, baseY + idx * lineH);
  });
  ctx.restore();
}

/** Optional quiet publisher/company logo mark in corner (renders NOTHING unless uploaded) */
export function drawOptionalLogo(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  format: TemplateFormat,
  logoUrl?: string,
  corner: 'bottom-right' | 'top-right' | 'bottom-left' = 'bottom-right'
) {
  const img = getCachedImage(logoUrl);
  if (!img) return;
  const m = getStageMetrics(width, height, format);
  const targetH = m.isWide ? 34 : 40;
  const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetW = Math.min(160, targetH * ratio);
  const finalH = targetW / Math.max(0.1, ratio);

  const x = corner === 'bottom-left' ? m.padX : width - m.padX - targetW;
  const y = corner === 'top-right' ? m.padY : height - m.padY - finalH;

  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.drawImage(img, x, y, targetW, finalH);
  ctx.restore();
}

/* ============================================================================
   SCHEMA BUILDERS FOR ANIMATED TEMPLATES (LIMITED CONTENT CUSTOMIZATION)
============================================================================ */

export function buildAnimatedFields(opts: {
  includeHeadline?: boolean;
  headlineLabel?: string;
  headlinePlaceholder?: string;
  headlineMax?: number;
  bgSwatches?: string[];
  accentSwatches?: string[];
  extraFields?: EditableFieldSchema[];
}): EditableFieldSchema[] {
  const fields: EditableFieldSchema[] = [];

  if (opts.includeHeadline !== false) {
    fields.push({
      key: 'headline',
      label: opts.headlineLabel || 'Optional Short Headline',
      type: 'text',
      group: 'content',
      maxLength: opts.headlineMax ?? 42,
      placeholder: opts.headlinePlaceholder || 'Leave blank for pure visual storytelling',
    });
  }

  if (opts.extraFields) {
    fields.push(...opts.extraFields);
  }

  fields.push({
    key: 'logoUrl',
    label: 'Optional Company Logo',
    type: 'image',
    group: 'media',
  });

  if (opts.bgSwatches && opts.bgSwatches.length > 0) {
    fields.push({
      key: 'bgColor',
      label: 'Canvas Paper / Ground',
      type: 'color',
      group: 'style',
      swatches: opts.bgSwatches,
    });
  }

  if (opts.accentSwatches && opts.accentSwatches.length > 0) {
    fields.push({
      key: 'accentColor',
      label: 'Motion Accent Ink',
      type: 'color',
      group: 'style',
      swatches: opts.accentSwatches,
    });
  }

  return fields;
}

export function animatedDefaults(overrides: TemplateContent): TemplateContent {
  return {
    headline: '',
    logoUrl: '',
    ...overrides,
  };
}
