import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import {
  EditorialArtworkCanvas,
  buildStoryFields,
  storyDefaults,
} from './editorialFrame';

/* ============================================================================
   131. THE LIVING BUILDING
   Wes Anderson / Architectural Digest multi-story building cross-section
   bustling with residents, maintenance techs, property managers, cafe life,
   and color-coded utility conduits weaving cleanly between every floor.
============================================================================ */
const TheLivingBuilding: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f2e8d5';
  const accent = content.accentColor || '#c8553d';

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
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        {/* Soft sunlit morning sky & sidewalk bleed */}
        <rect x="-800" y="-400" width="2600" height="1900" fill={bg} />
        <rect x="-800" y="965" width="2600" height="600" fill="#d8cbb5" />
        <line x1="-800" y1="965" x2="1800" y2="965" stroke="#1c1917" strokeWidth="3" />

        {/* ROOFTOP LEVEL: Solar Panels, Wooden Water Tank & Maintenance Tech */}
        <g>
          {/* Slanted rooftop solar array */}
          <polygon points="215,175 345,140 365,175 215,175" fill="#1e3a8a" stroke="#1c1917" strokeWidth="3" />
          <line x1="255" y1="164" x2="265" y2="175" stroke="#93c5fd" strokeWidth="2.5" />
          <line x1="298" y1="152" x2="310" y2="175" stroke="#93c5fd" strokeWidth="2.5" />
          {/* Rooftop water tank */}
          <rect x="655" y="102" width="96" height="72" rx="4" fill="#9c6b49" stroke="#1c1917" strokeWidth="3" />
          <polygon points="645,102 703,72 761,102" fill="#2c3e50" stroke="#1c1917" strokeWidth="3" />
          {/* Rooftop garden planter & maintenance engineer */}
          <rect x="425" y="146" width="84" height="28" fill={accent} stroke="#1c1917" strokeWidth="2.8" />
          <circle cx="445" cy="134" r="16" fill="#2d7a5b" />
          <circle cx="472" cy="130" r="18" fill="#3a926e" />
          <circle cx="496" cy="136" r="14" fill="#2d7a5b" />
          {/* Maintenance worker inspecting tank */}
          <g transform="translate(592 146)">
            <circle cx="0" cy="-26" r="10" fill="#e5b08a" stroke="#1c1917" strokeWidth="2" />
            <path d="M -12 -28 A 12 10 0 0 1 12 -28 Z" fill="#facc15" stroke="#1c1917" strokeWidth="1.8" />
            <rect x="-10" y="-14" width="20" height="26" fill="#0f766e" stroke="#1c1917" strokeWidth="2" />
            <line x1="-5" y1="12" x2="-6" y2="28" stroke="#1c1917" strokeWidth="4.5" />
            <line x1="5" y1="12" x2="6" y2="28" stroke="#1c1917" strokeWidth="4.5" />
          </g>
        </g>

        {/* MAIN 4-STORY CUTAWAY BUILDING SHELL */}
        <rect x="165" y="175" width="670" height="790" fill="#293545" stroke="#1c1917" strokeWidth="5" />
        {/* Cornice roof molding */}
        <rect x="148" y="168" width="704" height="18" rx="2" fill={accent} stroke="#1c1917" strokeWidth="3.5" />

        {/* FLOOR 3 (TOP RESIDENTIAL PENTHOUSE — Left Living Room + Right Reading Study) */}
        <rect x="188" y="198" width="320" height="165" fill="#fbf5e6" stroke="#1c1917" strokeWidth="2.5" />
        <rect x="520" y="198" width="292" height="165" fill="#e6f0ec" stroke="#1c1917" strokeWidth="2.5" />
        {/* Sofa, warm floor lamp & relaxing resident */}
        <rect x="235" y="314" width="136" height="48" rx="8" fill={accent} stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="295" cy="296" r="12" fill="#e5b08a" stroke="#1c1917" strokeWidth="2" />
        <rect x="415" y="255" width="54" height="108" fill="#cbd5e1" stroke="#1c1917" strokeWidth="2" />
        {/* Bookshelf & architect desk on right */}
        <rect x="698" y="222" width="90" height="140" fill="#8b633e" stroke="#1c1917" strokeWidth="2.5" />
        <rect x="556" y="312" width="102" height="50" fill="#b45309" stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="606" cy="288" r="12" fill="#c68663" stroke="#1c1917" strokeWidth="2" />

        {/* FLOOR 2 (PROPERTY MANAGEMENT OFFICE + PLUMBING/MAINTENANCE SUITE) */}
        <rect x="188" y="378" width="380" height="168" fill="#eef2f6" stroke="#1c1917" strokeWidth="2.5" />
        <rect x="580" y="378" width="232" height="168" fill="#f9eed9" stroke="#1c1917" strokeWidth="2.5" />
        {/* Property manager standing at wall-mounted building schedule board */}
        <rect x="218" y="408" width="128" height="76" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2.5" />
        <line x1="234" y1="432" x2="328" y2="432" stroke={accent} strokeWidth="4" />
        <line x1="234" y1="452" x2="305" y2="452" stroke="#0f766e" strokeWidth="4" />
        <circle cx="388" cy="462" r="13" fill="#e5b08a" stroke="#1c1917" strokeWidth="2" />
        <rect x="376" y="476" width="24" height="44" fill="#1e3a8a" stroke="#1c1917" strokeWidth="2" />
        <line x1="382" y1="520" x2="380" y2="544" stroke="#1c1917" strokeWidth="5" />
        <line x1="394" y1="520" x2="396" y2="544" stroke="#1c1917" strokeWidth="5" />
        {/* Plumber tightening glowing copper riser pipe in right room */}
        <circle cx="676" cy="468" r="13" fill="#c68663" stroke="#1c1917" strokeWidth="2" />
        <rect x="664" y="482" width="24" height="42" fill="#d97706" stroke="#1c1917" strokeWidth="2" />

        {/* FLOOR 1 (GROUND FLOOR CAFE & WELCOMING GRAND LOBBY) */}
        <rect x="188" y="562" width="320" height="175" fill="#fae5d3" stroke="#1c1917" strokeWidth="2.5" />
        <rect x="520" y="562" width="292" height="175" fill="#fbf7ef" stroke="#1c1917" strokeWidth="2.5" />
        {/* Striped Cafe Awning & Espresso Counter */}
        <rect x="215" y="675" width="165" height="60" fill="#78350f" stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="295" cy="650" r="12" fill="#e5b08a" stroke="#1c1917" strokeWidth="2" />
        <rect x="405" y="622" width="76" height="114" rx="38" fill="#8fb8c9" stroke="#1c1917" strokeWidth="2.5" />
        {/* Lobby Concierge Desk & Potted Tree */}
        <rect x="568" y="675" width="128" height="60" fill="#264653" stroke="#1c1917" strokeWidth="2.5" />
        <circle cx="632" cy="650" r="12" fill="#e5b08a" stroke="#1c1917" strokeWidth="2" />
        <polygon points="736,695 776,695 768,735 744,735" fill={accent} stroke="#1c1917" strokeWidth="2" />
        <circle cx="756" cy="662" r="28" fill="#2d7a5b" stroke="#1c1917" strokeWidth="2.2" />

        {/* BASEMENT MECHANICAL & ENERGY CORE */}
        <rect x="188" y="754" width="624" height="190" fill="#334155" stroke="#1c1917" strokeWidth="2.5" />
        {/* Copper Boiler Drum & Glowing Energy Meter Panel */}
        <rect x="242" y="805" width="168" height="135" rx="18" fill="#b45309" stroke="#1c1917" strokeWidth="3.5" />
        <circle cx="326" cy="868" r="28" fill="#fef3c7" stroke="#1c1917" strokeWidth="3" />
        <line x1="326" y1="868" x2="342" y2="852" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        <rect x="535" y="818" width="215" height="118" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
        <circle cx="575" cy="858" r="10" fill="#22c55e" />
        <circle cx="615" cy="858" r="10" fill="#f59e0b" />
        <circle cx="655" cy="858" r="10" fill="#38bdf8" />

        {/* CONTINUOUS COLOR-CODED BUILDING UTILITY CONDUITS WEAVING ALL 4 FLOORS TOGETHER */}
        <path d="M 705 175 L 705 875 L 410 875" fill="none" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
        <path d="M 280 175 L 280 370 L 512 370 L 512 875 L 535 875" fill="none" stroke="#f5b82e" strokeWidth="7" strokeLinecap="round" />
        <path d="M 745 875 L 745 552 L 180 552" fill="none" stroke={accent} strokeWidth="6" strokeDasharray="10 8" />
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   132. A CITY IN YOUR HANDS
   Surreal editorial gouache on serene dusk-teal: two monumental cupped hands
   cradling a glowing miniature city with roads, homes, towers & park.
