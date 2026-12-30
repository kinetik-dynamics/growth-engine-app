import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import {
  EditorialArtworkCanvas,
  buildStoryFields,
  storyDefaults,
} from './editorialFrame';

/* ============================================================================
   101. THE WEIGHT OF WORK
   New Yorker gouache surrealism: a miniature tailored business owner bracing
   heroically beneath a towering, swaying 7-story stack of oversized manila
   folders, stamped invoices, binder clips, and drifting receipts.
============================================================================ */
const TheWeightOfWork: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f2eadc';
  const accent = content.accentColor || '#c84b31';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="s101-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg} />
            <stop offset="100%" stopColor="#e5d9c3" />
          </linearGradient>
          <filter id="s101-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="10" dy="14" stdDeviation="10" floodColor="#1c1917" floodOpacity="0.14" />
          </filter>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1800" fill="url(#s101-sky)" />

        {/* Subtle warm editorial horizon wash & floor shadow */}
        <rect x="-800" y="845" width="2600" height="600" fill="#d9cab3" />
        <line x1="-800" y1="845" x2="1800" y2="845" stroke="#1c1917" strokeWidth="2.5" strokeOpacity="0.35" />
        <ellipse cx="500" cy="872" rx="190" ry="22" fill="#1c1917" opacity="0.18" />

        {/* Fluttering loose receipts & forms drifting down on both sides */}
        <g opacity="0.92">
          <g transform="translate(175 260) rotate(-24)">
            <rect width="74" height="94" rx="2" fill="#fffdf8" stroke="#1c1917" strokeWidth="2.2" />
            <line x1="12" y1="22" x2="58" y2="22" stroke="#9ca3af" strokeWidth="3" />
            <line x1="12" y1="36" x2="50" y2="36" stroke="#9ca3af" strokeWidth="3" />
            <line x1="12" y1="50" x2="62" y2="50" stroke="#9ca3af" strokeWidth="3" />
            <rect x="14" y="64" width="38" height="14" fill="none" stroke={accent} strokeWidth="2.2" />
          </g>
          <g transform="translate(760 190) rotate(19)">
            <rect width="68" height="86" rx="2" fill="#fef6e4" stroke="#1c1917" strokeWidth="2.2" />
            <line x1="12" y1="22" x2="54" y2="22" stroke="#78716c" strokeWidth="2.5" />
            <line x1="12" y1="38" x2="46" y2="38" stroke="#78716c" strokeWidth="2.5" />
            <circle cx="48" cy="64" r="10" fill={accent} opacity="0.8" />
          </g>
          <g transform="translate(215 620) rotate(32)">
            <rect width="62" height="78" rx="2" fill="#ffffff" stroke="#1c1917" strokeWidth="2" />
            <line x1="10" y1="20" x2="48" y2="20" stroke="#a8a29e" strokeWidth="2.5" />
            <line x1="10" y1="34" x2="42" y2="34" stroke="#a8a29e" strokeWidth="2.5" />
          </g>
          <g transform="translate(775 560) rotate(-18)">
            <rect width="78" height="58" rx="2" fill="#f9e3b4" stroke="#1c1917" strokeWidth="2.2" />
            <line x1="14" y1="24" x2="62" y2="24" stroke="#1c1917" strokeWidth="2" opacity="0.4" />
            <line x1="14" y1="38" x2="48" y2="38" stroke="#1c1917" strokeWidth="2" opacity="0.4" />
          </g>
        </g>

        {/* COLOSSAL SWAYING STACK OF OVERSIZED FOLDERS, LEDGERS & INVOICES */}
        <g filter="url(#s101-shadow)">
          {/* Tier 1 (Base massive ledger resting directly on owner's hands) */}
          <g transform="translate(275 635) rotate(-2.5 225 45)">
            <rect width="450" height="86" rx="4" fill="#2c3e50" stroke="#1c1917" strokeWidth="3.5" />
            <rect x="0" y="0" width="46" height="86" fill="#1b2836" stroke="#1c1917" strokeWidth="3" />
            <rect x="74" y="18" width="290" height="50" fill="#f8f5ee" stroke="#1c1917" strokeWidth="2" />
            <line x1="94" y1="36" x2="338" y2="36" stroke="#1c1917" strokeWidth="3" opacity="0.55" />
            <line x1="94" y1="52" x2="260" y2="52" stroke={accent} strokeWidth="3.5" />
          </g>

          {/* Tier 2 (Thick bulging manila archive folder with tabs) */}
          <g transform="translate(295 548) rotate(3.2 215 44)">
            <path d="M 18 0 L 145 0 L 165 20 L 430 20 L 430 92 L 0 92 L 0 20 Z" fill="#e6be7a" stroke="#1c1917" strokeWidth="3.5" />
            {/* Bulging white papers inside */}
            <rect x="24" y="34" width="388" height="12" fill="#fffdf9" stroke="#1c1917" strokeWidth="1.8" />
            <rect x="34" y="48" width="376" height="12" fill="#f5efe4" stroke="#1c1917" strokeWidth="1.8" />
            <rect x="18" y="62" width="396" height="14" fill="#fffdf9" stroke="#1c1917" strokeWidth="1.8" />
            {/* Oversized brass binder clip */}
            <rect x="358" y="10" width="44" height="32" rx="3" fill="#1c1917" />
            <path d="M 368 10 C 362 -16, 398 -16, 392 10" fill="none" stroke="#d4d4d8" strokeWidth="4" />
          </g>

          {/* Tier 3 (Crimson Tax / Audit Binder) */}
          <g transform="translate(268 462) rotate(-4.2 230 42)">
            <rect width="465" height="82" rx="4" fill={accent} stroke="#1c1917" strokeWidth="3.5" />
            <circle cx="46" cy="41" r="14" fill="#f4ede0" stroke="#1c1917" strokeWidth="3" />
            <rect x="110" y="18" width="210" height="46" fill="#fffdf9" stroke="#1c1917" strokeWidth="2.5" />
            <line x1="130" y1="36" x2="298" y2="36" stroke="#1c1917" strokeWidth="4" />
            <line x1="130" y1="50" x2="245" y2="50" stroke="#1c1917" strokeWidth="3" opacity="0.5" />
          </g>

          {/* Tier 4 (Massive ream of loose invoices & red stamp) */}
          <g transform="translate(310 374) rotate(5.2 195 45)">
            <rect width="390" height="88" fill="#fffdf8" stroke="#1c1917" strokeWidth="3.5" />
            {[16, 30, 44, 58, 72].map(y => (
              <line key={y} x1="12" y1={y} x2="378" y2={y} stroke="#1c1917" strokeWidth="1.8" opacity="0.3" />
            ))}
            {/* Diagonal red editorial stamp */}
            <g transform="translate(230 22) rotate(-11)">
              <rect width="126" height="40" rx="3" fill="none" stroke={accent} strokeWidth="4" />
              <line x1="16" y1="20" x2="110" y2="20" stroke={accent} strokeWidth="5" strokeDasharray="16 8" />
            </g>
          </g>

          {/* Tier 5 (Sage-teal contract box) */}
          <g transform="translate(285 288) rotate(-5.5 205 42)">
            <rect width="410" height="82" rx="4" fill="#3a6b68" stroke="#1c1917" strokeWidth="3.5" />
            <rect x="26" y="22" width="358" height="38" fill="#2c5350" />
            <rect x="165" y="28" width="80" height="26" rx="12" fill="#e6be7a" stroke="#1c1917" strokeWidth="2.5" />
          </g>

          {/* Tier 6 (Tilting Ochre Envelope Stack) */}
          <g transform="translate(330 202) rotate(7.5 170 40)">
            <rect width="340" height="78" rx="3" fill="#e2a84b" stroke="#1c1917" strokeWidth="3.5" />
            <polyline points="0,0 170,46 340,0" fill="none" stroke="#1c1917" strokeWidth="3" />
            <circle cx="170" cy="46" r="11" fill={accent} stroke="#1c1917" strokeWidth="2.5" />
          </g>

          {/* Tier 7 (Precarious Top File & Coffee-Ringed Clipboard) */}
          <g transform="translate(362 118) rotate(-9.5 140 40)">
            <rect width="278" height="76" rx="4" fill="#475569" stroke="#1c1917" strokeWidth="3.5" />
            <rect x="94" y="-14" width="90" height="24" rx="5" fill="#d4d4d8" stroke="#1c1917" strokeWidth="3" />
            <rect x="26" y="18" width="226" height="44" fill="#fffdf8" stroke="#1c1917" strokeWidth="2" />
            {/* Tiny red sticky tab sticking out */}
            <rect x="266" y="18" width="34" height="22" fill={accent} stroke="#1c1917" strokeWidth="2.5" />
          </g>
        </g>

        {/* MINIATURE TAILORED BUSINESS OWNER HEROICALLY SUPPORTING THE ENTIRE STACK */}
        <g transform="translate(465 712)">
          {/* Strained raised arms pressing straight against bottom ledger */}
          <path d="M 18 44 L -18 4 L -26 12 L 8 62 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="2.5" />
          <path d="M 52 44 L 88 4 L 96 12 L 62 62 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="2.5" />
          {/* Hands flat against ledger */}
          <ellipse cx="-22" cy="5" rx="14" ry="7" fill="#e2a988" stroke="#1c1917" strokeWidth="2.2" />
          <ellipse cx="92" cy="5" rx="14" ry="7" fill="#e2a988" stroke="#1c1917" strokeWidth="2.2" />

          {/* Head tilted upward in determined concentration */}
          <circle cx="35" cy="24" r="17" fill="#e2a988" stroke="#1c1917" strokeWidth="2.5" />
          <path d="M 19 20 C 20 4, 50 4, 52 20 C 44 14, 26 14, 19 20 Z" fill="#1c1917" />

          {/* Tailored Jacket Torso & Tie */}
          <path d="M 14 42 L 56 42 L 60 100 L 10 100 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="2.5" />
          <polygon points="31,42 39,42 42,74 35,84 28,74" fill={accent} />

          {/* Braced Wide-Stance Legs */}
          <path d="M 16 100 L 4 152 L 22 152 L 32 104 Z" fill="#111827" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M 54 100 L 68 152 L 50 152 L 38 104 Z" fill="#111827" stroke="#1c1917" strokeWidth="2.2" />
          {/* Shoes firmly planted */}
          <ellipse cx="10" cy="154" rx="15" ry="6" fill="#1c1917" />
          <ellipse cx="62" cy="154" rx="15" ry="6" fill="#1c1917" />
        </g>

        {/* Subtle editorial tension lines around top wobble */}
        <path d="M 278 138 Q 254 166 266 196" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        <path d="M 710 144 Q 736 172 722 204" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   102. THE ENDLESS STAIRCASE
   M.C. Escher Penrose impossible architectural staircase in muted terracotta,
   slate blue, and cream — tiny suited workers climbing endlessly in a loop.
============================================================================ */
const TheEndlessStaircase: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#eee7db';
  const accent = content.accentColor || '#c55c3e';

  const drawClimber = (x: number, y: number, flip = false, coat = '#1f2937') => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <circle cx="0" cy="-34" r="6.5" fill="#e5b190" stroke="#18181b" strokeWidth="1.6" />
      <path d="M -5 -26 L 6 -26 L 9 -6 L -7 -6 Z" fill={coat} stroke="#18181b" strokeWidth="1.6" />
      <line x1="-2" y1="-6" x2="-9" y2="10" stroke="#18181b" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="4" y1="-6" x2="11" y2="6" stroke="#18181b" strokeWidth="3.2" strokeLinecap="round" />
      {/* Miniature briefcase */}
      <rect x="7" y="-12" width="12" height="9" rx="1.5" fill="#b45309" stroke="#18181b" strokeWidth="1.4" />
    </g>
  );

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c2431"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {/* Subtle architectural drafting grid backdrop */}
        <g stroke="#1c2431" strokeOpacity="0.06" strokeWidth="1.2">
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`v${i}`} x1={i * 66} y1="0" x2={i * 66} y2="1000" />
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 66} x2="1000" y2={i * 66} />
          ))}
        </g>

        {/* Ground cast shadow beneath impossible monument */}
        <polygon points="500,885 845,675 500,485 155,675" fill="#1c2431" opacity="0.11" />

        {/* ESCHER PENROSE IMPOSSIBLE ARCHITECTURAL STAIRCASE MONUMENT */}
        <g transform="translate(0 30)">
          {/* Deep architectural masonry plinth / arches */}
          {/* Left masonry wall */}
          <polygon points="155,485 500,685 500,835 155,635" fill="#324a5e" stroke="#18181b" strokeWidth="3" />
          {/* Right masonry wall */}
          <polygon points="845,485 500,685 500,835 845,635" fill="#223342" stroke="#18181b" strokeWidth="3" />
          {/* Recessed dark classical arches along base walls */}
          <path d="M 225 650 L 225 585 Q 258 552 292 595 L 292 688 Z" fill="#16222d" />
          <path d="M 345 720 L 345 655 Q 378 622 412 665 L 412 758 Z" fill="#16222d" />
          <path d="M 588 758 L 588 665 Q 622 622 655 655 L 655 720 Z" fill="#121c25" />
          <path d="M 708 688 L 708 595 Q 742 552 775 585 L 775 650 Z" fill="#121c25" />

          {/* Central courtyard abyss */}
          <polygon points="500,320 675,420 500,520 325,420" fill="#18222d" stroke="#18181b" strokeWidth="2.5" />
          <polygon points="500,320 500,520 325,420" fill="#26394a" />

          {/* FLIGHT 1 (Back-Left ascending to Top Peak) */}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const x = 165 + i * 54;
            const y = 465 - i * 44;
            return (
              <g key={`f1-${i}`}>
                <polygon
                  points={`${x},${y} ${x + 68},${y - 38} ${x + 128},${y - 4} ${x + 60},${y + 34}`}
                  fill="#faf5eb"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${x},${y} ${x + 60},${y + 34} ${x + 60},${y + 62} ${x},${y + 28}`}
                  fill={accent}
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* FLIGHT 2 (Top Peak turning Back-Right, seemingly climbing further!) */}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const x = 490 + i * 54;
            const y = 210 + i * 32;
            return (
              <g key={`f2-${i}`}>
                <polygon
                  points={`${x},${y} ${x + 66},${y + 38} ${x + 10},${y + 70} ${x - 56},${y + 32}`}
                  fill="#f3e9d8"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${x + 66},${y + 38} ${x + 66},${y + 64} ${x + 10},${y + 96} ${x + 10},${y + 70}`}
                  fill="#a64429"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* FLIGHT 3 (Front-Right returning toward Front Corner) */}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const x = 768 - i * 52;
            const y = 412 + i * 36;
            return (
              <g key={`f3-${i}`}>
                <polygon
                  points={`${x},${y} ${x + 62},${y + 36} ${x + 2},${y + 70} ${x - 60},${y + 34}`}
                  fill="#faf5eb"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${x + 62},${y + 36} ${x + 62},${y + 64} ${x + 2},${y + 98} ${x + 2},${y + 70}`}
                  fill="#2c4257"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* FLIGHT 4 (Front Corner climbing back up Left toward Flight 1 — completing the paradox!) */}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const x = 445 - i * 54;
            const y = 592 - i * 24;
            return (
              <g key={`f4-${i}`}>
                <polygon
                  points={`${x},${y} ${x + 64},${y - 36} ${x + 124},${y - 2} ${x + 60},${y + 34}`}
                  fill="#f3e9d8"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${x},${y} ${x + 60},${y + 34} ${x + 60},${y + 62} ${x},${y + 28}`}
                  fill={accent}
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* MINIATURE WORKERS ENDLESSLY CLIMBING ALL FOUR FLIGHTS */}
          {drawClimber(258, 390, false, '#1e293b')}
          {drawClimber(395, 290, false, accent)}
          {drawClimber(595, 270, false, '#264653')}
          {drawClimber(745, 368, false, '#1e293b')}
          {drawClimber(680, 488, true, '#7c2d12')}
          {drawClimber(545, 576, true, '#1e293b')}
          {drawClimber(365, 560, true, '#264653')}
          {drawClimber(248, 500, true, accent)}
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   103. THE LEAKING BUSINESS
   Economist/Monocle editorial: a massive riveted water-tower office building
   in muted steel-slate with vibrant emerald banknotes & gold coins pouring
   through wall cracks while tiny workers rush on ladders to plug the leaks.
