import React from 'react';
import { type TemplateDefinition, type TemplateRenderProps } from '../types';
import { HalftonePatternOverlay, PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   14. ISOMETRIC WORKFLOW
   Detailed architectural isometric illustration of a real-world building &
   automation operation occupying most of the canvas: crane, modular block,
   studio office, pipeline track, tiny workers, trees, and crisp sun shadows.
============================================================================ */
const IsometricWorkflow: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f4efe6';
  const accent = content.accentColor || '#e04f26';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.12} />

      {/* Full-canvas detailed isometric scene */}
      <svg
        viewBox="0 0 1000 840"
        className="absolute pointer-events-none"
        style={
          wide
            ? { right: -30, bottom: -20, width: '74%', height: '104%' }
            : { left: '50%', bottom: tall ? 30 : -10, transform: 'translateX(-50%)', width: '106%', height: tall ? '78%' : '82%' }
        }
      >
        {/* Ground shadow diamond */}
        <polygon points="500,770 910,565 500,360 90,565" fill="#d9d0c1" />
        {/* Cutaway earth slab */}
        <polygon points="500,740 890,545 500,350 110,545" fill="#e6dfd1" stroke="#2c2a29" strokeWidth="2.5" />
        <polygon points="110,545 500,740 500,776 110,581" fill="#cbbda6" stroke="#2c2a29" strokeWidth="2.5" />
        <polygon points="890,545 500,740 500,776 890,581" fill="#b4a48b" stroke="#2c2a29" strokeWidth="2.5" />

        {/* Paved workflow pathway connecting studio -> assembly pad -> finished asset */}
        <polygon points="285,540 510,428 565,455 340,568" fill="#334155" />
        <polygon points="480,458 725,580 672,608 426,486" fill="#334155" />
        {/* Glowing directional chevrons on road */}
        <polyline points="370,524 396,511 388,529" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
        <polyline points="555,522 582,535 562,542" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />

        {/* BUILDING 1 (Left): Design & Planning Studio */}
        <g transform="translate(150, 345)">
          <polygon points="120,0 240,60 120,120 0,60" fill="#fefcf8" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="0,60 120,120 120,230 0,170" fill="#dbe3ec" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="240,60 120,120 120,230 240,170" fill="#9fb2c7" stroke="#1e293b" strokeWidth="2.5" />
          {/* Warm glowing studio windows */}
          <polygon points="24,96 62,115 62,155 24,136" fill="#fde68a" stroke="#1e293b" strokeWidth="2" />
          <polygon points="74,121 106,137 106,177 74,161" fill="#fde68a" stroke="#1e293b" strokeWidth="2" />
          {/* Roof HVAC / skylight box */}
          <polygon points="120,26 172,52 120,78 68,52" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
        </g>

        {/* BUILDING 2 (Center-Top): Core Fabrication Tower under construction */}
        <g transform="translate(415, 195)">
          <polygon points="110,80 220,135 110,190 0,135" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="0,135 110,190 110,310 0,255" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="220,135 110,190 110,310 220,255" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.5" />
          {/* Floating lifted accent module suspended by crane */}
          <g transform="translate(18, -68)">
            <polygon points="92,0 184,46 92,92 0,46" fill={accent} stroke="#1e293b" strokeWidth="2.5" />
            <polygon points="0,46 92,92 92,146 0,100" fill={accent} fillOpacity="0.88" stroke="#1e293b" strokeWidth="2.5" />
            <polygon points="184,46 92,92 92,146 184,100" fill="#1e293b" fillOpacity="0.72" stroke="#1e293b" strokeWidth="2.5" />
          </g>
        </g>

        {/* TOWER CRANE (Right-Top) lifting the floating accent module */}
        <g stroke="#1e293b" strokeWidth="3" strokeLinecap="round">
          <line x1="745" y1="455" x2="745" y2="115" stroke="#eab308" strokeWidth="14" />
          <line x1="745" y1="455" x2="745" y2="115" stroke="#1e293b" strokeWidth="2.5" strokeDasharray="10 10" />
          {/* Boom arm */}
          <line x1="480" y1="115" x2="835" y2="115" stroke="#eab308" strokeWidth="12" />
          <line x1="745" y1="84" x2="505" y2="115" stroke="#1e293b" strokeWidth="2.5" />
          <line x1="745" y1="84" x2="820" y2="115" stroke="#1e293b" strokeWidth="2.5" />
          {/* Counterweight */}
          <rect x="792" y="112" width="44" height="24" fill="#334155" />
          {/* Cable & hook */}
          <line x1="525" y1="120" x2="525" y2="176" stroke="#1e293b" strokeWidth="3" />
          <circle cx="525" cy="178" r="6" fill="#1e293b" />
        </g>

        {/* BUILDING 3 (Bottom-Right): Completed Modern Glass Asset */}
        <g transform="translate(570, 480)">
          <polygon points="105,0 210,52 105,104 0,52" fill="#0f766e" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="0,52 105,104 105,204 0,152" fill="#14b8a6" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="210,52 105,104 105,204 210,152" fill="#0f172a" stroke="#1e293b" strokeWidth="2.5" />
          {/* Glass vertical ribs */}
          <line x1="35" y1="70" x2="35" y2="170" stroke="#99f6e4" strokeWidth="2" />
          <line x1="70" y1="88" x2="70" y2="188" stroke="#99f6e4" strokeWidth="2" />
        </g>

        {/* Stylized Miniature Workers & Trees */}
        {[
          { x: 430, y: 545, shirt: accent },
          { x: 460, y: 562, shirt: '#2563eb' },
          { x: 642, y: 486, shirt: '#eab308' },
        ].map((p, i) => (
          <g key={i} transform={`translate(${p.x}, ${p.y})`}>
            <ellipse cx="0" cy="24" rx="10" ry="5" fill="rgba(15,23,42,0.22)" />
            <rect x="-5" y="4" width="10" height="18" rx="4" fill={p.shirt} stroke="#1e293b" strokeWidth="1.8" />
            <circle cx="0" cy="-2" r="6" fill="#fed7aa" stroke="#1e293b" strokeWidth="1.8" />
            <path d="M -6 -4 Q 0 -11 6 -4 Z" fill="#facc15" stroke="#1e293b" strokeWidth="1.5" />
          </g>
        ))}

        {/* Isometric Trees */}
        {[
          { x: 245, y: 600 },
          { x: 805, y: 515 },
          { x: 350, y: 385 },
        ].map((t, i) => (
          <g key={i} transform={`translate(${t.x}, ${t.y})`}>
            <ellipse cx="0" cy="30" rx="16" ry="8" fill="rgba(15,23,42,0.16)" />
            <rect x="-3" y="10" width="6" height="20" fill="#78350f" />
            <polygon points="0,-24 18,12 -18,12" fill="#2f6f4e" stroke="#1e293b" strokeWidth="2" />
          </g>
        ))}
      </svg>

      {/* Bold Crisp Poster Title tucked into upper-left sky */}
      <div
        className="relative z-10"
        style={{
          padding: format === 'blog' ? '68px 76px' : wide ? '46px 56px' : tall ? '68px 64px' : '56px 60px',
          maxWidth: wide ? '42%' : '82%',
        }}
      >
        <h1
          className="tpl-font-unbounded font-black uppercase"
          style={{
            color: '#18181b',
            fontSize: format === 'blog' ? 70 : wide ? 52 : tall ? 78 : 66,
            lineHeight: 0.96,
            letterSpacing: '-0.04em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <p
            className="tpl-font-dmsans font-semibold mt-4"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 28 : wide ? 22 : 28,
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
   15. HAND-DRAWN CONCEPT
   Expressive black fountain-pen ink sketch on warm cotton sketchbook paper:
   tangled scribble unraveling into a single focused arrow + handwritten notes.
============================================================================ */
const HandDrawnConcept: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f8f4ea';
  const accent = content.accentColor || '#d9381e';
  const ink = '#191716';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.18} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 84px' : wide ? '42px 64px' : tall ? '80px 68px' : '68px 68px' }}
      >
        {/* Minimal raw ink headline */}
        <h1
          className="tpl-font-fraunces font-bold"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 78 : wide ? 56 : tall ? 84 : 72,
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
            maxWidth: wide ? '72%' : '95%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        {/* Expressive Black Ink Illustration (Tangle -> Clarity Arrow) */}
        <div className="my-auto flex items-center justify-center">
          <svg viewBox="0 0 920 420" className="w-full h-auto max-h-[520px]">
            {/* Messy tangled ink ball on left */}
            <path
              d="M 110 220 C 60 120, 240 60, 220 200 C 200 330, 80 300, 140 170 C 195 55, 310 155, 250 265 C 195 365, 110 270, 185 180 C 250 105, 330 225, 285 280 C 245 328, 175 230, 245 190 C 315 150, 355 245, 395 215"
              fill="none"
              stroke={ink}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Secondary sketch pass for imperfect hand-inked feel */}
            <path
              d="M 125 240 C 90 135, 260 95, 210 225 C 175 315, 295 295, 265 185 C 240 95, 130 165, 170 250"
              fill="none"
              stroke={ink}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Unraveling into clean sweeping arrow */}
            <path
              d="M 395 215 C 495 195, 575 228, 790 208"
              fill="none"
              stroke={ink}
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Hand-drawn arrowhead */}
            <path
              d="M 744 176 L 802 207 L 750 244"
              fill="none"
              stroke={ink}
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Red editorial circle & sparkle around destination */}
            <ellipse
              cx="810"
              cy="208"
              rx="48"
              ry="42"
              fill="none"
              stroke={accent}
              strokeWidth="4.5"
              strokeDasharray="160 18"
              transform="rotate(-12 810 208)"
            />
            {/* Handwritten annotations inside drawing */}
            <text x="195" y="370" textAnchor="middle" fill="#57534e" fontSize="38" fontFamily="Caveat" fontWeight="700">
              {content.leftSketchNote}
            </text>
            <text x="720" y="130" textAnchor="middle" fill={accent} fontSize="42" fontFamily="Caveat" fontWeight="700">
              {content.rightSketchNote}
            </text>
            {/* Ink splatter dots */}
            <circle cx="318" cy="112" r="4" fill={ink} />
            <circle cx="332" cy="102" r="2.5" fill={ink} />
            <circle cx="482" cy="248" r="3.5" fill={accent} />
          </svg>
        </div>

        <div
          className="tpl-font-caveat font-bold"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 48 : wide ? 36 : 48,
            lineHeight: 1.05,
            transform: 'rotate(-1deg)',
          }}
        >
          {content.bottomNote}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   16. PAPER CUTOUT WORLD
   Tactile multi-layered paper-cut art with realistic directional drop shadows,
   vibrant cardstock palette, and rising-peak/horizon visual metaphor.
