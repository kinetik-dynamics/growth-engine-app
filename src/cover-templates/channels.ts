import type { AnimatedOutputFormat, TemplateCategory, TemplateDefinition, TemplateFormat } from './templates/types';

/** What suits a cover on each platform. */
export interface PlatformSpec {
  name: string;
  supportedFormats: TemplateFormat[];
  defaultFormat: TemplateFormat;
  defaultAnimatedFormat: AnimatedOutputFormat;
  /** What a moving template can become here. */
  animatedOutputs: AnimatedOutputFormat[];
  /** Only moving templates, for places that take nothing but a video. */
  animatedOnly?: boolean;
  mediaNote: string;
  visualLabel: string;
  recommendedCategories: TemplateCategory[];
}

const MP4_NOTE = 'Posts can carry a GIF or a still image. For an MP4, export the template on the Templates page.';

const IMAGE_OUTPUTS: AnimatedOutputFormat[] = ['gif', 'png'];

const SPECS: Record<string, PlatformSpec> = {
  LinkedIn: {
    name: 'LinkedIn',
    supportedFormats: ['square', 'portrait', 'landscape'],
    defaultFormat: 'portrait',
    defaultAnimatedFormat: 'gif',
    animatedOutputs: IMAGE_OUTPUTS,
    mediaNote: MP4_NOTE,
    visualLabel: 'Post image',
    recommendedCategories: ['Photography-based', 'Quotes and thought leadership', 'Minimal typography'],
  },
  Facebook: {
    name: 'Facebook',
    supportedFormats: ['square', 'portrait', 'landscape'],
    defaultFormat: 'square',
    defaultAnimatedFormat: 'png',
    animatedOutputs: IMAGE_OUTPUTS,
    mediaNote: `Facebook may show a GIF as a still image. ${MP4_NOTE}`,
    visualLabel: 'Post image',
    recommendedCategories: ['Promotional and announcements', 'Photography-based', 'Statistics and research'],
  },
  'Facebook Story': {
    name: 'Facebook Story',
    supportedFormats: ['vertical'],
    defaultFormat: 'vertical',
    defaultAnimatedFormat: 'mp4',
    animatedOutputs: ['mp4', 'png'],
    mediaNote: 'A story can be a silent video or a still image.',
    visualLabel: 'Story',
    recommendedCategories: ['Photography-based', 'Promotional and announcements', 'Minimal typography'],
  },
  'Facebook Reel': {
    name: 'Facebook Reel',
    supportedFormats: ['vertical'],
    defaultFormat: 'vertical',
    defaultAnimatedFormat: 'mp4',
    animatedOutputs: ['mp4'],
    animatedOnly: true,
    mediaNote: 'A reel is always a video. Templates have no sound.',
    visualLabel: 'Reel',
    recommendedCategories: ['Conceptual illustrations', 'Statistics and research', 'Minimal typography'],
  },
  X: {
    name: 'X',
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultAnimatedFormat: 'gif',
    animatedOutputs: IMAGE_OUTPUTS,
    mediaNote: MP4_NOTE,
    visualLabel: 'Post image',
    recommendedCategories: ['Minimal typography', 'Statistics and research', 'Photography-based'],
  },
  Website: {
    name: 'Blog',
    supportedFormats: ['blog', 'landscape'],
    defaultFormat: 'blog',
    defaultAnimatedFormat: 'gif',
    animatedOutputs: IMAGE_OUTPUTS,
    mediaNote: MP4_NOTE,
    visualLabel: 'Featured image',
    recommendedCategories: ['Conceptual illustrations', 'Editorial and magazine-style', 'Photography-based'],
  },
};

export const platformSpec = (platform: string): PlatformSpec => SPECS[platform] ?? SPECS.LinkedIn;

/** Whether a template can be used on the platform at all. */
export const suitsPlatform = (template: TemplateDefinition, { supportedFormats, animatedOnly }: PlatformSpec) =>
  template.supportedFormats.some(format => supportedFormats.includes(format)) && (!animatedOnly || template.templateType === 'animated');