============================================================================ */
const TheLeakingBusiness: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#e8e6df';
  const accent = content.accentColor || '#15803d';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1e293b"
      headline={content.headline}
      headlineFont="tpl-font-oswald"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        {/* Muted atmospheric horizon */}
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <rect x="-800" y="835" width="2600" height="600" fill="#d5d1c7" />
        <line x1="-800" y1="835" x2="1800" y2="835" stroke="#1e293b" strokeWidth="2.5" strokeOpacity="0.4" />

        {/* Pool of leaked banknotes & gold coins collecting on the ground */}
        <ellipse cx="320" cy="870" rx="185" ry="26" fill={accent} opacity="0.22" />
        <ellipse cx="705" cy="876" rx="165" ry="22" fill={accent} opacity="0.22" />

        {/* Steel Truss Legs supporting the colossal water-tank building */}
        <g stroke="#293545" strokeWidth="14" strokeLinecap="round">
          <line x1="355" y1="590" x2="295" y2="848" />
          <line x1="645" y1="590" x2="705" y2="848" />
          <line x1="455" y1="590" x2="435" y2="848" />
          <line x1="545" y1="590" x2="565" y2="848" />
        </g>
        <g stroke="#3f5066" strokeWidth="6">
          <line x1="334" y1="680" x2="666" y2="680" />
          <line x1="312" y1="770" x2="688" y2="770" />
          <line x1="334" y1="680" x2="440" y2="770" />
          <line x1="666" y1="680" x2="560" y2="770" />
        </g>

        {/* COLOSSAL WATER-TANK OFFICE BUILDING */}
        <g>
          {/* Conical roof */}
          <polygon points="270,220 500,115 730,220" fill="#2c3c4f" stroke="#18181b" strokeWidth="3.5" />
          <line x1="500" y1="115" x2="500" y2="74" stroke="#18181b" strokeWidth="5" />
          <circle cx="500" cy="74" r="9" fill="#d97706" stroke="#18181b" strokeWidth="2.5" />

          {/* Main Cylindrical Building Tank Body */}
          <rect x="295" y="220" width="410" height="378" rx="6" fill="#465b73" stroke="#18181b" strokeWidth="3.5" />
          {/* Right cylindrical shading band */}
          <rect x="575" y="220" width="130" height="378" fill="#324457" opacity="0.72" />

          {/* Riveted steel tension hoops */}
          {[285, 395, 505, 575].map(y => (
            <line key={y} x1="295" y1={y} x2="705" y2={y} stroke="#1f2c3a" strokeWidth="8" />
          ))}

          {/* Lit office windows built right into the water-tank hull */}
          {[0, 1, 2, 3, 4].map(col =>
            [0, 1, 2].map(row => {
              const wx = 335 + col * 72;
              const wy = 242 + row * 110;
              const lit = (col + row) % 3 !== 1;
              return (
                <rect
                  key={`${col}-${row}`}
                  x={wx}
                  y={wy}
                  width="42"
                  height="32"
                  rx="2"
                  fill={lit ? '#f6d38b' : '#253342'}
                  stroke="#18181b"
                  strokeWidth="2"
                />
              );
            })
          )}

          {/* JAGGED CRACKS IN THE BUILDING TANK */}
          <polyline points="295,335 348,354 328,378 372,395" fill="none" stroke="#111827" strokeWidth="5.5" strokeLinejoin="round" />
          <polyline points="705,315 655,336 672,360 632,374" fill="none" stroke="#111827" strokeWidth="5.5" strokeLinejoin="round" />
          <polyline points="705,478 658,494 676,515" fill="none" stroke="#111827" strokeWidth="5.5" strokeLinejoin="round" />
          <polyline points="295,488 340,504 325,526" fill="none" stroke="#111827" strokeWidth="5.5" strokeLinejoin="round" />
          <polyline points="492,598 504,552 486,522" fill="none" stroke="#111827" strokeWidth="5" strokeLinejoin="round" />

          {/* Desperate band-aid / duct-tape patches applied by employees */}
          <rect x="646" y="328" width="64" height="22" transform="rotate(-14 678 339)" fill="#e7d3ad" stroke="#18181b" strokeWidth="2" />
          <rect x="292" y="484" width="54" height="20" transform="rotate(18 319 494)" fill="#e7d3ad" stroke="#18181b" strokeWidth="2" />
        </g>

        {/* VIBRANT EMERALD BANKNOTES & GOLD COINS STREAMING OUT OF THE CRACKS */}
        {/* Left Upper Leak Arc */}
        <path d="M 295 340 Q 175 385 155 860" fill="none" stroke={accent} strokeWidth="14" strokeOpacity="0.28" strokeLinecap="round" />
        {[
          { x: 245, y: 365, r: -28 },
          { x: 205, y: 428, r: 18 },
          { x: 175, y: 505, r: -42 },
          { x: 158, y: 598, r: 12 },
          { x: 150, y: 695, r: -20 },
          { x: 162, y: 792, r: 26 },
        ].map((b, i) => (
          <g key={`lb-${i}`} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
            <rect width="46" height="24" rx="2" fill={accent} stroke="#14532d" strokeWidth="2" />
            <circle cx="23" cy="12" r="6" fill="#bbf7d0" />
          </g>
        ))}

        {/* Right Upper & Lower Leak Streams */}
        <path d="M 705 325 Q 830 375 848 860" fill="none" stroke={accent} strokeWidth="14" strokeOpacity="0.28" strokeLinecap="round" />
        <path d="M 705 485 Q 785 520 795 862" fill="none" stroke="#eab308" strokeWidth="10" strokeOpacity="0.32" strokeLinecap="round" />
        {[
          { x: 752, y: 356, r: 24 },
          { x: 796, y: 432, r: -16 },
          { x: 822, y: 535, r: 32 },
          { x: 836, y: 642, r: -25 },
          { x: 826, y: 756, r: 18 },
          { x: 745, y: 532, r: -14 },
          { x: 765, y: 654, r: 28 },
        ].map((b, i) => (
          <g key={`rb-${i}`} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
            <rect width="46" height="24" rx="2" fill={accent} stroke="#14532d" strokeWidth="2" />
            <circle cx="23" cy="12" r="6" fill="#bbf7d0" />
          </g>
        ))}

        {/* Gold coins splashing from center underside crack */}
        {[
          { x: 492, y: 635 },
          { x: 515, y: 678 },
          { x: 482, y: 725 },
          { x: 506, y: 774 },
          { x: 472, y: 826 },
          { x: 535, y: 838 },
          { x: 768, y: 588 },
          { x: 786, y: 718 },
          { x: 242, y: 850 },
          { x: 722, y: 862 },
        ].map((c, i) => (
          <circle key={`c-${i}`} cx={c.x} cy={c.y} r="10" fill="#eab308" stroke="#854d0e" strokeWidth="2.2" />
        ))}

        {/* TINY EMPLOYEES ON LADDERS & WITH BUCKETS TRYING TO STOP THE LEAKS */}
        {/* Left Tall Extension Ladder + Worker plugging upper crack */}
        <g stroke="#78350f" strokeWidth="4.5">
          <line x1="215" y1="848" x2="296" y2="380" />
          <line x1="242" y1="848" x2="322" y2="380" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => (
            <line key={r} x1={222 + r * 8} y1={812 - r * 44} x2={248 + r * 8} y2={812 - r * 44} strokeWidth="3" />
          ))}
        </g>
        {/* Worker 1 on left ladder pressing against crack */}
        <g transform="translate(285 375)">
          <circle cx="0" cy="-22" r="9" fill="#e5b190" stroke="#18181b" strokeWidth="2" />
          <path d="M -8 -12 L 10 -12 L 12 18 L -10 18 Z" fill="#dc2626" stroke="#18181b" strokeWidth="2" />
          <line x1="8" y1="-6" x2="28" y2="-16" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
          <line x1="-2" y1="18" x2="-8" y2="42" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
          <line x1="6" y1="18" x2="10" y2="42" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Right Ladder + Worker plugging right crack */}
        <g stroke="#78350f" strokeWidth="4.5">
          <line x1="775" y1="848" x2="695" y2="480" />
          <line x1="802" y1="848" x2="722" y2="480" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(r => (
            <line key={r} x1={768 - r * 9.5} y1={812 - r * 44} x2={795 - r * 9.5} y2={812 - r * 44} strokeWidth="3" />
          ))}
        </g>
        <g transform="translate(716 490)">
          <circle cx="0" cy="-22" r="9" fill="#e5b190" stroke="#18181b" strokeWidth="2" />
          <path d="M -10 -12 L 8 -12 L 10 18 L -12 18 Z" fill="#d97706" stroke="#18181b" strokeWidth="2" />
          <line x1="-8" y1="-6" x2="-26" y2="-10" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
          <line x1="-4" y1="18" x2="-8" y2="42" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
          <line x1="4" y1="18" x2="10" y2="42" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Ground Worker holding a tiny bucket under the center coin cascade */}
        <g transform="translate(500 818)">
          <circle cx="28" cy="-32" r="9.5" fill="#e5b190" stroke="#18181b" strokeWidth="2" />
          <path d="M 18 -20 L 38 -20 L 40 12 L 16 12 Z" fill="#1e3a8a" stroke="#18181b" strokeWidth="2" />
          <line x1="20" y1="-10" x2="-4" y2="-12" stroke="#1e3a8a" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="22" y1="12" x2="18" y2="34" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
          <line x1="34" y1="12" x2="40" y2="34" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
          {/* Tiny overwhelmed galvanized bucket */}
          <polygon points="-28,-22 8,-22 2,12 -22,12" fill="#94a3b8" stroke="#18181b" strokeWidth="2.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   104. THE GIANT CLOCK
   Ornate Victorian horological pocket-watch mechanism filling the canvas in
   midnight indigo & antique brass, with miniature workers trapped inside cogs.
