import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import { isWideFormat } from '../utils';
import {
  ATELIER_CUTOUT_PRESETS,
  ATELIER_PHOTOS,
  ATELIER_PHOTO_PRESETS,
  AtelierCanvas,
  atelierDefaults,
  buildAtelierFields,
} from './atelierAssets';

/* ============================================================================
   176. THROUGH ANOTHER REALITY
   Photographic manipulation: a moody cool-graded architectural workspace/library
   photograph ripped open through an irregular sculptural torn-concrete portal
   revealing a radiant sunlit autumn woodland & mountain world underneath!
============================================================================ */
const ThroughAnotherReality: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const accent = content.accentColor || '#e8983c';

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor="#12161f"
      inkColor="#fbf6eb"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      grainOpacity={0.14}
    >
      {/* OUTER REALITY: Cool monochromatic moody workspace/archive photograph */}
      <img
        src={content.primaryPhoto || ATELIER_PHOTOS.library}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'grayscale(82%) contrast(1.16) brightness(0.68)' }}
      />

      {/* Warm golden light spilling softly out from the portal onto the dark room */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 46% 48% at 50% 52%, ${accent}52 0%, transparent 72%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* IRREGULAR TORN PORTAL OPENING REVEALING THE IMAGINATIVE SECOND WORLD */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <clipPath id="a176-portalMask">
            <path d="M 330 215 L 415 178 L 495 204 L 598 164 L 688 228 L 725 322 L 758 418 L 716 535 L 748 648 L 668 742 L 568 786 L 452 762 L 348 806 L 266 712 L 235 588 L 278 486 L 242 365 L 288 274 Z" />
          </clipPath>
          <filter id="a176-tornShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#000000" floodOpacity="0.68" />
          </filter>
        </defs>

        {/* Outer Torn Concrete / Paper Thickness Lip with Deep Physical Cast Shadow */}
        <path
          d="M 318 202 L 412 162 L 496 190 L 604 148 L 700 216 L 740 318 L 774 420 L 732 536 L 764 656 L 678 756 L 568 802 L 448 776 L 336 822 L 250 722 L 218 588 L 264 484 L 226 360 L 276 264 Z"
          fill="#ebe4d6"
          filter="url(#a176-tornShadow)"
        />
        {/* Inner recessed shadow rim giving 3D wall thickness */}
        <path
          d="M 326 210 L 414 172 L 496 199 L 600 158 L 692 224 L 730 320 L 763 419 L 721 535 L 752 650 L 671 746 L 568 791 L 450 767 L 344 811 L 261 715 L 230 588 L 273 485 L 237 363 L 284 270 Z"
          fill="#2d2926"
        />

        {/* SECONDARY REALITY: Vibrant sunlit forest & mountain horizon masked cleanly inside portal! */}
        <g clipPath="url(#a176-portalMask)">
          <image
            href={content.secondaryPhoto || ATELIER_PHOTOS.forest}
            x="160"
            y="120"
            width="680"
            height="740"
            preserveAspectRatio="xMidYMid slice"
          />
          {/* Subtle inner depth vignette right along the torn concrete overhang */}
          <path
            d="M 330 215 L 415 178 L 495 204 L 598 164 L 688 228 L 725 322 L 758 418 L 716 535 L 748 648 L 668 742 L 568 786 L 452 762 L 348 806 L 266 712 L 235 588 L 278 486 L 242 365 L 288 274 Z"
            fill="none"
            stroke="rgba(0,0,0,0.42)"
            strokeWidth="22"
          />
        </g>
      </svg>
    </AtelierCanvas>
  );
};

/* ============================================================================
   177. THE IMPOSSIBLE REFLECTION
   Cinematic architectural mirror manipulation: a dark-silhouetted figure faces
   a towering arched brass mirror whose glass opens into an impossibly bright,
   expansive neoclassical marble world!
============================================================================ */
const TheImpossibleReflection: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#d4a353';

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor="#12100f"
      inkColor="#fbf5e8"
      dark
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      grainOpacity={0.14}
    >
      {/* Dim warm-timber architectural room surrounding the mirror */}
      <img
        src={content.primaryPhoto || ATELIER_PHOTOS.timberFacade}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'brightness(0.42) contrast(1.18) saturate(0.75)' }}
      />

      {/* Dark floor plane & soft reflection glow spilling out of the mirror base */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: '22%',
          background: 'linear-gradient(to bottom, #161311 0%, #090807 100%)',
          borderTop: '2px solid rgba(255,255,255,0.08)',
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          left: wide ? '44%' : '22%',
          bottom: '4%',
          width: wide ? '42%' : '56%',
          height: '18%',
          background: `radial-gradient(ellipse at center, ${accent}55 0%, transparent 72%)`,
        }}
      />

      {/* GRAND FLOOR-STANDING ARCHED BRASS MIRROR REVEALING AN IMPOSSIBLE WORLD */}
      <div
        className="absolute"
        style={{
          left: wide ? '46%' : '25%',
          top: wide ? '10%' : '12%',
          width: wide ? '38%' : '56%',
          height: wide ? '74%' : '68%',
          borderRadius: '999px 999px 8px 8px',
          border: `10px solid ${accent}`,
          boxShadow: '0 32px 72px rgba(0,0,0,0.75), inset 0 0 28px rgba(0,0,0,0.35)',
          overflow: 'hidden',
          backgroundColor: '#1e293b',
        }}
      >
        {/* Inside Mirror: Completely different radiant classical marble world + sunlit executive! */}
        <img
          src={content.secondaryPhoto || ATELIER_PHOTOS.marbleCourtyard}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'contrast(1.08) saturate(1.16) brightness(1.06)' }}
        />
        {/* Crisp reflected sunlit figure standing confidently inside the alternate reality */}
        <img
          src={ATELIER_PHOTOS.cutoutExec}
          alt=""
          className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[66%] w-auto object-contain"
          style={{
            transform: 'translateX(-50%) scaleX(-1)',
            filter: 'brightness(1.08) contrast(1.05) drop-shadow(0 12px 24px rgba(0,0,0,0.35))',
          }}
        />
        {/* Realistic diagonal specular glass reflection streak */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 24%, transparent 25%, transparent 56%, rgba(255,255,255,0.16) 57%, transparent 72%)',
          }}
        />
      </div>

      {/* FOREGROUND DARK-RIM-LIT SILHOUETTE STANDING BEFORE THE MIRROR */}
      <img
        src={ATELIER_PHOTOS.cutoutExec}
        alt=""
        className="absolute bottom-0 pointer-events-none"
        style={{
          left: wide ? '18%' : '4%',
          height: wide ? '72%' : '58%',
          width: 'auto',
          objectFit: 'contain',
          filter: 'brightness(0.14) contrast(1.4) drop-shadow(18px 8px 28px rgba(0,0,0,0.75))',
        }}
      />
    </AtelierCanvas>
  );
};

