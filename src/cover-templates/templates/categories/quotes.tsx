import React from 'react';
import {
  PORTRAIT_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   27. PORTRAIT QUOTE
   Full-height dramatic black-and-white portrait with colossal quotation marks
   and a short quote layered straight into the dark negative space.
============================================================================ */
const PortraitQuote: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#f5c469';

  return (
    <div style={{ width, height, backgroundColor: '#09090b' }} className="relative overflow-hidden select-none">
      {/* Full-height stark monochrome portrait */}
      <img
        src={content.authorPhoto}
        alt={content.authorName}
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          filter: 'grayscale(100%) contrast(1.22) brightness(0.86)',
          objectPosition: wide ? '82% 16%' : '76% 14%',
        }}
      />
      {/* Sculpted dark negative space pocket on left/bottom */}
      <div
        className="absolute inset-0"
        style={{
          background: wide
            ? 'linear-gradient(95deg, rgba(8,8,10,0.96) 0%, rgba(8,8,10,0.88) 44%, rgba(8,8,10,0.18) 76%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(8,8,10,0.16) 0%, rgba(8,8,10,0.34) 36%, rgba(8,8,10,0.94) 70%, rgba(8,8,10,0.98) 100%)',
        }}
      />
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{
          padding: format === 'blog' ? '72px 88px' : wide ? '48px 68px' : tall ? '84px 68px' : '72px 68px',
          maxWidth: wide ? '62%' : '100%',
        }}
      >
        <div
          className="tpl-font-playfair font-black"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 190 : wide ? 140 : 184,
            lineHeight: 0.55,
            marginBottom: 14,
          }}
        >
          “
        </div>
        <blockquote
          className="tpl-font-instrument text-white"
          style={{
            fontSize: format === 'blog' ? 76 : wide ? 56 : tall ? 78 : 68,
            lineHeight: 1.04,
            letterSpacing: '-0.015em',
            ...clampTextStyle(4),
          }}
        >
          {content.quote}
        </blockquote>
        <div
          className="tpl-font-dmsans uppercase font-bold mt-7"
          style={{ color: accent, fontSize: wide ? 20 : 24, letterSpacing: '0.16em' }}
        >
          — {content.authorName}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   28. HIGHLIGHTED PASSAGE
   Quote presented like a photographed page from a real hardcover book, with
   realistic hand-drawn yellow marker stroke over the key phrase & paper grain.
