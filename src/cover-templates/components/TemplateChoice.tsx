import { LayoutGrid } from 'lucide-react';
import React, { useState } from 'react';
import type { CoverDesign } from '../../coverDesign';
import { platformSpec } from '../channels';
import { TemplateStage } from '../templates/TemplateStage';
import { getTemplateById, useTemplates } from '../templates/registry';
import { FORMAT_SPECS, type TemplateContent, type TemplateDefinition, type TemplateFormat } from '../templates/types';
import { useLibrary } from '../utils/useLibrary';
import { Overlay } from './Overlay';
import { TemplatePickerModal } from './TemplatePickerModal';

export interface TemplateChoiceProps {
  value: CoverDesign | null;
  platform: string;
  disabled: boolean;
  onChange: (design: CoverDesign) => void;
}

/** One template for many posts: what is picked, its size, and the picker. */
export const TemplateChoice: React.FC<TemplateChoiceProps> = ({ value, platform, disabled, onChange }) => {
  const library = useLibrary();
  const templates = useTemplates();
  const [picking, setPicking] = useState(false);
  const template = value && getTemplateById(value.templateId);
  const sizes = template?.supportedFormats.filter(format => format !== 'vertical') ?? []; // covers are never stories

  const pick = (picked: TemplateDefinition, format: TemplateFormat, content: TemplateContent) => {
    const outputFormat = picked.animation ? platformSpec(platform).defaultAnimatedFormat : 'png';
    onChange({ templateId: picked.id, templateName: picked.name, format, outputFormat, content });
    setPicking(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
        {value && template && (
          <div className="w-44 h-44 rounded-lg bg-[#e9ecf0] p-2 shrink-0">
            <TemplateStage template={template} format={value.format} content={value.content} fitMode="contain" />
          </div>
        )}
        <div className="flex-1 min-w-[200px] space-y-3">
          <div>
            <div className="text-sm font-semibold text-gray-900">{template?.name ?? 'No template picked'}</div>
            <p className="text-xs text-gray-500 mt-0.5">
              {template ? 'The sample texts are replaced with texts for each post.' : 'Pick the design all covers are made with.'}
            </p>
          </div>
          {value && template && sizes.length > 1 && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Size">
              {sizes.map(format => (
                <button
                  key={format}
                  type="button"
                  disabled={disabled}
                  aria-pressed={value.format === format}
                  onClick={() => onChange({ ...value, format })}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border ${value.format === format ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                >
                  {FORMAT_SPECS[format].shortLabel} {FORMAT_SPECS[format].ratioLabel}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setPicking(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border disabled:opacity-60 ${template ? 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50' : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'}`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> {template ? 'Change template' : 'Choose a template'}
          </button>
        </div>
      </div>
      {picking && (
        <Overlay>
          <TemplatePickerModal
            isOpen
            templates={templates}
            favorites={library.favorites}
            savedDesigns={library.savedDesigns}
            platform={platform}
            onToggleFavorite={library.toggleFavorite}
            onSelectTemplate={(picked, format) => pick(picked, format, picked.defaultContent)}
            onSelectSavedDesign={saved => {
              const picked = getTemplateById(saved.templateId);
              if (picked) pick(picked, saved.format, saved.content);
            }}
            onClose={() => setPicking(false)}
          />
        </Overlay>
      )}
    </>
  );
};