============================================================================ */
const ACityInYourHands: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#172e38';
  const accent = content.accentColor || '#e9a84c';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf5e8"
      dark
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="s132-halo" cx="50%" cy="44%" r="44%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.42" />
            <stop offset="60%" stopColor={accent} stopOpacity="0.14" />
            <stop offset="100%" stopColor={bg} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <circle cx="500" cy="440" r="420" fill="url(#s132-halo)" />

        {/* Subtle twilight stars & crescent moon above miniature skyline */}
        <path d="M 785 162 A 34 34 0 1 0 825 212 A 26 26 0 1 1 785 162 Z" fill="#fef3c7" opacity="0.88" />
        {[
          [185, 195], [265, 145], [355, 220], [665, 138], [855, 275], [145, 315],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3.5 : 2.2} fill="#fef9c3" opacity="0.75" />
        ))}

        {/* MINIATURE ILLUSTRATED CITY NESTLED ON A VERDANT HILL PLATEAU */}
        <g stroke="#0f172a" strokeWidth="3">
          {/* City Foundation Island */}
          <ellipse cx="500" cy="625" rx="310" ry="72" fill="#3a7d6c" />
          <path d="M 245 615 Q 500 572 755 615" fill="none" stroke="#e5d5bc" strokeWidth="14" strokeLinecap="round" />

          {/* Architectural Skyline: Brownstones, Glass Towers, Water Tower & Domed Civic Hall */}
          {/* Left Residential Rowhouses */}
          <rect x="242" y="485" width="56" height="118" fill="#d96b4d" />
          <polygon points="236,485 270,452 304,485" fill="#7c2d12" />
          <rect x="304" y="445" width="64" height="158" fill="#f3e5c8" />
          {/* Tall Mid-Left Limestone Skyscraper */}
          <rect x="376" y="315" width="84" height="288" fill="#e2e8f0" />
          <rect x="394" y="282" width="48" height="34" fill="#cbd5e1" />
          <line x1="418" y1="240" x2="418" y2="282" stroke="#fef3c7" strokeWidth="4" />
          {/* Center Golden Art-Deco Tower */}
          <rect x="470" y="260" width="96" height="345" fill={accent} />
          <polygon points="484,260 518,205 552,260" fill="#fef3c7" />
          {/* Right Teal Glass Tower & Modernist Terraces */}
          <rect x="576" y="345" width="80" height="258" fill="#2a7b76" />
          <rect x="664" y="458" width="68" height="145" fill="#f5d0a9" />
          <polygon points="658,458 698,425 738,458" fill="#c84b31" />
          {/* Lush Park Trees flanking the boulevard */}
          {[225, 358, 635, 745, 775].map(tx => (
            <circle key={tx} cx={tx} cy="596" r="22" fill="#235c47" />
          ))}
        </g>

        {/* Warm Illuminated Miniature Windows glowing across all buildings */}
        <g fill="#fef08a">
          {[345, 385, 425, 465, 505, 545].map(wy => (
            <React.Fragment key={wy}>
              <rect x="392" y={wy} width="18" height="20" />
              <rect x="424" y={wy} width="18" height="20" />
            </React.Fragment>
          ))}
          {[295, 338, 382, 425, 468, 512, 555].map(wy => (
            <React.Fragment key={`c-${wy}`}>
              <rect x="490" y={wy} width="20" height="22" />
              <rect x="526" y={wy} width="20" height="22" />
            </React.Fragment>
          ))}
          {[378, 422, 466, 510, 554].map(wy => (
            <React.Fragment key={`r-${wy}`}>
              <rect x="594" y={wy} width="18" height="22" />
              <rect x="622" y={wy} width="18" height="22" />
            </React.Fragment>
          ))}
        </g>

        {/* TWO MONUMENTAL CUPPED ILLUSTRATED HANDS GENTLY CRADLING THE ENTIRE CITY */}
        <g stroke="#0f172a" strokeWidth="4.5" strokeLinejoin="round">
          {/* Left Cupped Hand & Sleeve */}
          <path
            d="M -40 865 L 185 735 C 245 702, 335 728, 478 722 C 492 722, 495 678, 445 672 L 265 650 C 205 642, 165 605, 145 555 C 132 522, 92 536, 108 585 L 155 685 L -40 765 Z"
            fill="#e5b08a"
          />
          <polygon points="-120,785 110,700 155,835 -80,945" fill="#c8553d" />

          {/* Right Cupped Hand & Sleeve */}
          <path
            d="M 1040 865 L 815 735 C 755 702, 665 728, 522 722 C 508 722, 505 678, 555 672 L 735 650 C 795 642, 835 605, 855 555 C 868 522, 908 536, 892 585 L 845 685 L 1040 765 Z"
            fill="#c68663"
          />
          <polygon points="1120,785 890,700 845,835 1080,945" fill="#2a7b76" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   133. THE PROPERTY HUNT
   Playful New Yorker ink-and-gouache: a tiny buyer holding a brass magnifying
   glass navigating a giant sea of varied houses, keys & listing cards to spot
   one radiant golden home standing out from the rest.
