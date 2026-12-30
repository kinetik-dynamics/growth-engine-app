import React from 'react';
import { type TemplateDefinition, type TemplateRenderProps } from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   22. OVERSIZED STATEMENT
   One monumental, tightly composed statement filling nearly the entire canvas.
   Stark black, crisp white, and one electric optional accent line.
============================================================================ */
const OversizedStatement: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0d0d0e';
  const accent = content.accentColor || '#ff4d29';
  const isLight = bg.toLowerCase() === '#f7f5f0' || bg.toLowerCase() === '#ffffff';
  const textInk = isLight ? '#0d0d0e' : '#f7f5f0';

  return (
    <div
      style={{ width, height, backgroundColor: bg }}
      className="relative overflow-hidden select-none flex flex-col justify-center"
    >
      <PaperGrainOverlay opacity={0.09} dark={!isLight} />
      <div
        className="relative z-10 flex flex-col justify-center h-full"
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '36px 56px' : tall ? '76px 56px' : '58px 56px' }}
      >
        <div
          className="tpl-font-anton uppercase"
          style={{
            color: textInk,
            fontSize: format === 'blog' ? 182 : wide ? 128 : tall ? 204 : 176,
            lineHeight: 0.87,
            letterSpacing: '-0.02em',
            ...clampTextStyle(4),
          }}
        >
          {content.statement}
        </div>
        {content.accentLine && (
          <div
            className="tpl-font-anton uppercase mt-2"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 182 : wide ? 128 : tall ? 204 : 176,
              lineHeight: 0.87,
              letterSpacing: '-0.02em',
              ...clampTextStyle(2),
            }}
          >
            {content.accentLine}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   23. KINETIC TYPOGRAPHY
   Words arranged at contrasting scales, tilts, hollow strokes, and movement
   vectors so typography itself becomes kinetic graphic artwork.
============================================================================ */
const KineticTypography: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5f2eb';
  const accent = content.accentColor || '#1d4ed8';
  const ink = '#101012';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.14} />

      {/* Background kinetic echo word (hollow outline tilted diagonally) */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ transform: 'rotate(-14deg) scale(1.12)' }}
      >
        <div
          className="tpl-font-archivo uppercase whitespace-nowrap"
          style={{
            color: 'transparent',
            WebkitTextStroke: `3px rgba(16,16,18,0.14)`,
            fontSize: format === 'blog' ? 250 : wide ? 190 : 240,
            lineHeight: 0.85,
          }}
        >
          {content.word2} {content.word2}
        </div>
      </div>

      {/* Main kinetic choreography */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '36px 56px' : tall ? '82px 58px' : '64px 58px' }}
      >
        {/* Top tilted word */}
        <div
          className="tpl-font-unbounded uppercase font-black"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 128 : wide ? 90 : tall ? 116 : 106,
            lineHeight: 0.88,
            letterSpacing: '-0.05em',
            transform: 'rotate(-3deg)',
            transformOrigin: 'left center',
          }}
        >
          {content.word1}
        </div>

        {/* Center massive kinetic pivot ribbon */}
        <div
          className="self-center my-auto px-9 py-4"
          style={{
            backgroundColor: accent,
            transform: 'rotate(3.5deg)',
            boxShadow: `14px 14px 0 ${ink}`,
          }}
        >
          <div
            className="tpl-font-anton uppercase text-white whitespace-nowrap"
            style={{
              fontSize: format === 'blog' ? 168 : wide ? 122 : tall ? 174 : 154,
              lineHeight: 0.88,
              letterSpacing: '0.01em',
            }}
          >
            {content.word2}
          </div>
        </div>

        {/* Bottom right counter-rotated italic punch */}
        <div
          className="self-end text-right tpl-font-fraunces italic font-black"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 118 : wide ? 86 : tall ? 120 : 106,
            lineHeight: 0.9,
            letterSpacing: '-0.03em',
            transform: 'rotate(-2.5deg)',
            transformOrigin: 'right center',
          }}
        >
          {content.word3}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   24. HANDWRITTEN MESSAGE
   Large, expressive handwritten ink on thick textured cotton paper with
   authentic brush underlining & circled emphasis. Zero UI chrome.
