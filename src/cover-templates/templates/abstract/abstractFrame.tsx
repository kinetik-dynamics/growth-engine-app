import React from 'react';
import type {
  EditableFieldSchema,
  FieldSelectOption,
  TemplateContent,
  TemplateFormat,
} from '../types';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

export type TitleAnchor =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'center-left';

export interface AbstractArtworkVariant {
  value: string;
  label: string;
  swatches: string[];
  squareSrc: string;
  wideSrc: string;
  /** Optional fallback title color automatically suggested when switching dark/light variants */
  defaultTitleColor?: string;
}

export interface AbstractPlateProps {
  format: TemplateFormat;
  width: number;
  height: number;
  content: TemplateContent;
  variants: AbstractArtworkVariant[];
  titleAnchor: TitleAnchor;
  titleFontClass: string;
  titleWeight?: number;
  titleItalic?: boolean;
  titleTracking?: string;
  titleLineHeight?: number;
  titleSizeScale?: number;
  titleMaxWidthPct?: number;
  objectPositionSquare?: string;
  objectPositionWide?: string;
  backdropColor?: string;
  altText: string;
}

/**
 * Pure two-element gallery frame for Premium Abstract Templates (226–275):
 *   1. Full-bleed, GPU-rendered 3D / editorial abstract artwork (native square + widescreen compositions)
 *   2. Single short editable title that complements the artwork and can be hidden cleanly
 * Zero subtitles, footers, badges, buttons, or decorative UI chrome.
 */
export const AbstractPlate: React.FC<AbstractPlateProps> = ({
  format,
  width,
  height,
  content,
  variants,
  titleAnchor,
  titleFontClass,
  titleWeight = 400,
  titleItalic = false,
  titleTracking = '-0.025em',
  titleLineHeight = 1.04,
  titleSizeScale = 1,
  titleMaxWidthPct = 44,
  objectPositionSquare = 'center center',
  objectPositionWide = 'center center',
  backdropColor = '#F5F2EC',
  altText,
}) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);

  const selectedKey = content.artworkVariant || variants[0]?.value;
  const activeVariant = variants.find(v => v.value === selectedKey) || variants[0];
  const imgSrc = wide ? activeVariant.wideSrc : activeVariant.squareSrc;

  const showTitle = content.showTitle !== 'false';
  const titleText = (content.title || '').trim();
  const hasVisibleTitle = showTitle && titleText.length > 0;
  const titleColor = content.titleColor || activeVariant.defaultTitleColor || '#18181B';

  const padX = format === 'blog' ? 84 : wide ? 64 : 68;
  const padY = format === 'blog' ? 66 : wide ? 48 : tall ? 84 : 68;

  const baseSize = format === 'blog' ? 66 : wide ? 48 : tall ? 70 : 62;
  const fontSize = Math.round(baseSize * titleSizeScale);

  const align: 'left' | 'right' =
    titleAnchor === 'top-right' || titleAnchor === 'bottom-right' ? 'right' : 'left';

  const positionStyle: React.CSSProperties = {
    position: 'absolute',
    zIndex: 20,
    pointerEvents: 'none',
    maxWidth: `${wide ? Math.min(44, titleMaxWidthPct) : Math.min(58, titleMaxWidthPct + 6)}%`,
    textAlign: align,
  };

  if (titleAnchor === 'top-left') {
    positionStyle.top = padY;
    positionStyle.left = padX;
  } else if (titleAnchor === 'top-right') {
    positionStyle.top = padY;
    positionStyle.right = padX;
  } else if (titleAnchor === 'bottom-left') {
    positionStyle.bottom = padY;
    positionStyle.left = padX;
  } else if (titleAnchor === 'bottom-right') {
    positionStyle.bottom = padY;
    positionStyle.right = padX;
  } else if (titleAnchor === 'center-left') {
    positionStyle.top = '50%';
    positionStyle.left = padX;
    positionStyle.transform = 'translateY(-50%)';
  }

  return (
    <div
      style={{ width, height, backgroundColor: backdropColor }}
      className="relative overflow-hidden select-none"
    >
      <img
        src={imgSrc}
        alt={hasVisibleTitle ? titleText : altText}
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          objectPosition: wide ? objectPositionWide : objectPositionSquare,
        }}
      />

      {hasVisibleTitle && (
        <div style={positionStyle}>
          <h1
            className={titleFontClass}
            style={{
              color: titleColor,
              fontSize,
              fontWeight: titleWeight,
              fontStyle: titleItalic ? 'italic' : 'normal',
              lineHeight: titleLineHeight,
              letterSpacing: titleTracking,
              margin: 0,
              ...clampTextStyle(3),
            }}
          >
            {titleText}
          </h1>
        </div>
      )}
    </div>
  );
};

export function buildAbstractFields(opts: {
  titleSwatches: string[];
  variants?: AbstractArtworkVariant[];
  titlePlaceholder?: string;
}): EditableFieldSchema[] {
  const fields: EditableFieldSchema[] = [
    {
      key: 'showTitle',
      label: 'Show Title',
      type: 'toggle',
      group: 'content',
      helperText: 'Hide to export pure standalone artwork',
    },
    {
      key: 'title',
      label: 'Title (2–6 words)',
      type: 'text',
      group: 'content',
      maxLength: 38,
      placeholder: opts.titlePlaceholder || 'Two to six words',
    },
    {
      key: 'titleColor',
      label: 'Title Color',
      type: 'color',
      group: 'style',
      swatches: opts.titleSwatches,
      allowCustomColor: false,
    },
  ];

  if (opts.variants && opts.variants.length > 1) {
    const options: FieldSelectOption[] = opts.variants.map(v => ({
      value: v.value,
      label: v.label,
      swatches: v.swatches,
      recommendedValues: v.defaultTitleColor ? { titleColor: v.defaultTitleColor } : undefined,
    }));
    fields.push({
      key: 'artworkVariant',
      label: 'Artwork Color Variation',
      type: 'select',
      group: 'style',
      options,
    });
  }

  return fields;
}
