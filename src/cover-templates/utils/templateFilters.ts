import type { TemplateCategory, TemplateDefinition } from '../templates/types';

/* The two rows of filters above the gallery. The user can add names of their own to both. */

export const INDUSTRIES = ['Construction', 'Real Estate', 'Startups', 'AI & Automation', 'Small Businesses'] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const STYLES = [
  'Typography',
  'Quotes',
  'Photography',
  'Editorial',
  'Abstract Illustration',
  'Conceptual Illustration',
  'Statistics',
  'Graphic Posters',
] as const;
export type Style = (typeof STYLES)[number];

/** Built-in designs by who they suit. A design can be in more than one list. */
const BY_INDUSTRY: Record<Industry, string[]> = {
  Construction: [
    'photo-cinematic-story', 'photo-the-duotone', 'photo-polaroid-story', 'exp-film-contact-sheet', 'exp-construction-progress',
    'exp-construction-materials', 'exp-blueprint-meets-reality', 'exp-constructivist-poster', 'atelier-180-human-blueprint',
    'atelier-185-layers-of-reality', 'illus-isometric-workflow', 'illus-3d-miniature', 'story-131-living-building',
    'story-134-hidden-construction-cost', 'story-135-drawing-to-skyline', 'story-136-construction-symphony',
    'story-137-paperwork-house', 'story-139-unfinished-building', 'story-140-property-ecosystem',
    'story-149-architectural-line-art', 'stat-pictogram', 'pvs-before-after', 'exp-the-bridge', 'edu-blueprint-breakdown',
    'edu-illustrated-checklist', 'exp-architectural-cutaway', 'promo-celebration-poster', 'promo-event-poster',
    'exp-achievement-badge', 'anim-157-blueprint-to-building', 'anim-159-construction-symphony',
  ],
  'Real Estate': [
    'photo-cinematic-story', 'photo-double-exposure', 'exp-through-the-window', 'exp-aerial-perspective', 'exp-property-showcase',
    'atelier-181-parallel-worlds', 'atelier-182-giant-hand', 'atelier-185-layers-of-reality', 'exp-urban-layers', 'illus-monoline',
    'story-131-living-building', 'story-132-city-in-your-hands', 'story-133-property-hunt', 'story-134-hidden-construction-cost',
    'story-135-drawing-to-skyline', 'story-137-paperwork-house', 'story-138-neighborhood-story', 'story-139-unfinished-building',
    'story-140-property-ecosystem', 'story-147-pixel-art-narrative', 'story-149-architectural-line-art', 'stat-pictogram',
    'pvs-before-after', 'exp-property-transformation', 'exp-architectural-cutaway', 'exp-the-neighborhood',
    'anim-158-property-hunt', 'anim-166-growing-skyline', 'anim-172-breathing-city',
  ],
  Startups: [
    'photo-cutout-subject', 'photo-the-closeup', 'photo-collage', 'exp-torn-reality', 'exp-object-on-pedestal', 'exp-motion-freeze',
    'exp-photographic-silhouette', 'exp-analog-exposure', 'atelier-176-through-another-reality', 'atelier-177-impossible-reflection',
    'atelier-178-gravity-reversed', 'atelier-179-beyond-the-canvas', 'atelier-183-world-within', 'atelier-184-time-capsule',
    'editorial-fashion', 'editorial-newspaper', 'editorial-swiss-modernist', 'editorial-art-direction', 'exp-digital-graffiti',
    'exp-memphis-graphic', 'exp-pop-art-graphic', 'story-108-open-door', 'story-120-one-step-forward', 'story-124-seed-to-forest',
    'story-150-illustrated-dreamscape', 'illus-paper-cutout', 'illus-retro-futurism', 'exp-risograph-print', 'exp-watercolor-concept',
    'exp-ink-wash', 'exp-surreal-floating-objects', 'exp-domino-effect', 'story-118-growing-team', 'story-119-learning-curve',
    'story-125-broken-chain', 'story-126-fragments-to-form', 'story-143-origami-business', 'story-144-glass-ecosystem',
    '227-organic-convergence', '228-soft-boundaries', '229-chromatic-flow', '230-sculpted-silence', 'minimal-oversized-statement',
    'minimal-kinetic-typography', 'minimal-brutalist-poster', 'minimal-negative-space', 'exp-optical-illusion',
    'exp-airport-signage', 'exp-minimal-symbolism', 'exp-psychedelic-typography', 'quote-portrait', 'quote-sculpture',
    'stat-big-number', 'edu-three-step-journey', 'edu-exploded-view', 'promo-product-reveal', 'promo-event-poster',
    'exp-limited-edition', 'brand-founder-in-focus', 'brand-magazine-interview', 'anim-161-words-that-assemble',
    'anim-162-expanding-idea', 'anim-163-cutout-headlines', 'anim-164-typographic-dominoes', 'anim-169-racing-comparison',
    'anim-173-paper-world', 'anim-175-continuous-transformation',
  ],
  'AI & Automation': [
    'exp-overloaded-desk', 'story-116-quiet-workspace', 'illus-isometric-workflow', 'illus-3d-miniature', 'illus-surreal-metaphor',
    'illus-retro-futurism', 'exp-clay-sculpture', 'exp-the-maze', 'exp-the-hourglass', 'exp-human-and-machine',
    'story-101-weight-of-work', 'story-102-endless-staircase', 'story-104-giant-clock', 'story-107-tangled-thread',
    'story-114-invisible-team', 'story-122-digital-conveyor', 'story-123-unfolding-system', 'story-127-flowing-river',
    'story-128-invisible-machine', 'story-130-manual-to-mechanical', '226-fluid-intelligence', 'minimal-oversized-statement',
    'exp-neon-night', 'stat-data-landscape', 'stat-visual-percentage', 'stat-side-by-side', 'pvs-chaos-to-order',
    'pvs-the-bottleneck', 'pvs-old-vs-new', 'exp-the-paper-trail', 'exp-connected-ecosystem', 'exp-mechanical-precision',
    'anim-151-paperwork-avalanche', 'anim-153-untangling-complexity', 'anim-154-missing-piece', 'anim-160-manual-to-automated',
    'anim-167-filling-percentage', 'anim-170-time-saved', 'anim-171-infinite-workflow', 'anim-174-connected-universe',
  ],
  'Small Businesses': [
    'photo-human-moment', 'photo-polaroid-story', 'exp-overloaded-desk', 'editorial-retro-print', 'story-138-neighborhood-story',
    'story-142-woodcut-illustration', 'story-148-ceramic-miniatures', 'illus-hand-drawn', 'illus-comic-strip',
    'illus-surreal-metaphor', 'exp-embroidered-artwork', 'exp-mosaic-illustration', 'exp-the-iceberg', 'exp-missing-puzzle-piece',
    'exp-the-hourglass', 'exp-the-magnifying-glass', 'story-101-weight-of-work', 'story-103-leaking-business',
    'story-105-invisible-wall', 'story-106-growing-shadow', 'story-109-business-orchestra', 'story-110-upside-down-office',
    'story-111-day-in-the-life', 'story-112-wearing-too-many-hats', 'story-113-the-decision', 'story-114-invisible-team',
    'story-115-overwhelmed-owner', 'story-117-human-connection', 'story-118-growing-team', 'story-121-mess-to-masterpiece',
    'story-129-domino-repair', 'story-141-plasticine-world', 'story-145-felt-and-fabric', 'story-146-chalkboard-story',
    'minimal-handwritten-message', 'quote-highlighted-passage', 'quote-letterpress', 'exp-testimonial-highlight',
    'pvs-old-vs-new', 'exp-the-balance-scale', 'exp-the-paper-trail', 'exp-productivity-theatre', 'edu-illustrated-checklist',
    'promo-celebration-poster', 'exp-achievement-badge', 'brand-personal-signature', 'brand-behind-the-scenes',
    'exp-community-mosaic', 'anim-152-revenue-leakage', 'anim-155-weight-of-responsibility', 'anim-156-business-owners-day',
    'anim-165-living-quote', 'anim-168-resource-allocation',
  ],
};