/* ============================================================================
   178. GRAVITY REVERSED
   Surreal photographic compositing: inside a soaring architectural hall,
   oversized documents, folders, chairs & brass desk lamps float weightlessly
   toward the ceiling while one grounded person stands calmly below.
============================================================================ */
const GravityReversed: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const accent = content.accentColor || '#d45a38';

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor="#161b22"
      inkColor="#fbf7ef"
      dark
      headline={content.headline}
      headlineFont="tpl-font-oswald"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      grainOpacity={0.14}
    >
      {/* Dramatic dark architectural hall photograph */}
      <img
        src={content.primaryPhoto || ATELIER_PHOTOS.library}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'brightness(0.56) contrast(1.18) saturate(0.8)' }}
      />
      {/* Upward skylight atmospheric glow pulling eye toward the ceiling */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 42% at 50% 8%, rgba(254,243,199,0.36) 0%, rgba(15,23,42,0.52) 72%, rgba(9,12,18,0.82) 100%)',
        }}
      />

      {/* FLOATING GRAVITY-REVERSED DOCUMENTS, FOLDERS, CHAIR & LAMP RISING TOWARD CEILING */}
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
        <defs>
          <filter id="a178-floatShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="14" dy="26" stdDeviation="16" floodColor="#000000" floodOpacity="0.58" />
          </filter>
        </defs>

        <g filter="url(#a178-floatShadow)">
          {/* Upside-down Modernist Swivel Chair & Desk Lamp floating near upper left */}
          <g transform="translate(205 255) rotate(148)">
            <rect x="-56" y="-12" width="112" height="18" rx="6" fill="#2c3e50" stroke="#0f172a" strokeWidth="3" />
            <rect x="-46" y="-92" width="92" height="72" rx="14" fill={accent} stroke="#0f172a" strokeWidth="3" />
            <line x1="0" y1="6" x2="0" y2="66" stroke="#cbd5e1" strokeWidth="10" />
            <line x1="-42" y1="66" x2="42" y2="66" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
          </g>

          {/* Upside-down Brass Architect Lamp hovering upper right */}
          <g transform="translate(795 235) rotate(-135)">
            <ellipse cx="0" cy="78" rx="34" ry="10" fill="#d9a441" stroke="#0f172a" strokeWidth="3" />
            <polyline points="0,74 34,16 -18,-36" fill="none" stroke="#d9a441" strokeWidth="8" strokeLinecap="round" />
            <polygon points="-46,-56 12,-56 -4,-18 -30,-18" fill="#fef3c7" stroke="#0f172a" strokeWidth="3" />
          </g>

          {/* Drifting Archival Folders, Contract Sheets & Blueprint Rolls ascending skyward */}
          {[
            { x: 165, y: 515, w: 124, h: 158, rot: -26, fill: '#fbf7ef', accentBar: accent },
            { x: 355, y: 365, w: 138, h: 98, rot: 19, fill: '#e6be7a', accentBar: '#1c1917' },
            { x: 645, y: 395, w: 128, h: 164, rot: 28, fill: '#fffdf8', accentBar: '#2563eb' },
            { x: 815, y: 525, w: 118, h: 88, rot: -22, fill: '#fef08a', accentBar: accent },
            { x: 485, y: 195, w: 132, h: 168, rot: -11, fill: '#fffdf8', accentBar: accent },
            { x: 265, y: 695, w: 96, h: 124, rot: 36, fill: '#f1f5f9', accentBar: '#0f766e' },
            { x: 745, y: 685, w: 102, h: 132, rot: -32, fill: '#fbf7ef', accentBar: accent },
          ].map((doc, idx) => (
            <g key={idx} transform={`translate(${doc.x} ${doc.y}) rotate(${doc.rot})`}>
              <rect x={-doc.w / 2} y={-doc.h / 2} width={doc.w} height={doc.h} rx="4" fill={doc.fill} stroke="#1c1917" strokeWidth="2.5" />
              <rect x={-doc.w / 2 + 16} y={-doc.h / 2 + 20} width={doc.w * 0.56} height="10" rx="2" fill={doc.accentBar} />
              <line x1={-doc.w / 2 + 16} y1={-doc.h / 2 + 48} x2={doc.w / 2 - 16} y2={-doc.h / 2 + 48} stroke="#94a3b8" strokeWidth="4" />
              <line x1={-doc.w / 2 + 16} y1={-doc.h / 2 + 68} x2={doc.w / 2 - 28} y2={-doc.h / 2 + 68} stroke="#94a3b8" strokeWidth="4" />
            </g>
          ))}
        </g>
      </svg>

      {/* SINGLE GROUNDED, SERENE EXECUTIVE ANCHORED FIRMLY AT BOTTOM CENTER */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          width: '62%',
          height: '46%',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            width: '72%',
            height: 28,
            borderRadius: '50%',
            background: 'rgba(0,0,0,0.68)',
            filter: 'blur(10px)',
          }}
        />
        <img
          src={ATELIER_PHOTOS.cutoutExec}
          alt=""
          className="h-full w-auto object-contain relative z-10"
          style={{ filter: 'contrast(1.08) brightness(0.95) drop-shadow(0 18px 26px rgba(0,0,0,0.65))' }}
        />
      </div>
    </AtelierCanvas>
  );
};

