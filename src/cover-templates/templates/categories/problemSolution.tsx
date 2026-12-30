import React from 'react';
import { PHOTO_PRESETS, type TemplateDefinition, type TemplateRenderProps } from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   36. CHAOS TO ORDER
   Dramatic graphic art split: tangled tumbling chaotic geometric objects on
   left snapping into a razor-aligned architectural matrix on right.
============================================================================ */
const ChaosToOrder: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#2563eb';
  const chaosBg = content.bgColor || '#f2ece1';

  const chaoticShapes = [
    { x: 64, y: 120, w: 94, h: 66, r: -28, c: '#ef4444' },
    { x: 210, y: 80, w: 78, h: 78, r: 34, c: '#18181b' },
    { x: 130, y: 245, w: 112, h: 52, r: 19, c: '#f59e0b' },
    { x: 310, y: 215, w: 86, h: 86, r: -42, c: '#64748b' },
    { x: 52, y: 390, w: 102, h: 68, r: 26, c: '#18181b' },
    { x: 215, y: 365, w: 92, h: 58, r: -17, c: '#ef4444' },
    { x: 345, y: 410, w: 74, h: 74, r: 48, c: '#f59e0b' },
    { x: 128, y: 505, w: 116, h: 56, r: -22, c: '#475569' },
    { x: 295, y: 525, w: 84, h: 64, r: 15, c: '#18181b' },
  ];

  return (
    <div style={{ width, height }} className="relative overflow-hidden select-none grid grid-cols-2">
      {/* LEFT HALF: Visual Chaos */}
      <div style={{ backgroundColor: chaosBg }} className="relative overflow-hidden flex flex-col justify-between p-10 sm:p-14">
        <PaperGrainOverlay opacity={0.18} />
        <svg viewBox="0 0 460 640" className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Tangled scribble paths connecting chaos */}
          <path
            d="M 40 160 C 260 60, 120 340, 380 240 C 160 440, 390 480, 90 560"
            fill="none"
            stroke="#dc2626"
            strokeWidth="4.5"
            strokeDasharray="10 10"
            opacity="0.65"
          />
          {chaoticShapes.map((s, idx) => (
            <rect
              key={idx}
              x={s.x}
              y={s.y}
              width={s.w}
              height={s.h}
              rx="6"
              fill={s.c}
              transform={`rotate(${s.r} ${s.x + s.w / 2} ${s.y + s.h / 2})`}
              opacity="0.92"
            />
          ))}
        </svg>

        <div className="relative z-10 mt-auto">
          <span
            className="inline-block px-5 py-2.5 tpl-font-anton uppercase"
            style={{
              backgroundColor: '#18181b',
              color: chaosBg,
              fontSize: format === 'blog' ? 68 : wide ? 50 : 62,
              lineHeight: 0.92,
              transform: 'rotate(-4deg)',
            }}
          >
            {content.leftLabel}
          </span>
        </div>
      </div>

      {/* RIGHT HALF: Crisp Architectural Order */}
      <div style={{ backgroundColor: '#0e1726' }} className="relative overflow-hidden flex flex-col justify-between p-10 sm:p-14">
        <svg viewBox="0 0 460 640" className="absolute inset-0 w-full h-full pointer-events-none">
          {[0, 1, 2].map(row =>
            [0, 1, 2].map(col => (
              <rect
                key={`${row}-${col}`}
                x={62 + col * 118}
                y={108 + row * 124}
                width="96"
                height="96"
                rx="10"
                fill={row === 1 && col === 1 ? accent : '#1e293b'}
                stroke={row === 1 && col === 1 ? '#ffffff' : 'rgba(255,255,255,0.22)'}
                strokeWidth="3"
              />
            ))
          )}
        </svg>

        <div className="relative z-10 mt-auto self-end">
          <span
            className="inline-block px-5 py-2.5 tpl-font-anton uppercase text-white"
            style={{
              backgroundColor: accent,
              fontSize: format === 'blog' ? 68 : wide ? 50 : 62,
              lineHeight: 0.92,
            }}
          >
            {content.rightLabel}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   37. BEFORE AND AFTER
   Two expressive real-world photographs separated by an authentic torn-paper
   diagonal rip across the canvas — instant real-estate/build transformation.