============================================================================ */
const TheGiantClock: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#101622';
  const brass = content.accentColor || '#d8a547';

  const drawGear = (cx: number, cy: number, r: number, teeth: number, fill: string, rim: string) => (
    <g>
      {Array.from({ length: teeth }, (_, i) => (
        <rect
          key={i}
          x={cx - 7}
          y={cy - r - 15}
          width="14"
          height="22"
          rx="2"
          fill={fill}
          transform={`rotate(${(i * 360) / teeth} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={rim} strokeWidth="3.5" />
      <circle cx={cx} cy={cy} r={r * 0.72} fill={bg} stroke={rim} strokeWidth="3" />
      {[0, 60, 120].map(deg => (
        <line
          key={deg}
          x1={cx - r * 0.72}
          y1={cy}
          x2={cx + r * 0.72}
          y2={cy}
          stroke={fill}
          strokeWidth="10"
          transform={`rotate(${deg} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.22} fill={rim} />
    </g>
  );

  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#f8f4e8"
      dark
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="center"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {/* Pocket watch crown & bow at top */}
        <circle cx="500" cy="48" r="32" fill="none" stroke={brass} strokeWidth="10" />
        <rect x="476" y="72" width="48" height="28" rx="6" fill={brass} stroke="#111827" strokeWidth="2.5" />

        {/* Outer Ornate Brass Bezel */}
        <circle cx="500" cy="520" r="425" fill="#182132" stroke={brass} strokeWidth="16" />
        <circle cx="500" cy="520" r="395" fill="none" stroke="#f5e6c4" strokeWidth="2" strokeDasharray="6 8" opacity="0.65" />
        <circle cx="500" cy="520" r="342" fill="#0c111b" stroke={brass} strokeWidth="4" />

        {/* Roman Numerals around dial ring */}
        {numerals.map((num, idx) => {
          const angle = ((idx * 30 - 90) * Math.PI) / 180;
          const x = 500 + Math.cos(angle) * 368;
          const y = 520 + Math.sin(angle) * 368 + 10;
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              fill="#f3e5c3"
              fontSize="28"
              fontFamily="Playfair Display, Georgia, serif"
              fontWeight="700"
            >
              {num}
            </text>
          );
        })}

        {/* Interlocking Internal Mechanical Clockwork */}
        {drawGear(380, 445, 132, 20, '#b58432', '#f5e1b5')}
        {drawGear(625, 585, 148, 22, brass, '#fef3c7')}
        {drawGear(605, 365, 84, 14, '#52627a', '#cbd5e1')}
        {drawGear(355, 650, 92, 16, '#435166', brass)}

        {/* Heavy Ornate Clock Hands */}
        <line x1="500" y1="520" x2="360" y2="335" stroke="#fef3c7" strokeWidth="14" strokeLinecap="round" />
        <line x1="500" y1="520" x2="745" y2="455" stroke="#e11d48" strokeWidth="10" strokeLinecap="round" />
        <circle cx="500" cy="520" r="20" fill={brass} stroke="#111827" strokeWidth="4" />

        {/* MINIATURE WORKERS TRAPPED INSIDE THE CLOCKWORK */}
        {/* Worker 1: Running inside the large bottom-right brass cog like a hamster wheel */}
        <g transform="translate(615 648)">
          <circle cx="0" cy="-32" r="8.5" fill="#f3c6a5" />
          <path d="M -8 -22 L 8 -22 L 10 2 L -8 2 Z" fill="#e11d48" />
          <line x1="-2" y1="2" x2="-16" y2="20" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="4" y1="2" x2="18" y2="16" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="6" y1="-16" x2="20" y2="-22" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Worker 2: Pushing relentlessly against the heavy red minute hand */}
        <g transform="translate(676 472) rotate(-14)">
          <circle cx="0" cy="-32" r="8.5" fill="#f3c6a5" />
          <path d="M -9 -22 L 8 -22 L 12 2 L -6 2 Z" fill="#f8fafc" />
          <line x1="-8" y1="-16" x2="-24" y2="-22" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="-2" y1="2" x2="6" y2="24" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="6" y1="2" x2="20" y2="22" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
        </g>

        {/* Worker 3: Seated exhausted on the upper-left gear spoke */}
        <g transform="translate(334 438)">
          <circle cx="0" cy="-26" r="8" fill="#f3c6a5" />
          <path d="M -7 -16 L 8 -16 L 9 6 L -7 6 Z" fill="#38bdf8" />
          <line x1="4" y1="6" x2="14" y2="26" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Worker 4: Climbing desperately up the lower-left slate gear teeth */}
        <g transform="translate(352 554)">
          <circle cx="0" cy="-28" r="8" fill="#f3c6a5" />
          <path d="M -7 -18 L 7 -18 L 8 4 L -8 4 Z" fill="#fbbf24" />
          <line x1="-6" y1="-12" x2="-18" y2="-24" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          <line x1="6" y1="-12" x2="16" y2="-24" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   105. THE INVISIBLE WALL
   Mid-century editorial illustration: two teams (warm ochre vs. cool teal)
   reaching across and pressing documents flat against a towering translucent
   glass monolith bisecting the composition.
============================================================================ */
const TheInvisibleWall: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5efe4';
  const accent = content.accentColor || '#d97736';

  const drawFigure = (x: number, y: number, coat: string, trousers: string, facingRight: boolean, reachY = -12) => {
    const dir = facingRight ? 1 : -1;
    return (
      <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
        {/* Ground shadow */}
        <ellipse cx="0" cy="112" rx="34" ry="8" fill="#18181b" opacity="0.14" />
        {/* Legs */}
        <path d="M -14 38 L -22 108 L -4 108 L 2 44 Z" fill={trousers} stroke="#18181b" strokeWidth="2.5" />
        <path d="M 10 38 L 24 108 L 6 108 L -2 44 Z" fill={trousers} stroke="#18181b" strokeWidth="2.5" />
        {/* Torso */}
        <path d="M -22 -42 C -10 -48, 16 -48, 22 -38 L 26 42 L -20 42 Z" fill={coat} stroke="#18181b" strokeWidth="2.5" />
        {/* Head */}
        <circle cx="4" cy="-68" r="19" fill="#e6b08c" stroke="#18181b" strokeWidth="2.5" />
        <path d="M -15 -72 C -14 -92, 22 -92, 22 -72 C 12 -78, -4 -78, -15 -72 Z" fill="#1c1917" />
        {/* Outstretched arm pressing paper flat against invisible glass wall */}
        <path d={`M 16 -24 L 84 ${reachY} L 84 ${reachY + 14} L 14 -6 Z`} fill={coat} stroke="#18181b" strokeWidth="2.5" />
        <circle cx="88" cy={reachY + 7} r="8.5" fill="#e6b08c" stroke="#18181b" strokeWidth="2" />
        {/* Document pressed flat vertically against wall */}
        <rect x="92" y={reachY - 26} width="10" height="58" rx="1" fill="#ffffff" stroke="#18181b" strokeWidth="2.2" />
      </g>
    );
  };

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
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
          <linearGradient id="s105-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.48" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Warm left half vs cool subtle right half studio atmosphere (full edge-to-edge bleed across Landscape & Blog!) */}
        <rect x="-800" y="-400" width="1300" height="1800" fill={bg} />
        <rect x="500" y="-400" width="1300" height="1800" fill="#e2ecef" />
        <rect x="-800" y="750" width="2600" height="650" fill="#dfd7c8" opacity="0.58" />
        <line x1="-800" y1="750" x2="1800" y2="750" stroke="#18181b" strokeWidth="2" strokeOpacity="0.22" />

        {/* Left Department Figures (Warm Terracotta / Ochre / Burgundy) */}
        {drawFigure(215, 622, '#e2a84b', '#292524', true, -28)}
        {drawFigure(348, 668, accent, '#1f2937', true, -10)}

        {/* Right Department Figures (Cool Teal / Slate / Navy) */}
        {drawFigure(785, 622, '#2a7b76', '#1e293b', false, -26)}
        {drawFigure(652, 668, '#284b63', '#0f172a', false, -14)}

        {/* Floating memos sliding down both sides of the invisible glass barrier */}
        <rect x="444" y="455" width="12" height="58" transform="rotate(-12 450 484)" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
        <rect x="546" y="420" width="12" height="58" transform="rotate(14 552 449)" fill="#fef3c7" stroke="#18181b" strokeWidth="2" />
        <rect x="435" y="755" width="54" height="14" transform="rotate(6 462 762)" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
        <rect x="524" y="762" width="54" height="14" transform="rotate(-8 551 769)" fill="#ffffff" stroke="#18181b" strokeWidth="2" />

        {/* TOWERING TRANSLUCENT GLASS MONOLITH WALL BISECTING THE CANVAS */}
        <g>
          {/* Perspective glass slab body */}
          <polygon points="468,90 532,62 532,875 468,915" fill="url(#s105-glass)" stroke="#0284c7" strokeWidth="3" />
          {/* Crisp razor-sharp front vertical bevel edge */}
          <line x1="468" y1="90" x2="468" y2="915" stroke="#ffffff" strokeWidth="5" opacity="0.92" />
          <line x1="532" y1="62" x2="532" y2="875" stroke="#0369a1" strokeWidth="3" opacity="0.7" />
          {/* Diagonal Specular Glass Reflections */}
          <polygon points="472,210 528,155 528,245 472,300" fill="#ffffff" opacity="0.52" />
          <polygon points="472,510 528,455 528,495 472,550" fill="#ffffff" opacity="0.38" />
          {/* Glass floor refraction shadow */}
          <polygon points="468,915 532,875 612,920 530,965" fill="#0369a1" opacity="0.14" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   106. THE GROWING SHADOW
   Golden-hour surreal editorial: a tiny calm founder standing at bottom-left
   casting a colossal looming charcoal shadow built out of towering filing
   cabinets, invoices, cranes, and operational complexity.