/* ============================================================================
   179. BEYOND THE CANVAS
   Dimensional 3D illusion composite: a thick gallery print rests tilted on
   warm studio travertine while the foreground editorial subject & botanical
   branches physically break OUT past the mat frame casting real drop shadows!
============================================================================ */
const BeyondTheCanvas: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#e4ded3';
  const accent = content.accentColor || '#c8553d';

  return (
    <AtelierCanvas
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
      grainOpacity={0.18}
    >
      {/* Subtle diagonal gallery sunlight wash across studio wall */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,252,245,0.55) 0%, rgba(255,252,245,0) 56%, rgba(45,35,24,0.14) 100%)',
        }}
      />

      {/* Colored geometric accent shadow block tucked behind the tilted print */}
      <div
        className="absolute"
        style={{
          left: '17%',
          top: '18%',
          width: '68%',
          height: '66%',
          backgroundColor: accent,
          transform: 'rotate(4deg)',
          opacity: 0.92,
        }}
      />

      {/* PHYSICAL GALLERY PHOTOGRAPH PRINT FRAME (tilted -3deg with museum mat border) */}
      <div
        className="absolute bg-[#faf7f0]"
        style={{
          left: '14%',
          top: '15%',
          width: '68%',
          height: '68%',
          padding: '4.5%',
          transform: 'rotate(-3deg)',
          boxShadow: '22px 34px 58px rgba(24,20,16,0.34), 0 4px 14px rgba(0,0,0,0.12)',
        }}
      >
        <div className="w-full h-full overflow-hidden relative bg-slate-900">
          <img
            src={content.primaryPhoto || ATELIER_PHOTOS.skyscrapers}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: 'contrast(1.1) saturate(1.06)' }}
          />
        </div>
      </div>

      {/* BREAKING BEYOND THE CANVAS: Botanical blossom branch bursting out top-right edge */}
      <img
        src={ATELIER_PHOTOS.cutoutBlossom}
        alt=""
        className="absolute pointer-events-none"
        style={{
          right: '2%',
          top: '6%',
          width: '44%',
          height: 'auto',
          transform: 'rotate(12deg)',
          filter: 'drop-shadow(18px 26px 18px rgba(24,20,16,0.36))',
        }}
      />

      {/* BREAKING BEYOND THE CANVAS: Foreground Editorial Subject emerging OVER the bottom & left mat frame! */}
      <img
        src={content.secondaryPhoto || ATELIER_PHOTOS.cutoutNomad}
        alt=""
        className="absolute bottom-0 left-[6%] pointer-events-none"
        style={{
          height: '74%',
          width: 'auto',
          objectFit: 'contain',
          filter: 'drop-shadow(26px 18px 26px rgba(18,16,14,0.48)) contrast(1.06)',
        }}
      />
    </AtelierCanvas>
  );
};

