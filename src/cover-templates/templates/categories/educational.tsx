import React from 'react';
import { type TemplateDefinition, type TemplateRenderProps } from '../types';
import { PaperGrainOverlay } from '../textures';
import { clampTextStyle, isTallFormat, isWideFormat } from '../utils';

/* ============================================================================
   40. BLUEPRINT BREAKDOWN
   Authentic cyanotype architectural blueprint featuring a large central
   technical structure with handwritten white-chalk annotations & arrows.
============================================================================ */
const BlueprintBreakdown: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#0d3b66';

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: bg,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px)',
        backgroundSize: '28px 28px, 28px 28px, 140px 140px, 140px 140px',
      }}
      className="relative overflow-hidden select-none flex flex-col justify-between"
    >
      <PaperGrainOverlay opacity={0.14} dark />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '52px 72px' : wide ? '36px 56px' : tall ? '70px 58px' : '58px 58px' }}
      >
        <h1
          className="tpl-font-oswald uppercase text-white font-bold tracking-tight"
          style={{
            fontSize: format === 'blog' ? 76 : wide ? 56 : tall ? 82 : 70,
            lineHeight: 0.96,
            maxWidth: '90%',
          }}
        >
          {content.headline}
        </h1>

        <svg viewBox="0 0 960 620" className="w-full h-auto my-auto">
          <g transform="translate(300, 125)" stroke="#ffffff" strokeWidth="3" fill="none">
            <circle cx="180" cy="190" r="175" strokeDasharray="8 8" opacity="0.4" />
            <polygon points="180,30 330,105 180,180 30,105" fill="rgba(255,255,255,0.1)" />
            <polygon points="30,105 180,180 180,335 30,260" fill="rgba(255,255,255,0.06)" />
            <polygon points="330,105 180,180 180,335 330,260" fill="rgba(255,255,255,0.02)" />
            <polyline points="30,160 180,235 330,160" strokeDasharray="6 6" opacity="0.8" />
            <polyline points="30,210 180,285 330,210" strokeDasharray="6 6" opacity="0.8" />
            <line x1="180" y1="30" x2="180" y2="335" strokeDasharray="4 6" opacity="0.6" />
            <polygon points="180,68 242,99 180,130 118,99" fill="rgba(253,224,71,0.28)" stroke="#fde047" strokeWidth="3.5" />
          </g>

          <path d="M 215 170 Q 290 165, 360 218" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="360" cy="218" r="6" fill="#fde047" />
          <text x="200" y="158" textAnchor="end" fill="#ffffff" fontSize="38" fontFamily="Caveat" fontWeight="700">
            {content.note1}
          </text>

          <path d="M 745 162 Q 665 162, 572 214" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="572" cy="214" r="6" fill="#fde047" />
          <text x="760" y="154" textAnchor="start" fill="#ffffff" fontSize="38" fontFamily="Caveat" fontWeight="700">
            {content.note2}
          </text>

          <path d="M 215 470 Q 290 475, 365 390" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="365" cy="390" r="6" fill="#fde047" />
          <text x="200" y="486" textAnchor="end" fill="#ffffff" fontSize="38" fontFamily="Caveat" fontWeight="700">
            {content.note3}
          </text>

          <path d="M 745 466 Q 665 472, 608 398" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="608" cy="398" r="6" fill="#fde047" />
          <text x="760" y="482" textAnchor="start" fill="#ffffff" fontSize="38" fontFamily="Caveat" fontWeight="700">
            {content.note4}
          </text>
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
   41. ILLUSTRATED CHECKLIST
   Poster-style risograph checklist with 4 bespoke hand-illustrated icons,
   bold Fraunces display typography, and red ink checkmarks (max 4 items).
