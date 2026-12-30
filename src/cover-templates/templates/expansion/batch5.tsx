import React from 'react';
import {
  PHOTO_PRESETS,
  PORTRAIT_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   91. THE PAPER TRAIL
   Scattered receipts, pink invoices, and yellow contracts on the left sweeping
   into one clean electric-blue digital ribbon & single verified badge on right.
============================================================================ */
const ThePaperTrail: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5f2ea';
  const accent = content.accentColor || '#2563eb';
  const ink = '#14171f';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.16} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 80px' : wide ? '38px 60px' : tall ? '76px 64px' : '60px 64px' }}
      >
        <h1
          className="tpl-font-archivo uppercase"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 82 : wide ? 58 : tall ? 84 : 72,
            lineHeight: 0.94,
            letterSpacing: '-0.04em',
            maxWidth: '90%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        {/* Scattered Paperwork -> Sleek Digital Stream SVG */}
        <svg viewBox="0 0 960 480" className="w-full h-auto my-auto">
          {/* Left: Tumbled Receipts, Pink Invoices, Dog-eared Contracts */}
          <g transform="translate(52, 85) rotate(-14)">
            <rect width="136" height="175" rx="4" fill="#fef08a" stroke={ink} strokeWidth="4" />
            <line x1="20" y1="34" x2="112" y2="34" stroke={ink} strokeWidth="3.5" />
            <line x1="20" y1="64" x2="94" y2="64" stroke="#78716c" strokeWidth="3" />
            <line x1="20" y1="92" x2="108" y2="92" stroke="#78716c" strokeWidth="3" />
            <text x="20" y="148" fill="#b91c1c" fontSize="22" fontFamily="IBM Plex Mono" fontWeight="700">PAST DUE</text>
          </g>
          <g transform="translate(155, 190) rotate(12)">
            <rect width="142" height="184" rx="4" fill="#fecdd3" stroke={ink} strokeWidth="4" />
            <line x1="22" y1="38" x2="118" y2="38" stroke={ink} strokeWidth="3.5" />
            <line x1="22" y1="70" x2="98" y2="70" stroke="#78716c" strokeWidth="3" />
            <line x1="22" y1="102" x2="112" y2="102" stroke="#78716c" strokeWidth="3" />
          </g>
          <g transform="translate(268, 120) rotate(-6)">
            <rect width="128" height="162" rx="4" fill="#ffffff" stroke={ink} strokeWidth="4" />
            <line x1="20" y1="36" x2="102" y2="36" stroke={ink} strokeWidth="3.5" />
            <line x1="20" y1="66" x2="88" y2="66" stroke="#78716c" strokeWidth="3" />
          </g>

          {/* Transforming Sweeping Flow Ribbon */}
          <path
            d="M 412 240 C 500 240, 520 185, 625 235 C 675 258, 705 240, 745 240"
            fill="none"
            stroke={accent}
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 716 208 L 758 240 L 716 272"
            fill="none"
            stroke={accent}
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right: Single Crisp Glowing Digital Record */}
          <g transform="translate(778, 134)">
            <rect width="150" height="212" rx="22" fill={ink} stroke={accent} strokeWidth="6" />
            <circle cx="75" cy="86" r="36" fill={accent} />
            <path d="M 58 86 L 70 98 L 93 74" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="30" y="148" width="90" height="12" rx="6" fill="rgba(255,255,255,0.45)" />
            <rect x="44" y="172" width="62" height="10" rx="5" fill="rgba(255,255,255,0.24)" />
          </g>
        </svg>

        {content.subline && (
          <p className="tpl-font-dmsans font-bold" style={{ color: '#475569', fontSize: format === 'blog' ? 32 : wide ? 24 : 30 }}>
            {content.subline}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   92. CONNECTED ECOSYSTEM
   Warm mid-century editorial illustration of real business objects (fountain
   pen, brass key, scroll, briefcase, compass) linked by flowing organic threads.
============================================================================ */
const ConnectedEcosystem: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7f1e3';
  const accent = content.accentColor || '#d9532f';
  const ink = '#1c242b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-10' : 'flex-col justify-between gap-4'}`}
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '38px 56px' : tall ? '74px 60px' : '58px 60px' }}
      >
        <div className={wide ? 'w-[42%]' : 'w-full'}>
          <h1
            className="tpl-font-fraunces font-black"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 80 : 68,
              lineHeight: 0.96,
              letterSpacing: '-0.03em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <p className="tpl-font-dmsans font-bold mt-4" style={{ color: accent, fontSize: wide ? 22 : 28 }}>
              {content.subline}
            </p>
          )}
        </div>

        {/* Organic Mid-Century Illustrated Objects Connected by Flowing Ribbons */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <svg viewBox="0 0 600 560" className="w-full h-full max-w-[580px] max-h-[540px]">
            {/* Organic Flowing Interconnecting Threads */}
            <path
              d="M 140 140 C 260 110, 260 280, 300 280 C 340 280, 340 120, 465 145"
              fill="none"
              stroke={accent}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 140 430 C 250 440, 255 280, 300 280 C 345 280, 360 440, 465 425"
              fill="none"
              stroke="#0f766e"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Central Warm Sun Core */}
            <circle cx="300" cy="280" r="68" fill="#f5b82e" stroke={ink} strokeWidth="5" />
            <circle cx="300" cy="280" r="24" fill={ink} />

            {/* Object 1 (Top Left): Brass Key */}
            <g transform="translate(135, 140)">
              <circle r="54" fill="#ffffff" stroke={ink} strokeWidth="4.5" />
              <circle cx="-12" cy="0" r="14" fill="none" stroke={accent} strokeWidth="6" />
              <line x1="2" y1="0" x2="30" y2="0" stroke={accent} strokeWidth="6" strokeLinecap="round" />
              <line x1="22" y1="0" x2="22" y2="12" stroke={accent} strokeWidth="6" strokeLinecap="round" />
            </g>

            {/* Object 2 (Top Right): Fountain Pen Nib */}
            <g transform="translate(465, 145)">
              <circle r="54" fill="#ffffff" stroke={ink} strokeWidth="4.5" />
              <polygon points="0,-28 22,12 10,26 -10,26 -22,12" fill="#1e3a8a" stroke={ink} strokeWidth="3.5" />
              <circle cx="0" cy="2" r="5" fill="#ffffff" />
            </g>

            {/* Object 3 (Bottom Left): Storefront / Building */}
            <g transform="translate(135, 425)">
              <circle r="54" fill="#ffffff" stroke={ink} strokeWidth="4.5" />
              <rect x="-24" y="-12" width="48" height="36" fill="#0f766e" stroke={ink} strokeWidth="3.5" />
              <polygon points="-30,-12 0,-32 30,-12" fill={accent} stroke={ink} strokeWidth="3.5" />
            </g>

            {/* Object 4 (Bottom Right): Coffee Cup / Human Touch */}
            <g transform="translate(465, 425)">
              <circle r="54" fill="#ffffff" stroke={ink} strokeWidth="4.5" />
              <rect x="-20" y="-12" width="34" height="34" rx="6" fill="#f5b82e" stroke={ink} strokeWidth="3.5" />
              <path d="M 14 -6 C 28 -6, 28 16, 14 16" fill="none" stroke={ink} strokeWidth="4" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   93. HUMAN AND MACHINE
   New Yorker / Wired editorial artwork (zero robot/glowing-brain clichés!):
   an illustrated human hand holding a pen completes a golden geometric arc
   in harmony with a precision architectural drafting caliper arm.
============================================================================ */
const HumanAndMachine: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#151922';
  const accent = content.accentColor || '#f2b84b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{
          padding: format === 'blog' ? '56px 84px' : wide ? '38px 64px' : tall ? '74px 64px' : '58px 64px',
          gap: wide ? 14 : 24,
        }}
      >
        <h1
          className="tpl-font-instrument text-white shrink-0"
          style={{
            fontSize: format === 'blog' ? 76 : wide ? 56 : tall ? 80 : 72,
            lineHeight: 1.06,
            letterSpacing: '-0.02em',
            maxWidth: wide ? '78%' : '96%',
            paddingBottom: 6,
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>

        {/* Human Craft Pen + Precision Mechanical Drafting Arm Co-Drawing a Golden Circle */}
        <div className="flex-1 min-h-0 flex items-center justify-center">
          <svg
            viewBox="0 0 960 480"
            className="w-full h-full"
            style={{ maxHeight: wide ? 340 : tall ? 620 : 480 }}
          >
            {/* Shared Luminous Golden Circle being co-created in center */}
            <path d="M 480 76 A 168 168 0 0 0 480 412" fill="none" stroke="#f8fafc" strokeWidth="7" strokeLinecap="round" />
            <path d="M 480 76 A 168 168 0 0 1 480 412" fill="none" stroke={accent} strokeWidth="7" strokeDasharray="18 10" strokeLinecap="round" />
            <circle cx="480" cy="76" r="11" fill={accent} />
            <circle cx="480" cy="412" r="11" fill="#f8fafc" />

            {/* LEFT: Stylized Human Arm & Fountain Pen touching top arc */}
            <g>
              <path d="M 0 215 L 220 190 C 260 185, 290 215, 285 245 L 220 265 L 0 295 Z" fill="#e0a988" />
              <rect x="0" y="205" width="135" height="96" fill="#2563eb" />
              {/* Sleek Ink Pen held by hand pointing to golden node */}
              <line x1="255" y1="215" x2="462" y2="88" stroke="#f8fafc" strokeWidth="14" strokeLinecap="round" />
              <polygon points="462,88 476,78 468,96" fill={accent} />
            </g>

            {/* RIGHT: Precision Brass Mechanical Drafting Caliper touching bottom arc */}
            <g>
              <rect x="815" y="190" width="145" height="86" rx="10" fill="#334155" stroke={accent} strokeWidth="4" />
              {/* Articulated Precision Arm */}
              <line x1="815" y1="232" x2="655" y2="310" stroke={accent} strokeWidth="18" strokeLinecap="round" />
              <circle cx="655" cy="310" r="22" fill="#1e293b" stroke={accent} strokeWidth="6" />
              <line x1="655" y1="310" x2="496" y2="404" stroke="#cbd5e1" strokeWidth="12" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {content.subline && (
          <p
            className="tpl-font-dmsans font-bold shrink-0"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 34 : wide ? 26 : 32,
              lineHeight: 1.2,
              ...clampTextStyle(2),
            }}
          >
            {content.subline}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   94. THE OVERLOADED DESK
   Authentic overhead desk photo scattered with sticky-note deadline chaos
   and one calm bold message anchored cleanly across the tabletop.
============================================================================ */
const TheOverloadedDesk: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);

  const stickies = [
    { text: content.sticky1, x: '6%', y: '10%', rot: -8, bg: '#fef08a' },
    { text: content.sticky2, x: wide ? '72%' : '62%', y: '12%', rot: 7, bg: '#fda4af' },
    { text: content.sticky3, x: wide ? '74%' : '64%', y: wide ? '58%' : '46%', rot: -5, bg: '#bae6fd' },
  ];

  return (
    <div style={{ width, height, backgroundColor: '#141210' }} className="relative overflow-hidden select-none">
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'contrast(1.12) brightness(0.68)' }}
      />

      {/* Scattered Realistic Sticky Notes on Desk */}
      {stickies.map((s, idx) => (
        <div
          key={idx}
          className="absolute z-10 flex items-center justify-center text-center p-4"
          style={{
            left: s.x,
            top: s.y,
            width: wide ? 210 : 230,
            height: wide ? 145 : 165,
            backgroundColor: s.bg,
            transform: `rotate(${s.rot}deg)`,
            boxShadow: '0 22px 40px rgba(0,0,0,0.45)',
          }}
        >
          <span className="tpl-font-caveat font-bold" style={{ color: '#18181b', fontSize: wide ? 34 : 38, lineHeight: 0.98 }}>
            {s.text}
          </span>
        </div>
      ))}

      {/* Bold Calm Message integrated at lower-left */}
      <div
        className="relative z-20 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '64px 80px' : wide ? '44px 60px' : tall ? '82px 60px' : '64px 60px' }}
      >
        <div
          style={{
            backgroundColor: 'rgba(15,15,17,0.88)',
            padding: wide ? '28px 36px' : '34px 40px',
            borderLeft: '8px solid #fef08a',
            maxWidth: wide ? '62%' : '90%',
          }}
        >
          <h1
            className="tpl-font-dmsans font-extrabold text-white"
            style={{
              fontSize: format === 'blog' ? 68 : wide ? 48 : tall ? 70 : 60,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
              ...clampTextStyle(2),
            }}
          >
            {content.headline}
          </h1>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   95. PRODUCTIVITY THEATRE
   Miniature 4-room cutaway office diorama contrasting 3 chaotic busywork rooms
   (endless meeting, Slack ping fire, spreadsheet maze) vs. 1 calm emerald room!
============================================================================ */
const ProductivityTheatre: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f2ece2';
  const ink = '#1a1917';

  const rooms = [
    { label: content.room1, bg: '#fee2e2', accent: '#dc2626', calm: false, icon: '💬 💬 💬' },
    { label: content.room2, bg: '#fef3c7', accent: '#d97706', calm: false, icon: '📊 🔁 📊' },
    { label: content.room3, bg: '#e0e7ff', accent: '#4f46e5', calm: false, icon: '📅 ⏰ 📅' },
    { label: content.room4, bg: '#064e3b', accent: '#34d399', calm: true, icon: '✓ SHIPPED' },
  ];

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '52px 76px' : wide ? '34px 56px' : tall ? '70px 58px' : '56px 58px', gap: 22 }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 80 : 68,
            lineHeight: 0.96,
            letterSpacing: '-0.03em',
          }}
        >
          {content.headline}
        </h1>

        {/* 4 Miniature Cutaway Office Rooms */}
        <div className={`flex-1 grid ${wide ? 'grid-cols-4' : 'grid-cols-2'} gap-4 min-h-0`}>
          {rooms.map((r, idx) => (
            <div
              key={idx}
              className="relative flex flex-col justify-between p-5 overflow-hidden"
              style={{
                backgroundColor: r.bg,
                border: `4px solid ${ink}`,
                boxShadow: r.calm ? `8px 8px 0 ${ink}` : 'none',
              }}
            >
              {/* Room ceiling lamp */}
              <div className="flex justify-center">
                <div style={{ width: 48, height: 10, backgroundColor: r.calm ? '#34d399' : ink, borderRadius: '0 0 12px 12px' }} />
              </div>

              {/* Miniature scene visual */}
              <div className="my-auto text-center">
                <div
                  className={r.calm ? 'tpl-font-anton tracking-wider' : 'text-4xl'}
                  style={{
                    color: r.calm ? '#34d399' : r.accent,
                    fontSize: r.calm ? (wide ? 42 : 48) : wide ? 34 : 40,
                  }}
                >
                  {r.icon}
                </div>
              </div>

              <div
                className="tpl-font-dmsans font-extrabold text-center pt-3"
                style={{
                  borderTop: `2px solid ${r.calm ? 'rgba(255,255,255,0.2)' : 'rgba(26,25,23,0.14)'}`,
                  color: r.calm ? '#ffffff' : ink,
                  fontSize: wide ? 26 : 32,
                  lineHeight: 1.08,
                }}
              >
                {r.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   96. MECHANICAL PRECISION
   Detailed horological interlocking brass & steel gear-train artwork on deep
   obsidian celebrating finely engineered business machinery.
============================================================================ */
const MechanicalPrecision: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0b0e13';
  const brass = content.accentColor || '#d4a656';

  const makeGear = (cx: number, cy: number, r: number, teeth: number, fill: string, stroke: string) => {
    const toothPaths = Array.from({ length: teeth }, (_, i) => {
      const deg = (i * 360) / teeth;
      return (
        <rect
          key={i}
          x={cx - 8}
          y={cy - r - 18}
          width="16"
          height="24"
          rx="2"
          fill={fill}
          transform={`rotate(${deg} ${cx} ${cy})`}
        />
      );
    });
    return (
      <g>
        {toothPaths}
        <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="4" />
        <circle cx={cx} cy={cy} r={r * 0.64} fill={bg} stroke={stroke} strokeWidth="3" />
        {[0, 60, 120].map(deg => (
          <line
            key={deg}
            x1={cx - r * 0.64}
            y1={cy}
            x2={cx + r * 0.64}
            y2={cy}
            stroke={fill}
            strokeWidth="12"
            transform={`rotate(${deg} ${cx} ${cy})`}
          />
        ))}
        <circle cx={cx} cy={cy} r={r * 0.24} fill={stroke} />
        <circle cx={cx} cy={cy} r={r * 0.1} fill="#e11d48" />
      </g>
    );
  };

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.14} dark />

      {/* Interlocking Horological Gear Train SVG */}
      <svg viewBox="0 0 1000 840" className="absolute inset-0 w-full h-full pointer-events-none opacity-92">
        {makeGear(wide ? 720 : 680, wide ? 440 : 480, 175, 22, brass, '#fef3c7')}
        {makeGear(wide ? 485 : 445, wide ? 265 : 300, 108, 16, '#475569', '#cbd5e1')}
        {makeGear(wide ? 880 : 845, wide ? 220 : 250, 86, 14, '#334155', brass)}
        {makeGear(wide ? 485 : 435, wide ? 595 : 645, 92, 14, brass, '#fef3c7')}
      </svg>

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{
          padding: format === 'blog' ? '68px 84px' : wide ? '46px 64px' : tall ? '78px 64px' : '64px 64px',
          maxWidth: wide ? '52%' : '86%',
        }}
      >
        <h1
          className="tpl-font-oswald uppercase font-bold text-white"
          style={{
            fontSize: format === 'blog' ? 104 : wide ? 76 : tall ? 106 : 92,
            lineHeight: 0.92,
            letterSpacing: '-0.01em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <p className="tpl-font-mono uppercase font-bold" style={{ color: brass, fontSize: wide ? 20 : 24, letterSpacing: '0.16em' }}>
            {content.subline}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   97. TESTIMONIAL HIGHLIGHT
   Expressive editorial customer quote poster (NOT a SaaS website testimonial
   card!): warm vibrant poster split, candid portrait & punchy outcome quote.
============================================================================ */
const TestimonialHighlight: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#c84b26';
  const paper = '#fbf7ef';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-10' : 'flex-col justify-between gap-7'}`}
        style={{ padding: format === 'blog' ? '60px 80px' : wide ? '42px 60px' : tall ? '74px 60px' : '60px 60px' }}
      >
        {/* Tilted Candid Client Portrait Frame */}
        <div
          className="shrink-0 bg-[#fbf7ef] p-3.5"
          style={{
            width: wide ? '34%' : '54%',
            aspectRatio: '4 / 5',
            transform: 'rotate(-3deg)',
            boxShadow: '0 26px 52px rgba(0,0,0,0.34)',
          }}
        >
          <img
            src={content.clientPhoto}
            alt={content.clientName}
            className="w-full h-full object-cover"
            style={{ objectPosition: 'center 18%' }}
          />
        </div>

        {/* Expressive Editorial Quote */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="tpl-font-playfair font-black" style={{ color: '#fde047', fontSize: wide ? 110 : 124, lineHeight: 0.55 }}>
            “
          </div>
          <blockquote
            className="tpl-font-fraunces font-bold text-white mt-3"
            style={{
              fontSize: format === 'blog' ? 58 : wide ? 44 : tall ? 56 : 50,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              ...clampTextStyle(4),
            }}
          >
            {content.quote}
          </blockquote>
          <div className="mt-6 flex items-center gap-4">
            <span style={{ width: 42, height: 4, backgroundColor: paper }} />
            <span className="tpl-font-dmsans font-extrabold uppercase text-white" style={{ fontSize: wide ? 22 : 24, letterSpacing: '0.08em' }}>
              {content.clientName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   98. ACHIEVEMENT BADGE
   Monumental custom-illustrated scalloped metallic gold/emerald medallion seal
   with laurels & ribbon tails celebrating an award or company milestone.
============================================================================ */
const AchievementBadge: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#0f241d';
  const gold = content.accentColor || '#e8b954';

  const scallops = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180;
    return <circle key={i} cx={250 + Math.cos(a) * 186} cy={250 + Math.sin(a) * 186} r="28" fill={gold} />;
  });

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex items-center justify-center">
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className={`relative z-10 flex ${wide ? 'flex-row items-center gap-14' : 'flex-col items-center text-center gap-6'}`}
        style={{ padding: wide ? '44px 80px' : '64px 64px' }}
      >
        {/* Oversized Custom Illustrated Medallion Seal */}
        <svg viewBox="0 0 500 580" style={{ width: format === 'blog' ? 440 : wide ? 340 : 450, height: 'auto' }} className="shrink-0">
          {/* Ribbon Tails */}
          <polygon points="155,380 225,380 215,565 165,525 115,565" fill="#b91c1c" />
          <polygon points="275,380 345,380 385,565 335,525 285,565" fill="#991b1b" />
          {/* Scalloped Metallic Rim */}
          {scallops}
          <circle cx="250" cy="250" r="184" fill={gold} />
          <circle cx="250" cy="250" r="158" fill={bg} stroke="#fef3c7" strokeWidth="4" />
          <circle cx="250" cy="250" r="142" fill="none" stroke={gold} strokeWidth="2.5" strokeDasharray="8 6" />
          {/* Medallion Centerpiece Value */}
          <text x="250" y="246" textAnchor="middle" fill={gold} fontSize="96" fontFamily="Anton">
            {content.badgeValue}
          </text>
          <text x="250" y="302" textAnchor="middle" fill="#fef3c7" fontSize="28" fontFamily="IBM Plex Mono" fontWeight="700" letterSpacing="4">
            {content.badgeSub}
          </text>
        </svg>

        <div className={wide ? 'text-left max-w-[540px]' : 'max-w-[780px]'}>
          <h1
            className="tpl-font-playfair font-bold text-white"
            style={{
              fontSize: format === 'blog' ? 84 : wide ? 60 : 76,
              lineHeight: 1.0,
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   99. COMMUNITY MOSAIC
   Energetic photographic mosaic of founders, partners & craft moments framed
   around a bold central graphic manifesto plaque.
============================================================================ */
const CommunityMosaic: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#2563eb';

  const mosaicPhotos = [
    content.photo1,
    content.photo2,
    content.photo3,
    content.photo4,
    content.photo5,
    content.photo6,
  ];

  return (
    <div style={{ width, height, backgroundColor: '#111113' }} className="relative overflow-hidden select-none">
      {/* 6-Tile Photographic Community Mosaic Grid */}
      <div className={`w-full h-full grid ${wide ? 'grid-cols-3 grid-rows-2' : 'grid-cols-2 grid-rows-3'} gap-2.5 p-2.5`}>
        {mosaicPhotos.map((src, idx) => (
          <div key={idx} className="relative overflow-hidden bg-zinc-900">
            <img
              src={src}
              alt=""
              className="w-full h-full object-cover"
              style={{
                objectPosition: 'center 20%',
                filter: idx % 2 === 0 ? 'contrast(1.08) saturate(1.05)' : 'grayscale(100%) contrast(1.16)',
              }}
            />
          </div>
        ))}
      </div>

      {/* Strong Central Graphic Message Plaque (Editorial Poster Stamp) */}
      <div className="absolute inset-0 z-20 flex items-center justify-center p-10 pointer-events-none">
        <div
          className="text-center"
          style={{
            backgroundColor: '#fdfaf4',
            padding: format === 'blog' ? '48px 72px' : wide ? '34px 54px' : '48px 56px',
            border: '6px solid #111113',
            outline: '2px solid rgba(17,17,19,0.28)',
            outlineOffset: '-14px',
            transform: 'rotate(-1.5deg)',
            boxShadow: `14px 14px 0 ${accent}, 0 32px 72px rgba(0,0,0,0.62)`,
            maxWidth: wide ? 760 : 740,
          }}
        >
          <h1
            className="tpl-font-anton uppercase"
            style={{
              color: '#111113',
              fontSize: format === 'blog' ? 98 : wide ? 72 : 92,
              lineHeight: 0.92,
              ...clampTextStyle(2),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <div
              className="tpl-font-mono uppercase font-bold mt-4"
              style={{ color: accent, fontSize: wide ? 20 : 24, letterSpacing: '0.1em' }}
            >
              {content.subline}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   100. LIMITED EDITION ANNOUNCEMENT
   Collector's-edition museum launch poster: archival dark charcoal mat,
   sculptural focal photography, giant numbered edition mark & gold foil type.
============================================================================ */
const LimitedEditionAnnouncement: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#121110';
  const foil = content.accentColor || '#e2bd6b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.18} dark />

      {/* Collector's Double Gold Hairline Archival Border */}
      <div
        className="absolute pointer-events-none"
        style={{ inset: wide ? 26 : 34, border: `2px solid ${hexToRgba(foil, 0.55)}` }}
      />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-stretch gap-10' : 'flex-col justify-between gap-6'}`}
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '42px 58px' : tall ? '74px 62px' : '62px 62px' }}
      >
        {/* Left/Top Collector Typography */}
        <div className={wide ? 'w-[52%] flex flex-col justify-between' : 'flex flex-col gap-3'}>
          <div className="flex items-center justify-between">
            <span className="tpl-font-mono uppercase font-bold" style={{ color: foil, fontSize: wide ? 18 : 20, letterSpacing: '0.24em' }}>
              {content.editionNumber}
            </span>
            <span className="tpl-font-mono uppercase" style={{ color: 'rgba(255,255,255,0.58)', fontSize: wide ? 16 : 18, letterSpacing: '0.18em' }}>
              LIMITED RELEASE
            </span>
          </div>

          <div className={wide ? 'my-auto py-4' : 'mt-2'}>
            <h1
              className="tpl-font-bodoni uppercase font-bold text-white"
              style={{
                fontSize: format === 'blog' ? 108 : wide ? 78 : tall ? 104 : 92,
                lineHeight: 0.9,
                letterSpacing: '-0.03em',
                ...clampTextStyle(3),
              }}
            >
              {content.headline}
            </h1>
          </div>

          {content.subline && (
            <div className="tpl-font-cormorant italic font-semibold" style={{ color: foil, fontSize: format === 'blog' ? 42 : wide ? 32 : 40 }}>
              {content.subline}
            </div>
          )}
        </div>

        {/* Right/Bottom Framed Collector's Artwork Plate */}
        <div
          className="flex-1 overflow-hidden relative"
          style={{
            border: `2px solid ${hexToRgba(foil, 0.45)}`,
            padding: 10,
            backgroundColor: '#1a1816',
          }}
        >
          <img
            src={content.featureImage}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: 'contrast(1.12)' }}
          />
        </div>
      </div>
    </div>
  );
};

