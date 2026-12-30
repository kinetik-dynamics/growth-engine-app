import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import {
  AbstractPlate,
  buildAbstractFields,
  type AbstractArtworkVariant,
} from './abstractFrame';

// ============================================================================
// 226. Fluid Intelligence — Translucent sapphire & violet glass on warm ivory
// ============================================================================
const VARIANTS_226: AbstractArtworkVariant[] = [
  {
    value: 'sapphire-ivory',
    label: 'Sapphire & Violet on Ivory',
    swatches: ['#1946D2', '#6B2FD9', '#F5EFE4'],
    squareSrc: '/photos-abstract/226-fluid-intelligence-sq.webp',
    wideSrc: '/photos-abstract/226-fluid-intelligence-wide.webp',
    defaultTitleColor: '#162447',
  },
  {
    value: 'cobalt-alabaster',
    label: 'Glacier Cobalt & Teal',
    swatches: ['#0D66D0', '#0F9D96', '#EEF2F6'],
    squareSrc: '/photos-abstract/226-fluid-intelligence-sq-alt.webp',
    wideSrc: '/photos-abstract/226-fluid-intelligence-wide-alt.webp',
    defaultTitleColor: '#102A43',
  },
];

const FluidIntelligence: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => (
  <AbstractPlate
    format={format}
    width={width}
    height={height}
    content={content}
    variants={VARIANTS_226}
    titleAnchor="top-left"
    titleFontClass="tpl-font-inter"
    titleWeight={500}
    titleTracking="-0.038em"
    titleLineHeight={1.03}
    titleSizeScale={0.96}
    titleMaxWidthPct={44}
    backdropColor="#F5EFE4"
    altText="Fluid Intelligence translucent blue and violet glass sculpture"
  />
);

// ============================================================================
// 227. Organic Convergence — Matte biomorphic mineral clay on cotton paper
// ============================================================================
const VARIANTS_227: AbstractArtworkVariant[] = [
  {
    value: 'terracotta-olive',
    label: 'Terracotta, Olive & Charcoal',
    swatches: ['#C45B3E', '#4D5E41', '#1F2022', '#EFE7DA'],
    squareSrc: '/photos-abstract/227-organic-convergence-sq.webp',
    wideSrc: '/photos-abstract/227-organic-convergence-wide.webp',
    defaultTitleColor: '#1F2022',
  },
  {
    value: 'ochre-slate',
    label: 'Raw Ochre, Slate & Sand',
    swatches: ['#B87A24', '#38555C', '#2A201B', '#EAE2D3'],
    squareSrc: '/photos-abstract/227-organic-convergence-sq-alt.webp',
    wideSrc: '/photos-abstract/227-organic-convergence-wide-alt.webp',
    defaultTitleColor: '#2A201B',
  },
];

const OrganicConvergence: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => (
  <AbstractPlate
    format={format}
    width={width}
    height={height}
    content={content}
    variants={VARIANTS_227}
    titleAnchor="bottom-left"
    titleFontClass="tpl-font-instrument"
    titleWeight={400}
    titleTracking="-0.015em"
    titleLineHeight={1.0}
    titleSizeScale={1.16}
    titleMaxWidthPct={48}
    backdropColor="#EFE7DA"
    altText="Organic Convergence biomorphic clay forms on textured cotton paper"
  />
);

// ============================================================================
// 228. Soft Boundaries — Overlapping translucent pastel silk membranes
// ============================================================================
const VARIANTS_228: AbstractArtworkVariant[] = [
  {
    value: 'pastel-silk',
    label: 'Blush, Periwinkle & Mint',
    swatches: ['#F8A8C0', '#A4C6F9', '#AEE9D6', '#FBF7F4'],
    squareSrc: '/photos-abstract/228-soft-boundaries-sq.webp',
    wideSrc: '/photos-abstract/228-soft-boundaries-wide.webp',
    defaultTitleColor: '#362B3D',
  },
  {
    value: 'aurora-mist',
    label: 'Lilac Mist & Buttercream',
    swatches: ['#D4BCFB', '#B0DDFB', '#FBDCA6', '#F9F7FD'],
    squareSrc: '/photos-abstract/228-soft-boundaries-sq-alt.webp',
    wideSrc: '/photos-abstract/228-soft-boundaries-wide-alt.webp',
    defaultTitleColor: '#2D344B',
  },
];

