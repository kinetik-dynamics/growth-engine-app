import type React from 'react';

export type TemplateFormat = 'square' | 'portrait' | 'landscape' | 'blog' | 'vertical';

export type TemplateKind = 'static' | 'animated';

export type AnimatedOutputFormat = 'mp4' | 'gif' | 'png';

export type AnimationEngineKind = 'canvas2d' | 'gsap-canvas' | 'threejs';

export interface AnimationFrameState {
  format: TemplateFormat;
  width: number;
  height: number;
  /** Exact deterministic elapsed timestamp in seconds (0 .. duration) */
  time: number;
  /** Normalized progress (0 .. 1) */
  progress: number;
  duration: number;
  fps: number;
  content: TemplateContent;
}

export interface AnimatedTemplateConfig {
  duration: number;
  fps: number;
  /** Deterministic hero timestamp (seconds) used for gallery poster frame & PNG export */
  posterTime: number;
  loop: boolean;
  seamlessLoop?: boolean;
  engine: AnimationEngineKind;
  requiredAssets?: string[];
  /** Deterministic frame renderer: renders exact visual state at any timestamp `state.time` */
  renderFrame: (ctx: CanvasRenderingContext2D, state: AnimationFrameState) => void;
}

export interface FormatSpec {
  id: TemplateFormat;
  label: string;
  shortLabel: string;
  ratioLabel: string;
  width: number;
  height: number;
  usage: string;
}

export const FORMAT_SPECS: Record<TemplateFormat, FormatSpec> = {
  square: {
    id: 'square',
    label: 'Square',
    shortLabel: 'Square',
    ratioLabel: '1:1',
    width: 1080,
    height: 1080,
    usage: 'LinkedIn & Facebook',
  },
  portrait: {
    id: 'portrait',
    label: 'Portrait',
    shortLabel: 'Portrait',
    ratioLabel: '4:5',
    width: 1080,
    height: 1350,
    usage: 'LinkedIn & Social Feed',
  },
  landscape: {
    id: 'landscape',
    label: 'Landscape',
    shortLabel: 'Landscape',
    ratioLabel: '1.91:1',
    width: 1200,
    height: 628,
    usage: 'LinkedIn & Facebook Link',
  },
  blog: {
    id: 'blog',
    label: 'Blog Cover',
    shortLabel: 'Blog',
    ratioLabel: '16:9',
    width: 1600,
    height: 900,
    usage: 'Article & Editorial Cover',
  },
  vertical: {
    id: 'vertical',
    label: 'Story & Reel',
    shortLabel: 'Vertical',
    ratioLabel: '9:16',
    width: 1080,
    height: 1920,
    usage: 'Facebook Story & Reel',
  },
};

export const FORMAT_ORDER: TemplateFormat[] = ['square', 'portrait', 'landscape', 'blog', 'vertical'];

export type TemplateCategory =
  | 'Photography-based'
  | 'Editorial and magazine-style'
  | 'Conceptual illustrations'
  | 'Minimal typography'
  | 'Quotes and thought leadership'
  | 'Statistics and research'
  | 'Problem vs. solution'
  | 'Educational and informational'
  | 'Promotional and announcements'
  | 'Personal branding';

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Photography-based',
  'Editorial and magazine-style',
  'Conceptual illustrations',
  'Minimal typography',
  'Quotes and thought leadership',
  'Statistics and research',
  'Problem vs. solution',
  'Educational and informational',
  'Promotional and announcements',
  'Personal branding',
];

export type FieldType = 'text' | 'textarea' | 'image' | 'color' | 'stat' | 'toggle' | 'select';

export type FieldGroup = 'content' | 'metrics' | 'author' | 'media' | 'style';

export interface FieldSelectOption {
  value: string;
  label: string;
  swatches?: string[];
  recommendedValues?: Record<string, string>;
}

export interface EditableFieldSchema {
  key: string;
  label: string;
  type: FieldType;
  group: FieldGroup;
  maxLength?: number;
  placeholder?: string;
  helperText?: string;
  swatches?: string[];
  allowCustomColor?: boolean;
  options?: FieldSelectOption[];
  imagePresets?: { label: string; url: string }[];
}

export type TemplateContent = Record<string, string>;

export interface TemplateRenderProps {
  format: TemplateFormat;
  width: number;
  height: number;
  content: TemplateContent;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: TemplateCategory;
  tags: string[];
  supportedFormats: TemplateFormat[];
  defaultFormat: TemplateFormat;
  defaultContent: TemplateContent;
  fields: EditableFieldSchema[];
  component: React.FC<TemplateRenderProps>;
  /** Defaults to 'static' for existing 150 templates */
  templateType?: TemplateKind;
  /** Semantic template version persisted in drafts */
  version?: string;
  /** Present when templateType === 'animated' */
  animation?: AnimatedTemplateConfig;
  /** Added by the user as an HTML file. */
  custom?: boolean;
  /** Filters the user picked for it; without them they are worked out, see utils/templateFilters.ts. */
  industries?: string[];
  styles?: string[];
}

export interface SavedTemplateDesign {
  id: string;
  templateId: string;
  name: string;
  format: TemplateFormat;
  content: TemplateContent;
  updatedAt: string;
}

export const PHOTO_PRESETS: { label: string; url: string }[] = [
  { label: 'Glass Tower Dusk', url: '/photos/arch-glass-tower.jpg' },
  { label: 'Steel Construction', url: '/photos/construction-site.jpg' },
  { label: 'Luxury Residence', url: '/photos/luxury-interior.jpg' },
  { label: 'Founder Workspace', url: '/photos/executive-workspace.jpg' },
  { label: 'Concrete Atrium', url: '/photos/concrete-atrium.jpg' },
  { label: 'Skyline at Dawn', url: '/photos/urban-skyline-dawn.jpg' },
  { label: 'Steel Beam Detail', url: '/photos/site-steel-beams.jpg' },
  { label: 'Modern Limestone Villa', url: '/photos/modern-villa-exterior.jpg' },
  { label: 'Mechanical Macro', url: '/photos/macro-object.jpg' },
  { label: 'Architect Sketching', url: '/photos/studio-moment-1.jpg' },
  { label: 'Raw Excavation', url: '/photos/before-renovation.jpg' },
  { label: 'Chrome Sculpture', url: '/photos/art-object.jpg' },
  { label: 'Sunset Silhouette', url: '/photos/silhouette-sunset.jpg' },
  { label: 'Stone Arch Bridge', url: '/photos/bridge-photo.jpg' },
];

export const PORTRAIT_PRESETS: { label: string; url: string }[] = [
  { label: 'Founder Studio', url: '/photos/founder-portrait-1.jpg' },
  { label: 'Managing Partner', url: '/photos/founder-portrait-2.jpg' },
  { label: 'Executive Monochrome', url: '/photos/founder-portrait-3.jpg' },
];

export const CUTOUT_PRESETS: { label: string; url: string }[] = [
  { label: 'Founder Cutout', url: '/photos/founder-cutout-1.png' },
  { label: 'Partner Cutout', url: '/photos/founder-cutout-2.png' },
];

export const SILHOUETTE_PRESETS: { label: string; url: string }[] = [
  { label: 'Male Profile Silhouette', url: '/photos/founder-silhouette-1.png' },
  { label: 'Female Profile Silhouette', url: '/photos/founder-silhouette-2.png' },
];
