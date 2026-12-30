import React from 'react';
import { type TemplateDefinition, type TemplateRenderProps } from '../types';
import { HalftonePatternOverlay, PaperGrainOverlay } from '../textures';
import { clampTextStyle, hexToRgba, isTallFormat, isWideFormat, parseNumericValue } from '../utils';

/* ============================================================================
   31. THE BIG NUMBER
   One colossal numerical value dominating the entire poster, reinforced by
   kinetic graphic speed/scale lines and a razor-short punchy takeaway phrase.
============================================================================ */
const TheBigNumber: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0f1218';
  const accent = content.accentColor || '#d4ff33';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Bold Graphic Kinetic Concentric Radiating Lines reinforcing speed/scale */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {Array.from({ length: 18 }, (_, i) => {
          const deg = -65 + i * 8;
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="500"
              y1="420"
              x2={500 + Math.cos(rad) * 800}
              y2={420 + Math.sin(rad) * 800}
              stroke={hexToRgba(accent, 0.12)}
              strokeWidth={i % 3 === 0 ? 4 : 1.5}
            />
          );
        })}
        <circle cx="500" cy="420" r="320" fill="none" stroke={hexToRgba(accent, 0.18)} strokeWidth="2" />
      </svg>
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-between items-center text-center"
        style={{ padding: format === 'blog' ? '56px 84px' : wide ? '36px 64px' : tall ? '92px 64px' : '74px 64px' }}
      >
        <div
          className="tpl-font-anton tabular-nums my-auto"
          style={{
            color: accent,
            fontSize: format === 'blog' ? 420 : wide ? 290 : tall ? 430 : 390,
            lineHeight: 0.82,
            letterSpacing: '-0.03em',
            textShadow: `0 28px 60px ${hexToRgba('#000000', 0.55)}`,
          }}
        >
          {content.statValue}
        </div>

        <div className="max-w-[920px]">
          <h1
            className="tpl-font-dmsans font-extrabold text-white"
            style={{
              fontSize: format === 'blog' ? 58 : wide ? 42 : tall ? 62 : 54,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              ...clampTextStyle(2),
            }}
          >
            {content.supportingPhrase}
          </h1>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   32. PICTOGRAM STATISTICS
   Visual statistic told through 10 crisp illustrated architectural houses
   (highlighting N out of 10 based on editable value) — zero dashboard charts.
============================================================================ */
const PictogramStatistics: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f5f0e4';
  const accent = content.accentColor || '#d64527';
  const ink = '#1a1917';

  const raw = parseNumericValue(content.highlightedCount, 7);
  const filledCount = Math.max(1, Math.min(10, raw > 10 ? Math.round(raw / 10) : Math.round(raw)));

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.16} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '64px 84px' : wide ? '42px 60px' : tall ? '80px 68px' : '68px 68px' }}
      >
        <div className="flex items-start justify-between gap-6">
          <h1
            className="tpl-font-fraunces font-black"
            style={{
              color: ink,
              fontSize: format === 'blog' ? 66 : wide ? 48 : tall ? 66 : 56,
              lineHeight: 1.0,
              letterSpacing: '-0.03em',
              maxWidth: '76%',
              ...clampTextStyle(3),
            }}
          >
            {content.headline}
          </h1>
          <div
            className="tpl-font-anton tabular-nums shrink-0"
            style={{
              color: accent,
              fontSize: format === 'blog' ? 112 : wide ? 82 : 104,
              lineHeight: 0.85,
            }}
          >
            {filledCount}/10
          </div>
        </div>

        {/* 10 Illustrated Architectural Houses Pictogram Grid */}
        <div
          className={`my-auto grid ${wide ? 'grid-cols-10 gap-3' : 'grid-cols-5 gap-6'}`}
          style={{ padding: wide ? '12px 0' : '24px 0' }}
        >
          {Array.from({ length: 10 }, (_, idx) => {
            const active = idx < filledCount;
            return (
              <svg key={idx} viewBox="0 0 120 130" className="w-full h-auto">
                {/* Roof */}
                <polygon
                  points="60,12 110,56 10,56"
                  fill={active ? accent : 'none'}
                  stroke={active ? ink : '#b8afa0'}
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
                {/* Body */}
                <rect
                  x="22"
                  y="56"
                  width="76"
                  height="64"
                  fill={active ? '#fdfaf3' : 'none'}
                  stroke={active ? ink : '#b8afa0'}
                  strokeWidth="4.5"
                />
                {/* Door */}
                <rect
                  x="48"
                  y="82"
                  width="24"
                  height="38"
                  fill={active ? ink : '#d5ccbc'}
                />
                {/* Window */}
                <rect
                  x="30"
                  y="68"
                  width="12"
                  height="12"
                  fill={active ? accent : '#d5ccbc'}
                />
                <rect
                  x="78"
                  y="68"
                  width="12"
                  height="12"
                  fill={active ? accent : '#d5ccbc'}
                />
              </svg>
            );
          })}
        </div>

        <p
          className="tpl-font-dmsans font-bold"
          style={{
            color: '#44403c',
            fontSize: format === 'blog' ? 32 : wide ? 24 : 32,
            lineHeight: 1.25,
            maxWidth: '88%',
            ...clampTextStyle(2),
          }}
        >
          {content.caption}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
   33. DATA LANDSCAPE
   Artistic infographic turning a 3-value numerical comparison into a sculpted
   mountain / architectural monolith skyline of proportional heights.