============================================================================ */
const TheGrowingShadow: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f4d6b0';
  const accent = content.accentColor || '#c9623b';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#161925"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="s106-wall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={bg} />
            <stop offset="100%" stopColor="#e8b888" />
          </linearGradient>
        </defs>

        {/* Sunlit architectural backdrop wall & angled floor (full edge-to-edge bleed across Portrait, Square & Landscape!) */}
        <rect x="-800" y="-450" width="2600" height="1175" fill="url(#s106-wall)" />
        <rect x="-800" y="725" width="2600" height="725" fill={accent} opacity="0.88" />
        <line x1="-800" y1="725" x2="1800" y2="725" stroke="#161925" strokeWidth="2.5" strokeOpacity="0.3" />

        {/* Low warm golden sun disc at far left */}
        <circle cx="95" cy="615" r="145" fill="#fff7e6" opacity="0.36" />

        {/* GARGANTUAN LOOMING SHADOW MORPHING INTO PAPERWORK & OPERATIONAL COMPLEXITY */}
        <g fill="#161925" opacity="0.93">
          {/* Stretched floor shadow connecting directly to the tiny founder's shoes */}
          <polygon points="212,842 238,842 540,725 325,725" />

          {/* Colossal looming human-shoulders silhouette rising up the sunlit wall */}
          <path d="M 325 725 L 400 355 C 435 280, 560 245, 645 270 C 745 300, 815 415, 845 725 Z" />

          {/* Paperwork towers, filing cabinets, cranes & folders erupting from the shadow's silhouette */}
          {/* Stacked Filing Cabinets forming the left shoulder */}
          <rect x="342" y="255" width="118" height="240" transform="rotate(-8 401 375)" />
          <rect x="374" y="285" width="54" height="10" fill={bg} opacity="0.35" transform="rotate(-8 401 375)" />
          <rect x="374" y="345" width="54" height="10" fill={bg} opacity="0.35" transform="rotate(-8 401 375)" />
          <rect x="374" y="405" width="54" height="10" fill={bg} opacity="0.35" transform="rotate(-8 401 375)" />

          {/* Giant silhouette head crowned with billowing stacks of folders & invoices */}
          <circle cx="575" cy="240" r="88" />
          <rect x="485" y="108" width="195" height="58" transform="rotate(-11 582 137)" />
          <rect x="530" y="62" width="165" height="46" transform="rotate(7 612 85)" />
          <rect x="655" y="142" width="125" height="110" transform="rotate(14 717 197)" />

          {/* Construction crane jib & hanging load emerging from right shoulder */}
          <rect x="745" y="170" width="22" height="310" />
          <polygon points="620,175 935,142 935,166 620,194" />
          <line x1="875" y1="164" x2="875" y2="335" stroke="#161925" strokeWidth="5" />
          <rect x="842" y="335" width="68" height="52" />

          {/* Floating shadow receipts & clock gears orbiting the giant shadow */}
          <rect x="292" y="185" width="46" height="58" transform="rotate(-24 315 214)" />
          <rect x="810" y="255" width="52" height="40" transform="rotate(22 836 275)" />
          <circle cx="475" cy="182" r="24" />
        </g>

        {/* Subtle warm cutouts inside the shadow hinting at tiny glowing windows/tasks */}
        <g fill="#f4d6b0" opacity="0.72">
          <rect x="530" y="345" width="18" height="24" />
          <rect x="564" y="345" width="18" height="24" />
          <rect x="598" y="345" width="18" height="24" />
          <rect x="530" y="390" width="18" height="24" />
          <rect x="598" y="390" width="18" height="24" />
        </g>

        {/* SMALL LONE FOUNDER STANDING CALMLY AT BOTTOM LEFT */}
        <g transform="translate(212 720)">
          {/* Head */}
          <circle cx="14" cy="12" r="13" fill="#e5b08a" stroke="#161925" strokeWidth="2.2" />
          <path d="M 1 10 C 3 -4, 26 -4, 27 10 C 20 5, 8 5, 1 10 Z" fill="#161925" />
          {/* Crisp cream trench coat */}
          <path d="M -2 26 L 30 26 L 36 92 L -8 92 Z" fill="#fffaf0" stroke="#161925" strokeWidth="2.5" />
          <line x1="14" y1="26" x2="14" y2="92" stroke="#161925" strokeWidth="1.8" opacity="0.5" />
          {/* Legs & Shoes */}
          <line x1="6" y1="92" x2="4" y2="124" stroke="#161925" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="22" y1="92" x2="25" y2="124" stroke="#161925" strokeWidth="5.5" strokeLinecap="round" />
          {/* Tiny leather briefcase */}
          <rect x="33" y="68" width="24" height="18" rx="2" fill="#7c2d12" stroke="#161925" strokeWidth="2" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   107. THE TANGLED THREAD
   Hand-inked gouache on warm linen: a standing figure patiently pulling
   strands from a giant multi-colored yarn tangle radiating to business tasks.