/* ============================================================================
   180. THE HUMAN BLUEPRINT
   Sophisticated monochromatic portrait partially transforming into copper
   architectural drawings, technical elevation crosshairs & transparent layers.
============================================================================ */
const TheHumanBlueprint: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#141921';
  const copper = content.accentColor || '#d48454';

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf5eb"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="bottom"
      headlineScrim
      logoUrl={content.logoUrl}
      grainOpacity={0.16}
    >
      {/* Left/Center: High-contrast Silver-Gelatin Monochrome Portrait */}
      <img
        src={content.primaryPhoto || ATELIER_PHOTOS.execPortrait}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          objectPosition: 'center 18%',
          filter: 'grayscale(100%) contrast(1.24) brightness(0.84)',
        }}
      />

      {/* Right Half Blueprint Dissolve Mask (seamless architectural slate overlay blending across face!) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(104deg, transparent 36%, rgba(18,28,44,0.72) 52%, rgba(16,25,38,0.92) 78%)`,
        }}
      />

      {/* COPPER ARCHITECTURAL DRAFTING DRAWINGS, VITRUVIAN ARCS & ELEVATION LAYERS */}
      <svg viewBox="0 0 1000 1120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Fine architectural blueprint grid over right side */}
        <g stroke={copper} strokeOpacity="0.16" strokeWidth="1.2">
          {Array.from({ length: 14 }, (_, i) => (
            <line key={`v${i}`} x1={440 + i * 44} y1="0" x2={440 + i * 44} y2="1120" />
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <line key={`h${i}`} x1="440" y1={i * 48} x2="1000" y2={i * 48} />
          ))}
        </g>

        {/* Precision Golden-Ratio & Cranial Drafting Geometry intersecting portrait seamlessly */}
        <g fill="none" stroke={copper} strokeLinecap="round">
          <circle cx="515" cy="435" r="245" strokeWidth="2.4" strokeOpacity="0.82" />
          <circle cx="515" cy="435" r="168" strokeWidth="1.6" strokeDasharray="10 8" strokeOpacity="0.7" />
          <circle cx="515" cy="435" r="345" strokeWidth="1.4" strokeOpacity="0.45" />
          {/* Orthogonal structural elevation axis lines */}
          <line x1="515" y1="60" x2="515" y2="1040" strokeWidth="2" strokeOpacity="0.78" />
          <line x1="160" y1="435" x2="940" y2="435" strokeWidth="1.8" strokeOpacity="0.65" />
          <line x1="515" y1="435" x2="865" y2="165" strokeWidth="1.8" strokeDasharray="6 6" strokeOpacity="0.75" />
          <line x1="515" y1="435" x2="885" y2="735" strokeWidth="1.8" strokeDasharray="6 6" strokeOpacity="0.75" />

          {/* Architectural Isometric Wireframe Tower emerging out of right shoulder/temple */}
          <polygon points="620,270 765,195 910,270 765,345" strokeWidth="2.4" />
          <polyline points="620,270 620,665 765,740 910,665 910,270" strokeWidth="2.4" />
          <line x1="765" y1="345" x2="765" y2="740" strokeWidth="2.4" />
          {/* Internal floorplate slices */}
          {[420, 505, 590].map(fy => (
            <polyline key={fy} points={`620,${fy} 765,${fy + 75} 910,${fy}`} strokeWidth="1.4" strokeOpacity="0.62" />
          ))}

          {/* Precision calibration crosshairs & technical tick nodes */}
          {[
            [515, 190],
            [760, 435],
            [515, 680],
            [620, 270],
            [765, 740],
          ].map(([nx, ny], i) => (
            <g key={i} transform={`translate(${nx} ${ny})`}>
              <circle r="7" fill={bg} stroke={copper} strokeWidth="2.5" />
              <circle r="2.5" fill={copper} />
            </g>
          ))}
        </g>
      </svg>
    </AtelierCanvas>
  );
};

/* ============================================================================
   181. PARALLEL WORLDS
   Zero conventional split-screen! A curved architectural ribbon tunnel acts
   as a natural perspective lens whose vanishing point & rhythmic ribs merge
   seamlessly into a bright cobalt Mediterranean staircase world beyond!
============================================================================ */
const ParallelWorlds: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor="#101722"
      inkColor="#fbf7ef"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      grainOpacity={0.12}
    >
      {/* OUTER ARCHITECTURAL PERSPECTIVE ENVIRONMENT: Sweeping Ribbon Tunnel */}
      <img
        src={content.primaryPhoto || ATELIER_PHOTOS.ribbonTunnel}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'contrast(1.14) saturate(0.75)' }}
      />

      {/* SEAMLESS PERSPECTIVE TRANSITION MASK: Second World emerging organically through the tunnel's arched portal! */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 36% 52% at 50% 50%, rgba(0,0,0,1) 34%, rgba(0,0,0,0.88) 54%, rgba(0,0,0,0) 78%)',
          maskImage:
            'radial-gradient(ellipse 36% 52% at 50% 50%, rgba(0,0,0,1) 34%, rgba(0,0,0,0.88) 54%, rgba(0,0,0,0) 78%)',
        }}
      >
        <img
          src={content.secondaryPhoto || ATELIER_PHOTOS.blueStairs}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'contrast(1.12) saturate(1.24) brightness(1.06)' }}
        />
      </div>

      {/* Subtle architectural perspective ring glow harmonizing both realities */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 40% 56% at 50% 50%, transparent 48%, rgba(255,244,214,0.22) 60%, transparent 72%)',
        }}
      />
    </AtelierCanvas>
  );
};

