import React from 'react';
import {
  CUTOUT_PRESETS,
  PHOTO_PRESETS,
  SILHOUETTE_PRESETS,
  type TemplateDefinition,
  type TemplateRenderProps,
} from '../types';
import { MaskingTape, PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   01. CINEMATIC STORY
   Full-bleed cinematic photography with dramatic lighting & oversized condensed
   headline positioned directly in the photograph's negative space.
============================================================================ */
const CinematicStory: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const tint = content.bgColor || '#070c12';
  const accent = content.accentColor || '#f5c469';

  return (
    <div style={{ width, height, backgroundColor: tint }} className="relative overflow-hidden select-none">
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          filter: 'contrast(1.14) saturate(0.84) brightness(0.84)',
          objectPosition: wide ? 'center 35%' : 'center center',
        }}
      />
      {/* Atmospheric cinema vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: wide
            ? `linear-gradient(95deg, ${hexToRgba(tint, 0.92)} 0%, ${hexToRgba(tint, 0.62)} 54%, ${hexToRgba(tint, 0.16)} 100%)`
            : `linear-gradient(180deg, ${hexToRgba(tint, 0.88)} 0%, ${hexToRgba(tint, 0.44)} 52%, ${hexToRgba(tint, 0.78)} 100%)`,
        }}
      />
      <PaperGrainOverlay opacity={0.14} dark />

      {/* Oversized condensed headline nestled into negative space */}
      <div
        className="relative z-10 h-full flex flex-col"
        style={{
          justifyContent: wide ? 'center' : 'flex-start',
          padding: format === 'blog' ? '80px 96px' : wide ? '60px 76px' : tall ? '92px 72px' : '82px 72px',
        }}
      >
        <h1
          className="tpl-font-anton uppercase text-white"
          style={{
            fontSize: format === 'blog' ? 168 : wide ? 124 : tall ? 186 : 162,
            lineHeight: 0.88,
            letterSpacing: '-0.015em',
            maxWidth: wide ? '62%' : '94%',
            textShadow: '0 24px 60px rgba(0,0,0,0.45)',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>
        {content.subtitle && (
          <p
            className="tpl-font-instrument italic"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 46 : wide ? 36 : 48,
              lineHeight: 1.15,
              marginTop: wide ? 24 : 28,
              maxWidth: wide ? '52%' : '82%',
              textShadow: '0 8px 24px rgba(0,0,0,0.55)',
              ...clampTextStyle(2),
            }}
          >
            {content.subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   02. CUTOUT SUBJECT
   Background-removed human subject on bold solid poster color, with gigantic
   typography layered BEHIND the subject for unmistakable magazine depth.
============================================================================ */
const CutoutSubject: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#e03e2d';
  const textColor = content.accentColor || '#fdf6e3';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Subtle studio radial highlight behind subject */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 52% 62%, rgba(255,255,255,0.22) 0%, transparent 62%)',
        }}
      />
      <PaperGrainOverlay opacity={0.11} />

      {/* LAYER 1: Enormous background typography BEHIND subject */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none"
        style={{
          paddingTop: format === 'blog' ? 18 : wide ? 12 : tall ? 52 : 24,
          paddingLeft: 32,
          paddingRight: 32,
        }}
      >
        <div
          className="tpl-font-anton uppercase text-center"
          style={{
            color: textColor,
            fontSize: format === 'blog' ? 290 : wide ? 215 : tall ? 295 : 265,
            lineHeight: 0.84,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {content.backWord1}
        </div>
        <div
          className="tpl-font-anton uppercase text-center"
          style={{
            color: textColor,
            opacity: 0.88,
            fontSize: format === 'blog' ? 250 : wide ? 185 : tall ? 255 : 225,
            lineHeight: 0.86,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {content.backWord2}
        </div>
      </div>

      {/* LAYER 2: True transparent PNG Cutout Subject overlapping the giant type */}
      <img
        src={content.subjectImage}
        alt=""
        className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          height: format === 'blog' ? '86%' : wide ? '88%' : tall ? '78%' : '80%',
          width: 'auto',
          maxWidth: 'none',
          objectFit: 'contain',
          filter: 'drop-shadow(0 28px 42px rgba(0,0,0,0.34))',
        }}
      />

      {/* LAYER 3: Foreground punchline crossing lower torso for extra z-depth */}
      {content.foregroundPhrase && (
        <div
          className="absolute inset-x-0 z-20 flex justify-center pointer-events-none"
          style={{ bottom: wide ? 34 : 58 }}
        >
          <div
            className="px-7 py-2.5 tpl-font-unbounded uppercase font-black tracking-tight"
            style={{
              backgroundColor: '#111111',
              color: textColor,
              fontSize: format === 'blog' ? 38 : wide ? 28 : 36,
              transform: 'rotate(-1.5deg)',
              boxShadow: '0 18px 36px rgba(0,0,0,0.32)',
            }}
          >
            {content.foregroundPhrase}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   03. THE DUOTONE
   High-contrast two-color music/culture poster effect with giant geometric type.
============================================================================ */
const TheDuotone: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const shadowColor = content.bgColor || '#13194a';
  const highlightColor = content.accentColor || '#ff5e2b';

  return (
    <div style={{ width, height, backgroundColor: highlightColor }} className="relative overflow-hidden select-none">
      {/* Base high-contrast grayscale photograph multiplied onto vibrant highlight color */}
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          filter: 'grayscale(100%) contrast(1.45) brightness(1.02)',
          mixBlendMode: 'multiply',
        }}
      />
      {/* Shadow color screened into darks -> authentic two-tone risograph / culture poster */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: shadowColor,
          mixBlendMode: 'lighten',
        }}
      />
      <PaperGrainOverlay opacity={0.18} />

      {/* Bold poster typography */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : tall ? '84px 68px' : '72px 68px' }}
      >
        <div
          className="tpl-font-unbounded uppercase font-black"
          style={{
            color: '#f8f7f2',
            fontSize: format === 'blog' ? 116 : wide ? 86 : tall ? 116 : 104,
            lineHeight: 0.92,
            letterSpacing: '-0.045em',
            maxWidth: wide ? '86%' : '100%',
            ...clampTextStyle(4),
          }}
        >
          {content.headline}
        </div>

        <div className="flex items-end justify-between gap-8">
          <div
            className="tpl-font-dmsans font-bold"
            style={{
              color: '#f8f7f2',
              fontSize: format === 'blog' ? 38 : wide ? 28 : 36,
              lineHeight: 1.15,
              maxWidth: wide ? '62%' : '82%',
              backgroundColor: shadowColor,
              padding: '14px 22px',
              ...clampTextStyle(2),
            }}
          >
            {content.subline}
          </div>
          <div
            className="tpl-font-anton shrink-0"
            style={{
              color: highlightColor,
              WebkitTextStroke: '3px #f8f7f2',
              fontSize: wide ? 76 : 92,
              lineHeight: 0.85,
            }}
          >
            {content.stampText}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   04. POLAROID STORY
   Three overlapping instant photographs on tactile paper with tape & handwritten notes.
============================================================================ */
const PolaroidStory: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#e9dfd0';
  const accent = content.accentColor || '#b83b24';

  const cardSize = format === 'blog' ? 390 : wide ? 295 : tall ? 410 : 360;
  const imgH = Math.round(cardSize * 0.84);

  const cards = [
    {
      img: content.photo1,
      note: content.note1,
      style: wide
        ? { left: '5%', top: '24%', transform: 'rotate(-7deg)', zIndex: 10 }
        : { left: '6%', top: tall ? '18%' : '18%', transform: 'rotate(-7deg)', zIndex: 10 },
      tape: { top: -14, left: '34%', transform: 'rotate(3deg)' },
    },
    {
      img: content.photo2,
      note: content.note2,
      style: wide
        ? { left: '35%', top: '16%', transform: 'rotate(4deg)', zIndex: 20 }
        : { right: '6%', top: tall ? '32%' : '26%', transform: 'rotate(6deg)', zIndex: 20 },
      tape: { top: -14, right: '26%', transform: 'rotate(-5deg)' },
    },
    {
      img: content.photo3,
      note: content.note3,
      style: wide
        ? { right: '5%', top: '25%', transform: 'rotate(-4deg)', zIndex: 30 }
        : { left: '20%', bottom: tall ? '9%' : '7%', transform: 'rotate(-2.5deg)', zIndex: 30 },
      tape: { top: -14, left: '40%', transform: 'rotate(2deg)' },
    },
  ];

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Subtle warm kraft paper vignette & grain */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.35) 0%, rgba(120,96,68,0.16) 100%)',
        }}
      />
      <PaperGrainOverlay opacity={0.18} />

      {/* Handwritten Scrapbook Title */}
      <div
        className="relative z-40"
        style={{
          padding: format === 'blog' ? '44px 72px 0' : wide ? '30px 56px 0' : '54px 64px 0',
        }}
      >
        <h1
          className="tpl-font-caveat font-bold"
          style={{
            color: '#1f1a17',
            fontSize: format === 'blog' ? 92 : wide ? 68 : tall ? 104 : 92,
            lineHeight: 0.94,
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>
        {/* Hand-drawn underline scribble */}
        <svg viewBox="0 0 420 22" style={{ width: wide ? 280 : 340, height: 18, marginTop: 4 }}>
          <path
            d="M 6 14 Q 120 4, 240 12 T 412 8"
            fill="none"
            stroke={accent}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Three Overlapping Polaroid Prints */}
      {cards.map((c, idx) => (
        <div
          key={idx}
          className="absolute bg-[#fdfcf8]"
          style={{
            width: cardSize,
            padding: '18px 18px 54px 18px',
            boxShadow: '0 26px 48px -14px rgba(31,26,23,0.36), 0 4px 12px rgba(31,26,23,0.12)',
            ...c.style,
          }}
        >
          <MaskingTape style={{ position: 'absolute', ...c.tape }} />
          <div style={{ width: '100%', height: imgH, overflow: 'hidden', backgroundColor: '#d6cfc4' }}>
            <img
              src={c.img}
              alt=""
              className="w-full h-full object-cover"
              style={{ filter: 'contrast(1.04) saturate(0.92)' }}
            />
          </div>
          <div
            className="tpl-font-caveat font-semibold text-center mt-3"
            style={{
              color: '#2d2621',
              fontSize: wide ? 28 : 34,
              lineHeight: 1.05,
            }}
          >
            {c.note}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ============================================================================
   05. THE CLOSE-UP
   Dramatic macro photograph filling 100% of canvas with minimal whisper-sharp
   typography nestled cleanly inside the dark out-of-focus pocket.
============================================================================ */
const TheCloseUp: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#eab308';

  return (
    <div style={{ width, height, backgroundColor: '#09090b' }} className="relative overflow-hidden select-none">
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          transform: 'scale(1.06)',
          objectPosition: '62% 50%',
          filter: 'contrast(1.12) saturate(1.06)',
        }}
      />
      {/* Directional dark shadow in bottom-left bokeh pocket so macro metal gleams & type pops */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 82% 72% at 18% 92%, rgba(5,6,9,0.96) 0%, rgba(5,6,9,0.74) 50%, rgba(5,6,9,0.18) 80%, transparent 100%)',
        }}
      />

      <div
        className="relative z-10 h-full flex flex-col justify-end"
        style={{ padding: format === 'blog' ? '76px 88px' : wide ? '52px 68px' : tall ? '88px 72px' : '76px 72px' }}
      >
        <div style={{ maxWidth: wide ? '54%' : '78%' }}>
          <h1
            className="tpl-font-fraunces text-white"
            style={{
              fontSize: format === 'blog' ? 92 : wide ? 68 : tall ? 96 : 86,
              lineHeight: 0.96,
              letterSpacing: '-0.03em',
              fontWeight: 700,
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subtitle && (
            <p
              className="tpl-font-dmsans mt-5"
              style={{
                color: accent,
                fontSize: format === 'blog' ? 30 : wide ? 24 : 30,
                lineHeight: 1.3,
                fontWeight: 500,
                ...clampTextStyle(2),
              }}
            >
              {content.subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   06. THE HUMAN MOMENT
   Authentic documentary photograph of real hands drafting architecture plans.
   Small, deeply human bold message integrated organically into the frame.
============================================================================ */
const TheHumanMoment: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const accent = content.accentColor || '#1c1917';

  return (
    <div style={{ width, height, backgroundColor: '#f5f0e8' }} className="relative overflow-hidden select-none">
      <img
        src={content.backgroundImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          filter: 'contrast(1.04) sepia(0.08) saturate(0.95)',
          objectPosition: wide ? '65% 40%' : '58% 45%',
        }}
      />
      {/* Warm Kodak film light-leak softness in upper-left paper space */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 18% 18%, rgba(250,247,242,0.88) 0%, rgba(250,247,242,0.42) 52%, transparent 85%)',
        }}
      />
      <PaperGrainOverlay opacity={0.12} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '72px 84px' : wide ? '48px 64px' : tall ? '80px 68px' : '70px 68px' }}
      >
        <div style={{ maxWidth: wide ? '46%' : '70%' }}>
          <h1
            className="tpl-font-fraunces"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 76 : wide ? 56 : tall ? 78 : 70,
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
              fontWeight: 700,
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.note && (
            <p
              className="tpl-font-caveat font-bold mt-4"
              style={{
                color: '#7c2d12',
                fontSize: format === 'blog' ? 48 : wide ? 38 : 48,
                lineHeight: 1.05,
                transform: 'rotate(-1.5deg)',
              }}
            >
              {content.note}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   07. DOUBLE EXPOSURE
   True portrait silhouette mask filled with a secondary architectural/city photo
   and delicate portrait tonal blend, with restrained editorial text outside.
============================================================================ */
const DoubleExposure: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f4efe6';
  const accent = content.accentColor || '#1e293b';

  const maskUrl = content.silhouetteMask || '/photos/founder-silhouette-1.png';
  const portraitBase =
    maskUrl.includes('2') ? '/photos/founder-portrait-2.jpg' : '/photos/founder-portrait-1.jpg';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.14} />

      {/* Double Exposure Silhouette Composite */}
      <div
        className="absolute bottom-0"
        style={{
          right: wide ? '4%' : '50%',
          transform: wide ? 'none' : 'translateX(50%)',
          width: format === 'blog' ? 680 : wide ? 480 : tall ? 880 : 760,
          height: format === 'blog' ? 860 : wide ? 600 : tall ? 1120 : 940,
          WebkitMaskImage: `url(${maskUrl})`,
          maskImage: `url(${maskUrl})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'bottom center',
          maskPosition: 'bottom center',
        }}
      >
        {/* Inner secondary photograph (cityscape / steel / architecture) */}
        <img
          src={content.fillImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'contrast(1.18) saturate(1.1)' }}
        />
        {/* Subtle portrait luminosity ghosting so the face remains recognizably poetic */}
        <img
          src={portraitBase}
          alt=""
          className="absolute inset-0 w-full h-full object-contain object-bottom"
          style={{
            filter: 'grayscale(100%) contrast(1.25)',
            mixBlendMode: 'multiply',
            opacity: 0.48,
          }}
        />
      </div>

      {/* Subtle text placed cleanly outside the silhouette */}
      <div
        className="relative z-10 h-full flex flex-col"
        style={{
          justifyContent: wide ? 'center' : 'flex-start',
          padding: format === 'blog' ? '80px 92px' : wide ? '56px 72px' : tall ? '78px 68px' : '64px 68px',
        }}
      >
        <div style={{ maxWidth: wide ? '48%' : '90%' }}>
          <h1
            className="tpl-font-bodoni"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 104 : wide ? 76 : tall ? 92 : 82,
              lineHeight: 0.96,
              letterSpacing: '-0.03em',
              fontWeight: 700,
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          {content.subtitle && (
            <p
              className="tpl-font-dmsans mt-5"
              style={{
                color: hexToRgba(accent, 0.72),
                fontSize: format === 'blog' ? 30 : wide ? 23 : 28,
                lineHeight: 1.35,
                ...clampTextStyle(2),
              }}
            >
              {content.subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   08. PHOTO COLLAGE
   Asymmetric art-zine collage of 3–4 irregular cutout photos, colored paper
   fragments, tape, and punchy graphic poster contrast.
============================================================================ */
const PhotoCollage: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const bg = content.bgColor || '#151517';
  const accent = content.accentColor || '#f5c518';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      <PaperGrainOverlay opacity={0.16} dark />

      {/* Colored torn-paper graphic fragments */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: wide ? '34%' : '-6%',
          top: wide ? '-8%' : '18%',
          width: wide ? '36%' : '56%',
          height: wide ? '64%' : '38%',
          backgroundColor: accent,
          clipPath: 'polygon(4% 6%, 97% 0%, 93% 94%, 0% 100%)',
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          right: '-4%',
          bottom: '8%',
          width: '38%',
          height: '32%',
          backgroundColor: '#e11d48',
          clipPath: 'polygon(8% 0%, 100% 10%, 94% 100%, 0% 88%)',
        }}
      />

      {/* Photo Fragment 1 — High-contrast monochrome cutout */}
      <div
        className="absolute overflow-hidden"
        style={{
          left: wide ? '4%' : '5%',
          top: wide ? '8%' : '6%',
          width: wide ? '38%' : '56%',
          height: wide ? '62%' : '46%',
          clipPath: 'polygon(0% 3%, 96% 0%, 100% 94%, 4% 100%)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.45)',
        }}
      >
        <img
          src={content.photo1}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'grayscale(100%) contrast(1.25)' }}
        />
      </div>

      {/* Photo Fragment 2 — Color overlapping right */}
      <div
        className="absolute overflow-hidden"
        style={{
          right: wide ? '5%' : '5%',
          top: wide ? '12%' : '22%',
          width: wide ? '34%' : '52%',
          height: wide ? '54%' : '40%',
          transform: 'rotate(3deg)',
          border: '10px solid #fafaf9',
          boxShadow: '0 28px 54px rgba(0,0,0,0.52)',
        }}
      >
        <img src={content.photo2} alt="" className="w-full h-full object-cover" />
      </div>

      {/* Photo Fragment 3 — Irregular polygon accent photo */}
      <div
        className="absolute overflow-hidden"
        style={{
          left: wide ? '36%' : '14%',
          bottom: wide ? '7%' : '10%',
          width: wide ? '28%' : '46%',
          height: wide ? '44%' : '32%',
          clipPath: 'polygon(6% 0%, 100% 6%, 95% 100%, 0% 92%)',
          boxShadow: '0 24px 44px rgba(0,0,0,0.48)',
        }}
      >
        <img src={content.photo3} alt="" className="w-full h-full object-cover" />
      </div>

      <MaskingTape
        color="rgba(255,255,255,0.68)"
        style={{ position: 'absolute', left: wide ? '36%' : '48%', top: wide ? '10%' : '20%', transform: 'rotate(-16deg)', zIndex: 30 }}
      />

      {/* Bold Cut-out Headline Strips */}
      <div
        className="absolute z-40 flex flex-col items-start gap-2.5"
        style={{
          left: wide ? '6%' : '8%',
          bottom: wide ? '10%' : '42%',
          maxWidth: wide ? '46%' : '84%',
        }}
      >
        <div
          className="px-6 py-2.5 tpl-font-anton uppercase"
          style={{
            backgroundColor: '#fafaf9',
            color: '#111111',
            fontSize: format === 'blog' ? 104 : wide ? 76 : 96,
            lineHeight: 0.92,
            transform: 'rotate(-2deg)',
            boxShadow: '10px 10px 0px #111111',
          }}
        >
          {content.headlineTop}
        </div>
        {content.headlineBottom && (
          <div
            className="px-6 py-2 tpl-font-anton uppercase"
            style={{
              backgroundColor: accent,
              color: '#111111',
              fontSize: format === 'blog' ? 86 : wide ? 64 : 82,
              lineHeight: 0.94,
              transform: 'rotate(1.5deg)',
              boxShadow: '10px 10px 0px #111111',
            }}
          >
            {content.headlineBottom}
          </div>
        )}
      </div>
    </div>
  );
};

export const PHOTOGRAPHY_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'photo-cinematic-story',
    name: 'Cinematic Story',
    category: 'Photography-based',
    tags: ['cinema', 'moody', 'condensed', 'architecture', 'full-bleed', 'dark'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'BUILT TO OUTLAST CYCLES',
      subtitle: 'Thirty-year thinking in a quarterly world.',
      backgroundImage: '/photos/arch-glass-tower.jpg',
      accentColor: '#f5c469',
      bgColor: '#070c12',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 36 },
      { key: 'subtitle', label: 'Whisper Subline (Optional)', type: 'text', group: 'content', maxLength: 52 },
      { key: 'backgroundImage', label: 'Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Subline Color', type: 'color', group: 'style', swatches: ['#f5c469', '#ffffff', '#38bdf8', '#f87171'] },
      { key: 'bgColor', label: 'Atmosphere Grade', type: 'color', group: 'style', swatches: ['#070c12', '#120d0a', '#081410', '#120b18'] },
    ],
    component: CinematicStory,
  },
  {
    id: 'photo-cutout-subject',
    name: 'Cutout Subject',
    category: 'Photography-based',
    tags: ['cutout', 'depth', 'poster', 'portrait', 'bold', 'layered'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      backWord1: 'STOP',
      backWord2: 'CHASING',
      foregroundPhrase: 'BUILD THE ENGINE',
      subjectImage: '/photos/founder-cutout-1.png',
      bgColor: '#e03e2d',
      accentColor: '#fdf6e3',
    },
    fields: [
      { key: 'backWord1', label: 'Background Word 1', type: 'text', group: 'content', maxLength: 10 },
      { key: 'backWord2', label: 'Background Word 2', type: 'text', group: 'content', maxLength: 10 },
      { key: 'foregroundPhrase', label: 'Foreground Strip', type: 'text', group: 'content', maxLength: 24 },
      { key: 'subjectImage', label: 'Cutout Subject (PNG)', type: 'image', group: 'media', imagePresets: CUTOUT_PRESETS },
      { key: 'bgColor', label: 'Poster Color', type: 'color', group: 'style', swatches: ['#e03e2d', '#1d4ed8', '#0f766e', '#d97706', '#6d28d9'] },
      { key: 'accentColor', label: 'Type Ink', type: 'color', group: 'style', swatches: ['#fdf6e3', '#ffffff', '#fde047', '#111111'] },
    ],
    component: CutoutSubject,
  },
  {
    id: 'photo-the-duotone',
    name: 'The Duotone',
    category: 'Photography-based',
    tags: ['duotone', 'music', 'poster', 'bold', 'construction', 'risograph'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'STEEL & SPEED',
      subline: 'Field systems that never stall on site.',
      stampText: '26',
      backgroundImage: '/photos/construction-site.jpg',
      bgColor: '#13194a',
      accentColor: '#ff5e2b',
    },
    fields: [
      { key: 'headline', label: 'Poster Headline', type: 'textarea', group: 'content', maxLength: 28 },
      { key: 'subline', label: 'Short Statement', type: 'text', group: 'content', maxLength: 48 },
      { key: 'stampText', label: 'Corner Number / Mark', type: 'text', group: 'content', maxLength: 4 },
      { key: 'backgroundImage', label: 'Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Shadow Ink', type: 'color', group: 'style', swatches: ['#13194a', '#062c22', '#2b0923', '#111111'] },
      { key: 'accentColor', label: 'Highlight Ink', type: 'color', group: 'style', swatches: ['#ff5e2b', '#a3e635', '#facc15', '#38bdf8', '#f43f5e'] },
    ],
    component: TheDuotone,
  },
  {
    id: 'photo-polaroid-story',
    name: 'Polaroid Story',
    category: 'Photography-based',
    tags: ['polaroid', 'scrapbook', 'authentic', 'handwritten', 'story', 'casual'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Six months from dirt to keys.',
      photo1: '/photos/construction-site.jpg',
      note1: 'Week 04 — steel up',
      photo2: '/photos/site-steel-beams.jpg',
      note2: 'Framing check',
      photo3: '/photos/modern-villa-exterior.jpg',
      note3: 'Handover day!',
      bgColor: '#e9dfd0',
      accentColor: '#b83b24',
    },
    fields: [
      { key: 'headline', label: 'Scrapbook Title', type: 'text', group: 'content', maxLength: 38 },
      { key: 'note1', label: 'Polaroid 1 Note', type: 'text', group: 'content', maxLength: 24 },
      { key: 'note2', label: 'Polaroid 2 Note', type: 'text', group: 'content', maxLength: 24 },
      { key: 'note3', label: 'Polaroid 3 Note', type: 'text', group: 'content', maxLength: 24 },
      { key: 'photo1', label: 'Polaroid 1 Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo2', label: 'Polaroid 2 Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo3', label: 'Polaroid 3 Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Paper Backdrop', type: 'color', group: 'style', swatches: ['#e9dfd0', '#f3f1ec', '#dfe4dc', '#e5e7eb'] },
      { key: 'accentColor', label: 'Marker Stroke', type: 'color', group: 'style', swatches: ['#b83b24', '#1d4ed8', '#15803d', '#18181b'] },
    ],
    component: PolaroidStory,
  },
  {
    id: 'photo-the-closeup',
    name: 'The Close-Up',
    category: 'Photography-based',
    tags: ['macro', 'precision', 'luxury', 'detail', 'minimal', 'watch'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Tolerance is everything.',
      subtitle: 'Craft lives in the millimeter nobody inspects.',
      backgroundImage: '/photos/macro-object.jpg',
      accentColor: '#eab308',
    },
    fields: [
      { key: 'headline', label: 'Short Headline', type: 'text', group: 'content', maxLength: 32 },
      { key: 'subtitle', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 56 },
      { key: 'backgroundImage', label: 'Macro Photograph', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Accent Color', type: 'color', group: 'style', swatches: ['#eab308', '#f8fafc', '#38bdf8', '#fb923c'] },
    ],
    component: TheCloseUp,
  },
  {
    id: 'photo-human-moment',
    name: 'The Human Moment',
    category: 'Photography-based',
    tags: ['documentary', 'candid', 'hands', 'craft', 'warm', 'authentic'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'Every system begins with a sketch.',
      note: 'before a single line of code',
      backgroundImage: '/photos/studio-moment-1.jpg',
      accentColor: '#1c1917',
    },
    fields: [
      { key: 'headline', label: 'Message', type: 'textarea', group: 'content', maxLength: 44 },
      { key: 'note', label: 'Handwritten Side Note', type: 'text', group: 'content', maxLength: 34 },
      { key: 'backgroundImage', label: 'Documentary Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'accentColor', label: 'Ink Color', type: 'color', group: 'style', swatches: ['#1c1917', '#1e3a8a', '#14532d', '#7c2d12'] },
    ],
    component: TheHumanMoment,
  },
  {
    id: 'photo-double-exposure',
    name: 'Double Exposure',
    category: 'Photography-based',
    tags: ['double exposure', 'silhouette', 'artistic', 'skyline', 'editorial'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'City on the mind.',
      subtitle: 'How founders see opportunity before the crane arrives.',
      silhouetteMask: '/photos/founder-silhouette-1.png',
      fillImage: '/photos/urban-skyline-dawn.jpg',
      bgColor: '#f4efe6',
      accentColor: '#1e293b',
    },
    fields: [
      { key: 'headline', label: 'Title', type: 'text', group: 'content', maxLength: 32 },
      { key: 'subtitle', label: 'Subtle Line', type: 'textarea', group: 'content', maxLength: 68 },
      { key: 'silhouetteMask', label: 'Subject Silhouette', type: 'image', group: 'media', imagePresets: SILHOUETTE_PRESETS },
      { key: 'fillImage', label: 'Inner Exposure Photo', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Gallery Ground', type: 'color', group: 'style', swatches: ['#f4efe6', '#ffffff', '#e8ece9', '#f1f5f9'] },
      { key: 'accentColor', label: 'Ink Tone', type: 'color', group: 'style', swatches: ['#1e293b', '#18181b', '#7c2d12', '#14532d'] },
    ],
    component: DoubleExposure,
  },
  {
    id: 'photo-collage',
    name: 'Photo Collage',
    category: 'Photography-based',
    tags: ['collage', 'zine', 'torn paper', 'bold', 'editorial', 'mixed media'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headlineTop: 'SHIP REAL',
      headlineBottom: 'WORK DAILY.',
      photo1: '/photos/construction-site.jpg',
      photo2: '/photos/luxury-interior.jpg',
      photo3: '/photos/executive-workspace.jpg',
      bgColor: '#151517',
      accentColor: '#f5c518',
    },
    fields: [
      { key: 'headlineTop', label: 'Top Strip Text', type: 'text', group: 'content', maxLength: 18 },
      { key: 'headlineBottom', label: 'Bottom Strip Text', type: 'text', group: 'content', maxLength: 18 },
      { key: 'photo1', label: 'Collage Photo 1', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo2', label: 'Collage Photo 2', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'photo3', label: 'Collage Photo 3', type: 'image', group: 'media', imagePresets: PHOTO_PRESETS },
      { key: 'bgColor', label: 'Board Color', type: 'color', group: 'style', swatches: ['#151517', '#f4f0e8', '#0f172a', '#1c1917'] },
      { key: 'accentColor', label: 'Paper Scrap Accent', type: 'color', group: 'style', swatches: ['#f5c518', '#38bdf8', '#4ade80', '#fb7185'] },
    ],
    component: PhotoCollage,
  },
];
