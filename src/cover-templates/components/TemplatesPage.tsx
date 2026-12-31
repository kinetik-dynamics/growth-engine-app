import React, { useState } from 'react';
import { errorMessage } from '../../api';
import { getTemplateById, useTemplates } from '../templates/registry';
import type { SavedTemplateDesign, TemplateDefinition, TemplateFormat } from '../templates/types';
import { deleteCustomTemplate } from '../utils/customTemplates';
import { useLibrary } from '../utils/useLibrary';
import { AddTemplatesModal } from './AddTemplatesModal';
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
  const templates = useTemplates();
  const [adding, setAdding] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [preview, setPreview] = useState<Opened | null>(null);
  const [editing, setEditing] = useState<Opened | null>(null);

  const use = (template: TemplateDefinition, format: TemplateFormat) => {
    setPreview(null);
    setEditing({ template, format });
  };

  const remove = async (template: TemplateDefinition) => {
    const saved = library.savedDesigns.filter(design => design.templateId === template.id).length;
    const also = saved ? ` ${saved === 1 ? 'The saved design' : `The ${saved} saved designs`} made from it will be deleted too.` : '';
    if (!window.confirm(`Delete the template "${template.name}"?${also} Covers you already made stay.`)) return;
    setDeleteError('');
    try {
      await deleteCustomTemplate(template.id);
      if (library.favorites.includes(template.id)) library.toggleFavorite(template.id);
      library.reload();
    } catch (err) {
      setDeleteError(errorMessage(err));
    }
  };

  const error = deleteError || library.error;
  return (
    <>
      {error && (
        <div role="alert" className="mx-8 mt-6 px-4 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {error}
        </div>
      )}
      <TemplateLibrary
        templates={templates}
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
        onAddTemplate={() => setAdding(true)}
        onDeleteTemplate={remove}
      />
      {adding && (
        <Overlay>
          <AddTemplatesModal onClose={() => setAdding(false)} />
        </Overlay>
      )}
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