export const EXPANSION_BATCH_5: TemplateDefinition[] = [
  {
    id: 'exp-the-paper-trail',
    name: 'The Paper Trail',
    category: 'Problem vs. solution',
    tags: ['paperwork', 'invoices', 'automation', 'digital', 'workflow', 'business'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'END THE PAPER CHASE.',
      subline: 'Every invoice, contract, and approval in one clean stream.',
      bgColor: '#f5f2ea',
      accentColor: '#2563eb',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 30 },
      { key: 'subline', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 62 },
      { key: 'accentColor', label: 'Digital Flow Color', type: 'color', group: 'style', swatches: ['#2563eb', '#059669', '#7c3aed', '#ea580c'] },
    ],
    component: ThePaperTrail,
  },
  {
    id: 'exp-connected-ecosystem',
    name: 'Connected Ecosystem',
    category: 'Educational and informational',
    tags: ['ecosystem', 'connected', 'illustrated', 'mid-century', 'operations'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Everything talks to everything.',
      subline: 'Sales, delivery, and billing in sync.',
      bgColor: '#f7f1e3',
      accentColor: '#d9532f',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 40 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 42 },
      { key: 'accentColor', label: 'Thread Accent', type: 'color', group: 'style', swatches: ['#d9532f', '#2563eb', '#15803d', '#9333ea'] },
    ],
    component: ConnectedEcosystem,
  },
  {
    id: 'exp-human-and-machine',
    name: 'Human and Machine',
    category: 'Conceptual illustrations',
    tags: ['human', 'technology', 'craft', 'drafting', 'editorial', 'precision'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'Taste stays human. Speed goes automatic.',
      subline: 'Technology should sharpen craft, never replace it.',
      bgColor: '#151922',
      accentColor: '#f2b84b',
    },
    fields: [
      { key: 'headline', label: 'Editorial Headline', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'subline', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 56 },
      { key: 'accentColor', label: 'Brass Accent', type: 'color', group: 'style', swatches: ['#f2b84b', '#38bdf8', '#34d399', '#fb7185'] },
    ],
    component: HumanAndMachine,
  },
  {
    id: 'exp-overloaded-desk',
    name: 'The Overloaded Desk',
    category: 'Photography-based',
    tags: ['desk', 'sticky notes', 'overwhelmed', 'founder', 'workflow', 'relatable'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Your brain wasn’t built to be a CRM.',
      sticky1: 'Call back Marcus!!',
      sticky2: 'Quote_FINAL_v7',
      sticky3: 'Send invoice?',
      backgroundImage: '/photos/executive-workspace.jpg',
    },
    fields: [
      { key: 'headline', label: 'Main Message', type: 'textarea', group: 'content', maxLength: 46 },
      { key: 'sticky1', label: 'Sticky Note 1', type: 'text', group: 'content', maxLength: 20 },
      { key: 'sticky2', label: 'Sticky Note 2', type: 'text', group: 'content', maxLength: 20 },
      { key: 'sticky3', label: 'Sticky Note 3', type: 'text', group: 'content', maxLength: 20 },
      { key: 'backgroundImage', label: 'Desk Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
    ],
    component: TheOverloadedDesk,
  },
  {
    id: 'exp-productivity-theatre',
    name: 'Productivity Theatre',
    category: 'Problem vs. solution',
    tags: ['workplace', 'miniature', 'busywork', 'focus', 'rooms', 'editorial'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Busy isn’t progress.',
      room1: 'Endless Slack',
      room2: 'Manual Sheets',
      room3: 'Status Calls',
      room4: 'Deep Execution',
      bgColor: '#f2ece2',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 30 },
      { key: 'room1', label: 'Room 1 Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'room2', label: 'Room 2 Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'room3', label: 'Room 3 Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'room4', label: 'Hero Room 4 Label', type: 'text', group: 'content', maxLength: 18 },
    ],
    component: ProductivityTheatre,
  },
  {
    id: 'exp-mechanical-precision',
    name: 'Mechanical Precision',
    category: 'Educational and informational',
    tags: ['gears', 'clockwork', 'precision', 'systems', 'engineering', 'brass'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'ENGINEERED TO RUN WITHOUT YOU.',
      subline: 'ZERO FRICTION · CLOCKWORK OPS',
      bgColor: '#0b0e13',
      accentColor: '#d4a656',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 36 },
      { key: 'subline', label: 'Technical Spec Line', type: 'text', group: 'content', maxLength: 32 },
      { key: 'accentColor', label: 'Brass Gear Tone', type: 'color', group: 'style', swatches: ['#d4a656', '#38bdf8', '#10b981', '#f97316'] },
    ],
    component: MechanicalPrecision,
  },
  {
    id: 'exp-testimonial-highlight',
    name: 'Testimonial Highlight',
    category: 'Quotes and thought leadership',
    tags: ['testimonial', 'customer', 'proof', 'portrait', 'quote', 'warm'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      quote: 'We cut quote turnaround from five days to forty minutes in our very first month.',
      clientName: 'CLAIRE SATO · MERIDIAN',
      clientPhoto: '/photos/founder-portrait-2.jpg',
      bgColor: '#c84b26',
    },
    fields: [
      { key: 'quote', label: 'Client Quote', type: 'textarea', group: 'content', maxLength: 105 },
      { key: 'clientName', label: 'Client Name & Firm', type: 'text', group: 'author', maxLength: 32 },
      { key: 'clientPhoto', label: 'Client Portrait', type: 'image', group: 'media', imagePresets: PORTRAIT_PRESETS },
      { key: 'bgColor', label: 'Poster Color', type: 'color', group: 'style', swatches: ['#c84b26', '#1e3a8a', '#14532d', '#18181b', '#7c2d12'] },
    ],
    component: TestimonialHighlight,
  },
  {
    id: 'exp-achievement-badge',
    name: 'Achievement Badge',
    category: 'Promotional and announcements',
    tags: ['badge', 'emblem', 'award', 'milestone', 'certification', 'gold'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      badgeValue: '10 YR',
      badgeSub: 'EXCELLENCE',
      headline: 'A decade of building things that last.',
      bgColor: '#0f241d',
      accentColor: '#e8b954',
    },
    fields: [
      { key: 'badgeValue', label: 'Medallion Center Stat', type: 'stat', group: 'metrics', maxLength: 7 },
      { key: 'badgeSub', label: 'Medallion Sub-Label', type: 'text', group: 'metrics', maxLength: 14 },
      { key: 'headline', label: 'Announcement Headline', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'bgColor', label: 'Velvet Backdrop', type: 'color', group: 'style', swatches: ['#0f241d', '#111b33', '#23141c', '#141416'] },
      { key: 'accentColor', label: 'Medal Foil Color', type: 'color', group: 'style', swatches: ['#e8b954', '#e2e8f0', '#fb923c', '#38bdf8'] },
    ],
    component: AchievementBadge,
  },
  {
    id: 'exp-community-mosaic',
    name: 'Community Mosaic',
    category: 'Personal branding',
    tags: ['community', 'mosaic', 'team', 'customers', 'people', 'collage'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'BUILT BY OPERATORS.',
      subline: '140+ teams growing together',
      photo1: '/photos/founder-portrait-1.jpg',
      photo2: '/photos/studio-moment-1.jpg',
      photo3: '/photos/founder-portrait-2.jpg',
      photo4: '/photos/executive-workspace.jpg',
      photo5: '/photos/founder-portrait-3.jpg',
      photo6: '/photos/luxury-interior.jpg',
      accentColor: '#2563eb',
    },
    fields: [
      { key: 'headline', label: 'Center Manifesto', type: 'text', group: 'content', maxLength: 26 },
      { key: 'subline', label: 'Community Stat Line', type: 'text', group: 'content', maxLength: 34 },
      { key: 'photo1', label: 'Mosaic Tile 1', type: 'image', group: 'media', imagePresets: [...PORTRAIT_PRESETS, ...PHOTO_PRESETS] },
      { key: 'photo2', label: 'Mosaic Tile 2', type: 'image', group: 'media', imagePresets: [...PHOTO_PRESETS, ...PORTRAIT_PRESETS] },
      { key: 'photo3', label: 'Mosaic Tile 3', type: 'image', group: 'media', imagePresets: [...PORTRAIT_PRESETS, ...PHOTO_PRESETS] },
      { key: 'photo4', label: 'Mosaic Tile 4', type: 'image', group: 'media', imagePresets: [...PHOTO_PRESETS, ...PORTRAIT_PRESETS] },
      { key: 'photo5', label: 'Mosaic Tile 5', type: 'image', group: 'media', imagePresets: [...PORTRAIT_PRESETS, ...PHOTO_PRESETS] },
      { key: 'photo6', label: 'Mosaic Tile 6', type: 'image', group: 'media', imagePresets: [...PHOTO_PRESETS, ...PORTRAIT_PRESETS] },
      { key: 'accentColor', label: 'Frame Accent', type: 'color', group: 'style', swatches: ['#2563eb', '#e03e2d', '#0f766e', '#d97706'] },
    ],
    component: CommunityMosaic,
  },
  {
    id: 'exp-limited-edition',
    name: 'Limited Edition Announcement',
    category: 'Promotional and announcements',
    tags: ['limited edition', 'collector', 'poster', 'launch', 'luxury', 'gold'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      editionNumber: 'NO. 001 / 100',
      headline: 'THE STUDIO EDITION.',
      subline: 'Private cohort opens Thursday.',
      featureImage: '/photos/art-object.jpg',
      bgColor: '#121110',
      accentColor: '#e2bd6b',
    },
    fields: [
      { key: 'editionNumber', label: 'Edition Stamp', type: 'text', group: 'content', maxLength: 16 },
      { key: 'headline', label: 'Release Title', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'subline', label: 'Italic Release Note', type: 'text', group: 'content', maxLength: 38 },
      { key: 'featureImage', label: 'Collector Plate Image', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Gold Foil Tone', type: 'color', group: 'style', swatches: ['#e2bd6b', '#f8fafc', '#93c5fd', '#fca5a5'] },
    ],
    component: LimitedEditionAnnouncement,
  },
];
