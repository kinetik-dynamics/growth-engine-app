import React from 'react';
import {
  CUTOUT_PRESETS,
  PHOTO_PRESETS,
  PORTRAIT_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   47. FOUNDER IN FOCUS
   Full-bleed editorial portrait with bold overlapping campaign typography.
   Contemporary personal brand campaign aesthetic — zero corporate clutter.
============================================================================ */
const FounderInFocus: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#f5c469';

  return (
    <div style={{ width, height, backgroundColor: '#111113' }} className="relative overflow-hidden select-none">
      <img
        src={content.authorPhoto}
        alt={content.authorName}
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          objectPosition: wide ? 'center 20%' : 'center 16%',
          filter: 'contrast(1.08) saturate(0.95)',
        }}
      />
      {/* Rich bottom campaign fade */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(12,12,14,0.06) 0%, rgba(12,12,14,0.18) 44%, rgba(12,12,14,0.88) 82%, rgba(12,12,14,0.96) 100%)',
        }}
      />
      <PaperGrainOverlay opacity={0.12} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '64px 88px' : wide ? '44px 68px' : tall ? '82px 64px' : '68px 64px' }}
      >
        <h1
          className="tpl-font-anton uppercase text-white"
          style={{
            fontSize: format === 'blog' ? 142 : wide ? 102 : tall ? 150 : 132,
            lineHeight: 0.88,
            letterSpacing: '-0.02em',
            maxWidth: '96%',
            textShadow: '0 20px 50px rgba(0,0,0,0.45)',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        <div
          className="tpl-font-instrument italic mt-4"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 52 : wide ? 40 : 54,
            lineHeight: 1.05,
          }}
        >
          {content.authorName}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   48. PERSONAL SIGNATURE
   True transparent PNG portrait cutout combined with a sweeping handwritten
   signature, warm textured paper backdrop, expressive brush accent & statement.
============================================================================ */
const PersonalSignature: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#efe6d8';
  const accent = content.accentColor || '#c84b31';
  const ink = '#1a1817';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.2} />

      {/* Expressive organic painted brush circle behind cutout */}
      <svg
        viewBox="0 0 600 600"
        className="absolute pointer-events-none"
        style={
          wide
            ? { right: '4%', bottom: '-6%', width: '48%', height: '94%' }
            : { right: '-8%', bottom: '-4%', width: '76%', height: '68%' }
        }
      >
        <circle cx="320" cy="340" r="245" fill={accent} opacity="0.88" />
        <circle cx="320" cy="340" r="268" fill="none" stroke={ink} strokeWidth="3" strokeDasharray="18 14" opacity="0.35" />
      </svg>

      {/* Razor-Sharp Transparent PNG Portrait Cutout */}
      <img
        src={content.subjectImage}
        alt={content.signatureName}
        className="absolute bottom-0 pointer-events-none"
        style={{
          right: wide ? '5%' : tall ? '-2%' : '-6%',
          height: wide ? '94%' : tall ? '68%' : '74%',
          width: 'auto',
          maxWidth: 'none',
          objectFit: 'contain',
          filter: 'drop-shadow(0 24px 36px rgba(26,24,23,0.28))',
        }}
      />

      {/* Left Statement + Sweeping Handwritten Signature */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{
          padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : tall ? '78px 64px' : '64px 58px',
          maxWidth: wide ? '56%' : '84%',
        }}
      >
        <h1
          className="tpl-font-fraunces font-bold"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 78 : 64,
            lineHeight: 1.0,
            letterSpacing: '-0.03em',
            ...clampTextStyle(4),
          }}
        >
          {content.statement}
        </h1>

        <div className="mt-auto">
          <div
            className="tpl-font-reenie"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 114 : wide ? 86 : tall ? 106 : 90,
              lineHeight: 0.78,
              transform: 'rotate(-4deg)',
              transformOrigin: 'left center',
            }}
          >
            {content.signatureName}
          </div>
          {/* Calligraphic ink flourish beneath signature */}
          <svg viewBox="0 0 360 28" style={{ width: wide ? 230 : 240, height: 20, marginTop: 4 }}>
            <path
              d="M 6 18 Q 130 4, 348 14"
              fill="none"
              stroke={ink}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   49. MAGAZINE INTERVIEW
   Asymmetric GQ/Kinfolk portrait-led interview cover: stark portrait half,
   giant Bodoni name typography, and one punchy pull-statement. Zero dense text.