const SoftBoundaries: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => (
  <AbstractPlate
    format={format}
    width={width}
    height={height}
    content={content}
    variants={VARIANTS_228}
    titleAnchor="top-right"
    titleFontClass="tpl-font-jakarta"
    titleWeight={300}
    titleTracking="-0.028em"
    titleLineHeight={1.08}
    titleSizeScale={0.92}
    titleMaxWidthPct={42}
    backdropColor="#FBF7F4"
    altText="Soft Boundaries overlapping translucent pastel membranes"
  />
);

// ============================================================================
// 229. Chromatic Flow — Diagonal glossy liquid ribbons (ultramarine/orange/magenta)
// ============================================================================
const VARIANTS_229: AbstractArtworkVariant[] = [
  {
    value: 'gallery-mist',
    label: 'Liquid Enamel on Gallery Mist',
    swatches: ['#1638D8', '#FF5416', '#D61A7C', '#ECEEF3'],
    squareSrc: '/photos-abstract/229-chromatic-flow-sq.webp',
    wideSrc: '/photos-abstract/229-chromatic-flow-wide.webp',
    defaultTitleColor: '#11131D',
  },
  {
    value: 'obsidian-flow',
    label: 'Liquid Enamel on Obsidian',
    swatches: ['#1638D8', '#FF5416', '#D61A7C', '#121521'],
    squareSrc: '/photos-abstract/229-chromatic-flow-sq-alt.webp',
    wideSrc: '/photos-abstract/229-chromatic-flow-wide-alt.webp',
    defaultTitleColor: '#F8F9FC',
  },
];

const ChromaticFlow: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const isObsidian = content.artworkVariant === 'obsidian-flow';
  return (
    <AbstractPlate
      format={format}
      width={width}
      height={height}
      content={content}
      variants={VARIANTS_229}
      titleAnchor="top-left"
      titleFontClass="tpl-font-dmsans"
      titleWeight={700}
      titleTracking="-0.036em"
      titleLineHeight={1.0}
      titleSizeScale={0.98}
      titleMaxWidthPct={42}
      backdropColor={isObsidian ? '#121521' : '#ECEEF3'}
      altText="Chromatic Flow diagonal liquid ultramarine orange and magenta ribbons"
    />
  );
};

// ============================================================================
// 230. Sculpted Silence — Warm ivory ceramic sculpture on deep burgundy
// ============================================================================
const VARIANTS_230: AbstractArtworkVariant[] = [
  {
    value: 'burgundy-ivory',
    label: 'Ivory Ceramic on Burgundy',
    swatches: ['#F2E9DC', '#5E1028', '#280611'],
    squareSrc: '/photos-abstract/230-sculpted-silence-sq.webp',
    wideSrc: '/photos-abstract/230-sculpted-silence-wide.webp',
    defaultTitleColor: '#F5EEE4',
  },
  {
    value: 'espresso-bone',
    label: 'Bone Ceramic on Espresso',
    swatches: ['#EDE4D7', '#462D21', '#1C110C'],
    squareSrc: '/photos-abstract/230-sculpted-silence-sq-alt.webp',
    wideSrc: '/photos-abstract/230-sculpted-silence-wide-alt.webp',
    defaultTitleColor: '#F3ECE2',
  },
];