/* ============================================================================
   182. THE GIANT HAND
   Surreal depth-of-field miniature diorama: a softly blurred sunlit European
   cityscape backdrop with an enormous sculptural hand reaching down from the
   sky gently placing a miniature terracotta-and-ivory tower into the street!
============================================================================ */
const TheGiantHand: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const accent = content.accentColor || '#d45a38';

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor="#e8dfd2"
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      grainOpacity={0.14}
    >
      {/* Shallow Depth-of-Field Softly Blurred Sunlit Miniature City Environment */}
      <img
        src={content.primaryPhoto || ATELIER_PHOTOS.marbleCourtyard}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'blur(3.5px) brightness(0.96) saturate(0.92) scale(1.06)' }}
      />

      {/* Crisp In-Focus Miniature Architectural Diorama Foreground + Enormous Sculptural Hand */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="a182-skin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f2ccb0" />
            <stop offset="55%" stopColor="#d89e78" />
            <stop offset="100%" stopColor="#a86d49" />
          </linearGradient>
          <filter id="a182-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="14" dy="24" stdDeviation="16" floodColor="#1c140e" floodOpacity="0.42" />
          </filter>
        </defs>

        {/* Warm architectural tabletop diorama plane at bottom */}
        <polygon points="0,735 1000,705 1000,1000 0,1000" fill="#dfd5c5" stroke="#1c1917" strokeWidth="2.5" />

        {/* Miniature Grounded Buildings flanking the empty central slot */}
        <g filter="url(#a182-shadow)" stroke="#1c1917" strokeWidth="2.5">
          <rect x="115" y="615" width="128" height="175" fill="#faf5eb" />
          <polygon points="105,615 179,555 253,615" fill="#334155" />
          <rect x="262" y="665" width="112" height="125" fill="#e5d9c5" />

          <rect x="655" y="635" width="136" height="155" fill="#faf5eb" />
          <polygon points="645,635 723,572 801,635" fill="#2a7b76" />
          <rect x="810" y="595" width="115" height="195" fill="#d9c9b2" />
        </g>

        {/* Cast shadow directly below the suspended miniature hero building */}
        <ellipse cx="515" cy="795" rx="92" ry="18" fill="#1c140e" opacity="0.34" />

        {/* SUSPENDED MINIATURE HERO BUILDING BEING PLACED GENTLY INTO POSITION */}
        <g transform="translate(515 620) rotate(-3)" filter="url(#a182-shadow)">
          <rect x="-72" y="-112" width="144" height="192" fill="#fffaf0" stroke="#1c1917" strokeWidth="3.5" />
          <polygon points="-86,-112 0,-182 86,-112" fill={accent} stroke="#1c1917" strokeWidth="3.5" />
          <rect x="-46" y="-76" width="32" height="44" fill="#fde68a" stroke="#1c1917" strokeWidth="2.5" />
          <rect x="14" y="-76" width="32" height="44" fill="#fde68a" stroke="#1c1917" strokeWidth="2.5" />
          <rect x="-20" y="6" width="40" height="74" fill="#1e3a5f" stroke="#1c1917" strokeWidth="2.5" />
        </g>

        {/* ENORMOUS SCULPTURAL HAND REACHING DOWN FROM UPPER RIGHT SKY PINCHING THE MINIATURE ROOF */}
        <g filter="url(#a182-shadow)">
          {/* Tailored dark charcoal coat cuff & crisp white shirt edge */}
          <polygon points="825,-60 1120,25 1045,275 735,175" fill="#1e293b" stroke="#0f172a" strokeWidth="3.5" />
          <polygon points="735,175 1045,275 1020,312 712,212" fill="#fbf7ef" stroke="#1c1917" strokeWidth="3" />
          {/* Sculptural forearm, palm & curved thumb/index finger carefully pinching roof peak! */}
          <path
            d="M 728 198 C 665 282, 595 340, 565 445 C 556 476, 588 492, 608 462 C 632 426, 652 385, 695 362 L 732 465 C 745 505, 795 495, 788 442 L 765 340 C 835 322, 915 335, 995 292 Z"
            fill="url(#a182-skin)"
            stroke="#5c3a21"
            strokeWidth="3.5"
          />
          {/* Front thumb resting delicately on the left roof slope */}
          <path
            d="M 655 318 C 565 332, 488 372, 466 442 C 455 476, 495 495, 518 465 C 542 432, 595 402, 665 395 Z"
            fill="url(#a182-skin)"
            stroke="#5c3a21"
            strokeWidth="3.5"
          />
        </g>
      </svg>
    </AtelierCanvas>
  );
};

/* ============================================================================
   183. A WORLD WITHIN
   Studio product photography on obsidian slate: a luminous transparent crystal
   glass sphere refracting an entire vibrant miniature urban & botanical world
   with realistic glass caustics, specular highlights & subtle depth shadows!
============================================================================ */
const AWorldWithin: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#0c1119';
  const accent = content.accentColor || '#38bdf8';

  return (
    <AtelierCanvas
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
      grainOpacity={0.1}
    >
      {/* Dramatic dark studio cyclorama gradient & reflective slate tabletop */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 44%, #1f2b3d 0%, ${bg} 66%, #05080d 100%)`,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: '26%',
          background: 'linear-gradient(to bottom, #131a26 0%, #070a10 100%)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      />

      {/* Luminous Caustic Refraction Pool projected beneath the crystal orb onto the dark table */}
      <div
        className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          bottom: '12%',
          width: '54%',
          height: '12%',
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, ${accent}75 0%, rgba(253,224,71,0.28) 44%, transparent 74%)`,
          filter: 'blur(10px)',
        }}
      />

      {/* MONUMENTAL TRANSPARENT CRYSTAL SPHERE CONTAINING A MINIATURE ECOSYSTEM */}
      <div
        className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden"
        style={{
          width: format === 'portrait' ? '76%' : '62%',
          aspectRatio: '1 / 1',
          boxShadow: `0 38px 80px rgba(0,0,0,0.78), 0 0 0 2px rgba(255,255,255,0.26), inset 0 0 54px rgba(255,255,255,0.28)`,
        }}
      >
        {/* Inside the glass sphere: Vibrant miniature sunlit city & natural flora */}
        <img
          src={content.primaryPhoto || ATELIER_PHOTOS.skyscrapers}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scale(1.14)', filter: 'contrast(1.12) saturate(1.22)' }}
        />
        {/* Layered lush blossoms flourishing inside lower half of sphere */}
        <img
          src={ATELIER_PHOTOS.cutoutBlossom}
          alt=""
          className="absolute bottom-[-8%] left-[-6%] w-[72%] h-auto object-contain"
          style={{ filter: 'drop-shadow(0 -6px 16px rgba(0,0,0,0.4))' }}
        />
        {/* Spherical Glass Lens Refraction Rim Shading + Curved Studio Softbox Specular Highlights */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle at 32% 26%, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.08) 26%, transparent 56%, rgba(6,12,24,0.52) 92%, ${accent}88 100%)`,
          }}
        />
        <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full pointer-events-none">
          <path
            d="M 88 134 A 152 152 0 0 1 196 48"
            fill="none"
            stroke="rgba(255,255,255,0.78)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 292 318 A 152 152 0 0 1 215 352"
            fill="none"
            stroke="rgba(254,240,138,0.55)"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </AtelierCanvas>
  );
};

