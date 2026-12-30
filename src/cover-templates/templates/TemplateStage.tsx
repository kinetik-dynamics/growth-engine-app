import React, { useEffect, useRef, useState } from 'react';
import { FORMAT_SPECS, type TemplateContent, type TemplateDefinition, type TemplateFormat } from './types';
import { AnimatedPosterThumbnail } from '../components/AnimatedTemplatePlayer';

interface TemplateStageProps {
  template: TemplateDefinition;
  format: TemplateFormat;
  content: TemplateContent;
  /** Optional explicit container width; if omitted, uses ResizeObserver to fit parent width */
  fitMode?: 'width' | 'contain';
  /** Enables hover-to-play for animated templates in gallery views */
  isHovered?: boolean;
  className?: string;
}

/**
 * Renders any template at its exact native pixel dimensions (1080x1080, 1080x1350,
 * 1200x628, or 1600x900) and scales it smoothly to fit the parent container.
 * For animated templates in gallery views, renders a lazy cached static poster frame
 * by default and plays smoothly only on hover while visible in the viewport.
 */
export const TemplateStage: React.FC<TemplateStageProps> = ({
  template,
  format,
  content,
  fitMode = 'width',
  isHovered = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const spec = FORMAT_SPECS[format];
  const [scale, setScale] = useState(0.3);
  // A gallery holds well over a hundred full-size designs: only those near the screen are drawn.
  const [near, setNear] = useState(false);
  const isAnimated = template.templateType === 'animated' && Boolean(template.animation);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      if (fitMode === 'contain' && rect.height > 0) {
        const sx = rect.width / spec.width;
        const sy = rect.height / spec.height;
        setScale(Math.min(sx, sy));
      } else {
        setScale(rect.width / spec.width);
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spec.width, spec.height, fitMode]);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '500px' });
    io.observe(containerRef.current!);
    return () => io.disconnect();
  }, [fitMode]);

  const Component = template.component;

  if (fitMode === 'contain') {
    const renderedW = Math.round(spec.width * scale);
    const renderedH = Math.round(spec.height * scale);
    return (
      <div
        ref={containerRef}
        className={`relative w-full h-full flex items-center justify-center ${className}`}
      >
        <div
          style={{
            width: renderedW,
            height: renderedH,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 24px 60px -16px rgba(15, 23, 42, 0.22), 0 4px 16px -4px rgba(15, 23, 42, 0.08)',
          }}
        >
          {isAnimated ? (
            <AnimatedPosterThumbnail
              template={template}
              format={format}
              content={content}
              isHovered={isHovered}
            />
          ) : (
            <div
              style={{
                width: spec.width,
                height: spec.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                position: 'absolute',
                top: 0,
                left: 0,
              }}
            >
              {near && <Component format={format} width={spec.width} height={spec.height} content={content} />}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden ${className}`}
      style={{
        aspectRatio: `${spec.width} / ${spec.height}`,
      }}
    >
      <div
        style={{
          width: spec.width,
          height: spec.height,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'absolute',
          top: 0,
          left: 0,
          pointerEvents: 'none',
        }}
      >
        {near && <Component format={format} width={spec.width} height={spec.height} content={content} />}
      </div>
    </div>
  );
};