/** For templates that aren't listed, such as the user's own: words in their name and tags, or else in their texts. */
const INDUSTRY_WORDS: Record<Industry, RegExp> = {
  Construction: /\b(construction|contractors?|builders?|blueprint|crane|renovation|architecture)\b/,
  'Real Estate': /\b(real estate|property|properties|housing|houses?|homes?|realtors?|listing|skyline|neighbou?rhood)\b/,
  Startups: /\b(startups?|founders?|saas|launch|venture|product)\b/,
  'AI & Automation': /\b(ai|automation|automated|robots?|workflow|technology|software|systems?)\b/,
  'Small Businesses': /\b(small business(es)?|local|shop|store|restaurant|cafe|owners?|customers?)\b/,
};

const STYLE_OF_CATEGORY: Record<TemplateCategory, Style> = {
  'Photography-based': 'Photography',
  'Editorial and magazine-style': 'Editorial',
  'Conceptual illustrations': 'Conceptual Illustration',
  'Minimal typography': 'Typography',
  'Quotes and thought leadership': 'Quotes',
  'Statistics and research': 'Statistics',
  'Problem vs. solution': 'Conceptual Illustration',
  'Educational and informational': 'Conceptual Illustration',
  'Promotional and announcements': 'Graphic Posters',
  'Personal branding': 'Photography',
};

