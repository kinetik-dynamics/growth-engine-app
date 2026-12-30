import React from 'react';
import { type TemplateDefinition, type TemplateRenderProps } from '../types';
import { HalftonePatternOverlay, PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   71. POP ART GRAPHIC
   Comic-inspired Roy Lichtenstein halftone print: vibrant primary yellow,
   red, and cyan explosion burst with bold thick-ink comic lettering.
============================================================================ */
const PopArtGraphic: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#ffe135';
  const accent = content.accentColor || '#e62429';
  const ink = '#0d0d0d';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex items-center justify-center">
      {/* Bold Ben-Day Comic Halftone Dots */}
      <HalftonePatternOverlay color="#e62429" opacity={0.22} size={14} />

      {/* Dramatic Comic Action Starburst SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Radial speed rays */}
        {Array.from({ length: 16 }, (_, i) => {
          const a1 = (i * 22.5 * Math.PI) / 180;
          const a2 = ((i * 22.5 + 10) * Math.PI) / 180;
          return (
            <polygon
              key={i}
              points={`500,500 ${500 + Math.cos(a1) * 800},${500 + Math.sin(a1) * 800} ${500 + Math.cos(a2) * 800},${500 + Math.sin(a2) * 800}`}
              fill={i % 2 === 0 ? '#00a8e8' : '#ffffff'}
              opacity="0.34"
            />
          );
        })}
        {/* Jagged Pop Art Comic Explosion Cloud */}
        <polygon
          points="500,72 588,210 754,124 744,288 924,306 816,448 946,574 780,624 832,790 658,746 594,912 486,784 348,906 322,734 148,772 214,610 56,552 192,438 92,286 266,278 272,114 424,206"
          fill={accent}
          stroke={ink}
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <polygon
          points="500,145 572,256 704,192 698,324 842,340 756,454 858,554 724,598 764,728 626,694 574,824 488,724 378,820 356,684 218,712 272,584 148,540 256,448 178,328 314,320 320,192 440,260"
          fill="#ffffff"
          stroke={ink}
          strokeWidth="10"
          strokeLinejoin="round"
        />
      </svg>

      {/* Expressive Pop Art Lettering */}
      <div className="relative z-10 text-center px-16 max-w-[820px]" style={{ transform: 'rotate(-4deg)' }}>
        <h1
          className="tpl-font-marker uppercase"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 112 : wide ? 80 : tall ? 112 : 98,
            lineHeight: 0.94,
            textShadow: `7px 7px 0 #00a8e8`,
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
      </div>
    </div>
  );
};

/* ============================================================================
   72. AIRPORT SIGNAGE
   Crisp Vignelli / international terminal wayfinding board: saturated signal
   yellow & jet black with monumental directional arrow and gate typography.
============================================================================ */
const AirportSignage: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5c518';
  const ink = '#101012';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      {/* Top Terminal Black Header Band */}
      <div
        className="flex items-center justify-between shrink-0"
        style={{
          backgroundColor: ink,
          padding: wide ? '28px 60px' : '38px 60px',
        }}
      >
        <div className="flex items-center gap-5">
          <div
            className="flex items-center justify-center tpl-font-grotesk font-bold"
            style={{
              width: wide ? 56 : 68,
              height: wide ? 56 : 68,
              backgroundColor: bg,
              color: ink,
              fontSize: wide ? 30 : 36,
              borderRadius: 8,
            }}
          >
            {content.gateCode}
          </div>
          <span
            className="tpl-font-grotesk uppercase font-bold text-white"
            style={{ fontSize: wide ? 26 : 32, letterSpacing: '0.08em' }}
          >
            {content.terminalLabel}
          </span>
        </div>

        {/* Crisp Aviation / Direction Pictogram */}
        <svg viewBox="0 0 64 64" style={{ width: wide ? 44 : 52, height: wide ? 44 : 52 }}>
          <circle cx="32" cy="32" r="28" fill="none" stroke={bg} strokeWidth="5" />
          <path d="M 20 44 L 44 20 M 24 20 L 44 20 L 44 40" fill="none" stroke={bg} strokeWidth="6" strokeLinecap="square" />
        </svg>
      </div>

      {/* Main Wayfinding Direction + Giant Arrow */}
      <div
        className={`flex-1 flex ${wide ? 'flex-row items-center justify-between gap-10' : 'flex-col justify-between'}`}
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '40px 60px' : tall ? '74px 60px' : '60px 60px' }}
      >
        <div className={wide ? 'flex-1' : ''}>
          <h1
            className="tpl-font-grotesk uppercase font-bold"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 124 : wide ? 88 : tall ? 128 : 112,
              lineHeight: 0.9,
              letterSpacing: '-0.045em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <div
              className="tpl-font-mono uppercase font-bold mt-6"
              style={{ color: ink, fontSize: wide ? 24 : 28, letterSpacing: '0.12em', opacity: 0.85 }}
            >
              {content.subline}
            </div>
          )}
        </div>

        {/* Monumental Swiss Wayfinding Arrow */}
        <svg
          viewBox="0 0 260 260"
          className="shrink-0"
          style={{
            width: format === 'blog' ? 280 : wide ? 210 : tall ? 290 : 250,
            height: 'auto',
            alignSelf: wide ? 'center' : 'flex-end',
          }}
        >
          <path
            d="M 38 222 L 210 50 M 82 44 L 216 44 L 216 178"
            fill="none"
            stroke={ink}
            strokeWidth="36"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
   73. MINIMAL SYMBOLISM
   One oversized custom geometric symbol (balanced architectural fulcrum & gold
   sphere) paired with a whisper-short phrase on serene gallery stock.