/* ============================================================================
   184. TIME CAPSULE
   Dimensional photographic collage on warm studio linen: an opened vintage
   leather suitcase erupts upward with layered eras of technology & business —
   1904 botanical plate, misty steel grid, archive cathedral & chrome skyline!
============================================================================ */
const TimeCapsule: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#ede6d8';
  const accent = content.accentColor || '#b8502e';

  const eraCards = [
    { src: ATELIER_PHOTOS.haeckelLight, left: '12%', top: '16%', w: '24%', rot: -16, z: 10 },
    { src: ATELIER_PHOTOS.mistyTowers, left: '28%', top: '8%', w: '26%', rot: -5, z: 15 },
    { src: content.primaryPhoto || ATELIER_PHOTOS.library, left: '47%', top: '10%', w: '26%', rot: 7, z: 20 },
    { src: content.secondaryPhoto || ATELIER_PHOTOS.chromeSculpture, left: '65%', top: '18%', w: '25%', rot: 17, z: 25 },
  ];

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      grainOpacity={0.18}
    >
      {/* Radiating subtle brass timeline trajectory arcs emerging from open suitcase */}
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        <g fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="2.5" strokeDasharray="8 8">
          <path d="M 600 560 Q 320 420 210 220" />
          <path d="M 600 560 Q 480 340 430 140" />
          <path d="M 600 560 Q 720 340 765 150" />
          <path d="M 600 560 Q 890 420 980 230" />
        </g>
      </svg>

      {/* FAN OF LAYERED DIMENSIONAL PHOTOGRAPHIC ERA ARTIFACTS EMERGING FROM SUITCASE */}
      {eraCards.map((c, idx) => (
        <div
          key={idx}
          className="absolute bg-[#fffdf8] p-2.5"
          style={{
            left: c.left,
            top: c.top,
            width: c.w,
            aspectRatio: '4 / 3',
            transform: `rotate(${c.rot}deg)`,
            zIndex: c.z,
            boxShadow: '0 22px 44px rgba(24,20,16,0.28), 0 4px 10px rgba(0,0,0,0.12)',
            border: '1px solid rgba(28,25,23,0.14)',
          }}
        >
          <img
            src={c.src}
            alt=""
            className="w-full h-full object-cover"
            style={{
              filter:
                idx === 0
                  ? 'sepia(24%) contrast(1.06)'
                  : idx === 1
                  ? 'grayscale(65%) contrast(1.12)'
                  : 'contrast(1.08) saturate(1.12)',
            }}
          />
        </div>
      ))}

      {/* OPENED VINTAGE BRASS-BUCKLED LEATHER SUITCASE AT BOTTOM CENTER */}
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full z-30 pointer-events-none">
        <defs>
          <filter id="a184-caseShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="20" stdDeviation="16" floodColor="#1c140e" floodOpacity="0.38" />
          </filter>
        </defs>
        <g transform="translate(600 610)" filter="url(#a184-caseShadow)">
          {/* Open dark velvet interior glow */}
          <polygon points="-245,-52 245,-52 215,-118 -215,-118" fill="#2c1910" stroke="#1c1917" strokeWidth="3.5" />
          {/* Main warm saddle-leather suitcase base */}
          <rect x="-252" y="-52" width="504" height="162" rx="18" fill="#7c4324" stroke="#1c1917" strokeWidth="4" />
          {/* Leather corner reinforcements & brass studs */}
          <path d="M -252 -24 L -212 -52 L -252 -52 Z" fill="#4a2511" />
          <path d="M 252 -24 L 212 -52 L 252 -52 Z" fill="#4a2511" />
          {/* Twin vertical leather straps & polished brass buckles */}
          <rect x="-152" y="-52" width="32" height="162" fill="#592e16" stroke="#1c1917" strokeWidth="2.5" />
          <rect x="120" y="-52" width="32" height="162" fill="#592e16" stroke="#1c1917" strokeWidth="2.5" />
          <rect x="-160" y="18" width="48" height="34" rx="5" fill="#d9a441" stroke="#1c1917" strokeWidth="3" />
          <rect x="112" y="18" width="48" height="34" rx="5" fill="#d9a441" stroke="#1c1917" strokeWidth="3" />
          {/* Stitched vintage travel handle */}
          <path d="M -52 110 L -52 134 C -52 146, 52 146, 52 134 L 52 110" fill="none" stroke="#4a2511" strokeWidth="14" strokeLinecap="round" />
        </g>
      </svg>
    </AtelierCanvas>
  );
};

