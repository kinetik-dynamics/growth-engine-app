import React from 'react';
import type { EditableFieldSchema, TemplateContent, TemplateFormat } from '../types';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';
import { PaperGrainOverlay } from '../textures';

export interface EditorialCanvasProps {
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
 * EditorialArtworkCanvas
 * Gives artwork 85-100% of the canvas while supporting:
 * - Zero-text pure visual storytelling when `headline` is blank
 * - Optional short 3-8 word editorial title integrated cleanly without UI clutter
 * - Optional uploaded replacement artwork (`artworkUrl`) preserving the frame & typography
 * - Optional subtle corner publisher/company logo (`logoUrl`) only when provided
 */
export const EditorialArtworkCanvas: React.FC<EditorialCanvasProps> = ({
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

  const padX = format === 'blog' ? 76 : wide ? 56 : 58;
  const padY = format === 'blog' ? 54 : wide ? 38 : tall ? 66 : 54;
  const titleSize = format === 'blog' ? 68 : wide ? 50 : tall ? 66 : 58;

  return (
    <div
      style={{ width, height, backgroundColor: bgColor }}
      className="relative overflow-hidden select-none"
    >
      {/* Full-bleed primary editorial illustration or user-uploaded custom artwork */}
      <div className="absolute inset-0 w-full h-full flex items-center justify-center">
        {hasCustomArt ? (
          <img
            src={artworkUrl}
            alt={headline || 'Editorial illustration'}
            className="w-full h-full object-cover"
          />
        ) : (
          children
        )}
      </div>

      {/* Subtle archival print paper grain */}
      {grainOpacity > 0 && <PaperGrainOverlay opacity={grainOpacity} dark={dark} />}

      {/* Optional subtle edge scrim ONLY when an optional headline is enabled on dense art */}
      {hasHeadline && headlineScrim && (
        <div
          className="absolute inset-x-0 pointer-events-none z-10"
          style={{
            [headlinePosition]: 0,
            height: wide ? '34%' : '26%',
            background:
              headlinePosition === 'top'
                ? `linear-gradient(to bottom, ${dark ? 'rgba(10,12,18,0.72)' : 'rgba(250,247,240,0.82)'} 0%, transparent 100%)`
                : `linear-gradient(to top, ${dark ? 'rgba(10,12,18,0.76)' : 'rgba(250,247,240,0.84)'} 0%, transparent 100%)`,
          }}
        />
      )}

      {/* Optional minimal editorial headline (renders NOTHING when blank) */}
      {hasHeadline && (
        <div
          className="absolute inset-x-0 z-20 pointer-events-none"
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
              maxWidth: headlineAlign === 'center' ? '88%' : wide ? '68%' : '86%',
              marginLeft: headlineAlign === 'center' ? 'auto' : headlineAlign === 'right' ? 'auto' : 0,
              marginRight: headlineAlign === 'center' ? 'auto' : 0,
              ...clampTextStyle(2),
            }}
          >
            {headline}
          </h1>
        </div>
      )}

      {/* Optional quiet publisher/company mark in opposite corner (only if user uploads logo) */}
      {hasLogo && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            right: padX * 0.75,
            [headlinePosition === 'top' ? 'bottom' : 'top']: padY * 0.75,
          }}
        >
          <img
            src={logoUrl}
            alt="Brand mark"
            style={{
              height: wide ? 34 : 40,
              maxWidth: 160,
              objectFit: 'contain',
              filter: dark ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))' : 'none',
            }}
          />
        </div>
      )}
    </div>
  );
};

/**
 * Reusable minimal schema builder for illustration-driven storytelling templates.
 * Deliberately excludes subtitles, footers, badges, and decorative UI labels.
 */
export function buildStoryFields(opts: {
  bgSwatches?: string[];
  accentSwatches?: string[];
  extraFields?: EditableFieldSchema[];
  includeArtworkSwap?: boolean;
  headlinePlaceholder?: string;
}): EditableFieldSchema[] {
  const fields: EditableFieldSchema[] = [
    {
      key: 'headline',
      label: 'Optional Short Headline',
      type: 'text',
      group: 'content',
      maxLength: 42,
      placeholder: opts.headlinePlaceholder || 'Leave blank for pure visual storytelling',
    },
    ...(opts.extraFields || []),
  ];

  if (opts.includeArtworkSwap !== false) {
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
      label: 'Canvas Paper / Ground',
      type: 'color',
      group: 'style',
      swatches: opts.bgSwatches,
    });
  }

  if (opts.accentSwatches && opts.accentSwatches.length > 0) {
    fields.push({
      key: 'accentColor',
      label: 'Editorial Accent Ink',
      type: 'color',
      group: 'style',
      swatches: opts.accentSwatches,
    });
  }

  return fields;
}

export function storyDefaults(overrides: TemplateContent): TemplateContent {
  return {
    headline: '',
    artworkUrl: '',
    logoUrl: '',
    ...overrides,
  };
}