============================================================================ */
const MinimalSymbolism: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#101418';
  const accent = content.accentColor || '#e5b85b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between items-center text-center">
      <PaperGrainOverlay opacity={0.12} dark />

      <div
        className="relative z-10 h-full w-full flex flex-col justify-between items-center"
        style={{ padding: format === 'blog' ? '64px 96px' : wide ? '44px 72px' : tall ? '96px 76px' : '78px 76px' }}
      >
        {/* Monumental Iconic Fulcrum & Leverage Symbol */}
        <div className="my-auto flex items-center justify-center">
          <svg
            viewBox="0 0 560 440"
            style={{ width: format === 'blog' ? 520 : wide ? 360 : tall ? 540 : 480, height: 'auto' }}
          >
            {/* Fulcrum Triangle */}
            <polygon points="280,256 368,396 192,396" fill="none" stroke="#f8fafc" strokeWidth="7" strokeLinejoin="round" />
            {/* Cantilevered Lever Beam */}
            <line x1="68" y1="296" x2="492" y2="196" stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />
            {/* Heavy Monumental Square Load on short end */}
            <rect x="76" y="168" width="118" height="118" fill="none" stroke="rgba(248,250,252,0.55)" strokeWidth="6" transform="rotate(-13 135 227)" />
            {/* Luminous Small Golden Leverage Sphere effortlessly lifting the load */}
            <circle cx="468" cy="148" r="46" fill={accent} />
            <circle cx="280" cy="246" r="10" fill={accent} />
          </svg>
        </div>

        <h1
          className="tpl-font-instrument text-white"
          style={{
            fontSize: format === 'blog' ? 84 : wide ? 60 : tall ? 88 : 78,
            lineHeight: 1.0,
            letterSpacing: '-0.02em',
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
   74. PSYCHEDELIC TYPOGRAPHY
   1960s Fillmore-inspired fluid warped curved display typography flowing along
   bold undulating organic color ribbons in curated high-contrast palettes.
============================================================================ */
const PsychedelicTypography: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#261447';
  const accent = content.accentColor || '#ff6b35';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.14} dark />

      {/* Flowing Undulating Organic Color Ribbons + Curved Liquid Typography */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
        <defs>
          <path id="wavePath1" d="M 40 310 C 280 180, 520 430, 960 270" />
          <path id="wavePath2" d="M 40 550 C 310 420, 550 670, 960 510" />
          <path id="wavePath3" d="M 40 822 C 290 692, 530 942, 960 782" />
        </defs>

        {/* Undulating Ribbons */}
        <path d="M -40 240 C 260 90, 540 380, 1040 200 L 1040 420 C 540 600, 260 310, -40 460 Z" fill={accent} />
        <path d="M -40 480 C 280 330, 560 620, 1040 440 L 1040 660 C 560 840, 280 550, -40 700 Z" fill="#f7c948" />
        <path d="M -40 720 C 270 570, 550 860, 1040 680 L 1040 1040 L -40 1040 Z" fill="#0d9488" />

        {/* Fluid Warped Curved Display Type riding each wave */}
        <text fill="#fdf7e7" fontSize={wide ? '118' : '128'} fontFamily="Fraunces" fontWeight="900" letterSpacing="-2">
          <textPath href="#wavePath1" startOffset="50%" textAnchor="middle">
            {content.line1}
          </textPath>
        </text>
        <text fill={bg} fontSize={wide ? '124' : '134'} fontFamily="Fraunces" fontWeight="900" letterSpacing="-2">
          <textPath href="#wavePath2" startOffset="50%" textAnchor="middle">
            {content.line2}
          </textPath>
        </text>
        <text fill="#fdf7e7" fontSize={wide ? '118' : '128'} fontFamily="Fraunces" fontWeight="900" letterSpacing="-2">
          <textPath href="#wavePath3" startOffset="50%" textAnchor="middle">
            {content.line3}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
   75. DOMINO EFFECT
   Illustrated dimensional chain of dominoes tipping diagonally across the
   canvas — one coral trigger domino setting off the entire chain reaction.
============================================================================ */
const DominoEffect: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5efe6';
  const accent = content.accentColor || '#e0432b';
  const ink = '#17171a';

  const dominoes = [
    { x: 120, y: 420, rot: 42, fill: accent, label: true },
    { x: 255, y: 432, rot: 30, fill: '#1e293b' },
    { x: 390, y: 444, rot: 19, fill: '#1e293b' },
    { x: 525, y: 452, rot: 9, fill: '#1e293b' },
    { x: 660, y: 456, rot: 2, fill: '#334155' },
    { x: 795, y: 456, rot: 0, fill: '#334155' },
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
            color: ink,
            fontSize: format === 'blog' ? 84 : wide ? 60 : tall ? 88 : 76,
            lineHeight: 0.94,
            letterSpacing: '-0.04em',
            maxWidth: '88%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        {/* Chain Reaction Dominoes Illustration */}
        <svg viewBox="0 0 960 540" className="w-full h-auto my-auto">
          {/* Floor horizon line */}
          <line x1="20" y1="478" x2="940" y2="478" stroke={ink} strokeWidth="4" />

          {/* Kinetic Push Spark at Trigger Domino */}
          <path d="M 46 210 L 82 230 M 36 254 L 78 262 M 58 175 L 92 204" stroke={accent} strokeWidth="6" strokeLinecap="round" />

          {dominoes.map((d, i) => (
            <g key={i} transform={`translate(${d.x}, ${d.y}) rotate(${d.rot} 34 56)`}>
              {/* Ground shadow */}
              <ellipse cx="42" cy="60" rx="44" ry="8" fill="rgba(23,23,26,0.16)" />
              {/* 3D Domino Side Thickness */}
              <rect x="64" y="-190" width="16" height="248" rx="4" fill={d.label ? '#9f2a18' : '#0f172a'} />
              {/* 3D Domino Front Face */}
              <rect x="0" y="-190" width="66" height="248" rx="8" fill={d.fill} stroke={ink} strokeWidth="4" />
              {/* Classic Domino Mid-Line & Pips */}
              <line x1="12" y1="-66" x2="54" y2="-66" stroke="rgba(255,255,255,0.4)" strokeWidth="3" />
              <circle cx="33" cy="-130" r="8" fill="#ffffff" />
              <circle cx="22" cy="-18" r="7" fill="#ffffff" />
              <circle cx="44" cy="14" r="7" fill="#ffffff" />
            </g>
          ))}
        </svg>

        {content.subline && (
          <p
            className="tpl-font-dmsans font-bold"
            style={{ color: '#44403c', fontSize: format === 'blog' ? 32 : wide ? 24 : 32, lineHeight: 1.25 }}
          >
            {content.subline}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   76. THE ICEBERG
   Iconic editorial iceberg split by a crisp waterline: tiny visible tip above
   sky-surface vs. colossal crystalline glacier submerged in deep midnight sea.
============================================================================ */
const TheIceberg: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const deepSea = content.bgColor || '#0c2340';
  const sky = '#d9eaf7';

  return (
    <div style={{ width, height, backgroundColor: deepSea }} className="relative overflow-hidden select-none">
      {/* Crisp Editorial Iceberg SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Sky Band (Top 36%) */}
        <rect x="0" y="0" width="1000" height="365" fill={sky} />
        {/* Deep Ocean Gradient */}
        <defs>
          <linearGradient id="oceanDepth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b4d7a" />
            <stop offset="45%" stopColor={deepSea} />
            <stop offset="100%" stopColor="#050e1c" />
          </linearGradient>
        </defs>
        <rect x="0" y="365" width="1000" height="635" fill="url(#oceanDepth)" />

        {/* ABOVE-WATER SMALL ICE TIP */}
        <polygon points="500,140 610,365 380,365" fill="#ffffff" />
        <polygon points="500,140 610,365 512,365" fill="#cfe2f3" />
        <polygon points="380,365 445,250 478,365" fill="#eef6fc" />

        {/* SUBMERGED MASSIVE CRYSTALLINE GLACIER */}
        <polygon points="380,365 610,365 815,540 730,785 520,945 265,805 185,555" fill="#38bdf8" opacity="0.26" />
        <polygon points="380,365 512,365 520,945 265,805 185,555" fill="#7dd3fc" opacity="0.34" />
        <polygon points="512,365 610,365 815,540 730,785 520,945" fill="#0ea5e9" opacity="0.22" />
        {/* Facet inner lines */}
        <polyline points="185,555 512,510 815,540" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" />
        <polyline points="265,805 512,690 730,785" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />

        {/* Waterline Surface Shimmer */}
        <line x1="0" y1="365" x2="1000" y2="365" stroke="#ffffff" strokeWidth="4" opacity="0.85" />
      </svg>

      {/* Top Visible Label vs. Bottom Submerged Reality */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '48px 80px' : wide ? '32px 64px' : tall ? '68px 64px' : '52px 64px' }}
      >
        <div style={{ maxWidth: wide ? '44%' : '54%' }}>
          <div className="tpl-font-mono uppercase font-bold" style={{ color: '#1e3a8a', fontSize: wide ? 16 : 18, letterSpacing: '0.18em' }}>
            WHAT CLIENTS SEE
          </div>
          <h2
            className="tpl-font-fraunces font-black mt-2"
            style={{
              color: '#0f172a',
              fontSize: format === 'blog' ? 54 : wide ? 40 : 52,
              lineHeight: 1.0,
              ...clampTextStyle(2),
            }}
          >
            {content.aboveWater}
          </h2>
        </div>

        <div className="self-center text-center" style={{ maxWidth: wide ? '78%' : '88%', marginBottom: wide ? 12 : 28 }}>
          <div className="tpl-font-mono uppercase font-bold" style={{ color: '#7dd3fc', fontSize: wide ? 18 : 20, letterSpacing: '0.2em' }}>
            WHAT ACTUALLY DRIVES IT
          </div>
          <h1
            className="tpl-font-anton uppercase text-white mt-3"
            style={{
              fontSize: format === 'blog' ? 88 : wide ? 64 : tall ? 96 : 84,
              lineHeight: 0.94,
              letterSpacing: '0.01em',
              textShadow: '0 14px 36px rgba(0,0,0,0.55)',
              ...clampTextStyle(3),
            }}
          >
            {content.belowWater}
          </h1>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   77. THE MAZE
   Overhead architectural labyrinth with ONE continuous contrasting solved path
   threading straight through complexity to the core.
============================================================================ */
const TheMaze: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7f4ec';
  const accent = content.accentColor || '#e03e2d';
  const wall = '#18181b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-10' : 'flex-col justify-between gap-6'}`}
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '38px 56px' : tall ? '74px 60px' : '58px 60px' }}
      >
        <div className={wide ? 'w-[42%]' : 'w-full'}>
          <h1
            className="tpl-font-grotesk font-bold uppercase"
            style={{
              color: wall,
              fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 80 : 68,
              lineHeight: 0.94,
              letterSpacing: '-0.04em',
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

        {/* Overhead Architectural Labyrinth SVG with Single Bright Solved Path */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <svg viewBox="0 0 600 600" className="w-full h-full max-w-[620px] max-h-[620px]">
            {/* Maze Outer Walls (open at left entry & right exit) */}
            <g stroke={wall} strokeWidth="14" strokeLinecap="square" fill="none">
              <polyline points="40,140 40,40 560,40 560,460" />
              <polyline points="560,560 40,560 40,240" />
              {/* Internal architectural labyrinth walls */}
              <polyline points="140,40 140,160 260,160 260,100" />
              <polyline points="360,40 360,260 200,260 200,360 460,360 460,140" />
              <polyline points="120,260 120,460 360,460 360,560" />
              <line x1="260" y1="460" x2="260" y2="360" />
              <line x1="460" y1="460" x2="560" y2="460" />
              <line x1="460" y1="260" x2="560" y2="260" />
            </g>

            {/* Contrasting Bright Solved Route cutting cleanly through */}
            <polyline
              points="0,195 90,195 90,510 310,510 310,410 160,410 160,210 310,210 310,95 410,95 410,310 510,310 510,510 595,510"
              fill="none"
              stroke={accent}
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Target Exit Beacon */}
            <circle cx="565" cy="510" r="18" fill={accent} />
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   78. THE BALANCE SCALE
   Sculptural brass & slate balance scale tipping deliberately toward the
   higher-leverage priority comparing two business choices.
============================================================================ */
const TheBalanceScale: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#141a21';
  const gold = content.accentColor || '#e2b254';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 80px' : wide ? '38px 60px' : tall ? '76px 64px' : '60px 64px' }}
      >
        <h1
          className="tpl-font-playfair font-bold text-white text-center"
          style={{
            fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 80 : 68,
            lineHeight: 1.0,
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        {/* Sculptural Tipped Brass Balance Scale SVG */}
        <svg viewBox="0 0 960 560" className="w-full h-auto my-auto">
          {/* Center Column & Base */}
          <rect x="340" y="492" width="280" height="28" rx="6" fill={gold} />
          <rect x="468" y="130" width="24" height="366" fill={gold} />
          <circle cx="480" cy="126" r="24" fill="#fef3c7" stroke={gold} strokeWidth="6" />

          {/* Tilted Crossbeam (Left higher/lighter, Right lower/heavier) */}
          <line x1="180" y1="126" x2="780" y2="236" stroke={gold} strokeWidth="14" strokeLinecap="round" />

          {/* LEFT PAN (Lighter / Higher) */}
          <g transform="translate(180, 126)">
            <line x1="0" y1="0" x2="-74" y2="150" stroke="rgba(255,255,255,0.45)" strokeWidth="3.5" />
            <line x1="0" y1="0" x2="74" y2="150" stroke="rgba(255,255,255,0.45)" strokeWidth="3.5" />
            <path d="M -92 150 Q 0 198, 92 150 Z" fill="#475569" stroke={gold} strokeWidth="4" />
            {/* Small scattered light grey pebbles */}
            <circle cx="-20" cy="138" r="14" fill="#94a3b8" />
            <circle cx="14" cy="140" r="12" fill="#cbd5e1" />
            <text x="0" y="242" textAnchor="middle" fill="#94a3b8" fontSize="34" fontFamily="DM Sans" fontWeight="800">
              {content.lightSide}
            </text>
          </g>

          {/* RIGHT PAN (Heavier / Lower — Hero Weight) */}
          <g transform="translate(780, 236)">
            <line x1="0" y1="0" x2="-78" y2="150" stroke={gold} strokeWidth="3.5" />
            <line x1="0" y1="0" x2="78" y2="150" stroke={gold} strokeWidth="3.5" />
            <path d="M -100 150 Q 0 202, 100 150 Z" fill={gold} />
            {/* Massive luminous golden sphere */}
            <circle cx="0" cy="96" r="56" fill="#fef3c7" stroke={gold} strokeWidth="6" />
            <text x="0" y="248" textAnchor="middle" fill={gold} fontSize="38" fontFamily="Anton" letterSpacing="1">
              {content.heavySide}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
   79. THE MISSING PUZZLE PIECE
   Interlocking jigsaw field where one glowing coral/gold hero piece hovers
   lifted above the dark gap — instant metaphor for an operational missing link.
============================================================================ */
const MissingPuzzlePiece: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f2f0ea';
  const accent = content.accentColor || '#e04f26';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-10' : 'flex-col justify-between gap-6'}`}
        style={{ padding: format === 'blog' ? '60px 80px' : wide ? '42px 60px' : tall ? '76px 64px' : '60px 64px' }}
      >
        <div className={wide ? 'w-[44%]' : 'w-full'}>
          <h1
            className="tpl-font-fraunces font-black"
            style={{
              color: '#18181b',
              fontSize: format === 'blog' ? 78 : wide ? 56 : tall ? 82 : 70,
              lineHeight: 0.96,
              letterSpacing: '-0.035em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.pieceLabel && (
            <p className="tpl-font-dmsans font-bold mt-4" style={{ color: accent, fontSize: wide ? 24 : 30 }}>
              {content.pieceLabel}
            </p>
          )}
        </div>

        {/* Interlocking Puzzle Grid + Floating Hero Piece */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <svg viewBox="0 0 600 560" className="w-full h-full max-w-[580px] max-h-[540px]">
            <defs>
              <filter id="pieceShadow" x="-20%" y="-20%" width="150%" height="150%">
                <feDropShadow dx="18" dy="26" stdDeviation="16" floodColor="#18181b" floodOpacity="0.32" />
              </filter>
            </defs>

            {/* 3x3 Puzzle Base Matrix (center-right slot left dark empty!) */}
            {[0, 1, 2].map(r =>
              [0, 1, 2].map(c => {
                const isMissing = r === 1 && c === 1;
                const x = 75 + c * 150;
                const y = 65 + r * 150;
                if (isMissing) {
                  return (
                    <rect
                      key="void"
                      x={x}
                      y={y}
                      width="144"
                      height="144"
                      rx="12"
                      fill="#18181b"
                      opacity="0.88"
                    />
                  );
                }
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={x}
                      y={y}
                      width="144"
                      height="144"
                      rx="12"
                      fill={(r + c) % 2 === 0 ? '#d8d3c8' : '#c8c2b5'}
                      stroke="#f2f0ea"
                      strokeWidth="5"
                    />
                    {c < 2 && <circle cx={x + 144} cy={y + 72} r="22" fill={(r + c) % 2 === 0 ? '#d8d3c8' : '#c8c2b5'} />}
                    {r < 2 && <circle cx={x + 72} cy={y + 144} r="22" fill={(r + c) % 2 === 0 ? '#d8d3c8' : '#c8c2b5'} />}
                  </g>
                );
              })
            )}

            {/* Lifted Hero Missing Puzzle Piece hovering dynamically above void */}
            <g transform="translate(268, 175) rotate(-14)" filter="url(#pieceShadow)">
              <rect x="0" y="0" width="146" height="146" rx="14" fill={accent} stroke="#18181b" strokeWidth="5" />
              <circle cx="73" cy="0" r="24" fill={accent} stroke="#18181b" strokeWidth="5" />
              <circle cx="146" cy="73" r="24" fill={accent} stroke="#18181b" strokeWidth="5" />
              <rect x="4" y="4" width="138" height="138" rx="10" fill={accent} />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   80. THE HOURGLASS
   Dramatic editorial hourglass where geometric task blocks & coins fall
   through the pinched neck into organized stacks — time & productivity art.
============================================================================ */
const TheHourglass: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0f131a';
  const accent = content.accentColor || '#f59e0b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-10' : 'flex-col items-center justify-between text-center gap-4'}`}
        style={{ padding: format === 'blog' ? '56px 88px' : wide ? '38px 64px' : tall ? '76px 64px' : '58px 64px' }}
      >
        {/* Dramatic Studio Hourglass SVG filled with falling task blocks & coins */}
        <div className="shrink-0 flex items-center justify-center" style={{ width: wide ? '42%' : '100%' }}>
          <svg viewBox="0 0 420 580" style={{ height: format === 'blog' ? 680 : wide ? 480 : tall ? 680 : 540, width: 'auto' }}>
            {/* Top & Bottom Brass Caps */}
            <rect x="64" y="34" width="292" height="24" rx="6" fill={accent} />
            <rect x="64" y="522" width="292" height="24" rx="6" fill={accent} />
            {/* Vertical support rods */}
            <line x1="88" y1="58" x2="88" y2="522" stroke="rgba(255,255,255,0.22)" strokeWidth="6" />
            <line x1="332" y1="58" x2="332" y2="522" stroke="rgba(255,255,255,0.22)" strokeWidth="6" />

            {/* Glass Bulbs */}
            <path
              d="M 104 58 C 104 195, 194 252, 194 290 C 194 328, 104 385, 104 522 L 316 522 C 316 385, 226 328, 226 290 C 226 252, 316 195, 316 58 Z"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="4.5"
            />

            {/* Upper Bulb: Chaotic Red/Grey Cluttered Task Papers */}
            <rect x="148" y="138" width="38" height="28" rx="4" fill="#ef4444" transform="rotate(-18 167 152)" />
            <rect x="196" y="124" width="34" height="34" rx="4" fill="#94a3b8" transform="rotate(24 213 141)" />
            <rect x="234" y="152" width="36" height="26" rx="4" fill="#64748b" transform="rotate(-10 252 165)" />
            <rect x="172" y="182" width="34" height="26" rx="4" fill="#ef4444" transform="rotate(14 189 195)" />
            <rect x="210" y="192" width="32" height="24" rx="4" fill="#cbd5e1" transform="rotate(-22 226 204)" />

            {/* Falling Golden Stream through Pinch */}
            <circle cx="210" cy="295" r="7" fill={accent} />
            <circle cx="210" cy="335" r="7" fill={accent} />
            <circle cx="210" cy="375" r="7" fill={accent} />

            {/* Lower Bulb: Clean Organized Golden Blocks / Output */}
            <rect x="144" y="482" width="132" height="34" rx="5" fill={accent} />
            <rect x="164" y="444" width="92" height="32" rx="5" fill={accent} opacity="0.88" />
            <rect x="184" y="408" width="52" height="30" rx="5" fill="#fef08a" />
          </svg>
        </div>

        <div className={wide ? 'flex-1 text-left' : 'max-w-[820px]'}>
          <h1
            className="tpl-font-anton uppercase text-white"
            style={{
              fontSize: format === 'blog' ? 108 : wide ? 78 : tall ? 112 : 94,
              lineHeight: 0.9,
              letterSpacing: '-0.01em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <p className="tpl-font-dmsans font-semibold mt-5" style={{ color: accent, fontSize: format === 'blog' ? 30 : wide ? 23 : 28 }}>
              {content.subline}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const EXPANSION_BATCH_3: TemplateDefinition[] = [
  {
    id: 'exp-pop-art-graphic',
    name: 'Pop Art Graphic',
    category: 'Editorial and magazine-style',
    tags: ['pop art', 'comic', 'halftone', 'primary colors', 'loud', 'warhol'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'MAKE IT IMPOSSIBLE TO IGNORE!',
      bgColor: '#ffe135',
      accentColor: '#e62429',
    },
    fields: [
      { key: 'headline', label: 'Pop Art Headline', type: 'textarea', group: 'content', maxLength: 34 },
      { key: 'bgColor', label: 'Base Color', type: 'color', group: 'style', swatches: ['#ffe135', '#00a8e8', '#ff69b4', '#a3e635'] },
      { key: 'accentColor', label: 'Burst Color', type: 'color', group: 'style', swatches: ['#e62429', '#7c3aed', '#f97316', '#1d4ed8'] },
    ],
    component: PopArtGraphic,
  },
  {
    id: 'exp-airport-signage',
    name: 'Airport Signage',
    category: 'Minimal typography',
    tags: ['airport', 'wayfinding', 'arrows', 'swiss', 'yellow', 'signage'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      gateCode: 'A4',
      terminalLabel: 'DEPARTURES · Q4 GROWTH',
      headline: 'SCALE DIRECTLY',
      subline: 'NO LAYOVERS · ZERO MANUAL HOPS',
      bgColor: '#f5c518',
    },
    fields: [
      { key: 'gateCode', label: 'Gate / Code', type: 'text', group: 'content', maxLength: 4 },
      { key: 'terminalLabel', label: 'Top Bar Sign', type: 'text', group: 'content', maxLength: 28 },
      { key: 'headline', label: 'Primary Direction', type: 'textarea', group: 'content', maxLength: 24 },
      { key: 'subline', label: 'Route Subline', type: 'text', group: 'content', maxLength: 34 },
      { key: 'bgColor', label: 'Sign Board Color', type: 'color', group: 'style', swatches: ['#f5c518', '#ffffff', '#fb923c', '#4ade80'] },
    ],
    component: AirportSignage,
  },
  {
    id: 'exp-minimal-symbolism',
    name: 'Minimal Symbolism',
    category: 'Minimal typography',
    tags: ['symbol', 'fulcrum', 'leverage', 'minimal', 'iconic', 'dark'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Small lever. Heavy lift.',
      bgColor: '#101418',
      accentColor: '#e5b85b',
    },
    fields: [
      { key: 'headline', label: 'Short Phrase', type: 'text', group: 'content', maxLength: 32 },
      { key: 'accentColor', label: 'Symbol Accent', type: 'color', group: 'style', swatches: ['#e5b85b', '#38bdf8', '#fb7185', '#4ade80'] },
      { key: 'bgColor', label: 'Gallery Ground', type: 'color', group: 'style', swatches: ['#101418', '#141218', '#0d1c18', '#18181b'] },
    ],
    component: MinimalSymbolism,
  },
  {
    id: 'exp-psychedelic-typography',
    name: 'Psychedelic Typography',
    category: 'Minimal typography',
    tags: ['psychedelic', 'warped', 'fluid', 'curved type', 'retro', 'waves'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      line1: 'FLOW',
      line2: 'BEATS',
      line3: 'FORCE',
      bgColor: '#261447',
      accentColor: '#ff6b35',
    },
    fields: [
      { key: 'line1', label: 'Top Wave Word', type: 'text', group: 'content', maxLength: 10 },
      { key: 'line2', label: 'Center Wave Word', type: 'text', group: 'content', maxLength: 10 },
      { key: 'line3', label: 'Bottom Wave Word', type: 'text', group: 'content', maxLength: 10 },
      { key: 'bgColor', label: 'Deep Ground', type: 'color', group: 'style', swatches: ['#261447', '#1b263b', '#1a2e25', '#3b0d26'] },
      { key: 'accentColor', label: 'Top Ribbon Color', type: 'color', group: 'style', swatches: ['#ff6b35', '#ec4899', '#e11d48', '#2563eb'] },
    ],
    component: PsychedelicTypography,
  },
  {
    id: 'exp-domino-effect',
    name: 'Domino Effect',
    category: 'Conceptual illustrations',
    tags: ['domino', 'chain reaction', 'leverage', 'metaphor', 'storytelling'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'TIP THE FIRST DOMINO.',
      subline: 'One clean onboarding ritual fixes five downstream problems.',
      bgColor: '#f5efe6',
      accentColor: '#e0432b',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 30 },
      { key: 'subline', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 64 },
      { key: 'accentColor', label: 'Trigger Domino Color', type: 'color', group: 'style', swatches: ['#e0432b', '#2563eb', '#16a34a', '#d97706'] },
    ],
    component: DominoEffect,
  },
  {
    id: 'exp-the-iceberg',
    name: 'The Iceberg',
    category: 'Conceptual illustrations',
    tags: ['iceberg', 'metaphor', 'hidden', 'causes', 'editorial', 'storytelling'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      aboveWater: 'Missed deadlines.',
      belowWater: 'UNCLEAR SCOPE & SILOED HANDOFFS',
      bgColor: '#0c2340',
    },
    fields: [
      { key: 'aboveWater', label: 'Visible Tip (Above Water)', type: 'text', group: 'content', maxLength: 32 },
      { key: 'belowWater', label: 'Hidden Cause (Below Surface)', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'bgColor', label: 'Deep Ocean Tone', type: 'color', group: 'style', swatches: ['#0c2340', '#0a2529', '#141e38', '#111827'] },
    ],
    component: TheIceberg,
  },
  {
    id: 'exp-the-maze',
    name: 'The Maze',
    category: 'Conceptual illustrations',
    tags: ['maze', 'labyrinth', 'clarity', 'path', 'complexity', 'metaphor'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'ONE CLEAR PATH THROUGH.',
      subline: 'Eliminate dead-end approvals.',
      bgColor: '#f7f4ec',
      accentColor: '#e03e2d',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 30 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 38 },
      { key: 'accentColor', label: 'Solved Route Color', type: 'color', group: 'style', swatches: ['#e03e2d', '#2563eb', '#15803d', '#9333ea'] },
    ],
    component: TheMaze,
  },
  {
    id: 'exp-the-balance-scale',
    name: 'The Balance Scale',
    category: 'Problem vs. solution',
    tags: ['balance', 'scale', 'comparison', 'priorities', 'tradeoff', 'gold'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Weigh what actually closes deals.',
      lightSide: 'VOLUME NOISE',
      heavySide: 'REAL PROOF',
      bgColor: '#141a21',
      accentColor: '#e2b254',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 42 },
      { key: 'lightSide', label: 'Lighter Side Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'heavySide', label: 'Heavier Priority Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'accentColor', label: 'Brass Scale Accent', type: 'color', group: 'style', swatches: ['#e2b254', '#38bdf8', '#34d399', '#fb7185'] },
    ],
    component: TheBalanceScale,
  },
  {
    id: 'exp-missing-puzzle-piece',
    name: 'The Missing Puzzle Piece',
    category: 'Conceptual illustrations',
    tags: ['puzzle', 'missing piece', 'gap', 'operations', 'metaphor'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Find the one piece locking your growth.',
      pieceLabel: 'Usually it’s follow-through.',
      bgColor: '#f2f0ea',
      accentColor: '#e04f26',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 44 },
      { key: 'pieceLabel', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 38 },
      { key: 'accentColor', label: 'Hero Piece Color', type: 'color', group: 'style', swatches: ['#e04f26', '#2563eb', '#16a34a', '#d97706'] },
    ],
    component: MissingPuzzlePiece,
  },
  {
    id: 'exp-the-hourglass',
    name: 'The Hourglass',
    category: 'Conceptual illustrations',
    tags: ['hourglass', 'time', 'productivity', 'leverage', 'metaphor', 'dark'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'BUY BACK YOUR WEEK.',
      subline: 'Turn scattered hours into structured output.',
      bgColor: '#0f131a',
      accentColor: '#f59e0b',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'subline', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 52 },
      { key: 'accentColor', label: 'Gold Accent', type: 'color', group: 'style', swatches: ['#f59e0b', '#38bdf8', '#10b981', '#f43f5e'] },
    ],
    component: TheHourglass,
  },
];
