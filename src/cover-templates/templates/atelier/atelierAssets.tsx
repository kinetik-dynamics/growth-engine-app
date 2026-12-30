import React from 'react';
import type { EditableFieldSchema, TemplateContent, TemplateFormat } from '../types';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';
import { PaperGrainOverlay } from '../textures';

/**
 * Brand-new curated photography, fine-art plates, and transparent PNG cutouts
 * stored exclusively in `/photos-atelier/` — ZERO reuse of earlier `/photos/` assets!
 */
export const ATELIER_PHOTOS = {
  library: '/photos-atelier/atelier-library.jpg',
  forest: '/photos-atelier/atelier-forest.jpg',
  mountain: '/photos-atelier/atelier-mountain.jpg',
  cityscape: '/photos-atelier/atelier-cityscape.jpg',
  chromeSculpture: '/photos-atelier/atelier-sculpture-1.jpg',
  ribbonTunnel: '/photos-atelier/atelier-sculpture-2.jpg',
  chandelier: '/photos-atelier/atelier-object-2.jpg',
  blossom: '/photos-atelier/atelier-botanical-1.jpg',
  tropicalFlower: '/photos-atelier/atelier-botanical-2.jpg',
  execPortrait: '/photos-atelier/atelier-portrait-1.jpg',
  nomadPortrait: '/photos-atelier/atelier-portrait-2.jpg',
  inkPlate: '/photos-atelier/atelier-ink-plate.jpg',
  blueStairs: '/photos-atelier/atelier-arch-1.jpg',
  timberFacade: '/photos-atelier/atelier-arch-2.jpg',
  marbleCourtyard: '/photos-atelier/atelier-arch-3.jpg',
  mistyTowers: '/photos-atelier/atelier-arch-4.jpg',
  skyscrapers: '/photos-atelier/atelier-skyscraper.jpg',
  chromeBean: '/photos-atelier/atelier-chrome-bean.jpg',
  haeckelDark: '/photos-atelier/atelier-haeckel-1.jpg',
  haeckelLight: '/photos-atelier/atelier-haeckel-2.jpg',
  // Transparent PNG Cutouts (generated via OpenCV alpha matting)
  cutoutExec: '/photos-atelier/cutout-exec.png',
  cutoutNomad: '/photos-atelier/cutout-nomad.png',
  cutoutBlossom: '/photos-atelier/cutout-blossom.png',
} as const;

export const ATELIER_PHOTO_PRESETS: { label: string; url: string }[] = [
  { label: 'Hanging Library', url: ATELIER_PHOTOS.library },
  { label: 'Autumn Forest', url: ATELIER_PHOTOS.forest },
  { label: 'Sandstone Peaks', url: ATELIER_PHOTOS.mountain },
  { label: 'Arched Stone Alley', url: ATELIER_PHOTOS.cityscape },
  { label: 'Chrome Mirror Sculpture', url: ATELIER_PHOTOS.chromeSculpture },
  { label: 'Ribbon Arch Tunnel', url: ATELIER_PHOTOS.ribbonTunnel },
  { label: 'Cobalt Moroccan Stairs', url: ATELIER_PHOTOS.blueStairs },
  { label: 'Timber Architecture', url: ATELIER_PHOTOS.timberFacade },
  { label: 'Marble Colonnade', url: ATELIER_PHOTOS.marbleCourtyard },
  { label: 'Misty Steel Towers', url: ATELIER_PHOTOS.mistyTowers },
  { label: 'Glass Skyscrapers', url: ATELIER_PHOTOS.skyscrapers },
  { label: 'Liquid Chrome Reflection', url: ATELIER_PHOTOS.chromeBean },
  { label: 'Botanical Lithograph', url: ATELIER_PHOTOS.haeckelLight },
  { label: 'Executive Portrait', url: ATELIER_PHOTOS.execPortrait },
];

export const ATELIER_CUTOUT_PRESETS: { label: string; url: string }[] = [
  { label: 'Executive Cutout', url: ATELIER_PHOTOS.cutoutExec },
  { label: 'Editorial Figure Cutout', url: ATELIER_PHOTOS.cutoutNomad },
  { label: 'White Blossoms Cutout', url: ATELIER_PHOTOS.cutoutBlossom },
];

export interface AtelierCanvasProps {
  format: TemplateFormat;
  width: number;
  height: number;
  bgColor: string;
  inkColor?: string;
  dark?: boolean;
  grainOpacity?: number;
  headline?: string;
  headlineFont?: string;
  headlineAlign?: 'left' | 'center' | 'right';
  headlinePosition?: 'top' | 'bottom';
  headlineScrim?: boolean;
  logoUrl?: string;
  artworkUrl?: string;
  children: React.ReactNode;
}

/**
 * Full-bleed (90-100%) gallery art frame for Templates 176–225.
 * Supports completely text-free compositions when `headline` is blank,
 * optional short <= 6-word editorial titles, optional logo marks, and optional
 * custom artwork replacement without altering the underlying composition.
 */
