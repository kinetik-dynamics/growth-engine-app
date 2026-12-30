import type { AnimatedOutputFormat, TemplateCategory, TemplateFormat } from './templates/types';

/** What suits a cover on each platform. */
export interface PlatformSpec {
  name: string;
  supportedFormats: TemplateFormat[];
  defaultFormat: TemplateFormat;
  defaultAnimatedFormat: AnimatedOutputFormat;
  mediaNote: string;
  visualLabel: string;
  recommendedCategories: TemplateCategory[];
}

const MP4_NOTE = 'Posts can carry a GIF or a still image. For an MP4, export the template on the Templates page.';

const SPECS: Record<string, PlatformSpec> = {
  LinkedIn: {
    name: 'LinkedIn',
    supportedFormats: ['square', 'portrait', 'landscape'],
    defaultFormat: 'portrait',
    defaultAnimatedFormat: 'gif',
    mediaNote: MP4_NOTE,
    visualLabel: 'Post image',
    recommendedCategories: ['Photography-based', 'Quotes and thought leadership', 'Minimal typography'],
  },
  Facebook: {
    name: 'Facebook',
    supportedFormats: ['square', 'portrait', 'landscape'],
    defaultFormat: 'square',
    defaultAnimatedFormat: 'png',
    mediaNote: `Facebook may show a GIF as a still image. ${MP4_NOTE}`,
    visualLabel: 'Post image',
    recommendedCategories: ['Promotional and announcements', 'Photography-based', 'Statistics and research'],
  },
  X: {
    name: 'X',
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultAnimatedFormat: 'gif',
    mediaNote: MP4_NOTE,
    visualLabel: 'Post image',
    recommendedCategories: ['Minimal typography', 'Statistics and research', 'Photography-based'],
  },
  Website: {
    name: 'Blog',
    supportedFormats: ['blog', 'landscape'],
    defaultFormat: 'blog',
    defaultAnimatedFormat: 'gif',
    mediaNote: MP4_NOTE,
    visualLabel: 'Featured image',
    recommendedCategories: ['Conceptual illustrations', 'Editorial and magazine-style', 'Photography-based'],
  },
};

export const platformSpec = (platform: string): PlatformSpec => SPECS[platform] ?? SPECS.LinkedIn;