============================================================================ */
const BeforeAndAfter: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#f5c518';

  const ripPolygon = wide
    ? 'polygon(54% 0%, 100% 0%, 100% 100%, 40% 100%, 42% 88%, 45% 76%, 43% 63%, 47% 50%, 46% 37%, 50% 24%, 49% 11%)'
    : 'polygon(0% 54%, 14% 51%, 28% 54%, 42% 49%, 56% 52%, 71% 48%, 85% 51%, 100% 47%, 100% 100%, 0% 100%)';

  const lipPolygon = wide
    ? 'polygon(52.5% 0%, 55.2% 0%, 50.2% 11%, 51.2% 24%, 47.2% 37%, 48.2% 50%, 44.2% 63%, 46.2% 76%, 43.2% 88%, 41.2% 100%, 38.5% 100%, 40.5% 88%, 43.5% 76%, 41.5% 63%, 45.5% 50%, 44.5% 37%, 48.5% 24%, 47.5% 11%)'
    : 'polygon(0% 52.6%, 14% 49.6%, 28% 52.6%, 42% 47.6%, 56% 50.6%, 71% 46.6%, 85% 49.6%, 100% 45.6%, 100% 48.4%, 85% 52.4%, 71% 49.4%, 56% 53.4%, 42% 50.4%, 28% 55.4%, 14% 52.4%, 0% 55.4%)';

  return (
    <div style={{ width, height, backgroundColor: '#18181b' }} className="relative overflow-hidden select-none">
      {/* BEFORE Photo Layer */}
      <img
        src={content.beforeImage}
        alt="Before"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'saturate(0.7) contrast(1.12)' }}
      />

      {/* Torn Paper Fibrous White Lip */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: '#faf7f0', clipPath: lipPolygon, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.4))' }}
      />

      {/* AFTER Photo Layer clipped along torn edge */}
      <div className="absolute inset-0" style={{ clipPath: ripPolygon }}>
        <img
          src={content.afterImage}
          alt="After"
          className="w-full h-full object-cover"
          style={{ filter: 'contrast(1.06) saturate(1.12)' }}
        />
      </div>

      {/* Bold Poster Stamps: BEFORE & AFTER */}
      <div
        className="absolute z-20 px-5 py-2 tpl-font-anton uppercase"
        style={{
          top: wide ? 38 : 44,
          left: wide ? 44 : 44,
          backgroundColor: '#111111',
          color: '#ffffff',
          fontSize: wide ? 44 : 52,
          lineHeight: 0.95,
          letterSpacing: '0.03em',
        }}
      >
        {content.beforeLabel}
      </div>

      <div
        className="absolute z-20 px-5 py-2 tpl-font-anton uppercase"
        style={{
          bottom: wide ? 38 : 44,
          right: wide ? 44 : 44,
          backgroundColor: accent,
          color: '#111111',
          fontSize: wide ? 44 : 52,
          lineHeight: 0.95,
          letterSpacing: '0.03em',
          boxShadow: '0 14px 32px rgba(0,0,0,0.34)',
        }}
      >
        {content.afterLabel}
      </div>
    </div>
  );
};