============================================================================ */
const DataLandscape: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f4ede1';
  const accent = content.accentColor || '#1e40af';

  const v1 = Math.max(5, parseNumericValue(content.val1, 18));
  const v2 = Math.max(5, parseNumericValue(content.val2, 46));
  const v3 = Math.max(5, parseNumericValue(content.val3, 89));
  const maxV = Math.max(v1, v2, v3, 1);

  const h1 = Math.round((v1 / maxV) * 250) + 75;
  const h2 = Math.round((v2 / maxV) * 250) + 75;
  const h3 = Math.round((v3 / maxV) * 250) + 75;

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      {/* Bold Poster Headline in Open Sky */}
      <div
        className="relative z-10 shrink-0"
        style={{
          padding: format === 'blog' ? '48px 72px 0' : wide ? '30px 52px 0' : tall ? '72px 60px 0' : '54px 60px 0',
          maxWidth: wide ? '82%' : '94%',
        }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: '#0f172a',
            fontSize: format === 'blog' ? 68 : wide ? 46 : tall ? 76 : 64,
            lineHeight: 0.98,
            letterSpacing: '-0.035em',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>
      </div>

      {/* Artistic Mountain / Monolith Data Landscape SVG — never clips peak apexes */}
      <div className="relative z-10 flex-1 min-h-0 flex items-end">
        <svg
          viewBox="0 0 1000 540"
          preserveAspectRatio="xMidYMax meet"
          className="w-full h-full pointer-events-none"
        >
          {/* Warm sun disc behind highest peak */}
          <circle cx="775" cy={500 - h3 + 34} r="86" fill="#f59e0b" opacity="0.86" />

          {/* Peak 1 (Left — Smallest) */}
          <polygon points={`40,540 220,${500 - h1} 400,540`} fill="#94a3b8" />
          <polygon points={`220,${500 - h1} 400,540 220,540`} fill="#64748b" />
          <text x="220" y={476 - h1} textAnchor="middle" fill="#334155" fontSize="50" fontFamily="Anton">
            {content.val1}
          </text>
          <text x="220" y="516" textAnchor="middle" fill="#ffffff" fontSize="22" fontFamily="DM Sans" fontWeight="700">
            {content.label1}
          </text>

          {/* Peak 2 (Center — Medium) */}
          <polygon points={`290,540 490,${500 - h2} 690,540`} fill="#334155" />
          <polygon points={`490,${500 - h2} 690,540 490,540`} fill="#1e293b" />
          <text x="490" y={476 - h2} textAnchor="middle" fill="#0f172a" fontSize="58" fontFamily="Anton">
            {content.val2}
          </text>
          <text x="490" y="516" textAnchor="middle" fill="#ffffff" fontSize="22" fontFamily="DM Sans" fontWeight="700">
            {content.label2}
          </text>

          {/* Peak 3 (Right — Tallest Hero Peak) */}
          <polygon points={`540,540 770,${500 - h3} 985,540`} fill={accent} />
          <polygon points={`770,${500 - h3} 985,540 770,540`} fill="#0f172a" opacity="0.32" />
          {/* Snow-cap highlight on summit */}
          <polygon points={`770,${500 - h3} ${770 - 38},${500 - h3 + 74} ${770 + 38},${500 - h3 + 74}`} fill="#ffffff" opacity="0.9" />
          <text x="770" y={474 - h3} textAnchor="middle" fill={accent} fontSize="72" fontFamily="Anton">
            {content.val3}
          </text>
          <text x="770" y="516" textAnchor="middle" fill="#ffffff" fontSize="24" fontFamily="DM Sans" fontWeight="800">
            {content.label3}
          </text>
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
   34. VISUAL PERCENTAGE
   Strikes with a sculpted translucent studio glass vessel dynamically filled
   to the exact editable percentage (0–100%) with glowing luminous liquid!
============================================================================ */
const VisualPercentage: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#101820';
  const accent = content.accentColor || '#f59e0b';

  const pct = Math.max(4, Math.min(98, parseNumericValue(content.percentage, 74)));
  const vesselTop = 100;
  const vesselBottom = 560;
  const vesselHeight = vesselBottom - vesselTop;
  const liquidTop = vesselBottom - (vesselHeight * pct) / 100;

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none">
      {/* Studio spotlight glow behind vessel */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${wide ? '28%' : '50%'} 54%, ${hexToRgba(accent, 0.28)} 0%, transparent 56%)`,
        }}
      />
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className={`relative z-10 h-full flex ${wide ? 'flex-row items-center gap-12' : 'flex-col items-center justify-between text-center'}`}
        style={{ padding: format === 'blog' ? '64px 88px' : wide ? '44px 64px' : tall ? '84px 68px' : '68px 68px' }}
      >
        {/* Sculptural Partially-Filled Studio Glass Cylinder */}
        <div className="shrink-0 flex items-center justify-center" style={{ width: wide ? '42%' : '100%' }}>
          <svg
            viewBox="0 0 420 640"
            style={{
              height: format === 'blog' ? 680 : wide ? 480 : tall ? 660 : 540,
              width: 'auto',
            }}
          >
            <defs>
              <clipPath id="glassInner">
                <rect x="78" y="96" width="264" height="468" rx="22" />
              </clipPath>
              <linearGradient id="liquidGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={accent} />
                <stop offset="100%" stopColor={hexToRgba(accent, 0.55)} />
              </linearGradient>
              <linearGradient id="glassSheen" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
                <stop offset="22%" stopColor="#ffffff" stopOpacity="0.06" />
                <stop offset="80%" stopColor="#ffffff" stopOpacity="0.02" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.22" />
              </linearGradient>
            </defs>

            {/* Studio floor shadow */}
            <ellipse cx="210" cy="596" rx="150" ry="22" fill="rgba(0,0,0,0.48)" />

            {/* Back rim ellipse */}
            <ellipse cx="210" cy="100" rx="134" ry="28" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.28)" strokeWidth="3" />

            {/* Dynamic Luminous Liquid inside glass */}
            <g clipPath="url(#glassInner)">
              <rect x="72" y={liquidTop} width="276" height={vesselBottom - liquidTop + 20} fill="url(#liquidGrad)" />
              {/* Meniscus top ellipse */}
              <ellipse cx="210" cy={liquidTop} rx="132" ry="24" fill="#ffffff" fillOpacity="0.34" />
              {/* Rising bubbles */}
              <circle cx="155" cy={Math.min(520, liquidTop + 70)} r="8" fill="#ffffff" opacity="0.32" />
              <circle cx="255" cy={Math.min(530, liquidTop + 125)} r="12" fill="#ffffff" opacity="0.22" />
              <circle cx="195" cy={Math.min(540, liquidTop + 170)} r="6" fill="#ffffff" opacity="0.36" />
            </g>

            {/* Glass cylinder walls & reflection sheen */}
            <rect
              x="76"
              y="96"
              width="268"
              height="470"
              rx="24"
              fill="url(#glassSheen)"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="3.5"
            />
            {/* Specular highlight bar */}
            <rect x="98" y="132" width="16" height="390" rx="8" fill="#ffffff" opacity="0.22" />
            {/* Giant Percentage Printed Directly on Glass */}
            <text
              x="210"
              y="368"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="124"
              fontFamily="Anton"
              style={{ textShadow: '0 8px 24px rgba(0,0,0,0.45)' }}
            >
              {content.percentage}
            </text>
          </svg>
        </div>

        {/* Minimal Bold Statement */}
        <div className={wide ? 'flex-1 text-left' : 'max-w-[820px]'}>
          <h1
            className="tpl-font-dmsans font-extrabold text-white"
            style={{
              fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 76 : 64,
              lineHeight: 1.02,
              letterSpacing: '-0.035em',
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
                fontSize: format === 'blog' ? 30 : wide ? 23 : 28,
                fontWeight: 600,
                lineHeight: 1.28,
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
   35. SIDE-BY-SIDE NUMBERS
   High-voltage two-tone split canvas comparing two colossal numbers head-to-head
   across a stark center divide with bold VS medallion. Zero dashboard tables.
============================================================================ */
const SideBySideNumbers: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const leftBg = content.bgColor || '#111215';
  const rightBg = content.accentColor || '#e03e2d';

  return (
    <div style={{ width, height }} className="relative overflow-hidden select-none grid grid-cols-2">
      {/* Left Half */}
      <div
        style={{ backgroundColor: leftBg, padding: format === 'blog' ? '72px 68px' : wide ? '44px 48px' : '72px 48px' }}
        className="relative flex flex-col justify-center items-center text-center"
      >
        <PaperGrainOverlay opacity={0.14} dark />
        <div
          className="relative z-10 tpl-font-anton tabular-nums text-white"
          style={{
            fontSize: format === 'blog' ? 240 : wide ? 175 : 220,
            lineHeight: 0.86,
            letterSpacing: '-0.03em',
          }}
        >
          {content.leftValue}
        </div>
        <div
          className="relative z-10 tpl-font-dmsans font-bold mt-7"
          style={{
            color: 'rgba(255,255,255,0.78)',
            fontSize: format === 'blog' ? 38 : wide ? 28 : 36,
            lineHeight: 1.15,
            maxWidth: '86%',
            ...clampTextStyle(3),
          }}
        >
          {content.leftLabel}
        </div>
      </div>

      {/* Right Half */}
      <div
        style={{ backgroundColor: rightBg, padding: format === 'blog' ? '72px 68px' : wide ? '44px 48px' : '72px 48px' }}
        className="relative flex flex-col justify-center items-center text-center"
      >
        <HalftonePatternOverlay color="#000000" opacity={0.12} size={10} />
        <div
          className="relative z-10 tpl-font-anton tabular-nums text-white"
          style={{
            fontSize: format === 'blog' ? 240 : wide ? 175 : 220,
            lineHeight: 0.86,
            letterSpacing: '-0.03em',
          }}
        >
          {content.rightValue}
        </div>
        <div
          className="relative z-10 tpl-font-dmsans font-bold text-white mt-7"
          style={{
            fontSize: format === 'blog' ? 38 : wide ? 28 : 36,
            lineHeight: 1.15,
            maxWidth: '86%',
            ...clampTextStyle(3),
          }}
        >
          {content.rightLabel}
        </div>
      </div>

      {/* Center Bold VS Medallion */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 rounded-full flex items-center justify-center tpl-font-anton"
        style={{
          width: wide ? 92 : 116,
          height: wide ? 92 : 116,
          backgroundColor: '#fdfaf3',
          color: '#111111',
          fontSize: wide ? 38 : 48,
          boxShadow: '0 20px 44px rgba(0,0,0,0.38)',
          border: '6px solid #111111',
        }}
      >
        VS
      </div>
    </div>
  );
};

export const STATISTICS_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'stat-big-number',
    name: 'The Big Number',
    category: 'Statistics and research',
    tags: ['big number', 'giant stat', 'bold', 'impact', 'metric', 'poster'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      statValue: '4.2×',
      supportingPhrase: 'Faster deal close when proposals ship the same day.',
      bgColor: '#0f1218',
      accentColor: '#d4ff33',
    },
    fields: [
      { key: 'statValue', label: 'Hero Number', type: 'stat', group: 'metrics', maxLength: 6 },
      { key: 'supportingPhrase', label: 'Short Supporting Phrase', type: 'textarea', group: 'content', maxLength: 68 },
      { key: 'accentColor', label: 'Number Color', type: 'color', group: 'style', swatches: ['#d4ff33', '#ff5722', '#38bdf8', '#fde047', '#34d399'] },
      { key: 'bgColor', label: 'Backdrop Color', type: 'color', group: 'style', swatches: ['#0f1218', '#141118', '#0c1f1a', '#161b2e'] },
    ],
    component: TheBigNumber,
  },
  {
    id: 'stat-pictogram',
    name: 'Pictogram Statistics',
    category: 'Statistics and research',
    tags: ['pictogram', 'houses', 'real estate', 'illustrated', 'infographic', 'ratio'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'Seven in ten commercial builds stall on approvals.',
      highlightedCount: '7',
      caption: 'Not labor shortages. Waiting on signed change orders.',
      bgColor: '#f5f0e4',
      accentColor: '#d64527',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 58 },
      { key: 'highlightedCount', label: 'Highlighted Units (1 to 10)', type: 'stat', group: 'metrics', maxLength: 2 },
      { key: 'caption', label: 'Bottom Takeaway', type: 'text', group: 'content', maxLength: 64 },
      { key: 'accentColor', label: 'Highlight Roof Color', type: 'color', group: 'style', swatches: ['#d64527', '#1d4ed8', '#0f766e', '#d97706'] },
      { key: 'bgColor', label: 'Paper Tone', type: 'color', group: 'style', swatches: ['#f5f0e4', '#ffffff', '#edf2f7', '#efe9dc'] },
    ],
    component: PictogramStatistics,
  },
  {
    id: 'stat-data-landscape',
    name: 'Data Landscape',
    category: 'Statistics and research',
    tags: ['infographic', 'landscape', 'mountains', 'comparison', 'artistic', 'data'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'landscape',
    defaultContent: {
      headline: 'Reply rates climb when outreach tracks real intent.',
      val1: '18%',
      label1: 'COLD LIST',
      val2: '46%',
      label2: 'TARGETED',
      val3: '89%',
      label3: 'SIGNAL-LED',
      bgColor: '#f4ede1',
      accentColor: '#1e40af',
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 62 },
      { key: 'val1', label: 'Left Peak Value', type: 'stat', group: 'metrics', maxLength: 7 },
      { key: 'label1', label: 'Left Peak Label', type: 'text', group: 'metrics', maxLength: 14 },
      { key: 'val2', label: 'Center Peak Value', type: 'stat', group: 'metrics', maxLength: 7 },
      { key: 'label2', label: 'Center Peak Label', type: 'text', group: 'metrics', maxLength: 14 },
      { key: 'val3', label: 'Hero Peak Value', type: 'stat', group: 'metrics', maxLength: 7 },
      { key: 'label3', label: 'Hero Peak Label', type: 'text', group: 'metrics', maxLength: 14 },
      { key: 'accentColor', label: 'Hero Peak Color', type: 'color', group: 'style', swatches: ['#1e40af', '#dc2626', '#0f766e', '#7c3aed'] },
    ],
    component: DataLandscape,
  },
  {
    id: 'stat-visual-percentage',
    name: 'Visual Percentage',
    category: 'Statistics and research',
    tags: ['percentage', 'glass', 'liquid', 'conceptual', 'object', 'studio'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      percentage: '74%',
      headline: 'Of weekly admin vanishes once intake runs itself.',
      subline: '11.5 hours returned to every operator.',
      bgColor: '#101820',
      accentColor: '#f59e0b',
    },
    fields: [
      { key: 'percentage', label: 'Percentage (e.g. 74%)', type: 'stat', group: 'metrics', maxLength: 5 },
      { key: 'headline', label: 'Headline', type: 'textarea', group: 'content', maxLength: 62 },
      { key: 'subline', label: 'Supporting Line', type: 'text', group: 'content', maxLength: 46 },
      { key: 'accentColor', label: 'Liquid Glow Color', type: 'color', group: 'style', swatches: ['#f59e0b', '#10b981', '#38bdf8', '#f43f5e'] },
      { key: 'bgColor', label: 'Studio Backdrop', type: 'color', group: 'style', swatches: ['#101820', '#121318', '#0d1f1c', '#1c1524'] },
    ],
    component: VisualPercentage,
  },
  {
    id: 'stat-side-by-side',
    name: 'Side-by-Side Numbers',
    category: 'Statistics and research',
    tags: ['comparison', 'vs', 'split', 'two numbers', 'bold', 'contrast'],
    supportedFormats: ['square', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      leftValue: '19d',
      leftLabel: 'Manual quote & approval cycle',
      rightValue: '4h',
      rightLabel: 'Automated digital closeout',
      bgColor: '#111215',
      accentColor: '#e03e2d',
    },
    fields: [
      { key: 'leftValue', label: 'Left Big Value', type: 'stat', group: 'metrics', maxLength: 6 },
      { key: 'leftLabel', label: 'Left Caption', type: 'text', group: 'content', maxLength: 38 },
      { key: 'rightValue', label: 'Right Big Value', type: 'stat', group: 'metrics', maxLength: 6 },
      { key: 'rightLabel', label: 'Right Caption', type: 'text', group: 'content', maxLength: 38 },
      { key: 'bgColor', label: 'Left Half Color', type: 'color', group: 'style', swatches: ['#111215', '#1e293b', '#1c1917', '#14261f'] },
      { key: 'accentColor', label: 'Right Half Color', type: 'color', group: 'style', swatches: ['#e03e2d', '#1d4ed8', '#059669', '#d97706'] },
    ],
    component: SideBySideNumbers,
  },
];
