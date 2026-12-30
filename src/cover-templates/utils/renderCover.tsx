import { toSvg } from 'html-to-image';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { getTemplateById } from '../templates/registry';
import { TemplateArt } from '../templates/TemplateArt';
import { FORMAT_SPECS, type AnimatedOutputFormat, type TemplateContent, type TemplateFormat } from '../templates/types';
import { exportAnimatedTemplate, type AnimatedExportProgress } from './exportAnimated';
import { blobToDataUrl } from './files';
import { fontsFor } from './fonts';

/** Images over 8 MB are refused by the app and the website. */
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
/** A GIF that turns out too large is made again, smaller. */
const GIF_EDGES = [640, 520, 420, 340];
const bytesOf = (dataUrl: string) => (dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75;

export interface RenderOptions {
  signal?: AbortSignal;
  onProgress?: (progress: AnimatedExportProgress) => void;
}

interface Drawing {
  templateId: string;
  format: TemplateFormat;
  outputFormat: AnimatedOutputFormat;
  content: TemplateContent;
}

/** The finished picture (or GIF) of a design, as a data URL. */
export async function renderCover(design: Drawing, options: RenderOptions = {}): Promise<string> {
  const template = getTemplateById(design.templateId);
  if (!template) throw new Error('This template is no longer part of the app. Pick another one.');
  const { format, content } = design;

  if (template.templateType === 'animated' && template.animation) {
    for (const gifEdge of GIF_EDGES) {
      const result = await exportAnimatedTemplate({ template, format, content, outputFormat: design.outputFormat, gifEdge, ...options });
      URL.revokeObjectURL(result.url);
      if (result.format === 'png') return result.posterDataUrl;
      if (result.format !== 'gif' || result.blob.size <= MAX_IMAGE_BYTES) return blobToDataUrl(result.blob);
    }
    throw new Error('This GIF is larger than 8 MB, the most a post can have. Use the PNG poster instead.');
  }

  const { width, height } = FORMAT_SPECS[format];
  const stage = document.createElement('div');
  stage.className = 'tpl-root';
  Object.assign(stage.style, { position: 'fixed', left: '-20000px', top: '0', width: `${width}px`, height: `${height}px` });
  const page = document.createElement('div');
  Object.assign(page.style, { position: 'relative', width: `${width}px`, height: `${height}px`, overflow: 'hidden' });
  stage.append(page);
  document.body.append(stage);
  const root = createRoot(page);
  try {
    flushSync(() => root.render(createElement(TemplateArt, { template, format, content })));
    // A picture that can't load leaves a gap, as it does in the preview.
    await Promise.all([...page.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
    const { css, warmup } = await fontsFor(page);
    page.append(warmup);
    const svg = await toSvg(page, { width, height, fontEmbedCSS: css, skipAutoScale: true });
    return await drawSvg(keepEllipsis(svg), width, height);
  } finally {
    root.unmount();
    stage.remove();
  }
}

/**
 * Text that is limited to some lines ends in "…". The browser reports the
 * display of such an element as flow-root, and copied like that the dots are gone.
 */
function keepEllipsis(svg: string): string {
  const comma = svg.indexOf(',') + 1;
  const markup = decodeURIComponent(svg.slice(comma)).replace(/style="[^"]*-webkit-line-clamp: ?\d[^"]*"/g, style =>
    style.replace(/([" ;])display: ?[^;]+;/, '$1display: -webkit-box;')
  );
  return svg.slice(0, comma) + encodeURIComponent(markup);
}

async function drawSvg(svg: string, width: number, height: number): Promise<string> {
  const image = new Image();
  image.src = svg;
  await image.decode().catch(() => {
    throw new Error("The cover couldn't be drawn. Check its pictures and try again.");
  });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  // Fonts and pictures inside the drawing can finish loading just after it
  // decodes: draw until nothing changes.
  let png = '';
  for (let turn = 0; turn < 12; turn++) {
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const drawn = canvas.toDataURL('image/png');
    if (drawn === png) break;
    png = drawn;
    await new Promise(resolve => setTimeout(resolve, 80));
  }
  return bytesOf(png) > MAX_IMAGE_BYTES * 0.75 ? canvas.toDataURL('image/jpeg', 0.92) : png;
}