============================================================================ */
const HighlightedPassage: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5eedc';
  const marker = content.accentColor || '#fde047';
  const ink = '#1f1c18';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Realistic physical book spine gutter shadow on left edge */}
      <div
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{
          width: wide ? 130 : 110,
          background:
            'linear-gradient(90deg, rgba(60,46,30,0.34) 0%, rgba(60,46,30,0.12) 40%, transparent 100%)',
        }}
      />
      {/* Warm sunlight diagonal fall across book page */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,252,240,0.5) 0%, transparent 45%, rgba(120,96,64,0.12) 100%)',
        }}
      />
      <PaperGrainOverlay opacity={0.22} />

      <div
        className="relative z-10 h-full flex flex-col justify-center"
        style={{
          padding: format === 'blog' ? '72px 130px 72px 170px' : wide ? '48px 96px 48px 132px' : tall ? '96px 84px 96px 118px' : '82px 76px 82px 112px',
        }}
      >
        {/* Subtle book page number */}
        <div
          className="tpl-font-cormorant italic mb-8"
          style={{ color: '#8a7f6d', fontSize: wide ? 24 : 28 }}
        >
          {content.bookChapter}
        </div>

        {/* Book typeset passage with realistic marker highlight */}
        <p
          className="tpl-font-cormorant"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 60 : wide ? 44 : tall ? 62 : 54,
            lineHeight: 1.38,
            fontWeight: 500,
          }}
        >
          <span style={{ opacity: 0.62 }}>{content.beforeText} </span>
          <span
            style={{
              backgroundImage: `linear-gradient(104deg, ${hexToRgba(marker, 0)} 0.9%, ${hexToRgba(marker, 0.92)} 2.4%, ${hexToRgba(marker, 0.85)} 97%, ${hexToRgba(marker, 0)} 99%)`,
              padding: '2px 10px 4px 10px',
              borderRadius: '6px 10px 8px 4px',
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
              fontWeight: 700,
              color: '#14120f',
            }}
          >
            {content.highlightedText}
          </span>
          <span style={{ opacity: 0.62 }}> {content.afterText}</span>
        </p>

        {content.authorName && (
          <div
            className="tpl-font-caveat font-bold mt-10"
            style={{
              color: '#574e40',
              fontSize: format === 'blog' ? 46 : wide ? 36 : 46,
              transform: 'rotate(-1.2deg)',
            }}
          >
            — {content.authorName}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   29. LETTERPRESS QUOTE
   Tactile debossed serif typography pressed into thick cotton cardstock with
   warm directional studio lighting and a blind-debossed plate edge.
============================================================================ */
const LetterpressQuote: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#e9e2d5';
  const ink = content.accentColor || '#3a332c';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex items-center justify-center">
      {/* Warm directional light from upper-left across thick cotton rag stock */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.48) 0%, transparent 48%, rgba(92,76,58,0.18) 100%)',
        }}
      />
      <PaperGrainOverlay opacity={0.25} />

      {/* Blind-debossed physical letterpress plate impression */}
      <div
        className="relative z-10 flex flex-col items-center justify-center text-center"
        style={{
          width: width - (wide ? 128 : 112),
          height: height - (wide ? 104 : 112),
          padding: format === 'blog' ? '64px 104px' : wide ? '44px 76px' : tall ? '96px 76px' : '78px 76px',
          border: '2px solid rgba(92,76,58,0.18)',
          boxShadow:
            'inset 3px 3px 8px rgba(72,58,42,0.16), inset -3px -3px 8px rgba(255,255,255,0.72), 1px 1px 0 rgba(255,255,255,0.75)',
        }}
      >
        <blockquote
          className="tpl-font-playfair font-bold"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 74 : wide ? 54 : tall ? 76 : 66,
            lineHeight: 1.14,
            letterSpacing: '-0.02em',
            textShadow: '0 2px 1px rgba(255,255,255,0.88), 0 -1px 1px rgba(30,22,14,0.38)',
            ...clampTextStyle(4),
          }}
        >
          “{content.quote}”
        </blockquote>

        <div
          className="tpl-font-cormorant uppercase font-bold mt-10"
          style={{
            color: hexToRgba(ink, 0.78),
            fontSize: wide ? 24 : 28,
            letterSpacing: '0.26em',
            textShadow: '0 1px 1px rgba(255,255,255,0.85)',
          }}
        >
          {content.authorName}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   30. QUOTE SCULPTURE
   Monumental 3D extruded quotation-mark object casting soft studio shadow,
   with a punchy quote integrated directly into the sculptural composition.
