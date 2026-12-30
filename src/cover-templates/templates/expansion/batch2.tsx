import React from 'react';
import { type TemplateDefinition, type TemplateRenderProps } from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   61. WATERCOLOR CONCEPT
   Expressive layered translucent watercolor pigment washes blooming on cold-
   press cotton watercolor paper with organic wet edges & poetic serif type.
============================================================================ */
const WatercolorConcept: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const paper = content.bgColor || '#f9f6ef';
  const accent = content.accentColor || '#2b6cb0';

  return (
    <div style={{ width, height, backgroundColor: paper }} className="relative overflow-hidden select-none">
      {/* Expressive Organic Watercolor Washes SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <filter id="wcBleed" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="48" />
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        <g filter="url(#wcBleed)" style={{ mixBlendMode: 'multiply' }}>
          {/* Primary indigo/cerulean watercolor bloom */}
          <ellipse cx="640" cy="460" rx="310" ry="230" fill={accent} opacity="0.48" />
          {/* Warm burnt sienna / apricot wash bleeding into blue */}
          <ellipse cx="380" cy="640" rx="290" ry="200" fill="#e07a5f" opacity="0.44" />
          {/* Ochre sunlight bloom */}
          <circle cx="710" cy="310" r="170" fill="#eab308" opacity="0.38" />
          {/* Deep teal horizon stroke */}
          <path d="M 80 760 Q 480 650, 920 740 L 920 880 L 80 880 Z" fill="#1d4e56" opacity="0.38" />
        </g>

        {/* Delicate fine-pen architectural spire drawn lightly atop watercolor */}
        <g stroke="#1f2937" strokeWidth="2.2" fill="none" opacity="0.72">
          <path d="M 520 720 L 520 340 L 660 280 L 660 720" />
          <path d="M 660 390 L 770 430 L 770 720" />
          <line x1="180" y1="720" x2="860" y2="720" strokeWidth="2" />
        </g>
      </svg>

      <PaperGrainOverlay opacity={0.22} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '72px 88px' : wide ? '48px 68px' : tall ? '88px 72px' : '74px 72px' }}
      >
        <h1
          className="tpl-font-cormorant font-bold"
          style={{
            color: '#17202a',
            fontSize: format === 'blog' ? 102 : wide ? 76 : tall ? 108 : 94,
            lineHeight: 0.94,
            letterSpacing: '-0.025em',
            maxWidth: wide ? '68%' : '90%',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>

        {content.subline && (
          <p
            className="tpl-font-cormorant italic font-semibold"
            style={{
              color: '#334155',
              fontSize: format === 'blog' ? 44 : wide ? 34 : 44,
              lineHeight: 1.15,
              maxWidth: '78%',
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
   62. CLAY SCULPTURE
   Playful 3D plasticine/clay objects with soft matte shading, chunky organic
   forms & warm studio drop shadows on a soft pastel backdrop.
============================================================================ */
const ClaySculpture: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f4ead8';
  const accent = content.accentColor || '#e86f51';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Tactile 3D Clay Diorama SVG */}
      <svg
        viewBox="0 0 900 800"
        className="absolute pointer-events-none"
        style={
          wide
            ? { right: 10, top: '50%', transform: 'translateY(-50%)', width: '56%', height: '94%' }
            : { left: '50%', bottom: 16, transform: 'translateX(-50%)', width: '96%', height: tall ? '66%' : '70%' }
        }
      >
        <defs>
          <radialGradient id="clayCoral" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ff9f87" />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor="#a63c24" />
          </radialGradient>
          <radialGradient id="clayTeal" cx="30%" cy="25%" r="72%">
            <stop offset="0%" stopColor="#7dd3c8" />
            <stop offset="55%" stopColor="#2a9d8f" />
            <stop offset="100%" stopColor="#165b53" />
          </radialGradient>
          <radialGradient id="clayYellow" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#e9b949" />
            <stop offset="100%" stopColor="#b07b16" />
          </radialGradient>
          <radialGradient id="clayBlue" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="55%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </radialGradient>
          <filter id="clayDrop" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="10" dy="22" stdDeviation="16" floodColor="#5c4830" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Soft pastel studio ground ellipse */}
        <ellipse cx="450" cy="680" rx="340" ry="64" fill="rgba(120,96,68,0.14)" />

        {/* Chunky Sculpted Clay Arch */}
        <path
          d="M 190 610 L 190 360 A 210 210 0 0 1 610 360 L 610 610 L 495 610 L 495 360 A 95 95 0 0 0 305 360 L 305 610 Z"
          fill="url(#clayTeal)"
          filter="url(#clayDrop)"
        />
        {/* Playful Clay Cylinder Plinth */}
        <rect x="335" y="475" width="130" height="175" rx="48" fill="url(#clayYellow)" filter="url(#clayDrop)" />
        {/* Oversized Sculpted Clay Coral Sphere Balancing on Top */}
        <circle cx="400" cy="378" r="102" fill="url(#clayCoral)" filter="url(#clayDrop)" />
        {/* Soft matte clay specular highlight */}
        <ellipse cx="362" cy="336" rx="28" ry="16" fill="#ffffff" opacity="0.34" transform="rotate(-28 362 336)" />
        {/* Playful Orbiting Clay Pill & Bead */}
        <rect x="575" y="210" width="145" height="72" rx="36" fill="url(#clayBlue)" transform="rotate(-22 648 246)" filter="url(#clayDrop)" />
        <circle cx="215" cy="215" r="46" fill="url(#clayYellow)" filter="url(#clayDrop)" />
      </svg>

      <PaperGrainOverlay opacity={0.1} />

      <div
        className="relative z-10 h-full flex flex-col"
        style={{
          justifyContent: wide ? 'center' : 'flex-start',
          padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : tall ? '76px 68px' : '62px 64px',
          maxWidth: wide ? '48%' : '90%',
        }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: '#23201d',
            fontSize: format === 'blog' ? 88 : wide ? 64 : tall ? 92 : 78,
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
            style={{ color: '#5c5346', fontSize: format === 'blog' ? 30 : wide ? 23 : 28, lineHeight: 1.25 }}
          >
            {content.subline}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   63. INK WASH
   Sumi-e expressive black brush stroke (ensō & organic wet-ink wash) on warm
   washi paper with a crisp vermilion seal stamp & serene serif typography.
============================================================================ */
const InkWash: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const paper = content.bgColor || '#f4f0e4';
  const seal = content.accentColor || '#b91c1c';
  const ink = '#171717';

  return (
    <div style={{ width, height, backgroundColor: paper }} className="relative overflow-hidden select-none">
      {/* Expressive Sumi-e Brush Stroke & Soft Ink Mist */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <filter id="inkBrush">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" result="t" />
            <feDisplacementMap in="SourceGraphic" in2="t" scale="18" />
          </filter>
        </defs>

        {/* Soft diluted grey ink wash shadow */}
        <path
          d="M 180 650 C 120 340, 420 140, 700 220 C 890 275, 910 560, 740 730 C 570 890, 260 850, 220 680"
          fill="none"
          stroke={ink}
          strokeWidth="92"
          strokeLinecap="round"
          opacity="0.14"
          filter="url(#inkBrush)"
        />
        {/* Primary dark sumi-e sweeping open ensō stroke */}
        <path
          d="M 215 620 C 165 350, 430 165, 685 240 C 855 290, 875 545, 725 700 C 580 845, 345 815, 290 715"
          fill="none"
          stroke={ink}
          strokeWidth="44"
          strokeLinecap="round"
          opacity="0.88"
          filter="url(#inkBrush)"
        />
        {/* Dry-brush inner fiber trail */}
        <path
          d="M 245 585 C 210 380, 445 200, 665 268"
          fill="none"
          stroke={paper}
          strokeWidth="6"
          strokeDasharray="36 22"
          opacity="0.55"
        />
      </svg>

      <PaperGrainOverlay opacity={0.24} />

      {/* Restrained Typography & Traditional Red Hanko Seal */}
      <div
        className="relative z-10 h-full flex flex-col justify-between items-center text-center"
        style={{ padding: format === 'blog' ? '72px 110px' : wide ? '48px 88px' : tall ? '96px 84px' : '82px 84px' }}
      >
        <div
          className="tpl-font-cormorant font-bold my-auto"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 88 : wide ? 64 : tall ? 90 : 78,
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            maxWidth: wide ? 820 : 620,
            backgroundColor: hexToRgba(paper, 0.72),
            padding: '20px 32px',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </div>

        {/* Authentic Red Hanko Seal Stamp */}
        <div
          className="flex items-center justify-center tpl-font-mono font-bold uppercase"
          style={{
            width: 58,
            height: 58,
            border: `4px solid ${seal}`,
            color: seal,
            fontSize: 20,
            transform: 'rotate(-4deg)',
          }}
        >
          {content.sealMark}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   64. EMBROIDERED ARTWORK
   Woven heavy linen/canvas fabric texture featuring stitched satin-thread
   emblem & bold embroidered lettering with realistic thread relief.
============================================================================ */
const EmbroideredArtwork: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const fabric = content.bgColor || '#1b2d42';
  const thread = content.accentColor || '#e8b954';

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: fabric,
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 2px, transparent 2px, transparent 5px), repeating-linear-gradient(90deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 2px, transparent 2px, transparent 5px)',
      }}
      className="relative overflow-hidden select-none flex flex-col items-center justify-center"
    >
      <PaperGrainOverlay opacity={0.18} dark />

      {/* Outer Stitched Patch Running Border */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: wide ? 28 : 36,
          border: `3px dashed ${hexToRgba(thread, 0.55)}`,
          borderRadius: 20,
        }}
      />

      <div
        className={`relative z-10 flex ${wide ? 'flex-row items-center gap-14' : 'flex-col items-center text-center gap-8'}`}
        style={{ padding: wide ? '48px 84px' : '72px 72px' }}
      >
        {/* Embroidered Crest / Compass Rose Patch SVG */}
        <svg
          viewBox="0 0 360 360"
          style={{ width: format === 'blog' ? 360 : wide ? 270 : 350, height: 'auto' }}
          className="shrink-0"
        >
          {/* Satin stitched outer wreath ring */}
          <circle cx="180" cy="180" r="152" fill="none" stroke={thread} strokeWidth="14" strokeDasharray="7 5" />
          <circle cx="180" cy="180" r="134" fill="none" stroke="#f8f4e8" strokeWidth="3.5" strokeDasharray="10 6" />
          {/* Embroidered 8-point craft star / compass */}
          <polygon
            points="180,52 206,154 308,180 206,206 180,308 154,206 52,180 154,154"
            fill={thread}
            stroke="#fdf8ee"
            strokeWidth="4"
            strokeDasharray="8 3"
          />
          <polygon
            points="180,104 196,164 256,180 196,196 180,256 164,196 104,180 164,164"
            fill="#d94e3b"
            stroke="#fdf8ee"
            strokeWidth="3"
          />
          <circle cx="180" cy="180" r="22" fill="#fdf8ee" stroke={fabric} strokeWidth="4" />
        </svg>

        {/* Stitched Atelier Typography */}
        <div className={wide ? 'text-left' : 'text-center'}>
          <h1
            className="tpl-font-fraunces font-black uppercase"
            style={{
              color: '#f8f4e8',
              fontSize: format === 'blog' ? 92 : wide ? 66 : tall ? 96 : 82,
              lineHeight: 0.94,
              letterSpacing: '0.02em',
              textShadow: `0 4px 0 rgba(0,0,0,0.45), 0 0 1px ${thread}`,
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <div
              className="tpl-font-mono uppercase font-bold mt-5"
              style={{ color: thread, fontSize: wide ? 22 : 26, letterSpacing: '0.2em' }}
            >
              ✦ {content.subline} ✦
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   65. MOSAIC ILLUSTRATION
   Vibrant irregular ceramic mosaic tiles set into deep mortar grout forming
   a bold rising sun & architectural arch metaphor.
============================================================================ */
const MosaicIllustration: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const grout = content.bgColor || '#1e1c1a';
  const accent = content.accentColor || '#e05a33';

  // Generate colorful mosaic tile matrix encoding an architectural arch & glowing sun
  const cols = 12;
  const rows = 9;
  const tiles: { x: number; y: number; w: number; h: number; fill: string; rot: number }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) / cols;
      const cy = (r + 0.5) / rows;
      const distSun = Math.hypot(cx - 0.5, cy - 0.36);
      const inArch = Math.abs(cx - 0.5) < 0.28 && cy > 0.42;
      let fill = '#2b5876';
      if (distSun < 0.22) fill = (r + c) % 2 === 0 ? '#f5b82e' : '#f59e0b';
      else if (inArch) fill = (r + c) % 2 === 0 ? accent : '#c84324';
      else if (cy > 0.72) fill = (r + c) % 2 === 0 ? '#2f6f5e' : '#1f5246';
      else fill = (r + c) % 3 === 0 ? '#e9dfd0' : (r + c) % 2 === 0 ? '#3b6d8c' : '#264b66';

      tiles.push({
        x: 24 + c * 80,
        y: 24 + r * 80,
        w: 70,
        h: 70,
        fill,
        rot: ((r * 7 + c * 11) % 7) - 3,
      });
    }
  }

  return (
    <div style={{ width, height, backgroundColor: grout }} className="relative overflow-hidden select-none">
      {/* Ceramic Tile Mosaic SVG */}
      <svg
        viewBox="0 0 1000 760"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {tiles.map((t, idx) => (
          <g key={idx} transform={`rotate(${t.rot} ${t.x + 35} ${t.y + 35})`}>
            <rect
              x={t.x}
              y={t.y}
              width={t.w}
              height={t.h}
              rx="6"
              fill={t.fill}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
            />
            {/* Subtle glossy ceramic bevel highlight */}
            <line x1={t.x + 8} y1={t.y + 8} x2={t.x + t.w - 12} y2={t.y + 8} stroke="#ffffff" strokeWidth="2.5" opacity="0.28" />
          </g>
        ))}
      </svg>

      {/* Dark scrim vignette behind headline plaque */}
      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '56px 72px' : wide ? '40px 56px' : tall ? '74px 56px' : '58px 56px' }}
      >
        <div
          style={{
            backgroundColor: '#1a1816',
            padding: wide ? '26px 36px' : '34px 40px',
            borderLeft: `10px solid ${accent}`,
            maxWidth: wide ? '66%' : '94%',
            boxShadow: '0 26px 56px rgba(0,0,0,0.52)',
          }}
        >
          <h1
            className="tpl-font-fraunces font-black text-white"
            style={{
              fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 78 : 68,
              lineHeight: 0.98,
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
   66. SURREAL FLOATING OBJECTS
   Dreamlike studio composition of levitating business/architectural objects
   (brass key, marble orb, floating sheet, glass prism) casting distant shadows.
============================================================================ */
const SurrealFloatingObjects: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#c9d6e8';
  const accent = content.accentColor || '#1e3a8a';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Soft dreamlike horizon gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(180deg, ${bg} 0%, #eae4dc 72%, #d8cfc3 100%)`,
        }}
      />

      {/* Levitating Surreal Objects SVG */}
      <svg
        viewBox="0 0 1000 860"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <radialGradient id="marbleOrb" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>
          <linearGradient id="goldKey" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#854d0e" />
          </linearGradient>
        </defs>

        {/* Distant floor cast shadows proving levitation */}
        <ellipse cx="260" cy="765" rx="76" ry="14" fill="rgba(30,41,59,0.22)" />
        <ellipse cx="560" cy="775" rx="110" ry="18" fill="rgba(30,41,59,0.24)" />
        <ellipse cx="790" cy="760" rx="64" ry="12" fill="rgba(30,41,59,0.2)" />

        {/* Levitating Marble Sphere */}
        <circle cx="585" cy="370" r="118" fill="url(#marbleOrb)" />
        {/* Floating Orbiting Golden Ring around Sphere */}
        <ellipse cx="585" cy="370" rx="195" ry="44" fill="none" stroke="url(#goldKey)" strokeWidth="14" transform="rotate(-18 585 370)" />

        {/* Levitating Blueprint Sheet */}
        <g transform="translate(210, 390) rotate(-14)">
          <rect width="180" height="225" rx="6" fill="#1e3a8a" stroke="#ffffff" strokeWidth="4" />
          <line x1="26" y1="54" x2="150" y2="54" stroke="#93c5fd" strokeWidth="4" />
          <line x1="26" y1="90" x2="122" y2="90" stroke="#93c5fd" strokeWidth="4" />
          <rect x="26" y="124" width="124" height="68" fill="none" stroke="#fde047" strokeWidth="3.5" />
        </g>

        {/* Floating Sculptural Brass Key */}
        <g transform="translate(760, 290) rotate(24)">
          <circle cx="0" cy="0" r="46" fill="none" stroke="url(#goldKey)" strokeWidth="18" />
          <rect x="-9" y="42" width="18" height="156" rx="6" fill="url(#goldKey)" />
          <rect x="9" y="140" width="38" height="16" rx="4" fill="url(#goldKey)" />
          <rect x="9" y="170" width="28" height="16" rx="4" fill="url(#goldKey)" />
        </g>

        {/* Small floating coral cube */}
        <polygon points="365,240 420,268 365,296 310,268" fill="#fb7185" />
        <polygon points="310,268 365,296 365,352 310,324" fill="#e11d48" />
        <polygon points="420,268 365,296 365,352 420,324" fill="#9f1239" />
      </svg>

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 84px' : wide ? '44px 64px' : tall ? '76px 68px' : '64px 64px' }}
      >
        <h1
          className="tpl-font-instrument"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 96 : wide ? 70 : tall ? 98 : 86,
            lineHeight: 0.94,
            letterSpacing: '-0.02em',
            maxWidth: wide ? '54%' : '88%',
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
   67. MEMPHIS GRAPHIC
   Energetic 1980s Milan Memphis design: zigzags, polka dots, striped arc,
   electric turquoise/coral/yellow palette & bold asymmetric typography.
============================================================================ */
const MemphisGraphic: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#ffde59';
  const accent = content.accentColor || '#ff4d8d';
  const ink = '#111111';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Bold Memphis Patterns & Geometric Toys SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Teal corner arch */}
        <path d="M 680 0 A 320 320 0 0 0 1000 320 L 1000 0 Z" fill="#00c2b8" stroke={ink} strokeWidth="8" />
        {/* Coral-pink striped circle */}
        <circle cx="150" cy="840" r="185" fill={accent} stroke={ink} strokeWidth="8" />
        {/* Polka dot cluster */}
        {[0, 1, 2, 3].map(r =>
          [0, 1, 2, 3].map(c => (
            <circle key={`${r}-${c}`} cx={720 + c * 42} cy={720 + r * 42} r="9" fill={ink} />
          ))
        )}
        {/* Electric cobalt zigzag squiggle */}
        <polyline
          points="70,130 125,85 180,145 235,95 290,155 345,105"
          fill="none"
          stroke="#2563eb"
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Floating white & black triangle */}
        <polygon points="820,440 935,510 830,595" fill="#ffffff" stroke={ink} strokeWidth="8" strokeLinejoin="round" />
      </svg>

      {/* Bold Tilted Memphis Poster Plaque */}
      <div
        className="relative z-10 h-full flex flex-col justify-center items-center text-center"
        style={{ padding: wide ? '44px 100px' : '72px 64px' }}
      >
        <div
          className="bg-white"
          style={{
            padding: wide ? '40px 56px' : '54px 52px',
            border: `8px solid ${ink}`,
            boxShadow: `18px 18px 0 ${ink}`,
            transform: 'rotate(-2deg)',
            maxWidth: wide ? 920 : 840,
          }}
        >
          <h1
            className="tpl-font-unbounded uppercase font-black"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 90 : wide ? 64 : tall ? 88 : 78,
              lineHeight: 0.96,
              letterSpacing: '-0.04em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <div
              className="inline-block mt-6 px-5 py-2 tpl-font-dmsans font-extrabold text-white"
              style={{
                backgroundColor: accent,
                fontSize: wide ? 26 : 32,
                border: `4px solid ${ink}`,
              }}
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
   68. CONSTRUCTIVIST POSTER
   Authentic Rodchenko / El Lissitzky Russian Constructivist composition:
   stark cream paper, slashing crimson wedge piercing a black circle, angled type.
