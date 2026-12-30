import React from 'react';
import {
  PHOTO_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   81. THE BRIDGE
   Monumental stone arch bridge photo split seamlessly from muted monochrome
   slate on left to warm sunlit golden color on right — business transformation.
============================================================================ */
const TheBridge: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#f59e0b';

  return (
    <div style={{ width, height, backgroundColor: '#11161d' }} className="relative overflow-hidden select-none">
      {/* Left Half: Cool Desaturated Past */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'grayscale(100%) contrast(1.18) brightness(0.76)' }}
      />
      {/* Right Half: Warm Luminous Future smoothly blended across center bridge arch */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage: 'linear-gradient(90deg, transparent 36%, black 64%)',
          maskImage: 'linear-gradient(90deg, transparent 36%, black 64%)',
        }}
      >
        <img
          src={content.backgroundImage}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'saturate(1.32) contrast(1.08) brightness(1.02)' }}
        />
      </div>

      {/* Subtle top sky & bottom water legibility fades */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,16,24,0.72) 0%, transparent 42%, transparent 66%, rgba(10,16,24,0.82) 100%)',
        }}
      />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 84px' : wide ? '38px 64px' : tall ? '76px 64px' : '60px 64px' }}
      >
        <h1
          className="tpl-font-playfair font-bold text-white text-center"
          style={{
            fontSize: format === 'blog' ? 88 : wide ? 64 : tall ? 90 : 78,
            lineHeight: 0.98,
            textShadow: '0 10px 32px rgba(0,0,0,0.55)',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        <div className="flex items-end justify-between gap-6">
          <div className="tpl-font-mono uppercase font-bold" style={{ color: '#cbd5e1', fontSize: wide ? 24 : 28, letterSpacing: '0.16em' }}>
            {content.leftWorld}
          </div>
          <div className="tpl-font-mono uppercase font-bold" style={{ color: accent, fontSize: wide ? 24 : 28, letterSpacing: '0.16em' }}>
            {content.rightWorld} →
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   82. THE MAGNIFYING GLASS
   Desaturated background photograph with a gleaming brass-rimmed magnifying
   lens hovering off-center, revealing zoomed full-color clarity inside.
============================================================================ */
const TheMagnifyingGlass: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#eab308';

  const lensSize = format === 'blog' ? 430 : wide ? 310 : tall ? 440 : 400;

  return (
    <div style={{ width, height, backgroundColor: '#12151a' }} className="relative overflow-hidden select-none">
      {/* Desaturated, blurred macro background scene */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'grayscale(100%) brightness(0.45) blur(3px)', transform: 'scale(1.04)' }}
      />

      {/* Brass Magnifying Glass Handle + Zoomed Crystal-Clear Lens */}
      <div
        className="absolute z-10"
        style={{
          right: wide ? '12%' : '12%',
          top: wide ? '14%' : '20%',
          width: lensSize,
          height: lensSize,
        }}
      >
        {/* Brass & Walnut Handle extending bottom-right */}
        <div
          style={{
            position: 'absolute',
            right: -lensSize * 0.24,
            bottom: -lensSize * 0.24,
            width: lensSize * 0.44,
            height: 36,
            borderRadius: 18,
            background: 'linear-gradient(180deg, #f5c469 0%, #92400e 100%)',
            transform: 'rotate(45deg)',
            boxShadow: '0 16px 32px rgba(0,0,0,0.65)',
          }}
        />
        {/* Zoomed Sharp Full-Color Glass Lens */}
        <div
          className="relative w-full h-full rounded-full overflow-hidden"
          style={{
            border: `14px solid ${accent}`,
            boxShadow: '0 32px 68px rgba(0,0,0,0.72), inset 0 0 36px rgba(255,255,255,0.28)',
          }}
        >
          <img
            src={content.backgroundImage}
            alt=""
            className="w-full h-full object-cover"
            style={{ transform: 'scale(1.48)', filter: 'contrast(1.16) saturate(1.24)' }}
          />
          {/* Realistic Curved Glass Glare Reflection */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 65% 32% at 32% 18%, rgba(255,255,255,0.44) 0%, transparent 72%)',
            }}
          />
        </div>
      </div>

      {/* Crisp Typography Anchored in Dark Outer Zone */}
      <div
        className="relative z-20 h-full flex flex-col justify-between"
        style={{
          padding: format === 'blog' ? '64px 80px' : wide ? '44px 60px' : tall ? '76px 64px' : '64px 64px',
          maxWidth: wide ? '52%' : '82%',
        }}
      >
        <h1
          className="tpl-font-fraunces font-black text-white"
          style={{
            fontSize: format === 'blog' ? 88 : wide ? 64 : tall ? 90 : 78,
            lineHeight: 0.96,
            letterSpacing: '-0.03em',
            textShadow: '0 14px 36px rgba(0,0,0,0.65)',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>

        {content.findingNote && (
          <div
            className="tpl-font-caveat font-bold"
            style={{ color: accent, fontSize: format === 'blog' ? 54 : wide ? 42 : 52, lineHeight: 1.0 }}
          >
            {content.findingNote}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   83. ARCHITECTURAL CUTAWAY
   Wes Anderson / editorial monograph cross-section cutaway of a 3-story
   building revealing warm interior rooms & structural operations inside.
============================================================================ */
const ArchitecturalCutaway: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const sky = content.bgColor || '#e4ece9';
  const accent = content.accentColor || '#c84b31';
  const ink = '#1c2329';

  return (
    <div style={{ width, height, backgroundColor: sky }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-10' : 'flex-col justify-between gap-4'}`}
        style={{ padding: format === 'blog' ? '52px 72px' : wide ? '36px 56px' : tall ? '68px 56px' : '54px 56px' }}
      >
        <div className={wide ? 'w-[38%]' : 'w-full'}>
          <h1
            className="tpl-font-grotesk font-bold uppercase"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 68 : wide ? 50 : tall ? 74 : 62,
              lineHeight: 0.94,
              letterSpacing: '-0.04em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
        </div>

        {/* Detailed 3-Story Architectural Cross-Section Cutaway SVG */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <svg viewBox="0 0 740 620" className="w-full h-full max-h-[640px]">
            {/* Earth Foundation Cutaway */}
            <rect x="40" y="540" width="660" height="58" fill="#5c4b3b" stroke={ink} strokeWidth="4" />
            {/* Concrete Footings */}
            <rect x="110" y="540" width="460" height="24" fill="#94a3b8" stroke={ink} strokeWidth="3.5" />

            {/* Outer Building Shell & Pitched Studio Roof */}
            <polygon points="100,118 340,36 580,118" fill={accent} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
            <rect x="118" y="118" width="444" height="422" fill="#f9f5eb" stroke={ink} strokeWidth="5" />

            {/* FLOOR 3 (Top — Design & Strategy Loft) */}
            <rect x="128" y="128" width="424" height="126" fill="#fef3c7" stroke={ink} strokeWidth="3" />
            {/* Drafting table & skylight */}
            <rect x="168" y="210" width="120" height="44" fill="#b45309" stroke={ink} strokeWidth="3" />
            <rect x="350" y="160" width="160" height="60" fill="#bfdbfe" stroke={ink} strokeWidth="3" />
            <text x="588" y="200" fill={ink} fontSize="24" fontFamily="DM Sans" fontWeight="800">{content.floor3}</text>
            <line x1="564" y1="192" x2="582" y2="192" stroke={accent} strokeWidth="4" />

            {/* FLOOR 2 (Middle — Operations & Systems Engine) */}
            <rect x="128" y="264" width="424" height="128" fill="#dbeafe" stroke={ink} strokeWidth="3" />
            {/* Server racks / Control wall & Stairwell */}
            <rect x="155" y="294" width="66" height="98" fill="#1e293b" stroke={ink} strokeWidth="3" />
            <circle cx="176" cy="316" r="5" fill="#4ade80" />
            <circle cx="198" cy="316" r="5" fill="#38bdf8" />
            <rect x="242" y="294" width="66" height="98" fill="#1e293b" stroke={ink} strokeWidth="3" />
            {/* Diagonal connecting stairs */}
            <polyline points="420,392 495,264" stroke={ink} strokeWidth="10" />
            <text x="588" y="336" fill={ink} fontSize="24" fontFamily="DM Sans" fontWeight="800">{content.floor2}</text>
            <line x1="564" y1="328" x2="582" y2="328" stroke={accent} strokeWidth="4" />

            {/* FLOOR 1 (Ground — Field Dispatch & Lobby) */}
            <rect x="128" y="402" width="424" height="128" fill="#e2e8f0" stroke={ink} strokeWidth="3" />
            {/* Arched Entry Portal */}
            <path d="M 185 530 L 185 452 A 42 42 0 0 1 269 452 L 269 530 Z" fill="#0f766e" stroke={ink} strokeWidth="3.5" />
            <rect x="330" y="454" width="160" height="76" fill="#cbd5e1" stroke={ink} strokeWidth="3" />
            <text x="588" y="476" fill={ink} fontSize="24" fontFamily="DM Sans" fontWeight="800">{content.floor1}</text>
            <line x1="564" y1="468" x2="582" y2="468" stroke={accent} strokeWidth="4" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   84. PROPERTY SHOWCASE
   Architectural Digest full-bleed property photograph with refined Didone/
   Instrument Serif title and optional property value / architectural spec.
============================================================================ */
const PropertyShowcase: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#e5c07b';

  return (
    <div style={{ width, height, backgroundColor: '#121211' }} className="relative overflow-hidden select-none">
      <img
        src={content.propertyImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'contrast(1.06) saturate(1.06)' }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,13,12,0.52) 0%, transparent 32%, transparent 56%, rgba(14,13,12,0.88) 100%)',
        }}
      />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 84px' : wide ? '40px 64px' : tall ? '76px 68px' : '64px 68px' }}
      >
        {/* Top Optional Architectural Spec / Value */}
        <div className="flex items-baseline justify-between">
          {content.propertyValue && (
            <span
              className="tpl-font-bodoni font-bold text-white"
              style={{ fontSize: format === 'blog' ? 68 : wide ? 52 : 66, lineHeight: 0.9, textShadow: '0 8px 24px rgba(0,0,0,0.45)' }}
            >
              {content.propertyValue}
            </span>
          )}
          {content.keyFeature && (
            <span
              className="tpl-font-mono uppercase"
              style={{ color: accent, fontSize: wide ? 18 : 22, letterSpacing: '0.2em', textShadow: '0 4px 12px rgba(0,0,0,0.6)' }}
            >
              {content.keyFeature}
            </span>
          )}
        </div>

        {/* Bottom Refined Property Name */}
        <div>
          <h1
            className="tpl-font-instrument text-white"
            style={{
              fontSize: format === 'blog' ? 114 : wide ? 84 : tall ? 118 : 104,
              lineHeight: 0.94,
              letterSpacing: '-0.02em',
              textShadow: '0 14px 36px rgba(0,0,0,0.52)',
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
   85. CONSTRUCTION PROGRESS
   Continuous 3-stage diagonal photographic triptych sequence showing build
   evolution from Excavation (01) -> Steel Frame (02) -> Completed Asset (03).
============================================================================ */
const ConstructionProgress: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#f59e0b';

  const stages = [
    { num: '01', label: content.stage1Label, img: content.photo1 },
    { num: '02', label: content.stage2Label, img: content.photo2 },
    { num: '03', label: content.stage3Label, img: content.photo3 },
  ];

  return (
    <div style={{ width, height, backgroundColor: '#0e1013' }} className="relative overflow-hidden select-none flex flex-col">
      {/* 3 Continuous Progression Strips */}
      <div className={`flex-1 grid ${wide ? 'grid-cols-3' : 'grid-cols-1'} gap-2.5 p-3`}>
        {stages.map((s, idx) => (
          <div key={idx} className="relative overflow-hidden bg-zinc-900">
            <img src={s.img} alt={s.label} className="w-full h-full object-cover" />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.48) 0%, transparent 45%, rgba(0,0,0,0.78) 100%)' }}
            />
            <div className="absolute top-4 left-5 tpl-font-anton" style={{ color: accent, fontSize: wide ? 56 : 52, lineHeight: 0.9 }}>
              {s.num}
            </div>
            <div
              className="absolute bottom-4 left-5 tpl-font-oswald uppercase font-bold text-white"
              style={{ fontSize: wide ? 28 : 30, letterSpacing: '0.08em' }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Punchy Bottom Title Band */}
      <div
        className="shrink-0 flex items-center justify-between gap-6"
        style={{ backgroundColor: '#0e1013', padding: wide ? '22px 44px 28px' : '26px 40px 34px' }}
      >
        <h1
          className="tpl-font-anton uppercase text-white"
          style={{ fontSize: format === 'blog' ? 68 : wide ? 52 : 62, lineHeight: 0.94, letterSpacing: '0.01em' }}
        >
          {content.headline}
        </h1>
        <span className="tpl-font-mono uppercase font-bold shrink-0" style={{ color: accent, fontSize: wide ? 20 : 22 }}>
          {content.timeline}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   86. URBAN LAYERS
   Layered cityscape collage blending architectural skyline photography, crisp
   street-map grid overlays, warm terracotta blocks & modernist typography.
============================================================================ */
const UrbanLayers: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f2ece1';
  const accent = content.accentColor || '#c84b26';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Layer 1: Architectural Street-Grid Map SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
        <g stroke="#78716c" strokeWidth="2.5" fill="none">
          <line x1="0" y1="220" x2="1000" y2="340" />
          <line x1="0" y1="480" x2="1000" y2="600" />
          <line x1="210" y1="0" x2="110" y2="1000" />
          <line x1="540" y1="0" x2="440" y2="1000" />
          <line x1="820" y1="0" x2="720" y2="1000" />
          <circle cx="510" cy="280" r="95" stroke={accent} strokeWidth="4" />
        </g>
      </svg>

      {/* Layer 2: Stepped Skyline Architectural Photo Cutout */}
      <div
        className="absolute right-0 bottom-0 overflow-hidden"
        style={{
          width: wide ? '54%' : '78%',
          height: wide ? '92%' : '62%',
          clipPath: 'polygon(18% 12%, 44% 12%, 44% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 34%, 18% 34%)',
        }}
      >
        <img
          src={content.backgroundImage}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'grayscale(100%) contrast(1.25)' }}
        />
      </div>

      {/* Layer 3: Warm Terracotta Graphic Slab */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: wide ? '38%' : '6%',
          bottom: wide ? '12%' : '46%',
          width: wide ? 160 : 180,
          height: wide ? 160 : 180,
          backgroundColor: accent,
          mixBlendMode: 'multiply',
        }}
      />

      <PaperGrainOverlay opacity={0.16} />

      {/* Crisp Modernist Urban Headline */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 80px' : wide ? '44px 60px' : tall ? '74px 64px' : '60px 64px', maxWidth: wide ? '50%' : '88%' }}
      >
        <h1
          className="tpl-font-syne uppercase font-extrabold"
          style={{
            color: '#18181b',
            fontSize: format === 'blog' ? 96 : wide ? 68 : tall ? 96 : 84,
            lineHeight: 0.9,
            letterSpacing: '-0.04em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.cityTag && (
          <div
            className="inline-block self-start px-3.5 py-1.5 tpl-font-mono uppercase font-bold"
            style={{ backgroundColor: bg, color: accent, fontSize: wide ? 22 : 24, letterSpacing: '0.16em' }}
          >
            {content.cityTag}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   87. BLUEPRINT MEETS REALITY
   Seamless diagonal split where a real architectural photograph transforms
   directly into a technical cobalt-blue CAD blueprint drawing with white lines.
============================================================================ */
const BlueprintMeetsReality: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const blueprintBlue = content.bgColor || '#0c3c78';

  return (
    <div style={{ width, height, backgroundColor: blueprintBlue }} className="relative overflow-hidden select-none">
      {/* RIGHT / REALITY PHOTOGRAPH */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* LEFT / BLUEPRINT CAD OVERLAY MORPH */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          clipPath: 'polygon(0% 0%, 56% 0%, 44% 100%, 0% 100%)',
          backgroundColor: blueprintBlue,
        }}
      >
        {/* Ghosted edge-enhanced photo tinted into blueprint cyanotype */}
        <img
          src={content.backgroundImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: 'grayscale(100%) invert(100%) contrast(1.85) brightness(0.95)',
            mixBlendMode: 'screen',
            opacity: 0.42,
          }}
        />
        {/* Crisp Architectural CAD Grid + Elevation Lines */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <svg viewBox="0 0 600 800" className="absolute inset-0 w-full h-full pointer-events-none">
          <line x1="60" y1="0" x2="60" y2="800" stroke="#7dd3fc" strokeWidth="2" strokeDasharray="8 6" />
          <circle cx="240" cy="340" r="110" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="6 6" />
          <line x1="110" y1="340" x2="370" y2="340" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="240" y1="210" x2="240" y2="470" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Crisp White Seam Dividing Blueprint and Built Reality */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        <line x1="560" y1="0" x2="440" y2="1000" stroke="#ffffff" strokeWidth="5" />
      </svg>

      {/* Bold Headline Crossing the Seam */}
      <div
        className="relative z-20 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '56px 80px' : wide ? '40px 60px' : tall ? '76px 64px' : '64px 64px' }}
      >
        <h1
          className="tpl-font-anton uppercase text-white"
          style={{
            fontSize: format === 'blog' ? 124 : wide ? 92 : tall ? 126 : 112,
            lineHeight: 0.88,
            textShadow: '0 14px 40px rgba(0,0,0,0.68)',
            maxWidth: '92%',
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
   88. CONSTRUCTION MATERIALS
   Tactile architect's material sample flat-lay: travertine, steel beam photo,
   white oak slats, and architectural concrete swatches with studio shadows.
============================================================================ */
const ConstructionMaterials: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#e8e3da';
  const accent = content.accentColor || '#1c1917';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.18} />

      {/* Tactile Flat-Lay Material Swatches arranged like an architect's table */}
      {/* Swatch 1: Brushed Structural Steel Photo Slab */}
      <div
        className="absolute overflow-hidden"
        style={{
          right: wide ? '6%' : '6%',
          top: wide ? '10%' : '14%',
          width: wide ? '28%' : '40%',
          height: wide ? '44%' : '32%',
          boxShadow: '20px 24px 44px rgba(28,25,23,0.28)',
          transform: 'rotate(2deg)',
        }}
      >
        <img src={content.materialPhoto} alt="" className="w-full h-full object-cover" />
      </div>

      {/* Swatch 2: Fluted Warm White-Oak Timber Block */}
      <div
        className="absolute"
        style={{
          right: wide ? '24%' : '34%',
          bottom: wide ? '8%' : '10%',
          width: wide ? '24%' : '38%',
          height: wide ? '46%' : '30%',
          backgroundColor: '#c99c6b',
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(120,70,28,0.22) 0px, rgba(120,70,28,0.22) 6px, transparent 6px, transparent 18px)',
          boxShadow: '18px 22px 40px rgba(28,25,23,0.26)',
          transform: 'rotate(-4deg)',
        }}
      />

      {/* Swatch 3: Brushed Brass & Terracotta Ceramic Tile */}
      <div
        className="absolute"
        style={{
          right: wide ? '5%' : '8%',
          bottom: wide ? '12%' : '14%',
          width: wide ? '17%' : '26%',
          height: wide ? '28%' : '20%',
          background: 'linear-gradient(135deg, #d4a656 0%, #9a6b24 100%)',
          boxShadow: '14px 18px 34px rgba(28,25,23,0.32)',
          transform: 'rotate(5deg)',
        }}
      />

      {/* Strategically Positioned Typography in Calm Stone Left Space */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{
          padding: format === 'blog' ? '68px 80px' : wide ? '48px 60px' : tall ? '74px 64px' : '64px 64px',
          maxWidth: wide ? '46%' : '52%',
        }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 86 : wide ? 64 : tall ? 88 : 76,
            lineHeight: 0.94,
            letterSpacing: '-0.035em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.materialList && (
          <div
            className="tpl-font-mono uppercase font-bold"
            style={{ color: '#57534e', fontSize: wide ? 18 : 22, letterSpacing: '0.16em' }}
          >
            {content.materialList}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   89. THE NEIGHBORHOOD
   Charming Monocle-inspired illustrated editorial neighborhood map: pastel
   streets, green park, river curve, building footprints & hero location pin.
============================================================================ */
const TheNeighborhood: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f4efe2';
  const accent = content.accentColor || '#d94826';
  const ink = '#1e293b';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Illustrated Editorial Neighborhood Map SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Winding Soft Blue River */}
        <path d="M -40 720 C 260 660, 420 860, 740 760 S 980 620, 1060 640 L 1060 840 C 860 840, 620 960, 320 880 S -40 860, -40 860 Z" fill="#93c5fd" opacity="0.65" />

        {/* Lush Sage Neighborhood Park */}
        <path d="M 60 180 Q 220 120, 380 210 L 340 440 L 60 410 Z" fill="#a7c9a2" />
        {/* Tiny illustrated park trees */}
        {[
          { x: 140, y: 240 },
          { x: 210, y: 280 },
          { x: 280, y: 230 },
          { x: 170, y: 340 },
        ].map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r="22" fill="#528255" opacity="0.85" />
        ))}

        {/* Clean Editorial Avenue Grid */}
        <g stroke="#ffffff" strokeWidth="26" strokeLinecap="round" fill="none">
          <line x1="0" y1="450" x2="1000" y2="390" />
          <line x1="0" y1="620" x2="1000" y2="560" />
          <line x1="410" y1="0" x2="360" y2="1000" />
          <line x1="720" y1="0" x2="670" y2="1000" />
        </g>

        {/* Charming Architectural Building Footprints */}
        <rect x="448" y="210" width="110" height="140" rx="8" fill="#e5c8a8" stroke={ink} strokeWidth="3.5" />
        <rect x="580" y="240" width="90" height="110" rx="8" fill="#d8cfc0" stroke={ink} strokeWidth="3.5" />
        <rect x="440" y="470" width="145" height="90" rx="8" fill="#cbd5e1" stroke={ink} strokeWidth="3.5" />
        <rect x="760" y="425" width="150" height="115" rx="8" fill="#e5c8a8" stroke={ink} strokeWidth="3.5" />

        {/* Hero Property Pin Drop */}
        <g transform="translate(555, 420)">
          <circle cx="0" cy="48" r="24" fill={accent} opacity="0.24" />
          <path d="M 0 46 C -28 14, -38 -10, -38 -28 A 38 38 0 1 1 38 -28 C 38 -10, 28 14, 0 46 Z" fill={accent} stroke={ink} strokeWidth="4.5" />
          <circle cx="0" cy="-28" r="14" fill="#ffffff" />
        </g>

        {/* Amenity Dots */}
        <circle cx="240" cy="310" r="14" fill="#15803d" stroke="#ffffff" strokeWidth="4" />
        <circle cx="790" cy="480" r="14" fill="#1d4ed8" stroke="#ffffff" strokeWidth="4" />
      </svg>

      <PaperGrainOverlay opacity={0.14} />

      {/* Editorial Map Title Plaque */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '52px 72px' : wide ? '38px 56px' : tall ? '68px 56px' : '56px 56px' }}
      >
        <div
          className="bg-white/95 self-start"
          style={{
            padding: wide ? '22px 32px' : '28px 36px',
            border: `4px solid ${ink}`,
            boxShadow: `10px 10px 0 ${ink}`,
            maxWidth: wide ? '54%' : '82%',
          }}
        >
          <h1
            className="tpl-font-fraunces font-black"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 68 : wide ? 50 : tall ? 72 : 62,
              lineHeight: 0.96,
              letterSpacing: '-0.03em',
              ...clampTextStyle(2),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <p className="tpl-font-dmsans font-bold mt-2.5" style={{ color: accent, fontSize: wide ? 22 : 26 }}>
              {content.subline}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   90. PROPERTY TRANSFORMATION
   Clean architectural split-slider transformation comparing raw construction
   framing to sunlit luxury finished architecture with a crisp brass slider line.
============================================================================ */
const PropertyTransformation: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#ffffff';

  return (
    <div style={{ width, height, backgroundColor: '#111113' }} className="relative overflow-hidden select-none">
      {/* Left Side: Raw Construction / Before */}
      <img
        src={content.beforePhoto}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'contrast(1.1) saturate(0.85)' }}
      />

      {/* Right Side: Completed Architectural Space (clipped at 50%) */}
      <div className="absolute inset-0" style={{ clipPath: 'inset(0 0 0 50%)' }}>
        <img
          src={content.afterPhoto}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'contrast(1.06) saturate(1.1)' }}
        />
      </div>

      {/* Crisp Architectural Divider Line + Circular Slider Handle */}
      <div
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-none"
        style={{ width: 6, backgroundColor: accent, boxShadow: '0 0 24px rgba(0,0,0,0.45)' }}
      >
        <div
          className="rounded-full flex items-center justify-center tpl-font-mono font-bold"
          style={{
            width: wide ? 64 : 76,
            height: wide ? 64 : 76,
            backgroundColor: accent,
            color: '#111113',
            fontSize: wide ? 22 : 26,
            boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
          }}
        >
          ◀▶
        </div>
      </div>

      {/* Bottom Floating Transformation Title */}
      <div
        className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between"
        style={{
          padding: wide ? '32px 48px' : '44px 48px',
          background: 'linear-gradient(180deg, transparent 0%, rgba(10,10,12,0.86) 100%)',
        }}
      >
        <h1
          className="tpl-font-instrument text-white"
          style={{
            fontSize: format === 'blog' ? 84 : wide ? 60 : 76,
            lineHeight: 0.96,
            textShadow: '0 10px 28px rgba(0,0,0,0.6)',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>
        {content.duration && (
          <span className="tpl-font-mono uppercase font-bold shrink-0 text-white" style={{ fontSize: wide ? 20 : 24, letterSpacing: '0.16em' }}>
            {content.duration}
          </span>
        )}
      </div>
    </div>
  );
};

export const EXPANSION_BATCH_4: TemplateDefinition[] = [
  {
    id: 'exp-the-bridge',
    name: 'The Bridge',
    category: 'Problem vs. solution',
    tags: ['bridge', 'transformation', 'architecture', 'metaphor', 'split'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'Cross from chaos to cadence.',
      leftWorld: 'MANUAL',
      rightWorld: 'SYSTEMATIC',
      backgroundImage: '/photos/bridge-photo.jpg',
      accentColor: '#f59e0b',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 38 },
      { key: 'leftWorld', label: 'Left Bank Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'rightWorld', label: 'Right Bank Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'backgroundImage', label: 'Bridge Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Future Accent', type: 'color', group: 'style', swatches: ['#f59e0b', '#38bdf8', '#4ade80', '#ffffff'] },
    ],
    component: TheBridge,
  },
  {
    id: 'exp-the-magnifying-glass',
    name: 'The Magnifying Glass',
    category: 'Conceptual illustrations',
    tags: ['magnifying glass', 'lens', 'detail', 'audit', 'discovery', 'insight'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Inspect what drains margin.',
      findingNote: 'hidden in the field logs',
      backgroundImage: '/photos/site-steel-beams.jpg',
      accentColor: '#eab308',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 38 },
      { key: 'findingNote', label: 'Handwritten Finding', type: 'text', group: 'content', maxLength: 30 },
      { key: 'backgroundImage', label: 'Inspected Scene Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Brass Rim Color', type: 'color', group: 'style', swatches: ['#eab308', '#38bdf8', '#fb7185', '#ffffff'] },
    ],
    component: TheMagnifyingGlass,
  },
  {
    id: 'exp-architectural-cutaway',
    name: 'Architectural Cutaway',
    category: 'Educational and informational',
    tags: ['cutaway', 'building', 'cross section', 'real estate', 'illustrated'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'INSIDE A MODERN BUILD FIRM',
      floor3: 'Design Loft',
      floor2: 'Ops Core',
      floor1: 'Field Hub',
      bgColor: '#e4ece9',
      accentColor: '#c84b31',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 34 },
      { key: 'floor3', label: 'Top Floor Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'floor2', label: 'Middle Floor Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'floor1', label: 'Ground Floor Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'accentColor', label: 'Roof Color', type: 'color', group: 'style', swatches: ['#c84b31', '#1d4ed8', '#15803d', '#d97706'] },
    ],
    component: ArchitecturalCutaway,
  },
  {
    id: 'exp-property-showcase',
    name: 'Property Showcase',
    category: 'Photography-based',
    tags: ['real estate', 'property', 'luxury', 'listing', 'villa', 'full-bleed'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      propertyValue: '$4.8M',
      keyFeature: '5,400 SQ FT · AUSTIN',
      headline: 'The Limestone Pavilion',
      propertyImage: '/photos/modern-villa-exterior.jpg',
      accentColor: '#e5c07b',
    },
    fields: [
      { key: 'headline', label: 'Property Title', type: 'text', group: 'content', maxLength: 34 },
      { key: 'propertyValue', label: 'Value / Price (Optional)', type: 'stat', group: 'metrics', maxLength: 10 },
      { key: 'keyFeature', label: 'Key Feature / Location', type: 'text', group: 'content', maxLength: 28 },
      { key: 'propertyImage', label: 'Property Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Accent Foil', type: 'color', group: 'style', swatches: ['#e5c07b', '#ffffff', '#93c5fd', '#fca5a5'] },
    ],
    component: PropertyShowcase,
  },
  {
    id: 'exp-construction-progress',
    name: 'Construction Progress',
    category: 'Photography-based',
    tags: ['construction', 'progress', 'triptych', 'stages', 'before after', 'timeline'],
    supportedFormats: ['landscape', 'blog', 'square'],
    defaultFormat: 'blog',
    defaultContent: {
      headline: 'GROUND TO HANDOVER',
      timeline: '14 MONTHS',
      stage1Label: 'EXCAVATION',
      stage2Label: 'STRUCTURE',
      stage3Label: 'DELIVERED',
      photo1: '/photos/before-renovation.jpg',
      photo2: '/photos/construction-site.jpg',
      photo3: '/photos/modern-villa-exterior.jpg',
      accentColor: '#f59e0b',
    },
    fields: [
      { key: 'headline', label: 'Sequence Title', type: 'text', group: 'content', maxLength: 28 },
      { key: 'timeline', label: 'Timeline Badge', type: 'text', group: 'content', maxLength: 16 },
      { key: 'stage1Label', label: 'Stage 01 Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'stage2Label', label: 'Stage 02 Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'stage3Label', label: 'Stage 03 Label', type: 'text', group: 'content', maxLength: 16 },
      { key: 'photo1', label: 'Stage 01 Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo2', label: 'Stage 02 Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo3', label: 'Stage 03 Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Number Accent', type: 'color', group: 'style', swatches: ['#f59e0b', '#38bdf8', '#4ade80', '#ef4444'] },
    ],
    component: ConstructionProgress,
  },
  {
    id: 'exp-urban-layers',
    name: 'Urban Layers',
    category: 'Editorial and magazine-style',
    tags: ['urban', 'cityscape', 'map', 'layers', 'real estate', 'collage'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'CITY IN MOTION.',
      cityTag: 'DISTRICT 04 · INFILL',
      backgroundImage: '/photos/arch-glass-tower.jpg',
      bgColor: '#f2ece1',
      accentColor: '#c84b26',
    },
    fields: [
      { key: 'headline', label: 'Urban Headline', type: 'textarea', group: 'content', maxLength: 26 },
      { key: 'cityTag', label: 'District / Tag', type: 'text', group: 'content', maxLength: 24 },
      { key: 'backgroundImage', label: 'Skyline Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Accent Block', type: 'color', group: 'style', swatches: ['#c84b26', '#1d4ed8', '#15803d', '#d97706'] },
    ],
    component: UrbanLayers,
  },
  {
    id: 'exp-blueprint-meets-reality',
    name: 'Blueprint Meets Reality',
    category: 'Editorial and magazine-style',
    tags: ['blueprint', 'reality', 'morph', 'architecture', 'construction', 'cad'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'DRAWN. BUILT. DELIVERED.',
      backgroundImage: '/photos/modern-villa-exterior.jpg',
      bgColor: '#0c3c78',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'text', group: 'content', maxLength: 30 },
      { key: 'backgroundImage', label: 'Completed Building Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Blueprint Ink', type: 'color', group: 'style', swatches: ['#0c3c78', '#102a43', '#0f3d3e', '#1e1b4b'] },
    ],
    component: BlueprintMeetsReality,
  },
  {
    id: 'exp-construction-materials',
    name: 'Construction Materials',
    category: 'Photography-based',
    tags: ['materials', 'flatlay', 'wood', 'steel', 'stone', 'architecture'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Honest materials age better.',
      materialList: 'STEEL · WHITE OAK · BRASS',
      materialPhoto: '/photos/site-steel-beams.jpg',
      bgColor: '#e8e3da',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 36 },
      { key: 'materialList', label: 'Material Spec Strip', type: 'text', group: 'content', maxLength: 34 },
      { key: 'materialPhoto', label: 'Material Swatch Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Stone Table Surface', type: 'color', group: 'style', swatches: ['#e8e3da', '#dfe3e6', '#eee8dc', '#e5e0d8'] },
    ],
    component: ConstructionMaterials,
  },
  {
    id: 'exp-the-neighborhood',
    name: 'The Neighborhood',
    category: 'Educational and informational',
    tags: ['neighborhood', 'map', 'real estate', 'illustrated', 'editorial', 'local'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Eastside Corridor',
      subline: '5 min to transit · 2 parks',
      bgColor: '#f4efe2',
      accentColor: '#d94826',
    },
    fields: [
      { key: 'headline', label: 'Neighborhood Name', type: 'text', group: 'content', maxLength: 28 },
      { key: 'subline', label: 'Key Amenities Line', type: 'text', group: 'content', maxLength: 34 },
      { key: 'accentColor', label: 'Location Pin Color', type: 'color', group: 'style', swatches: ['#d94826', '#1d4ed8', '#15803d', '#9333ea'] },
    ],
    component: TheNeighborhood,
  },
  {
    id: 'exp-property-transformation',
    name: 'Property Transformation',
    category: 'Problem vs. solution',
    tags: ['transformation', 'slider', 'real estate', 'before after', 'renovation'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'From shell to sanctuary.',
      duration: '18 WEEKS',
      beforePhoto: '/photos/before-renovation.jpg',
      afterPhoto: '/photos/luxury-interior.jpg',
      accentColor: '#ffffff',
    },
    fields: [
      { key: 'headline', label: 'Transformation Caption', type: 'text', group: 'content', maxLength: 34 },
      { key: 'duration', label: 'Duration Tag', type: 'text', group: 'content', maxLength: 16 },
      { key: 'beforePhoto', label: 'Before Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'afterPhoto', label: 'After Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
    ],
    component: PropertyTransformation,
  },
];