============================================================================ */
const TheTangledThread: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f7f2e7';
  const accent = content.accentColor || '#d64531';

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
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {/* Soft shadow beneath massive tangled yarn ball */}
        <ellipse cx="565" cy="775" rx="215" ry="28" fill="#1c1917" opacity="0.12" />
        <ellipse cx="205" cy="798" rx="48" ry="10" fill="#1c1917" opacity="0.12" />

        {/* Radiating colored threads connecting the giant tangle to miniature editorial business vignettes */}
        <g fill="none" strokeWidth="5" strokeLinecap="round">
          <path d="M 455 365 C 360 220, 250 240, 185 185" stroke="#2563eb" />
          <path d="M 650 340 C 740 215, 790 210, 845 170" stroke={accent} />
          <path d="M 730 510 C 825 495, 835 450, 875 435" stroke="#0f766e" />
          <path d="M 700 665 C 795 725, 815 765, 855 815" stroke="#d97706" />
          <path d="M 495 705 C 445 790, 395 820, 345 865" stroke="#7c3aed" />
          <path d="M 555 315 C 545 205, 580 165, 540 115" stroke="#0f766e" />
        </g>

        {/* Miniature Illustrated Business Objects at Thread Ends */}
        {/* Top-Left: Envelope / Client Email */}
        <g transform="translate(132 145) rotate(-10)">
          <rect width="74" height="52" rx="3" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
          <polyline points="0,0 37,30 74,0" fill="none" stroke="#2563eb" strokeWidth="3" />
        </g>
        {/* Top-Center: Clock / Deadlines */}
        <g transform="translate(538 102)">
          <circle r="34" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
          <line x1="0" y1="0" x2="0" y2="-18" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="0" y1="0" x2="15" y2="6" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Top-Right: House / Property */}
        <g transform="translate(822 130)">
          <polygon points="0,24 36,-8 72,24" fill={accent} stroke="#1c1917" strokeWidth="3" />
          <rect x="10" y="24" width="52" height="44" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
          <rect x="28" y="42" width="16" height="26" fill="#1c1917" />
        </g>
        {/* Mid-Right: Invoice Sheet */}
        <g transform="translate(850 392) rotate(8)">
          <rect width="62" height="80" rx="2" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
          <line x1="12" y1="22" x2="50" y2="22" stroke="#0f766e" strokeWidth="4" />
          <line x1="12" y1="38" x2="46" y2="38" stroke="#1c1917" strokeWidth="2.5" opacity="0.5" />
          <line x1="12" y1="54" x2="38" y2="54" stroke="#1c1917" strokeWidth="2.5" opacity="0.5" />
        </g>
        {/* Bottom-Right: Gold Coin Stack */}
        <g transform="translate(835 795)">
          <ellipse cx="28" cy="48" rx="30" ry="12" fill="#d97706" stroke="#1c1917" strokeWidth="2.8" />
          <ellipse cx="28" cy="34" rx="30" ry="12" fill="#f59e0b" stroke="#1c1917" strokeWidth="2.8" />
          <ellipse cx="28" cy="20" rx="30" ry="12" fill="#fbbf24" stroke="#1c1917" strokeWidth="2.8" />
        </g>
        {/* Bottom-Left: Calendar Page */}
        <g transform="translate(292 835) rotate(-8)">
          <rect width="64" height="68" rx="4" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
          <rect width="64" height="20" rx="3" fill="#7c3aed" stroke="#1c1917" strokeWidth="3" />
          <circle cx="20" cy="42" r="5" fill="#1c1917" />
          <circle cx="42" cy="42" r="5" fill={accent} />
        </g>

        {/* ENORMOUS MULTI-COLORED BALL OF TANGLED THREADS (CENTER-RIGHT FOCAL MASS) */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Deep shadow core of yarn */}
          <circle cx="570" cy="525" r="205" fill="#e8dfd0" opacity="0.55" />

          {/* Sweeping layered expressive yarn loops */}
          <path d="M 380 510 C 370 310, 740 270, 765 510 C 785 710, 415 765, 395 540 C 385 390, 680 355, 710 535 C 735 675, 470 705, 455 545" stroke={accent} strokeWidth="11" />
          <path d="M 420 400 C 560 280, 785 405, 710 620 C 640 800, 365 690, 415 470 C 460 320, 690 430, 650 595" stroke="#1d4ed8" strokeWidth="10" />
          <path d="M 495 320 C 705 305, 800 545, 620 715 C 455 830, 315 565, 465 395 C 585 280, 735 510, 565 655" stroke="#0f766e" strokeWidth="10" />
          <path d="M 365 575 C 445 355, 725 325, 760 565 C 775 685, 515 775, 430 610 C 375 495, 620 390, 675 545" stroke="#d97706" strokeWidth="9.5" />
          <path d="M 455 680 C 345 505, 535 285, 705 425 C 815 535, 635 765, 480 635 C 395 555, 550 385, 655 485" stroke="#7c3aed" strokeWidth="8.5" />
          <path d="M 425 465 C 525 355, 695 435, 685 575 C 675 695, 470 685, 445 565 C 425 465, 610 425, 625 535" stroke="#1c1917" strokeWidth="5" opacity="0.7" />
          <path d="M 505 380 C 645 360, 730 515, 610 640 C 505 735, 395 585, 495 455" stroke={accent} strokeWidth="7" />
        </g>

        {/* Thread being gently pulled straight toward the human figure's hands */}
        <path d="M 390 545 C 345 545, 315 565, 252 558" fill="none" stroke={accent} strokeWidth="6.5" strokeLinecap="round" />

        {/* STANDING FIGURE ON THE LEFT PATIENTLY UNTANGLING THE STRAND */}
        <g transform="translate(202 530)">
          {/* Legs */}
          <path d="M -12 132 L -18 262 L 2 262 L 6 138 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="2.8" />
          <path d="M 10 132 L 24 262 L 6 262 L -2 138 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="2.8" />
          {/* Warm ochre knit sweater */}
          <path d="M -26 24 C -10 12, 24 12, 30 28 L 28 136 L -22 136 Z" fill="#e2a84b" stroke="#1c1917" strokeWidth="2.8" />
          {/* Head looking intently at the tangle */}
          <circle cx="6" cy="-12" r="24" fill="#e5b08a" stroke="#1c1917" strokeWidth="2.8" />
          <path d="M -18 -16 C -16 -42, 28 -44, 30 -16 C 18 -24, -4 -22, -18 -16 Z" fill="#1c1917" />
          {/* Both arms extended carefully pulling the crimson thread */}
          <path d="M 22 44 L 68 24 L 74 38 L 24 62 Z" fill="#e2a84b" stroke="#1c1917" strokeWidth="2.6" />
          <circle cx="72" cy="30" r="9" fill="#e5b08a" stroke="#1c1917" strokeWidth="2.2" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   108. THE OPEN DOOR
   Magritte-inspired chiaroscuro surrealism: a tall doorway ajar in a dark
   architectural chamber pouring radiant golden sunlight across the floor and
   revealing a serene, thriving sunlit world beyond.
