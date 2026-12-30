import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import {
  EditorialArtworkCanvas,
  buildStoryFields,
  storyDefaults,
} from './editorialFrame';

/* ============================================================================
   141. PLASTICINE WORLD
   Handcrafted stop-motion clay diorama on pastel peach-cream tabletop: plump
   rounded clay figures, chunky clay workshop house, coiled trees, soft shadows
   & embossed fingerprint texture ridges.
============================================================================ */
const PlasticineWorld: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5e7d8';
  const accent = content.accentColor || '#e06449';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#2b211c"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.1}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="s141-coral" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ff9a82" />
            <stop offset="58%" stopColor={accent} />
            <stop offset="100%" stopColor="#9c3520" />
          </radialGradient>
          <radialGradient id="s141-teal" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#6ed3c2" />
            <stop offset="62%" stopColor="#2a9486" />
            <stop offset="100%" stopColor="#175950" />
          </radialGradient>
          <radialGradient id="s141-ochre" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffe082" />
            <stop offset="60%" stopColor="#ebb03d" />
            <stop offset="100%" stopColor="#a87012" />
          </radialGradient>
          <radialGradient id="s141-skin" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f8d2b6" />
            <stop offset="65%" stopColor="#dfa47d" />
            <stop offset="100%" stopColor="#a66c49" />
          </radialGradient>
          <filter id="s141-clayShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="8" dy="18" stdDeviation="12" floodColor="#5e3d28" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft studio tabletop backdrop & pastel stage horizon */}
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <ellipse cx="500" cy="840" rx="580" ry="185" fill="#ead6c1" />

        {/* Soft Puffy Plasticine Clouds floating overhead */}
        <g filter="url(#s141-clayShadow)" fill="#fffaf3">
          <g transform="translate(225 225)">
            <circle cx="-36" cy="10" r="32" />
            <circle cx="0" cy="-6" r="42" />
            <circle cx="42" cy="10" r="30" />
          </g>
          <g transform="translate(795 205)">
            <circle cx="-30" cy="8" r="28" />
            <circle cx="6" cy="-4" r="36" />
            <circle cx="40" cy="10" r="26" />
          </g>
        </g>

        {/* CHUNKY HAND-MOLDED PLASTICINE STUDIO HOUSE & COILED CLAY TREES */}
        <g filter="url(#s141-clayShadow)">
          {/* Soft lumpy green clay hill mound */}
          <ellipse cx="500" cy="790" rx="395" ry="118" fill="url(#s141-teal)" />

          {/* Left Coiled Plasticine Tree */}
          <rect x="196" y="618" width="28" height="106" rx="14" fill="#8b5a3c" />
          <circle cx="210" cy="568" r="68" fill="url(#s141-teal)" />
          {/* Subtle embossed thumbprint swirl ridges on clay tree */}
          <path d="M 185 550 Q 210 532 232 552 M 190 568 Q 210 554 226 568" fill="none" stroke="#165048" strokeWidth="3" strokeLinecap="round" opacity="0.35" />

          {/* Chunky Clay Studio Building (Center-Right) */}
          <rect x="445" y="425" width="275" height="275" rx="36" fill="url(#s141-ochre)" />
          {/* Rounded clay pitched roof slab */}
          <path d="M 412 458 Q 582 272 752 458 Q 760 486 725 486 L 440 486 Q 405 486 412 458 Z" fill="url(#s141-coral)" />
          {/* Subtle fingerprint texture grooves pressed into clay roof */}
          <path d="M 525 385 Q 582 365 638 388 M 542 408 Q 582 392 622 410" fill="none" stroke="#7c2210" strokeWidth="3.5" strokeLinecap="round" opacity="0.28" />
          {/* Recessed chunky clay windows & arched doorway */}
          <rect x="488" y="518" width="66" height="66" rx="18" fill="#fffdf8" />
          <rect x="615" y="518" width="66" height="66" rx="18" fill="#fffdf8" />
          <path d="M 554 700 L 554 632 A 30 30 0 0 1 614 632 L 614 700 Z" fill="#3b4d63" />

          {/* PLAYFUL STOP-MOTION CLAY CHARACTER CARRYING AN OVERSIZED CLAY BRICK */}
          <g transform="translate(335 645)">
            {/* Plump clay legs */}
            <rect x="-32" y="55" width="28" height="66" rx="14" fill="#2c3e50" />
            <rect x="8" y="55" width="28" height="66" rx="14" fill="#2c3e50" />
            {/* Plump clay sweater torso */}
            <rect x="-48" y="-42" width="96" height="114" rx="44" fill="url(#s141-coral)" />
            {/* Round clay head with button eyes & rosy clay cheeks */}
            <circle cx="0" cy="-86" r="46" fill="url(#s141-skin)" />
            <circle cx="-14" cy="-90" r="6" fill="#1c1917" />
            <circle cx="16" cy="-90" r="6" fill="#1c1917" />
            <circle cx="-24" cy="-76" r="8" fill="#f472b6" opacity="0.5" />
            <circle cx="26" cy="-76" r="8" fill="#f472b6" opacity="0.5" />
            <path d="M -10 -70 Q 2 -60 14 -70" fill="none" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
            {/* Chunky clay arms raised high gripping both ends of the bright ochre clay building block */}
            <rect x="-64" y="-138" width="28" height="106" rx="14" transform="rotate(-14 -50 -85)" fill="url(#s141-coral)" />
            <rect x="36" y="-138" width="28" height="106" rx="14" transform="rotate(14 50 -85)" fill="url(#s141-coral)" />
            <rect x="-64" y="-176" width="128" height="54" rx="18" transform="rotate(-4 0 -149)" fill="url(#s141-ochre)" />
            <path d="M -24 -150 Q 4 -162 34 -152" fill="none" stroke="#8a5a08" strokeWidth="3.5" strokeLinecap="round" opacity="0.32" />
          </g>

          {/* Right Small Clay Character planting a clay sprout */}
          <g transform="translate(792 675)">
            <rect x="-26" y="45" width="22" height="52" rx="11" fill="#1e293b" />
            <rect x="6" y="45" width="22" height="52" rx="11" fill="#1e293b" />
            <rect x="-38" y="-28" width="76" height="86" rx="34" fill="#3b82f6" />
            <circle cx="0" cy="-64" r="36" fill="url(#s141-skin)" />
            <circle cx="-10" cy="-66" r="5" fill="#1c1917" />
            <circle cx="12" cy="-66" r="5" fill="#1c1917" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   142. WOODCUT ILLUSTRATION
   High-contrast linocut / woodblock printmaking on warm cotton rag paper:
   expressive carved gouge lines, bold carbon-black silhouettes, vermilion sun
   & a resolute wooden vessel navigating carved geometric ocean swells.