const SculptedSilence: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => (
  <AbstractPlate
    format={format}
    width={width}
    height={height}
    content={content}
    variants={VARIANTS_230}
    titleAnchor="center-left"
    titleFontClass="tpl-font-bodoni"
    titleWeight={400}
    titleTracking="-0.015em"
    titleLineHeight={1.06}
    titleSizeScale={1.02}
    titleMaxWidthPct={25}
    backdropColor="#350A18"
    altText="Sculpted Silence warm ivory organic ceramic sculpture against deep burgundy"
  />
);

export const ABSTRACT_BATCH_1: TemplateDefinition[] = [
  {
    id: '226-fluid-intelligence',
    name: '226. Fluid Intelligence',
    category: 'Conceptual illustrations',
    tags: ['abstract', 'organic', '2d', 'illustration', 'risograph', 'translucent', 'sapphire', 'violet', 'ivory'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      showTitle: 'true',
      title: 'Fluid Intelligence',
      titleColor: '#162447',
      artworkVariant: 'sapphire-ivory',
    },
    fields: buildAbstractFields({
      titleSwatches: ['#162447', '#18181B', '#312E81', '#475569'],
      variants: VARIANTS_226,
      titlePlaceholder: 'Fluid Intelligence',
    }),
    component: FluidIntelligence,
  },
  {
    id: '227-organic-convergence',
    name: '227. Organic Convergence',
    category: 'Conceptual illustrations',
    tags: ['abstract', 'organic', 'biomorphic', 'terracotta', 'olive', 'clay', 'editorial'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      showTitle: 'true',
      title: 'Organic Convergence',
      titleColor: '#1F2022',
      artworkVariant: 'terracotta-olive',
    },
    fields: buildAbstractFields({
      titleSwatches: ['#1F2022', '#8C3B27', '#36422C', '#3D2E25'],
      variants: VARIANTS_227,
      titlePlaceholder: 'Organic Convergence',
    }),
    component: OrganicConvergence,
  },
  {
    id: '228-soft-boundaries',
    name: '228. Soft Boundaries',
    category: 'Conceptual illustrations',
    tags: ['abstract', 'organic', 'translucent', 'pastel', 'membrane', 'minimal', 'silk'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      showTitle: 'true',
      title: 'Soft Boundaries',
      titleColor: '#362B3D',
      artworkVariant: 'pastel-silk',
    },
    fields: buildAbstractFields({
      titleSwatches: ['#362B3D', '#27272A', '#3E4A6B', '#6E4B57'],
      variants: VARIANTS_228,
      titlePlaceholder: 'Soft Boundaries',
    }),
    component: SoftBoundaries,
  },
  {
    id: '229-chromatic-flow',
    name: '229. Chromatic Flow',
    category: 'Conceptual illustrations',
    tags: ['abstract', 'organic', '2d', 'illustration', 'ribbons', 'silkscreen', 'ultramarine', 'orange', 'magenta'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      showTitle: 'true',
      title: 'Chromatic Flow',
      titleColor: '#11131D',
      artworkVariant: 'gallery-mist',
    },
    fields: buildAbstractFields({
      titleSwatches: ['#11131D', '#F8F9FC', '#1638D8', '#E0440F'],
      variants: VARIANTS_229,
      titlePlaceholder: 'Chromatic Flow',
    }),
    component: ChromaticFlow,
  },
  {
    id: '230-sculpted-silence',
    name: '230. Sculpted Silence',
    category: 'Conceptual illustrations',
    tags: ['abstract', 'organic', 'ceramic', 'sculpture', 'burgundy', 'ivory', 'editorial'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: {
      showTitle: 'true',
      title: 'Sculpted Silence',
      titleColor: '#F5EEE4',
      artworkVariant: 'burgundy-ivory',
    },
    fields: buildAbstractFields({
      titleSwatches: ['#F5EEE4', '#E5D2B5', '#F2D5DC', '#FFFFFF'],
      variants: VARIANTS_230,
      titlePlaceholder: 'Sculpted Silence',
    }),
    component: SculptedSilence,
  },
];
