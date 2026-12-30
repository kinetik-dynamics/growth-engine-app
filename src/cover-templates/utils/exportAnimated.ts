import { loadCanvasFonts } from './fonts';
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import {
  FORMAT_SPECS,
  type AnimatedOutputFormat,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';

export interface AnimatedExportProgress {
  phase: 'preparing' | 'rendering' | 'encoding' | 'finalizing';
  percent: number;
  currentFrame: number;
  totalFrames: number;
  label: string;
}

export interface AnimatedExportResult {
  format: AnimatedOutputFormat;
  mimeType: string;
  extension: string;
  blob: Blob;
  url: string;
  posterDataUrl: string;
  width: number;
  height: number;
  duration: number;
  fps: number;
}

/** Render the static PNG poster frame at `animation.posterTime` */
export async function renderAnimatedPosterPng(
  template: TemplateDefinition,
  format: TemplateFormat,
  content: TemplateContent,
  overrideTime?: number
): Promise<string> {
  if (!template.animation) {
    throw new Error('Template does not define an animation renderer.');
  }
  await loadCanvasFonts(content);
  const spec = FORMAT_SPECS[format];
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to acquire 2D canvas context.');

  const t = overrideTime ?? template.animation.posterTime;
  const dur = template.animation.duration;
  template.animation.renderFrame(ctx, {
    format,
    width: spec.width,
    height: spec.height,
    time: t,
    progress: Math.min(1, Math.max(0, t / Math.max(0.001, dur))),
    duration: dur,
    fps: template.animation.fps,
    content,
  });

  return canvas.toDataURL('image/png', 1.0);
}

/** Probe best supported H.264 AVC encoder config via WebCodecs */
async function findSupportedH264Config(width: number, height: number, fps: number) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  // H.264 requires even width/height
  const w = width % 2 === 0 ? width : width - 1;
  const h = height % 2 === 0 ? height : height - 1;
  const codecs = ['avc1.640028', 'avc1.4d002a', 'avc1.420028', 'avc1.42001f'];
  const accelModes: Array<'no-preference' | 'prefer-software'> = [
    'no-preference',
    'prefer-software',
  ];

  for (const hardwareAcceleration of accelModes) {
    for (const codec of codecs) {
      const config: VideoEncoderConfig = {
        codec,
        width: w,
        height: h,
        bitrate: Math.min(8_000_000, Math.round(w * h * 4.2)),
        framerate: fps,
        hardwareAcceleration,
      };
      try {
        const res = await VideoEncoder.isConfigSupported(config);
        if (res.supported) {
          return { config, width: w, height: h };
        }
      } catch {
        // try next codec profile
      }
    }
  }
  return null;
}

const yieldFrame = () => new Promise<void>(resolve => setTimeout(resolve, 0));

/**
 * Deterministic frame-by-frame export engine for Animated Templates.
 * Supports:
 *  - MP4 (H.264 @ 30 FPS, silent) via WebCodecs + mp4-muxer
 *  - Animated GIF (15 FPS quantized LZW loop) via gifenc
 *  - Static PNG poster frame at full native resolution
 */