============================================================================ */
const PaperCutoutWorld: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const sky = content.bgColor || '#f7e7cf';
  const accent = content.accentColor || '#e45735';

  return (
    <div style={{ width, height, backgroundColor: sky }} className="relative overflow-hidden select-none">
      {/* Multi-layered Paper Cutout Diorama SVG with genuine layered shadows */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <filter id="paperShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="-12" stdDeviation="16" floodColor="#1c1917" floodOpacity="0.24" />
          </filter>
          <filter id="sunShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="6" dy="10" stdDeviation="12" floodColor="#7c2d12" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Cutout Sun disc */}
        <circle cx={wide ? 770 : 730} cy={wide ? 310 : 340} r="135" fill="#f5b82e" filter="url(#sunShadow)" />
        {/* Cutout Paper Clouds */}
        <path
          d="M 80 310 C 120 260, 210 265, 250 300 C 295 275, 365 295, 385 330 L 60 330 Z"
          fill="#fdfaf3"
          filter="url(#sunShadow)"
        />

        {/* Layer 1 (Back Mountains) */}
        <path
          d="M -20 620 L 210 430 L 420 560 L 680 385 L 1020 590 L 1020 1020 L -20 1020 Z"
          fill="#2d6a6b"
          filter="url(#paperShadow)"
        />
        {/* Layer 2 (Mid Terracotta Ridge) */}
        <path
          d="M -20 710 Q 190 540, 440 660 T 1020 590 L 1020 1020 L -20 1020 Z"
          fill={accent}
          filter="url(#paperShadow)"
        />
        {/* Layer 3 (Foreground Deep Pine Valley) */}
        <path
          d="M -20 790 Q 260 700, 560 800 T 1020 730 L 1020 1020 L -20 1020 Z"
          fill="#18363a"
          filter="url(#paperShadow)"
        />
        {/* Cutout Winding Paper Path climbing to summit */}
        <path
          d="M 280 1020 C 340 870, 520 820, 540 725 C 555 655, 650 610, 680 495"
          fill="none"
          stroke="#fdf8ee"
          strokeWidth="22"
          strokeLinecap="round"
          filter="url(#sunShadow)"
        />
        {/* Cutout Flag at summit */}
        <g transform="translate(680, 385)" filter="url(#sunShadow)">
          <rect x="-4" y="0" width="8" height="115" fill="#fdf8ee" />
          <polygon points="4,4 94,30 4,58" fill="#f5b82e" />
        </g>
      </svg>

      <PaperGrainOverlay opacity={0.14} />

      {/* Bold Tactile Poster Headline in Sky */}
      <div
        className="relative z-10"
        style={{
          padding: format === 'blog' ? '68px 80px' : wide ? '46px 64px' : tall ? '82px 68px' : '68px 68px',
          maxWidth: wide ? '62%' : '86%',
        }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: '#18363a',
            fontSize: format === 'blog' ? 98 : wide ? 70 : tall ? 104 : 92,
            lineHeight: 0.94,
            letterSpacing: '-0.035em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <p
            className="tpl-font-dmsans font-bold mt-4"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 32 : wide ? 24 : 32,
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
   17. 3D MINIATURE SCENE
   Soft studio-lit 3D isometric clay diorama island floating over a calm matte
   cyclorama backdrop — modern studio workplace & construction block with soft
   volumetric shading and ambient occlusion.
============================================================================ */
const Miniature3DScene: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#dde5ee';
  const accent = content.accentColor || '#2563eb';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Soft overhead studio cyclorama light */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 78% 72% at 50% 35%, rgba(255,255,255,0.72) 0%, transparent 72%)',
        }}
      />

      {/* 3D Clay Diorama Island SVG */}
      <svg
        viewBox="0 0 900 760"
        className="absolute pointer-events-none"
        style={
          wide
            ? { right: 16, top: '52%', transform: 'translateY(-50%)', width: '58%', height: '94%' }
            : { left: '50%', bottom: tall ? 50 : 12, transform: 'translateX(-50%)', width: '96%', height: tall ? '68%' : '74%' }
        }
      >
        <defs>
          <radialGradient id="aoShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e293b" stopOpacity="0.32" />
            <stop offset="70%" stopColor="#1e293b" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#1e293b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wallLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
          <linearGradient id="wallRight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="roofAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>

        {/* Soft floor ambient occlusion shadow */}
        <ellipse cx="450" cy="640" rx="340" ry="86" fill="url(#aoShadow)" />

        {/* Rounded 3D Diorama Plinth */}
        <polygon points="450,590 780,425 450,260 120,425" fill="#f8fafc" />
        <polygon points="120,425 450,590 450,646 120,481" fill="#cbd5e1" />
        <polygon points="780,425 450,590 450,646 780,481" fill="#94a3b8" />

        {/* Main Miniature Architectural Studio Cube */}
        <g transform="translate(260, 150)">
          {/* Soft shadow cast onto plinth */}
          <polygon points="220,255 390,340 240,410 70,325" fill="rgba(15,23,42,0.12)" />
          {/* Left Sunlit Wall */}
          <polygon points="30,120 190,200 190,365 30,285" fill="url(#wallLeft)" />
          {/* Right Shaded Wall */}
          <polygon points="350,120 190,200 190,365 350,285" fill="url(#wallRight)" />
          {/* Flat Architectural Roof + Parapet */}
          <polygon points="190,40 350,120 190,200 30,120" fill="#ffffff" />
          <polygon points="190,60 318,124 190,188 62,124" fill="#e2e8f0" />

          {/* Glowing Warm Interior Window Cutout */}
          <polygon points="58,175 162,227 162,315 58,263" fill="#fef08a" />
          <polygon points="58,175 162,227 162,246 58,194" fill="#f59e0b" opacity="0.45" />
          {/* Interior miniature desk & lamp inside glowing window */}
          <polygon points="84,264 134,289 134,300 84,275" fill="#78350f" />

          {/* Colorful Accent Second-Floor Penthouse Module */}
          <polygon points="190,14 282,60 190,106 98,60" fill={accent} />
          <polygon points="98,60 190,106 190,162 98,116" fill={accent} opacity="0.92" />
          <polygon points="282,60 190,106 190,162 282,116" fill="url(#roofAccent)" />

          {/* Miniature Glass Entry Canopy */}
          <polygon points="220,255 295,218 332,236 257,274" fill="#38bdf8" opacity="0.72" />
        </g>

        {/* Miniature Clay Trees & Delivery Van */}
        <g transform="translate(215, 420)">
          <ellipse cx="0" cy="48" rx="22" ry="11" fill="rgba(15,23,42,0.16)" />
          <rect x="-5" y="18" width="10" height="30" rx="4" fill="#92400e" />
          <circle cx="0" cy="0" r="30" fill="#10b981" />
          <circle cx="-8" cy="-8" r="14" fill="#34d399" opacity="0.7" />
        </g>
        <g transform="translate(650, 415)">
          <ellipse cx="0" cy="44" rx="20" ry="10" fill="rgba(15,23,42,0.16)" />
          <rect x="-4" y="16" width="8" height="28" rx="4" fill="#92400e" />
          <circle cx="0" cy="0" r="26" fill="#059669" />
          <circle cx="-6" cy="-7" r="11" fill="#34d399" opacity="0.6" />
        </g>

        {/* Floating Accent Sphere Accent */}
        <circle cx="710" cy="210" r="36" fill="#f59e0b" />
        <circle cx="698" cy="198" r="12" fill="#fde68a" opacity="0.75" />
      </svg>

      {/* Clean Studio Headline */}
      <div
        className="relative z-10 h-full flex flex-col"
        style={{
          justifyContent: wide ? 'center' : 'flex-start',
          padding: format === 'blog' ? '72px 84px' : wide ? '52px 64px' : tall ? '76px 68px' : '64px 64px',
          maxWidth: wide ? '46%' : '88%',
        }}
      >
        <h1
          className="tpl-font-dmsans font-extrabold"
          style={{
            color: '#0f172a',
            fontSize: format === 'blog' ? 84 : wide ? 60 : tall ? 90 : 78,
            lineHeight: 0.98,
            letterSpacing: '-0.04em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <p
            className="tpl-font-dmsans font-medium mt-4"
            style={{
              color: '#475569',
              fontSize: format === 'blog' ? 30 : wide ? 23 : 28,
              lineHeight: 1.3,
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
   18. COMIC STRIP
   Authentic 3-panel illustrated business comic with thick inked borders,
   expressive characters, motion lines, and editable speech bubbles.
============================================================================ */
const ComicStrip: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#fbf4dc';
  const accent = content.accentColor || '#e11d48';
  const ink = '#141413';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className="relative z-10 h-full flex flex-col"
        style={{ padding: format === 'blog' ? '36px 52px 44px' : wide ? '24px 40px 30px' : '44px 44px 48px', gap: wide ? 18 : 24 }}
      >
        {/* Punchy Comic Title Banner */}
        <div className="flex items-center justify-between gap-4 shrink-0">
          <h1
            className="tpl-font-marker uppercase"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 58 : wide ? 44 : 58,
              lineHeight: 0.96,
              letterSpacing: '0.01em',
            }}
          >
            {content.headline}
          </h1>
          <span
            className="tpl-font-anton uppercase px-4 py-1.5 shrink-0"
            style={{
              backgroundColor: accent,
              color: '#ffffff',
              fontSize: wide ? 22 : 26,
              border: `3px solid ${ink}`,
              transform: 'rotate(2deg)',
            }}
          >
            EP. 01
          </span>
        </div>

        {/* THREE ILLUSTRATED COMIC PANELS */}
        <div className={`flex-1 grid ${wide ? 'grid-cols-3' : 'grid-cols-1'} gap-4 min-h-0`}>
          {/* PANEL 1: Chaos & Paperwork */}
          <div
            className="relative overflow-hidden flex flex-col justify-between"
            style={{ backgroundColor: '#fde68a', border: `4px solid ${ink}`, boxShadow: `6px 6px 0 ${ink}` }}
          >
            <HalftonePatternOverlay color="#b45309" opacity={0.14} size={9} />
            {/* Speech Bubble 1 with tail */}
            <div className="relative z-20 mx-5 mt-5 px-5 py-3.5 bg-white rounded-3xl" style={{ border: `3.5px solid ${ink}` }}>
              <span className="tpl-font-caveat font-bold block text-center" style={{ color: ink, fontSize: wide ? 36 : 36, lineHeight: 1.02 }}>
                {content.bubble1}
              </span>
              <div
                style={{
                  position: 'absolute',
                  bottom: -14,
                  left: '44%',
                  width: 22,
                  height: 22,
                  backgroundColor: '#ffffff',
                  borderRight: `3.5px solid ${ink}`,
                  borderBottom: `3.5px solid ${ink}`,
                  transform: 'rotate(45deg)',
                }}
              />
            </div>
            {/* Enlarged Illustrated Stressed Character filling lower 70% */}
            <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMax meet" className="w-full flex-1 min-h-0 relative z-10">
              <rect x="20" y="34" width="68" height="48" fill="#fff" stroke={ink} strokeWidth="3.5" transform="rotate(-18 54 58)" />
              <line x1="32" y1="48" x2="72" y2="48" stroke="#94a3b8" strokeWidth="3" transform="rotate(-18 54 58)" />
              <rect x="228" y="28" width="68" height="48" fill="#fff" stroke={ink} strokeWidth="3.5" transform="rotate(14 262 52)" />
              <path d="M 96 76 L 76 52 M 224 76 L 244 52 M 160 44 L 160 16" stroke={accent} strokeWidth="5.5" strokeLinecap="round" />
              <rect x="0" y="226" width="320" height="54" fill="#d97706" stroke={ink} strokeWidth="4.5" />
              <circle cx="160" cy="134" r="52" fill="#fed7aa" stroke={ink} strokeWidth="4.5" />
              <path d="M 134 124 L 148 134 L 134 144 M 186 124 L 172 134 L 186 144" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <ellipse cx="160" cy="160" rx="13" ry="10" fill={ink} />
              <path d="M 92 228 C 96 184, 224 184, 228 228" fill="#334155" stroke={ink} strokeWidth="4.5" />
            </svg>
          </div>

          {/* PANEL 2: The Click / Action */}
          <div
            className="relative overflow-hidden flex flex-col justify-between"
            style={{ backgroundColor: '#bfdbfe', border: `4px solid ${ink}`, boxShadow: `6px 6px 0 ${ink}` }}
          >
            <HalftonePatternOverlay color="#1d4ed8" opacity={0.14} size={9} />
            <div className="relative z-20 mx-5 mt-5 px-5 py-3.5 bg-white rounded-3xl" style={{ border: `3.5px solid ${ink}` }}>
              <span className="tpl-font-caveat font-bold block text-center" style={{ color: ink, fontSize: wide ? 36 : 36, lineHeight: 1.02 }}>
                {content.bubble2}
              </span>
              <div
                style={{
                  position: 'absolute',
                  bottom: -14,
                  left: '48%',
                  width: 22,
                  height: 22,
                  backgroundColor: '#ffffff',
                  borderRight: `3.5px solid ${ink}`,
                  borderBottom: `3.5px solid ${ink}`,
                  transform: 'rotate(45deg)',
                }}
              />
            </div>
            {/* Enlarged Comic Action Burst + Toggle Switch */}
            <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMid meet" className="w-full flex-1 min-h-0 relative z-10">
              {[0, 24, 48, 72, 108, 132, 156, 180, 204, 228, 252, 288, 312, 336].map(deg => (
                <line
                  key={deg}
                  x1="160"
                  y1="130"
                  x2={160 + Math.cos((deg * Math.PI) / 180) * 165}
                  y2={130 + Math.sin((deg * Math.PI) / 180) * 135}
                  stroke="#ffffff"
                  strokeWidth="5"
                  opacity="0.72"
                />
              ))}
              <rect x="52" y="82" width="216" height="96" rx="48" fill="#2563eb" stroke={ink} strokeWidth="6" />
              <circle cx="216" cy="130" r="38" fill="#facc15" stroke={ink} strokeWidth="5.5" />
              <text x="160" y="252" textAnchor="middle" fill={accent} fontSize="54" fontFamily="Anton" stroke={ink} strokeWidth="2.5">
                CLICK!
              </text>
            </svg>
          </div>

          {/* PANEL 3: Calm Victory */}
          <div
            className="relative overflow-hidden flex flex-col justify-between"
            style={{ backgroundColor: '#bbf7d0', border: `4px solid ${ink}`, boxShadow: `6px 6px 0 ${ink}` }}
          >
            <HalftonePatternOverlay color="#15803d" opacity={0.14} size={9} />
            <div className="relative z-20 mx-5 mt-5 px-5 py-3.5 bg-white rounded-3xl" style={{ border: `3.5px solid ${ink}` }}>
              <span className="tpl-font-caveat font-bold block text-center" style={{ color: ink, fontSize: wide ? 36 : 36, lineHeight: 1.02 }}>
                {content.bubble3}
              </span>
              <div
                style={{
                  position: 'absolute',
                  bottom: -14,
                  left: '44%',
                  width: 22,
                  height: 22,
                  backgroundColor: '#ffffff',
                  borderRight: `3.5px solid ${ink}`,
                  borderBottom: `3.5px solid ${ink}`,
                  transform: 'rotate(45deg)',
                }}
              />
            </div>
            {/* Enlarged Calm Smiling Character with Coffee & Checkmarks */}
            <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMax meet" className="w-full flex-1 min-h-0 relative z-10">
              <circle cx="58" cy="64" r="28" fill="#16a34a" stroke={ink} strokeWidth="4" />
              <path d="M 44 64 L 54 74 L 72 52" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="262" cy="58" r="24" fill="#16a34a" stroke={ink} strokeWidth="4" />
              <path d="M 250 58 L 258 66 L 274 48" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="0" y="226" width="320" height="54" fill="#0f766e" stroke={ink} strokeWidth="4.5" />
              <circle cx="144" cy="134" r="52" fill="#fed7aa" stroke={ink} strokeWidth="4.5" />
              <path d="M 122 126 Q 132 116 142 126 M 152 126 Q 162 116 172 126" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M 126 150 Q 144 168 162 150" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M 76 228 C 80 184, 208 184, 212 228" fill="#1e293b" stroke={ink} strokeWidth="4.5" />
              <rect x="224" y="182" width="44" height="44" rx="6" fill="#fff" stroke={ink} strokeWidth="4" />
              <path d="M 238 170 Q 244 156 238 142 M 254 170 Q 260 156 254 142" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   19. SURREAL METAPHOR
   NYT Op-Ed / Magritte inspired surreal artwork: a tiny executive climbing an
   impossible staircase built of floating paperwork toward a golden sky doorway.
============================================================================ */
const SurrealMetaphor: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#131d2b';
  const accent = content.accentColor || '#f4b942';

  const paperSteps = Array.from({ length: 11 }, (_, i) => ({
    x: 110 + i * 64,
    y: 790 - i * 54,
    rot: (i % 2 === 0 ? -3 : 2.5),
  }));

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Moody twilight sky gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(180deg, ${bg} 0%, #243850 58%, #3c4d63 100%)`,
        }}
      />
      <PaperGrainOverlay opacity={0.16} dark />

      {/* Surreal Paperwork Staircase & Sky Doorway Illustration */}
      <svg
        viewBox="0 0 1000 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {/* Distant stylized clouds */}
        <ellipse cx="220" cy="420" rx="180" ry="38" fill="rgba(255,255,255,0.08)" />
        <ellipse cx="760" cy="640" rx="220" ry="44" fill="rgba(255,255,255,0.07)" />

        {/* Glowing Golden Doorway floating in the clouds */}
        <g transform="translate(765, 118)">
          {/* Doorway light beam spilling down onto steps */}
          <polygon points="0,160 110,160 175,380 -140,380" fill={accent} opacity="0.16" />
          <rect x="0" y="0" width="110" height="162" fill={accent} />
          <rect x="8" y="8" width="94" height="154" fill="#fef3c7" />
          {/* Slightly ajar door silhouette */}
          <polygon points="0,0 32,18 32,174 0,162" fill="#1e293b" />
        </g>

        {/* Impossible Staircase made of floating Paperwork Sheets */}
        {paperSteps.map((s, idx) => (
          <g key={idx} transform={`translate(${s.x}, ${s.y}) rotate(${s.rot})`}>
            {/* Drop shadow */}
            <polygon points="8,16 116,16 98,38 -10,38" fill="rgba(0,0,0,0.28)" />
            {/* Thick stacked paper step */}
            <polygon points="0,0 108,0 90,22 -18,22" fill="#f8f5ed" stroke="#1e293b" strokeWidth="1.8" />
            <polygon points="-18,22 90,22 90,34 -18,34" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.5" />
            {/* Subtle typed form lines on the paper */}
            <line x1="10" y1="8" x2="72" y2="8" stroke="#94a3b8" strokeWidth="2" />
            <line x1="4" y1="15" x2="54" y2="15" stroke="#94a3b8" strokeWidth="2" />
          </g>
        ))}

        {/* Lone tiny silhouetted climber mid-staircase */}
        <g transform="translate(462, 422)">
          {/* Head */}
          <circle cx="14" cy="10" r="10" fill="#0b0f17" />
          {/* Torso & coat */}
          <path d="M 4 22 L 26 24 L 22 68 L 4 66 Z" fill="#0b0f17" />
          {/* Striding legs */}
          <path d="M 10 66 L 2 104 L 10 104 M 20 66 L 34 88 L 44 88" stroke="#0b0f17" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Briefcase in hand */}
          <rect x="-12" y="48" width="22" height="16" rx="2" fill={accent} />
        </g>

        {/* Stray loose papers drifting in wind */}
        <polygon points="240,260 284,248 294,274 250,286" fill="#f8f5ed" opacity="0.72" />
        <polygon points="620,560 668,546 676,574 628,588" fill="#f8f5ed" opacity="0.65" />
      </svg>

      {/* Whisper-short editorial title — image does 90% of the storytelling */}
      <div
        className="relative z-10"
        style={{
          padding: format === 'blog' ? '68px 80px' : wide ? '48px 64px' : tall ? '76px 68px' : '64px 64px',
          maxWidth: wide ? '52%' : '72%',
        }}
      >
        <h1
          className="tpl-font-instrument text-white"
          style={{
            fontSize: format === 'blog' ? 98 : wide ? 74 : tall ? 104 : 92,
            lineHeight: 0.94,
            letterSpacing: '-0.02em',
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
   20. MONOLINE ILLUSTRATION
   Sophisticated uninterrupted continuous-line luminous artwork on deep velvet
   emerald/midnight ground paired with one sculpted headline.
============================================================================ */
const MonolineIllustration: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0c1f1c';
  const stroke = content.accentColor || '#f2cc78';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.12} dark />

      {/* Continuous Single-Stroke Editorial Art */}
      <svg
        viewBox="0 0 1000 840"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <filter id="monoGlow">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Unbroken continuous monoline path: horizon -> hand/bulb -> spiral mind -> architectural arch -> rising star */}
        <path
          d="M -20 620 L 210 620 C 260 620, 275 520, 325 460 C 370 406, 330 315, 385 255 C 445 190, 565 195, 610 275 C 645 338, 600 415, 535 425 C 470 435, 445 365, 485 322 C 522 282, 578 312, 562 365 C 546 418, 495 470, 500 545 C 504 605, 565 620, 625 620 L 665 620 L 665 385 C 665 305, 785 305, 785 385 L 785 620 L 845 620 L 845 270 L 925 270 L 925 620 L 1030 620"
          fill="none"
          stroke={stroke}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#monoGlow)"
        />
        {/* Delicate orbital echo stroke */}
        <circle cx="515" cy="335" r="175" fill="none" stroke={hexToRgba(stroke, 0.25)} strokeWidth="1.5" />
      </svg>

      {/* One Crisp Sculpted Headline */}
      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '64px 84px' : wide ? '44px 64px' : tall ? '84px 72px' : '72px 72px' }}
      >
        <h1
          className="tpl-font-cormorant font-semibold"
          style={{
            color: '#f8f5ee',
            fontSize: format === 'blog' ? 86 : wide ? 64 : tall ? 94 : 82,
            lineHeight: 0.98,
            letterSpacing: '-0.02em',
            maxWidth: wide ? '78%' : '96%',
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
   21. RETRO FUTURISM (Placeholder updated cleanly in Batch 3!)
============================================================================ */
const RetroFuturism: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#1e1633';
  const accent = content.accentColor || '#ff6b35';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.18} dark />
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Vintage Sci-Fi Striped Sun */}
        <defs>
          <clipPath id="sunClip">
            <circle cx="680" cy="400" r="230" />
          </clipPath>
        </defs>
        <g clipPath="url(#sunClip)">
          <rect x="440" y="160" width="480" height="480" fill={accent} />
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <rect key={i} x="440" y={420 + i * 32} width="480" height={8 + i * 2} fill={bg} />
          ))}
        </g>
        {/* Perspective horizon grid */}
        <polygon points="0,640 1000,640 1000,1000 0,1000" fill="#120c21" />
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <line key={i} x1="0" y1={650 + i * i * 11} x2="1000" y2={650 + i * i * 11} stroke="#2dd4bf" strokeWidth="2.5" opacity="0.7" />
        ))}
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => (
          <line key={i} x1={500 + i * 70} y1="640" x2={500 + i * 240} y2="1000" stroke="#2dd4bf" strokeWidth="2.5" opacity="0.65" />
        ))}
        {/* Orbiting geometric rings & monolith */}
        <ellipse cx="680" cy="400" rx="340" ry="72" fill="none" stroke="#fde047" strokeWidth="5" transform="rotate(-18 680 400)" />
        <polygon points="620,680 680,460 740,680" fill="#f8fafc" />
        <polygon points="680,460 740,680 680,660" fill="#94a3b8" />
      </svg>

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : '72px 68px' }}
      >
        <h1
          className="tpl-font-anton uppercase"
          style={{
            color: '#fef3c7',
            fontSize: format === 'blog' ? 112 : wide ? 82 : 114,
            lineHeight: 0.92,
            letterSpacing: '0.01em',
            maxWidth: wide ? '56%' : '86%',
            textShadow: `7px 7px 0 ${accent}`,
            ...clampTextStyle(4),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <div
            className="tpl-font-mono uppercase font-bold"
            style={{ color: '#2dd4bf', fontSize: wide ? 22 : 26, letterSpacing: '0.16em' }}
          >
            {content.subline}
          </div>
        )}
      </div>
    </div>
  );
};