============================================================================ */
const ThePropertyHunt: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f6f1e6';
  const accent = content.accentColor || '#e2a336';

  const houses = [
    { x: 145, y: 200, w: 120, h: 115, wall: '#d7dde3', roof: '#475569' },
    { x: 325, y: 155, w: 115, h: 140, wall: '#e2d7c5', roof: '#64748b' },
    { x: 525, y: 175, w: 135, h: 110, wall: '#d7dde3', roof: '#334155' },
    { x: 755, y: 190, w: 125, h: 135, wall: '#e5ddd0', roof: '#475569' },
    { x: 115, y: 425, w: 130, h: 135, wall: '#e2d7c5', roof: '#334155' },
    { x: 315, y: 405, w: 110, h: 120, wall: '#d8e0dc', roof: '#475569' },
    { x: 735, y: 425, w: 140, h: 130, wall: '#d7dde3', roof: '#334155' },
    { x: 155, y: 715, w: 135, h: 125, wall: '#d8e0dc', roof: '#475569' },
    { x: 715, y: 725, w: 135, h: 120, wall: '#e2d7c5', roof: '#475569' },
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
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Sea of Muted Architectural Houses Surrounding the Search */}
        {houses.map((h, i) => (
          <g key={i} transform={`translate(${h.x} ${h.y})`} opacity="0.88">
            <rect width={h.w} height={h.h} fill={h.wall} stroke="#1c1917" strokeWidth="3" />
            <polygon points={`-10,0 ${h.w / 2},-52 ${h.w + 10},0`} fill={h.roof} stroke="#1c1917" strokeWidth="3" />
            <rect x={h.w * 0.18} y={h.h * 0.22} width="22" height="26" fill="#94a3b8" stroke="#1c1917" strokeWidth="2" />
            <rect x={h.w * 0.62} y={h.h * 0.22} width="22" height="26" fill="#94a3b8" stroke="#1c1917" strokeWidth="2" />
            <rect x={h.w * 0.4} y={h.h * 0.58} width="24" height={h.h * 0.42} fill="#475569" stroke="#1c1917" strokeWidth="2" />
          </g>
        ))}

        {/* Scattered Oversized Skeleton Keys & Listing Slips floating through the maze */}
        <g transform="translate(625 320) rotate(-32)" stroke="#1c1917" strokeWidth="3">
          <circle cx="0" cy="0" r="24" fill="none" stroke="#9ca3af" strokeWidth="9" />
          <line x1="24" y1="0" x2="96" y2="0" stroke="#9ca3af" strokeWidth="9" strokeLinecap="round" />
          <line x1="74" y1="0" x2="74" y2="20" stroke="#9ca3af" strokeWidth="8" />
          <line x1="90" y1="0" x2="90" y2="16" stroke="#9ca3af" strokeWidth="8" />
        </g>

        {/* THE ONE RADIANT GOLDEN DREAM HOME STANDING OUT IN CENTER */}
        <g transform="translate(525 460)">
          {/* Warm golden beacon halo */}
          <circle cx="72" cy="52" r="145" fill={accent} opacity="0.24" />
          <rect width="144" height="132" fill="#fffaf0" stroke="#1c1917" strokeWidth="4" />
          <polygon points="-16,0 72,-68 160,0" fill="#c84b31" stroke="#1c1917" strokeWidth="4" />
          {/* Warm glowing sunlit windows */}
          <rect x="22" y="26" width="32" height="36" fill={accent} stroke="#1c1917" strokeWidth="2.8" />
          <rect x="90" y="26" width="32" height="36" fill={accent} stroke="#1c1917" strokeWidth="2.8" />
          <path d="M 54 132 L 54 84 A 18 18 0 0 1 90 84 L 90 132 Z" fill="#0f766e" stroke="#1c1917" strokeWidth="2.8" />
        </g>

        {/* CURIOUS BUYER WITH OVERSIZED BRASS MAGNIFYING GLASS SPOTTING THE PERFECT HOME */}
        <g transform="translate(415 765)">
          <ellipse cx="0" cy="108" rx="46" ry="12" fill="#1c1917" opacity="0.16" />
          <line x1="-14" y1="24" x2="-24" y2="104" stroke="#1e293b" strokeWidth="14" strokeLinecap="round" />
          <line x1="14" y1="24" x2="26" y2="104" stroke="#1e293b" strokeWidth="14" strokeLinecap="round" />
          {/* Vibrant scarlet coat */}
          <path d="M -36 -66 L 36 -66 L 46 32 L -46 32 Z" fill="#c84b31" stroke="#1c1917" strokeWidth="3.8" />
          <circle cx="0" cy="-98" r="28" fill="#e5b08a" stroke="#1c1917" strokeWidth="3.8" />
          <path d="M -28 -104 C -26 -136, 28 -136, 28 -104 C 14 -114, -14 -114, -28 -104 Z" fill="#1c1917" />
          {/* Arm raising oversized brass magnifying glass squarely onto the golden home */}
          <line x1="28" y1="-46" x2="96" y2="-112" stroke="#c84b31" strokeWidth="18" strokeLinecap="round" />
          <line x1="92" y1="-112" x2="132" y2="-152" stroke="#78350f" strokeWidth="16" strokeLinecap="round" />
          <circle cx="182" cy="-215" r="88" fill="#fef08a" fillOpacity="0.22" stroke="#b45309" strokeWidth="12" />
          <path d="M 135 -252 A 64 64 0 0 1 198 -278" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.72" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   134. THE HIDDEN CONSTRUCTION COST
   Dramatic ground-cutaway editorial: neat sunlit build above grass vs. deep
   subterranean excavation packed with buried invoices, change orders & delays.
============================================================================ */
const TheHiddenConstructionCost: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#d7e6ec';
  const accent = content.accentColor || '#c84b31';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-oswald"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        {/* Crisp Daylight Sky above ground */}
        <rect x="-800" y="-400" width="2600" height="825" fill={bg} />

        {/* TOP 35%: Tidy Sunlit Construction Site above grass */}
        <rect x="-800" y="395" width="2600" height="32" fill="#4f8564" stroke="#1c1917" strokeWidth="3" />
        {/* Neat Timber-Framed House & Yellow Crane */}
        <g stroke="#1c1917" strokeWidth="3.2">
          <rect x="345" y="235" width="295" height="162" fill="#f7eedd" />
          <polygon points="325,235 492,135 660,235" fill="#d9a441" />
          {/* Timber framing studs visible */}
          <rect x="385" y="275" width="54" height="62" fill="#8fb8c9" />
          <rect x="545" y="275" width="54" height="62" fill="#8fb8c9" />
          <rect x="466" y="315" width="52" height="82" fill="#78350f" />
          {/* Yellow mini crane beside house */}
          <rect x="720" y="135" width="18" height="260" fill="#eab308" />
          <polygon points="590,145 845,120 845,138 590,162" fill="#eab308" />
        </g>

        {/* BOTTOM 65%: DEEP SUBTERRANEAN SOIL CUTAWAY REVEALING HIDDEN COST LAYERS */}
        <rect x="-800" y="425" width="2600" height="240" fill="#7c5236" />
        <rect x="-800" y="665" width="2600" height="240" fill="#593824" />
        <rect x="-800" y="905" width="2600" height="500" fill="#3a2316" />

        {/* Deep Concrete Excavation Pit Cutaway directly beneath the house */}
        <polygon points="215,425 785,425 845,1035 155,1035" fill="#231610" stroke="#1c1917" strokeWidth="4" />

        {/* BURIED LAYER 1: Change Orders & Red-Stamped Overdue Invoices */}
        <g transform="translate(260 470) rotate(-7)">
          <rect width="195" height="128" rx="3" fill="#fffdf8" stroke="#1c1917" strokeWidth="3.5" />
          <line x1="22" y1="32" x2="170" y2="32" stroke="#9ca3af" strokeWidth="6" />
          <line x1="22" y1="56" x2="142" y2="56" stroke="#9ca3af" strokeWidth="6" />
          <rect x="26" y="78" width="128" height="32" fill="none" stroke={accent} strokeWidth="4.5" />
          <text x="90" y="100" textAnchor="middle" fill={accent} fontSize="20" fontWeight="900">CHANGE ORDER</text>
        </g>

        <g transform="translate(525 465) rotate(8)">
          <rect width="205" height="135" rx="3" fill="#fef3c7" stroke="#1c1917" strokeWidth="3.5" />
          <text x="102" y="54" textAnchor="middle" fill={accent} fontSize="34" fontWeight="900">$$$ +42%</text>
          <line x1="24" y1="78" x2="180" y2="78" stroke="#1c1917" strokeWidth="4" opacity="0.45" />
          <line x1="24" y1="102" x2="148" y2="102" stroke="#1c1917" strokeWidth="4" opacity="0.45" />
        </g>

        {/* BURIED LAYER 2: Broken Pipes, Wasted Steel Rebar & Delay Hourglass */}
        <g stroke="#1c1917" strokeWidth="3.5">
          {/* Fractured leaking blue utility pipe */}
          <rect x="205" y="675" width="215" height="34" fill="#64748b" />
          <rect x="468" y="692" width="195" height="34" fill="#64748b" />
          {/* Bursting water/gold coin leak between broken pipe ends */}
          <path d="M 422 705 Q 445 765 435 815" fill="none" stroke="#38bdf8" strokeWidth="12" strokeLinecap="round" />
          <circle cx="448" cy="790" r="14" fill="#eab308" />
          <circle cx="482" cy="825" r="14" fill="#eab308" />
          {/* Buried Hourglass representing schedule delays */}
          <g transform="translate(700 725) rotate(14)">
            <rect x="-42" y="-58" width="84" height="12" fill="#d9a441" />
            <rect x="-42" y="46" width="84" height="12" fill="#d9a441" />
            <polygon points="-34,-46 34,-46 0,0" fill="#e0f2fe" />
            <polygon points="-34,46 34,46 0,0" fill="#f59e0b" />
          </g>
        </g>

        {/* BURIED LAYER 3: Deep Pile of Wasted Concrete Blocks, Red Invoices & Coins */}
        <g transform="translate(235 855) rotate(-5)">
          <rect width="165" height="115" fill={accent} stroke="#1c1917" strokeWidth="3.5" />
          <text x="82" y="68" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">REWORK</text>
        </g>
        <g transform="translate(465 865) rotate(6)">
          <rect width="185" height="115" fill="#475569" stroke="#1c1917" strokeWidth="3.5" />
          <line x1="20" y1="35" x2="165" y2="95" stroke="#eab308" strokeWidth="6" />
          <line x1="165" y1="35" x2="20" y2="95" stroke="#eab308" strokeWidth="6" />
        </g>
        <circle cx="715" cy="925" r="32" fill="#eab308" stroke="#1c1917" strokeWidth="3.5" />
        <text x="715" y="936" textAnchor="middle" fill="#1c1917" fontSize="34" fontWeight="900">$</text>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   135. FROM DRAWING TO SKYLINE
   Architectural blueprint-to-reality gradient: crisp white drafting pencil
   wireframes on deep blueprint cobalt seamlessly transforming across the canvas
   into sunlit 3D limestone & glass urban towers against a golden dusk sky.