============================================================================ */
const ConstructivistPoster: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const paper = content.bgColor || '#eee6d4';
  const red = content.accentColor || '#c81e1e';
  const ink = '#121212';

  return (
    <div style={{ width, height, backgroundColor: paper }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.22} />

      {/* Dramatic Constructivist Diagonal Wedge & Circle */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Monumental Black Sphere */}
        <circle cx={wide ? 720 : 660} cy={wide ? 540 : 640} r="285" fill={ink} />
        {/* Sharp Crimson Wedge piercing diagonally into the black circle */}
        <polygon points="0,240 650,595 0,490" fill={red} />
        {/* Structural diagonal black beam */}
        <polygon points="240,1000 940,0 1000,0 1000,85 360,1000" fill={ink} opacity="0.14" />
        {/* Small crimson square accent */}
        <rect x="760" y="130" width="90" height="90" fill={red} transform="rotate(15 805 175)" />
      </svg>

      {/* Angled Bold Constructivist Typography */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 76px' : wide ? '38px 56px' : tall ? '74px 60px' : '60px 60px' }}
      >
        <h1
          className="tpl-font-anton uppercase"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 136 : wide ? 96 : tall ? 142 : 124,
            lineHeight: 0.88,
            letterSpacing: '-0.02em',
            maxWidth: '84%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        <div
          className="self-end text-right"
          style={{
            backgroundColor: red,
            color: paper,
            padding: '16px 30px',
            transform: 'rotate(-6deg)',
            maxWidth: wide ? '52%' : '82%',
          }}
        >
          <span
            className="tpl-font-oswald uppercase font-bold block"
            style={{ fontSize: format === 'blog' ? 48 : wide ? 36 : 46, lineHeight: 1.0, letterSpacing: '0.04em' }}
          >
            {content.rallyLine}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   69. NEON NIGHT
   Atmospheric midnight rain-slicked backdrop with luminous glowing neon tubes,
   layered light bloom, and subtle floor reflection.
============================================================================ */
const NeonNight: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#06070d';
  const neon = content.accentColor || '#00f0ff';
  const neon2 = '#ff2e93';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col items-center justify-center">
      {/* Ambient neon wall bloom */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 68% 52% at 50% 44%, ${hexToRgba(neon, 0.24)} 0%, ${hexToRgba(neon2, 0.1)} 48%, transparent 75%)`,
        }}
      />
      {/* Wet midnight floor reflection */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '26%',
          background: `linear-gradient(180deg, ${hexToRgba(neon, 0.16)} 0%, rgba(6,7,13,0.96) 100%)`,
          borderTop: `1px solid ${hexToRgba(neon, 0.28)}`,
        }}
      />

      {/* Glowing Double Neon Frame */}
      <div
        className="relative z-10 flex flex-col items-center text-center"
        style={{
          padding: format === 'blog' ? '56px 96px' : wide ? '38px 72px' : '64px 68px',
          border: `4px solid ${neon}`,
          borderRadius: 24,
          boxShadow: `0 0 24px ${hexToRgba(neon, 0.72)}, inset 0 0 24px ${hexToRgba(neon, 0.35)}`,
          maxWidth: width - 120,
        }}
      >
        <h1
          className="tpl-font-syne uppercase font-extrabold"
          style={{
            color: '#ffffff',
            fontSize: format === 'blog' ? 104 : wide ? 74 : tall ? 100 : 88,
            lineHeight: 0.94,
            letterSpacing: '-0.02em',
            textShadow: `0 0 12px #ffffff, 0 0 28px ${neon}, 0 0 64px ${neon}`,
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <div
            className="tpl-font-mono uppercase font-bold mt-6"
            style={{
              color: '#ffd6eb',
              fontSize: wide ? 24 : 28,
              letterSpacing: '0.24em',
              textShadow: `0 0 14px ${neon2}, 0 0 32px ${neon2}`,
            }}
          >
            {content.subline}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   70. OPTICAL ILLUSION
   Mesmerizing Op-Art perspective tunnel of alternating high-contrast rings
   converging onto a bold focal core that snaps complexity into focus.
============================================================================ */
const OpticalIllusion: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#ff3b30';

  const rings = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div style={{ width, height, backgroundColor: '#111111' }} className="relative overflow-hidden select-none flex items-center justify-center">
      {/* Concentric Op-Art Perspective Vortex SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {rings.map(i => {
          const size = 1040 - i * 68;
          const offset = (1000 - size) / 2;
          const rot = i * 5.5;
          return (
            <rect
              key={i}
              x={offset}
              y={offset}
              width={size}
              height={size}
              fill={i % 2 === 0 ? '#111111' : '#f8f7f2'}
              transform={`rotate(${rot} 500 500)`}
            />
          );
        })}
      </svg>

      {/* Bold Focal Core Plaque cutting cleanly through the optical vortex */}
      <div
        className="relative z-10 text-center"
        style={{
          backgroundColor: accent,
          padding: format === 'blog' ? '44px 68px' : wide ? '32px 52px' : '48px 54px',
          maxWidth: wide ? 780 : 720,
          boxShadow: '0 28px 64px rgba(0,0,0,0.58)',
          border: '8px solid #111111',
        }}
      >
        <h1
          className="tpl-font-anton uppercase text-white"
          style={{
            fontSize: format === 'blog' ? 112 : wide ? 82 : 104,
            lineHeight: 0.9,
            letterSpacing: '-0.01em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
      </div>
    </div>
  );
};

export const EXPANSION_BATCH_2: TemplateDefinition[] = [
  {
    id: 'exp-watercolor-concept',
    name: 'Watercolor Concept',
    category: 'Conceptual illustrations',
    tags: ['watercolor', 'painting', 'artistic', 'paper', 'organic', 'soft'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Where intuition meets structure.',
      subline: 'Soft vision. Solid foundation.',
      bgColor: '#f9f6ef',
      accentColor: '#2b6cb0',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 42 },
      { key: 'subline', label: 'Italic Subline', type: 'text', group: 'content', maxLength: 42 },
      { key: 'accentColor', label: 'Primary Pigment', type: 'color', group: 'style', swatches: ['#2b6cb0', '#2f855a', '#9b2c2c', '#6b46c1'] },
      { key: 'bgColor', label: 'Watercolor Paper', type: 'color', group: 'style', swatches: ['#f9f6ef', '#ffffff', '#f4efe6', '#f2f5f7'] },
    ],
    component: WatercolorConcept,
  },
  {
    id: 'exp-clay-sculpture',
    name: 'Clay Sculpture',
    category: 'Conceptual illustrations',
    tags: ['clay', '3d', 'sculpture', 'pastel', 'playful', 'tactile'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Shape the workflow around your team.',
      subline: 'Flexible by design.',
      bgColor: '#f4ead8',
      accentColor: '#e86f51',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 42 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 32 },
      { key: 'accentColor', label: 'Hero Clay Color', type: 'color', group: 'style', swatches: ['#e86f51', '#3b82f6', '#ec4899', '#8b5cf6'] },
      { key: 'bgColor', label: 'Pastel Backdrop', type: 'color', group: 'style', swatches: ['#f4ead8', '#e6f0ec', '#e9eef8', '#f6e7e9'] },
    ],
    component: ClaySculpture,
  },
  {
    id: 'exp-ink-wash',
    name: 'Ink Wash',
    category: 'Conceptual illustrations',
    tags: ['ink wash', 'sumi-e', 'brush', 'zen', 'japanese', 'calligraphy'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Mastery is subtraction.',
      sealMark: '道',
      bgColor: '#f4f0e4',
      accentColor: '#b91c1c',
    },
    fields: [
      { key: 'headline', label: 'Restrained Statement', type: 'textarea', group: 'content', maxLength: 42 },
      { key: 'sealMark', label: 'Seal Stamp Character', type: 'text', group: 'content', maxLength: 2 },
      { key: 'accentColor', label: 'Seal Ink', type: 'color', group: 'style', swatches: ['#b91c1c', '#1e3a8a', '#14532d', '#171717'] },
      { key: 'bgColor', label: 'Rice Paper', type: 'color', group: 'style', swatches: ['#f4f0e4', '#faf7f0', '#eae6dc', '#ffffff'] },
    ],
    component: InkWash,
  },
  {
    id: 'exp-embroidered-artwork',
    name: 'Embroidered Artwork',
    category: 'Conceptual illustrations',
    tags: ['embroidery', 'fabric', 'stitched', 'crest', 'patch', 'craft'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'CRAFTED TO ENDURE',
      subline: 'EST. IN THE FIELD',
      bgColor: '#1b2d42',
      accentColor: '#e8b954',
    },
    fields: [
      { key: 'headline', label: 'Stitched Title', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'subline', label: 'Atelier Motto', type: 'text', group: 'content', maxLength: 24 },
      { key: 'bgColor', label: 'Canvas Fabric', type: 'color', group: 'style', swatches: ['#1b2d42', '#17332a', '#3b1d24', '#262320'] },
      { key: 'accentColor', label: 'Embroidery Thread', type: 'color', group: 'style', swatches: ['#e8b954', '#f8fafc', '#fb7185', '#38bdf8'] },
    ],
    component: EmbroideredArtwork,
  },
  {
    id: 'exp-mosaic-illustration',
    name: 'Mosaic Illustration',
    category: 'Conceptual illustrations',
    tags: ['mosaic', 'tiles', 'ceramic', 'colorful', 'craft', 'pattern'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Every small piece builds the whole.',
      bgColor: '#1e1c1a',
      accentColor: '#e05a33',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 42 },
      { key: 'accentColor', label: 'Hero Tile Accent', type: 'color', group: 'style', swatches: ['#e05a33', '#2563eb', '#16a34a', '#d97706'] },
    ],
    component: MosaicIllustration,
  },
  {
    id: 'exp-surreal-floating-objects',
    name: 'Surreal Floating Objects',
    category: 'Conceptual illustrations',
    tags: ['surreal', 'floating', 'levitating', 'objects', 'dreamlike', 'conceptual'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Unlock leverage.',
      bgColor: '#c9d6e8',
      accentColor: '#1e3a8a',
    },
    fields: [
      { key: 'headline', label: 'Short Title', type: 'text', group: 'content', maxLength: 28 },
      { key: 'accentColor', label: 'Title Ink', type: 'color', group: 'style', swatches: ['#1e3a8a', '#18181b', '#7c2d12', '#0f4c3a'] },
      { key: 'bgColor', label: 'Sky Backdrop', type: 'color', group: 'style', swatches: ['#c9d6e8', '#dfd5e8', '#d4e4dc', '#ebd9c8'] },
    ],
    component: SurrealFloatingObjects,
  },
  {
    id: 'exp-memphis-graphic',
    name: 'Memphis Graphic',
    category: 'Editorial and magazine-style',
    tags: ['memphis', '80s', 'retro', 'playful', 'geometric', 'colorful'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'THINK OUTSIDE THE GRID.',
      subline: 'BOLD IDEAS ONLY',
      bgColor: '#ffde59',
      accentColor: '#ff4d8d',
    },
    fields: [
      { key: 'headline', label: 'Main Headline', type: 'textarea', group: 'content', maxLength: 32 },
      { key: 'subline', label: 'Sticker Strip', type: 'text', group: 'content', maxLength: 22 },
      { key: 'bgColor', label: 'Memphis Base', type: 'color', group: 'style', swatches: ['#ffde59', '#67e8f9', '#fda4af', '#bef264'] },
      { key: 'accentColor', label: 'Pop Accent', type: 'color', group: 'style', swatches: ['#ff4d8d', '#2563eb', '#f97316', '#7c3aed'] },
    ],
    component: MemphisGraphic,
  },
  {
    id: 'exp-constructivist-poster',
    name: 'Constructivist Poster',
    category: 'Editorial and magazine-style',
    tags: ['constructivist', 'avant-garde', 'diagonal', 'red black', 'poster'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'BUILD THE NEW STANDARD.',
      rallyLine: 'FORWARD MOTION ONLY',
      bgColor: '#eee6d4',
      accentColor: '#c81e1e',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 32 },
      { key: 'rallyLine', label: 'Diagonal Banner', type: 'text', group: 'content', maxLength: 26 },
      { key: 'accentColor', label: 'Wedge Red / Accent', type: 'color', group: 'style', swatches: ['#c81e1e', '#d97706', '#1d4ed8', '#15803d'] },
    ],
    component: ConstructivistPoster,
  },
  {
    id: 'exp-neon-night',
    name: 'Neon Night',
    category: 'Minimal typography',
    tags: ['neon', 'night', 'glow', 'dark', 'cyber', 'signage'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'ALWAYS ON.',
      subline: '24/7 PIPELINE',
      bgColor: '#06070d',
      accentColor: '#00f0ff',
    },
    fields: [
      { key: 'headline', label: 'Neon Sign Headline', type: 'textarea', group: 'content', maxLength: 24 },
      { key: 'subline', label: 'Sub-Neon Tube', type: 'text', group: 'content', maxLength: 22 },
      { key: 'accentColor', label: 'Primary Neon Tube', type: 'color', group: 'style', swatches: ['#00f0ff', '#ff2e93', '#a3e635', '#f59e0b', '#a855f7'] },
    ],
    component: NeonNight,
  },
  {
    id: 'exp-optical-illusion',
    name: 'Optical Illusion',
    category: 'Minimal typography',
    tags: ['op art', 'optical illusion', 'vortex', 'high contrast', 'geometry'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'CUT THROUGH THE SPIN.',
      accentColor: '#ff3b30',
    },
    fields: [
      { key: 'headline', label: 'Focal Core Headline', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'accentColor', label: 'Core Box Color', type: 'color', group: 'style', swatches: ['#ff3b30', '#2563eb', '#16a34a', '#9333ea', '#ea580c'] },
    ],
    component: OpticalIllusion,
  },
];