============================================================================ */
const IllustratedChecklist: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f7efde';
  const accent = content.accentColor || '#d63f22';
  const ink = '#191817';

  const items = [
    {
      text: content.item1,
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          {/* Compass / Drafting dividers */}
          <circle cx="40" cy="40" r="34" fill="#fde68a" stroke={ink} strokeWidth="3.5" />
          <path d="M 40 18 L 24 60 M 40 18 L 56 60 M 28 46 Q 40 52 52 46" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="18" r="5" fill={accent} stroke={ink} strokeWidth="3" />
        </svg>
      ),
    },
    {
      text: content.item2,
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          {/* Precision Clock / SLA */}
          <circle cx="40" cy="40" r="34" fill="#bfdbfe" stroke={ink} strokeWidth="3.5" />
          <circle cx="40" cy="40" r="22" fill="#ffffff" stroke={ink} strokeWidth="3.5" />
          <path d="M 40 26 L 40 40 L 52 46" stroke={accent} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      text: content.item3,
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          {/* Shield / Margin lock */}
          <circle cx="40" cy="40" r="34" fill="#bbf7d0" stroke={ink} strokeWidth="3.5" />
          <path d="M 40 16 L 58 24 L 56 44 C 55 54, 46 61, 40 64 C 34 61, 25 54, 24 44 L 22 24 Z" fill="#ffffff" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 32 40 L 38 46 L 49 34" stroke={accent} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      text: content.item4,
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          {/* Golden Key / Handover */}
          <circle cx="40" cy="40" r="34" fill="#fed7aa" stroke={ink} strokeWidth="3.5" />
          <circle cx="29" cy="40" r="11" fill="#ffffff" stroke={ink} strokeWidth="3.5" />
          <path d="M 40 40 L 62 40 M 54 40 L 54 50 M 61 40 L 61 48" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.18} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '56px 80px' : wide ? '36px 56px' : tall ? '74px 64px' : '60px 64px' }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 74 : wide ? 52 : tall ? 76 : 64,
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
            maxWidth: '96%',
            ...clampTextStyle(3),
          }}
        >
          {content.headline}
        </h1>

        <div className={`my-auto grid ${wide ? 'grid-cols-2 gap-x-12 gap-y-7' : 'grid-cols-1 gap-7'}`}>
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-6">
              <div className="shrink-0" style={{ width: wide ? 76 : 88, height: wide ? 76 : 88 }}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="tpl-font-dmsans font-extrabold"
                  style={{
                    color: ink,
                    fontSize: format === 'blog' ? 32 : wide ? 24 : tall ? 36 : 32,
                    lineHeight: 1.15,
                    ...clampTextStyle(2),
                  }}
                >
                  {item.text}
                </p>
              </div>
              {/* Hand-drawn red checkmark */}
              <svg viewBox="0 0 44 44" style={{ width: 38, height: 38 }} className="shrink-0">
                <path
                  d="M 6 24 L 18 35 L 39 9"
                  fill="none"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   42. THREE-STEP JOURNEY
   Illustrated continuous winding ribbon path connecting 3 bold scenic
   milestones across the canvas — zero rectangular flowchart boxes!