============================================================================ */
const FromDrawingToSkyline: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#153666';
  const accent = content.accentColor || '#e8a246';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf5e8"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="s135-sky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={bg} />
            <stop offset="44%" stopColor="#1e4980" />
            <stop offset="68%" stopColor="#d9895b" />
            <stop offset="100%" stopColor="#f5c678" />
          </linearGradient>
          <linearGradient id="s135-gridFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
            <stop offset="52%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="68%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#s135-sky)" />

        {/* Architectural Drafting Grid fading smoothly out toward the sunlit right skyline */}
        <g stroke="url(#s135-gridFade)" strokeWidth="1.5">
          {Array.from({ length: 24 }, (_, i) => (
            <line key={`v${i}`} x1={i * 52} y1="0" x2={i * 52} y2="900" />
          ))}
          {Array.from({ length: 18 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 52} x2="1100" y2={i * 52} />
          ))}
        </g>

        {/* Sun disc rising behind completed golden skyline on far right */}
        <circle cx="1365" cy="245" r="108" fill="#fff7dc" opacity="0.88" />

        {/* LEFT HALF: Pure White Architectural Pencil & Blueprint Wireframes */}
        <g fill="none" stroke="#dbeafe" strokeWidth="2.8">
          {/* Wireframe Tower 1 */}
          <rect x="95" y="425" width="135" height="365" />
          <line x1="95" y1="425" x2="230" y2="790" strokeOpacity="0.35" strokeDasharray="6 6" />
          {[475, 525, 575, 625, 675, 725].map(y => (
            <line key={y} x1="95" y1={y} x2="230" y2={y} strokeOpacity="0.6" />
          ))}
          {/* Wireframe Tower 2 with compass arc & dimension callout lines */}
          <rect x="268" y="255" width="165" height="535" />
          <path d="M 268 255 A 82 82 0 0 1 433 255" />
          <line x1="350" y1="125" x2="350" y2="790" strokeDasharray="8 8" strokeOpacity="0.5" />
          <circle cx="350" cy="255" r="115" strokeDasharray="6 8" strokeOpacity="0.4" />
          {/* Wireframe Tower 3 (Transitional — half blueprint, half rendered!) */}
          <rect x="480" y="335" width="155" height="455" />
          <polygon points="635,335 705,375 705,790 635,790" fill="#2b5f8c" fillOpacity="0.55" />
        </g>

        {/* CENTER TRANSITION: Isometric Building half-wireframe / half sunlit stone & glass! */}
        <g stroke="#1c1917" strokeWidth="3">
          <rect x="745" y="220" width="145" height="570" fill="#f3e6cf" />
          <polygon points="890,220 960,262 960,790 890,790" fill="#c79e6b" />
          {/* Unfinished drafting lines sticking out above roof edge */}
          <line x1="745" y1="165" x2="745" y2="220" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="6 5" />
          <line x1="890" y1="165" x2="890" y2="220" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="6 5" />
          <line x1="720" y1="190" x2="925" y2="190" stroke="#ffffff" strokeWidth="2" />
        </g>

        {/* RIGHT HALF: Fully Rendered 3D Sunlit Limestone, Terracotta & Glass Urban Skyline */}
        <g stroke="#1c1917" strokeWidth="3">
          {/* Sleek Teal Glass High-Rise */}
          <rect x="1005" y="175" width="155" height="615" fill="#236477" />
          <polygon points="1160,175 1225,215 1225,790 1160,790" fill="#174452" />
          {/* Warm Terracotta Stepped Architectural Tower */}
          <rect x="1255" y="295" width="145" height="495" fill="#d4623e" />
          <polygon points="1400,295 1455,332 1455,790 1400,790" fill="#9c3f24" />
          {/* Modernist Cream Pavilion Foreground */}
          <rect x="1470" y="425" width="115" height="365" fill="#fbf4e6" />
        </g>

        {/* Warm Sunlit Reflections & Emerald Rooftop Trees on Completed Right Skyline */}
        <g fill="#fef3c7" opacity="0.85">
          {[225, 285, 345, 405, 465, 525, 585, 645].map(wy => (
            <React.Fragment key={wy}>
              <rect x="1028" y={wy} width="44" height="34" />
              <rect x="1092" y={wy} width="44" height="34" />
            </React.Fragment>
          ))}
        </g>
        <g fill="#2d7a5b" stroke="#1c1917" strokeWidth="2.5">
          <circle cx="805" cy="765" r="32" />
          <circle cx="965" cy="772" r="26" />
          <circle cx="1235" cy="768" r="30" />
          <circle cx="1465" cy="772" r="28" />
        </g>

        {/* Continuous Street Horizon Baseline */}
        <rect x="0" y="790" width="1600" height="110" fill="#1a2636" />
        <line x1="0" y1="790" x2="1600" y2="790" stroke={accent} strokeWidth="4" />
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   136. THE CONSTRUCTION SYMPHONY
   Energetic mid-century editorial mural: twin golden tower cranes curving in
   graceful rhythm over rising steel framing, trucks & coordinated craftspeople.