============================================================================ */
const TheOpenDoor: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#0f1622';
  const accent = content.accentColor || '#f2b84b';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fdf8ee"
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
          <linearGradient id="s108-beam" x1="0.5" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.92" />
            <stop offset="55%" stopColor={accent} stopOpacity="0.58" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="s108-worldSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor="#e78a4e" />
          </linearGradient>
          <clipPath id="s108-doorOpening">
            <rect x="372" y="190" width="256" height="515" />
          </clipPath>
        </defs>

        {/* Dark atmospheric architectural room (full edge-to-edge bleed) */}
        <rect x="-800" y="-400" width="2600" height="1105" fill={bg} />
        <rect x="-800" y="705" width="2600" height="700" fill="#090d14" />
        {/* Subtle dark wainscoting & architectural wall molding */}
        <line x1="-800" y1="705" x2="1800" y2="705" stroke="#243147" strokeWidth="3" />
        <rect x="64" y="210" width="220" height="430" fill="none" stroke="#1e293b" strokeWidth="3" />
        <rect x="716" y="210" width="220" height="430" fill="none" stroke="#1e293b" strokeWidth="3" />

        {/* Radiant golden sunlight beam spilling out of the open door onto the dark floor */}
        <polygon points="372,705 628,705 460,1000 40,1000" fill="url(#s108-beam)" />
        {/* Subtle atmospheric dust-mote glow halo around doorway */}
        <ellipse cx="500" cy="450" rx="235" ry="315" fill={accent} opacity="0.14" />

        {/* VIBRANT, ORGANIZED SUNLIT WORLD VISIBLE THROUGH THE DOORFRAME */}
        <g clipPath="url(#s108-doorOpening)">
          <rect x="372" y="190" width="256" height="515" fill="url(#s108-worldSky)" />
          {/* Radiant sun disc */}
          <circle cx="515" cy="340" r="64" fill="#fffdf5" />
          {/* Serene ordered terraced hills & crisp modernist architecture */}
          <path d="M 365 565 Q 485 495 635 545 L 635 710 L 365 710 Z" fill="#2d7a69" />
          <path d="M 365 625 Q 525 570 635 610 L 635 710 L 365 710 Z" fill="#1b594c" />
          {/* Crisp sunlit architectural pavilions in the distance */}
          <rect x="430" y="475" width="46" height="82" fill="#fffaf0" />
          <rect x="488" y="438" width="58" height="118" fill="#fef3c7" />
          <rect x="556" y="492" width="42" height="68" fill="#fde68a" />
          {/* Winding golden pathway inviting entry */}
          <path d="M 482 705 Q 505 635 538 565 L 554 565 Q 535 635 540 705 Z" fill="#fef9e7" />
          {/* Two delicate soaring birds */}
          <path d="M 426 285 Q 436 274 446 285 Q 456 274 466 285" fill="none" stroke="#92400e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 550 250 Q 558 242 566 250 Q 574 242 582 250" fill="none" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* Crisp Architectural Doorframe */}
        <rect x="362" y="180" width="276" height="525" fill="none" stroke="#334155" strokeWidth="14" />

        {/* THE SWUNG-OPEN PANELED DOOR IN PERSPECTIVE (Right hinge opening inward/outward) */}
        <g>
          <polygon points="628,190 742,248 742,742 628,705" fill="#1e293b" stroke="#0b1019" strokeWidth="3" />
          {/* Door inner edge catching warm golden light */}
          <polygon points="622,190 632,190 632,705 622,705" fill={accent} />
          {/* Recessed architectural door panels */}
          <polygon points="648,242 722,276 722,452 648,430" fill="#141c29" stroke="#334155" strokeWidth="2" />
          <polygon points="648,472 722,494 722,684 648,660" fill="#141c29" stroke="#334155" strokeWidth="2" />
          {/* Brass doorknob glinting in the golden light */}
          <circle cx="716" cy="500" r="8" fill={accent} />
        </g>

        {/* Small contemplative silhouette paused on the threshold facing the light */}
        <g transform="translate(465 616)">
          <circle cx="0" cy="-16" r="11" fill="#0f172a" />
          <path d="M -13 0 L 13 0 L 17 58 L -17 58 Z" fill="#0f172a" />
          <line x1="-6" y1="58" x2="-9" y2="92" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <line x1="6" y1="58" x2="10" y2="92" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          {/* Long dark shadow cast behind the figure across the sunlit floor */}
          <polygon points="-14,92 16,92 -90,260 -160,260" fill="#0f172a" opacity="0.52" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   109. THE BUSINESS ORCHESTRA
   Grand concert-hall editorial in oxblood velvet, cream & brass: a conductor
   leading an orchestra whose instruments are ledger-cellos, megaphone-horns,
   laptop-harps, and blueprint-violins.
