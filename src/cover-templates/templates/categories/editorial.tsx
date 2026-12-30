import React from 'react';
import {
  PHOTO_PRESETS,
  PORTRAIT_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { HalftonePatternOverlay, PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   09. FASHION EDITORIAL
   Oversized Didone serif typography intersecting a dramatically cropped
   monochrome photograph. True difference-blend directly against root canvas!
============================================================================ */
const FashionEditorial: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7f5f0';

  return (
    <div
      style={{ width, height, backgroundColor: bg, isolation: 'isolate' }}
      className="relative overflow-hidden select-none"
    >
      {/* Dramatically cropped monochrome photograph offset right */}
      <div
        className="absolute overflow-hidden"
        style={
          wide
            ? { right: 0, top: 0, bottom: 0, width: '58%' }
            : { right: 0, top: tall ? '14%' : '12%', bottom: 0, width: '74%' }
        }
      >
        <img
          src={content.backgroundImage}
          alt=""
          className="w-full h-full object-cover"
          style={{
            filter: 'grayscale(100%) contrast(1.26) brightness(0.88)',
            objectPosition: 'center 18%',
          }}
        />
      </div>

      {/* Note: NO z-index wrapper so mix-blend-mode: difference blends directly against cream & dark photo! */}
      <div
        className="absolute inset-0 flex flex-col justify-between pointer-events-none"
        style={{
          padding: format === 'blog' ? '64px 72px' : wide ? '44px 56px' : tall ? '68px 54px' : '58px 54px',
          mixBlendMode: 'difference',
        }}
      >
        <div
          className="tpl-font-bodoni uppercase"
          style={{
            color: '#ffffff',
            fontSize: format === 'blog' ? 172 : wide ? 128 : tall ? 186 : 164,
            lineHeight: 0.84,
            letterSpacing: '-0.04em',
            fontWeight: 700,
            maxWidth: '94%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </div>

        <div className="flex items-end justify-between gap-8">
          <div
            className="tpl-font-bodoni italic"
            style={{
              color: '#ffffff',
              fontSize: format === 'blog' ? 58 : wide ? 44 : 58,
              lineHeight: 1.04,
              maxWidth: wide ? '46%' : '74%',
              ...clampTextStyle(2),
            }}
          >
            {content.subtitle}
          </div>
          <span
            className="tpl-font-mono uppercase shrink-0"
            style={{
              color: '#ffffff',
              fontSize: wide ? 18 : 20,
              letterSpacing: '0.26em',
            }}
          >
            {content.issueMark}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   10. NEWSPAPER FRONT PAGE
   Textured newsprint, classic masthead, giant screaming broadsheet headline,
   and one stark documentary photograph. Zero dense paragraphs.
============================================================================ */
const NewspaperFrontPage: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#eae3d2';
  const ink = '#141311';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col">
      <PaperGrainOverlay opacity={0.22} />

      <div
        className="relative z-10 h-full flex flex-col"
        style={{ padding: format === 'blog' ? '40px 64px 48px' : wide ? '28px 48px 34px' : '46px 52px 50px' }}
      >
        <div
          className="text-center pb-2.5 shrink-0"
          style={{ borderBottom: `5px double ${ink}` }}
        >
          <div
            className="tpl-font-playfair uppercase font-black"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 54 : wide ? 42 : 58,
              letterSpacing: '0.12em',
              lineHeight: 0.96,
            }}
          >
            {content.masthead}
          </div>
        </div>

        <div className={`flex-1 flex ${wide ? 'flex-row gap-10 items-stretch pt-6' : 'flex-col pt-5'}`}>
          <div className={wide ? 'w-[46%] flex flex-col justify-between' : 'shrink-0 pb-5'}>
            <h1
              className="tpl-font-playfair font-black"
              style={{
                color: ink,
                fontSize: format === 'blog' ? 98 : wide ? 70 : tall ? 112 : 92,
                lineHeight: 0.92,
                letterSpacing: '-0.035em',
                ...clampTextStyle(4),
              }}
            >
              {content.headline}
            </h1>
            {content.subhead && (
              <p
                className="tpl-font-cormorant italic font-semibold mt-4"
                style={{
                  color: '#2e2a24',
                  fontSize: format === 'blog' ? 36 : wide ? 28 : 38,
                  lineHeight: 1.15,
                  ...clampTextStyle(2),
                }}
              >
                {content.subhead}
              </p>
            )}
          </div>

          <div
            className="flex-1 overflow-hidden relative"
            style={{ border: `2px solid ${ink}`, backgroundColor: '#1c1917' }}
          >
            <img
              src={content.backgroundImage}
              alt=""
              className="w-full h-full object-cover"
              style={{ filter: 'grayscale(100%) contrast(1.24) brightness(0.96)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   11. SWISS MODERNIST POSTER
   Disciplined Josef Müller-Brockmann asymmetrical grid, bold Helvetica-style
   type, oversized vermilion geometric form, and red / black / cream palette.
============================================================================ */
const SwissModernistPoster: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f2ece0';
  const accent = content.accentColor || '#d9261c';
  const ink = '#121212';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.14} />

      {/* Oversized Swiss Geometric Composition (Red disc + black architectural bars) */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {/* Monumental vermilion circle off-axis */}
        <circle
          cx={wide ? 780 : 690}
          cy={wide ? 540 : 680}
          r={wide ? 370 : 350}
          fill={accent}
        />
        {/* Crisp intersecting black geometric counterweight */}
        <rect
          x={wide ? 560 : 120}
          y={wide ? 0 : 540}
          width={wide ? 42 : 420}
          height={wide ? 1000 : 36}
          fill={ink}
        />
        <circle
          cx={wide ? 581 : 690}
          cy={wide ? 540 : 680}
          r={wide ? 120 : 138}
          fill={bg}
        />
        <circle
          cx={wide ? 581 : 690}
          cy={wide ? 540 : 680}
          r={wide ? 46 : 52}
          fill={ink}
        />
      </svg>

      {/* Asymmetrical International Typographic Style layout */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : tall ? '82px 68px' : '68px 68px' }}
      >
        <div style={{ maxWidth: wide ? '54%' : '92%' }}>
          <h1
            className="tpl-font-archivo uppercase"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 114 : wide ? 82 : tall ? 118 : 104,
              lineHeight: 0.9,
              letterSpacing: '-0.04em',
              ...clampTextStyle(4),
            }}
          >
            {content.headline}
          </h1>
        </div>

        <div
          className="flex items-end justify-between gap-8"
          style={{ maxWidth: wide ? '52%' : '100%' }}
        >
          <p
            className="tpl-font-dmsans font-bold"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 32 : wide ? 24 : 32,
              lineHeight: 1.18,
              maxWidth: wide ? '100%' : '52%',
              ...clampTextStyle(3),
            }}
          >
            {content.subline}
          </p>
          {!wide && (
            <div
              className="tpl-font-grotesk font-bold text-right"
              style={{ color: bg, fontSize: 42, lineHeight: 0.95 }}
            >
              {content.yearMark}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   12. RETRO PRINT ADVERTISEMENT
   1960s/70s vintage print ad: halftone photography, warm yellowed paper stock,
   expressive chunky retro serif display type & vintage claim starburst.
============================================================================ */
const RetroPrintAd: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f1e2c2';
  const accent = content.accentColor || '#c84b26';
  const olive = '#233b30';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Warm aged paper edges */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ boxShadow: 'inset 0 0 110px rgba(120,86,42,0.28)' }}
      />
      <PaperGrainOverlay opacity={0.2} />

      {/* Outer double retro print border */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '44px 56px' : wide ? '32px 44px' : '46px 48px' }}
      >
        <div
          className={`flex-1 flex ${wide ? 'flex-row gap-10 items-center' : 'flex-col justify-between'} p-6 sm:p-8 relative`}
          style={{ border: `4px solid ${olive}` }}
        >
          {/* Text Column */}
          <div className={wide ? 'w-[50%] flex flex-col justify-center' : 'text-center'}>
            <h1
              className="tpl-font-fraunces font-black"
              style={{
                color: olive,
                fontSize: format === 'blog' ? 104 : wide ? 76 : tall ? 108 : 92,
                lineHeight: 0.9,
                letterSpacing: '-0.04em',
                ...clampTextStyle(3),
              }}
            >
              {content.headline}
            </h1>
            <p
              className="tpl-font-fraunces italic font-semibold mt-4"
              style={{
                color: accent,
                fontSize: format === 'blog' ? 38 : wide ? 28 : 38,
                lineHeight: 1.12,
                ...clampTextStyle(2),
              }}
            >
              {content.tagline}
            </p>
          </div>

          {/* Halftone Framed Retro Photograph */}
          <div
            className="relative overflow-hidden"
            style={{
              width: wide ? '48%' : '100%',
              height: wide ? '92%' : tall ? '56%' : '52%',
              borderRadius: wide ? '18px' : '220px 220px 14px 14px',
              border: `4px solid ${olive}`,
              backgroundColor: accent,
            }}
          >
            <img
              src={content.backgroundImage}
              alt=""
              className="w-full h-full object-cover"
              style={{
                filter: 'sepia(0.45) contrast(1.22) saturate(0.85)',
              }}
            />
            <HalftonePatternOverlay color={olive} opacity={0.22} size={8} />
          </div>

          {/* Vintage Starburst Seal */}
          {content.sealText && (
            <div
              className="absolute flex items-center justify-center text-center"
              style={{
                right: wide ? 26 : 32,
                top: wide ? 24 : tall ? '38%' : '36%',
                width: wide ? 142 : 164,
                height: wide ? 142 : 164,
                transform: 'rotate(10deg)',
                zIndex: 30,
              }}
            >
              <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
                <polygon
                  fill={accent}
                  stroke={bg}
                  strokeWidth="4"
                  points="80,4 94,26 118,14 120,40 146,42 134,66 156,80 134,94 146,118 120,120 118,146 94,134 80,156 66,134 42,146 40,120 14,118 26,94 4,80 26,66 14,42 40,40 42,14 66,26"
                />
              </svg>
              <span
                className="relative z-10 tpl-font-anton uppercase text-center px-3"
                style={{ color: bg, fontSize: wide ? 24 : 28, lineHeight: 0.96 }}
              >
                {content.sealText}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   13. ART DIRECTION COVER
   Contemporary art magazine cover: striking isolated reflective sculpture
   surreally staged inside a bold chromatic frame with oversized title type.
============================================================================ */
const ArtDirectionCover: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#1e3a8a';
  const accent = content.accentColor || '#fde047';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Surreal oversized background chromatic halo */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: wide ? height * 1.15 : width * 0.92,
          height: wide ? height * 1.15 : width * 0.92,
          left: '50%',
          top: '52%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: accent,
        }}
      />

      {/* Surreal cropped sculptural object stage */}
      <div
        className="absolute overflow-hidden"
        style={{
          left: '50%',
          top: '52%',
          transform: 'translate(-50%, -50%)',
          width: format === 'blog' ? 680 : wide ? 460 : tall ? 700 : 620,
          height: format === 'blog' ? 660 : wide ? 460 : tall ? 860 : 660,
          borderRadius: 999,
          boxShadow: '0 40px 80px -20px rgba(0,0,0,0.45)',
        }}
      >
        <img
          src={content.backgroundImage}
          alt=""
          className="w-full h-full object-cover"
          style={{ objectPosition: '36% 45%', transform: 'scale(1.12)', filter: 'contrast(1.15)' }}
        />
      </div>

      {/* Giant Edge-to-Edge Magazine Masthead */}
      <div
        className="relative z-20 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '40px 56px' : wide ? '26px 44px' : '48px 46px' }}
      >
        <h1
          className="tpl-font-syne uppercase font-extrabold text-center whitespace-nowrap"
          style={{
            color: '#ffffff',
            fontSize: format === 'blog' ? 128 : wide ? 96 : tall ? 108 : 104,
            lineHeight: 0.9,
            letterSpacing: '-0.04em',
            textShadow: '0 14px 36px rgba(0,0,0,0.34)',
          }}
        >
          {content.headline}
        </h1>

        <div className="flex items-end justify-between gap-6">
          <div
            className="tpl-font-dmsans font-bold"
            style={{
              color: '#111111',
              backgroundColor: accent,
              padding: '12px 24px',
              fontSize: format === 'blog' ? 32 : wide ? 24 : 32,
              lineHeight: 1.1,
            }}
          >
            {content.subline}
          </div>
          <div
            className="tpl-font-syne font-extrabold"
            style={{ color: '#ffffff', fontSize: wide ? 34 : 42, lineHeight: 0.9 }}
          >
            {content.edition}
          </div>
        </div>
      </div>
    </div>
  );
};