============================================================================ */
const WoodcutIllustration: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f4ede0';
  const accent = content.accentColor || '#b93124';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#151412"
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="center"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.22}
    >
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <filter id="s142-carve">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" />
          </filter>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1900" fill={bg} />

        {/* Hand-carved Woodblock Print Frame */}
        <g filter="url(#s142-carve)">
          <rect x="64" y="68" width="872" height="984" fill="#151412" />
          <rect x="86" y="90" width="828" height="940" fill={bg} />

          {/* Deep Woodcut Sky Block with Expressive White Gouge Rays */}
          <rect x="104" y="108" width="792" height="540" fill="#151412" />

          {/* Carved Radiant Sunburst Gouges radiating outward from Vermilion Sun */}
          <g stroke={bg} strokeLinecap="round">
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i * 15 * Math.PI) / 180;
              return (
                <line
                  key={i}
                  x1={500 + Math.cos(a) * 142}
                  y1={355 + Math.sin(a) * 142}
                  x2={500 + Math.cos(a) * 435}
                  y2={355 + Math.sin(a) * 435}
                  strokeWidth={i % 2 === 0 ? 7 : 3.5}
                />
              );
            })}
          </g>

          {/* Bold Two-Color Woodblock Vermilion Sun Disc */}
          <circle cx="500" cy="355" r="118" fill={accent} />
          <circle cx="500" cy="355" r="96" fill="none" stroke={bg} strokeWidth="4" strokeDasharray="16 10" />

          {/* Carved Rocky Lighthouse Cliff on Right */}
          <polygon points="735,648 795,435 896,435 896,648" fill="#151412" />
          <rect x="782" y="295" width="54" height="145" fill={bg} stroke="#151412" strokeWidth="6" />
          <polygon points="772,295 809,245 846,295" fill={accent} />
          <line x1="782" y1="342" x2="836" y2="342" stroke="#151412" strokeWidth="10" />
          <line x1="782" y1="392" x2="836" y2="392" stroke="#151412" strokeWidth="10" />

          {/* HEROIC CARVED WOODCUT VESSEL & SAILING CREW BRAVING THE SWELLS */}
          <g transform="translate(435 555)">
            {/* Full billowing cream mainsail with carved wind hatch lines */}
            <path d="M -8 -235 Q 112 -140 82 28 L -18 28 Q 22 -115 -8 -235 Z" fill={bg} stroke="#151412" strokeWidth="7" />
            <path d="M -22 -185 Q -108 -105 -92 22 L -26 22 Z" fill={bg} stroke="#151412" strokeWidth="7" />
            {/* Carved woodblock cross-hatching lines inside sail */}
            <line x1="16" y1="-155" x2="62" y2="-135" stroke="#151412" strokeWidth="4.5" />
            <line x1="18" y1="-115" x2="72" y2="-95" stroke="#151412" strokeWidth="4.5" />
            <line x1="12" y1="-75" x2="74" y2="-55" stroke="#151412" strokeWidth="4.5" />
            {/* Sturdy carved timber mast & vermilion pennant */}
            <rect x="-24" y="-255" width="14" height="310" fill="#151412" />
            <polygon points="-10,-255 68,-236 -10,-218" fill={accent} />
            {/* Heavy Carved Boat Hull */}
            <path d="M -155 32 L 155 32 L 106 108 L -112 108 Z" fill="#151412" stroke={bg} strokeWidth="5" />
            <line x1="-122" y1="62" x2="122" y2="62" stroke={bg} strokeWidth="5" strokeDasharray="24 12" />
          </g>

          {/* DRAMATIC CARVED WOODCUT OCEAN SWELLS (BOTTOM THIRD) */}
          <rect x="104" y="648" width="792" height="364" fill="#151412" />
          {[680, 738, 796, 854, 912, 968].map((wy, idx) => (
            <path
              key={wy}
              d={`M 104 ${wy} Q 204 ${wy - 34} 304 ${wy} T 504 ${wy} T 704 ${wy} T 896 ${wy}`}
              fill="none"
              stroke={idx % 3 === 1 ? accent : bg}
              strokeWidth={idx % 2 === 0 ? 11 : 6.5}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   143. ORIGAMI BUSINESS
   Sculptural folded paper world on cool slate studio surface with realistic
   faceted crease shading & directional cast shadows: origami skyscrapers,
   soaring paper crane, paper boat & faceted figure striding forward.
============================================================================ */
const OrigamiBusiness: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#dce4e9';
  const accent = content.accentColor || '#d6533c';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1e293b"
      headline={content.headline}
      headlineFont="tpl-font-grotesk"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <filter id="s143-foldShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="14" dy="18" stdDeviation="10" floodColor="#1e293b" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Crisp studio tabletop & folded paper horizon */}
        <rect width="1200" height="760" fill={bg} />
        <polygon points="0,545 1200,545 1200,760 0,760" fill="#c7d3db" />
        {/* Faceted origami paper water wave strip */}
        <polygon points="0,545 180,505 360,552 540,512 720,548 920,508 1200,545 1200,595 0,595" fill="#92b4c8" />

        {/* FOLDED PAPER SKYLINE BUILDINGS (LEFT & CENTER BACKGROUND) */}
        <g filter="url(#s143-foldShadow)">
          {/* Building 1: Tall Ivory Folded Prism Tower */}
          <polygon points="135,545 185,185 245,545" fill="#ffffff" />
          <polygon points="185,185 288,245 245,545" fill="#e2e8f0" />
          <polygon points="185,185 245,545 198,385" fill="#f1f5f9" />

          {/* Building 2: Warm Mustard Origami Pavilion */}
          <polygon points="278,545 365,295 435,545" fill="#f6d57a" />
          <polygon points="365,295 488,358 435,545" fill="#d9a432" />

          {/* Building 3: Deep Teal Folded Tower */}
          <polygon points="485,545 555,225 615,545" fill="#3a9289" />
          <polygon points="555,225 675,285 615,545" fill="#1e635c" />

          {/* SOARING VERMILION ORIGAMI CRANE (UPPER RIGHT HERO) */}
          <g transform="translate(865 255)">
            {/* Back wing */}
            <polygon points="-25,18 148,-128 74,44" fill="#a83422" />
            {/* Main crisp body facet */}
            <polygon points="-118,52 12,-35 88,58 -22,94" fill={accent} />
            {/* Front bright sunlit wing */}
            <polygon points="-32,12 -152,-135 32,-12" fill="#f27a63" />
            {/* Long folded neck & crisp beak */}
            <polygon points="-118,52 -192,-28 -148,18" fill={accent} />
            <polygon points="-192,-28 -224,-14 -175,-4" fill="#a83422" />
            {/* Tail tip */}
            <polygon points="88,58 178,-12 72,22" fill="#f27a63" />
          </g>

          {/* FOLDED PAPER BOAT GLIDING SMOOTHLY ACROSS THE FACETED WAVES */}
          <g transform="translate(845 588)">
            <polygon points="-145,0 145,0 98,64 -98,64" fill="#ffffff" />
            <polygon points="0,0 145,0 98,64 0,64" fill="#dbe3ea" />
            <polygon points="-58,0 0,-112 58,0" fill="#f8fafc" />
            <polygon points="0,-112 58,0 0,0" fill="#cbd5e1" />
          </g>

          {/* SHARP FACETED ORIGAMI FIGURE & BRIEFCASE STRIDING ON LEFT FOREGROUND */}
          <g transform="translate(265 605)">
            <polygon points="0,-124 -22,-84 22,-84" fill="#1e293b" />
            <polygon points="-34,-82 34,-82 48,18 -42,18" fill={accent} />
            <polygon points="0,-82 34,-82 48,18 4,18" fill="#a83422" />
            <polygon points="-28,18 -6,18 -32,96 -48,96" fill="#1e293b" />
            <polygon points="8,18 32,18 52,96 28,96" fill="#0f172a" />
            {/* Folded geometric briefcase */}
            <polygon points="48,-8 102,-8 108,34 42,34" fill="#d9a432" />
            <polygon points="48,-8 102,-8 75,14" fill="#f6d57a" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   144. GLASS ECOSYSTEM
   Luminous blown-glass spheres & crystal vessels on obsidian table refracting
   cyan, amber & rose studio light around miniature thriving business worlds.
============================================================================ */
const GlassEcosystem: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#0d1421';
  const accent = content.accentColor || '#38bdf8';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#f8fafc"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.1}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="s144-sphere" cx="32%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.46" />
            <stop offset="38%" stopColor={accent} stopOpacity="0.16" />
            <stop offset="82%" stopColor="#0f172a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.56" />
          </radialGradient>
          <radialGradient id="s144-caustic" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.18" />
            <stop offset="100%" stopColor={bg} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Reflective Obsidian Studio Table Plane */}
        <rect x="-800" y="705" width="2600" height="700" fill="#070b14" />
        <line x1="-800" y1="705" x2="1800" y2="705" stroke={accent} strokeWidth="2" strokeOpacity="0.32" />

        {/* Prismatic Caustic Light Refractions glowing across the dark glass tabletop */}
        <ellipse cx="500" cy="765" rx="285" ry="52" fill="url(#s144-caustic)" />
        <ellipse cx="225" cy="748" rx="135" ry="30" fill="#34d399" opacity="0.24" />
        <ellipse cx="785" cy="748" rx="135" ry="30" fill="#fb7185" opacity="0.24" />

        {/* Luminous Connecting Glass Capillary Tubes linking the three vessels */}
        <path d="M 305 565 Q 355 510 385 525" fill="none" stroke="#bae6fd" strokeWidth="14" strokeOpacity="0.45" strokeLinecap="round" />
        <path d="M 615 525 Q 655 505 695 565" fill="none" stroke="#fde68a" strokeWidth="14" strokeOpacity="0.45" strokeLinecap="round" />

        {/* LEFT GLASS ORB: Lush Miniature Botanical Growth Environment */}
        <g transform="translate(225 585)">
          <circle r="138" fill="#0b1e24" />
          <path d="M -112 58 Q 0 18 112 58 A 128 128 0 0 1 -112 58 Z" fill="#14532d" />
          {/* Glowing emerald tree inside glass sphere */}
          <rect x="-6" y="-22" width="12" height="76" fill="#78350f" />
          <circle cx="0" cy="-42" r="46" fill="#34d399" />
          <circle cx="-32" cy="-18" r="28" fill="#10b981" />
          <circle cx="32" cy="-18" r="28" fill="#059669" />
          {/* Blown-Glass Outer Shell & Specular Crescent Highlight */}
          <circle r="138" fill="url(#s144-sphere)" stroke="#7dd3fc" strokeWidth="3.5" />
          <path d="M -88 -66 A 104 104 0 0 1 -14 -108" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.72" />
        </g>

        {/* RIGHT GLASS ORB: Miniature Golden Horological Gear & Craft Ecosystem */}
        <g transform="translate(775 585)">
          <circle r="138" fill="#1f1424" />
          <circle cx="-20" cy="15" r="48" fill="none" stroke="#f5b82e" strokeWidth="16" strokeDasharray="16 10" />
          <circle cx="44" cy="-26" r="32" fill="none" stroke="#fb7185" strokeWidth="12" strokeDasharray="12 8" />
          <circle cx="-20" cy="15" r="14" fill="#fef3c7" />
          <circle r="138" fill="url(#s144-sphere)" stroke="#fda4af" strokeWidth="3.5" />
          <path d="M -88 -66 A 104 104 0 0 1 -14 -108" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.72" />
        </g>

        {/* CENTER HERO BLOWN-GLASS TERRARIUM DOME: Sunlit Architectural Pavilion */}
        <g transform="translate(500 485)">
          {/* Subtle brass ring pedestal */}
          <ellipse cx="0" cy="245" rx="158" ry="26" fill="#d9a441" stroke="#fef3c7" strokeWidth="2.5" />
          {/* Inner glowing architectural miniature */}
          <circle r="228" fill="#101c30" />
          <path d="M -188 108 Q 0 58 188 108 A 212 212 0 0 1 -188 108 Z" fill="#1e3a5f" />
          {/* Luminous miniature towers & golden dome inside glass */}
          <rect x="-98" y="-32" width="64" height="142" fill="#38bdf8" />
          <rect x="-26" y="-96" width="76" height="206" fill="#fef3c7" />
          <path d="M -26 -96 A 38 38 0 0 1 50 -96 Z" fill="#f59e0b" />
          <rect x="58" y="-12" width="54" height="122" fill="#fb7185" />
          {/* Blown-Glass Outer Sphere with Crisp Curved Specular Reflections */}
          <circle r="228" fill="url(#s144-sphere)" stroke="#bae6fd" strokeWidth="4.5" />
          <path d="M -148 -114 A 178 178 0 0 1 -22 -184" fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" opacity="0.8" />
          <path d="M 142 124 A 178 178 0 0 1 78 174" fill="none" stroke="#fde68a" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   145. FELT AND FABRIC
   Tactile layered wool felt & hand-stitched embroidery collage on oatmeal
   linen: stitched felt hills, terracotta cottage, soaring embroidered balloon
   & plush clouds with authentic dashed running-stitch seams.
============================================================================ */
const FeltAndFabric: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#ede5d5';
  const accent = content.accentColor || '#c8553d';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#2b2622"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.22}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <pattern id="s145-weave" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 0 6 H 12 M 6 0 V 12" stroke="#8a7a64" strokeWidth="0.75" strokeOpacity="0.18" />
          </pattern>
          <filter id="s145-felt" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="4" dy="10" stdDeviation="6" floodColor="#2b2118" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Woven Oatmeal Linen Base Cloth */}
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <rect x="-800" y="-400" width="2600" height="1800" fill="url(#s145-weave)" />

        {/* Stitched Mustard Felt Sun with Embroidered Radiating Thread Rays */}
        <g filter="url(#s145-felt)" transform="translate(805 195)">
          <circle r="76" fill="#ebb441" />
          <circle r="64" fill="none" stroke="#fff7dc" strokeWidth="3.5" strokeDasharray="10 8" />
          {Array.from({ length: 12 }, (_, i) => (
            <line
              key={i}
              x1="0"
              y1="-92"
              x2="0"
              y2="-118"
              stroke="#b45309"
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${i * 30})`}
            />
          ))}
        </g>

        {/* Plush Cream Felt Clouds with Blue Whip-Stitch Trim */}
        <g filter="url(#s145-felt)">
          <g transform="translate(225 225)">
            <path d="M -85 28 C -98 -10, -52 -32, -26 -14 C -6 -52, 58 -46, 66 -8 C 102 -8, 108 32, 74 34 L -75 34 Z" fill="#fbf7ef" />
            <path d="M -72 22 C -82 -4, -46 -22, -22 -8 C -4 -40, 48 -36, 56 -2 C 84 -2, 88 24, 62 24 L -62 24 Z" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="8 7" />
          </g>
        </g>

        {/* LAYERED FELT HILLS WITH HAND-STITCHED RUNNING SEAMS */}
        <g filter="url(#s145-felt)">
          <path d="M -400 725 Q 185 525 585 655 T 1400 605 L 1400 1300 L -400 1300 Z" fill="#6f9478" />
          <path d="M -400 742 Q 185 542 585 672 T 1400 622" fill="none" stroke="#e9f2eb" strokeWidth="3.5" strokeDasharray="12 10" />

          <path d="M -400 815 Q 285 685 725 785 T 1400 735 L 1400 1300 L -400 1300 Z" fill="#3a6b58" />
          <path d="M -400 832 Q 285 702 725 802 T 1400 752" fill="none" stroke="#d8ebe2" strokeWidth="3.5" strokeDasharray="12 10" />
        </g>

        {/* STITCHED TERRACOTTA FELT WORKSHOP COTTAGE ON THE HILLSIDE */}
        <g filter="url(#s145-felt)" transform="translate(650 615)">
          <rect x="-112" y="-34" width="224" height="175" rx="8" fill="#fbf5e6" />
          <rect x="-98" y="-22" width="196" height="151" fill="none" stroke="#b49c7c" strokeWidth="3" strokeDasharray="9 8" />
          {/* Stitched Felt Roof */}
          <polygon points="-136,-28 0,-138 136,-28" fill={accent} />
          <polygon points="-112,-36 0,-120 112,-36" fill="none" stroke="#fde68a" strokeWidth="3.5" strokeDasharray="10 8" />
          {/* Felt Door & Button Doorknob */}
          <rect x="-26" y="48" width="52" height="93" rx="26" fill="#284b63" />
          <circle cx="10" cy="96" r="7" fill="#ebb441" />
          {/* Cross-stitched window panes */}
          <rect x="-82" y="22" width="42" height="42" rx="4" fill="#8fb8c9" />
          <rect x="40" y="22" width="42" height="42" rx="4" fill="#8fb8c9" />
        </g>

        {/* EMBROIDERED HOT-AIR BALLOON SOARING LEFT (CRAFT & VISION) */}
        <g filter="url(#s145-felt)" transform="translate(335 385)">
          {/* Embroidered thread rigging ropes */}
          <line x1="-42" y1="95" x2="-24" y2="155" stroke="#5c3a21" strokeWidth="4" />
          <line x1="42" y1="95" x2="24" y2="155" stroke="#5c3a21" strokeWidth="4" />
          {/* Woven felt basket */}
          <rect x="-32" y="152" width="64" height="46" rx="8" fill="#9c6b49" />
          <line x1="-24" y1="168" x2="24" y2="168" stroke="#f5e6c4" strokeWidth="3" strokeDasharray="6 6" />
          <line x1="-24" y1="184" x2="24" y2="184" stroke="#f5e6c4" strokeWidth="3" strokeDasharray="6 6" />
          {/* Layered Stitched Balloon Dome */}
          <path d="M 0 -132 C 118 -132, 134 -8, 52 96 L -52 96 C -134 -8, -118 -132, 0 -132 Z" fill="#1f4e79" />
          <path d="M 0 -132 C 58 -132, 68 -8, 24 96 L -24 96 C -68 -8, -58 -132, 0 -132 Z" fill={accent} />
          <path d="M 0 -132 C 22 -132, 26 -8, 8 96 L -8 96 C -26 -8, -22 -132, 0 -132 Z" fill="#ebb441" />
          {/* Running stitch embroidery seams */}
          <path d="M 0 -122 C 102 -122, 118 -8, 44 88 L -44 88 C -118 -8, -102 -122, 0 -122 Z" fill="none" stroke="#fffaf0" strokeWidth="3.5" strokeDasharray="10 8" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   146. CHALKBOARD STORY
   Hand-drawn dusty slate blackboard with expressive pastel chalk marks,
   sketched mountain horizon, wind swirls & a floating chalk balloon lifting
   a small studio workshop above the clouds (zero classroom slide boxes!).
============================================================================ */
const ChalkboardStory: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#1b2622';
  const accent = content.accentColor || '#f5d061';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#f4f1e6"
      dark
      headline={content.headline}
      headlineFont="tpl-font-caveat"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.26}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <filter id="s146-chalk">
            <feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.8" />
          </filter>
          <radialGradient id="s146-dust" cx="55%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
          </radialGradient>
        </defs>

        <rect width="1200" height="760" fill={bg} />
        <rect width="1200" height="760" fill="url(#s146-dust)" />

        <g filter="url(#s146-chalk)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Chalk Constellations, Crescent Moon & Breezy Swirls */}
          <path d="M 1015 112 A 42 42 0 1 0 1068 168 A 32 32 0 1 1 1015 112 Z" stroke={accent} strokeWidth="4.5" fill={accent} fillOpacity="0.16" />
          {[
            [185, 225], [275, 165], [415, 118], [865, 128], [945, 228], [1085, 285],
          ].map(([sx, sy], i) => (
            <g key={i} stroke={i % 2 === 0 ? accent : '#f4f1e6'} strokeWidth="3">
              <line x1={sx - 10} y1={sy} x2={sx + 10} y2={sy} />
              <line x1={sx} y1={sy - 10} x2={sx} y2={sy + 10} />
            </g>
          ))}

          {/* Expressive Hand-Drawn Chalk Wind Currents */}
          <path d="M 85 365 C 185 325, 265 395, 365 355 C 405 338, 392 295, 355 312" stroke="#93c5fd" strokeWidth="4.5" opacity="0.78" />
          <path d="M 815 395 C 915 345, 1025 415, 1125 365" stroke="#fca5a5" strokeWidth="4.5" opacity="0.78" />

          {/* Hand-Sketched Chalk Mountain Range across bottom horizon */}
          <path d="M -20 675 L 185 485 L 365 625 L 545 495 L 745 645 L 945 468 L 1220 665" stroke="#f4f1e6" strokeWidth="5.5" />
          {/* Expressive Chalk Cross-Hatching Shading on Mountain Slopes */}
          <g stroke="#f4f1e6" strokeWidth="2.8" opacity="0.48">
            <line x1="185" y1="515" x2="245" y2="575" />
            <line x1="168" y1="548" x2="232" y2="612" />
            <line x1="545" y1="525" x2="615" y2="595" />
            <line x1="525" y1="560" x2="595" y2="630" />
            <line x1="945" y1="498" x2="1035" y2="588" />
            <line x1="922" y1="538" x2="1012" y2="628" />
          </g>

          {/* HERO CHALK STORY: Giant Sprouting Lightbulb-Balloon Lifting a Tiny Studio House Above the Mountains! */}
          <g transform="translate(615 325)">
            {/* Chalk Lightbulb-Balloon Envelope */}
            <path
              d="M 0 -215 C 124 -215, 152 -78, 72 18 L 52 58 L -52 58 L -72 18 C -152 -78, -124 -215, 0 -215 Z"
              stroke={accent}
              strokeWidth="6"
              fill={accent}
              fillOpacity="0.14"
            />
            {/* Glowing Hand-Sketched Chalk Sprout & Filament Inside Bulb */}
            <path d="M 0 58 L 0 -85" stroke="#86efac" strokeWidth="5" />
            <path d="M 0 -35 C -46 -52, -48 -108, -4 -88" stroke="#86efac" strokeWidth="4.5" fill="#86efac" fillOpacity="0.22" />
            <path d="M 0 -55 C 46 -72, 48 -128, 4 -108" stroke="#86efac" strokeWidth="4.5" fill="#86efac" fillOpacity="0.22" />

            {/* Radiating Chalk Spark Marks around Idea-Balloon */}
            <line x1="-158" y1="-125" x2="-192" y2="-142" stroke={accent} strokeWidth="4.5" />
            <line x1="158" y1="-125" x2="192" y2="-142" stroke={accent} strokeWidth="4.5" />
            <line x1="0" y1="-238" x2="0" y2="-272" stroke={accent} strokeWidth="4.5" />

            {/* Chalk Tethers Carrying a Charming Sketched Workshop House */}
            <line x1="-42" y1="62" x2="-58" y2="152" stroke="#f4f1e6" strokeWidth="3.5" />
            <line x1="42" y1="62" x2="58" y2="152" stroke="#f4f1e6" strokeWidth="3.5" />
            <polygon points="-76,154 0,104 76,154" stroke="#fca5a5" strokeWidth="5" fill="#fca5a5" fillOpacity="0.2" />
            <rect x="-58" y="154" width="116" height="82" stroke="#f4f1e6" strokeWidth="5" fill="#f4f1e6" fillOpacity="0.08" />
            <rect x="-36" y="176" width="28" height="28" stroke={accent} strokeWidth="3.5" fill={accent} fillOpacity="0.3" />
            <rect x="12" y="186" width="26" height="50" stroke="#93c5fd" strokeWidth="3.5" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   147. PIXEL ART NARRATIVE
   Crisp retro 16-bit pixel-art dusk city & rooftop atelier storytelling scene
   (NO gaming HUD/UI!): pixel founder sketching by an amber window, rooftop
   greenhouse, twilight skyline & gliding pixel commuter train.
============================================================================ */
const PixelArtNarrative: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#221c38';
  const accent = content.accentColor || '#f5a649';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fef3c7"
      dark
      headline={content.headline}
      headlineFont="tpl-font-mono"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.04}
    >
      <svg
        viewBox="0 0 160 90"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="w-full h-full"
      >
        {/* Stepped Retro Pixel Sunset Sky Bands (Authentic 16-bit Color Banding) */}
        <rect x="0" y="0" width="160" height="18" fill={bg} />
        <rect x="0" y="18" width="160" height="14" fill="#3a2852" />
        <rect x="0" y="32" width="160" height="12" fill="#6b375c" />
        <rect x="0" y="44" width="160" height="10" fill="#b85355" />
        <rect x="0" y="54" width="160" height="12" fill="#e68952" />
        <rect x="0" y="66" width="160" height="24" fill={accent} />

        {/* Pixel Stars & Retro Sun Disc */}
        <rect x="14" y="8" width="1" height="1" fill="#fef3c7" />
        <rect x="42" y="12" width="1" height="1" fill="#fef3c7" />
        <rect x="86" y="7" width="1" height="1" fill="#fef3c7" />
        <rect x="128" y="10" width="1" height="1" fill="#fef3c7" />
        <rect x="146" y="15" width="1" height="1" fill="#fef3c7" />
        {/* Stepped Pixel Sun */}
        <rect x="114" y="32" width="16" height="16" fill="#fff2b2" />
        <rect x="112" y="35" width="20" height="10" fill="#fff2b2" />
        <rect x="117" y="30" width="10" height="20" fill="#fff2b2" />

        {/* Distant Stepped Pixel City Skyline Silhouettes */}
        <rect x="4" y="46" width="16" height="32" fill="#2e2242" />
        <rect x="24" y="36" width="18" height="42" fill="#251c38" />
        <rect x="30" y="31" width="6" height="5" fill="#251c38" />
        <rect x="46" y="44" width="14" height="34" fill="#32254a" />
        <rect x="102" y="40" width="18" height="38" fill="#2e2242" />
        <rect x="126" y="48" width="16" height="30" fill="#251c38" />
        <rect x="145" y="38" width="15" height="40" fill="#2e2242" />

        {/* Twinkling Pixel Office Windows in Distant Skyline */}
        {[
          [27, 40], [33, 40], [27, 45], [33, 49], [105, 44], [112, 44], [105, 50], [148, 43], [153, 47],
        ].map(([wx, wy], i) => (
          <rect key={i} x={wx} y={wy} width="2" height="2" fill="#fde047" />
        ))}

        {/* Elevated Pixel Viaduct Bridge & Gliding Illuminated Commuter Train */}
        <rect x="0" y="66" width="160" height="4" fill="#1b1529" />
        {[12, 42, 72, 102, 132].map(px => (
          <rect key={px} x={px} y="70" width="6" height="20" fill="#1b1529" />
        ))}
        {/* Pixel Train Cars crossing the sunset bridge */}
        <rect x="92" y="60" width="44" height="6" fill="#e2e8f0" />
        <rect x="92" y="64" width="44" height="2" fill="#d9534f" />
        {[96, 102, 108, 116, 122, 128].map(tx => (
          <rect key={tx} x={tx} y="61" width="3" height="2" fill="#fef08a" />
        ))}

        {/* FOREGROUND HERO: Pixel Rooftop Architectural Atelier & Lush Pixel Greenhouse */}
        <rect x="18" y="54" width="66" height="36" fill="#3b2b4a" />
        <rect x="16" y="52" width="70" height="3" fill="#5e476e" />
        {/* Warm Glowing Atelier Studio Window showing Pixel Founder working at Drafting Desk */}
        <rect x="24" y="59" width="28" height="18" fill="#fef08a" />
        <rect x="24" y="59" width="28" height="2" fill="#f59e0b" />
        {/* Pixel desk, warm lamp & silhouetted craftsperson inside window */}
        <rect x="26" y="72" width="24" height="5" fill="#78350f" />
        <rect x="33" y="64" width="4" height="4" fill="#1e1b2e" />
        <rect x="31" y="68" width="8" height="5" fill="#2563eb" />
        <rect x="43" y="69" width="4" height="3" fill="#334155" />

        {/* Cozy Pixel Rooftop Greenhouse & Potted Trees on Studio Roof */}
        <rect x="54" y="40" width="24" height="12" fill="#7dd3fc" fillOpacity="0.65" />
        <rect x="54" y="40" width="24" height="1" fill="#e0f2fe" />
        <rect x="54" y="40" width="1" height="12" fill="#e0f2fe" />
        <rect x="66" y="40" width="1" height="12" fill="#e0f2fe" />
        <rect x="77" y="40" width="1" height="12" fill="#e0f2fe" />
        {/* Lush Pixel Plants flourishing inside & beside rooftop greenhouse */}
        <rect x="57" y="45" width="6" height="7" fill="#22c55e" />
        <rect x="59" y="43" width="4" height="4" fill="#4ade80" />
        <rect x="69" y="46" width="6" height="6" fill="#16a34a" />
        <rect x="24" y="46" width="6" height="6" fill="#15803d" />
        <rect x="25" y="44" width="4" height="3" fill="#4ade80" />
        <rect x="26" y="50" width="2" height="2" fill="#c8553d" />

        {/* Tiny Pixel Birds crossing the bright sunset */}
        <rect x="76" y="24" width="2" height="1" fill="#1b1529" />
        <rect x="78" y="25" width="1" height="1" fill="#1b1529" />
        <rect x="79" y="24" width="2" height="1" fill="#1b1529" />
        <rect x="92" y="20" width="2" height="1" fill="#1b1529" />
        <rect x="94" y="21" width="1" height="1" fill="#1b1529" />
        <rect x="95" y="20" width="2" height="1" fill="#1b1529" />
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   148. CERAMIC MINIATURES
   Premium studio gallery still-life of handcrafted glazed ceramic miniatures
   (cobalt townhouse, celadon key sculpture, speckled cream vessel & terracotta
   arch) staged on warm travertine plinths with glossy glaze reflections.
============================================================================ */
const CeramicMiniatures: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#ece5da';
  const accent = content.accentColor || '#1e4b7a';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1f1c19"
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.12}
    >
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="s148-cobalt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4f86c4" />
            <stop offset="45%" stopColor={accent} />
            <stop offset="100%" stopColor="#102a47" />
          </linearGradient>
          <linearGradient id="s148-celadon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c9e2d4" />
            <stop offset="55%" stopColor="#7eb098" />
            <stop offset="100%" stopColor="#42725c" />
          </linearGradient>
          <linearGradient id="s148-terracotta" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e59776" />
            <stop offset="55%" stopColor="#c4633e" />
            <stop offset="100%" stopColor="#82381c" />
          </linearGradient>
          <filter id="s148-studio" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="18" dy="22" stdDeviation="14" floodColor="#3b2f24" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Warm Gallery Plaster Backdrop & Travertine Table Surface */}
        <rect x="-800" y="-400" width="2600" height="1900" fill={bg} />
        <rect x="-800" y="820" width="2600" height="650" fill="#dfd5c6" />
        {/* Soft Diagonal Studio Sunlight Beam */}
        <polygon points="-200,-200 620,-200 220,1200 -400,1200" fill="#fffaf0" opacity="0.34" />

        {/* Stepped Matte Travertine Display Plinths */}
        <g filter="url(#s148-studio)">
          <rect x="135" y="745" width="730" height="118" rx="4" fill="#d8cbb8" />
          <rect x="135" y="745" width="730" height="16" fill="#ebe2d4" />
          <rect x="295" y="655" width="380" height="90" rx="4" fill="#cbbca7" />
          <rect x="295" y="655" width="380" height="14" fill="#e5dacb" />

          {/* 1. LEFT: Matte Terracotta Glazed Ceramic Architectural Arch */}
          <g transform="translate(215 745)">
            <path d="M -68 0 L -68 -165 A 68 68 0 0 1 68 -165 L 68 0 L 28 0 L 28 -148 A 28 28 0 0 0 -28 -148 L -28 0 Z" fill="url(#s148-terracotta)" />
            {/* Glossy ceramic rim highlight */}
            <path d="M -52 -165 A 52 52 0 0 1 -6 -215" fill="none" stroke="#fff3eb" strokeWidth="6" strokeLinecap="round" opacity="0.72" />
          </g>

          {/* 2. CENTER HERO: Glossy Cobalt-Glazed Ceramic Miniature Townhouse */}
          <g transform="translate(465 655)">
            <rect x="-112" y="-235" width="224" height="235" rx="18" fill="url(#s148-cobalt)" />
            <path d="M -126 -220 L 0 -345 L 126 -220 Q 128 -206 112 -206 L -112 -206 Q -128 -206 -126 -220 Z" fill="url(#s148-cobalt)" />
            {/* Unfired raw clay beige windows & doorway contrast */}
            <rect x="-72" y="-175" width="46" height="58" rx="23" fill="#f3eadb" />
            <rect x="26" y="-175" width="46" height="58" rx="23" fill="#f3eadb" />
            <path d="M -28 0 L -28 -78 A 28 28 0 0 1 28 -78 L 28 0 Z" fill="#f3eadb" />
            {/* Crisp Specular Kiln-Glaze Reflections */}
            <path d="M -94 -205 L -94 -42" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.45" />
            <path d="M -92 -232 L -14 -310" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.55" />
          </g>

          {/* 3. RIGHT-BACK: Speckled Ivory Stoneware Vessel Holding Golden Brass Sprout */}
          <g transform="translate(745 745)">
            {/* Delicate golden brass botanical stem emerging from ceramic vase */}
            <path d="M 0 -225 C -12 -315, 22 -365, 38 -425" fill="none" stroke="#d4a038" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="14" cy="-355" rx="26" ry="12" transform="rotate(-32 14 -355)" fill="#e8b84b" />
            <ellipse cx="42" cy="-385" rx="22" ry="10" transform="rotate(24 42 -385)" fill="#d4a038" />
            {/* Rounded speckled ceramic body */}
            <path d="M -52 0 C -88 -58, -86 -172, -32 -225 L 32 -225 C 86 -172, 88 -58, 52 0 Z" fill="#f4eee2" />
            <path d="M -56 -115 C -58 -162, -44 -195, -24 -212" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
            {/* Ceramic stoneware mineral speckles */}
            {[
              [-28, -62], [18, -88], [-12, -135], [34, -142], [4, -44], [-42, -108], [26, -54],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r="3.2" fill="#7c6855" opacity="0.65" />
            ))}
          </g>

          {/* 4. FOREGROUND ACCENT: Glossy Celadon Ceramic Sphere & Sculpture Block */}
          <g transform="translate(612 745)">
            <circle cx="0" cy="-58" r="58" fill="url(#s148-celadon)" />
            <path d="M -36 -82 A 42 42 0 0 1 -8 -100" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.78" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   149. ARCHITECTURAL LINE ART
   Intricate pen-and-ink elevation on fine cream drafting vellum: interconnected
   vaulted galleries, spiral staircases, arched studios & miniature inked
   characters with fine cross-hatching and selective burnt-sienna spot accents.
============================================================================ */
const ArchitecturalLineArt: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f7f3e8';
  const accent = content.accentColor || '#c84b31';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1a17"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.18}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1600" height="900" fill={bg} />

        {/* Selective Warm Editorial Spot-Color Washes Behind Key Pen-and-Ink Chambers */}
        <path d="M 655 590 L 655 345 A 145 145 0 0 1 945 345 L 945 590 Z" fill={accent} opacity="0.16" />
        <rect x="210" y="210" width="235" height="175" fill="#e2b04a" opacity="0.22" />
        <circle cx="1235" cy="310" r="105" fill={accent} opacity="0.18" />

        {/* INTRICATE PEN-AND-INK ARCHITECTURAL SECTION & INTERCONNECTED STUDIOS */}
        <g fill="none" stroke="#1c1a17" strokeLinecap="round" strokeLinejoin="round">
          {/* Outer Grand Architectural Pavilion Elevation Frame */}
          <rect x="115" y="125" width="1370" height="685" strokeWidth="3.2" />
          <line x1="65" y1="810" x2="1535" y2="810" strokeWidth="4" />

          {/* Left Wing: Stacked Vaulted Library & Drafting Studio */}
          <rect x="145" y="165" width="380" height="235" strokeWidth="2.5" />
          <rect x="145" y="425" width="380" height="385" strokeWidth="2.5" />
          {/* Fine Architectural Bookcase Hatching & Arched Windows */}
          {[190, 225, 260, 295, 330].map(y => (
            <line key={y} x1="168" y1={y} x2="295" y2={y} strokeWidth="1.6" />
          ))}
          <path d="M 355 385 L 355 245 A 65 65 0 0 1 485 245 L 485 385 Z" strokeWidth="2.4" />
          <line x1="420" y1="180" x2="420" y2="385" strokeWidth="1.6" />
          <line x1="355" y1="285" x2="485" y2="285" strokeWidth="1.6" />

          {/* Fine Pen-and-Ink Spiral Staircase Linking Lower & Upper Left Studios */}
          <line x1="255" y1="425" x2="255" y2="810" strokeWidth="3" />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M 255 ${455 + i * 24} L ${i % 2 === 0 ? 335 : 175} ${462 + i * 24}`}
              strokeWidth="2.2"
            />
          ))}

          {/* CENTER GRAND VAULTED ATRIUM & CONSERVATORY DOME */}
          <path d="M 555 810 L 555 345 A 245 220 0 0 1 1045 345 L 1045 810 Z" strokeWidth="3" />
          {/* Ribbed Conservatory Glass Dome Lines */}
          <path d="M 655 345 A 145 190 0 0 1 945 345" strokeWidth="2" />
          <path d="M 735 345 A 65 180 0 0 1 865 345" strokeWidth="1.8" />
          <line x1="555" y1="345" x2="1045" y2="345" strokeWidth="2.4" />
          <line x1="555" y1="590" x2="1045" y2="590" strokeWidth="2.8" />
          {/* Grand Central Mezzanine Bridge & Balustrade */}
          {Array.from({ length: 16 }, (_, i) => (
            <line key={i} x1={575 + i * 30} y1="548" x2={575 + i * 30} y2="590" strokeWidth="1.6" />
          ))}
          <line x1="555" y1="548" x2="1045" y2="548" strokeWidth="2.2" />

          {/* Fine Pen-and-Ink Cross-Hatching Shadows under Vault Arches */}
          <g strokeWidth="1.2" opacity="0.45">
            {Array.from({ length: 18 }, (_, i) => (
              <line key={i} x1={568 + i * 26} y1="592" x2={555 + i * 26} y2="632" />
            ))}
          </g>

          {/* Right Wing: Botanical Rooftop Conservatory & Interconnected Workshop */}
          <rect x="1075" y="165" width="380" height="315" strokeWidth="2.5" />
          <rect x="1075" y="505" width="380" height="305" strokeWidth="2.5" />
          {/* Delicate Inked Circular Rose Window */}
          <circle cx="1235" cy="310" r="96" strokeWidth="2.5" />
          <circle cx="1235" cy="310" r="56" strokeWidth="1.8" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * 45 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={1235 + Math.cos(a) * 56}
                y1={310 + Math.sin(a) * 56}
                x2={1235 + Math.cos(a) * 96}
                y2={310 + Math.sin(a) * 96}
                strokeWidth="1.8"
              />
            );
          })}
          {/* Fine Inked Drafting Table & Chairs in Lower Right */}
          <rect x="1155" y="725" width="210" height="14" strokeWidth="2.4" />
          <line x1="1175" y1="739" x2="1175" y2="810" strokeWidth="2.4" />
          <line x1="1345" y1="739" x2="1345" y2="810" strokeWidth="2.4" />
        </g>

        {/* MINIATURE INKED FIGURES BRINGING THE ARCHITECTURAL DRAWING TO LIFE (Selective Accent Coats) */}
        {[
          { x: 685, y: 545, accentCoat: true },
          { x: 745, y: 545, accentCoat: false },
          { x: 875, y: 765, accentCoat: true },
          { x: 425, y: 765, accentCoat: false },
          { x: 1245, y: 722, accentCoat: true },
        ].map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y})`}>
            <circle cx="0" cy="-34" r="8" fill={bg} stroke="#1c1a17" strokeWidth="2.2" />
            <path
              d="M -9 -24 L 9 -24 L 11 16 L -11 16 Z"
              fill={f.accentCoat ? accent : '#1c1a17'}
              stroke="#1c1a17"
              strokeWidth="2"
            />
            <line x1="-4" y1="16" x2="-6" y2="44" stroke="#1c1a17" strokeWidth="3.2" />
            <line x1="4" y1="16" x2="6" y2="44" stroke="#1c1a17" strokeWidth="3.2" />
          </g>
        ))}
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   150. THE ILLUSTRATED DREAMSCAPE
   Moebius-inspired visionary surrealist landscape: twilight lavender-to-peach
   sky, floating architectural sanctuaries, impossible golden sky-bridges & an
   oversized celestial orb gazing over boundless possibility.
============================================================================ */
const TheIllustratedDreamscape: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#262244';
  const accent = content.accentColor || '#f2a65a';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fff7e8"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="s150-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg} />
            <stop offset="48%" stopColor="#6a4c7a" />
            <stop offset="78%" stopColor="#d97f6c" />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
          <radialGradient id="s150-moon" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fffdf2" />
            <stop offset="70%" stopColor="#fde68a" />
            <stop offset="100%" stopColor={accent} />
          </radialGradient>
        </defs>

        {/* Dreamlike Twilight Lavender-to-Apricot Horizon */}
        <rect x="-800" y="-400" width="2600" height="1900" fill="url(#s150-sky)" />

        {/* Oversized Luminous Celestial Orb & Orbital Rings */}
        <circle cx="535" cy="375" r="225" fill="url(#s150-moon)" opacity="0.92" />
        <ellipse cx="535" cy="375" rx="345" ry="72" transform="rotate(-18 535 375)" fill="none" stroke="#fff7e8" strokeWidth="3" strokeDasharray="12 10" opacity="0.58" />

        {/* Soft Layered Pastel Cloud Ribbons */}
        <g fill="#f9dfd0" opacity="0.45">
          <ellipse cx="165" cy="595" rx="225" ry="42" />
          <ellipse cx="845" cy="515" rx="235" ry="44" />
          <ellipse cx="485" cy="795" rx="325" ry="52" />
        </g>

        {/* FLOATING ARCHITECTURAL ISLAND 1 (UPPER LEFT): Arched Classical Sanctuary */}
        <g transform="translate(235 425)" stroke="#1e1b33" strokeWidth="3">
          <polygon points="-108,0 108,0 32,124 -48,96" fill="#46385e" />
          <polygon points="-108,0 108,0 82,-16 -82,-16" fill="#639a88" />
          <rect x="-62" y="-102" width="124" height="86" fill="#fbf4e6" />
          <path d="M -32 -16 L -32 -68 A 32 32 0 0 1 32 -68 L 32 -16 Z" fill={accent} />
          <path d="M -46 -102 A 46 42 0 0 1 46 -102 Z" fill="#2a7b76" />
        </g>

        {/* FLOATING ARCHITECTURAL ISLAND 2 (UPPER RIGHT): Soaring Modernist Spire & Cypresses */}
        <g transform="translate(775 340)" stroke="#1e1b33" strokeWidth="3">
          <polygon points="-92,0 92,0 24,116 -36,88" fill="#3a2d52" />
          <polygon points="-92,0 92,0 72,-14 -72,-14" fill="#639a88" />
          <rect x="-34" y="-158" width="68" height="144" fill="#fffaf0" />
          <polygon points="-34,-158 0,-212 34,-158" fill="#e06d53" />
          <ellipse cx="-58" cy="-42" rx="14" ry="38" fill="#1e5948" />
          <ellipse cx="58" cy="-36" rx="12" ry="32" fill="#1e5948" />
        </g>

        {/* SWEEPING IMPOSSIBLE GOLDEN SKY-BRIDGES & STAIRWAYS LINKING THE FLOATING WORLDS */}
        <path
          d="M 338 418 Q 525 495 692 338"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 338 418 Q 525 495 692 338"
          fill="none"
          stroke="#1e1b33"
          strokeWidth="3"
          strokeDasharray="10 10"
        />
        {/* Ascending Spiral Sky-Pathway from Foreground Terrace into the Floating Islands */}
        <path
          d="M 485 885 C 465 745, 315 685, 255 545"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 525 885 C 585 725, 765 655, 785 456"
          fill="none"
          stroke={accent}
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* FOREGROUND SCULPTURAL TERRACE & SOLITARY VISIONARY EXPLORER GAZING UPWARD */}
        <g>
          <path d="M -200 945 Q 500 835 1200 945 L 1200 1400 L -200 1400 Z" fill="#1f1b38" stroke="#141126" strokeWidth="3.5" />
          {/* Architectural stone archway framing foreground terrace */}
          <path d="M 145 920 L 145 775 A 55 55 0 0 1 255 775 L 255 920" fill="none" stroke="#f7e3c6" strokeWidth="14" />

          {/* Lone Poised Explorer Standing on Foreground Ridge Looking Up at the Dreamscape */}
          <g transform="translate(502 825)">
            <circle cx="0" cy="-64" r="16" fill="#141126" />
            <path d="M -18 -46 L 18 -46 L 26 24 L -26 24 Z" fill="#e06d53" stroke="#141126" strokeWidth="2.8" />
            {/* Flowing scarf caught in gentle dreamscape breeze */}
            <path d="M 14 -42 Q 52 -52 78 -34" fill="none" stroke="#fef3c7" strokeWidth="8" strokeLinecap="round" />
            <line x1="-8" y1="24" x2="-12" y2="66" stroke="#141126" strokeWidth="8" strokeLinecap="round" />
            <line x1="8" y1="24" x2="14" y2="66" stroke="#141126" strokeWidth="8" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   BATCH 5 REGISTRY EXPORT (Templates 141–150: Experimental Illustration Styles)
============================================================================ */
export const STORYTELLING_BATCH_5: TemplateDefinition[] = [
  {
    id: 'story-141-plasticine-world',
    name: 'Plasticine World',
    category: 'Conceptual illustrations',
    tags: ['experimental', 'plasticine', 'clay', 'stop-motion', 'editorial-illustration', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f5e7d8', accentColor: '#e06449' }),
    fields: buildStoryFields({
      bgSwatches: ['#f5e7d8', '#e6eff0', '#f4e6eb', '#ecf0e4'],
      accentSwatches: ['#e06449', '#2a9486', '#ebb03d', '#3b82f6'],
    }),
    component: PlasticineWorld,
  },
  {
    id: 'story-142-woodcut-illustration',
    name: 'Woodcut Illustration',
    category: 'Editorial and magazine-style',
    tags: ['experimental', 'woodcut', 'linocut', 'printmaking', 'editorial-illustration', 'text-free'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#f4ede0', accentColor: '#b93124' }),
    fields: buildStoryFields({
      bgSwatches: ['#f4ede0', '#ece8df', '#f1e6d2', '#e8eceb'],
      accentSwatches: ['#b93124', '#1d4ed8', '#15803d', '#b45309'],
    }),
    component: WoodcutIllustration,
  },
  {
    id: 'story-143-origami-business',
    name: 'Origami Business',
    category: 'Conceptual illustrations',
    tags: ['experimental', 'origami', 'paper-craft', 'editorial-illustration', 'text-free', 'folded'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({ bgColor: '#dce4e9', accentColor: '#d6533c' }),
    fields: buildStoryFields({
      bgSwatches: ['#dce4e9', '#f2ebe0', '#e4ece8', '#eae6f0'],
      accentSwatches: ['#d6533c', '#2563eb', '#0f766e', '#d97706'],
    }),
    component: OrigamiBusiness,
  },
  {
    id: 'story-144-glass-ecosystem',
    name: 'Glass Ecosystem',
    category: 'Conceptual illustrations',
    tags: ['experimental', 'glass', 'refraction', 'terrarium', 'editorial-illustration', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#0d1421', accentColor: '#38bdf8' }),
    fields: buildStoryFields({
      bgSwatches: ['#0d1421', '#141124', '#0b1d1d', '#1c1520'],
      accentSwatches: ['#38bdf8', '#34d399', '#fb7185', '#f5b82e'],
    }),
    component: GlassEcosystem,
  },
  {
    id: 'story-145-felt-and-fabric',
    name: 'Felt and Fabric',
    category: 'Conceptual illustrations',
    tags: ['experimental', 'felt', 'textile', 'embroidery', 'craft', 'editorial-illustration', 'text-free'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#ede5d5', accentColor: '#c8553d' }),
    fields: buildStoryFields({
      bgSwatches: ['#ede5d5', '#e7ece8', '#ede8ef', '#f2ece1'],
      accentSwatches: ['#c8553d', '#1f4e79', '#2f6f5e', '#d97706'],
    }),
    component: FeltAndFabric,
  },
  {
    id: 'story-146-chalkboard-story',
    name: 'Chalkboard Story',
    category: 'Educational and informational',
    tags: ['experimental', 'chalkboard', 'hand-drawn', 'editorial-illustration', 'ideas', 'sketch'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({
      headline: 'Draw a better way.',
      bgColor: '#1b2622',
      accentColor: '#f5d061',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#1b2622', '#1d222b', '#231f24', '#1a242b'],
      accentSwatches: ['#f5d061', '#fca5a5', '#93c5fd', '#86efac'],
    }),
    component: ChalkboardStory,
  },
  {
    id: 'story-147-pixel-art-narrative',
    name: 'Pixel Art Narrative',
    category: 'Editorial and magazine-style',
    tags: ['experimental', 'pixel-art', 'retro', 'editorial-illustration', 'text-free', 'cityscape'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#221c38', accentColor: '#f5a649' }),
    fields: buildStoryFields({
      bgSwatches: ['#221c38', '#17223b', '#1b2b28', '#2c192b'],
      accentSwatches: ['#f5a649', '#fb7185', '#38bdf8', '#4ade80'],
    }),
    component: PixelArtNarrative,
  },
  {
    id: 'story-148-ceramic-miniatures',
    name: 'Ceramic Miniatures',
    category: 'Editorial and magazine-style',
    tags: ['experimental', 'ceramic', 'porcelain', 'still-life', 'editorial-illustration', 'text-free'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#ece5da', accentColor: '#1e4b7a' }),
    fields: buildStoryFields({
      bgSwatches: ['#ece5da', '#e9ecea', '#f2eae2', '#e8eaf0'],
      accentSwatches: ['#1e4b7a', '#2f6f5e', '#b45309', '#9f1239'],
    }),
    component: CeramicMiniatures,
  },
  {
    id: 'story-149-architectural-line-art',
    name: 'Architectural Line Art',
    category: 'Educational and informational',
    tags: ['experimental', 'pen-and-ink', 'architecture', 'line-art', 'editorial-illustration', 'text-free'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#f7f3e8', accentColor: '#c84b31' }),
    fields: buildStoryFields({
      bgSwatches: ['#f7f3e8', '#f2ece1', '#edf0ef', '#f5ede7'],
      accentSwatches: ['#c84b31', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: ArchitecturalLineArt,
  },
  {
    id: 'story-150-illustrated-dreamscape',
    name: 'The Illustrated Dreamscape',
    category: 'Editorial and magazine-style',
    tags: ['experimental', 'dreamscape', 'surreal', 'moebius', 'vision', 'editorial-illustration'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({
      headline: "Build what doesn't exist yet.",
      bgColor: '#262244',
      accentColor: '#f2a65a',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#262244', '#16243b', '#2b1b36', '#172b2d'],
      accentSwatches: ['#f2a65a', '#f472b6', '#38bdf8', '#34d399'],
    }),
    component: TheIllustratedDreamscape,
  },
];
