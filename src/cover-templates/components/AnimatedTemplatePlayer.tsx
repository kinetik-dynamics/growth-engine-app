import React, { useEffect, useMemo, useRef, useState } from 'react';
import { loadCanvasFonts } from '../utils/fonts';
import { Play, Pause, RotateCcw, Repeat } from 'lucide-react';
import {
  FORMAT_SPECS,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';

/* ============================================================================
   LRU-BOUNDED GALLERY POSTER FRAME CACHE
   Caches generated poster data URLs per (templateId + format + contentHash)
   so scrolling through 175 templates renders instantaneously with zero
   idle requestAnimationFrame loops or redundant redraws.
============================================================================ */
const posterFrameCache = new Map<string, string>();
const MAX_POSTER_CACHE = 120;

function getPosterCacheKey(templateId: string, format: TemplateFormat, content: TemplateContent) {
  return `${templateId}::${format}::${JSON.stringify(content)}`;
}

function setCachedPoster(key: string, dataUrl: string) {
  if (posterFrameCache.size >= MAX_POSTER_CACHE) {
    const firstKey = posterFrameCache.keys().next().value;
    if (firstKey) posterFrameCache.delete(firstKey);
  }
  posterFrameCache.set(key, dataUrl);
}

/**
 * Gallery-optimized Animated Template Thumbnail:
 * - Lazy-renders a single static poster frame when near viewport (IntersectionObserver).
 * - Zero background animation loops when idle.
 * - Plays smoothly ONLY when `isHovered` is true AND element is visible in viewport.
 * - Immediately pauses and releases its animation loop when unhovered or off-screen.
 */
export const AnimatedPosterThumbnail: React.FC<{
  template: TemplateDefinition;
  format: TemplateFormat;
  content: TemplateContent;
  isHovered?: boolean;
}> = ({ template, format, content, isHovered = false }) => {
  const anim = template.animation;
  const spec = FORMAT_SPECS[format];
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [inView, setInView] = useState(false);
  const cacheKey = useMemo(
    () => getPosterCacheKey(template.id, format, content),
    [template.id, format, content]
  );
  const [posterUrl, setPosterUrl] = useState<string | null>(() => posterFrameCache.get(cacheKey) || null);

  // Lazy viewport visibility observer — pauses off-screen previews automatically
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: '180px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Generate & cache lightweight poster frame ONCE when scrolled near viewport
  useEffect(() => {
    if (!inView || !anim) return;
    const existing = posterFrameCache.get(cacheKey);
    if (existing) {
      setPosterUrl(existing);
      return;
    }

    let cancelled = false;
    const generate = async () => {
      await loadCanvasFonts(content);
      if (cancelled) return;
      // Render crisp thumbnail poster at 540px long-edge for super low memory footprint
      const longEdge = 540;
      const scale = Math.min(1, longEdge / Math.max(spec.width, spec.height));
      const pw = Math.round(spec.width * scale);
      const ph = Math.round(spec.height * scale);

      const off = document.createElement('canvas');
      off.width = pw;
      off.height = ph;
      const ctx = off.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);
      anim.renderFrame(ctx, {
        format,
        width: spec.width,
        height: spec.height,
        time: anim.posterTime,
        progress: anim.posterTime / Math.max(0.001, anim.duration),
        duration: anim.duration,
        fps: anim.fps,
        content,
      });
      ctx.restore();

      const dataUrl = off.toDataURL('image/png');
      setCachedPoster(cacheKey, dataUrl);
      if (!cancelled) setPosterUrl(dataUrl);
    };

    const timer = window.setTimeout(generate, 16);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [inView, anim, cacheKey, format, spec.width, spec.height, content]);

  // Play ONLY when hovered AND in viewport
  const shouldPlay = Boolean(isHovered && inView && anim);

  useEffect(() => {
    if (!shouldPlay || !anim) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const longEdge = 540;
    const scale = Math.min(1, longEdge / Math.max(spec.width, spec.height));
    const cw = Math.round(spec.width * scale);
    const ch = Math.round(spec.height * scale);
    canvas.width = cw;
    canvas.height = ch;

    let rafId = 0;
    let startTs: number | null = null;
    const dur = anim.duration;

    const tick = (now: number) => {
      if (startTs === null) startTs = now;
      const elapsedSec = (now - startTs) / 1000;
      const t = anim.loop ? elapsedSec % dur : Math.min(dur, elapsedSec);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      ctx.scale(scale, scale);
      anim.renderFrame(ctx, {
        format,
        width: spec.width,
        height: spec.height,
        time: t,
        progress: t / Math.max(0.001, dur),
        duration: dur,
        fps: anim.fps,
        content,
      });
      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [shouldPlay, anim, format, spec.width, spec.height, content]);

  return (
    <div ref={hostRef} className="relative w-full h-full bg-gray-900/5 overflow-hidden">
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={template.name}
          className={`w-full h-full object-cover block transition-opacity duration-150 ${
            shouldPlay ? 'opacity-0' : 'opacity-100'
          }`}
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-[11px] text-gray-400">
          Loading poster…
        </div>
      )}

      {shouldPlay && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover block"
        />
      )}

      {/* Subtle motion indicator chip in top-left corner of animated cards */}
      {anim && (
        <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-950/75 text-white text-[10px] font-medium backdrop-blur-[2px]">
          <Play className="w-2.5 h-2.5 fill-current" />
          <span>{anim.duration}s</span>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   INTERACTIVE REAL-TIME STAGE PLAYER (PREVIEW MODAL & CUSTOMIZER)
   Supports Play/Pause, Restart, Scrubber Timeline, Live Property Updates,
   and automatic pause when off-screen or document hidden.
============================================================================ */

export interface AnimatedStagePlayerProps {
  template: TemplateDefinition;
  format: TemplateFormat;
  content: TemplateContent;
  isPlaying: boolean;
  currentTime: number;
  onTimeChange: (t: number) => void;
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
}

export const AnimatedStagePlayer: React.FC<AnimatedStagePlayerProps> = ({
  template,
  format,
  content,
  isPlaying,
  currentTime,
  onTimeChange,
  onPlayingChange,
  className = '',
}) => {
  const anim = template.animation;
  const spec = FORMAT_SPECS[format];
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [boxSize, setBoxSize] = useState({ w: 480, h: 480 });
  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;

  // Compute contain-fitted pixel box inside available preview stage
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const s = Math.min(rect.width / spec.width, rect.height / spec.height);
      setBoxSize({
        w: Math.max(100, Math.round(spec.width * s)),
        h: Math.max(100, Math.round(spec.height * s)),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spec.width, spec.height]);

  // Deterministic frame draw helper
  const drawAt = useMemo(() => {
    return (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !anim) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(boxSize.w * dpr);
      const targetH = Math.round(boxSize.h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const scaleX = targetW / spec.width;
      const scaleY = targetH / spec.height;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.scale(scaleX, scaleY);
      anim.renderFrame(ctx, {
        format,
        width: spec.width,
        height: spec.height,
        time: t,
        progress: t / Math.max(0.001, anim.duration),
        duration: anim.duration,
        fps: anim.fps,
        content,
      });
      ctx.restore();
    };
  }, [anim, boxSize.w, boxSize.h, spec.width, spec.height, format, content]);

  // Redraw immediately whenever content, format, size, or scrubbed currentTime changes!
  useEffect(() => {
    drawAt(currentTime);
  }, [drawAt, currentTime]);

  // The first frame can be drawn before its fonts are there.
  useEffect(() => {
    let gone = false;
    void loadCanvasFonts(content).then(() => {
      if (!gone) drawAt(timeRef.current);
    });
    return () => {
      gone = true;
    };
  }, [drawAt, content]);

  // Playback loop (pauses cleanly when tab hidden or paused)
  useEffect(() => {
    if (!isPlaying || !anim) return;
    let rafId = 0;
    let lastTs = performance.now();
    const dur = anim.duration;

    const step = (now: number) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(step);
        return;
      }
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      let nextT = timeRef.current + dt;
      if (nextT >= dur) {
        if (anim.loop) {
          nextT = nextT % dur;
        } else {
          nextT = dur;
          timeRef.current = nextT;
          drawAt(nextT);
          onTimeChange(nextT);
          onPlayingChange?.(false);
          return;
        }
      }
      timeRef.current = nextT;
      drawAt(nextT);
      onTimeChange(nextT);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, anim, drawAt, onTimeChange, onPlayingChange]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center ${className}`}
    >
      <div
        style={{
          width: boxSize.w,
          height: boxSize.h,
          boxShadow:
            '0 24px 60px -16px rgba(15, 23, 42, 0.24), 0 4px 16px -4px rgba(15, 23, 42, 0.1)',
        }}
        className="relative overflow-hidden bg-gray-900"
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};

/* ============================================================================
   PREVIEW & SCRUBBING PLAYBACK CONTROLS BAR (NO KEYFRAME EDITING)
============================================================================ */

export const PlaybackControlsBar: React.FC<{
  duration: number;
  fps: number;
  seamlessLoop?: boolean;
  isPlaying: boolean;
  currentTime: number;
  onTogglePlay: () => void;
  onRestart: () => void;
  onScrub: (time: number) => void;
}> = ({
  duration,
  fps,
  seamlessLoop,
  isPlaying,
  currentTime,
  onTogglePlay,
  onRestart,
  onScrub,
}) => {
  const fmtSec = (v: number) => `${v.toFixed(1)}s`;

  return (
    <div className="w-full max-w-[680px] mx-auto bg-white/95 backdrop-blur-xs border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-sm flex items-center gap-3">
      <button
        type="button"
        onClick={onTogglePlay}
        className="w-8 h-8 rounded-lg bg-gray-900 hover:bg-gray-800 text-white flex items-center justify-center shrink-0 transition-colors"
        aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        )}
      </button>

      <button
        type="button"
        onClick={onRestart}
        className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors shrink-0"
        aria-label="Restart animation"
        title="Restart animation"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>

      <div className="flex-1 flex items-center gap-2.5 min-w-0">
        <span className="text-[11px] font-mono tabular-nums text-gray-700 w-9 text-right shrink-0">
          {fmtSec(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.05}
          value={Math.min(duration, Math.max(0, Number.isFinite(currentTime) ? currentTime : 0))}
          onChange={e => {
            const val = parseFloat(e.target.value);
            if (Number.isFinite(val)) onScrub(Math.min(duration, Math.max(0, val)));
          }}
          aria-label="Scrub animation timeline"
          className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <span className="text-[11px] font-mono tabular-nums text-gray-400 w-9 shrink-0">
          {fmtSec(duration)}
        </span>
      </div>

      <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-gray-200 text-[10px] font-medium text-gray-500 shrink-0">
        {seamlessLoop && (
          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
            <Repeat className="w-2.5 h-2.5" /> Loop
          </span>
        )}
        <span className="tabular-nums">{fps} FPS</span>
      </div>
    </div>
  );
};