export const EDITORIAL_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'editorial-fashion',
    name: 'Fashion Editorial',
    category: 'Editorial and magazine-style',
    tags: ['fashion', 'monochrome', 'bodoni', 'serif', 'magazine', 'dramatic'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'PURE FORM',
      subtitle: 'Quiet confidence never shouts.',
      issueMark: 'NO. 09',
      backgroundImage: '/photos/founder-portrait-3.jpg',
      bgColor: '#f7f5f0',
    },
    fields: [
      { key: 'headline', label: 'Display Title', type: 'text', group: 'content', maxLength: 18 },
      { key: 'subtitle', label: 'Italic Statement', type: 'text', group: 'content', maxLength: 42 },
      { key: 'issueMark', label: 'Corner Mark', type: 'text', group: 'content', maxLength: 10 },
      { key: 'backgroundImage', label: 'Editorial Photograph', type: 'image', group: 'media', imagePresets: [...PORTRAIT_PRESETS, ...PHOTO_PRESETS] },
      { key: 'bgColor', label: 'Paper Tone', type: 'color', group: 'style', swatches: ['#f7f5f0', '#ffffff', '#ebe7df', '#e5e7eb'] },
    ],
    component: FashionEditorial,
  },
  {
    id: 'editorial-newspaper',
    name: 'Newspaper Front Page',
    category: 'Editorial and magazine-style',
    tags: ['newspaper', 'newsprint', 'broadsheet', 'headline', 'documentary'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      masthead: 'THE DAILY BUILDER',
      headline: 'THE OFFICE IS REBUILT.',
      subhead: 'Why small autonomous crews are outshipping 200-person firms.',
      backgroundImage: '/photos/before-renovation.jpg',
      bgColor: '#eae3d2',
    },
    fields: [
      { key: 'masthead', label: 'Newspaper Masthead', type: 'text', group: 'content', maxLength: 26 },
      { key: 'headline', label: 'Front-Page Headline', type: 'textarea', group: 'content', maxLength: 38 },
      { key: 'subhead', label: 'Short Subhead', type: 'textarea', group: 'content', maxLength: 74 },
      { key: 'backgroundImage', label: 'Documentary Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Newsprint Stock', type: 'color', group: 'style', swatches: ['#eae3d2', '#f3eee2', '#e4dfd5', '#eceae4'] },
    ],
    component: NewspaperFrontPage,
  },
  {
    id: 'editorial-swiss-modernist',
    name: 'Swiss Modernist Poster',
    category: 'Editorial and magazine-style',
    tags: ['swiss', 'modernist', 'bauhaus', 'poster', 'red', 'grid'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'ORDER OVER NOISE.',
      subline: 'Clarity is the highest-leverage system in business.',
      yearMark: '2026',
      bgColor: '#f2ece0',
      accentColor: '#d9261c',
    },
    fields: [
      { key: 'headline', label: 'Poster Headline', type: 'textarea', group: 'content', maxLength: 26 },
      { key: 'subline', label: 'Short Statement', type: 'textarea', group: 'content', maxLength: 62 },
      { key: 'yearMark', label: 'Corner Numeral', type: 'text', group: 'content', maxLength: 6 },
      { key: 'accentColor', label: 'Geometric Color', type: 'color', group: 'style', swatches: ['#d9261c', '#1d4ed8', '#ea580c', '#15803d'] },
      { key: 'bgColor', label: 'Poster Paper', type: 'color', group: 'style', swatches: ['#f2ece0', '#ffffff', '#ebe8e1', '#e5e7eb'] },
    ],
    component: SwissModernistPoster,
  },
  {
    id: 'editorial-retro-print',
    name: 'Retro Print Advertisement',
    category: 'Editorial and magazine-style',
    tags: ['retro', 'vintage', 'halftone', 'print', 'ad', 'nostalgic'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'Built the Honest Way.',
      tagline: 'Zero shortcuts. On budget since day one.',
      sealText: 'FIELD PROVEN',
      backgroundImage: '/photos/modern-villa-exterior.jpg',
      bgColor: '#f1e2c2',
      accentColor: '#c84b26',
    },
    fields: [
      { key: 'headline', label: 'Display Headline', type: 'textarea', group: 'content', maxLength: 32 },
      { key: 'tagline', label: 'Vintage Tagline', type: 'text', group: 'content', maxLength: 54 },
      { key: 'sealText', label: 'Starburst Stamp', type: 'text', group: 'content', maxLength: 16 },
      { key: 'backgroundImage', label: 'Halftone Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Retro Ink', type: 'color', group: 'style', swatches: ['#c84b26', '#1e40af', '#991b1b', '#b45309'] },
      { key: 'bgColor', label: 'Aged Paper', type: 'color', group: 'style', swatches: ['#f1e2c2', '#efe7d6', '#e6dfc8', '#f5e9dc'] },
    ],
    component: RetroPrintAd,
  },
  {
    id: 'editorial-art-direction',
    name: 'Art Direction Cover',
    category: 'Editorial and magazine-style',
    tags: ['art', 'magazine', 'surreal', 'cover', 'sculpture', 'bold'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'OBSERVER',
      subline: 'The Architecture of Scale',
      edition: '013',
      backgroundImage: '/photos/art-object.jpg',
      bgColor: '#1e3a8a',
      accentColor: '#fde047',
    },
    fields: [
      { key: 'headline', label: 'Cover Title', type: 'text', group: 'content', maxLength: 14 },
      { key: 'subline', label: 'Feature Strip', type: 'text', group: 'content', maxLength: 36 },
      { key: 'edition', label: 'Issue Number', type: 'text', group: 'content', maxLength: 6 },
      { key: 'backgroundImage', label: 'Centerpiece Art Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Backdrop Color', type: 'color', group: 'style', swatches: ['#1e3a8a', '#be123c', '#064e3b', '#111111', '#581c87'] },
      { key: 'accentColor', label: 'Halo & Strip Color', type: 'color', group: 'style', swatches: ['#fde047', '#fb923c', '#38bdf8', '#f472b6', '#ffffff'] },
    ],
    component: ArtDirectionCover,
  },
];