/* ============================================================================
   38. THE BOTTLENECK
   Conceptual editorial illustration: dozens of colorful task spheres piling up
   against a pinched red neck, then gliding smoothly out the cleared side.
============================================================================ */
const TheBottleneck: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7f3ea';
  const accent = content.accentColor || '#dc2626';
  const clearColor = '#059669';

  const jammedBalls = [
    { x: 92, y: 240, r: 28, c: '#f59e0b' },
    { x: 145, y: 195, r: 32, c: '#3b82f6' },
    { x: 158, y: 270, r: 30, c: accent },
    { x: 108, y: 318, r: 26, c: '#8b5cf6' },
    { x: 220, y: 225, r: 34, c: '#0f172a' },
    { x: 230, y: 305, r: 32, c: '#f59e0b' },
    { x: 175, y: 348, r: 28, c: '#3b82f6' },
    { x: 298, y: 262, r: 35, c: accent },
    { x: 296, y: 336, r: 28, c: '#64748b' },
    { x: 368, y: 294, r: 36, c: '#0f172a' },
  ];

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '60px 80px' : wide ? '40px 60px' : tall ? '78px 64px' : '64px 64px' }}
      >
        <h1
          className="tpl-font-archivo uppercase"
          style={{
            color: '#111111',
            fontSize: format === 'blog' ? 76 : wide ? 56 : tall ? 84 : 72,
            lineHeight: 0.94,
            letterSpacing: '-0.04em',
            maxWidth: '92%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        {/* Conceptual Funnel & Bottleneck Illustration */}
        <svg viewBox="0 0 960 520" className="w-full h-auto my-auto">
          {/* Funnel Upper & Lower Solid Architectural Walls */}
          <path
            d="M 20 80 L 290 80 C 400 80, 420 225, 480 225 C 540 225, 560 155, 670 155 L 940 155"
            fill="none"
            stroke="#18181b"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 20 460 L 290 460 C 400 460, 420 335, 480 335 C 540 335, 560 405, 670 405 L 940 405"
            fill="none"
            stroke="#18181b"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Pinched Red Tension Glow at the Neck */}
          <circle cx="480" cy="280" r="68" fill={accent} opacity="0.16" />
          <line x1="480" y1="150" x2="480" y2="210" stroke={accent} strokeWidth="6" strokeLinecap="round" />
          <line x1="480" y1="350" x2="480" y2="410" stroke={accent} strokeWidth="6" strokeLinecap="round" />

          {/* Jammed Spheres piled up before bottleneck */}
          {jammedBalls.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.c} stroke="#18181b" strokeWidth="4" />
          ))}

          {/* Smooth orderly flow emerging out the right side */}
          {[560, 655, 750, 845].map((x, idx) => (
            <g key={idx}>
              <circle cx={x} cy={280} r={26} fill={clearColor} stroke="#18181b" strokeWidth="4" />
              <path d={`M ${x - 9} 280 L ${x - 2} 287 L ${x + 10} 272`} stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>
          ))}

          {/* Handwritten Callout pointing to the pinch */}
          <text x="480" y="96" textAnchor="middle" fill={accent} fontSize="42" fontFamily="Caveat" fontWeight="700">
            {content.bottleneckLabel}
          </text>
        </svg>

        <p
          className="tpl-font-dmsans font-bold"
          style={{
            color: '#3f3f46',
            fontSize: format === 'blog' ? 32 : wide ? 24 : 32,
            lineHeight: 1.25,
            maxWidth: '88%',
            ...clampTextStyle(2),
          }}
        >
          {content.resolutionLine}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
   39. OLD WAY VS. NEW WAY
   Illustrated poster contrast between two completely distinct visual worlds:
   aged rubber-stamped paper chaos vs. sleek cobalt-blue automated flow.