============================================================================ */
const MagazineInterview: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#faf8f4';
  const accent = content.accentColor || '#991b1b';
  const ink = '#141413';

  return (
    <div
      style={{ width, height, backgroundColor: bg }}
      className={`relative overflow-hidden select-none flex ${tall ? 'flex-col' : 'flex-row'}`}
    >
      {/* Stark Cropped Editorial Portrait Side */}
      <div
        className="relative overflow-hidden shrink-0"
        style={{
          width: tall ? '100%' : wide ? '44%' : '46%',
          height: tall ? '56%' : '100%',
        }}
      >
        <img
          src={content.authorPhoto}
          alt={content.personName}
          className="w-full h-full object-cover"
          style={{ objectPosition: 'center 18%', filter: 'contrast(1.08)' }}
        />
      </div>

      {/* Editorial Interview Typography Side */}
      <div
        className="flex-1 flex flex-col justify-between"
        style={{
          padding: format === 'blog' ? '68px 72px' : wide ? '44px 52px' : tall ? '54px 64px' : '64px 52px',
        }}
      >
        <div>
          <h1
            className="tpl-font-bodoni uppercase font-bold"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 104 : wide ? 74 : tall ? 96 : 82,
              lineHeight: 0.88,
              letterSpacing: '-0.04em',
              ...clampTextStyle(2),
            }}
          >
            {content.personName}
          </h1>
          <div style={{ width: 72, height: 4, backgroundColor: accent, marginTop: 24 }} />
        </div>

        <blockquote className="mt-auto pt-6">
          <p
            className="tpl-font-cormorant italic font-semibold"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 54 : wide ? 40 : tall ? 56 : 48,
              lineHeight: 1.12,
              ...clampTextStyle(4),
            }}
          >
            “{content.statement}”
          </p>
        </blockquote>
      </div>
    </div>
  );
};

/* ============================================================================
   50. BEHIND THE SCENES
   Candid workplace documentary photograph overlaid with authentic hand-drawn
   chalk/marker arrows, circled detail, and warm personal reflection.
============================================================================ */
const BehindTheScenes: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const marker = content.accentColor || '#fde047';

  return (
    <div style={{ width, height, backgroundColor: '#171513' }} className="relative overflow-hidden select-none">
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          filter: 'contrast(1.06) brightness(0.76) saturate(0.92)',
          objectPosition: 'center center',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,16,14,0.48) 0%, rgba(18,16,14,0.12) 45%, rgba(18,16,14,0.84) 100%)',
        }}
      />
      <PaperGrainOverlay opacity={0.14} dark />

      {/* Authentic Hand-Drawn Annotation Circle + Arrow pointing into candid scene */}
      <svg viewBox="0 0 1000 800" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Hand-sketched circle highlighting candid detail */}
        <ellipse
          cx="545"
          cy="390"
          rx="148"
          ry="112"
          fill="none"
          stroke={marker}
          strokeWidth="6"
          strokeDasharray="620 42"
          transform="rotate(-8 545 390)"
          strokeLinecap="round"
        />
        {/* Sweeping hand-drawn arrow from upper-left note */}
        <path
          d="M 275 180 C 350 185, 395 235, 428 292"
          fill="none"
          stroke={marker}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 398 282 L 430 296 L 436 260"
          fill="none"
          stroke={marker}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Handwritten Margin Note + Bottom Candid Reflection */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 84px' : wide ? '44px 64px' : tall ? '76px 64px' : '64px 64px' }}
      >
        <div
          className="tpl-font-caveat font-bold"
          style={{
            color: marker,
            fontSize: format === 'blog' ? 62 : wide ? 48 : 60,
            lineHeight: 0.96,
            maxWidth: '46%',
            transform: 'rotate(-3deg)',
            textShadow: '0 6px 20px rgba(0,0,0,0.65)',
          }}
        >
          {content.arrowNote}
        </div>

        <div style={{ maxWidth: wide ? '78%' : '96%' }}>
          <h1
            className="tpl-font-dmsans font-extrabold text-white"
            style={{
              fontSize: format === 'blog' ? 68 : wide ? 48 : tall ? 70 : 60,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
              textShadow: '0 12px 32px rgba(0,0,0,0.55)',
              ...clampTextStyle(2),
            }}
          >
            {content.reflection}
          </h1>
        </div>
      </div>
    </div>
  );
};

