import React, { useState } from 'react';
import { TEMPLATE_REGISTRY, getTemplateById } from '../templates/registry';
import type { SavedTemplateDesign, TemplateDefinition, TemplateFormat } from '../templates/types';
import { useLibrary } from '../utils/useLibrary';
import { Overlay } from './Overlay';
import { TemplateCustomizer } from './TemplateCustomizer';
import { TemplateLibrary } from './TemplateLibrary';
import { TemplatePreviewModal } from './TemplatePreviewModal';

interface Opened {
  template: TemplateDefinition;
  format: TemplateFormat;
  saved?: SavedTemplateDesign;
}

/** The Templates page: the gallery, a large preview, and the customizer. */
export const TemplatesPage: React.FC = () => {
  const library = useLibrary();
  const [preview, setPreview] = useState<Opened | null>(null);
  const [editing, setEditing] = useState<Opened | null>(null);

  const use = (template: TemplateDefinition, format: TemplateFormat) => {
    setPreview(null);
    setEditing({ template, format });
  };

  return (
    <>
      {library.error && (
        <div role="alert" className="mx-8 mt-6 px-4 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {library.error}
        </div>
      )}
      <TemplateLibrary
        templates={TEMPLATE_REGISTRY}
        favorites={library.favorites}
        savedDesigns={library.savedDesigns}
        onToggleFavorite={library.toggleFavorite}
        onPreview={(template, format) => setPreview({ template, format })}
        onUseTemplate={use}
        onOpenSavedDesign={saved => {
          const template = getTemplateById(saved.templateId);
          if (template) setEditing({ template, format: saved.format, saved });
        }}
        onDeleteSavedDesign={library.deleteDesign}
      />
      {preview && (
        <Overlay>
          <TemplatePreviewModal
            template={preview.template}
            initialFormat={preview.format}
            isFavorite={library.favorites.includes(preview.template.id)}
            onToggleFavorite={library.toggleFavorite}
            onClose={() => setPreview(null)}
            onUseTemplate={use}
          />
        </Overlay>
      )}
      {editing && (
        <Overlay>
          <TemplateCustomizer
            key={`${editing.template.id}-${editing.saved?.id ?? 'new'}`}
            template={editing.template}
            initialFormat={editing.format}
            initialContent={editing.saved?.content}
            existingSavedDesign={editing.saved}
            onBack={() => setEditing(null)}
            onSaveDesign={library.saveDesign}
          />
        </Overlay>
      )}
    </>
  );
};