============================================================================ */
const QuoteSculpture: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#1b263b';
  const accent = content.accentColor || '#f28444';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Studio radial cyclorama glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 30% 35%, ${hexToRgba(accent, 0.24)} 0%, transparent 62%)`,
        }}
      />

      {/* Sculptural 3D Extruded Quotation Mark Monument */}
      <div
        className="absolute pointer-events-none select-none tpl-font-playfair font-black"
        style={{
          left: wide ? '4%' : '5%',
          top: wide ? '-8%' : '-2%',
          fontSize: format === 'blog' ? 680 : wide ? 480 : tall ? 640 : 580,
          lineHeight: 0.78,
          color: accent,
          textShadow: `
            4px 4px 0 #c96228,
            8px 8px 0 #b3521c,
            12px 12px 0 #9d4515,
            16px 16px 0 #87390f,
            20px 20px 0 #702e0a,
            24px 24px 0 #5b2407,
            42px 54px 60px rgba(0,0,0,0.58)
          `,
          opacity: 0.94,
        }}
      >
        “
      </div>

      {/* Quote integrated boldly across the foreground of the sculpture */}
      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{
          padding: format === 'blog' ? '76px 96px' : wide ? '52px 72px' : tall ? '96px 76px' : '80px 76px',
          paddingLeft: wide ? '30%' : 76,
        }}
      >
        <blockquote
          className="tpl-font-dmsans font-bold text-white"
          style={{
            fontSize: format === 'blog' ? 64 : wide ? 46 : tall ? 66 : 58,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            textShadow: '0 14px 36px rgba(0,0,0,0.42)',
            ...clampTextStyle(4),
          }}
        >
          {content.quote}
        </blockquote>
        <div
          className="tpl-font-mono uppercase font-bold mt-7"
          style={{ color: accent, fontSize: wide ? 20 : 24, letterSpacing: '0.18em' }}
        >
          {content.authorName}
        </div>
      </div>
    </div>
  );
};

export const QUOTE_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'quote-portrait',
    name: 'Portrait Quote',
    category: 'Quotes and thought leadership',
    tags: ['portrait', 'monochrome', 'black and white', 'quote', 'dramatic'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      quote: 'Standards are set by what you walk past on a busy Tuesday.',
      authorName: 'MARCUS VANCE',
      authorPhoto: '/photos/founder-portrait-3.jpg',
      accentColor: '#f5c469',
    },
    fields: [
      { key: 'quote', label: 'Quote', type: 'textarea', group: 'content', maxLength: 92 },
      { key: 'authorName', label: 'Author Name', type: 'text', group: 'author', maxLength: 32 },
      { key: 'authorPhoto', label: 'Portrait Photo', type: 'image', group: 'media', imagePresets: PORTRAIT_PRESETS },
      { key: 'accentColor', label: 'Quote Mark Accent', type: 'color', group: 'style', swatches: ['#f5c469', '#ffffff', '#38bdf8', '#fb7185'] },
    ],
    component: PortraitQuote,
  },
  {
    id: 'quote-highlighted-passage',
    name: 'Highlighted Passage',
    category: 'Quotes and thought leadership',
    tags: ['book', 'highlighter', 'marker', 'paper', 'reading', 'passage'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      bookChapter: 'Chapter IV · On Leverage',
      beforeText: 'Most teams mistake motion for momentum. In reality,',
      highlightedText: 'the fastest companies simply eliminate the same bottleneck once and never solve it again.',
      afterText: 'Everything else is administrative theater.',
      authorName: 'Daniel Mercer',
      bgColor: '#f5eedc',
      accentColor: '#fde047',
    },
    fields: [
      { key: 'bookChapter', label: 'Page Header / Chapter', type: 'text', group: 'content', maxLength: 32 },
      { key: 'beforeText', label: 'Lead-in Text', type: 'textarea', group: 'content', maxLength: 76 },
      { key: 'highlightedText', label: 'Highlighted Quote Phrase', type: 'textarea', group: 'content', maxLength: 115 },
      { key: 'afterText', label: 'Trailing Text', type: 'text', group: 'content', maxLength: 64 },
      { key: 'authorName', label: 'Margin Attribution', type: 'text', group: 'author', maxLength: 32 },
      { key: 'accentColor', label: 'Highlighter Marker', type: 'color', group: 'style', swatches: ['#fde047', '#86efac', '#fda4af', '#7dd3fc', '#fdba74'] },
      { key: 'bgColor', label: 'Book Paper Stock', type: 'color', group: 'style', swatches: ['#f5eedc', '#faf6eb', '#efe7d2', '#f7f5f0'] },
    ],
    component: HighlightedPassage,
  },
  {
    id: 'quote-letterpress',
    name: 'Letterpress Quote',
    category: 'Quotes and thought leadership',
    tags: ['letterpress', 'embossed', 'debossed', 'cardstock', 'tactile', 'serif'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      quote: 'Build a machine you would be proud to inherit ten years from now.',
      authorName: 'CLAIRE SATO',
      bgColor: '#e9e2d5',
      accentColor: '#3a332c',
    },
    fields: [
      { key: 'quote', label: 'Quote', type: 'textarea', group: 'content', maxLength: 92 },
      { key: 'authorName', label: 'Author Name', type: 'text', group: 'author', maxLength: 32 },
      { key: 'bgColor', label: 'Cardstock Tone', type: 'color', group: 'style', swatches: ['#e9e2d5', '#f2eee6', '#dfe5df', '#e5e7eb'] },
      { key: 'accentColor', label: 'Pressed Ink Tone', type: 'color', group: 'style', swatches: ['#3a332c', '#1e293b', '#4c1d1b', '#1b362d'] },
    ],
    component: LetterpressQuote,
  },
  {
    id: 'quote-sculpture',
    name: 'Quote Sculpture',
    category: 'Quotes and thought leadership',
    tags: ['3d', 'sculpture', 'quotation', 'bold', 'dimensional', 'modern'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      quote: 'Clarity scales faster than headcount—every single time.',
      authorName: 'ARJUN PATEL',
      bgColor: '#1b263b',
      accentColor: '#f28444',
    },
    fields: [
      { key: 'quote', label: 'Short Quote', type: 'textarea', group: 'content', maxLength: 82 },
      { key: 'authorName', label: 'Author Name', type: 'text', group: 'author', maxLength: 28 },
      { key: 'bgColor', label: 'Studio Ground', type: 'color', group: 'style', swatches: ['#1b263b', '#121215', '#132a24', '#2b1629'] },
      { key: 'accentColor', label: 'Sculpture Color', type: 'color', group: 'style', swatches: ['#f28444', '#38bdf8', '#eab308', '#f43f5e'] },
    ],
    component: QuoteSculpture,
  },
];
