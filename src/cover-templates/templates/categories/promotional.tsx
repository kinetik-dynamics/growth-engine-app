import React from 'react';
import {
  PHOTO_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   44. PRODUCT REVEAL
   Dramatic studio-lit product launch poster with volumetric overhead beam,
   sculpted precision hardware centerpiece on a reflective dark plinth,
   and bold launch typography.
============================================================================ */
const ProductReveal: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#07080b';
  const accent = content.accentColor || '#38bdf8';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      {/* Overhead Volumetric Spotlight Cone */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 64% 48% at 50% 0%, ${hexToRgba(accent, 0.36)} 0%, transparent 72%)`,
        }}
      />
      {/* Floor horizon reflection */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '34%',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(7,8,11,0.95) 100%)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      />
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-between items-center text-center"
        style={{ padding: format === 'blog' ? '56px 88px 64px' : wide ? '36px 64px 44px' : tall ? '82px 64px' : '64px 64px' }}
      >
        {/* Launch Headline */}
        <div>
          <h1
            className="tpl-font-unbounded uppercase font-black text-white"
            style={{
              fontSize: format === 'blog' ? 104 : wide ? 74 : tall ? 96 : 86,
              lineHeight: 0.94,
              letterSpacing: '-0.04em',
              ...clampTextStyle(2),
            }}
          >
            {content.headline}
          </h1>
        </div>

        {/* Sculpted Studio Object / Optional Uploaded Product Photo */}
        <div className="my-auto flex items-center justify-center relative">
          {content.productImage ? (
            <div
              className="relative overflow-hidden"
              style={{
                width: wide ? 460 : 540,
                height: wide ? 290 : 420,
                borderRadius: 24,
                boxShadow: `0 38px 74px rgba(0,0,0,0.85), 0 0 60px ${hexToRgba(accent, 0.22)}`,
                border: '1px solid rgba(255,255,255,0.16)',
              }}
            >
              <img src={content.productImage} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <svg
              viewBox="0 0 560 400"
              style={{ width: format === 'blog' ? 540 : wide ? 400 : 520, height: 'auto' }}
            >
              <defs>
                <linearGradient id="metalBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="45%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#090d16" />
                </linearGradient>
                <radialGradient id="dialGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
                  <stop offset="60%" stopColor={accent} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={accent} stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Soft Studio Plinth Shadow */}
              <ellipse cx="280" cy="356" rx="220" ry="28" fill="#000000" opacity="0.82" />
              {/* Sleek Anodized Hardware Slab */}
              <rect x="78" y="88" width="404" height="244" rx="34" fill="url(#metalBody)" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" />
              {/* Top Specular Rim */}
              <line x1="112" y1="90" x2="448" y2="90" stroke="#ffffff" strokeWidth="2.5" opacity="0.45" />
              {/* Glowing Precision Dial */}
              <circle cx="212" cy="210" r="96" fill="url(#dialGlow)" />
              <circle cx="212" cy="210" r="74" fill="#0b0f17" stroke={accent} strokeWidth="4" />
              <circle cx="212" cy="210" r="52" fill="#141a26" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
              <circle cx="242" cy="184" r="7" fill={accent} />
              {/* Tactile Control Matrix on right */}
              {[0, 1, 2].map(r =>
                [0, 1].map(c => (
                  <rect
                    key={`${r}-${c}`}
                    x={326 + c * 62}
                    y={142 + r * 52}
                    width="46"
                    height="36"
                    rx="9"
                    fill={r === 0 && c === 1 ? accent : '#0f172a'}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="2"
                  />
                ))
              )}
            </svg>
          )}
        </div>

        {/* Minimal Launch Date / Tagline */}
        <p
          className="tpl-font-dmsans font-bold"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 34 : wide ? 26 : 34,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {content.subline}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
   45. CELEBRATION POSTER
   Joyful, energetic graphic poster bursting with multi-colored geometric
   confetti, curling ribbons, and oversized celebratory typography.
============================================================================ */
const CelebrationPoster: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#142663';
  const accent = content.accentColor || '#fde047';

  const confetti = [
    { x: 90, y: 120, w: 34, h: 16, r: 28, c: '#f43f5e' },
    { x: 240, y: 80, w: 24, h: 24, r: 45, c: '#38bdf8' },
    { x: 830, y: 110, w: 38, h: 16, r: -24, c: accent },
    { x: 910, y: 240, w: 26, h: 26, r: 15, c: '#4ade80' },
    { x: 115, y: 310, w: 28, h: 14, r: -40, c: accent },
    { x: 860, y: 420, w: 36, h: 16, r: 34, c: '#fb923c' },
    { x: 140, y: 780, w: 34, h: 18, r: 22, c: '#4ade80' },
    { x: 310, y: 880, w: 26, h: 26, r: -18, c: '#f43f5e' },
    { x: 760, y: 840, w: 38, h: 16, r: -30, c: '#38bdf8' },
    { x: 895, y: 710, w: 30, h: 18, r: 42, c: accent },
  ];

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex items-center justify-center">
      <PaperGrainOverlay opacity={0.12} dark />

      {/* Expressive Confetti & Curling Silk Ribbons SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Flowing festive ribbons */}
        <path
          d="M -40 240 C 120 150, 210 340, 340 210"
          fill="none"
          stroke="#f43f5e"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 680 120 C 780 260, 880 140, 1040 260"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M -30 780 C 140 690, 220 880, 380 790"
          fill="none"
          stroke={accent}
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 640 830 C 780 720, 850 910, 1040 780"
          fill="none"
          stroke="#4ade80"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* Crisp Confetti Shapes */}
        {confetti.map((c, i) => (
          <rect
            key={i}
            x={c.x}
            y={c.y}
            width={c.w}
            height={c.h}
            rx="4"
            fill={c.c}
            transform={`rotate(${c.r} ${c.x} ${c.y})`}
          />
        ))}
        {/* Four-point festive starbursts */}
        <path d="M 180 210 L 190 182 L 200 210 L 228 220 L 200 230 L 190 258 L 180 230 L 152 220 Z" fill="#ffffff" />
        <path d="M 800 270 L 808 248 L 816 270 L 838 278 L 816 286 L 808 308 L 800 286 L 778 278 Z" fill={accent} />
        <path d="M 210 690 L 218 670 L 226 690 L 246 698 L 226 706 L 218 726 L 210 706 L 190 698 Z" fill="#38bdf8" />
      </svg>

      {/* Joyful Oversized Centerpiece Typography */}
      <div
        className="relative z-10 text-center flex flex-col items-center"
        style={{ padding: wide ? '44px 120px' : '72px 72px' }}
      >
        <div
          className="tpl-font-anton tabular-nums"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 240 : wide ? 176 : tall ? 256 : 230,
            lineHeight: 0.86,
            letterSpacing: '-0.02em',
            textShadow: '12px 12px 0 rgba(0,0,0,0.34)',
            transform: 'rotate(-2deg)',
          }}
        >
          {content.milestoneValue}
        </div>
        <h1
          className="tpl-font-fraunces italic font-black text-white mt-5"
          style={{
            fontSize: format === 'blog' ? 78 : wide ? 56 : tall ? 84 : 74,
            lineHeight: 1.0,
            maxWidth: 840,
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>
      </div>
    </div>
  );
};

/* ============================================================================
   46. EVENT POSTER
   Cultural festival / museum-grade event poster: bold color-blocked geometric
   shapes, gigantic display headline, and ultra-crisp minimal date/venue text.
============================================================================ */
const EventPoster: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5efe4';
  const accent = content.accentColor || '#e03e2d';
  const ink = '#121214';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.16} />

      {/* Bold Cultural Poster Geometric Color Blocks */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {/* Terracotta Arch */}
        <path d="M 520 1000 L 520 420 A 240 240 0 0 1 1000 420 L 1000 1000 Z" fill={accent} />
        {/* Cobalt Quarter Circle */}
        <path d="M 0 0 L 420 0 A 420 420 0 0 1 0 420 Z" fill="#1d4ed8" />
        {/* Golden Disc */}
        <circle cx="520" cy="420" r="108" fill="#facc15" />
      </svg>

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 80px' : wide ? '44px 60px' : tall ? '78px 64px' : '64px 64px' }}
      >
        {/* Minimal Top Date Stamp */}
        <div className="flex items-start justify-between">
          <div
            className="tpl-font-mono uppercase font-bold text-white"
            style={{ fontSize: wide ? 24 : 28, letterSpacing: '0.12em' }}
          >
            {content.eventDate}
          </div>
          <div
            className="tpl-font-mono uppercase font-bold text-right"
            style={{ color: ink, fontSize: wide ? 22 : 26, letterSpacing: '0.12em' }}
          >
            {content.eventCity}
          </div>
        </div>

        {/* Colossal Cultural Poster Headline */}
        <div className="my-auto">
          <h1
            className="tpl-font-anton uppercase"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 148 : wide ? 104 : tall ? 156 : 136,
              lineHeight: 0.88,
              letterSpacing: '-0.02em',
              maxWidth: '94%',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
        </div>

        {/* Crisp Venue / Host Line */}
        <div className="flex items-end justify-between gap-6">
          <div
            className="px-5 py-2.5 tpl-font-dmsans font-extrabold"
            style={{
              backgroundColor: ink,
              color: bg,
              fontSize: format === 'blog' ? 30 : wide ? 22 : 28,
            }}
          >
            {content.venueLine}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PROMOTIONAL_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'promo-product-reveal',
    name: 'Product Reveal',
    category: 'Promotional and announcements',
    tags: ['launch', 'product', 'studio', 'spotlight', 'dark', 'hardware'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'INTRODUCING V3',
      subline: 'AVAILABLE NOW · GROWTH ENGINE',
      productImage: '',
      bgColor: '#07080b',
      accentColor: '#38bdf8',
    },
    fields: [
      { key: 'headline', label: 'Launch Headline', type: 'text', group: 'content', maxLength: 22 },
      { key: 'subline', label: 'Release Timing / Name', type: 'text', group: 'content', maxLength: 36 },
      { key: 'productImage', label: 'Custom Product Photo (Optional)', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Spotlight Color', type: 'color', group: 'style', swatches: ['#38bdf8', '#f59e0b', '#34d399', '#a78bfa', '#f43f5e'] },
      { key: 'bgColor', label: 'Studio Backdrop', type: 'color', group: 'style', swatches: ['#07080b', '#0d111a', '#121014', '#081412'] },
    ],
    component: ProductReveal,
  },
  {
    id: 'promo-celebration-poster',
    name: 'Celebration Poster',
    category: 'Promotional and announcements',
    tags: ['celebration', 'confetti', 'milestone', 'party', 'announcement', 'colorful'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      milestoneValue: '500+',
      headline: 'Commercial projects shipped on time.',
      bgColor: '#142663',
      accentColor: '#fde047',
    },
    fields: [
      { key: 'milestoneValue', label: 'Big Milestone Number', type: 'stat', group: 'metrics', maxLength: 7 },
      { key: 'headline', label: 'Celebration Message', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'bgColor', label: 'Poster Color', type: 'color', group: 'style', swatches: ['#142663', '#0f3d2e', '#6d1b3b', '#18181b'] },
      { key: 'accentColor', label: 'Highlight Color', type: 'color', group: 'style', swatches: ['#fde047', '#fb923c', '#38bdf8', '#4ade80'] },
    ],
    component: CelebrationPoster,
  },
  {
    id: 'promo-event-poster',
    name: 'Event Poster',
    category: 'Promotional and announcements',
    tags: ['event', 'festival', 'cultural', 'poster', 'geometric', 'workshop'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      eventDate: 'OCT 22 · 11 AM',
      eventCity: 'LIVE / AUSTIN',
      headline: 'BUILDERS SUMMIT 26',
      venueLine: 'Free Live Workshop · RSVP Open',
      bgColor: '#f5efe4',
      accentColor: '#e03e2d',
    },
    fields: [
      { key: 'headline', label: 'Event Title', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'eventDate', label: 'Date & Time', type: 'text', group: 'content', maxLength: 20 },
      { key: 'eventCity', label: 'City / Format', type: 'text', group: 'content', maxLength: 20 },
      { key: 'venueLine', label: 'Bottom Venue / RSVP', type: 'text', group: 'content', maxLength: 36 },
      { key: 'accentColor', label: 'Arch Color', type: 'color', group: 'style', swatches: ['#e03e2d', '#0f766e', '#d97706', '#9333ea'] },
      { key: 'bgColor', label: 'Poster Paper', type: 'color', group: 'style', swatches: ['#f5efe4', '#ffffff', '#ebe7dd', '#f1f5f9'] },
    ],
    component: EventPoster,
  },
];