============================================================================ */
const HandwrittenMessage: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7f2e7';
  const accent = content.accentColor || '#c93b2b';
  const ink = '#1a1817';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Subtle warm paper vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ boxShadow: 'inset 0 0 120px rgba(139,115,85,0.18)' }}
      />
      <PaperGrainOverlay opacity={0.22} />

      <div
        className="relative z-10 h-full flex flex-col justify-center"
        style={{ padding: format === 'blog' ? '72px 110px' : wide ? '48px 84px' : tall ? '96px 76px' : '82px 76px' }}
      >
        <div style={{ transform: 'rotate(-1.2deg)' }}>
          <p
            className="tpl-font-caveat font-bold"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 104 : wide ? 78 : tall ? 114 : 98,
              lineHeight: 1.04,
              letterSpacing: '-0.01em',
              ...clampTextStyle(4),
            }}
          >
            {content.message}
          </p>

          {content.accentPhrase && (
            <div className="relative inline-block mt-5">
              <span
                className="tpl-font-caveat font-bold relative z-10"
                style={{
                  color: accent,
                  fontSize: format === 'blog' ? 108 : wide ? 80 : tall ? 116 : 100,
                  lineHeight: 1.0,
                }}
              >
                {content.accentPhrase}
              </span>
              {/* Hand-drawn double ink underline */}
              <svg
                viewBox="0 0 500 32"
                preserveAspectRatio="none"
                className="w-full"
                style={{ height: 26, marginTop: -4 }}
              >
                <path
                  d="M 4 14 Q 140 4, 290 14 T 494 9"
                  fill="none"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 28 26 Q 190 18, 466 23"
                  fill="none"
                  stroke={accent}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   25. BRUTALIST POSTER
   Raw neo-brutalist zine poster: acid yellow or concrete grey, colliding heavy
   black typography, jagged torn edge, stark unconventional composition.
============================================================================ */
const BrutalistPoster: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#e8ff2e';
  const ink = '#0a0a0a';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.18} />

      {/* Raw jagged black brutalist slab cutting diagonally across lower-right */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: ink,
          clipPath: wide
            ? 'polygon(58% 0%, 100% 0%, 100% 100%, 44% 100%)'
            : 'polygon(0% 58%, 100% 46%, 100% 100%, 0% 100%)',
        }}
      />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 72px' : wide ? '40px 54px' : tall ? '68px 56px' : '56px 56px' }}
      >
        {/* Top Heavy Raw Statement */}
        <div style={{ maxWidth: wide ? '52%' : '96%' }}>
          <h1
            className="tpl-font-archivo uppercase"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 116 : wide ? 82 : tall ? 118 : 104,
              lineHeight: 0.88,
              letterSpacing: '-0.05em',
              ...clampTextStyle(4),
            }}
          >
            {content.topStatement}
          </h1>
        </div>

        {/* Bottom Inverted Brutalist Block */}
        <div
          className="self-end text-right"
          style={{ maxWidth: wide ? '46%' : '96%' }}
        >
          <div
            className="tpl-font-anton uppercase"
            style={{
              color: bg,
              fontSize: format === 'blog' ? 132 : wide ? 92 : tall ? 138 : 120,
              lineHeight: 0.88,
              letterSpacing: '-0.01em',
              ...clampTextStyle(3),
            }}
          >
            {content.bottomStatement}
          </div>
          {content.rawStamp && (
            <div
              className="inline-block mt-5 px-4 py-1.5 tpl-font-mono uppercase font-bold"
              style={{
                border: `3px solid ${bg}`,
                color: bg,
                fontSize: wide ? 20 : 24,
                letterSpacing: '0.16em',
              }}
            >
              {content.rawStamp}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   26. NEGATIVE SPACE
   Extreme museum minimalism: 85% tranquil empty space, one sculpted line of
   serif typography, and one solitary symbolic mark.
============================================================================ */
const NegativeSpace: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7f5f0';
  const accent = content.accentColor || '#c93b2b';
  const isDark = bg.toLowerCase() === '#0e0f11' || bg.toLowerCase() === '#121c18';
  const ink = isDark ? '#f4f1ea' : '#18181b';

  return (
    <div
      style={{ width, height, backgroundColor: bg }}
      className="relative overflow-hidden select-none flex flex-col items-center justify-center"
    >
      <PaperGrainOverlay opacity={0.1} dark={isDark} />

      <div
        className="relative z-10 flex flex-col items-center text-center"
        style={{ padding: wide ? '0 140px' : '0 110px' }}
      >
        {/* Tiny solitary symbolic architectural plumb / sphere */}
        <svg viewBox="0 0 60 60" style={{ width: wide ? 44 : 52, height: wide ? 44 : 52, marginBottom: wide ? 36 : 48 }}>
          <line x1="30" y1="0" x2="30" y2="26" stroke={ink} strokeWidth="1.4" opacity="0.4" />
          <circle cx="30" cy="36" r="11" fill={accent} />
        </svg>

        <h1
          className="tpl-font-instrument"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 76 : wide ? 58 : tall ? 76 : 68,
            lineHeight: 1.08,
            letterSpacing: '-0.015em',
            maxWidth: wide ? 920 : 720,
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
      </div>
    </div>
  );
};

export const MINIMAL_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'minimal-oversized-statement',
    name: 'Oversized Statement',
    category: 'Minimal typography',
    tags: ['giant type', 'bold', 'statement', 'black white', 'poster', 'scroll-stopper'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      statement: 'SYSTEMS BEAT',
      accentLine: 'HEROICS.',
      bgColor: '#0d0d0e',
      accentColor: '#ff4d29',
    },
    fields: [
      { key: 'statement', label: 'Primary Statement', type: 'textarea', group: 'content', maxLength: 26 },
      { key: 'accentLine', label: 'Accent Punchline', type: 'text', group: 'content', maxLength: 16 },
      { key: 'bgColor', label: 'Canvas Ground', type: 'color', group: 'style', swatches: ['#0d0d0e', '#f7f5f0', '#ffffff', '#131b2e'] },
      { key: 'accentColor', label: 'Accent Word Color', type: 'color', group: 'style', swatches: ['#ff4d29', '#2563eb', '#eab308', '#10b981', '#e11d48'] },
    ],
    component: OversizedStatement,
  },
  {
    id: 'minimal-kinetic-typography',
    name: 'Kinetic Typography',
    category: 'Minimal typography',
    tags: ['kinetic', 'motion', 'tilted', 'poster', 'expressive', 'artwork'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      word1: 'MOVE',
      word2: 'WITHOUT',
      word3: 'friction.',
      bgColor: '#f5f2eb',
      accentColor: '#1d4ed8',
    },
    fields: [
      { key: 'word1', label: 'Top Kinetic Word', type: 'text', group: 'content', maxLength: 12 },
      { key: 'word2', label: 'Center Pivot Word', type: 'text', group: 'content', maxLength: 12 },
      { key: 'word3', label: 'Bottom Italic Word', type: 'text', group: 'content', maxLength: 14 },
      { key: 'accentColor', label: 'Ribbon Color', type: 'color', group: 'style', swatches: ['#1d4ed8', '#e11d48', '#ea580c', '#0f766e'] },
      { key: 'bgColor', label: 'Paper Tone', type: 'color', group: 'style', swatches: ['#f5f2eb', '#ffffff', '#ece8df', '#f1f5f9'] },
    ],
    component: KineticTypography,
  },
  {
    id: 'minimal-handwritten-message',
    name: 'Handwritten Message',
    category: 'Minimal typography',
    tags: ['handwritten', 'ink', 'paper', 'authentic', 'personal', 'note'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      message: 'Most businesses don’t need more leads. They need to stop losing the ones',
      accentPhrase: 'already knocking.',
      bgColor: '#f7f2e7',
      accentColor: '#c93b2b',
    },
    fields: [
      { key: 'message', label: 'Handwritten Body', type: 'textarea', group: 'content', maxLength: 110 },
      { key: 'accentPhrase', label: 'Underlined Punchline', type: 'text', group: 'content', maxLength: 28 },
      { key: 'accentColor', label: 'Highlight Ink', type: 'color', group: 'style', swatches: ['#c93b2b', '#1d4ed8', '#15803d', '#9333ea'] },
      { key: 'bgColor', label: 'Cotton Paper', type: 'color', group: 'style', swatches: ['#f7f2e7', '#ffffff', '#efe8d8', '#f3f4f6'] },
    ],
    component: HandwrittenMessage,
  },
  {
    id: 'minimal-brutalist-poster',
    name: 'Brutalist Poster',
    category: 'Minimal typography',
    tags: ['brutalist', 'acid yellow', 'zine', 'raw', 'high contrast', 'poster'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      topStatement: 'KILL THE BUSYWORK.',
      bottomStatement: 'KEEP THE CRAFT.',
      rawStamp: 'NO FLUFF',
      bgColor: '#e8ff2e',
    },
    fields: [
      { key: 'topStatement', label: 'Top Raw Statement', type: 'textarea', group: 'content', maxLength: 26 },
      { key: 'bottomStatement', label: 'Bottom Counter Statement', type: 'textarea', group: 'content', maxLength: 26 },
      { key: 'rawStamp', label: 'Raw Box Stamp (Optional)', type: 'text', group: 'content', maxLength: 14 },
      { key: 'bgColor', label: 'Poster Acid Color', type: 'color', group: 'style', swatches: ['#e8ff2e', '#ff5722', '#d4d4d8', '#38bdf8', '#fb7185'] },
    ],
    component: BrutalistPoster,
  },
  {
    id: 'minimal-negative-space',
    name: 'Negative Space',
    category: 'Minimal typography',
    tags: ['zen', 'minimal', 'negative space', 'whisper', 'luxury', 'serif'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Restraint is the rarest form of confidence.',
      bgColor: '#f7f5f0',
      accentColor: '#c93b2b',
    },
    fields: [
      { key: 'headline', label: 'Single Line Statement', type: 'textarea', group: 'content', maxLength: 62 },
      { key: 'accentColor', label: 'Symbolic Dot Color', type: 'color', group: 'style', swatches: ['#c93b2b', '#1d4ed8', '#d4a853', '#15803d', '#18181b'] },
      { key: 'bgColor', label: 'Gallery Space', type: 'color', group: 'style', swatches: ['#f7f5f0', '#ffffff', '#0e0f11', '#121c18'] },
    ],
    component: NegativeSpace,
  },
];
