import { useSyncExternalStore } from 'react';
import { PHOTOGRAPHY_TEMPLATES } from './categories/photography';
import { EDITORIAL_TEMPLATES } from './categories/editorial';
import { ILLUSTRATION_TEMPLATES } from './categories/illustrations';
import { MINIMAL_TEMPLATES } from './categories/minimal';
import { QUOTE_TEMPLATES } from './categories/quotes';
import { STATISTICS_TEMPLATES } from './categories/statistics';
import { PROBLEM_SOLUTION_TEMPLATES } from './categories/problemSolution';
import { EDUCATIONAL_TEMPLATES } from './categories/educational';
import { PROMOTIONAL_TEMPLATES } from './categories/promotional';
import { PERSONAL_BRANDING_TEMPLATES } from './categories/personalBranding';
import { EXPANSION_BATCH_1 } from './expansion/batch1';
import { EXPANSION_BATCH_2 } from './expansion/batch2';
import { EXPANSION_BATCH_3 } from './expansion/batch3';
import { EXPANSION_BATCH_4 } from './expansion/batch4';
import { EXPANSION_BATCH_5 } from './expansion/batch5';
import { STORYTELLING_BATCH_1 } from './storytelling/batch1';
import { STORYTELLING_BATCH_2 } from './storytelling/batch2';
import { STORYTELLING_BATCH_3 } from './storytelling/batch3';
import { STORYTELLING_BATCH_4 } from './storytelling/batch4';
import { STORYTELLING_BATCH_5 } from './storytelling/batch5';
import { ANIMATED_BATCH_1 } from './animated/batch1';
import { ANIMATED_BATCH_2 } from './animated/batch2';
import { ANIMATED_BATCH_3 } from './animated/batch3';
import { ANIMATED_BATCH_4 } from './animated/batch4';
import { ANIMATED_BATCH_5 } from './animated/batch5';
import { ATELIER_BATCH_1 } from './atelier/batch1';
import { ABSTRACT_BATCH_1 } from './abstract/batch1';
import type { TemplateDefinition } from './types';

/**
 * Central extensible template registry (165 static + 25 animated = 190).
 * Adding a new static or animated template only requires adding a TemplateDefinition here —
 * the Gallery, Preview Modal, Customizer, Publish Picker, and PNG/MP4/GIF Export Engines
 * read directly from this registry without any editor-code changes.
 */
const TEMPLATES: TemplateDefinition[] = [
  ...PHOTOGRAPHY_TEMPLATES,       // 8
  ...EDITORIAL_TEMPLATES,         // 5
  ...ILLUSTRATION_TEMPLATES,      // 8
  ...MINIMAL_TEMPLATES,           // 5
  ...QUOTE_TEMPLATES,             // 4
  ...STATISTICS_TEMPLATES,        // 5
  ...PROBLEM_SOLUTION_TEMPLATES,  // 4
  ...EDUCATIONAL_TEMPLATES,       // 4
  ...PROMOTIONAL_TEMPLATES,       // 3
  ...PERSONAL_BRANDING_TEMPLATES, // 4
  ...EXPANSION_BATCH_1,           // +10 (51-60)
  ...EXPANSION_BATCH_2,           // +10 (61-70)
  ...EXPANSION_BATCH_3,           // +10 (71-80)
  ...EXPANSION_BATCH_4,           // +10 (81-90)
  ...EXPANSION_BATCH_5,           // +10 (91-100)
  ...STORYTELLING_BATCH_1,        // +10 (101-110)
  ...STORYTELLING_BATCH_2,        // +10 (111-120)
  ...STORYTELLING_BATCH_3,        // +10 (121-130)
  ...STORYTELLING_BATCH_4,        // +10 (131-140)
  ...STORYTELLING_BATCH_5,        // +10 (141-150)
  ...ANIMATED_BATCH_1,            // +5 animated (151-155)
  ...ANIMATED_BATCH_2,            // +5 animated (156-160)
  ...ANIMATED_BATCH_3,            // +5 animated (161-165)
  ...ANIMATED_BATCH_4,            // +5 animated (166-170)
  ...ANIMATED_BATCH_5,            // +5 animated (171-175)
  ...ATELIER_BATCH_1,             // +10 static (176-185)
  ...ABSTRACT_BATCH_1,            // +5 premium abstract pilot (226-230)
]; // Total: 190 (165 Static + 25 Animated)

/** Cut to 9:16 their artwork loses its point, or their texts have no room below the name Facebook puts over a story. */
const NOT_VERTICAL = [
  'photo-polaroid-story',
  'editorial-newspaper',
  'illus-comic-strip',
  'exp-film-contact-sheet',
  'exp-construction-progress',
  'exp-construction-materials',
  'exp-productivity-theatre',
  'exp-pop-art-graphic',
  'exp-airport-signage',
  'exp-limited-edition',
  'story-111-day-in-the-life',
  'story-121-mess-to-masterpiece',
  'story-122-digital-conveyor',
  'story-124-seed-to-forest',
  'story-130-manual-to-mechanical',
  'story-135-drawing-to-skyline',
  'story-143-origami-business',
  'story-145-felt-and-fabric',
  'story-147-pixel-art-narrative',
  'story-150-illustrated-dreamscape',
  'anim-164-typographic-dominoes',
];

/** The designs fill whatever size they get, so all others also work as a story or reel. */
const TEMPLATE_REGISTRY: TemplateDefinition[] = TEMPLATES.map(template =>
  NOT_VERTICAL.includes(template.id) ? template : { ...template, supportedFormats: [...template.supportedFormats, 'vertical'] }
);

let templates = TEMPLATE_REGISTRY;
let byId = new Map(templates.map(tpl => [tpl.id, tpl]));
const listeners = new Set<() => void>();

/** Puts the templates the user added in front of the built-in ones. */
export function setCustomTemplates(custom: TemplateDefinition[]) {
  templates = [...custom, ...TEMPLATE_REGISTRY];
  byId = new Map(templates.map(tpl => [tpl.id, tpl]));
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** All templates: the user's own and the built-in ones. */
export const useTemplates = () => useSyncExternalStore(subscribe, () => templates);

export function getTemplateById(id: string): TemplateDefinition | undefined {
  return byId.get(id);
}