============================================================================ */
const TheBusinessOrchestra: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#3c1420';
  const brass = content.accentColor || '#e2b04a';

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
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {/* Concert hall velvet drapes & warm spotlight arch */}
        <ellipse cx="500" cy="480" rx="440" ry="380" fill="#591e2e" opacity="0.6" />
        <path d="M 110 880 A 390 390 0 0 1 890 880" fill="none" stroke={brass} strokeWidth="3" opacity="0.45" />

        {/* Curved Warm Cream Concert Stage Tiers */}
        <ellipse cx="500" cy="645" rx="420" ry="155" fill="#d9c6a5" stroke="#1c1917" strokeWidth="3" />
        <ellipse cx="500" cy="705" rx="340" ry="125" fill="#eadcc4" stroke="#1c1917" strokeWidth="3" />
        <ellipse cx="500" cy="775" rx="235" ry="92" fill="#f7eedd" stroke="#1c1917" strokeWidth="3" />

        {/* Flowing golden musical staff ribbons & subtle business-note motifs in air */}
        <g fill="none" stroke={brass} strokeOpacity="0.62">
          <path d="M 135 285 Q 325 185 505 265 T 875 235" strokeWidth="2.5" />
          <path d="M 135 303 Q 325 203 505 283 T 875 253" strokeWidth="2.5" />
          <path d="M 135 321 Q 325 221 505 301 T 875 271" strokeWidth="2.5" />
        </g>
        {/* Musical notes shaped like coins, checkmarks & eighth notes */}
        {[
          { x: 245, y: 248 },
          { x: 375, y: 218 },
          { x: 645, y: 282 },
          { x: 775, y: 242 },
        ].map((n, i) => (
          <g key={i} transform={`translate(${n.x} ${n.y})`}>
            <ellipse cx="0" cy="0" rx="11" ry="8" fill={brass} transform="rotate(-18)" />
            <line x1="9" y1="-2" x2="9" y2="-46" stroke={brass} strokeWidth="3.5" />
            <path d="M 9 -46 Q 28 -42 26 -24" fill="none" stroke={brass} strokeWidth="4" />
          </g>
        ))}

        {/* ORCHESTRA MUSICIANS PLAYING SURREAL BUSINESS INSTRUMENTS */}
        {/* Musician 1 (Far Left): Giant Ledger-Book Cello */}
        <g transform="translate(215 535)">
          <circle cx="-12" cy="-58" r="14" fill="#e5b190" stroke="#1c1917" strokeWidth="2" />
          <path d="M -28 -42 L 6 -42 L 14 28 L -34 28 Z" fill="#18181b" />
          {/* Surreal Ledger-Cello Instrument */}
          <rect x="4" y="-36" width="54" height="74" rx="8" fill="#b45309" stroke="#1c1917" strokeWidth="2.8" />
          <rect x="14" y="-26" width="34" height="54" fill="#fffdf8" />
          <line x1="31" y1="-64" x2="31" y2="54" stroke="#1c1917" strokeWidth="4" />
          {/* Bow crossing ledger strings */}
          <line x1="-22" y1="8" x2="78" y2="-16" stroke={brass} strokeWidth="3.5" />
        </g>

        {/* Musician 2 (Mid-Left): Blueprint-Scroll Violin */}
        <g transform="translate(362 470)">
          <circle cx="0" cy="-55" r="14" fill="#e5b190" stroke="#1c1917" strokeWidth="2" />
          <path d="M -18 -38 L 18 -38 L 22 25 L -22 25 Z" fill="#18181b" />
          {/* Blueprint tube violin */}
          <rect x="-10" y="-32" width="66" height="18" rx="7" transform="rotate(-14 22 -23)" fill="#2563eb" stroke="#1c1917" strokeWidth="2.5" />
          <line x1="20" y1="-56" x2="48" y2="12" stroke={brass} strokeWidth="3" />
        </g>

        {/* Musician 3 (Center-Back): Laptop-Harp with glowing golden strings */}
        <g transform="translate(500 445)">
          <circle cx="0" cy="-58" r="14" fill="#e5b190" stroke="#1c1917" strokeWidth="2" />
          <path d="M -18 -40 L 18 -40 L 22 24 L -22 24 Z" fill="#18181b" />
          {/* Golden Harp Frame shaped like open laptop arc */}
          <path d="M 16 26 L 16 -64 C 52 -64, 72 -38, 72 26 Z" fill="none" stroke={brass} strokeWidth="6" />
          {[28, 38, 48, 58].map(sx => (
            <line key={sx} x1={sx} y1="-52" x2={sx} y2="24" stroke="#fef3c7" strokeWidth="1.8" />
          ))}
        </g>

        {/* Musician 4 (Mid-Right): Brass Megaphone French Horn */}
        <g transform="translate(648 474)">
          <circle cx="0" cy="-54" r="14" fill="#e5b190" stroke="#1c1917" strokeWidth="2" />
          <path d="M -18 -38 L 18 -38 L 22 24 L -22 24 Z" fill="#18181b" />
          {/* Giant brass horn */}
          <polygon points="-14,-24 -68,-48 -68,2 -14,-14" fill={brass} stroke="#1c1917" strokeWidth="2.5" />
          <circle cx="-12" cy="-16" r="14" fill="none" stroke={brass} strokeWidth="5" />
        </g>

        {/* Musician 5 (Far Right): Percussion Stack of Binders & Drafting Gears */}
        <g transform="translate(790 542)">
          <circle cx="10" cy="-58" r="14" fill="#e5b190" stroke="#1c1917" strokeWidth="2" />
          <path d="M -8 -42 L 28 -42 L 32 24 L -12 24 Z" fill="#18181b" />
          {/* Timpani drums styled like red & teal archive binders */}
          <ellipse cx="-32" cy="14" rx="34" ry="14" fill="#fffdf8" stroke="#1c1917" strokeWidth="2.5" />
          <path d="M -66 14 L -56 54 Q -32 68 -8 54 L 2 14 Z" fill="#c84b31" stroke="#1c1917" strokeWidth="2.5" />
          <line x1="-12" y1="-22" x2="-46" y2="10" stroke={brass} strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* FOREGROUND POISED CONDUCTOR ON PODIUM COORDINATING THE ENTIRE OPERATION */}
        <g transform="translate(500 790)">
          {/* Raised Conductor Podium */}
          <rect x="-86" y="42" width="172" height="58" rx="4" fill="#18181b" stroke={brass} strokeWidth="3" />
          <rect x="-66" y="58" width="132" height="26" fill="#2c1018" />

          {/* Conductor Silhouette (Back view in tailored tailcoat) */}
          <circle cx="0" cy="-102" r="22" fill="#18181b" />
          {/* Crisp white shirt collar peek */}
          <rect x="-12" y="-82" width="24" height="8" fill="#ffffff" />
          {/* Tailcoat torso & fluttering coattails */}
          <path d="M -32 -74 L 32 -74 L 38 42 L 6 18 L 0 42 L -6 18 L -38 42 Z" fill="#111113" stroke={brass} strokeWidth="1.5" />
          {/* Left expressive guiding arm raised */}
          <path d="M -30 -66 L -84 -116 L -74 -128 L -18 -74 Z" fill="#111113" />
          {/* Right arm holding luminous brass baton */}
          <path d="M 30 -66 L 86 -112 L 96 -98 L 28 -52 Z" fill="#111113" />
          <line x1="88" y1="-106" x2="152" y2="-168" stroke={brass} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="152" cy="-168" r="5" fill="#fef3c7" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   110. THE UPSIDE-DOWN OFFICE
   Gravity-defying Escher architectural cross-section room where desks, chairs,
   lamps, potted ferns, and employees occupy floor, ceiling, and both walls!