export const PERSONAL_BRANDING_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'brand-founder-in-focus',
    name: 'Founder in Focus',
    category: 'Personal branding',
    tags: ['founder', 'campaign', 'portrait', 'bold', 'overlapping', 'personal brand'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'BUILD FOR TEN YEARS.',
      authorName: 'Daniel Mercer',
      authorPhoto: '/photos/founder-portrait-1.jpg',
      accentColor: '#f5c469',
    },
    fields: [
      { key: 'headline', label: 'Campaign Headline', type: 'textarea', group: 'content', maxLength: 32 },
      { key: 'authorName', label: 'Your Name', type: 'text', group: 'author', maxLength: 28 },
      { key: 'authorPhoto', label: 'Editorial Portrait', type: 'image', group: 'media', imagePresets: PORTRAIT_PRESETS },
      { key: 'accentColor', label: 'Name Accent', type: 'color', group: 'style', swatches: ['#f5c469', '#ffffff', '#38bdf8', '#fb7185'] },
    ],
    component: FounderInFocus,
  },
  {
    id: 'brand-personal-signature',
    name: 'Personal Signature',
    category: 'Personal branding',
    tags: ['cutout', 'signature', 'handwritten', 'portrait', 'warm', 'personal'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      statement: 'Real growth feels calm when the system holds.',
      signatureName: 'Claire Sato',
      subjectImage: '/photos/founder-cutout-2.png',
      bgColor: '#efe6d8',
      accentColor: '#c84b31',
    },
    fields: [
      { key: 'statement', label: 'Personal Statement', type: 'textarea', group: 'content', maxLength: 64 },
      { key: 'signatureName', label: 'Handwritten Signature', type: 'text', group: 'author', maxLength: 24 },
      { key: 'subjectImage', label: 'Portrait Cutout (PNG)', type: 'image', group: 'media', imagePresets: CUTOUT_PRESETS },
      { key: 'accentColor', label: 'Brush & Signature Ink', type: 'color', group: 'style', swatches: ['#c84b31', '#1d4ed8', '#15803d', '#9333ea'] },
      { key: 'bgColor', label: 'Textured Paper', type: 'color', group: 'style', swatches: ['#efe6d8', '#f5f4f0', '#e8ede9', '#edf2f7'] },
    ],
    component: PersonalSignature,
  },
  {
    id: 'brand-magazine-interview',
    name: 'Magazine Interview',
    category: 'Personal branding',
    tags: ['interview', 'magazine', 'gq', 'kinfolk', 'portrait', 'asymmetric'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      personName: 'CLAIRE SATO',
      statement: 'We stopped chasing noisy funnels and built one library of undeniable proof.',
      authorPhoto: '/photos/founder-portrait-2.jpg',
      bgColor: '#faf8f4',
      accentColor: '#991b1b',
    },
    fields: [
      { key: 'personName', label: 'Featured Name', type: 'text', group: 'author', maxLength: 24 },
      { key: 'statement', label: 'Interview Statement', type: 'textarea', group: 'content', maxLength: 92 },
      { key: 'authorPhoto', label: 'Portrait Photograph', type: 'image', group: 'media', imagePresets: PORTRAIT_PRESETS },
      { key: 'accentColor', label: 'Rule Accent', type: 'color', group: 'style', swatches: ['#991b1b', '#1d4ed8', '#14532d', '#18181b'] },
      { key: 'bgColor', label: 'Page Stock', type: 'color', group: 'style', swatches: ['#faf8f4', '#ffffff', '#f2ece1', '#f3f4f6'] },
    ],
    component: MagazineInterview,
  },
  {
    id: 'brand-behind-the-scenes',
    name: 'Behind the Scenes',
    category: 'Personal branding',
    tags: ['candid', 'documentary', 'handwritten', 'arrows', 'notes', 'authentic'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      arrowNote: '6:30 AM sketches before client calls',
      reflection: 'Everything worth shipping starts messy on a real desk.',
      backgroundImage: '/photos/studio-moment-1.jpg',
      accentColor: '#fde047',
    },
    fields: [
      { key: 'arrowNote', label: 'Handwritten Arrow Note', type: 'text', group: 'content', maxLength: 42 },
      { key: 'reflection', label: 'Personal Reflection', type: 'textarea', group: 'content', maxLength: 68 },
      { key: 'backgroundImage', label: 'Candid Workplace Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Chalk / Marker Color', type: 'color', group: 'style', swatches: ['#fde047', '#ffffff', '#38bdf8', '#fb923c'] },
    ],
    component: BehindTheScenes,
  },
];