export async function exportAnimatedTemplate(opts: {
  template: TemplateDefinition;
  format: TemplateFormat;
  content: TemplateContent;
  outputFormat: AnimatedOutputFormat;
  /** The longest side of a GIF. */
  gifEdge?: number;
  signal?: AbortSignal;
  onProgress?: (p: AnimatedExportProgress) => void;
}): Promise<AnimatedExportResult> {
  const { template, format, content, outputFormat, signal, onProgress } = opts;
  const anim = template.animation;
  if (!anim) {
    throw new Error('Selected template is not an animated template.');
  }

  await loadCanvasFonts(content);
  const spec = FORMAT_SPECS[format];
  const duration = anim.duration;

  // Always capture crisp native-resolution PNG poster frame first
  onProgress?.({
    phase: 'preparing',
    percent: 3,
    currentFrame: 0,
    totalFrames: 1,
    label: 'Capturing poster frame...',
  });
  const posterDataUrl = await renderAnimatedPosterPng(template, format, content);

  if (signal?.aborted) {
    throw new DOMException('Export cancelled', 'AbortError');
  }

  // 1. STATIC PNG POSTER FRAME
  if (outputFormat === 'png') {
    const res = await fetch(posterDataUrl);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    onProgress?.({
      phase: 'finalizing',
      percent: 100,
      currentFrame: 1,
      totalFrames: 1,
      label: 'Poster PNG ready',
    });
    return {
      format: 'png',
      mimeType: 'image/png',
      extension: 'png',
      blob,
      url,
      posterDataUrl,
      width: spec.width,
      height: spec.height,
      duration,
      fps: anim.fps,
    };
  }

  // 2. MP4 (H.264 @ 30 FPS, silent, deterministic frame-by-frame!)
  if (outputFormat === 'mp4') {
    const fps = anim.fps || 30;
    const totalFrames = Math.max(1, Math.round(duration * fps));
    const h264 = await findSupportedH264Config(spec.width, spec.height, fps);

    if (!h264) {
      throw new Error(
        'H.264 WebCodecs MP4 encoding is unavailable in this browser environment. Please export as Animated GIF or PNG Poster.'
      );
    }

    const canvas = document.createElement('canvas');
    canvas.width = h264.width;
    canvas.height = h264.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to acquire 2D rendering context.');

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: {
        codec: 'avc',
        width: h264.width,
        height: h264.height,
      },
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });

    let encoderError: Error | null = null;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => {
        muxer.addVideoChunk(chunk, meta);
      },
      error: err => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    encoder.configure(h264.config);

    const frameDurationUs = Math.round(1_000_000 / fps);

    try {
      for (let f = 0; f < totalFrames; f++) {
        if (signal?.aborted) {
          throw new DOMException('Export cancelled', 'AbortError');
        }
        if (encoderError) throw encoderError;

        const t = f / fps;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        anim.renderFrame(ctx, {
          format,
          width: canvas.width,
          height: canvas.height,
          time: t,
          progress: f / totalFrames,
          duration,
          fps,
          content,
        });

        const frame = new VideoFrame(canvas, {
          timestamp: f * frameDurationUs,
          duration: frameDurationUs,
        });

        // Prevent encoder queue backpressure spikes
        while (encoder.encodeQueueSize > 8) {
          if (signal?.aborted) {
            frame.close();
            throw new DOMException('Export cancelled', 'AbortError');
          }
          await yieldFrame();
        }

        encoder.encode(frame, { keyFrame: f % (fps * 2) === 0 });
        frame.close();

        if (f % 4 === 0 || f === totalFrames - 1) {
          const pct = Math.min(94, Math.round(5 + ((f + 1) / totalFrames) * 89));
          onProgress?.({
            phase: 'encoding',
            percent: pct,
            currentFrame: f + 1,
            totalFrames,
            label: `Encoding H.264 MP4 · frame ${f + 1} / ${totalFrames}`,
          });
          await yieldFrame();
        }
      }

      onProgress?.({
        phase: 'finalizing',
        percent: 97,
        currentFrame: totalFrames,
        totalFrames,
        label: 'Muxing MP4 container...',
      });
      await encoder.flush();
      if (encoderError) throw encoderError;
      muxer.finalize();
    } finally {
      try {
        if (encoder.state !== 'closed') encoder.close();
      } catch {
        // ignore close errors
      }
    }

    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    onProgress?.({
      phase: 'finalizing',
      percent: 100,
      currentFrame: totalFrames,
      totalFrames,
      label: 'MP4 ready',
    });

    return {
      format: 'mp4',
      mimeType: 'video/mp4',
      extension: 'mp4',
      blob,
      url,
      posterDataUrl,
      width: h264.width,
      height: h264.height,
      duration,
      fps,
    };
  }

  // 3. ANIMATED GIF (deterministic frame-by-frame via gifenc @ 15 FPS)
  const gifFps = 15;
  const totalFrames = Math.max(1, Math.round(duration * gifFps));
  const maxLongEdge = opts.gifEdge ?? 640;
  const scale = Math.min(1, maxLongEdge / Math.max(spec.width, spec.height));
  const gifW = Math.max(2, Math.round((spec.width * scale) / 2) * 2);
  const gifH = Math.max(2, Math.round((spec.height * scale) / 2) * 2);

  // Render at full logical resolution into a source canvas, then downsample crisply for GIF
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = spec.width;
  srcCanvas.height = spec.height;
  const srcCtx = srcCanvas.getContext('2d');

  const gifCanvas = document.createElement('canvas');
  gifCanvas.width = gifW;
  gifCanvas.height = gifH;
  const gifCtx = gifCanvas.getContext('2d', { willReadFrequently: true });

  if (!srcCtx || !gifCtx) {
    throw new Error('Unable to acquire 2D canvas context for GIF encoding.');
  }

  const gif = GIFEncoder();
  const delayMs = Math.round(1000 / gifFps);

  for (let f = 0; f < totalFrames; f++) {
    if (signal?.aborted) {
      throw new DOMException('Export cancelled', 'AbortError');
    }
    const t = f / gifFps;
    srcCtx.clearRect(0, 0, spec.width, spec.height);
    anim.renderFrame(srcCtx, {
      format,
      width: spec.width,
      height: spec.height,
      time: t,
      progress: f / totalFrames,
      duration,
      fps: gifFps,
      content,
    });

    gifCtx.clearRect(0, 0, gifW, gifH);
    gifCtx.drawImage(srcCanvas, 0, 0, gifW, gifH);
    const { data } = gifCtx.getImageData(0, 0, gifW, gifH);
    const palette = quantize(data, 192);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, gifW, gifH, {
      palette,
      delay: delayMs,
      repeat: anim.loop ? 0 : -1,
    });

    if (f % 3 === 0 || f === totalFrames - 1) {
      const pct = Math.min(96, Math.round(5 + ((f + 1) / totalFrames) * 90));
      onProgress?.({
        phase: 'encoding',
        percent: pct,
        currentFrame: f + 1,
        totalFrames,
        label: `Encoding Animated GIF · frame ${f + 1} / ${totalFrames}`,
      });
      await yieldFrame();
    }
  }

  gif.finish();
  const bytes = gif.bytes();
  const arrayBuf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([arrayBuf], { type: 'image/gif' });
  const url = URL.createObjectURL(blob);

  onProgress?.({
    phase: 'finalizing',
    percent: 100,
    currentFrame: totalFrames,
    totalFrames,
    label: 'Animated GIF ready',
  });

  return {
    format: 'gif',
    mimeType: 'image/gif',
    extension: 'gif',
    blob,
    url,
    posterDataUrl,
    width: gifW,
    height: gifH,
    duration,
    fps: gifFps,
  };
}