============================================================================ */
const TheUpsideDownOffice: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#264b50';
  const accent = content.accentColor || '#dd6b4d';

  const drawWorkstation = (deskColor: string, shirtColor: string) => (
    <g>
      {/* Desk */}
      <rect x="-95" y="-66" width="190" height="14" rx="2" fill={deskColor} stroke="#18181b" strokeWidth="2.8" />
      <rect x="-84" y="-52" width="12" height="52" fill="#1c1917" />
      <rect x="72" y="-52" width="12" height="52" fill="#1c1917" />
      {/* Laptop & Warm Desk Lamp */}
      <polygon points="-24,-66 36,-66 48,-102 -12,-102" fill="#334155" stroke="#18181b" strokeWidth="2.2" />
      <path d="M -68 -66 L -68 -108 L -42 -118" fill="none" stroke="#18181b" strokeWidth="4" />
      <polygon points="-56,-126 -24,-126 -32,-104 -48,-104" fill="#f3c653" stroke="#18181b" strokeWidth="2.2" />
      {/* Potted Monstera Plant beside desk */}
      <polygon points="108,-36 146,-36 138,0 116,0" fill={accent} stroke="#18181b" strokeWidth="2.2" />
      <ellipse cx="122" cy="-54" rx="14" ry="22" transform="rotate(-18 122 -54)" fill="#2d7a5b" stroke="#18181b" strokeWidth="2" />
      <ellipse cx="138" cy="-50" rx="12" ry="18" transform="rotate(24 138 -50)" fill="#3b9a72" stroke="#18181b" strokeWidth="2" />
      {/* Seated Employee */}
      <g transform="translate(8 -108)">
        <circle cx="0" cy="-22" r="14" fill="#e5b190" stroke="#18181b" strokeWidth="2.2" />
        <path d="M -16 -6 L 16 -6 L 20 42 L -20 42 Z" fill={shirtColor} stroke="#18181b" strokeWidth="2.2" />
      </g>
    </g>
  );

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#f7f1e3"
      dark
      headline={content.headline}
      headlineFont="tpl-font-grotesk"
      headlineAlign="center"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {/* Architectural cutaway room interior */}
        <rect x="92" y="92" width="816" height="816" fill="#f3ecde" stroke="#18181b" strokeWidth="5" />
        {/* Inner perspective chamber frame */}
        <rect x="275" y="275" width="450" height="450" fill="#e3d8c5" stroke="#18181b" strokeWidth="3" />
        <line x1="92" y1="92" x2="275" y2="275" stroke="#18181b" strokeWidth="3" />
        <line x1="908" y1="92" x2="725" y2="275" stroke="#18181b" strokeWidth="3" />
        <line x1="92" y1="908" x2="275" y2="725" stroke="#18181b" strokeWidth="3" />
        <line x1="908" y1="908" x2="725" y2="725" stroke="#18181b" strokeWidth="3" />

        {/* Tinted room surfaces: Floor, Ceiling, Left Wall, Right Wall */}
        <polygon points="92,908 275,725 725,725 908,908" fill="#d9cbb3" opacity="0.7" />
        <polygon points="92,92 275,275 725,275 908,92" fill="#cde0dc" opacity="0.75" />
        <polygon points="92,92 275,275 275,725 92,908" fill="#e9c8b8" opacity="0.65" />
        <polygon points="908,92 725,275 725,725 908,908" fill="#e9dcb8" opacity="0.65" />

        {/* Back wall arched window with surreal tilted clouds */}
        <path d="M 415 565 L 415 410 A 85 85 0 0 1 585 410 L 585 565 Z" fill="#8fb8c9" stroke="#18181b" strokeWidth="3.5" />
        <line x1="500" y1="325" x2="500" y2="565" stroke="#18181b" strokeWidth="3" />
        <line x1="415" y1="455" x2="585" y2="455" stroke="#18181b" strokeWidth="3" />
        {/* Floating loose papers drifting weightlessly in center air */}
        <rect x="355" y="475" width="38" height="48" transform="rotate(-28 374 499)" fill="#ffffff" stroke="#18181b" strokeWidth="2.2" />
        <rect x="605" y="388" width="42" height="32" transform="rotate(22 626 404)" fill="#fef08a" stroke="#18181b" strokeWidth="2.2" />
        <rect x="468" y="615" width="36" height="46" transform="rotate(42 486 638)" fill="#ffffff" stroke="#18181b" strokeWidth="2.2" />

        {/* 1. FLOOR WORKSTATION (Normal upright gravity) */}
        <g transform="translate(485 882)">
          {drawWorkstation('#b45309', '#1e3a8a')}
        </g>

        {/* 2. CEILING WORKSTATION (Completely upside-down 180°!) */}
        <g transform="translate(515 118) rotate(180)">
          {drawWorkstation('#2a7b76', accent)}
        </g>

        {/* 3. LEFT WALL WORKSTATION (Rotated 90° clockwise, standing sideways!) */}
        <g transform="translate(118 490) rotate(90)">
          {drawWorkstation('#7c2d12', '#d97706')}
        </g>

        {/* 4. RIGHT WALL WORKSTATION (Rotated -90°, walking down the opposite wall!) */}
        <g transform="translate(882 510) rotate(-90)">
          {drawWorkstation('#334155', '#0f766e')}
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   BATCH 1 REGISTRY EXPORT (Templates 101–110: Surreal Editorial Illustrations)
============================================================================ */
export const STORYTELLING_BATCH_1: TemplateDefinition[] = [
  {
    id: 'story-101-weight-of-work',
    name: 'The Weight of Work',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'workload', 'paperwork', 'overwhelm'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f2eadc', accentColor: '#c84b31' }),
    fields: buildStoryFields({
      bgSwatches: ['#f2eadc', '#ebe6df', '#e5ece8', '#f5e9e2'],
      accentSwatches: ['#c84b31', '#1d4ed8', '#b45309', '#0f766e'],
    }),
    component: TheWeightOfWork,
  },
  {
    id: 'story-102-endless-staircase',
    name: 'The Endless Staircase',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'escher', 'editorial-illustration', 'text-free', 'inefficiency', 'process'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#eee7db', accentColor: '#c55c3e' }),
    fields: buildStoryFields({
      bgSwatches: ['#eee7db', '#e6ebf0', '#f3ede4', '#e5e9e4'],
      accentSwatches: ['#c55c3e', '#d97706', '#2563eb', '#0f766e'],
    }),
    component: TheEndlessStaircase,
  },
  {
    id: 'story-103-leaking-business',
    name: 'The Leaking Business',
    category: 'Problem vs. solution',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'cashflow', 'revenue', 'leaks'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#e8e6df', accentColor: '#15803d' }),
    fields: buildStoryFields({
      bgSwatches: ['#e8e6df', '#e2e8f0', '#f1ece2', '#e4e7e5'],
      accentSwatches: ['#15803d', '#0f766e', '#d97706', '#b91c1c'],
    }),
    component: TheLeakingBusiness,
  },
  {
    id: 'story-104-giant-clock',
    name: 'The Giant Clock',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'time', 'clockwork', 'operations'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#101622', accentColor: '#d8a547' }),
    fields: buildStoryFields({
      bgSwatches: ['#101622', '#17151c', '#0e1d1c', '#1c1917'],
      accentSwatches: ['#d8a547', '#e07a5f', '#38bdf8', '#a3e635'],
    }),
    component: TheGiantClock,
  },
  {
    id: 'story-105-invisible-wall',
    name: 'The Invisible Wall',
    category: 'Problem vs. solution',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'silos', 'communication', 'departments'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({ bgColor: '#f5efe4', accentColor: '#d97736' }),
    fields: buildStoryFields({
      bgSwatches: ['#f5efe4', '#f4f1ea', '#eef2f5', '#f7ede2'],
      accentSwatches: ['#d97736', '#c84b31', '#7c3aed', '#0f766e'],
    }),
    component: TheInvisibleWall,
  },
  {
    id: 'story-106-growing-shadow',
    name: 'The Growing Shadow',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'complexity', 'founder', 'shadow'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#f4d6b0', accentColor: '#c9623b' }),
    fields: buildStoryFields({
      bgSwatches: ['#f4d6b0', '#f1d5c4', '#e5e0c8', '#d7e3e8'],
      accentSwatches: ['#c9623b', '#9a3412', '#2a6f68', '#334155'],
    }),
    component: TheGrowingShadow,
  },
  {
    id: 'story-107-tangled-thread',
    name: 'The Tangled Thread',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'chaos', 'workflow', 'untangle'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f7f2e7', accentColor: '#d64531' }),
    fields: buildStoryFields({
      bgSwatches: ['#f7f2e7', '#f0ece1', '#edf2ef', '#f3ebf0'],
      accentSwatches: ['#d64531', '#2563eb', '#0f766e', '#d97706'],
    }),
    component: TheTangledThread,
  },
  {
    id: 'story-108-open-door',
    name: 'The Open Door',
    category: 'Editorial and magazine-style',
    tags: ['surreal', 'magritte', 'editorial-illustration', 'opportunity', 'transformation'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({
      headline: 'Step past the noise.',
      bgColor: '#0f1622',
      accentColor: '#f2b84b',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#0f1622', '#171522', '#131d1b', '#1c1917'],
      accentSwatches: ['#f2b84b', '#f97316', '#38bdf8', '#34d399'],
    }),
    component: TheOpenDoor,
  },
  {
    id: 'story-109-business-orchestra',
    name: 'The Business Orchestra',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'editorial-illustration', 'text-free', 'harmony', 'leadership', 'operations'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#3c1420', accentColor: '#e2b04a' }),
    fields: buildStoryFields({
      bgSwatches: ['#3c1420', '#162133', '#132a24', '#261d19'],
      accentSwatches: ['#e2b04a', '#f4a261', '#38bdf8', '#fb7185'],
    }),
    component: TheBusinessOrchestra,
  },
  {
    id: 'story-110-upside-down-office',
    name: 'The Upside-Down Office',
    category: 'Problem vs. solution',
    tags: ['surreal', 'escher', 'editorial-illustration', 'text-free', 'disorder', 'workplace'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#264b50', accentColor: '#dd6b4d' }),
    fields: buildStoryFields({
      bgSwatches: ['#264b50', '#1f2937', '#4a2530', '#2f3e2e'],
      accentSwatches: ['#dd6b4d', '#e5b244', '#2563eb', '#0f766e'],
    }),
    component: TheUpsideDownOffice,
  },
];
