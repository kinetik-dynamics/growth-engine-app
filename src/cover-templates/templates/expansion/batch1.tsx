import React from 'react';
import {
  CUTOUT_PRESETS,
  PHOTO_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { HalftonePatternOverlay, PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   51. FILM CONTACT SHEET
   Authentic 35mm analog film strip arrangement with sprocket holes, orange
   exposure numbers, red grease-pencil circle on hero frame & film grain.
============================================================================ */
const FilmContactSheet: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0c0c0d';
  const accent = content.accentColor || '#ef4444';

  const sprockets = Array.from({ length: wide ? 18 : 14 }, (_, i) => i);

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.18} dark />

      {/* Top 35mm Sprocket Strip */}
      <div className="relative z-10 px-6 pt-5 pb-2 flex items-center justify-between gap-2 shrink-0">
        {sprockets.map(i => (
          <div key={i} style={{ width: wide ? 36 : 30, height: 22, borderRadius: 4, backgroundColor: '#1f1f22', border: '1px solid #303036' }} />
        ))}
      </div>

      {/* Film Stock Edge Markings */}
      <div className="relative z-10 px-8 py-1.5 flex items-center justify-between tpl-font-mono uppercase" style={{ color: '#e88b3a', fontSize: wide ? 16 : 18, letterSpacing: '0.18em' }}>
        <span>KINETIK 400TX · 14A</span>
        <span>▲ 15A</span>
        <span>16A · SAFETY FILM</span>
      </div>

      {/* Three Contact Sheet Frames */}
      <div
        className={`relative z-10 flex-1 grid ${wide ? 'grid-cols-3 gap-6 px-8 py-4' : 'grid-cols-2 gap-5 px-8 py-4'} min-h-0`}
      >
        {/* Frame 1 */}
        <div className="relative overflow-hidden bg-zinc-900 border-2 border-zinc-800">
          <img
            src={content.photo1}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: 'grayscale(100%) contrast(1.22)' }}
          />
          <span className="absolute bottom-2.5 left-3 tpl-font-mono" style={{ color: '#e88b3a', fontSize: 15 }}>14A</span>
        </div>

        {/* Frame 2 — HERO SELECT circled with red wax grease pencil */}
        <div className={`relative overflow-hidden bg-zinc-900 border-2 border-zinc-700 ${!wide ? 'row-span-2' : ''}`}>
          <img
            src={content.photo2}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: 'contrast(1.12) saturate(0.95)' }}
          />
          {/* Wax grease pencil selection loop */}
          <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
            <ellipse
              cx="200"
              cy="200"
              rx="184"
              ry="178"
              fill="none"
              stroke={accent}
              strokeWidth="9"
              strokeDasharray="1060 70"
              transform="rotate(-4 200 200)"
              opacity="0.92"
            />
          </svg>
          <span className="absolute bottom-2.5 left-3 tpl-font-mono font-bold" style={{ color: accent, fontSize: 16 }}>★ 15A SELECT</span>
        </div>

        {/* Frame 3 */}
        <div className="relative overflow-hidden bg-zinc-900 border-2 border-zinc-800">
          <img
            src={content.photo3}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: 'grayscale(100%) contrast(1.2)' }}
          />
          <span className="absolute bottom-2.5 left-3 tpl-font-mono" style={{ color: '#e88b3a', fontSize: 15 }}>16A</span>
        </div>
      </div>

      {/* Subtle Analog Title Strip */}
      <div className="relative z-10 px-8 py-3 flex items-baseline justify-between gap-6">
        <h1
          className="tpl-font-oswald uppercase text-white font-bold"
          style={{
            fontSize: format === 'blog' ? 62 : wide ? 46 : tall ? 66 : 56,
            lineHeight: 0.96,
            letterSpacing: '0.02em',
            ...clampTextStyle(1),
          }}
        >
          {content.headline}
        </h1>
        {content.rollNote && (
          <span className="tpl-font-caveat font-bold shrink-0" style={{ color: accent, fontSize: wide ? 34 : 40 }}>
            {content.rollNote}
          </span>
        )}
      </div>

      {/* Bottom 35mm Sprocket Strip */}
      <div className="relative z-10 px-6 pb-5 pt-1 flex items-center justify-between gap-2 shrink-0">
        {sprockets.map(i => (
          <div key={i} style={{ width: wide ? 36 : 30, height: 22, borderRadius: 4, backgroundColor: '#1f1f22', border: '1px solid #303036' }} />
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   52. THROUGH THE WINDOW
   A realistic photograph framed inside a deep architectural interior window
   opening with natural cast sunlight on the sill and sculpted headline in wall space.
============================================================================ */
const ThroughTheWindow: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const wallBg = content.bgColor || '#191d21';
  const accent = content.accentColor || '#e8c488';

  return (
    <div style={{ width, height, backgroundColor: wallBg }} className="relative overflow-hidden select-none">
      {/* Subtle plaster interior wall light gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 70% 70% at ${wide ? '68%' : '50%'} 45%, rgba(255,244,224,0.14) 0%, transparent 72%)`,
        }}
      />
      <PaperGrainOverlay opacity={0.18} dark />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-12' : 'flex-col justify-between gap-8'}`}
        style={{ padding: format === 'blog' ? '64px 80px' : wide ? '44px 64px' : tall ? '82px 72px' : '68px 68px' }}
      >
        {/* Architectural Window Aperture with Deep Reveal & Mullion */}
        <div
          className="relative shrink-0"
          style={{
            width: wide ? '52%' : '100%',
            height: wide ? '96%' : tall ? '64%' : '62%',
            backgroundColor: '#0e1114',
            padding: 18,
            boxShadow: 'inset 0 18px 40px rgba(0,0,0,0.72), 0 28px 60px rgba(0,0,0,0.52)',
            border: '2px solid rgba(255,255,255,0.08)',
          }}
        >
          <div className="relative w-full h-full overflow-hidden">
            <img
              src={content.windowImage}
              alt=""
              className="w-full h-full object-cover"
              style={{ filter: 'contrast(1.08) saturate(1.08)' }}
            />
            {/* Minimal architectural dark steel window mullion cross */}
            <div className="absolute inset-y-0 left-[58%] w-[8px] bg-[#14171a] shadow-md" />
            <div className="absolute inset-x-0 top-[64%] h-[8px] bg-[#14171a] shadow-md" />
          </div>
          {/* Sunlit inner window sill highlight */}
          <div
            className="absolute inset-x-0 bottom-0 h-3"
            style={{ background: `linear-gradient(90deg, transparent, ${hexToRgba(accent, 0.45)}, transparent)` }}
          />
        </div>

        {/* Quiet Editorial Typography in Wall Negative Space */}
        <div className={wide ? 'flex-1 flex flex-col justify-center' : 'flex flex-col'}>
          <h1
            className="tpl-font-instrument text-white"
            style={{
              fontSize: format === 'blog' ? 92 : wide ? 68 : tall ? 92 : 78,
              lineHeight: 0.96,
              letterSpacing: '-0.02em',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <p
              className="tpl-font-dmsans mt-5"
              style={{
                color: accent,
                fontSize: format === 'blog' ? 28 : wide ? 22 : 26,
                lineHeight: 1.35,
                ...clampTextStyle(2),
              }}
            >
              {content.subline}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   53. TORN REALITY
   Two starkly contrasting photographs joined by a deliberate torn-paper rip,
   representing two conflicting realities or strategic perspectives.
============================================================================ */
const TornReality: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const accent = content.accentColor || '#ff4d29';

  const rightClip =
    'polygon(52% 0%, 100% 0%, 100% 100%, 44% 100%, 47% 90%, 43% 79%, 48% 68%, 45% 56%, 50% 45%, 47% 34%, 52% 23%, 49% 11%)';
  const paperEdge =
    'polygon(50.3% 0%, 53.5% 0%, 50.5% 11%, 53.5% 23%, 48.5% 34%, 51.5% 45%, 46.5% 56%, 49.5% 68%, 44.5% 79%, 48.5% 90%, 45.5% 100%, 42.3% 100%, 45.3% 90%, 41.3% 79%, 46.3% 68%, 43.3% 56%, 48.3% 45%, 45.3% 34%, 50.3% 23%, 47.3% 11%)';

  return (
    <div style={{ width, height, backgroundColor: '#111113' }} className="relative overflow-hidden select-none">
      {/* Left Reality (Cold Stark Monochrome) */}
      <img
        src={content.leftPhoto}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'grayscale(100%) contrast(1.3) brightness(0.75)' }}
      />

      {/* Fibrous Torn Paper Lip */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: '#f6f2ea', clipPath: paperEdge, filter: 'drop-shadow(-8px 0 18px rgba(0,0,0,0.55))' }}
      />

      {/* Right Reality (Vibrant Saturated Warmth) */}
      <div className="absolute inset-0" style={{ clipPath: rightClip }}>
        <img
          src={content.rightPhoto}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'contrast(1.12) saturate(1.22)' }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.18), rgba(0,0,0,0.52))' }} />
      </div>

      {/* Opposing Single-Word Typographic Tension */}
      <div
        className="relative z-20 h-full grid grid-cols-2 items-center"
        style={{ padding: wide ? '48px 56px' : '64px 48px' }}
      >
        <div className="pr-8">
          <div
            className="tpl-font-anton uppercase text-white"
            style={{
              fontSize: format === 'blog' ? 132 : wide ? 96 : 112,
              lineHeight: 0.88,
              textShadow: '0 14px 36px rgba(0,0,0,0.7)',
            }}
          >
            {content.leftWord}
          </div>
        </div>
        <div className="pl-10 text-right">
          <div
            className="tpl-font-anton uppercase inline-block px-4 py-1"
            style={{
              backgroundColor: 'rgba(12,12,14,0.68)',
              color: accent,
              fontSize: format === 'blog' ? 128 : wide ? 92 : 108,
              lineHeight: 0.92,
              textShadow: '0 8px 24px rgba(0,0,0,0.65)',
            }}
          >
            {content.rightWord}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   54. OBJECT ON PEDESTAL
   Sculptural gallery composition: an industry object displayed in a museum
   case atop a fluted travertine pedestal with directional studio lighting.
============================================================================ */
const ObjectOnPedestal: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#e8e2d7';
  const accent = content.accentColor || '#1c1917';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Studio raking sunlight gradient & wall-floor seam */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,252,245,0.72) 0%, transparent 48%, rgba(80,68,52,0.16) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '26%',
          backgroundColor: 'rgba(130,116,96,0.14)',
          borderTop: '1px solid rgba(90,78,62,0.14)',
        }}
      />
      <PaperGrainOverlay opacity={0.16} />

      {/* Center / Right Pedestal + Museum Object Vitrine */}
      <div
        className="absolute bottom-0 flex flex-col items-center"
        style={
          wide
            ? { right: '10%', height: '88%', width: '40%' }
            : { left: '50%', transform: 'translateX(-50%)', height: tall ? '74%' : '76%', width: '62%' }
        }
      >
        {/* Framed Object Vitrine resting on Pedestal */}
        <div
          className="relative overflow-hidden z-10"
          style={{
            width: wide ? '78%' : '74%',
            aspectRatio: '1 / 1',
            backgroundColor: '#111111',
            border: '10px solid #f9f7f2',
            boxShadow: '26px 26px 48px rgba(34,28,20,0.28), -4px -4px 14px rgba(255,255,255,0.55)',
          }}
        >
          <img src={content.objectPhoto} alt="" className="w-full h-full object-cover" />
        </div>

        {/* Sculptural Fluted Stone Pedestal */}
        <div
          className="relative flex-1 w-[62%]"
          style={{
            background: 'linear-gradient(90deg, #f7f3eb 0%, #e4dccd 42%, #c9beaa 100%)',
            boxShadow: '38px 14px 48px rgba(34,28,20,0.26)',
            borderTop: '12px solid #fdfbf7',
          }}
        >
          {/* Subtle architectural vertical flutes */}
          <div className="absolute inset-0 flex justify-evenly px-3 opacity-35">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-full w-[4px]" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.25), rgba(255,255,255,0.5))' }} />
            ))}
          </div>
        </div>
      </div>

      {/* Sculpted Museum Typography */}
      <div
        className="relative z-20 h-full flex flex-col"
        style={{
          justifyContent: wide ? 'center' : 'flex-start',
          padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : tall ? '68px 64px' : '56px 64px',
          maxWidth: wide ? '48%' : '92%',
        }}
      >
        <h1
          className="tpl-font-bodoni font-bold"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 92 : wide ? 68 : tall ? 86 : 74,
            lineHeight: 0.96,
            letterSpacing: '-0.03em',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subline && (
          <p
            className="tpl-font-cormorant italic font-semibold mt-4"
            style={{ color: '#57534e', fontSize: format === 'blog' ? 38 : wide ? 28 : 36, lineHeight: 1.15 }}
          >
            {content.subline}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   55. MOTION FREEZE
   Kinetic action composition: stepped horizontal motion echo slices flanking
   a crisp frozen photograph, paired with slanted directional speed typography.
============================================================================ */
const MotionFreeze: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#0a0e17';
  const accent = content.accentColor || '#38bdf8';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Motion Echo Ghost Trail 1 (Furthest back) */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        style={{ transform: 'translateX(-72px) scale(1.04)', opacity: 0.16, filter: 'blur(6px) saturate(1.4)' }}
      />
      {/* Motion Echo Ghost Trail 2 */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        style={{ transform: 'translateX(-34px) scale(1.02)', opacity: 0.34, filter: 'blur(2px) contrast(1.2)' }}
      />
      {/* Crisp Frozen Subject Frame */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          clipPath: 'polygon(14% 0%, 100% 0%, 88% 100%, 2% 100%)',
          filter: 'contrast(1.16) brightness(0.84)',
        }}
      />

      {/* Kinetic Speed Lines SVG */}
      <svg viewBox="0 0 1000 800" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        {[140, 210, 560, 620, 690].map((y, i) => (
          <line
            key={i}
            x1="0"
            y1={y}
            x2={320 + i * 95}
            y2={y}
            stroke={i % 2 === 0 ? accent : '#ffffff'}
            strokeWidth={i % 2 === 0 ? 5 : 2}
            opacity="0.7"
          />
        ))}
      </svg>

      {/* Slanted High-Speed Directional Typography */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '68px 84px' : wide ? '46px 64px' : '74px 68px' }}
      >
        <div
          className="tpl-font-anton uppercase italic text-white"
          style={{
            fontSize: format === 'blog' ? 156 : wide ? 114 : 148,
            lineHeight: 0.86,
            letterSpacing: '-0.02em',
            transform: 'skewX(-8deg)',
            textShadow: `10px 0 0 ${accent}, 0 20px 50px rgba(0,0,0,0.65)`,
            maxWidth: '90%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </div>

        {content.subline && (
          <div
            className="self-end px-7 py-3 tpl-font-oswald uppercase font-bold"
            style={{
              backgroundColor: accent,
              color: '#090d16',
              fontSize: format === 'blog' ? 46 : wide ? 36 : 44,
              transform: 'skewX(-10deg)',
              letterSpacing: '0.06em',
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
   56. PHOTOGRAPHIC SILHOUETTE
   Full-bleed backlit atmospheric sunset silhouette photography with whisper-
   minimal typography set into the dark foreground silhouette base.
============================================================================ */
const PhotographicSilhouette: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);

  return (
    <div style={{ width, height, backgroundColor: '#09070a' }} className="relative overflow-hidden select-none">
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'contrast(1.18) saturate(1.14)', objectPosition: 'center 46%' }}
      />
      {/* Deepen lower silhouette horizon slightly for effortless legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(12,6,10,0.08) 0%, transparent 45%, rgba(8,6,10,0.88) 88%, rgba(6,5,8,0.96) 100%)',
        }}
      />

      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '64px 88px' : wide ? '44px 64px' : tall ? '82px 68px' : '68px 68px' }}
      >
        <h1
          className="tpl-font-cormorant text-white font-semibold"
          style={{
            fontSize: format === 'blog' ? 92 : wide ? 68 : tall ? 96 : 84,
            lineHeight: 0.98,
            letterSpacing: '-0.02em',
            maxWidth: wide ? '74%' : '92%',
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
   57. ANALOG EXPOSURE
   Vintage expired 35mm print with crimson/amber film light leak, faded warm
   color grading, matte print border, and expressive handwritten typography.
============================================================================ */
const AnalogExposure: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const leakColor = content.accentColor || '#ff5522';

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: '#f3ede1',
        padding: wide ? 34 : 44,
      }}
      className="relative overflow-hidden select-none flex flex-col"
    >
      <div className="relative flex-1 overflow-hidden bg-stone-900">
        <img
          src={content.backgroundImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'sepia(0.28) contrast(1.08) saturate(0.92) brightness(0.84)' }}
        />
        {/* Authentic 35mm Film Edge Light Leak Burn */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(108deg, ${hexToRgba(leakColor, 0.72)} 0%, ${hexToRgba('#f59e0b', 0.42)} 18%, transparent 46%)`,
            mixBlendMode: 'screen',
          }}
        />
        <PaperGrainOverlay opacity={0.22} dark />

        {/* Expressive Handwritten Annotation directly on film print */}
        <div
          className="relative z-10 h-full flex flex-col justify-between"
          style={{ padding: wide ? '40px 54px' : '58px 54px' }}
        >
          <span className="tpl-font-mono" style={{ color: '#ff8a4c', fontSize: wide ? 18 : 22, letterSpacing: '0.18em', opacity: 0.9 }}>
            {content.dateStamp}
          </span>

          <h1
            className="tpl-font-caveat font-bold text-white"
            style={{
              fontSize: format === 'blog' ? 110 : wide ? 82 : tall ? 116 : 102,
              lineHeight: 0.94,
              transform: 'rotate(-2deg)',
              textShadow: '0 8px 28px rgba(0,0,0,0.68)',
              maxWidth: '88%',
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
   58. AERIAL PERSPECTIVE
   Architectural top-down geometric cityscape perspective where bold typography
   is physically integrated into the avenue/courtyard corridor geometry.
============================================================================ */
const AerialPerspective: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#1e252b';
  const accent = content.accentColor || '#facc15';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Top-Down Architectural Skyline Texture Photo */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'contrast(1.16) saturate(0.75) brightness(0.72)' }}
      />
      {/* Crisp Architectural Roadway / Courtyard Cutout Band integrating type */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Diagonal avenue corridor */}
        <polygon points="0,330 1000,190 1000,470 0,610" fill="rgba(15,23,42,0.86)" />
        {/* Dashed roadway centerline */}
        <line x1="0" y1="470" x2="1000" y2="330" stroke={accent} strokeWidth="5" strokeDasharray="24 20" opacity="0.7" />
        {/* Architectural plot boundary lines */}
        <line x1="0" y1="330" x2="1000" y2="190" stroke="#ffffff" strokeWidth="3" opacity="0.4" />
        <line x1="0" y1="610" x2="1000" y2="470" stroke="#ffffff" strokeWidth="3" opacity="0.4" />
      </svg>

      {/* Typography aligned naturally along the avenue angle */}
      <div className="relative z-10 h-full flex items-center justify-center px-12">
        <div
          style={{
            transform: 'rotate(-8deg)',
            textAlign: 'center',
            maxWidth: '92%',
          }}
        >
          <h1
            className="tpl-font-archivo uppercase text-white"
            style={{
              fontSize: format === 'blog' ? 114 : wide ? 82 : 104,
              lineHeight: 0.92,
              letterSpacing: '-0.03em',
              ...clampTextStyle(2),
            }}
          >
            {content.headline}
          </h1>
          {content.subline && (
            <div
              className="tpl-font-mono uppercase font-bold mt-4"
              style={{ color: accent, fontSize: wide ? 22 : 26, letterSpacing: '0.2em' }}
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
   59. DIGITAL GRAFFITI
   Raw street-art mixed media: monochrome portrait cutout blasted over vivid
   spray-paint splatters, dripping ink streaks & bold marker tags.
============================================================================ */
const DigitalGraffiti: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#17171a';
  const accent = content.accentColor || '#ff2e93';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.22} dark />

      {/* Expressive Spray-Paint Clouds & Drips SVG */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <filter id="sprayBlur">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        {/* Vivid neon spray paint clouds */}
        <circle cx="620" cy="460" r="240" fill={accent} filter="url(#sprayBlur)" opacity="0.72" />
        <circle cx="340" cy="640" r="190" fill="#00e5ff" filter="url(#sprayBlur)" opacity="0.52" />
        {/* Raw jagged crown / lightning doodle */}
        <polyline points="110,230 145,155 190,210 230,135 268,215" fill="none" stroke="#fde047" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
        {/* Paint drips */}
        {[170, 210, 740, 785, 810].map((x, idx) => (
          <line
            key={idx}
            x1={x}
            y1={idx < 2 ? 240 : 480}
            x2={x}
            y2={(idx < 2 ? 240 : 480) + 90 + (idx % 3) * 55}
            stroke={idx < 2 ? '#fde047' : accent}
            strokeWidth={idx % 2 === 0 ? 10 : 6}
            strokeLinecap="round"
          />
        ))}
        {/* Hand-scratched X marks */}
        <path d="M 790 150 L 860 220 M 860 150 L 790 220" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
      </svg>

      {/* High-Contrast Monochrome Portrait Cutout */}
      <img
        src={content.subjectImage}
        alt=""
        className="absolute bottom-0 pointer-events-none"
        style={{
          right: wide ? '6%' : '-4%',
          height: wide ? '94%' : tall ? '74%' : '82%',
          width: 'auto',
          maxWidth: 'none',
          objectFit: 'contain',
          filter: 'grayscale(100%) contrast(1.38)',
        }}
      />

      {/* Rebellious Street Typography */}
      <div
        className="relative z-20 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 80px' : wide ? '44px 60px' : '68px 60px', maxWidth: wide ? '58%' : '90%' }}
      >
        <div
          className="tpl-font-marker uppercase"
          style={{
            color: '#fde047',
            fontSize: format === 'blog' ? 54 : wide ? 40 : 52,
            transform: 'rotate(-4deg)',
          }}
        >
          {content.tagWord}
        </div>

        <h1
          className="tpl-font-anton uppercase text-white"
          style={{
            fontSize: format === 'blog' ? 144 : wide ? 104 : tall ? 146 : 128,
            lineHeight: 0.86,
            letterSpacing: '-0.02em',
            textShadow: `8px 8px 0 ${accent}`,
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
   60. RISOGRAPH PRINT
   Two-color Risograph studio print on warm uncoated paper with deliberately
   offset ink plates (multiply overprint), simplified artwork & tactile grain.
============================================================================ */
const RisographPrint: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const paper = content.bgColor || '#f5eedc';
  const ink1 = content.accentColor || '#ff495c'; // Fluorescent Coral
  const ink2 = '#1b4793'; // Risograph Medium Blue

  return (
    <div style={{ width, height, backgroundColor: paper }} className="relative overflow-hidden select-none">
      <HalftonePatternOverlay color={ink2} opacity={0.09} size={7} />
      <PaperGrainOverlay opacity={0.22} />

      {/* Two-Plate Misregistered Risograph Architectural Illustration */}
      <svg
        viewBox="0 0 1000 900"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {/* Plate A: Fluorescent Coral shifted slightly (+10, -8) */}
        <g transform="translate(10, -8)" style={{ mixBlendMode: 'multiply' }}>
          <circle cx={wide ? 720 : 660} cy={wide ? 310 : 340} r="175" fill={ink1} opacity="0.88" />
          <polygon points="480,820 660,360 840,820" fill={ink1} opacity="0.84" />
          <rect x="80" y="640" width="380" height="180" fill={ink1} opacity="0.85" />
        </g>

        {/* Plate B: Risograph Cobalt Blue shifted (-8, +6) -> creates rich purple overprint! */}
        <g transform="translate(-8, 6)" style={{ mixBlendMode: 'multiply' }}>
          <rect x={wide ? 540 : 480} y="430" width="240" height="390" fill={ink2} opacity="0.86" />
          <circle cx="240" cy="640" r="115" fill={ink2} opacity="0.82" />
          {/* Riso architectural windows */}
          <rect x={wide ? 585 : 525} y="485" width="44" height="72" fill={paper} />
          <rect x={wide ? 660 : 600} y="485" width="44" height="72" fill={paper} />
          <rect x={wide ? 585 : 525} y="590" width="44" height="72" fill={paper} />
          <rect x={wide ? 660 : 600} y="590" width="44" height="72" fill={paper} />
        </g>
      </svg>

      {/* Offset Two-Ink Risograph Display Headline */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 80px' : wide ? '44px 60px' : tall ? '78px 64px' : '64px 64px' }}
      >
        <div className="relative" style={{ maxWidth: wide ? '56%' : '88%' }}>
          {/* Coral ghost plate slightly offset */}
          <h1
            aria-hidden="true"
            className="tpl-font-fraunces font-black uppercase absolute top-0 left-0 pointer-events-none"
            style={{
              color: ink1,
              fontSize: format === 'blog' ? 104 : wide ? 74 : tall ? 106 : 92,
              lineHeight: 0.92,
              letterSpacing: '-0.04em',
              transform: 'translate(5px, -4px)',
              mixBlendMode: 'multiply',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {/* Blue primary plate */}
          <h1
            className="tpl-font-fraunces font-black uppercase relative"
            style={{
              color: ink2,
              fontSize: format === 'blog' ? 104 : wide ? 74 : tall ? 106 : 92,
              lineHeight: 0.92,
              letterSpacing: '-0.04em',
              mixBlendMode: 'multiply',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
        </div>

        {content.subline && (
          <div
            className="tpl-font-mono uppercase font-bold"
            style={{ color: ink2, fontSize: wide ? 22 : 26, letterSpacing: '0.14em' }}
          >
            {content.subline}
          </div>
        )}
      </div>
    </div>
  );
};

export const EXPANSION_BATCH_1: TemplateDefinition[] = [
  {
    id: 'exp-film-contact-sheet',
    name: 'Film Contact Sheet',
    category: 'Photography-based',
    tags: ['film', 'analog', 'contact sheet', '35mm', 'sprockets', 'cinema'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'ON LOCATION · SITE VISIT',
      rollNote: 'frame 15A is the one',
      photo1: '/photos/construction-site.jpg',
      photo2: '/photos/arch-glass-tower.jpg',
      photo3: '/photos/site-steel-beams.jpg',
      bgColor: '#0c0c0d',
      accentColor: '#ef4444',
    },
    fields: [
      { key: 'headline', label: 'Contact Sheet Title', type: 'text', group: 'content', maxLength: 32 },
      { key: 'rollNote', label: 'Grease-Pencil Note', type: 'text', group: 'content', maxLength: 26 },
      { key: 'photo1', label: 'Frame 14A Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo2', label: 'Frame 15A Hero Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo3', label: 'Frame 16A Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Wax Pencil Color', type: 'color', group: 'style', swatches: ['#ef4444', '#facc15', '#38bdf8', '#4ade80'] },
    ],
    component: FilmContactSheet,
  },
  {
    id: 'exp-through-the-window',
    name: 'Through the Window',
    category: 'Photography-based',
    tags: ['window', 'frame', 'architecture', 'interior', 'aperture', 'moody'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Perspective changes the entire deal.',
      subline: 'Step back before you sign.',
      windowImage: '/photos/urban-skyline-dawn.jpg',
      bgColor: '#191d21',
      accentColor: '#e8c488',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 44 },
      { key: 'subline', label: 'Short Subline', type: 'text', group: 'content', maxLength: 36 },
      { key: 'windowImage', label: 'Exterior View Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Interior Wall Tone', type: 'color', group: 'style', swatches: ['#191d21', '#1c1816', '#14201c', '#181826'] },
      { key: 'accentColor', label: 'Light & Accent Tone', type: 'color', group: 'style', swatches: ['#e8c488', '#93c5fd', '#fca5a5', '#ffffff'] },
    ],
    component: ThroughTheWindow,
  },
  {
    id: 'exp-torn-reality',
    name: 'Torn Reality',
    category: 'Photography-based',
    tags: ['torn paper', 'contrast', 'perspective', 'dual', 'collage', 'editorial'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      leftWord: 'BUSY',
      rightWord: 'BUILT',
      leftPhoto: '/photos/before-renovation.jpg',
      rightPhoto: '/photos/modern-villa-exterior.jpg',
      accentColor: '#ff4d29',
    },
    fields: [
      { key: 'leftWord', label: 'Left Side Word', type: 'text', group: 'content', maxLength: 12 },
      { key: 'rightWord', label: 'Right Side Word', type: 'text', group: 'content', maxLength: 12 },
      { key: 'leftPhoto', label: 'Left Reality Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'rightPhoto', label: 'Right Reality Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Right Word Color', type: 'color', group: 'style', swatches: ['#ff4d29', '#fde047', '#38bdf8', '#4ade80', '#ffffff'] },
    ],
    component: TornReality,
  },
  {
    id: 'exp-object-on-pedestal',
    name: 'Object on Pedestal',
    category: 'Photography-based',
    tags: ['pedestal', 'museum', 'sculpture', 'luxury', 'studio lighting', 'minimal'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'Built like an heirloom.',
      subline: 'Precision work speaks quietly.',
      objectPhoto: '/photos/macro-object.jpg',
      bgColor: '#e8e2d7',
      accentColor: '#1c1917',
    },
    fields: [
      { key: 'headline', label: 'Gallery Title', type: 'text', group: 'content', maxLength: 32 },
      { key: 'subline', label: 'Italic Note', type: 'text', group: 'content', maxLength: 42 },
      { key: 'objectPhoto', label: 'Pedestal Object Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Studio Wall Tone', type: 'color', group: 'style', swatches: ['#e8e2d7', '#dde3e8', '#e6e8df', '#efe5dc'] },
    ],
    component: ObjectOnPedestal,
  },
  {
    id: 'exp-motion-freeze',
    name: 'Motion Freeze',
    category: 'Photography-based',
    tags: ['motion', 'speed', 'kinetic', 'action', 'trails', 'bold'],
    supportedFormats: ['square', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'ZERO DRAG.',
      subline: 'SHIP AT FULL VELOCITY',
      backgroundImage: '/photos/site-steel-beams.jpg',
      bgColor: '#0a0e17',
      accentColor: '#38bdf8',
    },
    fields: [
      { key: 'headline', label: 'Directional Headline', type: 'text', group: 'content', maxLength: 22 },
      { key: 'subline', label: 'Speed Ribbon Text', type: 'text', group: 'content', maxLength: 28 },
      { key: 'backgroundImage', label: 'Action Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Motion Trail Accent', type: 'color', group: 'style', swatches: ['#38bdf8', '#f59e0b', '#ff3b30', '#4ade80'] },
    ],
    component: MotionFreeze,
  },
  {
    id: 'exp-photographic-silhouette',
    name: 'Photographic Silhouette',
    category: 'Photography-based',
    tags: ['silhouette', 'sunset', 'backlit', 'atmospheric', 'minimal', 'horizon'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'Outlast the loud cycle.',
      backgroundImage: '/photos/silhouette-sunset.jpg',
    },
    fields: [
      { key: 'headline', label: 'Minimal Line (Optional)', type: 'text', group: 'content', maxLength: 38 },
      { key: 'backgroundImage', label: 'Backlit Silhouette Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
    ],
    component: PhotographicSilhouette,
  },
  {
    id: 'exp-analog-exposure',
    name: 'Analog Exposure',
    category: 'Photography-based',
    tags: ['vintage', 'light leak', 'expired film', 'handwritten', 'warm', 'analog'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      dateStamp: 'DEC 29 · 86',
      headline: 'Keep building what still matters in ten years.',
      backgroundImage: '/photos/executive-workspace.jpg',
      accentColor: '#ff5522',
    },
    fields: [
      { key: 'headline', label: 'Handwritten Headline', type: 'textarea', group: 'content', maxLength: 56 },
      { key: 'dateStamp', label: 'Film Date Stamp', type: 'text', group: 'content', maxLength: 16 },
      { key: 'backgroundImage', label: 'Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Light Leak Color', type: 'color', group: 'style', swatches: ['#ff5522', '#e11d48', '#f59e0b', '#a855f7'] },
    ],
    component: AnalogExposure,
  },
  {
    id: 'exp-aerial-perspective',
    name: 'Aerial Perspective',
    category: 'Photography-based',
    tags: ['aerial', 'top down', 'city', 'roads', 'geometric', 'urban'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'SEE THE WHOLE GRID.',
      subline: 'MACRO STRATEGY',
      backgroundImage: '/photos/arch-glass-tower.jpg',
      accentColor: '#facc15',
    },
    fields: [
      { key: 'headline', label: 'Corridor Headline', type: 'text', group: 'content', maxLength: 26 },
      { key: 'subline', label: 'Roadway Label', type: 'text', group: 'content', maxLength: 22 },
      { key: 'backgroundImage', label: 'Overhead / Architectural Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Centerline Color', type: 'color', group: 'style', swatches: ['#facc15', '#38bdf8', '#ff5722', '#4ade80'] },
    ],
    component: AerialPerspective,
  },
  {
    id: 'exp-digital-graffiti',
    name: 'Digital Graffiti',
    category: 'Editorial and magazine-style',
    tags: ['graffiti', 'street art', 'spray paint', 'cutout', 'mixed media', 'bold'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      tagWord: 'BREAK THE MOLD!',
      headline: 'OWN YOUR LANE.',
      subjectImage: '/photos/founder-cutout-1.png',
      bgColor: '#17171a',
      accentColor: '#ff2e93',
    },
    fields: [
      { key: 'tagWord', label: 'Marker Tag', type: 'text', group: 'content', maxLength: 22 },
      { key: 'headline', label: 'Street Poster Headline', type: 'textarea', group: 'content', maxLength: 24 },
      { key: 'subjectImage', label: 'Subject Cutout (PNG)', type: 'image', group: 'media', imagePresets: CUTOUT_PRESETS },
      { key: 'accentColor', label: 'Spray Paint Color', type: 'color', group: 'style', swatches: ['#ff2e93', '#22c55e', '#f97316', '#3b82f6'] },
    ],
    component: DigitalGraffiti,
  },
  {
    id: 'exp-risograph-print',
    name: 'Risograph Print',
    category: 'Conceptual illustrations',
    tags: ['risograph', 'print', 'misregistered', 'overprint', 'grain', 'indie'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'PRINT YOUR OWN MOMENTUM.',
      subline: 'TWO-COLOR EDITION',
      bgColor: '#f5eedc',
      accentColor: '#ff495c',
    },
    fields: [
      { key: 'headline', label: 'Risograph Headline', type: 'textarea', group: 'content', maxLength: 32 },
      { key: 'subline', label: 'Edition Stamp', type: 'text', group: 'content', maxLength: 24 },
      { key: 'accentColor', label: 'Fluorescent Ink Plate', type: 'color', group: 'style', swatches: ['#ff495c', '#ff6b2b', '#00a878', '#e6b800'] },
      { key: 'bgColor', label: 'Uncoated Paper', type: 'color', group: 'style', swatches: ['#f5eedc', '#faf6ec', '#eee6d4', '#f2f0eb'] },
    ],
    component: RisographPrint,
  },
];