============================================================================ */
const TheConstructionSymphony: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#e9eff1';
  const accent = content.accentColor || '#e09f24';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c242b"
      headline={content.headline}
      headlineFont="tpl-font-oswald"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1600" height="900" fill={bg} />
        {/* Warm sunrise sun arc behind steel choreography */}
        <circle cx="800" cy="760" r="460" fill="#f7e8cc" opacity="0.65" />

        {/* Graceful musical-arc trajectory lines showing synchronized crane & site choreography */}
        <path d="M 180 280 Q 800 45 1420 260" fill="none" stroke="#c84b31" strokeWidth="3.5" strokeDasharray="12 10" opacity="0.55" />

        {/* TWIN SOARING GOLDEN TOWER CRANES FRAMING THE SYMPHONY */}
        <g stroke="#1c242b" strokeWidth="3.5">
          {/* Left Tower Crane */}
          <rect x="215" y="185" width="38" height="585" fill={accent} />
          <polygon points="85,185 735,155 735,185 85,212" fill={accent} />
          <rect x="95" y="195" width="68" height="44" fill="#334155" />
          <line x1="655" y1="185" x2="655" y2="335" stroke="#1c242b" strokeWidth="4" />
          {/* Hoisted steel I-beam mid-air */}
          <rect x="565" y="335" width="180" height="24" fill="#c84b31" />

          {/* Right Tower Crane */}
          <rect x="1345" y="215" width="38" height="555" fill={accent} />
          <polygon points="875,215 1515,188 1515,215 875,242" fill={accent} />
          <rect x="1435" y="222" width="68" height="44" fill="#334155" />
          <line x1="965" y1="240" x2="965" y2="375" stroke="#1c242b" strokeWidth="4" />
          {/* Hoisted glazed curtain-wall glass panel */}
          <rect x="915" y="375" width="102" height="82" fill="#7dd3fc" />
        </g>

        {/* RISING SYMMETRICAL ARCHITECTURAL STEEL & CONCRETE STRUCTURE AT CENTER */}
        <g stroke="#1c242b" strokeWidth="3.5">
          {/* Steel Structural Grid Columns & Floor Slabs */}
          {[465, 635, 800, 965, 1135].map(cx => (
            <rect key={cx} x={cx - 10} y="375" width="20" height="395" fill="#2c3e50" />
          ))}
          {[415, 535, 655].map(fy => (
            <rect key={fy} x="445" y={fy} width="710" height="24" fill="#3a5268" />
          ))}
          {/* Installed warm facade bays */}
          <rect x="475" y="559" width="150" height="96" fill="#fbf5e6" />
          <rect x="645" y="559" width="145" height="96" fill="#7dd3fc" />
          <rect x="810" y="559" width="145" height="96" fill="#fbf5e6" />
          <rect x="975" y="559" width="150" height="96" fill="#d96b4d" />
          <rect x="645" y="439" width="145" height="96" fill="#fbf5e6" />
        </g>

        {/* Ground Worksite Apron + Coordinated Concrete Mixer & Flatbed Delivery */}
        <rect y="770" width="1600" height="130" fill="#334155" />
        <line x1="0" y1="770" x2="1600" y2="770" stroke="#1c242b" strokeWidth="4" />

        {/* Stylized Editorial Concrete Mixer Truck (Lower Left) */}
        <g transform="translate(310 725)" stroke="#1c242b" strokeWidth="3">
          <ellipse cx="0" cy="-14" rx="68" ry="42" transform="rotate(-14)" fill="#fbf5e6" />
          <line x1="-35" y1="-44" x2="12" y2="20" stroke="#c84b31" strokeWidth="14" />
          <rect x="58" y="-34" width="58" height="62" rx="6" fill={accent} />
          <rect x="76" y="-22" width="30" height="24" fill="#bae6fd" />
          <circle cx="-32" cy="42" r="20" fill="#18181b" />
          <circle cx="84" cy="42" r="20" fill="#18181b" />
        </g>

        {/* 5 Miniature Coordinated Craftspeople in Hard Hats on Beams & Ground */}
        {[
          { x: 525, y: 412, vest: '#f97316' },
          { x: 882, y: 532, vest: '#eab308' },
          { x: 1055, y: 412, vest: '#f97316' },
          { x: 725, y: 766, vest: '#eab308' },
          { x: 1225, y: 766, vest: '#f97316' },
        ].map((w, i) => (
          <g key={i} transform={`translate(${w.x} ${w.y})`}>
            <circle cx="0" cy="-42" r="10" fill="#e5b08a" stroke="#1c242b" strokeWidth="2" />
            <path d="M -12 -45 A 12 10 0 0 1 12 -45 Z" fill="#facc15" stroke="#1c242b" strokeWidth="2" />
            <rect x="-10" y="-30" width="20" height="24" fill={w.vest} stroke="#1c242b" strokeWidth="2" />
            <line x1="-5" y1="-6" x2="-7" y2="10" stroke="#1c242b" strokeWidth="4.5" />
            <line x1="5" y1="-6" x2="7" y2="10" stroke="#1c242b" strokeWidth="4.5" />
          </g>
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   137. THE PAPERWORK HOUSE
   Clever New Yorker surrealist illustration: a charming pitched-roof house built
   entirely out of oversized contracts, inspection reports, red-lined estimates,
   signature lines, paperclip hinges & a rolled-blueprint chimney!
============================================================================ */
const ThePaperworkHouse: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#e5eae6';
  const accent = content.accentColor || '#c84b31';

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
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <filter id="s137-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="12" dy="16" stdDeviation="12" floodColor="#1c1917" floodOpacity="0.16" />
          </filter>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <rect x="-800" y="815" width="2600" height="600" fill="#cfd8d1" />
        <line x1="-800" y1="815" x2="1800" y2="815" stroke="#1c1917" strokeWidth="2.5" strokeOpacity="0.32" />

        {/* Rolled Blueprint Chimney + Floating Paper Airplane Puffs of Smoke */}
        <g transform="translate(650 225)">
          <rect x="0" y="0" width="66" height="165" rx="8" fill="#1d4ed8" stroke="#1c1917" strokeWidth="3.5" />
          <ellipse cx="33" cy="0" rx="33" ry="11" fill="#dbeafe" stroke="#1c1917" strokeWidth="3" />
          {/* Little paper airplanes drifting upward like chimney smoke */}
          <polygon points="40,-35 88,-62 56,-25" fill="#fffdf8" stroke="#1c1917" strokeWidth="2.5" />
          <polygon points="98,-95 154,-128 118,-82" fill="#fef3c7" stroke="#1c1917" strokeWidth="2.5" />
        </g>

        {/* HOUSE CONSTRUCTED ENTIRELY OF CONTRACTS, INSPECTION FORMS & ESTIMATES */}
        <g filter="url(#s137-shadow)">
          {/* Main House Walls built from two giant overlapping legal contract sheets */}
          <rect x="235" y="425" width="530" height="390" fill="#fffdf8" stroke="#1c1917" strokeWidth="4" />
          {/* Subtle legal form paragraph lines across the entire facade */}
          <g stroke="#9ca3af" strokeWidth="3" opacity="0.55">
            {[468, 494, 520, 546, 572, 598, 624, 650, 676, 702, 728, 754].map(ly => (
              <React.Fragment key={ly}>
                <line x1="268" y1={ly} x2="455" y2={ly} />
                <line x1="545" y1={ly} x2="732" y2={ly} />
              </React.Fragment>
            ))}
          </g>

          {/* Giant Folded Manila-Folder & Red-Lined Estimate Pitched Roof */}
          <polygon points="168,442 500,192 832,442" fill="#ebd2a0" stroke="#1c1917" strokeWidth="4.5" strokeLinejoin="round" />
          <line x1="255" y1="382" x2="745" y2="382" stroke="#1c1917" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.45" />
          <line x1="335" y1="322" x2="665" y2="322" stroke={accent} strokeWidth="3.5" opacity="0.7" />
          {/* Oversized Silver Paperclip Clamping the Roof Ridge Together! */}
          <path d="M 480 245 L 480 158 A 20 20 0 0 1 520 158 L 520 262 A 12 12 0 0 1 496 262 L 496 172" fill="none" stroke="#475569" strokeWidth="7" strokeLinecap="round" />

          {/* Left Window: Stamped Inspection Report Box */}
          <g transform="translate(278 485)">
            <rect width="128" height="118" fill="#e0f2fe" stroke="#1c1917" strokeWidth="3.5" />
            <line x1="64" y1="0" x2="64" y2="118" stroke="#1c1917" strokeWidth="3" />
            <line x1="0" y1="59" x2="128" y2="59" stroke="#1c1917" strokeWidth="3" />
            {/* Tiny red approved stamp in window corner */}
            <circle cx="96" cy="88" r="18" fill="none" stroke={accent} strokeWidth="3.5" />
          </g>

          {/* Right Window: Checkboxed Estimate Grid */}
          <g transform="translate(594 485)">
            <rect width="128" height="118" fill="#fef3c7" stroke="#1c1917" strokeWidth="3.5" />
            <line x1="64" y1="0" x2="64" y2="118" stroke="#1c1917" strokeWidth="3" />
            <line x1="0" y1="59" x2="128" y2="59" stroke="#1c1917" strokeWidth="3" />
            <polyline points="20,30 30,40 46,20" fill="none" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
            <polyline points="82,30 92,40 108,20" fill="none" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          {/* Front Door: Crisp Vertical Signed Deed with Ink Signature & Brass Key */}
          <g transform="translate(442 628)">
            <rect width="116" height="187" fill={accent} stroke="#1c1917" strokeWidth="4" />
            <rect x="16" y="22" width="84" height="112" fill="#fffdf8" stroke="#1c1917" strokeWidth="2.5" />
            {/* Expressive handwritten ink signature across the door panel */}
            <path d="M 28 102 C 42 74, 52 114, 68 84 C 76 72, 82 106, 92 94" fill="none" stroke="#1d4ed8" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="24" y1="112" x2="92" y2="112" stroke="#1c1917" strokeWidth="2" />
            {/* Brass doorknob */}
            <circle cx="96" cy="158" r="8" fill="#f5b82e" stroke="#1c1917" strokeWidth="2.5" />
          </g>

          {/* Sticky-Note Yellow Flag Mailbox beside front walk */}
          <g transform="translate(808 692)">
            <rect x="18" y="45" width="12" height="78" fill="#475569" stroke="#1c1917" strokeWidth="2.5" />
            <rect x="0" y="0" width="68" height="48" rx="4" fill="#fde047" stroke="#1c1917" strokeWidth="3" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   138. THE NEIGHBORHOOD STORY
   Warm Monocle/European editorial oblique streetscape featuring colorful corner
   cafe, terracotta rowhouses, modern glass loft, leafy roundabout & pedestrians.
============================================================================ */
const TheNeighborhoodStory: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f7efe1';
  const accent = content.accentColor || '#d15a3b';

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
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        {/* Warm sunlit sky */}
        <rect width="1200" height="760" fill={bg} />
        <circle cx="1015" cy="128" r="68" fill="#f9d88c" opacity="0.72" />

        {/* Background Green Park Hills */}
        <path d="M 0 380 Q 320 315 620 365 T 1200 330 L 1200 540 L 0 540 Z" fill="#a8c3ad" />

        {/* VIBRANT ROW OF DIVERSE NEIGHBORHOOD PROPERTIES & LOCAL BUSINESSES */}
        <g stroke="#1c1917" strokeWidth="3">
          {/* 1. Corner Bakery with Red-and-Cream Striped Awning */}
          <rect x="65" y="255" width="185" height="255" fill="#fbf5e6" />
          <rect x="58" y="238" width="199" height="20" fill={accent} />
          <polygon points="55,395 260,395 272,428 43,428" fill={accent} />
          {[78, 122, 166, 210].map(ax => (
            <rect key={ax} x={ax} y="395" width="22" height="33" fill="#fffdf8" stroke="none" />
          ))}
          <rect x="92" y="428" width="66" height="82" fill="#bae6fd" />
          <rect x="174" y="438" width="46" height="72" fill="#78350f" />
          <rect x="95" y="292" width="44" height="58" fill="#8fb8c9" />
          <rect x="168" y="292" width="44" height="58" fill="#8fb8c9" />

          {/* 2. Terracotta Townhouse with Arched Balcony */}
          <rect x="250" y="210" width="165" height="300" fill="#d97757" />
          <polygon points="242,210 332,148 423,210" fill="#2c3e50" />
          <rect x="282" y="252" width="40" height="54" rx="20" fill="#fef3c7" />
          <rect x="342" y="252" width="40" height="54" rx="20" fill="#fef3c7" />
          <rect x="305" y="425" width="54" height="85" rx="27" fill="#1e3a5f" />

          {/* 3. Modernist Timber & Glass Architectural Loft */}
          <rect x="415" y="175" width="195" height="335" fill="#2a5c59" />
          <rect x="440" y="210" width="145" height="92" fill="#d9f0f4" />
          <rect x="440" y="325" width="145" height="86" fill="#fef3c7" />
          <rect x="440" y="432" width="76" height="78" fill="#b45309" />

          {/* 4. Mustard Bookshop & Studio */}
          <rect x="610" y="265" width="175" height="245" fill="#e9bd5c" />
          <rect x="635" y="302" width="48" height="52" fill="#fffdf8" />
          <rect x="708" y="302" width="48" height="52" fill="#fffdf8" />
          <rect x="638" y="418" width="118" height="92" fill="#1e3a5f" />

          {/* 5. Charming Gabled Family Home with Porch (Right) */}
          <rect x="920" y="295" width="215" height="215" fill="#f3e9d8" />
          <polygon points="904,295 1028,205 1152,295" fill="#2f6f5e" />
          <rect x="955" y="345" width="48" height="52" fill="#bae6fd" />
          <rect x="1048" y="345" width="48" height="52" fill="#bae6fd" />
          <rect x="1002" y="432" width="48" height="78" fill={accent} />
        </g>

        {/* Lush Neighborhood Pocket Park & Trees between buildings */}
        <g stroke="#1c1917" strokeWidth="2.8">
          <circle cx="848" cy="415" r="56" fill="#2d7a5b" />
          <rect x="842" y="468" width="14" height="44" fill="#6b4423" />
          <circle cx="48" cy="442" r="44" fill="#3a926e" />
          <circle cx="1158" cy="435" r="48" fill="#2d7a5b" />
        </g>

        {/* Wide Sunlit Sidewalk, Tree-Lined Avenue & Bustling Community Life */}
        <rect y="510" width="1200" height="78" fill="#e6dcc9" stroke="#1c1917" strokeWidth="2.5" />
        <rect y="588" width="1200" height="172" fill="#475569" />
        <line x1="0" y1="672" x2="1200" y2="672" stroke="#f8fafc" strokeWidth="5" strokeDasharray="34 26" opacity="0.65" />

        {/* Friendly Pedestrians, Cyclist & Neighborhood Electric Delivery Van */}
        {/* Pedestrians strolling with coffee */}
        {[175, 222, 685, 985].map((px, i) => (
          <g key={i} transform={`translate(${px} 542)`}>
            <circle cx="0" cy="-36" r="10" fill={i % 2 === 0 ? '#e5b08a' : '#c68663'} stroke="#1c1917" strokeWidth="2" />
            <path d="M -10 -24 L 10 -24 L 12 8 L -12 8 Z" fill={['#c84b31', '#1d4ed8', '#0f766e', '#d97706'][i]} stroke="#1c1917" strokeWidth="2" />
            <line x1="-4" y1="8" x2="-8" y2="28" stroke="#1c1917" strokeWidth="4.5" />
            <line x1="4" y1="8" x2="8" y2="28" stroke="#1c1917" strokeWidth="4.5" />
          </g>
        ))}

        {/* Vintage Mint-Teal Delivery Van cruising down the avenue */}
        <g transform="translate(465 636)" stroke="#1c1917" strokeWidth="3">
          <rect x="-78" y="-36" width="156" height="62" rx="12" fill="#2a9d8f" />
          <rect x="26" y="-26" width="42" height="26" rx="4" fill="#e0f2fe" />
          <circle cx="-44" cy="28" r="16" fill="#18181b" />
          <circle cx="44" cy="28" r="16" fill="#18181b" />
        </g>

        {/* Cyclist pedaling happily on right */}
        <g transform="translate(865 638)" stroke="#1c1917" strokeWidth="3">
          <circle cx="-24" cy="18" r="18" fill="none" />
          <circle cx="28" cy="18" r="18" fill="none" />
          <polyline points="-24,18 2,-6 28,18 -4,18" fill="none" stroke={accent} strokeWidth="3.5" />
          <circle cx="2" cy="-34" r="9" fill="#e5b08a" />
          <line x1="2" y1="-24" x2="12" y2="-4" stroke="#1d4ed8" strokeWidth="8" strokeLinecap="round" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   139. THE UNFINISHED BUILDING
   Crisp architectural editorial: a handsome nearly-completed 5-story building
   stalled in its tracks by ONE glaring missing structural keystone block
   outlined in dashed amber right in the load-bearing heart!
============================================================================ */
const TheUnfinishedBuilding: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#ece7dd';
  const accent = content.accentColor || '#d9532f';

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
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1900" fill={bg} />
        <rect x="-800" y="945" width="2600" height="600" fill="#d8d0c2" />
        <line x1="-800" y1="945" x2="1800" y2="945" stroke="#1c1917" strokeWidth="3" />

        {/* Paused Steel Crane hovering patiently at upper right */}
        <g stroke="#1c1917" strokeWidth="3.5">
          <rect x="815" y="215" width="24" height="730" fill="#eab308" />
          <polygon points="445,215 895,195 895,215 445,235" fill="#eab308" />
          <line x1="505" y1="235" x2="505" y2="335" stroke="#1c1917" strokeWidth="3.5" strokeDasharray="8 6" />
        </g>

        {/* HANDSOME 5-STORY STONE-AND-GLASS BUILDING WITH ONE CRITICAL MISSING CENTRAL PIECE */}
        <g stroke="#1c1917" strokeWidth="3.8">
          {/* Floors 1 & 2 (Completed Solid Stone Base) */}
          <rect x="215" y="685" width="525" height="260" fill="#3a5268" />
          {[255, 365, 555, 655].map(wx => (
            <rect key={wx} x={wx} y="735" width="60" height="82" fill="#e0f2fe" />
          ))}
          <rect x="445" y="810" width="76" height="135" fill="#1e293b" />

          {/* Floor 3 (Left Bay & Right Bay Completed — CENTER BAY COMPLETELY MISSING!) */}
          <rect x="215" y="515" width="175" height="170" fill="#fbf5e6" />
          <rect x="255" y="555" width="88" height="92" fill="#93c5fd" />
          <rect x="565" y="515" width="175" height="170" fill="#fbf5e6" />
          <rect x="605" y="555" width="88" height="92" fill="#93c5fd" />

          {/* GLOWING DASHED VOID FOR THE ONE MISSING STRUCTURAL PIECE */}
          <rect
            x="396"
            y="522"
            width="162"
            height="156"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
            strokeWidth="5"
            strokeDasharray="14 10"
          />
          {/* Subtle architectural crosshair inside missing gap */}
          <line x1="477" y1="565" x2="477" y2="635" stroke={accent} strokeWidth="3.5" />
          <line x1="442" y1="600" x2="512" y2="600" stroke={accent} strokeWidth="3.5" />

          {/* Floors 4 & 5 (Upper Stories Tilted/Paused Precariously Above the Empty Gap!) */}
          <g transform="translate(0 -16) rotate(-2.4 475 430)">
            <rect x="215" y="345" width="525" height="162" fill="#fbf5e6" />
            {[255, 375, 495, 615].map(wx => (
              <rect key={wx} x={wx} y="382" width="78" height="86" fill="#bae6fd" />
            ))}
            <rect x="198" y="328" width="560" height="22" fill={accent} />
          </g>
        </g>

        {/* Two Miniature Architects/Builders on Ground Looking Up & Pointing at the Missing Bay */}
        <g transform="translate(335 902)">
          <circle cx="0" cy="-32" r="11" fill="#e5b08a" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -13 -35 A 13 11 0 0 1 13 -35 Z" fill="#facc15" stroke="#1c1917" strokeWidth="2" />
          <rect x="-11" y="-19" width="22" height="32" fill="#1d4ed8" stroke="#1c1917" strokeWidth="2.2" />
          <line x1="10" y1="-12" x2="36" y2="-38" stroke="#1d4ed8" strokeWidth="6" strokeLinecap="round" />
          <line x1="-5" y1="13" x2="-7" y2="42" stroke="#1c1917" strokeWidth="5.5" />
          <line x1="5" y1="13" x2="8" y2="42" stroke="#1c1917" strokeWidth="5.5" />
        </g>
        <g transform="translate(615 902)">
          <circle cx="0" cy="-32" r="11" fill="#c68663" stroke="#1c1917" strokeWidth="2.2" />
          <rect x="-11" y="-19" width="22" height="32" fill={accent} stroke="#1c1917" strokeWidth="2.2" />
          <line x1="-5" y1="13" x2="-8" y2="42" stroke="#1c1917" strokeWidth="5.5" />
          <line x1="5" y1="13" x2="7" y2="42" stroke="#1c1917" strokeWidth="5.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   140. THE PROPERTY ECOSYSTEM
   Organic sunlit circular landscape connecting homeowners, contractors, banks,
   agents & maintenance along a continuous tree-lined avenue — zero flowcharts!
============================================================================ */
const ThePropertyEcosystem: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f4efe2';
  const accent = content.accentColor || '#2c6e58';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c2426"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1600" height="900" fill={bg} />

        {/* Soft rolling meadow island & tranquil blue pond in heart of ecosystem */}
        <ellipse cx="800" cy="495" rx="685" ry="345" fill="#d7e4d4" />
        <ellipse cx="800" cy="505" rx="225" ry="118" fill="#8bc2cf" stroke="#1c2426" strokeWidth="2.8" />
        {/* Tiny wooden bridge & trees encircling the tranquil central pond */}
        <rect x="745" y="485" width="110" height="24" rx="4" fill="#b08256" stroke="#1c2426" strokeWidth="2.5" />

        {/* CONTINUOUS LOOPING TREE-LINED BOULEVARD CONNECTING ALL 5 PROPERTY ACTORS */}
        <ellipse cx="800" cy="495" rx="525" ry="255" fill="none" stroke="#475569" strokeWidth="44" />
        <ellipse cx="800" cy="495" rx="525" ry="255" fill="none" stroke="#fef3c7" strokeWidth="3.5" strokeDasharray="24 22" />

        {/* 1. TOP CENTER: Classical Stone Financial Institution / Bank */}
        <g transform="translate(800 205)" stroke="#1c2426" strokeWidth="3">
          <rect x="-86" y="-44" width="172" height="92" fill="#fbf5e6" />
          <polygon points="-98,-44 0,-96 98,-44" fill="#2c3e50" />
          {[-58, -20, 18, 56].map(cx => (
            <rect key={cx} x={cx - 7} y="-38" width="14" height="78" fill="#e2d9c8" />
          ))}
          <circle cx="0" cy="-68" r="14" fill="#eab308" />
        </g>

        {/* 2. TOP LEFT: Charming Residential Neighborhood (Owners & Buyers) */}
        <g transform="translate(330 318)" stroke="#1c2426" strokeWidth="3">
          <rect x="-78" y="-36" width="84" height="76" fill="#fffaf0" />
          <polygon points="-88,-36 -36,-78 16,-36" fill="#c8553d" />
          <rect x="14" y="-18" width="72" height="58" fill="#fde68a" />
          <polygon points="6,-18 50,-56 94,-18" fill={accent} />
          <rect x="-48" y="4" width="22" height="36" fill="#78350f" />
        </g>

        {/* 3. TOP RIGHT: Architectural & Contracting Yard with Mini Crane */}
        <g transform="translate(1270 318)" stroke="#1c2426" strokeWidth="3">
          <rect x="-68" y="-42" width="112" height="82" fill="#d97736" />
          <rect x="-46" y="-18" width="68" height="36" fill="#bae6fd" />
          <rect x="52" y="-110" width="12" height="150" fill="#eab308" />
          <polygon points="-15,-105 110,-118 110,-105 -15,-92" fill="#eab308" />
        </g>

        {/* 4. BOTTOM LEFT: Brokerage & Property Agents Storefront with Golden Key Sign */}
        <g transform="translate(385 692)" stroke="#1c2426" strokeWidth="3">
          <rect x="-82" y="-48" width="164" height="92" fill="#1e3a5f" />
          <rect x="-62" y="-26" width="54" height="52" fill="#fef3c7" />
          <rect x="8" y="-26" width="54" height="52" fill="#bae6fd" />
          {/* Oversized golden key hanging sign */}
          <circle cx="-18" cy="-76" r="16" fill="#f5b82e" />
          <line x1="-2" y1="-76" x2="48" y2="-76" stroke="#f5b82e" strokeWidth="8" />
        </g>

        {/* 5. BOTTOM RIGHT: Maintenance & Property Operations Hub + Service Truck */}
        <g transform="translate(1215 692)" stroke="#1c2426" strokeWidth="3">
          <rect x="-76" y="-44" width="152" height="88" fill={accent} />
          <rect x="-54" y="-8" width="64" height="52" fill="#e2e8f0" />
          {/* Friendly bright yellow service van parked right on the loop road */}
          <g transform="translate(55 24)">
            <rect x="-42" y="-24" width="84" height="36" rx="6" fill="#f5b82e" />
            <circle cx="-22" cy="14" r="10" fill="#1c2426" />
            <circle cx="22" cy="14" r="10" fill="#1c2426" />
          </g>
        </g>

        {/* Lush Trees & Warm Human Strollers bringing the entire circular ecosystem alive */}
        {[
          [555, 225], [1045, 225], [225, 495], [1375, 495], [645, 755], [955, 755], [655, 415], [945, 585],
        ].map(([tx, ty], i) => (
          <circle key={i} cx={tx} cy={ty} r={i % 2 === 0 ? 28 : 22} fill={i % 2 === 0 ? accent : '#4d9b77'} stroke="#1c2426" strokeWidth="2.5" />
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   BATCH 4 REGISTRY EXPORT (Templates 131–140: Real Estate & Construction)
============================================================================ */
export const STORYTELLING_BATCH_4: TemplateDefinition[] = [
  {
    id: 'story-131-living-building',
    name: 'The Living Building',
    category: 'Educational and informational',
    tags: ['real-estate', 'construction', 'cutaway', 'editorial-illustration', 'text-free', 'operations'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#f2e8d5', accentColor: '#c8553d' }),
    fields: buildStoryFields({
      bgSwatches: ['#f2e8d5', '#e8eff2', '#edf1eb', '#f3e8e2'],
      accentSwatches: ['#c8553d', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: TheLivingBuilding,
  },
  {
    id: 'story-132-city-in-your-hands',
    name: 'A City in Your Hands',
    category: 'Conceptual illustrations',
    tags: ['real-estate', 'urban', 'editorial-illustration', 'text-free', 'city', 'stewardship'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#172e38', accentColor: '#e9a84c' }),
    fields: buildStoryFields({
      bgSwatches: ['#172e38', '#151b2b', '#1c2422', '#261a24'],
      accentSwatches: ['#e9a84c', '#e07a5f', '#38bdf8', '#34d399'],
    }),
    component: ACityInYourHands,
  },
  {
    id: 'story-133-property-hunt',
    name: 'The Property Hunt',
    category: 'Conceptual illustrations',
    tags: ['real-estate', 'editorial-illustration', 'text-free', 'search', 'housing', 'buyers'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f6f1e6', accentColor: '#e2a336' }),
    fields: buildStoryFields({
      bgSwatches: ['#f6f1e6', '#ebf0ee', '#edf1f6', '#f4ebe4'],
      accentSwatches: ['#e2a336', '#c84b31', '#0f766e', '#2563eb'],
    }),
    component: ThePropertyHunt,
  },
  {
    id: 'story-134-hidden-construction-cost',
    name: 'The Hidden Construction Cost',
    category: 'Problem vs. solution',
    tags: ['construction', 'real-estate', 'editorial-illustration', 'budget', 'excavation', 'change-orders'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({
      headline: 'What sits below the bid.',
      bgColor: '#d7e6ec',
      accentColor: '#c84b31',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#d7e6ec', '#ebe6dc', '#dce6df', '#e5e8f0'],
      accentSwatches: ['#c84b31', '#b91c1c', '#d97706', '#1d4ed8'],
    }),
    component: TheHiddenConstructionCost,
  },
  {
    id: 'story-135-drawing-to-skyline',
    name: 'From Drawing to Skyline',
    category: 'Editorial and magazine-style',
    tags: ['construction', 'architecture', 'real-estate', 'editorial-illustration', 'text-free', 'blueprint'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#153666', accentColor: '#e8a246' }),
    fields: buildStoryFields({
      bgSwatches: ['#153666', '#142947', '#18363a', '#24293b'],
      accentSwatches: ['#e8a246', '#e07a5f', '#38bdf8', '#34d399'],
    }),
    component: FromDrawingToSkyline,
  },
  {
    id: 'story-136-construction-symphony',
    name: 'The Construction Symphony',
    category: 'Conceptual illustrations',
    tags: ['construction', 'editorial-illustration', 'text-free', 'cranes', 'coordination', 'teamwork'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#e9eff1', accentColor: '#e09f24' }),
    fields: buildStoryFields({
      bgSwatches: ['#e9eff1', '#f3ede0', '#eaeef4', '#ecf1eb'],
      accentSwatches: ['#e09f24', '#d97706', '#c84b31', '#2563eb'],
    }),
    component: TheConstructionSymphony,
  },
  {
    id: 'story-137-paperwork-house',
    name: 'The Paperwork House',
    category: 'Problem vs. solution',
    tags: ['real-estate', 'construction', 'editorial-illustration', 'text-free', 'contracts', 'closings'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#e5eae6', accentColor: '#c84b31' }),
    fields: buildStoryFields({
      bgSwatches: ['#e5eae6', '#f2ece1', '#e8edf2', '#f1e8e4'],
      accentSwatches: ['#c84b31', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: ThePaperworkHouse,
  },
  {
    id: 'story-138-neighborhood-story',
    name: 'The Neighborhood Story',
    category: 'Editorial and magazine-style',
    tags: ['real-estate', 'community', 'editorial-illustration', 'text-free', 'streetscape', 'local'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({ bgColor: '#f7efe1', accentColor: '#d15a3b' }),
    fields: buildStoryFields({
      bgSwatches: ['#f7efe1', '#e9f0f2', '#f0f2eb', '#f5eae5'],
      accentSwatches: ['#d15a3b', '#2563eb', '#0f766e', '#b45309'],
    }),
    component: TheNeighborhoodStory,
  },
  {
    id: 'story-139-unfinished-building',
    name: 'The Unfinished Building',
    category: 'Problem vs. solution',
    tags: ['construction', 'real-estate', 'editorial-illustration', 'bottleneck', 'missing-piece', 'delay'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({
      headline: 'One missing piece stalls all.',
      bgColor: '#ece7dd',
      accentColor: '#d9532f',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#ece7dd', '#e7edf2', '#ebf0eb', '#f2e8e2'],
      accentSwatches: ['#d9532f', '#dc2626', '#2563eb', '#0f766e'],
    }),
    component: TheUnfinishedBuilding,
  },
  {
    id: 'story-140-property-ecosystem',
    name: 'The Property Ecosystem',
    category: 'Educational and informational',
    tags: ['real-estate', 'construction', 'editorial-illustration', 'text-free', 'ecosystem', 'network'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#f4efe2', accentColor: '#2c6e58' }),
    fields: buildStoryFields({
      bgSwatches: ['#f4efe2', '#eaf0f2', '#f2ece5', '#edf2ec'],
      accentSwatches: ['#2c6e58', '#1d4ed8', '#c84b31', '#b45309'],
    }),
    component: ThePropertyEcosystem,
  },
];
