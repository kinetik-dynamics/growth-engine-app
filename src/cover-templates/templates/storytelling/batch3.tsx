import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import {
  EditorialArtworkCanvas,
  buildStoryFields,
  storyDefaults,
} from './editorialFrame';

/* ============================================================================
   121. FROM MESS TO MASTERPIECE
   Seamless tactile Bauhaus mosaic: scattered tumbled blocks, shards & slips
   on the left organically align and crystallize into a radiant symmetrical
   architectural rosette on the right — zero dividing line or comparison panels.
============================================================================ */
const FromMessToMasterpiece: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f4eee3';
  const accent = content.accentColor || '#c94c31';

  const chaoticPieces = [
    { x: 110, y: 170, w: 72, h: 28, rot: -34, fill: accent },
    { x: 195, y: 270, w: 54, h: 54, rot: 26, fill: '#264653' },
    { x: 88, y: 390, w: 86, h: 26, rot: 48, fill: '#e9c46a' },
    { x: 245, y: 455, w: 62, h: 36, rot: -22, fill: '#2a9d8f' },
    { x: 135, y: 575, w: 78, h: 32, rot: -52, fill: '#1d3557' },
    { x: 295, y: 195, w: 46, h: 46, rot: 39, fill: '#e76f51' },
    { x: 350, y: 345, w: 68, h: 24, rot: -16, fill: '#264653' },
    { x: 325, y: 535, w: 54, h: 34, rot: 28, fill: '#e9c46a' },
    { x: 430, y: 245, w: 58, h: 24, rot: -11, fill: '#2a9d8f' },
    { x: 455, y: 425, w: 56, h: 26, rot: 12, fill: accent },
    { x: 495, y: 335, w: 48, h: 26, rot: -6, fill: '#1d3557' },
    { x: 520, y: 525, w: 52, h: 24, rot: 8, fill: '#e9c46a' },
  ];

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1200" height="760" fill={bg} />

        {/* Subtle flowing gravitational current guiding scattered shapes into order */}
        <g fill="none" stroke="#1c1917" strokeOpacity="0.12" strokeWidth="2.5" strokeDasharray="8 10">
          <path d="M 120 220 C 360 195, 520 275, 760 285" />
          <path d="M 90 420 C 340 430, 520 385, 725 385" />
          <path d="M 140 605 C 380 585, 540 505, 760 485" />
        </g>

        {/* LEFT -> CENTER: Chaotic scattered fragments gradually straightening */}
        {chaoticPieces.map((p, idx) => (
          <g key={idx} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
            <rect
              x={-p.w / 2}
              y={-p.h / 2}
              width={p.w}
              height={p.h}
              rx="3"
              fill={p.fill}
              stroke="#1c1917"
              strokeWidth="2.8"
            />
          </g>
        ))}

        {/* Loose scattered circular dowels & small triangles drifting rightward */}
        <circle cx="170" cy="340" r="16" fill="#e9c46a" stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="280" cy="625" r="14" fill={accent} stroke="#1c1917" strokeWidth="2.5" />
        <polygon points="395,155 435,175 405,208" fill="#1d3557" stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="565" cy="218" r="16" fill="#2a9d8f" stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="585" cy="462" r="13" fill="#e76f51" stroke="#1c1917" strokeWidth="2.5" />

        {/* RIGHT: CRYSTALLIZED, RADIANT SYMMETRICAL ARCHITECTURAL ROSETTE MASTERPIECE */}
        <g transform="translate(875 380)">
          {/* Soft warm gallery shadow */}
          <circle cx="10" cy="14" r="248" fill="#1c1917" opacity="0.1" />
          {/* Outer precision circular frame */}
          <circle r="246" fill="#fbf7ef" stroke="#1c1917" strokeWidth="4" />

          {/* 12 Precision interlocking geometric petals (using the exact same palette as the chaotic left!) */}
          {Array.from({ length: 12 }, (_, i) => {
            const deg = i * 30;
            const colors = [accent, '#264653', '#e9c46a', '#2a9d8f'];
            return (
              <g key={i} transform={`rotate(${deg})`}>
                <polygon
                  points="0,-226 30,-152 0,-112 -30,-152"
                  fill={colors[i % 4]}
                  stroke="#1c1917"
                  strokeWidth="2.8"
                />
                <rect
                  x="-14"
                  y="-116"
                  width="28"
                  height="46"
                  fill={colors[(i + 2) % 4]}
                  stroke="#1c1917"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* Inner concentric jewel rings & luminous sun core */}
          <circle r="76" fill="#fbf7ef" stroke="#1c1917" strokeWidth="3.5" />
          <circle r="52" fill="#e9c46a" stroke="#1c1917" strokeWidth="3.5" />
          <circle r="24" fill={accent} stroke="#1c1917" strokeWidth="3" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   122. THE DIGITAL CONVEYOR
   Playful vintage-industrial isometric gouache: messy piles of paper invoices,
   contracts & stamps ride an industrial conveyor through a luminous prism arch
   and emerge cleanly sorted as crisp glowing digital data cards.
============================================================================ */
const TheDigitalConveyor: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#e4ecee';
  const accent = content.accentColor || '#0f766e';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#172530"
      headline={content.headline}
      headlineFont="tpl-font-grotesk"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1600" height="900" fill={bg} />
        {/* Factory atelier studio floor */}
        <rect y="645" width="1600" height="255" fill="#d2dfe3" />
        <line x1="0" y1="645" x2="1600" y2="645" stroke="#172530" strokeWidth="2.5" strokeOpacity="0.28" />

        {/* Steel Conveyor Support Legs */}
        <g fill="#2b3d4f" stroke="#172530" strokeWidth="3.5">
          <rect x="210" y="555" width="26" height="190" />
          <rect x="520" y="555" width="26" height="190" />
          <rect x="1040" y="555" width="26" height="190" />
          <rect x="1350" y="555" width="26" height="190" />
        </g>

        {/* CONTINUOUS INDUSTRIAL CONVEYOR BELT TRACK */}
        <rect x="55" y="492" width="1490" height="82" rx="41" fill="#2c3e50" stroke="#172530" strokeWidth="4.5" />
        <rect x="85" y="508" width="1430" height="50" rx="25" fill="#465c72" />
        {/* Brass Conveyor Rollers */}
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i} transform={`translate(${125 + i * 104} 533)`}>
            <circle r="19" fill="#d9a441" stroke="#172530" strokeWidth="3" />
            <circle r="6" fill="#172530" />
          </g>
        ))}

        {/* LEFT SIDE OF BELT: Messy Stacks of Crumpled Invoices, Folders & Red Stamps */}
        {/* Stack 1 */}
        <g transform="translate(155 375) rotate(-8)">
          <rect width="128" height="118" rx="4" fill="#e9c46a" stroke="#172530" strokeWidth="3.5" />
          <rect x="12" y="16" width="104" height="14" fill="#fffdf8" stroke="#172530" strokeWidth="2" />
          <rect x="8" y="38" width="112" height="14" fill="#fffdf8" stroke="#172530" strokeWidth="2" />
          <rect x="16" y="60" width="98" height="14" fill="#fffdf8" stroke="#172530" strokeWidth="2" />
          <rect x="28" y="84" width="66" height="22" fill="none" stroke="#dc2626" strokeWidth="3.5" />
        </g>
        {/* Stack 2 (Overflowing clipboard & loose receipts) */}
        <g transform="translate(335 348) rotate(9)">
          <rect width="118" height="144" rx="4" fill="#fffdf8" stroke="#172530" strokeWidth="3.5" />
          <rect x="28" y="-16" width="62" height="24" rx="6" fill="#64748b" stroke="#172530" strokeWidth="3" />
          <line x1="18" y1="32" x2="98" y2="32" stroke="#94a3b8" strokeWidth="5" />
          <line x1="18" y1="54" x2="86" y2="54" stroke="#94a3b8" strokeWidth="5" />
          <line x1="18" y1="76" x2="94" y2="76" stroke="#dc2626" strokeWidth="5" />
          <line x1="18" y1="98" x2="72" y2="98" stroke="#94a3b8" strokeWidth="5" />
        </g>
        {/* Tilted envelope entering archway */}
        <g transform="translate(505 408) rotate(-14)">
          <rect width="112" height="78" rx="3" fill="#fde68a" stroke="#172530" strokeWidth="3.5" />
          <polyline points="0,0 56,44 112,0" fill="none" stroke="#172530" strokeWidth="3" />
        </g>

        {/* CENTER TRANSFORMATION ARCHWAY: Gleaming Brass & Teal Glass Processing Tunnel */}
        <g transform="translate(655 215)">
          {/* Chimney / brass gauge atop arch */}
          <rect x="112" y="-74" width="64" height="78" rx="6" fill="#2c3e50" stroke="#172530" strokeWidth="4" />
          <circle cx="144" cy="-36" r="24" fill="#fffdf8" stroke="#d9a441" strokeWidth="4" />
          <line x1="144" y1="-36" x2="156" y2="-48" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />

          {/* Main Sculptural Arched Housing */}
          <path
            d="M 0 360 L 0 115 A 145 115 0 0 1 290 115 L 290 360 Z"
            fill={accent}
            stroke="#172530"
            strokeWidth="5"
          />
          {/* Glowing Translucent Glass Viewing Window showing clean sorting light */}
          <path
            d="M 38 275 L 38 122 A 107 88 0 0 1 252 122 L 252 275 Z"
            fill="#ccfbf1"
            stroke="#172530"
            strokeWidth="3.5"
          />
          {/* Internal golden scanning beam & brass precision gears inside window */}
          <polygon points="105,65 185,65 225,275 65,275" fill="#fef08a" opacity="0.58" />
          <circle cx="145" cy="145" r="38" fill="none" stroke={accent} strokeWidth="6" strokeDasharray="10 8" />
          <circle cx="145" cy="145" r="14" fill="#d9a441" stroke="#172530" strokeWidth="3" />
        </g>

        {/* RIGHT SIDE OF BELT: Crisp, Organized, Glowing Digital Cards & Checkmarked Cubes */}
        {[
          { x: 1005, color: '#ffffff', bar: accent },
          { x: 1175, color: '#ffffff', bar: '#2563eb' },
          { x: 1345, color: '#ffffff', bar: '#d97706' },
        ].map((card, i) => (
          <g key={i} transform={`translate(${card.x} 368)`}>
            {/* Subtle luminous halo */}
            <rect x="-8" y="-8" width="136" height="128" rx="14" fill={card.bar} opacity="0.16" />
            <rect width="120" height="112" rx="10" fill={card.color} stroke="#172530" strokeWidth="3.5" />
            <rect x="16" y="18" width="88" height="16" rx="4" fill={card.bar} />
            <rect x="16" y="46" width="58" height="10" rx="3" fill="#cbd5e1" />
            <rect x="16" y="64" width="76" height="10" rx="3" fill="#cbd5e1" />
            {/* Crisp Emerald Verified Checkmark Badge */}
            <circle cx="96" cy="88" r="18" fill="#16a34a" stroke="#172530" strokeWidth="2.8" />
            <polyline points="88,88 94,94 105,81" fill="none" stroke="#ffffff" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   123. THE UNFOLDING SYSTEM
   Architectural paper-engineering diorama on Prussian navy: a dense folded
   paper cluster at bottom-left gracefully unfolding like an accordion book into
   luminous interconnected planes across the canvas.
============================================================================ */
const TheUnfoldingSystem: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#132338';
  const accent = content.accentColor || '#e07a5f';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#faf5eb"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <filter id="s123-drop" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="12" dy="18" stdDeviation="14" floodColor="#070d17" floodOpacity="0.45" />
          </filter>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Subtle luminous drafting arcs radiating from unfolding hinge */}
        <g fill="none" stroke="#f5e6c4" strokeOpacity="0.16" strokeWidth="2">
          <circle cx="240" cy="760" r="240" strokeDasharray="8 10" />
          <circle cx="240" cy="760" r="440" strokeDasharray="8 10" />
          <circle cx="240" cy="760" r="640" strokeDasharray="8 10" />
        </g>

        {/* SCULPTURAL ACCORDION-FOLDED PAPER SYSTEM UNFOLDING FROM BOTTOM-LEFT TO UPPER-RIGHT */}
        <g filter="url(#s123-drop)" stroke="#0f172a" strokeWidth="3">
          {/* Panel 1 (Tightly compressed dark origin fold at bottom-left) */}
          <polygon points="105,695 215,610 265,785 155,865" fill="#94a3b8" />
          <polygon points="215,610 278,632 325,808 265,785" fill="#cbd5e1" />

          {/* Panel 2 (Opening upward in warm cream) */}
          <polygon points="278,632 415,495 462,695 325,808" fill="#f7f1e3" />
          {/* Delicate illustrated workflow motifs printed onto Panel 2 */}
          <circle cx="372" cy="645" r="28" fill={accent} stroke="none" />
          <line x1="336" y1="712" x2="412" y2="682" stroke="#1e293b" strokeWidth="4" />

          {/* Panel 3 (Shadow crease wing in muted coral) */}
          <polygon points="415,495 548,548 595,738 462,695" fill={accent} />
          <rect x="478" y="592" width="52" height="52" transform="rotate(14 504 618)" fill="#fef3c7" stroke="none" />

          {/* Panel 4 (Broad sunlit central architectural page) */}
          <polygon points="548,548 708,358 755,565 595,738" fill="#fffaf0" />
          {/* Organized architectural pillars & flowing lines inside Panel 4 */}
          <path d="M 605 568 L 652 515 L 698 525" fill="none" stroke="#0f766e" strokeWidth="6" strokeLinecap="round" />
          <circle cx="652" cy="515" r="14" fill="#e9c46a" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="698" cy="525" r="14" fill={accent} stroke="#0f172a" strokeWidth="2.5" />

          {/* Panel 5 (Crisp sage teal fold opening wide toward top-right) */}
          <polygon points="708,358 845,405 888,588 755,565" fill="#2a9d8f" />
          <circle cx="798" cy="482" r="32" fill="#fffaf0" stroke="none" />

          {/* Panel 6 (Final radiant golden-ochre wing soaring gracefully at upper right) */}
          <polygon points="845,405 918,168 745,195 708,358" fill="#f2b84b" />
          {/* Ascending compass star printed on summit wing */}
          <polygon points="828,248 842,282 878,286 850,308 858,342 828,322 798,342 806,308 778,286 814,282" fill="#fffaf0" stroke="none" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   124. FROM SEED TO FOREST
   Botanical woodblock-gouache continuous landscape: tiny sprouting golden seed
   on left -> slender sapling -> flourishing tree -> soaring lush woodland forest.
============================================================================ */
const FromSeedToForest: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5edd9';
  const accent = content.accentColor || '#266852';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1a2c24"
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="s124-sky" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor={bg} />
            <stop offset="100%" stopColor="#dcebd9" />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#s124-sky)" />

        {/* Warm golden sun disc rising behind the thriving right forest */}
        <circle cx="1310" cy="230" r="120" fill="#f7d486" opacity="0.72" />

        {/* Soft rolling hills behind */}
        <path d="M 0 655 Q 420 570 860 615 T 1600 545 L 1600 900 L 0 900 Z" fill="#b4ccb5" />

        {/* Rich earthy soil foreground cutaway showing roots deepening as trees mature */}
        <path d="M 0 715 Q 520 688 1020 712 T 1600 682 L 1600 900 L 0 900 Z" fill="#4e3829" />
        <path d="M 0 715 Q 520 688 1020 712 T 1600 682" fill="none" stroke="#1a2c24" strokeWidth="3.5" />

        {/* STAGE 1 (Far Left): Golden Seed & Delicate Twin Sprout Leaves with tiny roots */}
        <g transform="translate(175 712)">
          <path d="M 0 16 Q -10 38 -22 48 M 0 16 Q 12 36 20 50" fill="none" stroke="#d9b991" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="0" cy="14" rx="18" ry="12" fill="#e2a84b" stroke="#1a2c24" strokeWidth="2.8" />
          <path d="M 0 2 Q 0 -38 2 -52" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="-16" cy="-42" rx="18" ry="9" transform="rotate(-28 -16 -42)" fill="#4d9b77" stroke="#1a2c24" strokeWidth="2.2" />
          <ellipse cx="18" cy="-46" rx="18" ry="9" transform="rotate(24 18 -46)" fill={accent} stroke="#1a2c24" strokeWidth="2.2" />
        </g>

        {/* STAGE 2 (Mid-Left): Slender Young Sapling */}
        <g transform="translate(430 704)">
          <path d="M 0 4 Q -18 52 -52 72 M 0 4 Q 18 48 48 76" fill="none" stroke="#d9b991" strokeWidth="4" strokeLinecap="round" />
          <path d="M 0 4 L 0 -175" stroke="#6c4932" strokeWidth="10" strokeLinecap="round" />
          <path d="M 0 -86 L -44 -128 M 0 -116 L 46 -156" stroke="#6c4932" strokeWidth="6" strokeLinecap="round" />
          <circle cx="-48" cy="-145" r="36" fill="#4d9b77" stroke="#1a2c24" strokeWidth="2.8" />
          <circle cx="48" cy="-175" r="40" fill="#3a8466" stroke="#1a2c24" strokeWidth="2.8" />
          <circle cx="0" cy="-210" r="48" fill={accent} stroke="#1a2c24" strokeWidth="2.8" />
        </g>

        {/* STAGE 3 (Center): Sturdy Flourishing Deciduous Tree with warm blossoms */}
        <g transform="translate(765 702)">
          <path d="M 0 6 Q -38 72 -96 98 M 0 6 Q 42 68 102 104 M 0 12 L 0 88" fill="none" stroke="#d9b991" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M -16 8 L -10 -240 L 10 -240 L 16 8 Z" fill="#5c3d28" stroke="#1a2c24" strokeWidth="3" />
          <circle cx="-86" cy="-255" r="76" fill="#3a8466" stroke="#1a2c24" strokeWidth="3" />
          <circle cx="88" cy="-265" r="78" fill="#1e5744" stroke="#1a2c24" strokeWidth="3" />
          <circle cx="0" cy="-342" r="96" fill={accent} stroke="#1a2c24" strokeWidth="3" />
          <circle cx="-32" cy="-315" r="10" fill="#f5c663" />
          <circle cx="52" cy="-282" r="10" fill="#f5c663" />
          <circle cx="14" cy="-385" r="10" fill="#e07a5f" />
        </g>

        {/* STAGE 4 (Right Half): Towering Thriving Woodland Forest Canopy + Soaring Birds */}
        <g>
          {/* Background layered pine & oak silhouettes */}
          {[1045, 1175, 1315, 1455, 1545].map((tx, idx) => {
            const h = 390 + (idx % 3) * 78;
            const fills = ['#1e5744', accent, '#144233', '#2e7d62', '#174938'];
            return (
              <g key={tx} transform={`translate(${tx} 695)`}>
                <path d={`M -14 12 L -8 ${-h + 150} L 8 ${-h + 150} L 14 12 Z`} fill="#4a3120" stroke="#1a2c24" strokeWidth="2.8" />
                {idx % 2 === 0 ? (
                  <>
                    <circle cx="-58" cy={-h + 110} r="76" fill={fills[idx]} stroke="#1a2c24" strokeWidth="3" />
                    <circle cx="58" cy={-h + 95} r="72" fill={fills[(idx + 1) % 5]} stroke="#1a2c24" strokeWidth="3" />
                    <circle cx="0" cy={-h + 20} r="94" fill={fills[idx]} stroke="#1a2c24" strokeWidth="3" />
                  </>
                ) : (
                  <>
                    <polygon points={`0,${-h - 70} -95,${-h + 160} 95,${-h + 160}`} fill={fills[idx]} stroke="#1a2c24" strokeWidth="3" />
                    <polygon points={`0,${-h + 20} -105,${-h + 245} 105,${-h + 245}`} fill={fills[(idx + 2) % 5]} stroke="#1a2c24" strokeWidth="3" />
                  </>
                )}
              </g>
            );
          })}
          {/* Deep intertwined forest root web underground */}
          <path d="M 1030 720 Q 1190 835 1350 745 T 1565 815" fill="none" stroke="#d9b991" strokeWidth="5.5" opacity="0.72" />

          {/* Soaring birds above the thriving forest canopy */}
          {[
            [980, 195], [1045, 165], [1120, 212], [1220, 145],
          ].map(([bx, by], i) => (
            <path key={i} d={`M ${bx} ${by} Q ${bx + 12} ${by - 14} ${bx + 24} ${by} Q ${bx + 36} ${by - 14} ${bx + 48} ${by}`} fill="none" stroke="#1a2c24" strokeWidth="3" strokeLinecap="round" />
          ))}
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   125. THE BROKEN CHAIN
   Dramatic chiaroscuro printmaking: an oversized diagonal iron chain snapping
   open at center as its fragments transform into soaring golden & coral birds.
============================================================================ */
const TheBrokenChain: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#151923';
  const accent = content.accentColor || '#f29f4b';

  const drawLink = (x: number, y: number, rot: number, broken = false) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {!broken ? (
        <>
          <rect x="-78" y="-36" width="156" height="72" rx="36" fill="none" stroke="#475569" strokeWidth="26" />
          <rect x="-78" y="-36" width="156" height="72" rx="36" fill="none" stroke="#94a3b8" strokeWidth="6" strokeDasharray="70 180" />
        </>
      ) : (
        <>
          <path d="M -78 0 A 36 36 0 0 1 -42 -36 L 12 -36" fill="none" stroke={accent} strokeWidth="24" strokeLinecap="round" />
          <path d="M 78 0 A 36 36 0 0 1 42 36 L -12 36" fill="none" stroke={accent} strokeWidth="24" strokeLinecap="round" />
        </>
      )}
    </g>
  );

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf5e8"
      dark
      headline={content.headline}
      headlineFont="tpl-font-oswald"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Radiant golden burst glow right at the breaking center link */}
        <circle cx="500" cy="510" r="245" fill={accent} opacity="0.16" />
        <circle cx="500" cy="510" r="120" fill="#fef3c7" opacity="0.22" />

        {/* Flowing luminous silk ribbons rising out of the snap */}
        <path d="M 505 505 C 585 385, 695 365, 895 165" fill="none" stroke={accent} strokeWidth="6" opacity="0.72" />
        <path d="M 485 495 C 535 325, 665 265, 795 95" fill="none" stroke="#e05a47" strokeWidth="5" opacity="0.68" />
        <path d="M 520 520 C 645 455, 765 445, 945 315" fill="none" stroke="#fef3c7" strokeWidth="4" opacity="0.58" />

        {/* OVERSIZED DIAGONAL FORGED IRON CHAIN */}
        {drawLink(125, 845, -38)}
        {drawLink(245, 742, -38)}
        {drawLink(365, 638, -38)}
        {/* Breaking Center Link */}
        {drawLink(495, 515, -32, true)}
        {/* Recoiling Upper-Right Links */}
        {drawLink(655, 385, -44)}
        {drawLink(780, 285, -40)}

        {/* Golden sparks & kinetic shards snapping outward */}
        <g stroke="#fef3c7" strokeWidth="5" strokeLinecap="round">
          <line x1="495" y1="455" x2="482" y2="405" />
          <line x1="548" y1="485" x2="595" y2="462" />
          <line x1="452" y1="538" x2="412" y2="565" />
          <line x1="528" y1="562" x2="555" y2="605" />
        </g>

        {/* SOARING FLOCK OF LUMINOUS GOLDEN & CORAL BIRDS MORPHING OUT OF THE BROKEN LINK */}
        {[
          { x: 545, y: 385, s: 0.72, fill: '#fef3c7' },
          { x: 615, y: 295, s: 0.92, fill: accent },
          { x: 705, y: 205, s: 1.05, fill: '#e05a47' },
          { x: 465, y: 285, s: 0.85, fill: accent },
          { x: 565, y: 180, s: 1.15, fill: '#fef3c7' },
          { x: 785, y: 335, s: 0.8, fill: '#fef3c7' },
          { x: 845, y: 165, s: 1.2, fill: accent },
        ].map((b, idx) => (
          <g key={idx} transform={`translate(${b.x} ${b.y}) scale(${b.s}) rotate(-18)`}>
            <path
              d="M -38 8 C -18 -26, 2 -14, 14 2 C 26 -14, 46 -26, 62 4 C 38 -2, 24 8, 12 18 C -2 6, -18 4, -38 8 Z"
              fill={b.fill}
            />
          </g>
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   126. FRAGMENTS TO FORM
   Sculptural vector collage on sage alabaster: loose floating geometric shards
   ascending & locking cleanly into a radiant architectural lighthouse tower.
============================================================================ */
const FragmentsToForm: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#edf1ec';
  const accent = content.accentColor || '#d45a38';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1a242b"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Radiant Golden Lighthouse Beam sweeping outward from the assembled pinnacle */}
        <polygon points="565,245 1400,65 1400,445 565,295" fill="#f5c65c" opacity="0.34" />
        <polygon points="515,245 -300,115 -300,365 515,295" fill="#f5c65c" opacity="0.22" />

        {/* Dotted magnetic assembly trajectories */}
        <g fill="none" stroke="#1a242b" strokeOpacity="0.24" strokeWidth="2.2" strokeDasharray="6 8">
          <path d="M 185 835 Q 335 765 445 695" />
          <path d="M 215 655 Q 345 625 462 565" />
          <path d="M 795 795 Q 695 725 605 665" />
          <path d="M 785 575 Q 695 525 595 485" />
        </g>

        {/* ASSEMBLING MONUMENTAL LIGHTHOUSE TOWER (UPPER CENTER-RIGHT) */}
        <g stroke="#1a242b" strokeWidth="3.5" strokeLinejoin="round">
          {/* Completed Top Lantern Dome & Gallery */}
          <path d="M 488 215 A 52 52 0 0 1 592 215 Z" fill={accent} />
          <rect x="498" y="215" width="84" height="72" fill="#fff7d6" />
          <line x1="526" y1="215" x2="526" y2="287" stroke="#1a242b" strokeWidth="3" />
          <line x1="554" y1="215" x2="554" y2="287" stroke="#1a242b" strokeWidth="3" />
          <rect x="472" y="287" width="136" height="22" fill="#1e3a5f" />

          {/* Upper Tower Stripe 1 (Locked tightly) */}
          <polygon points="484,309 596,309 614,412 466,412" fill="#faf5eb" />
          {/* Upper Tower Stripe 2 (Locked tightly in terracotta) */}
          <polygon points="466,412 614,412 632,518 448,518" fill={accent} />
          {/* Mid-Lower Stripe (Slightly separated pieces snapping into place!) */}
          <polygon points="442,534 548,534 542,638 424,638" fill="#faf5eb" />
          <polygon points="562,534 646,542 668,645 558,638" fill="#2a7b76" />
          {/* Lower Base Facets mid-assembly */}
          <polygon points="402,664 515,658 504,768 378,778" fill="#1e3a5f" />
          <polygon points="535,668 655,676 688,788 532,775" fill="#e9c46a" />
        </g>

        {/* FLOATING GEOMETRIC FRAGMENTS RISING FROM BOTTOM TO COMPLETE THE FORM */}
        <g stroke="#1a242b" strokeWidth="3">
          <polygon points="145,815 245,785 215,875" fill={accent} />
          <polygon points="265,715 352,695 342,768 258,760" fill="#2a7b76" />
          <polygon points="168,615 248,582 272,648 188,672" fill="#e9c46a" />
          <polygon points="755,745 858,712 835,805 742,795" fill="#1e3a5f" />
          <polygon points="758,545 838,515 848,585" fill={accent} />
          <polygon points="315,855 415,825 432,895 335,905" fill="#faf5eb" />
          <polygon points="585,845 685,832 672,908 565,895" fill="#2a7b76" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   127. THE FLOWING RIVER
   Aerial cartographic gouache: a turquoise river winding past dark rocky
   bottlenecks in the upper-left, breaking clear and opening into a luminous
   calm harbor with tiny sailboats below.
============================================================================ */
const TheFlowingRiver: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#e2c9a2';
  const accent = content.accentColor || '#1e7f8c';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c2428"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Terraced Sandstone & Sage Valley Contour Topography */}
        <path d="M -300 -100 L 1300 -100 L 1300 420 Q 760 480 420 390 T -300 460 Z" fill="#cfa97c" />
        <path d="M -300 540 Q 240 495 540 585 T 1300 520 L 1300 1400 L -300 1400 Z" fill="#89a88e" />
        <path d="M -300 680 Q 320 620 640 725 T 1300 660 L 1300 1400 L -300 1400 Z" fill="#5e8a71" />

        {/* THE WINDING TURQUOISE RIVER: Narrow turbulent canyon top-left -> Open wide calm lagoon bottom-right */}
        <path
          d="M 140 -120 C 185 65, 365 110, 345 225 C 325 320, 485 335, 515 435 C 545 535, 365 625, 485 735 C 615 855, 865 815, 1180 960"
          fill="none"
          stroke={accent}
          strokeWidth="62"
          strokeLinecap="round"
        />
        {/* Expanding Open Calm Harbor Estuary at lower right */}
        <path
          d="M 465 650 C 665 645, 920 695, 1300 640 L 1300 1350 L 385 1350 C 375 985, 395 795, 465 650 Z"
          fill={accent}
        />
        {/* Luminous calm surface ripples in the wide lower bay */}
        <g stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round" opacity="0.58">
          <line x1="545" y1="765" x2="655" y2="765" />
          <line x1="725" y1="815" x2="865" y2="815" />
          <line x1="595" y1="885" x2="745" y2="885" />
          <line x1="815" y1="915" x2="925" y2="915" />
        </g>

        {/* Rocky Obstacles & Fallen Timber Bottlenecks in the Narrow Upper Canyon */}
        <g stroke="#1c2428" strokeWidth="3">
          <ellipse cx="322" cy="185" rx="48" ry="34" fill="#57534e" />
          <ellipse cx="392" cy="245" rx="38" ry="26" fill="#44403c" />
          <rect x="442" y="348" width="98" height="18" rx="8" transform="rotate(-24 491 357)" fill="#78350f" />
          <ellipse cx="552" cy="422" rx="42" ry="30" fill="#57534e" />
        </g>
        {/* Whitewater foam swirls pushing past upper rocks */}
        <path d="M 358 205 Q 375 235 352 265" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.82" />
        <path d="M 488 395 Q 520 432 496 472" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.82" />

        {/* Lush Trees along calm lower banks + Two Peaceful White Sailboats gliding in the open bay */}
        {[
          [175, 650], [228, 692], [285, 632], [845, 585], [905, 608],
        ].map(([tx, ty], i) => (
          <circle key={i} cx={tx} cy={ty} r="26" fill="#2d634d" stroke="#1c2428" strokeWidth="2.5" />
        ))}
        {/* Sailboat 1 */}
        <g transform="translate(675 790)">
          <polygon points="0,-58 0,-4 38,-4" fill="#fffdf8" stroke="#1c2428" strokeWidth="2.5" />
          <polygon points="-6,-44 -6,-4 -30,-4" fill="#fde68a" stroke="#1c2428" strokeWidth="2.5" />
          <polygon points="-36,0 44,0 32,16 -24,16" fill="#c84b31" stroke="#1c2428" strokeWidth="2.5" />
        </g>
        {/* Sailboat 2 */}
        <g transform="translate(835 875) scale(0.8)">
          <polygon points="0,-58 0,-4 38,-4" fill="#fffdf8" stroke="#1c2428" strokeWidth="2.5" />
          <polygon points="-36,0 44,0 32,16 -24,16" fill="#1e3a5f" stroke="#1c2428" strokeWidth="2.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   128. THE INVISIBLE MACHINE
   Studio transparent-glass cutaway apparatus on warm ivory: raw envelopes
   enter a brass top hopper, glide smoothly through visible crystal rollers,
   prisms & precision gears inside, and exit cleanly organized on the right.
============================================================================ */
const TheInvisibleMachine: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f6f1e6';
  const accent = content.accentColor || '#2563eb';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#18181b"
      headline={content.headline}
      headlineFont="tpl-font-dmsans"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="s128-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.56" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.48" />
          </linearGradient>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Architectural Plinth Base */}
        <rect x="175" y="775" width="650" height="58" rx="6" fill="#2c3e50" stroke="#18181b" strokeWidth="4" />
        <ellipse cx="500" cy="856" rx="345" ry="22" fill="#18181b" opacity="0.12" />

        {/* Brass Input Hopper Funnel (Top Left) + Incoming Raw Envelopes */}
        <polygon points="215,175 375,175 330,275 260,275" fill="#d9a441" stroke="#18181b" strokeWidth="3.8" />
        <g transform="translate(245 112) rotate(-14)">
          <rect width="68" height="46" rx="3" fill="#fffdf8" stroke="#18181b" strokeWidth="3" />
          <polyline points="0,0 34,26 68,0" fill="none" stroke="#c84b31" strokeWidth="3" />
        </g>
        <g transform="translate(310 92) rotate(18)">
          <rect width="58" height="42" rx="3" fill="#fef08a" stroke="#18181b" strokeWidth="3" />
        </g>

        {/* TRANSPARENT GLASS MACHINE HOUSING */}
        <rect x="200" y="275" width="600" height="500" rx="22" fill="url(#s128-glass)" stroke="#0284c7" strokeWidth="5" />

        {/* INTERNAL VISIBLE AUTOMATED MECHANISMS (Crystal tubes, brass cogs, sorting prisms) */}
        {/* Flowing transparent pneumatic track snaking inside the glass machine */}
        <path
          d="M 295 275 L 295 395 C 295 455, 435 455, 435 515 C 435 585, 575 585, 575 515 C 575 435, 710 435, 710 645 L 865 645"
          fill="none"
          stroke={accent}
          strokeWidth="26"
          strokeOpacity="0.22"
          strokeLinecap="round"
        />
        <path
          d="M 295 275 L 295 395 C 295 455, 435 455, 435 515 C 435 585, 575 585, 575 515 C 575 435, 710 435, 710 645 L 865 645"
          fill="none"
          stroke={accent}
          strokeWidth="5"
          strokeDasharray="12 10"
          strokeLinecap="round"
        />

        {/* Interlocking Brass & Teal Precision Gears inside glass shell */}
        {[
          { cx: 345, cy: 595, r: 78, fill: '#d9a441' },
          { cx: 485, cy: 395, r: 64, fill: '#0f766e' },
          { cx: 635, cy: 595, r: 70, fill: '#c84b31' },
        ].map((g, idx) => (
          <g key={idx}>
            <circle cx={g.cx} cy={g.cy} r={g.r} fill={g.fill} stroke="#18181b" strokeWidth="3.5" />
            <circle cx={g.cx} cy={g.cy} r={g.r * 0.52} fill="#f6f1e6" stroke="#18181b" strokeWidth="3" />
            <circle cx={g.cx} cy={g.cy} r="14" fill="#18181b" />
          </g>
        ))}

        {/* Small color-coded task tokens gliding seamlessly through the internal path */}
        <rect x="275" y="340" width="40" height="32" rx="4" fill="#fffdf8" stroke="#18181b" strokeWidth="2.8" />
        <circle cx="435" cy="515" r="22" fill="#f59e0b" stroke="#18181b" strokeWidth="2.8" />
        <rect x="554" y="492" width="42" height="42" rx="8" fill="#16a34a" stroke="#18181b" strokeWidth="2.8" />

        {/* Crisp Specular Glass Highlights across front pane */}
        <polygon points="222,295 365,295 222,495" fill="#ffffff" opacity="0.46" />
        <polygon points="685,295 778,295 585,755 510,755" fill="#ffffff" opacity="0.22" />

        {/* RIGHT OUTPUT TRAY: Neatly Aligned & Stamped Final Deliverables */}
        <rect x="800" y="668" width="142" height="18" rx="4" fill="#2c3e50" stroke="#18181b" strokeWidth="3" />
        {[0, 1, 2].map(s => (
          <rect
            key={s}
            x="822"
            y={638 - s * 24}
            width="96"
            height="20"
            rx="3"
            fill={s === 2 ? '#16a34a' : '#fffdf8'}
            stroke="#18181b"
            strokeWidth="2.8"
          />
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   129. THE DOMINO REPAIR
   Dramatic perspective editorial on deep burgundy: a cascading wave of ivory
   dominoes toppling from left is halted cleanly mid-fall by one calm, steady
   hand — keeping all remaining dominoes upright in golden light.
============================================================================ */
const TheDominoRepair: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#2c1522';
  const accent = content.accentColor || '#f2b84b';

  const falling = [
    { x: 115, y: 545, rot: 72 },
    { x: 205, y: 538, rot: 62 },
    { x: 298, y: 528, rot: 50 },
    { x: 392, y: 518, rot: 38 },
    { x: 486, y: 508, rot: 25 },
  ];

  const upright = [715, 825, 935, 1045];

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf4e6"
      dark
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1200" height="760" fill={bg} />
        {/* Warm golden spotlight illuminating the protected upright dominoes on right */}
        <ellipse cx="890" cy="445" rx="330" ry="270" fill={accent} opacity="0.16" />

        {/* Architectural table plane */}
        <rect y="585" width="1200" height="175" fill="#1c0d16" />
        <line x1="0" y1="585" x2="1200" y2="585" stroke={accent} strokeWidth="2.5" strokeOpacity="0.45" />

        {/* LEFT: Cascading Wave of Falling Ivory Dominoes */}
        {falling.map((d, idx) => (
          <g key={idx} transform={`translate(${d.x} ${d.y}) rotate(${d.rot} 0 42)`}>
            <rect x="-26" y="-175" width="52" height="218" rx="6" fill="#e5d9c6" stroke="#18181b" strokeWidth="3.5" />
            <line x1="-22" y1="-66" x2="22" y2="-66" stroke="#18181b" strokeWidth="3" />
            <circle cx="0" cy="-120" r="7" fill="#c84b31" />
            <circle cx="-10" cy="-22" r="6" fill="#18181b" />
            <circle cx="10" cy="10" r="6" fill="#18181b" />
          </g>
        ))}

        {/* CENTER INTERVENTION: Calm, Steady Illustrated Hand Descending to Stop the Chain Reaction! */}
        <g transform="translate(612 225)">
          {/* Tailored crisp teal sleeve coming straight down from top edge */}
          <rect x="-42" y="-260" width="84" height="255" fill="#0f766e" stroke="#18181b" strokeWidth="4" />
          <rect x="-46" y="-18" width="92" height="28" rx="4" fill="#fffdf8" stroke="#18181b" strokeWidth="3.5" />
          {/* Poised vertical flat hand/fingers cleanly blocking the falling domino */}
          <path
            d="M -32 10 L 32 10 L 36 225 C 36 248, 12 252, 6 232 L 4 275 C 4 295, -22 295, -22 275 L -24 230 C -34 238, -48 228, -44 205 Z"
            fill="#e5b08a"
            stroke="#18181b"
            strokeWidth="4"
          />
          {/* Subtle golden shock-absorption arcs at point of calm contact */}
          <path d="M -62 175 Q -76 205 -62 235" fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" />
        </g>

        {/* RIGHT: Calm, Upright Dominoes Preserved Safely in Warm Golden Light */}
        {upright.map((ux, idx) => (
          <g key={idx} transform={`translate(${ux} 543)`}>
            <ellipse cx="4" cy="48" rx="34" ry="8" fill="#090508" opacity="0.4" />
            <rect x="-26" y="-175" width="52" height="218" rx="6" fill="#fffaf0" stroke="#18181b" strokeWidth="3.5" />
            <rect x="18" y="-175" width="12" height="218" rx="3" fill={accent} opacity="0.6" />
            <line x1="-22" y1="-66" x2="22" y2="-66" stroke="#18181b" strokeWidth="3" />
            <circle cx="0" cy="-120" r="7" fill="#0f766e" />
            <circle cx="-10" cy="-22" r="6" fill="#18181b" />
            <circle cx="10" cy="10" r="6" fill="#18181b" />
          </g>
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   130. MANUAL TO MECHANICAL
   Continuous editorial mural transitioning seamlessly from straining manual
   stone-pushing & hand-cranking on the left to sleek automated brass-rail
   gantries guided effortlessly by one poised operator on the right.
============================================================================ */
const ManualToMechanical: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f2e6d4';
  const accent = content.accentColor || '#1e6091';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-grotesk"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="s130-bg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#efe0ca" />
            <stop offset="48%" stopColor="#f2eadc" />
            <stop offset="100%" stopColor="#dcebf2" />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#s130-bg)" />

        {/* Continuous studio workshop floor */}
        <rect y="675" width="1600" height="225" fill="#d9cbb7" />
        <line x1="0" y1="675" x2="1600" y2="675" stroke="#1c1917" strokeWidth="3" />

        {/* LEFT HALF: Manual Struggle — Two workers straining to push a giant raw square stone block */}
        <g>
          {/* Heavy unwheeled rough terracotta block dragging with friction sparks */}
          <rect x="295" y="455" width="215" height="220" rx="4" fill="#b86b4b" stroke="#1c1917" strokeWidth="4" />
          <line x1="320" y1="515" x2="480" y2="515" stroke="#7c3e26" strokeWidth="4" />
          <line x1="320" y1="615" x2="450" y2="615" stroke="#7c3e26" strokeWidth="4" />

          {/* Straining Worker 1 leaning hard at 35° pushing */}
          <g transform="translate(215 605)">
            <circle cx="28" cy="-84" r="20" fill="#e5b08a" stroke="#1c1917" strokeWidth="3" />
            <path d="M -6 -62 L 36 -66 L 20 12 L -28 8 Z" fill="#7c2d12" stroke="#1c1917" strokeWidth="3" />
            <line x1="28" y1="-54" x2="82" y2="-48" stroke="#7c2d12" strokeWidth="14" strokeLinecap="round" />
            <line x1="-14" y1="8" x2="-48" y2="70" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
            <line x1="12" y1="8" x2="4" y2="70" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
          </g>
          {/* Straining Worker 2 pulling from front with heavy rope */}
          <g transform="translate(605 605)">
            <line x1="-95" y1="-35" x2="-10" y2="-35" stroke="#78350f" strokeWidth="6" />
            <circle cx="10" cy="-84" r="20" fill="#c68663" stroke="#1c1917" strokeWidth="3" />
            <path d="M -18 -64 L 24 -64 L 18 12 L -22 12 Z" fill="#b45309" stroke="#1c1917" strokeWidth="3" />
            <line x1="-10" y1="12" x2="-28" y2="70" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
            <line x1="10" y1="12" x2="28" y2="70" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
          </g>
        </g>

        {/* RIGHT HALF: Sleek Automated Overhead Brass Gantry & Smooth Steel Track Gliding Effortlessly */}
        <g>
          {/* Overhead Architectural Gantry Beam */}
          <rect x="780" y="210" width="760" height="32" rx="4" fill={accent} stroke="#1c1917" strokeWidth="4" />
          <rect x="810" y="242" width="26" height="433" fill="#2c3e50" stroke="#1c1917" strokeWidth="3.5" />
          <rect x="1485" y="242" width="26" height="433" fill="#2c3e50" stroke="#1c1917" strokeWidth="3.5" />

          {/* Smooth Precision Brass Floor Rail */}
          <rect x="760" y="655" width="780" height="20" fill="#d9a441" stroke="#1c1917" strokeWidth="3" />

          {/* Two Sleek Modular Blocks gliding smoothly along wheels & magnetic overhead carriage */}
          {[935, 1175].map((bx, i) => (
            <g key={i}>
              <rect x={bx + 54} y="242" width="52" height="30" rx="4" fill="#d9a441" stroke="#1c1917" strokeWidth="3" />
              <line x1={bx + 80} y1="272" x2={bx + 80} y2="415" stroke="#1c1917" strokeWidth="4.5" />
              <rect x={bx} y="415" width="160" height="196" rx="8" fill={i === 0 ? '#2a9d8f' : accent} stroke="#1c1917" strokeWidth="4" />
              <circle cx={bx + 36} cy="634" r="20" fill="#d9a441" stroke="#1c1917" strokeWidth="3.5" />
              <circle cx={bx + 124} cy="634" r="20" fill="#d9a441" stroke="#1c1917" strokeWidth="3.5" />
              {/* Motion glide speed lines */}
              <line x1={bx - 38} y1="480" x2={bx - 12} y2="480" stroke={accent} strokeWidth="4" strokeLinecap="round" />
              <line x1={bx - 48} y1="520" x2={bx - 12} y2="520" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}

          {/* Calm Poised Operator on Far Right guiding the entire automated system with one hand on a brass lever */}
          <g transform="translate(1418 605)">
            {/* Control Console Pedestal */}
            <rect x="-56" y="-42" width="46" height="112" rx="6" fill="#334155" stroke="#1c1917" strokeWidth="3" />
            <line x1="-34" y1="-42" x2="-18" y2="-76" stroke="#d9a441" strokeWidth="6" strokeLinecap="round" />
            <circle cx="-18" cy="-76" r="9" fill="#16a34a" stroke="#1c1917" strokeWidth="2.5" />
            {/* Calm upright operator */}
            <circle cx="22" cy="-96" r="20" fill="#e5b08a" stroke="#1c1917" strokeWidth="3" />
            <path d="M 2 -74 L 42 -74 L 46 8 L -2 8 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="3" />
            <line x1="6" y1="-58" x2="-18" y2="-74" stroke="#1e293b" strokeWidth="11" strokeLinecap="round" />
            <line x1="12" y1="8" x2="10" y2="70" stroke="#1c1917" strokeWidth="11" strokeLinecap="round" />
            <line x1="32" y1="8" x2="36" y2="70" stroke="#1c1917" strokeWidth="11" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   BATCH 3 REGISTRY EXPORT (Templates 121–130: Transformation & Process)
============================================================================ */
export const STORYTELLING_BATCH_3: TemplateDefinition[] = [
  {
    id: 'story-121-mess-to-masterpiece',
    name: 'From Mess to Masterpiece',
    category: 'Problem vs. solution',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'bauhaus', 'order', 'craft'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({ bgColor: '#f4eee3', accentColor: '#c94c31' }),
    fields: buildStoryFields({
      bgSwatches: ['#f4eee3', '#eceff1', '#f3e8e2', '#e9efe9'],
      accentSwatches: ['#c94c31', '#2563eb', '#0f766e', '#d97706'],
    }),
    component: FromMessToMasterpiece,
  },
  {
    id: 'story-122-digital-conveyor',
    name: 'The Digital Conveyor',
    category: 'Conceptual illustrations',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'automation', 'workflow', 'conveyor'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#e4ecee', accentColor: '#0f766e' }),
    fields: buildStoryFields({
      bgSwatches: ['#e4ecee', '#f2ece1', '#e8ebf2', '#ebf0eb'],
      accentSwatches: ['#0f766e', '#1d4ed8', '#c84b31', '#b45309'],
    }),
    component: TheDigitalConveyor,
  },
  {
    id: 'story-123-unfolding-system',
    name: 'The Unfolding System',
    category: 'Conceptual illustrations',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'paper-craft', 'system', 'origami'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#132338', accentColor: '#e07a5f' }),
    fields: buildStoryFields({
      bgSwatches: ['#132338', '#171d24', '#162925', '#251724'],
      accentSwatches: ['#e07a5f', '#f2b84b', '#38bdf8', '#34d399'],
    }),
    component: TheUnfoldingSystem,
  },
  {
    id: 'story-124-seed-to-forest',
    name: 'From Seed to Forest',
    category: 'Editorial and magazine-style',
    tags: ['transformation', 'editorial-illustration', 'growth', 'sustainable', 'botanical', 'nature'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({
      headline: 'Growth is quiet at first.',
      bgColor: '#f5edd9',
      accentColor: '#266852',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#f5edd9', '#eef3eb', '#f2e8df', '#e8eff2'],
      accentSwatches: ['#266852', '#15803d', '#0f766e', '#3f6212'],
    }),
    component: FromSeedToForest,
  },
  {
    id: 'story-125-broken-chain',
    name: 'The Broken Chain',
    category: 'Conceptual illustrations',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'freedom', 'breakthrough', 'birds'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#151923', accentColor: '#f29f4b' }),
    fields: buildStoryFields({
      bgSwatches: ['#151923', '#1c1917', '#132226', '#211524'],
      accentSwatches: ['#f29f4b', '#e05a47', '#38bdf8', '#34d399'],
    }),
    component: TheBrokenChain,
  },
  {
    id: 'story-126-fragments-to-form',
    name: 'Fragments to Form',
    category: 'Conceptual illustrations',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'lighthouse', 'assembly', 'clarity'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#edf1ec', accentColor: '#d45a38' }),
    fields: buildStoryFields({
      bgSwatches: ['#edf1ec', '#f3ede2', '#e9eff5', '#f3eae6'],
      accentSwatches: ['#d45a38', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: FragmentsToForm,
  },
  {
    id: 'story-127-flowing-river',
    name: 'The Flowing River',
    category: 'Problem vs. solution',
    tags: ['transformation', 'editorial-illustration', 'bottleneck', 'flow', 'workflow', 'landscape'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({
      headline: 'Clear the channel.',
      bgColor: '#e2c9a2',
      accentColor: '#1e7f8c',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#e2c9a2', '#eadac0', '#dce4db', '#e6d8cc'],
      accentSwatches: ['#1e7f8c', '#1d4ed8', '#0f766e', '#0369a1'],
    }),
    component: TheFlowingRiver,
  },
  {
    id: 'story-128-invisible-machine',
    name: 'The Invisible Machine',
    category: 'Educational and informational',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'automation', 'glass', 'system'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f6f1e6', accentColor: '#2563eb' }),
    fields: buildStoryFields({
      bgSwatches: ['#f6f1e6', '#edf1f5', '#f2ece4', '#eaf0ee'],
      accentSwatches: ['#2563eb', '#0f766e', '#c84b31', '#7c3aed'],
    }),
    component: TheInvisibleMachine,
  },
  {
    id: 'story-129-domino-repair',
    name: 'The Domino Repair',
    category: 'Problem vs. solution',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'intervention', 'risk', 'prevention'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({ bgColor: '#2c1522', accentColor: '#f2b84b' }),
    fields: buildStoryFields({
      bgSwatches: ['#2c1522', '#172030', '#142622', '#1f1b18'],
      accentSwatches: ['#f2b84b', '#38bdf8', '#34d399', '#fb7185'],
    }),
    component: TheDominoRepair,
  },
  {
    id: 'story-130-manual-to-mechanical',
    name: 'Manual to Mechanical',
    category: 'Problem vs. solution',
    tags: ['transformation', 'editorial-illustration', 'text-free', 'automation', 'operations', 'scale'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#f2e6d4', accentColor: '#1e6091' }),
    fields: buildStoryFields({
      bgSwatches: ['#f2e6d4', '#ece8df', '#e5eef2', '#f3eae4'],
      accentSwatches: ['#1e6091', '#0f766e', '#c84b31', '#4f46e5'],
    }),
    component: ManualToMechanical,
  },
];
