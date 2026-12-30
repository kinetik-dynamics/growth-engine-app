import React, { useEffect, useState } from 'react';
import { X, Heart, ArrowUpRight } from 'lucide-react';
import {
  FORMAT_SPECS,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';
import { TemplateStage } from '../templates/TemplateStage';
import { AnimatedStagePlayer, PlaybackControlsBar } from './AnimatedTemplatePlayer';

interface TemplatePreviewModalProps {
  template: TemplateDefinition | null;
  initialFormat?: TemplateFormat;
  initialContent?: TemplateContent;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onUseTemplate: (template: TemplateDefinition, format: TemplateFormat) => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  initialFormat,
  initialContent,
  isFavorite,
  onToggleFavorite,
  onClose,
  onUseTemplate,
}) => {
  const [activeFormat, setActiveFormat] = useState<TemplateFormat>(() => {
    if (!template) return 'square';
    if (initialFormat && template.supportedFormats.includes(initialFormat)) return initialFormat;
    return template.defaultFormat;
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    if (!template) return;
    const fmt =
      initialFormat && template.supportedFormats.includes(initialFormat)
        ? initialFormat
        : template.defaultFormat;
    setActiveFormat(fmt);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [template, initialFormat]);

  useEffect(() => {
    if (!template) return;
    // Runs before the app's own dialogs, which stay open.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [template, onClose]);

  if (!template) return null;

  const spec = FORMAT_SPECS[activeFormat];
  const isAnimated = template.templateType === 'animated' && Boolean(template.animation);
  const resolvedContent = initialContent || template.defaultContent;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/60 backdrop-blur-[3px] p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Preview ${template.name}`}
        className="w-full max-w-5xl h-[86vh] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-gray-900 tracking-tight truncate">
                {template.name}
              </h2>
              {isAnimated && template.animation && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-200">
                  Animated · {template.animation.duration}s
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {template.category} · {spec.width} × {spec.height} px ({spec.ratioLabel})
            </p>
          </div>

          {/* Format switcher */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            {template.supportedFormats.map(fmt => {
              const fSpec = FORMAT_SPECS[fmt];
              const active = fmt === activeFormat;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setActiveFormat(fmt)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    active
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {fSpec.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(template.id)}
              className={`p-2 rounded-lg border transition-colors ${
                isFavorite
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
              title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => onUseTemplate(template, activeFormat)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <span>Use Template</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Large Live Preview Stage */}
        <div className="flex-1 min-h-0 bg-[#eceff3] p-6 sm:p-10 flex flex-col items-center justify-center gap-4">
          <div className="flex-1 w-full min-h-0 flex items-center justify-center">
            {isAnimated ? (
              <AnimatedStagePlayer
                template={template}
                format={activeFormat}
                content={resolvedContent}
                isPlaying={isPlaying}
                currentTime={currentTime}
                onTimeChange={setCurrentTime}
                onPlayingChange={setIsPlaying}
              />
            ) : (
              <TemplateStage
                template={template}
                format={activeFormat}
                content={resolvedContent}
                fitMode="contain"
              />
            )}
          </div>

          {isAnimated && template.animation && (
            <PlaybackControlsBar
              duration={template.animation.duration}
              fps={template.animation.fps}
              seamlessLoop={template.animation.seamlessLoop}
              isPlaying={isPlaying}
              currentTime={currentTime}
              onTogglePlay={() => setIsPlaying(p => !p)}
              onRestart={() => {
                setCurrentTime(0);
                setIsPlaying(true);
              }}
              onScrub={t => {
                setIsPlaying(false);
                setCurrentTime(t);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
