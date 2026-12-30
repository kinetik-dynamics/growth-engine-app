import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../../api';
import type { CoverDesign, SavedCoverTemplate } from '../../coverDesign';
import { getTemplateById } from '../templates/registry';
import type { SavedTemplateDesign } from '../templates/types';
import { deleteTemplate, loadSaved, saveTemplate } from './covers';

const FAVORITES_KEY = 'cover-template-favorites';

function loadFavorites(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(id => getTemplateById(id)) : [];
  } catch {
    return [];
  }
}

const toSaved = ({ id, name, design, updatedAt }: SavedCoverTemplate): SavedTemplateDesign => ({
  id,
  name,
  templateId: design.templateId,
  format: design.format,
  content: design.content,
  updatedAt: new Date(updatedAt).toISOString(),
});

/** The user's favorites and saved templates. */
export function useLibrary() {
  const [favorites, setFavorites] = useState(loadFavorites);
  const [savedDesigns, setSavedDesigns] = useState<SavedTemplateDesign[]>([]);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    loadSaved()
      .then(saved => setSavedDesigns(saved.map(toSaved)))
      .catch(err => setError(errorMessage(err)));
  }, []);
  useEffect(reload, [reload]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Fails to the caller, which keeps its editor open. */
  const saveDesign = useCallback(async ({ id, name, templateId, format, content }: SavedTemplateDesign) => {
    const templateName = getTemplateById(templateId)?.name ?? name;
    const design: CoverDesign = { templateId, templateName, format, outputFormat: 'png', content };
    setSavedDesigns((await saveTemplate(id, name, design)).map(toSaved));
  }, []);

  const deleteDesign = useCallback((id: string) => {
    setError('');
    deleteTemplate(id)
      .then(saved => setSavedDesigns(saved.map(toSaved)))
      .catch(err => setError(errorMessage(err)));
  }, []);

  return { favorites, savedDesigns, error, reload, toggleFavorite, saveDesign, deleteDesign };
}
