import { Check, ChevronRight, Sparkles } from 'lucide-react';
import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import type { CoverPost } from '../../api';
import type { CoverDesign } from '../../coverDesign';
import { platformSpec } from '../channels';
import { TemplateStage } from '../templates/TemplateStage';
import { getTemplateById, useTemplates } from '../templates/registry';
import { FORMAT_SPECS, type AnimatedOutputFormat, type TemplateContent, type TemplateDefinition, type TemplateFormat } from '../templates/types';
import { unpack, withAuthor } from '../utils/covers';
import { buildPrefilledContentForPost, recommendTemplatesForPost } from '../utils/recommendTemplates';
import { useLibrary } from '../utils/useLibrary';
import { Overlay } from './Overlay';
import { TemplateCustomizeModal } from './TemplateCustomizeModal';
import { TemplatePickerModal } from './TemplatePickerModal';

export interface PostTemplatesProps {
  post: CoverPost;
  platform: string;
  authorName: string;
  /** What the image was made from, when it came from a template. */
  design: CoverDesign | null;
  /** The screen that is open; the app's own buttons set it too. */
  mode: '' | 'pick' | 'edit';
  onMode: (mode: '' | 'pick' | 'edit') => void;
  /** Shows the recommended templates. */
  recommend: boolean;
  onApply: (image: string, design: CoverDesign) => Promise<void>;
}

interface Session {
  template: TemplateDefinition;
  format: TemplateFormat;
  outputFormat?: AnimatedOutputFormat;
  content: TemplateContent;
  autoWrite: boolean;
}

/** Everything around a template for one post: recommendations, the picker and the customizer. */
export const PostTemplates: React.FC<PostTemplatesProps> = ({ post, platform, authorName, design, mode, onMode, recommend, onApply }) => {
  const library = useLibrary();
  const templates = useTemplates();
  const [session, setSession] = useState<Session | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const spec = platformSpec(platform);

  const title = useDeferredValue(post.title);
  const text = useDeferredValue(post.text);
  const recommended = useMemo(
    () => (recommend ? recommendTemplatesForPost({ title, text, authorName }, platform, templates, 3) : []),
    [recommend, title, text, authorName, platform, templates]
  );

  const start = (template: TemplateDefinition, format: TemplateFormat, own?: TemplateContent) => {
    const filled = buildPrefilledContentForPost({ ...post, authorName }, template);
    // A saved template keeps the user's pictures, colours and names; its texts are written anew.
    const content = own ? { ...own } : withAuthor(template, filled, authorName);
    if (own) for (const field of template.fields) if (['text', 'textarea', 'stat'].includes(field.type) && field.group !== 'author') content[field.key] = filled[field.key];
    setSession({ template, format, content, autoWrite: true });
    onMode('');
  };

  useEffect(() => {
    if (mode === 'pick') library.reload(); // one may have been saved outside this screen
    if (mode !== 'edit') return;
    const template = design && getTemplateById(design.templateId);
    if (!design || !template) return onMode('pick');
    let gone = false;
    void unpack(design).then(({ content, format, outputFormat }) => {
      if (gone) return;
      setSession({ template, format, outputFormat, content, autoWrite: false });
      onMode('');
    });
    return () => {
      gone = true;
    };
  }, [mode]);

  return (
    <>
      {recommended.length > 0 && (
        <div className="rounded-xl border border-gray-200/90 bg-gray-50/55 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-xs font-semibold text-gray-800 truncate">Recommended for this post</span>
              <span className="text-[11px] text-gray-500">· {spec.name}</span>
            </div>
            <button type="button" onClick={() => onMode('pick')} className="text-[11px] font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5 shrink-0">
              <span>Browse all</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {recommended.map(({ template, format, reason, prefilledContent }) => {
              const applied = design?.templateId === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => start(template, format)}
                  onMouseEnter={() => setHoveredId(template.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`group min-w-0 text-left rounded-lg bg-white border transition-colors overflow-hidden ${applied ? 'border-blue-500' : 'border-gray-200 hover:border-gray-400'}`}
                >
                  <div className={`relative w-full bg-[#eef0f3] flex items-center justify-center p-2 overflow-hidden ${FORMAT_SPECS[format].width > FORMAT_SPECS[format].height ? 'aspect-[16/10]' : 'aspect-square'}`}>
                    <TemplateStage template={template} format={format} content={prefilledContent} fitMode="contain" isHovered={hoveredId === template.id} />
                    {applied ? (
                      <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-semibold">
                        <Check className="w-2.5 h-2.5" strokeWidth={2.75} /> Applied
                      </span>
                    ) : (
                      <span className="absolute inset-x-0 bottom-2 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <span className="px-2.5 py-1 rounded-full bg-gray-900/90 text-white text-[10px] font-semibold">Use Template</span>
                      </span>
                    )}
                  </div>
                  <div className="px-2.5 py-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-gray-900 truncate">{template.name}</span>
                      <span className="text-[10px] font-mono text-gray-500 shrink-0">{FORMAT_SPECS[format].ratioLabel}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">{reason}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mode === 'pick' && (
        <Overlay>
          <TemplatePickerModal
            isOpen
            templates={templates}
            favorites={library.favorites}
            savedDesigns={library.savedDesigns}
            platform={platform}
            onToggleFavorite={library.toggleFavorite}
            onSelectTemplate={start}
            onSelectSavedDesign={saved => {
              const template = getTemplateById(saved.templateId);
              if (template) start(template, saved.format, saved.content);
            }}
            onClose={() => onMode('')}
          />
        </Overlay>
      )}

      {session && (
        <Overlay>
          <TemplateCustomizeModal
            key={session.template.id}
            template={session.template}
            initialFormat={session.format}
            initialOutputFormat={session.outputFormat}
            initialContent={session.content}
            platform={platform}
            post={post}
            autoWrite={session.autoWrite}
            onChangeTemplate={() => {
              setSession(null);
              onMode('pick');
            }}
            onCancel={() => setSession(null)}
            onApplyToPost={async (image, made) => {
              await onApply(image, made);
              setSession(null);
            }}
            onSaveTemplateForReuse={library.saveDesign}
          />
        </Overlay>
      )}
    </>
  );
};