/* ============================================================================
   185. LAYERS OF REALITY
   Architectural visualization meets conceptual photography: a single urban
   scene separates into 4 suspended isometric photographic strata revealing
   hidden transit grids, structural blueprints & natural ecosystems underneath!
============================================================================ */
const LayersOfReality: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#131b26';
  const accent = content.accentColor || '#e2984b';
  const wide = isWideFormat(format);

  const layers = [
    {
      label: 'SURFACE',
      top: wide ? '12%' : '14%',
      img: content.primaryPhoto || ATELIER_PHOTOS.skyscrapers,
      filter: 'contrast(1.1) saturate(1.15)',
      tint: 'rgba(255,255,255,0.06)',
    },
    {
      label: 'ARCHITECTURE',
      top: wide ? '30%' : '32%',
      img: ATELIER_PHOTOS.marbleCourtyard,
      filter: 'grayscale(30%) contrast(1.12)',
      tint: 'rgba(226,152,75,0.16)',
    },
    {
      label: 'INFRASTRUCTURE',
      top: wide ? '48%' : '50%',
      img: ATELIER_PHOTOS.library,
      filter: 'grayscale(100%) contrast(1.3) brightness(0.85)',
      tint: 'rgba(56,189,248,0.22)',
    },
    {
      label: 'FOUNDATION',
      top: wide ? '66%' : '68%',
      img: content.secondaryPhoto || ATELIER_PHOTOS.forest,
      filter: 'contrast(1.08) saturate(1.2)',
      tint: 'rgba(16,185,129,0.18)',
    },
  ];

  return (
    <AtelierCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf7ef"
      dark
      headline={content.headline}
      headlineFont="tpl-font-grotesk"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      grainOpacity={0.14}
    >
      {/* Subtle architectural elevation vertical guide lines tying all 4 strata together */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        <g stroke={accent} strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="6 8">
          <line x1="250" y1="120" x2="250" y2="900" />
          <line x1="500" y1="80" x2="500" y2="940" />
          <line x1="750" y1="120" x2="750" y2="900" />
        </g>
      </svg>

      {/* 4 SUSPENDED ISOMETRIC PHOTOGRAPHIC STRATA STACKED IN DEEP 3D PERSPECTIVE */}
      <div className="absolute inset-0 flex items-center justify-center">
        {[...layers].reverse().map((layer, revIdx) => {
          const idx = layers.length - 1 - revIdx;
          return (
            <div
              key={layer.label}
              className="absolute"
              style={{
                top: layer.top,
                width: wide ? '42%' : '58%',
                aspectRatio: '1 / 1',
                transform: 'perspective(1100px) rotateX(58deg) rotateZ(-42deg)',
                zIndex: 10 + (4 - idx) * 5,
                boxShadow: `-22px 26px 42px rgba(0,0,0,0.65), 0 0 0 3px ${idx === 0 ? accent : 'rgba(255,255,255,0.42)'}`,
                overflow: 'hidden',
                backgroundColor: '#1e293b',
              }}
            >
              <img
                src={layer.img}
                alt=""
                className="w-full h-full object-cover"
                style={{ filter: layer.filter }}
              />
              <div className="absolute inset-0" style={{ backgroundColor: layer.tint }} />
            </div>
          );
        })}
      </div>
    </AtelierCanvas>
  );
};