export const AtelierCanvas: React.FC<AtelierCanvasProps> = ({
  format,
  width,
  height,
  bgColor,
  inkColor = '#18181b',
  dark = false,
  grainOpacity = 0.14,
  headline = '',
  headlineFont = 'tpl-font-instrument',
  headlineAlign = 'left',
  headlinePosition = 'top',
  headlineScrim = false,
  logoUrl = '',
  artworkUrl = '',
  children,
}) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const hasHeadline = Boolean(headline && headline.trim().length > 0);
  const hasLogo = Boolean(logoUrl && logoUrl.trim().length > 0);
  const hasCustomArt = Boolean(artworkUrl && artworkUrl.trim().length > 0);

  const padX = format === 'blog' ? 76 : wide ? 56 : 56;
  const padY = format === 'blog' ? 52 : wide ? 38 : tall ? 64 : 52;
  const titleSize = format === 'blog' ? 66 : wide ? 48 : tall ? 64 : 56;

  return (
    <div
      style={{ width, height, backgroundColor: bgColor }}
      className="relative overflow-hidden select-none"
    >
      <div className="absolute inset-0 w-full h-full">
        {hasCustomArt ? (
          <img
            src={artworkUrl}
            alt={headline || 'Atelier artwork'}
            className="w-full h-full object-cover"
          />
        ) : (
          children
        )}
      </div>

      {grainOpacity > 0 && <PaperGrainOverlay opacity={grainOpacity} dark={dark} />}

      {hasHeadline && headlineScrim && (
        <div
          className="absolute inset-x-0 pointer-events-none z-20"
          style={{
            [headlinePosition]: 0,
            height: wide ? '34%' : '26%',
            background:
              headlinePosition === 'top'
                ? `linear-gradient(to bottom, ${dark ? 'rgba(9,12,18,0.74)' : 'rgba(248,244,236,0.82)'} 0%, transparent 100%)`
                : `linear-gradient(to top, ${dark ? 'rgba(9,12,18,0.78)' : 'rgba(248,244,236,0.84)'} 0%, transparent 100%)`,
          }}
        />
      )}

      {hasHeadline && (
        <div
          className="absolute inset-x-0 z-30 pointer-events-none"
          style={{
            [headlinePosition]: 0,
            paddingLeft: padX,
            paddingRight: padX,
            paddingTop: headlinePosition === 'top' ? padY : 0,
            paddingBottom: headlinePosition === 'bottom' ? padY : 0,
            textAlign: headlineAlign,
          }}
        >
          <h1
            className={headlineFont}
            style={{
              color: inkColor,
              fontSize: titleSize,
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              maxWidth: headlineAlign === 'center' ? '86%' : wide ? '66%' : '84%',
              marginLeft: headlineAlign === 'center' ? 'auto' : headlineAlign === 'right' ? 'auto' : 0,
              marginRight: headlineAlign === 'center' ? 'auto' : 0,
              textShadow: dark ? '0 4px 20px rgba(0,0,0,0.45)' : 'none',
              ...clampTextStyle(2),
            }}
          >
            {headline}
          </h1>
        </div>
      )}

      {hasLogo && (
        <div
          className="absolute z-30 pointer-events-none"
          style={{
            right: padX * 0.75,
            [headlinePosition === 'top' ? 'bottom' : 'top']: padY * 0.75,
          }}
        >
          <img
            src={logoUrl}
            alt="Company mark"
            style={{
              height: wide ? 34 : 40,
              maxWidth: 160,
              objectFit: 'contain',
              filter: dark ? 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))' : 'none',
            }}
          />
        </div>
      )}
    </div>
  );
};

export function buildAtelierFields(opts: {
  primaryPhoto?: { label?: string; presets?: { label: string; url: string }[] };
  secondaryPhoto?: { label?: string; presets?: { label: string; url: string }[] };
  includeArtworkSwap?: boolean;
  bgSwatches?: string[];
  accentSwatches?: string[];
  headlinePlaceholder?: string;
}): EditableFieldSchema[] {
  const fields: EditableFieldSchema[] = [
    {
      key: 'headline',
      label: 'Optional Short Headline (max 6 words)',
      type: 'text',
      group: 'content',
      maxLength: 36,
      placeholder: opts.headlinePlaceholder || 'Leave blank for pure artwork',
    },
  ];

  if (opts.primaryPhoto) {
    fields.push({
      key: 'primaryPhoto',
      label: opts.primaryPhoto.label || 'Primary Photograph',
      type: 'image',
      group: 'media',
      imagePresets: opts.primaryPhoto.presets || ATELIER_PHOTO_PRESETS.slice(0, 10),
    });
  }

  if (opts.secondaryPhoto) {
    fields.push({
      key: 'secondaryPhoto',
      label: opts.secondaryPhoto.label || 'Secondary / Masked Photograph',
      type: 'image',
      group: 'media',
      imagePresets: opts.secondaryPhoto.presets || ATELIER_PHOTO_PRESETS.slice(2, 12),
    });
  }

  if (opts.includeArtworkSwap) {
    fields.push({
      key: 'artworkUrl',
      label: 'Replace Primary Illustration (Optional)',
      type: 'image',
      group: 'media',
    });
  }

  fields.push({
    key: 'logoUrl',
    label: 'Optional Company Logo',
    type: 'image',
    group: 'media',
  });

  if (opts.bgSwatches && opts.bgSwatches.length > 0) {
    fields.push({
      key: 'bgColor',
      label: 'Canvas Ground Color',
      type: 'color',
      group: 'style',
      swatches: opts.bgSwatches,
    });
  }

  if (opts.accentSwatches && opts.accentSwatches.length > 0) {
    fields.push({
      key: 'accentColor',
      label: 'Accent Color',
      type: 'color',
      group: 'style',
      swatches: opts.accentSwatches,
    });
  }

  return fields;
}

export function atelierDefaults(overrides: TemplateContent): TemplateContent {
  return {
    headline: '',
    logoUrl: '',
    artworkUrl: '',
    ...overrides,
  };
}
