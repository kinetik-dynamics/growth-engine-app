import React, { useLayoutEffect, useRef } from 'react';
import { FORMAT_SPECS, type TemplateContent, type TemplateDefinition, type TemplateFormat } from './types';

/** Facebook lays the page's name over the top of a story, and the reply box or caption over the bottom. */
const SAFE_TOP = 250;
const SAFE_BOTTOM = 300;
const NEAR = 60;

/** Moves the texts of a story or reel out from under Facebook's own buttons. */
function keepTextsClear(root: HTMLElement, width: number, height: number) {
  const box = root.getBoundingClientRect();
  if (!box.width) return;
  const scale = box.width / width;
  const place = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return { top: (rect.top - box.top) / scale, bottom: (rect.bottom - box.top) / scale };
  };
  for (const moved of root.querySelectorAll<HTMLElement>('[data-clear]')) {
    moved.style.translate = '';
    moved.removeAttribute('data-clear');
  }

  const blocks = new Set<HTMLElement>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue;
    let block = walker.currentNode.parentElement!;
    if (block.closest('svg')) continue;
    // The whole group moves together: a headline with its subtitle, not each on its own.
    for (let up = block.parentElement; up && up !== root; up = up.parentElement) {
      const { top, bottom } = place(up);
      if (bottom - top > height * 0.36) break;
      block = up;
    }
    blocks.add(block);
  }
  // Blocks that are close belong together and keep their distances.
  const groups: { top: number; bottom: number; blocks: HTMLElement[] }[] = [];
  for (const spot of [...blocks].map(block => ({ ...place(block), block })).sort((a, b) => a.top - b.top)) {
    const last = groups[groups.length - 1];
    if (last && spot.top - last.bottom < NEAR && Math.max(last.bottom, spot.bottom) - last.top < height * 0.45) {
      last.bottom = Math.max(last.bottom, spot.bottom);
      last.blocks.push(spot.block);
    } else {
      groups.push({ top: spot.top, bottom: spot.bottom, blocks: [spot.block] });
    }
  }
  for (const { top, bottom, blocks: members } of groups) {
    const by =
      top < SAFE_TOP && bottom < height * 0.55 ? SAFE_TOP - top
      : bottom > height - SAFE_BOTTOM && top > height * 0.45 ? height - SAFE_BOTTOM - bottom
      : 0;
    if (!by) continue;
    for (const block of members) {
      block.style.translate = `0 ${by}px`;
      block.setAttribute('data-clear', '');
    }
  }
}

/** A still template at its full size. */
export const TemplateArt: React.FC<{ template: TemplateDefinition; format: TemplateFormat; content: TemplateContent }> = ({ template, format, content }) => {
  const { width, height } = FORMAT_SPECS[format];
  const vertical = format === 'vertical';
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!vertical) return;
    let gone = false;
    const arrange = () => !gone && rootRef.current && keepTextsClear(rootRef.current, width, height);
    arrange();
    void document.fonts.ready.then(arrange);
    return () => {
      gone = true;
    };
  });

  const Component = template.component;
  // The designs know 4:5 as their tall layout; it stretches to 9:16.
  const art = <Component format={vertical ? 'portrait' : format} width={width} height={height} content={content} />;
  return vertical ? <div ref={rootRef} style={{ width, height }}>{art}</div> : art;
};