============================================================================ */
const ThreeStepJourney: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f2f5ec';
  const accent = content.accentColor || '#15803d';
  const ink = '#132219';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '52px 76px' : wide ? '36px 56px' : tall ? '74px 60px' : '58px 60px' }}
      >
        <h1
          className="tpl-font-fraunces font-black"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 76 : wide ? 54 : tall ? 80 : 68,
            lineHeight: 0.96,
            letterSpacing: '-0.03em',
            maxWidth: '90%',
            ...clampTextStyle(2),
          }}
        >
          {content.headline}
        </h1>

        {/* Continuous Winding Illustrated Path */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center my-2">
          <svg viewBox="0 0 960 600" className="w-full h-full">
            {/* Soft rolling hill contours in background */}
            <path d="M -20 480 Q 260 390, 540 460 T 980 410 L 980 620 L -20 620 Z" fill="#e2ead6" />
            {/* Winding scenic road ribbon */}
            <path
              d="M 135 445 C 275 445, 275 280, 475 280 C 665 280, 665 135, 815 135"
              fill="none"
              stroke={ink}
              strokeWidth="40"
              strokeLinecap="round"
            />
            <path
              d="M 135 445 C 275 445, 275 280, 475 280 C 665 280, 665 135, 815 135"
              fill="none"
              stroke="#fde047"
              strokeWidth="5"
              strokeDasharray="18 16"
              strokeLinecap="round"
            />

            {/* Milestone Pin 1 */}
            <g transform="translate(135, 445)">
              <circle r="44" fill="#f59e0b" stroke={ink} strokeWidth="5" />
              <text y="16" textAnchor="middle" fill={ink} fontSize="48" fontFamily="Anton">1</text>
              <text x="12" y="96" textAnchor="middle" fill={ink} fontSize="34" fontFamily="DM Sans" fontWeight="800">
                {content.step1}
              </text>
            </g>

            {/* Milestone Pin 2 */}
            <g transform="translate(475, 280)">
              <circle r="46" fill={accent} stroke={ink} strokeWidth="5" />
              <text y="16" textAnchor="middle" fill="#ffffff" fontSize="48" fontFamily="Anton">2</text>
              <text x="0" y="102" textAnchor="middle" fill={ink} fontSize="34" fontFamily="DM Sans" fontWeight="800">
                {content.step2}
              </text>
            </g>

            {/* Milestone Pin 3 + Summit Pennant */}
            <g transform="translate(815, 135)">
              <line x1="0" y1="-44" x2="0" y2="-112" stroke={ink} strokeWidth="6" strokeLinecap="round" />
              <polygon points="2,-110 74,-88 2,-66" fill="#dc2626" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
              <circle r="46" fill="#1d4ed8" stroke={ink} strokeWidth="5" />
              <text y="16" textAnchor="middle" fill="#ffffff" fontSize="48" fontFamily="Anton">3</text>
              <text x="0" y="102" textAnchor="middle" fill={ink} fontSize="34" fontFamily="DM Sans" fontWeight="800">
                {content.step3}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   43. EXPLODED VIEW
   Crisp industrial-design patent exploded view showing 4 separated isometric
   components floating vertically on dashed axes with short editable labels.
============================================================================ */
const ExplodedView: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const wide = isWideFormat(format);
  const tall = isTallFormat(format);
  const bg = content.bgColor || '#f2efe8';
  const accent = content.accentColor || '#e04f26';
  const ink = '#141413';

  return (
    <div style={{ width, height, backgroundColor: bg }} className="relative overflow-hidden select-none flex flex-col justify-between">
      <PaperGrainOverlay opacity={0.14} />

      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ padding: format === 'blog' ? '52px 76px' : wide ? '34px 56px' : tall ? '70px 60px' : '56px 60px' }}
      >
        <h1
          className="tpl-font-grotesk uppercase font-bold"
          style={{
            color: ink,
            fontSize: format === 'blog' ? 72 : wide ? 52 : tall ? 76 : 64,
            lineHeight: 0.96,
            letterSpacing: '-0.04em',
            maxWidth: '92%',
          }}
        >
          {content.headline}
        </h1>

        {/* Vertical Exploded Isometric Assembly SVG */}
        <svg viewBox="0 0 960 640" className="w-full h-auto my-auto">
          {/* Vertical dashed alignment rails */}
          <line x1="480" y1="54" x2="480" y2="590" stroke={ink} strokeWidth="2" strokeDasharray="7 7" opacity="0.35" />
          <line x1="360" y1="125" x2="360" y2="520" stroke={ink} strokeWidth="1.5" strokeDasharray="5 7" opacity="0.25" />
          <line x1="600" y1="125" x2="600" y2="520" stroke={ink} strokeWidth="1.5" strokeDasharray="5 7" opacity="0.25" />

          {/* LAYER 1 (Top Cap — Accent) */}
          <g transform="translate(360, 56)">
            <polygon points="120,0 240,56 120,112 0,56" fill={accent} stroke={ink} strokeWidth="3.5" />
            <polygon points="0,56 120,112 120,136 0,80" fill={accent} opacity="0.82" stroke={ink} strokeWidth="3.5" />
            <polygon points="240,56 120,112 120,136 240,80" fill="#1e293b" opacity="0.7" stroke={ink} strokeWidth="3.5" />
          </g>
          <line x1="615" y1="112" x2="710" y2="112" stroke={ink} strokeWidth="2.5" />
          <circle cx="615" cy="112" r="5" fill={accent} />
          <text x="724" y="122" fill={ink} fontSize="30" fontFamily="DM Sans" fontWeight="800">
            {content.part1}
          </text>

          {/* LAYER 2 (Core Logic Ring) */}
          <g transform="translate(375, 212)">
            <polygon points="105,0 210,48 105,96 0,48" fill="#ffffff" stroke={ink} strokeWidth="3.5" />
            <polygon points="105,22 158,48 105,74 52,48" fill={bg} stroke={ink} strokeWidth="2.5" />
            <polygon points="0,48 105,96 105,120 0,72" fill="#e2e8f0" stroke={ink} strokeWidth="3.5" />
            <polygon points="210,48 105,96 105,120 210,72" fill="#94a3b8" stroke={ink} strokeWidth="3.5" />
          </g>
          <line x1="358" y1="262" x2="250" y2="262" stroke={ink} strokeWidth="2.5" />
          <circle cx="358" cy="262" r="5" fill={ink} />
          <text x="236" y="272" textAnchor="end" fill={ink} fontSize="30" fontFamily="DM Sans" fontWeight="800">
            {content.part2}
          </text>

          {/* LAYER 3 (Structural Chassis) */}
          <g transform="translate(360, 354)">
            <polygon points="120,0 240,56 120,112 0,56" fill="#334155" stroke={ink} strokeWidth="3.5" />
            <polygon points="0,56 120,112 120,142 0,86" fill="#475569" stroke={ink} strokeWidth="3.5" />
            <polygon points="240,56 120,112 120,142 240,86" fill="#1e293b" stroke={ink} strokeWidth="3.5" />
          </g>
          <line x1="615" y1="418" x2="710" y2="418" stroke={ink} strokeWidth="2.5" />
          <circle cx="615" cy="418" r="5" fill={ink} />
          <text x="724" y="428" fill={ink} fontSize="30" fontFamily="DM Sans" fontWeight="800">
            {content.part3}
          </text>

          {/* LAYER 4 (Foundation Plinth) */}
          <g transform="translate(345, 492)">
            <polygon points="135,0 270,62 135,124 0,62" fill="#fde047" stroke={ink} strokeWidth="3.5" />
            <polygon points="0,62 135,124 135,146 0,84" fill="#eab308" stroke={ink} strokeWidth="3.5" />
            <polygon points="270,62 135,124 135,146 270,84" fill="#a16207" stroke={ink} strokeWidth="3.5" />
          </g>
          <line x1="336" y1="556" x2="250" y2="556" stroke={ink} strokeWidth="2.5" />
          <circle cx="336" cy="556" r="5" fill={ink} />
          <text x="236" y="566" textAnchor="end" fill={ink} fontSize="30" fontFamily="DM Sans" fontWeight="800">
            {content.part4}
          </text>
        </svg>
      </div>
    </div>
  );
};