/** Built-in designs that look different from the rest of their category. */
const STYLE_EXCEPTIONS: Partial<Record<Style, string[]>> = {
  Typography: ['anim-163-cutout-headlines'],
  Photography: ['pvs-before-after', 'exp-property-transformation'],
  Editorial: ['brand-magazine-interview'],
  'Conceptual Illustration': [
    'story-108-open-door', 'story-111-day-in-the-life', 'story-116-quiet-workspace', 'story-117-human-connection',
    'story-120-one-step-forward', 'story-124-seed-to-forest', 'story-135-drawing-to-skyline', 'story-138-neighborhood-story',
    'story-142-woodcut-illustration', 'story-147-pixel-art-narrative', 'story-148-ceramic-miniatures',
    'story-150-illustrated-dreamscape', 'anim-155-weight-of-responsibility', 'anim-156-business-owners-day',
    'anim-157-blueprint-to-building', 'anim-172-breathing-city',
  ],
  'Graphic Posters': [
    'photo-the-duotone', 'editorial-swiss-modernist', 'editorial-retro-print', 'exp-digital-graffiti', 'exp-memphis-graphic',
    'exp-constructivist-poster', 'exp-pop-art-graphic', 'illus-retro-futurism', 'exp-risograph-print', 'minimal-brutalist-poster',
    'exp-neon-night', 'exp-optical-illusion', 'exp-psychedelic-typography', 'pvs-chaos-to-order', 'edu-illustrated-checklist',
    'anim-175-continuous-transformation',
  ],
};

const industriesById = new Map<string, Industry[]>();
for (const industry of INDUSTRIES)
  for (const id of BY_INDUSTRY[industry]) industriesById.set(id, [...(industriesById.get(id) ?? []), industry]);

const styleById = new Map(STYLES.flatMap(style => (STYLE_EXCEPTIONS[style] ?? []).map(id => [id, style] as const)));

/** Empty when nothing says who the template is for. */
export function industriesOf(template: TemplateDefinition): string[] {
  const known = template.industries ?? industriesById.get(template.id);
  if (known) return known;
  const find = (parts: string[]) => {
    const words = parts.join(' ').toLowerCase().replace(/[-_]/g, ' ');
    return INDUSTRIES.filter(industry => INDUSTRY_WORDS[industry].test(words));
  };
  const found = find([template.name, ...template.tags]);
  if (found.length) return found;
  return find(template.fields.filter(field => field.type === 'text' || field.type === 'textarea').map(field => template.defaultContent[field.key] ?? ''));
}

export const stylesOf = (template: TemplateDefinition): string[] => template.styles ?? [styleOf(template)];

/** The category a template of the user gets for its styles: its own when that fits, because the file says it more precisely. */
export function categoryFor(template: TemplateDefinition, styles: string[]): TemplateCategory {
  if (styles.includes(styleOf(template))) return template.category;
  const categories = Object.keys(STYLE_OF_CATEGORY) as TemplateCategory[];
  for (const style of styles) {
    const category = categories.find(item => STYLE_OF_CATEGORY[item] === (style === 'Abstract Illustration' ? 'Conceptual Illustration' : style));
    if (category) return category;
  }
  return template.category;
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The built-in names, then the ones the user added, each once. */
export function mergeNames(builtIn: readonly string[], others: Iterable<string>): string[] {
  const names = [...builtIn];
  for (const name of others) if (!names.some(known => sameName(known, name))) names.push(name);
  return names;
}

function styleOf(template: TemplateDefinition): Style {
  const style = styleById.get(template.id) ?? STYLE_OF_CATEGORY[template.category];
  return style === 'Conceptual Illustration' && template.tags.some(tag => tag.toLowerCase() === 'abstract') ? 'Abstract Illustration' : style;
}