============================================================================ */
const OldWayVsNewWay: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#2563eb';

  return (
    <div style={{ width, height }} className="relative overflow-hidden select-none grid grid-cols-2">
      {/* LEFT WORLD: Aged Vintage Paperwork & Red Tape */}
      <div
        style={{
          backgroundColor: '#e8dcc6',
          padding: format === 'blog' ? '64px 56px' : wide ? '40px 44px' : '64px 44px',
        }}
        className="relative flex flex-col justify-between overflow-hidden"
      >
        <PaperGrainOverlay opacity={0.26} />
        <div
          className="relative z-10 inline-block self-start px-4 py-1.5 tpl-font-mono uppercase font-bold"
          style={{
            border: '4px solid #991b1b',
            color: '#991b1b',
            fontSize: wide ? 22 : 26,
            transform: 'rotate(-6deg)',
            letterSpacing: '0.14em',
          }}
        >
          {content.oldTag}
        </div>

        {/* Illustrated Tilted Stack of Messy Paperwork & Red Stamp */}
        <svg viewBox="0 0 380 340" className="w-full h-auto my-auto relative z-10">
          <rect x="65" y="195" width="230" height="36" fill="#faf6ee" stroke="#44403c" strokeWidth="4" transform="rotate(-4 180 213)" />
          <rect x="55" y="160" width="240" height="36" fill="#f3ead8" stroke="#44403c" strokeWidth="4" transform="rotate(3 175 178)" />
          <rect x="72" y="124" width="225" height="36" fill="#faf6ee" stroke="#44403c" strokeWidth="4" transform="rotate(-5 184 142)" />
          <rect x="60" y="88" width="235" height="36" fill="#f5efe2" stroke="#44403c" strokeWidth="4" transform="rotate(4 177 106)" />
          {/* Heavy Rubber Stamp Handle */}
          <rect x="132" y="54" width="96" height="24" rx="4" fill="#7c2d12" stroke="#292524" strokeWidth="4" />
          <path d="M 164 54 L 158 14 C 158 4, 202 4, 202 14 L 196 54 Z" fill="#9a3412" stroke="#292524" strokeWidth="4" />
          {/* Tangled red tape scribble */}
          <path d="M 38 250 Q 190 295 342 238" fill="none" stroke="#b91c1c" strokeWidth="6" strokeDasharray="14 8" />
        </svg>

        <h2
          className="relative z-10 tpl-font-fraunces font-bold"
          style={{
            color: '#292524',
            fontSize: format === 'blog' ? 46 : wide ? 34 : 44,
            lineHeight: 1.06,
            ...clampTextStyle(3),
          }}
        >
          {content.oldHeadline}
        </h2>
      </div>

      {/* RIGHT WORLD: Sleek Luminous Automated System */}
      <div
        style={{
          backgroundColor: accent,
          padding: format === 'blog' ? '64px 56px' : wide ? '40px 44px' : '64px 44px',
        }}
        className="relative flex flex-col justify-between overflow-hidden"
      >
        <div
          className="relative z-10 inline-block self-start px-4 py-1.5 tpl-font-mono uppercase font-bold"
          style={{
            backgroundColor: '#ffffff',
            color: accent,
            fontSize: wide ? 22 : 26,
            letterSpacing: '0.14em',
          }}
        >
          {content.newTag}
        </div>

        {/* Sleek Electric Bolt / Precision Pulse Illustration */}
        <svg viewBox="0 0 380 340" className="w-full h-auto my-auto relative z-10">
          <circle cx="190" cy="170" r="126" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
          <circle cx="190" cy="170" r="88" fill="rgba(255,255,255,0.16)" />
          <polygon
            points="208,58 124,186 184,186 168,282 256,150 196,150"
            fill="#fde047"
            stroke="#111111"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </svg>

        <h2
          className="relative z-10 tpl-font-unbounded font-black text-white"
          style={{
            fontSize: format === 'blog' ? 44 : wide ? 32 : 42,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
            ...clampTextStyle(3),
          }}
        >
          {content.newHeadline}
        </h2>
      </div>
    </div>
  );
};