/* ============================================================================
   ATELIER BATCH 1 REGISTRY EXPORT (Templates 176–185: Photographic Manipulation)
============================================================================ */
export const ATELIER_BATCH_1: TemplateDefinition[] = [
  {
    id: 'atelier-176-through-another-reality',
    name: 'Through Another Reality',
    category: 'Photography-based',
    tags: ['atelier', 'photomontage', 'surreal', 'portal', 'torn-paper', 'text-free'],
    supportedFormats: ['portrait', 'square', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.library,
      secondaryPhoto: ATELIER_PHOTOS.forest,
      accentColor: '#e8983c',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Outer Workplace Photograph', presets: ATELIER_PHOTO_PRESETS },
      secondaryPhoto: { label: 'Hidden Portal Photograph', presets: ATELIER_PHOTO_PRESETS },
      accentSwatches: ['#e8983c', '#38bdf8', '#34d399', '#e05a47'],
    }),
    component: ThroughAnotherReality,
  },
  {
    id: 'atelier-177-impossible-reflection',
    name: 'The Impossible Reflection',
    category: 'Photography-based',
    tags: ['atelier', 'photomontage', 'surreal', 'mirror', 'reflection', 'text-free'],
    supportedFormats: ['portrait', 'square', 'landscape'],
    defaultFormat: 'portrait',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.timberFacade,
      secondaryPhoto: ATELIER_PHOTOS.marbleCourtyard,
      accentColor: '#d4a353',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Room Wall Photograph', presets: ATELIER_PHOTO_PRESETS },
      secondaryPhoto: { label: 'Mirror Reflection World', presets: ATELIER_PHOTO_PRESETS },
      accentSwatches: ['#d4a353', '#c8553d', '#94a3b8', '#34d399'],
    }),
    component: TheImpossibleReflection,
  },
  {
    id: 'atelier-178-gravity-reversed',
    name: 'Gravity Reversed',
    category: 'Photography-based',
    tags: ['atelier', 'photomontage', 'surreal', 'floating', 'office', 'text-free'],
    supportedFormats: ['portrait', 'square'],
    defaultFormat: 'portrait',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.library,
      accentColor: '#d45a38',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Interior Environment Photo', presets: ATELIER_PHOTO_PRESETS },
      accentSwatches: ['#d45a38', '#2563eb', '#0f766e', '#d9a441'],
    }),
    component: GravityReversed,
  },
  {
    id: 'atelier-179-beyond-the-canvas',
    name: 'Beyond the Canvas',
    category: 'Photography-based',
    tags: ['atelier', '3d-illusion', 'cutout', 'dimensional', 'out-of-bounds', 'text-free'],
    supportedFormats: ['square', 'portrait'],
    defaultFormat: 'square',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.skyscrapers,
      secondaryPhoto: ATELIER_PHOTOS.cutoutNomad,
      bgColor: '#e4ded3',
      accentColor: '#c8553d',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Framed Print Photograph', presets: ATELIER_PHOTO_PRESETS },
      secondaryPhoto: { label: 'Foreground Cutout Subject', presets: ATELIER_CUTOUT_PRESETS },
      bgSwatches: ['#e4ded3', '#dfe5e8', '#ece7de', '#e5e8e4'],
      accentSwatches: ['#c8553d', '#1d4ed8', '#0f766e', '#d9a441'],
    }),
    component: BeyondTheCanvas,
  },
  {
    id: 'atelier-180-human-blueprint',
    name: 'The Human Blueprint',
    category: 'Editorial and magazine-style',
    tags: ['atelier', 'portrait', 'blueprint', 'monochrome', 'copper', 'architecture'],
    supportedFormats: ['portrait', 'square'],
    defaultFormat: 'portrait',
    defaultContent: atelierDefaults({
      headline: 'Designed from within.',
      primaryPhoto: ATELIER_PHOTOS.execPortrait,
      bgColor: '#141921',
      accentColor: '#d48454',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Portrait Photograph', presets: ATELIER_PHOTO_PRESETS },
      bgSwatches: ['#141921', '#18151d', '#121f1e', '#1c1917'],
      accentSwatches: ['#d48454', '#e8b954', '#38bdf8', '#f472b6'],
    }),
    component: TheHumanBlueprint,
  },
  {
    id: 'atelier-181-parallel-worlds',
    name: 'Parallel Worlds',
    category: 'Photography-based',
    tags: ['atelier', 'photomontage', 'perspective', 'architecture', 'transition', 'text-free'],
    supportedFormats: ['blog', 'landscape', 'square'],
    defaultFormat: 'blog',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.ribbonTunnel,
      secondaryPhoto: ATELIER_PHOTOS.blueStairs,
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Foreground Perspective Photo', presets: ATELIER_PHOTO_PRESETS },
      secondaryPhoto: { label: 'Inner Horizon World Photo', presets: ATELIER_PHOTO_PRESETS },
    }),
    component: ParallelWorlds,
  },
  {
    id: 'atelier-182-giant-hand',
    name: 'The Giant Hand',
    category: 'Photography-based',
    tags: ['atelier', 'surreal', 'miniature', 'diorama', 'real-estate', 'text-free'],
    supportedFormats: ['square', 'portrait'],
    defaultFormat: 'square',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.marbleCourtyard,
      accentColor: '#d45a38',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Background Environment Photo', presets: ATELIER_PHOTO_PRESETS },
      accentSwatches: ['#d45a38', '#2563eb', '#0f766e', '#d9a441'],
    }),
    component: TheGiantHand,
  },
  {
    id: 'atelier-183-world-within',
    name: 'A World Within',
    category: 'Photography-based',
    tags: ['atelier', 'glass', 'refraction', 'sphere', 'ecosystem', 'studio', 'text-free'],
    supportedFormats: ['square', 'portrait'],
    defaultFormat: 'square',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.skyscrapers,
      bgColor: '#0c1119',
      accentColor: '#38bdf8',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Ecosystem Inside Glass Sphere', presets: ATELIER_PHOTO_PRESETS },
      bgSwatches: ['#0c1119', '#14111f', '#0b1b1c', '#1a1514'],
      accentSwatches: ['#38bdf8', '#f2b84b', '#34d399', '#fb7185'],
    }),
    component: AWorldWithin,
  },
  {
    id: 'atelier-184-time-capsule',
    name: 'Time Capsule',
    category: 'Editorial and magazine-style',
    tags: ['atelier', 'collage', 'vintage', 'evolution', 'suitcase', 'dimensional', 'text-free'],
    supportedFormats: ['landscape', 'blog', 'square'],
    defaultFormat: 'landscape',
    defaultContent: atelierDefaults({
      primaryPhoto: ATELIER_PHOTOS.library,
      secondaryPhoto: ATELIER_PHOTOS.chromeSculpture,
      bgColor: '#ede6d8',
      accentColor: '#b8502e',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Era 3 Photograph', presets: ATELIER_PHOTO_PRESETS },
      secondaryPhoto: { label: 'Modern Era Photograph', presets: ATELIER_PHOTO_PRESETS },
      bgSwatches: ['#ede6d8', '#e5eaec', '#ebe5df', '#e9ede8'],
      accentSwatches: ['#b8502e', '#1d4ed8', '#0f766e', '#d9a441'],
    }),
    component: TimeCapsule,
  },
  {
    id: 'atelier-185-layers-of-reality',
    name: 'Layers of Reality',
    category: 'Photography-based',
    tags: ['atelier', 'isometric', 'layers', 'architecture', 'urban', 'visualization'],
    supportedFormats: ['portrait', 'square', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: atelierDefaults({
      headline: 'Beneath the surface.',
      primaryPhoto: ATELIER_PHOTOS.skyscrapers,
      secondaryPhoto: ATELIER_PHOTOS.forest,
      bgColor: '#131b26',
      accentColor: '#e2984b',
    }),
    fields: buildAtelierFields({
      primaryPhoto: { label: 'Top Surface Layer Photo', presets: ATELIER_PHOTO_PRESETS },
      secondaryPhoto: { label: 'Foundation Layer Photo', presets: ATELIER_PHOTO_PRESETS },
      bgSwatches: ['#131b26', '#181521', '#102020', '#1c1816'],
      accentSwatches: ['#e2984b', '#38bdf8', '#34d399', '#e05a47'],
    }),
    component: LayersOfReality,
  },
];