export const EDUCATIONAL_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'edu-blueprint-breakdown',
    name: 'Blueprint Breakdown',
    category: 'Educational and informational',
    tags: ['blueprint', 'cyanotype', 'annotations', 'technical', 'architecture', 'handwritten'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'ANATOMY OF A REPEATABLE ENGINE',
      note1: 'Signal intake',
      note2: 'Auto routing',
      note3: 'Proof library',
      note4: '24h proposal',
      bgColor: '#0d3b66',
    },
    fields: [
      { key: 'headline', label: 'Blueprint Title', type: 'text', group: 'content', maxLength: 38 },
      { key: 'note1', label: 'Top-Left Annotation', type: 'text', group: 'content', maxLength: 20 },
      { key: 'note2', label: 'Top-Right Annotation', type: 'text', group: 'content', maxLength: 20 },
      { key: 'note3', label: 'Bottom-Left Annotation', type: 'text', group: 'content', maxLength: 20 },
      { key: 'note4', label: 'Bottom-Right Annotation', type: 'text', group: 'content', maxLength: 20 },
      { key: 'bgColor', label: 'Blueprint Ink', type: 'color', group: 'style', swatches: ['#0d3b66', '#102a43', '#0f3d3e', '#1e293b'] },
    ],
    component: BlueprintBreakdown,
  },
  {
    id: 'edu-illustrated-checklist',
    name: 'Illustrated Checklist',
    category: 'Educational and informational',
    tags: ['checklist', 'illustrated', 'icons', 'poster', 'risograph', 'tips'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: {
      headline: 'Four things to lock before you break ground.',
      item1: 'Written scope tolerances',
      item2: '48-hour RFI response SLA',
      item3: 'Escalation margin guardrails',
      item4: 'Photo-verified draw milestones',
      bgColor: '#f7efde',
      accentColor: '#d63f22',
    },
    fields: [
      { key: 'headline', label: 'Poster Title', type: 'textarea', group: 'content', maxLength: 48 },
      { key: 'item1', label: 'Item 1', type: 'text', group: 'content', maxLength: 34 },
      { key: 'item2', label: 'Item 2', type: 'text', group: 'content', maxLength: 34 },
      { key: 'item3', label: 'Item 3', type: 'text', group: 'content', maxLength: 34 },
      { key: 'item4', label: 'Item 4', type: 'text', group: 'content', maxLength: 34 },
      { key: 'accentColor', label: 'Checkmark Ink', type: 'color', group: 'style', swatches: ['#d63f22', '#1d4ed8', '#15803d', '#9333ea'] },
      { key: 'bgColor', label: 'Poster Paper', type: 'color', group: 'style', swatches: ['#f7efde', '#ffffff', '#edf2f4', '#efe9dc'] },
    ],
    component: IllustratedChecklist,
  },
  {
    id: 'edu-three-step-journey',
    name: 'Three-Step Journey',
    category: 'Educational and informational',
    tags: ['journey', 'winding path', 'roadmap', 'illustrated', '3 steps'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'From cold signal to signed retainer.',
      step1: 'Spot Intent',
      step2: 'Ship Proof',
      step3: 'Close Clean',
      bgColor: '#f2f5ec',
      accentColor: '#15803d',
    },
    fields: [
      { key: 'headline', label: 'Journey Headline', type: 'text', group: 'content', maxLength: 42 },
      { key: 'step1', label: 'Milestone 1 Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'step2', label: 'Milestone 2 Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'step3', label: 'Milestone 3 Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'accentColor', label: 'Path Accent', type: 'color', group: 'style', swatches: ['#15803d', '#2563eb', '#d97706', '#dc2626'] },
      { key: 'bgColor', label: 'Terrain Ground', type: 'color', group: 'style', swatches: ['#f2f5ec', '#f6f2e8', '#edf2f7', '#ffffff'] },
    ],
    component: ThreeStepJourney,
  },
  {
    id: 'edu-exploded-view',
    name: 'Exploded View',
    category: 'Educational and informational',
    tags: ['exploded', 'diagram', 'patent', 'industrial', 'technical', 'components'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      headline: 'INSIDE A HIGH-MARGIN OFFER',
      part1: 'Proof Asset',
      part2: 'Workflow Core',
      part3: 'Pricing Model',
      part4: 'ICP Foundation',
      bgColor: '#f2efe8',
      accentColor: '#e04f26',
    },
    fields: [
      { key: 'headline', label: 'Diagram Title', type: 'text', group: 'content', maxLength: 36 },
      { key: 'part1', label: 'Top Layer Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'part2', label: 'Upper-Mid Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'part3', label: 'Lower-Mid Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'part4', label: 'Base Layer Label', type: 'text', group: 'content', maxLength: 18 },
      { key: 'accentColor', label: 'Top Cap Color', type: 'color', group: 'style', swatches: ['#e04f26', '#2563eb', '#0f766e', '#7c3aed'] },
    ],
    component: ExplodedView,
  },
];