export const PROBLEM_SOLUTION_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'pvs-chaos-to-order',
    name: 'Chaos to Order',
    category: 'Problem vs. solution',
    tags: ['chaos', 'order', 'split', 'geometric', 'visual metaphor', 'systems'],
    supportedFormats: ['square', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      leftLabel: 'SCATTERED',
      rightLabel: 'ALIGNED',
      bgColor: '#f2ece1',
      accentColor: '#2563eb',
    },
    fields: [
      { key: 'leftLabel', label: 'Chaos Side Label', type: 'text', group: 'content', maxLength: 14 },
      { key: 'rightLabel', label: 'Order Side Label', type: 'text', group: 'content', maxLength: 14 },
      { key: 'accentColor', label: 'Order Accent', type: 'color', group: 'style', swatches: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'] },
      { key: 'bgColor', label: 'Chaos Ground', type: 'color', group: 'style', swatches: ['#f2ece1', '#f8fafc', '#eee6d8', '#f3f4f6'] },
    ],
    component: ChaosToOrder,
  },
  {
    id: 'pvs-before-after',
    name: 'Before and After',
    category: 'Problem vs. solution',
    tags: ['before after', 'torn paper', 'renovation', 'real estate', 'transformation'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      beforeLabel: 'BEFORE',
      afterLabel: 'AFTER',
      beforeImage: '/photos/before-renovation.jpg',
      afterImage: '/photos/luxury-interior.jpg',
      accentColor: '#f5c518',
    },
    fields: [
      { key: 'beforeLabel', label: 'Before Stamp', type: 'text', group: 'content', maxLength: 14 },
      { key: 'afterLabel', label: 'After Stamp', type: 'text', group: 'content', maxLength: 14 },
      { key: 'beforeImage', label: 'Before Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'afterImage', label: 'After Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'After Stamp Color', type: 'color', group: 'style', swatches: ['#f5c518', '#4ade80', '#38bdf8', '#ffffff'] },
    ],
    component: BeforeAndAfter,
  },
  {
    id: 'pvs-the-bottleneck',
    name: 'The Bottleneck',
    category: 'Problem vs. solution',
    tags: ['bottleneck', 'funnel', 'operations', 'illustrated', 'metaphor'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'WIDEN THE PINCH POINT.',
      bottleneckLabel: 'manual sign-offs here',
      resolutionLine: 'Automate the one choke point holding up your entire delivery pipeline.',
      bgColor: '#f7f3ea',
      accentColor: '#dc2626',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 32 },
      { key: 'bottleneckLabel', label: 'Handwritten Bottleneck Label', type: 'text', group: 'content', maxLength: 26 },
      { key: 'resolutionLine', label: 'Resolution Takeaway', type: 'textarea', group: 'content', maxLength: 82 },
      { key: 'accentColor', label: 'Pinch Alert Color', type: 'color', group: 'style', swatches: ['#dc2626', '#ea580c', '#9333ea', '#e11d48'] },
      { key: 'bgColor', label: 'Paper Tone', type: 'color', group: 'style', swatches: ['#f7f3ea', '#ffffff', '#f1f5f9', '#efe9dc'] },
    ],
    component: TheBottleneck,
  },
  {
    id: 'pvs-old-vs-new',
    name: 'Old Way vs. New Way',
    category: 'Problem vs. solution',
    tags: ['old vs new', 'illustrated', 'rubber stamp', 'automation', 'contrast'],
    supportedFormats: ['square', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      oldTag: 'OLD WAY',
      oldHeadline: 'Chasing signatures across six inboxes.',
      newTag: 'NEW WAY',
      newHeadline: 'One tap. Routed & billed.',
      accentColor: '#2563eb',
    },
    fields: [
      { key: 'oldTag', label: 'Old Side Stamp', type: 'text', group: 'content', maxLength: 14 },
      { key: 'oldHeadline', label: 'Old Way Statement', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'newTag', label: 'New Side Badge', type: 'text', group: 'content', maxLength: 14 },
      { key: 'newHeadline', label: 'New Way Statement', type: 'textarea', group: 'content', maxLength: 42 },
      { key: 'accentColor', label: 'Modern Side Color', type: 'color', group: 'style', swatches: ['#2563eb', '#0f766e', '#7c3aed', '#111827'] },
    ],
    component: OldWayVsNewWay,
  },
];