export const ILLUSTRATION_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'illus-isometric-workflow',
    name: 'Isometric Workflow',
    category: 'Conceptual illustrations',
    tags: ['isometric', '3d', 'workflow', 'construction', 'process', 'illustrated'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'MODULAR BY DESIGN.',
      subline: 'From blueprint to handover in one flow.',
      bgColor: '#f4efe6',
      accentColor: '#e04f26',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 48 },
      { key: 'accentColor', label: 'Module Accent', type: 'color', group: 'style', swatches: ['#e04f26', '#2563eb', '#0f766e', '#d97706'] },
      { key: 'bgColor', label: 'Sky Paper', type: 'color', group: 'style', swatches: ['#f4efe6', '#eef2f6', '#f7f5f0', '#e8efe9'] },
    ],
    component: IsometricWorkflow,
  },
  {
    id: 'illus-hand-drawn',
    name: 'Hand-Drawn Concept',
    category: 'Conceptual illustrations',
    tags: ['ink', 'sketch', 'hand drawn', 'editorial', 'paper', 'simplicity'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Untangle before you scale.',
      leftSketchNote: '14 disconnected tools',
      rightSketchNote: '1 clear path',
      bottomNote: 'Complexity hides in plain sight.',
      bgColor: '#f8f4ea',
      accentColor: '#d9381e',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 38 },
      { key: 'leftSketchNote', label: 'Left Ink Annotation', type: 'text', group: 'content', maxLength: 26 },
      { key: 'rightSketchNote', label: 'Right Ink Annotation', type: 'text', group: 'content', maxLength: 22 },
      { key: 'bottomNote', label: 'Handwritten Footer Note', type: 'text', group: 'content', maxLength: 42 },
      { key: 'accentColor', label: 'Red-Pen Accent', type: 'color', group: 'style', swatches: ['#d9381e', '#1d4ed8', '#15803d', '#9333ea'] },
      { key: 'bgColor', label: 'Sketchbook Paper', type: 'color', group: 'style', swatches: ['#f8f4ea', '#ffffff', '#f2ece0', '#f4f4f0'] },
    ],
    component: HandDrawnConcept,
  },
  {
    id: 'illus-paper-cutout',
    name: 'Paper Cutout World',
    category: 'Conceptual illustrations',
    tags: ['paper cut', 'craft', 'shadows', 'tactile', 'metaphor', 'vibrant'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'The climb is the moat.',
      subline: 'Every layer compounds over time.',
      bgColor: '#f7e7cf',
      accentColor: '#e45735',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 30 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 44 },
      { key: 'accentColor', label: 'Mid-Layer Cardstock', type: 'color', group: 'style', swatches: ['#e45735', '#d97706', '#2563eb', '#be185d'] },
      { key: 'bgColor', label: 'Sky Cardstock', type: 'color', group: 'style', swatches: ['#f7e7cf', '#e8f1f5', '#f3e8e2', '#eef2e6'] },
    ],
    component: PaperCutoutWorld,
  },
  {
    id: 'illus-3d-miniature',
    name: '3D Miniature Scene',
    category: 'Conceptual illustrations',
    tags: ['3d', 'miniature', 'diorama', 'studio', 'architecture', 'clay'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Your entire studio, running on rails.',
      subline: 'Small team. Big output.',
      bgColor: '#dde5ee',
      accentColor: '#2563eb',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 42 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 36 },
      { key: 'accentColor', label: 'Studio Roof Color', type: 'color', group: 'style', swatches: ['#2563eb', '#e11d48', '#0d9488', '#ea580c'] },
      { key: 'bgColor', label: 'Studio Backdrop', type: 'color', group: 'style', swatches: ['#dde5ee', '#ede7dc', '#e5ece8', '#ebe6f2'] },
    ],
    component: Miniature3DScene,
  },
  {
    id: 'illus-comic-strip',
    name: 'Comic Strip',
    category: 'Conceptual illustrations',
    tags: ['comic', 'strip', 'panels', 'story', 'humor', 'relatable'],
    supportedFormats: ['square', 'landscape', 'blog'],
    defaultFormat: 'blog',
    defaultContent: {
      headline: 'FRIDAY AFTERNOON OPS',
      bubble1: '“Who has the latest quote?!”',
      bubble2: 'One workflow switch later...',
      bubble3: '“Sent, signed, and billed.”',
      bgColor: '#fbf4dc',
      accentColor: '#e11d48',
    },
    fields: [
      { key: 'headline', label: 'Comic Title', type: 'text', group: 'content', maxLength: 28 },
      { key: 'bubble1', label: 'Panel 1 Speech Bubble', type: 'text', group: 'content', maxLength: 38 },
      { key: 'bubble2', label: 'Panel 2 Speech Bubble', type: 'text', group: 'content', maxLength: 38 },
      { key: 'bubble3', label: 'Panel 3 Speech Bubble', type: 'text', group: 'content', maxLength: 38 },
      { key: 'accentColor', label: 'Comic Accent', type: 'color', group: 'style', swatches: ['#e11d48', '#2563eb', '#ea580c', '#7c3aed'] },
      { key: 'bgColor', label: 'Comic Paper', type: 'color', group: 'style', swatches: ['#fbf4dc', '#ffffff', '#f5f0e6', '#eef2ff'] },
    ],
    component: ComicStrip,
  },
  {
    id: 'illus-surreal-metaphor',
    name: 'Surreal Metaphor',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'editorial', 'staircase', 'paperwork', 'metaphor', 'op-ed'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'Stop climbing your own paperwork.',
      bgColor: '#131d2b',
      accentColor: '#f4b942',
    },
    fields: [
      { key: 'headline', label: 'Short Title', type: 'textarea', group: 'content', maxLength: 40 },
      { key: 'accentColor', label: 'Doorway Light', type: 'color', group: 'style', swatches: ['#f4b942', '#38bdf8', '#fb7185', '#4ade80'] },
      { key: 'bgColor', label: 'Twilight Sky', type: 'color', group: 'style', swatches: ['#131d2b', '#1b1429', '#12211e', '#1a1614'] },
    ],
    component: SurrealMetaphor,
  },
  {
    id: 'illus-monoline',
    name: 'Monoline Illustration',
    category: 'Conceptual illustrations',
    tags: ['monoline', 'continuous line', 'minimal', 'luxury', 'gold', 'art'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'One thread connects vision to architecture.',
      bgColor: '#0c1f1c',
      accentColor: '#f2cc78',
    },
    fields: [
      { key: 'headline', label: 'Single Headline', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'accentColor', label: 'Line Stroke Color', type: 'color', group: 'style', swatches: ['#f2cc78', '#38bdf8', '#f472b6', '#ffffff'] },
      { key: 'bgColor', label: 'Velvet Backdrop', type: 'color', group: 'style', swatches: ['#0c1f1c', '#101526', '#1c1216', '#121214'] },
    ],
    component: MonolineIllustration,
  },
  {
    id: 'illus-retro-futurism',
    name: 'Retro Futurism',
    category: 'Conceptual illustrations',
    tags: ['retro futurism', 'sci-fi', 'synth', 'screenprint', 'geometric', 'poster'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'TOMORROW WAS BUILT YESTERDAY.',
      subline: 'NEXT-GEN WORKFLOWS',
      bgColor: '#1e1633',
      accentColor: '#ff6b35',
    },
    fields: [
      { key: 'headline', label: 'Display Headline', type: 'textarea', group: 'content', maxLength: 36 },
      { key: 'subline', label: 'Bottom Tag', type: 'text', group: 'content', maxLength: 28 },
      { key: 'accentColor', label: 'Sun Ink', type: 'color', group: 'style', swatches: ['#ff6b35', '#f43f5e', '#eab308', '#a855f7'] },
      { key: 'bgColor', label: 'Deep Sky', type: 'color', group: 'style', swatches: ['#1e1633', '#0f172a', '#1c1026', '#0c2229'] },
    ],
    component: RetroFuturism,
  },
];
