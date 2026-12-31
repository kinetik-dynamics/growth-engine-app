import {
  FORMAT_SPECS,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';
import { platformSpec, suitsPlatform } from '../channels';
import { matchThemes, readPost, suitsPost, type PostFacts } from './postThemes';

export interface PostCopy {
  title: string;
  text: string;
  authorName: string;
}

export interface TemplateRecommendation {
  template: TemplateDefinition;
  format: TemplateFormat;
  reason: string;
  score: number;
  prefilledContent: TemplateContent;
}

function trimToWordBoundary(raw: string, maxLen: number): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  let cut = lastSpace >= Math.floor(maxLen * 0.45) ? slice.slice(0, lastSpace) : slice;
  // Strip trailing punctuation and dangling stop-words ("have a", "delivered on")
  cut = cut.replace(/[,:;—–-]+$/g, '').trim();
  cut = cut.replace(/\s+(?:a|an|the|on|in|to|of|for|and|or|with|by|at|that|this)$/i, '').trim();
  // "driving 90" has lost what it counts.
  return cut.replace(/\s+[\d০-৯]+$/, '').replace(/[,:;—–-]+$/g, '').trim();
}

export function matchDefaultCasing(text: string, defaultSample: string): string {
  const letters = defaultSample.replace(/[^a-zA-Z]/g, '');
  if (letters.length >= 3 && letters === letters.toUpperCase()) {
    return text.toUpperCase();
  }
  return text;
}

interface ExtractedPostCopy {
  shortTitle: string;
  headline: string;
  subtitle: string;
  quote: string;
  stat: string;
  statHeadline: string;
  eventTitle: string;
  venueLine: string;
  bottleneckHint: string;
  authorName: string;
  /** Whole sentences and list items, to use where the title is too long. */
  lines: string[];
  facts: PostFacts;
}

function extractPostCopy(post: PostCopy): ExtractedPostCopy {
  const rawBody = post.text.trim();
  const paragraphs = rawBody
    .split(/\n+/)
    .map(p => p.replace(/^[→•\-*]\s*/, '').trim())
    .filter(Boolean);

  const sentences = rawBody
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?।])\s+/)
    .map(s => s.replace(/^[→•\-*]\s*/, '').trim())
    .filter(Boolean);


  const facts = readPost(post.title, rawBody);
  const stat = facts.figures[0] ?? '';

  // The post's own title leads; the crisp part before a colon or dash is enough.
  const title = post.title.trim() || sentences[0] || paragraphs[0] || '';
  const shortTitle = title.split(/[:—–]/)[0].trim() || title;
  const headline = shortTitle;

  // Supporting subtitle / whisper subline
  let subtitle = '';
  if (sentences.length >= 2) {
    // Prefer a clean punchy mid/closing sentence distinct from the shortTitle
    const candidate =
      sentences.find(
        s =>
          s.length >= 24 &&
          s.length <= 92 &&
          !s.toLowerCase().includes(shortTitle.toLowerCase().slice(0, 14))
      ) || sentences[1];
    subtitle = candidate;
  } else {
    subtitle = paragraphs[0] || '';
  }

  // Quote: sharpest insight sentence (often last sentence in thought leadership posts)
  const quote =
    sentences.slice(-2).find(s => s.length >= 24 && s.length <= 120) ||
    sentences[0] ||
    shortTitle;

  // Milestone celebration line (when post contains a number like "500+")
  let statHeadline = subtitle;
  if (stat) {
    const statSent = sentences.find(s => s.includes(stat));
    if (statSent) {
      const afterNum = statSent.slice(statSent.indexOf(stat) + stat.length).trim();
      const clause = afterNum.split(/[—–,.]/)[0]?.trim();
      if (clause && clause.length >= 8) {
        statHeadline = clause.charAt(0).toUpperCase() + clause.slice(1) + '.';
      }
    }
  }

  // Event / venue / RSVP line for promotional posters
  const spotsMatch = rawBody.match(/(?:spots?[^.\n]{0,28}|reserve[^.\n]{0,30})/i);
  const venueLine = spotsMatch
    ? spotsMatch[0].replace(/[.]+$/, '').trim()
    : 'Register free · Live session';

  // Bottleneck / pain phrase for problem-vs-solution visuals
  const arrowLines = rawBody
    .split('\n')
    .filter(l => l.trim().startsWith('→'))
    .map(l => l.replace(/^→\s*/, '').trim());
  const bottleneckHint =
    arrowLines[1] ||
    arrowLines[0] ||
    (rawBody.toLowerCase().includes('latency') ? 'operational latency' : 'manual handoff delays');

  return {
    shortTitle,
    headline,
    subtitle: subtitle || shortTitle,
    quote,
    stat,
    statHeadline: statHeadline || headline,
    eventTitle: shortTitle,
    venueLine,
    bottleneckHint,
    authorName: post.authorName,
    lines: rawBody.split('\n').filter(line => !/^\s*[\d০-৯]+[.)]/.test(line)).flatMap(line => line.split(/(?<=[.!?।])\s+/)).map(line => line.replace(/^[→•\-*✓]\s*/, '').trim()).filter(line => line && !line.endsWith('?')),
    facts,
  };
}

/** The title when it fits, otherwise the first whole sentence that does: half a title says nothing. */
function fitHeadline({ headline, lines }: ExtractedPostCopy, maxLen: number): string {
  if (headline.length <= maxLen) return headline;
  return lines.find(line => line.length <= maxLen && line.length >= Math.min(16, maxLen * 0.5))?.replace(/[.।:]$/, '') ?? trimToWordBoundary(headline, maxLen);
}

/** Splits a short line for designs that set its end apart: "SYSTEMS BEAT" / "HEROICS." */
function splitLine(line: string, firstMax: number, lastMax: number): [string, string] | null {
  const words = line.split(' ');
  for (let last = 1; last < words.length; last++) {
    const parts: [string, string] = [words.slice(0, -last).join(' '), words.slice(-last).join(' ')];
    if (parts[1].length > lastMax) return null;
    if (parts[0].length <= firstMax) return parts;
  }
  return null;
}

/** Texts that belong together, so one is never left with the sample of the other. */
function fillPairs(template: TemplateDefinition, copy: ExtractedPostCopy): TemplateContent {
  const max = (key: string) => template.fields.find(field => field.key === key)?.maxLength ?? 60;
  const filled: TemplateContent = {};
  for (const [first, last] of [['statement', 'accentLine'], ['message', 'accentPhrase']]) {
    if (!(first in template.defaultContent) || !(last in template.defaultContent)) continue;
    const parts = splitLine(fitHeadline(copy, max(first) + max(last)), max(first), max(last));
    if (!parts) continue;
    filled[first] = matchDefaultCasing(parts[0], template.defaultContent[first]);
    filled[last] = matchDefaultCasing(parts[1], template.defaultContent[last]);
  }
  const { durations, listItems } = copy.facts;
  for (const name of ['step', 'item']) {
    const keys = Object.keys(template.defaultContent).filter(key => new RegExp(`^${name}\\d$`).test(key));
    if (!keys.length || listItems.length < keys.length) continue;
    keys.forEach((key, index) => (filled[key] = trimToWordBoundary(listItems[index], max(key))));
  }
  if ('leftValue' in template.defaultContent && durations.length === 2) {
    for (const [index, side] of ['left', 'right'].entries()) {
      filled[`${side}Value`] = trimToWordBoundary(durations[index].value, max(`${side}Value`));
      filled[`${side}Label`] = trimToWordBoundary(durations[index].what, max(`${side}Label`));
    }
  }
  return filled;
}

/**
 * Adapts a template's editable text/stat fields to match the active post's copy,
 * respecting each field's character limit, original casing convention, and
 * keeping intentionally blank (text-free) fields untouched.
 */
export function buildPrefilledContentForPost(
  post: PostCopy,
  template: TemplateDefinition
): TemplateContent {
  const base: TemplateContent = { ...template.defaultContent };
  const copy = extractPostCopy(post);
  // The same number in several places would be a made-up comparison.
  const oneStat = template.fields.filter(field => field.type === 'stat').length === 1;

  for (const field of template.fields) {
    if (field.type !== 'text' && field.type !== 'textarea' && field.type !== 'stat') {
      continue;
    }

    const defaultVal = (template.defaultContent[field.key] ?? '').trim();
    // Preserve intentionally text-free artwork templates where default text is empty
    if (!defaultVal) continue;

    const maxLen = field.maxLength || 60;
    const k = field.key.toLowerCase();
    let candidate = '';

    if (k === 'title') {
      candidate = fitHeadline(copy, maxLen);
    } else if (k === 'headline' || k === 'mainheadline' || k === 'postertitle' || k === 'covertitle') {
      const source =
        template.id === 'promo-celebration-poster' && copy.stat
          ? copy.statHeadline
          : template.id === 'promo-event-poster'
          ? copy.eventTitle
          : fitHeadline(copy, maxLen);
      candidate = matchDefaultCasing(trimToWordBoundary(source, maxLen), defaultVal);
    } else if (
      k === 'subtitle' ||
      k === 'subline' ||
      k === 'resolutionline' ||
      k === 'supportingtext' ||
      k === 'caption' ||
      k === 'tagline' ||
      k === 'description'
    ) {
      candidate = matchDefaultCasing(trimToWordBoundary(copy.subtitle, maxLen), defaultVal);
    } else if (k === 'supportingphrase') {
      candidate = trimToWordBoundary(copy.statHeadline, maxLen);
    } else if (k === 'quote' || k === 'quotetext' || k === 'passage') {
      candidate = trimToWordBoundary(copy.quote, maxLen);
    } else if (
      (field.type === 'stat' || k === 'milestonevalue' || k === 'statvalue' || k === 'bignumber') &&
      copy.stat && oneStat
    ) {
      candidate = trimToWordBoundary(copy.stat, maxLen);
    } else if (k === 'venueline' || k === 'cta' || k === 'ctatext') {
      candidate = matchDefaultCasing(trimToWordBoundary(copy.venueLine, maxLen), defaultVal);
    } else if (k === 'bottlenecklabel') {
      candidate = trimToWordBoundary(copy.bottleneckHint.toLowerCase(), maxLen);
    } else if (field.group === 'author' && k !== 'clientname') {
      candidate = trimToWordBoundary(copy.authorName, maxLen);
    }

    if (candidate) {
      base[field.key] = candidate;
    }
  }

  return { ...base, ...fillPairs(template, copy) };
}

function pickBestFormatForChannel(
  template: TemplateDefinition,
  platform: string
): TemplateFormat | null {
  const chSpec = platformSpec(platform);
  const compatible = template.supportedFormats.filter(f =>
    chSpec.supportedFormats.includes(f)
  );
  if (compatible.length === 0) return null;
  if (compatible.includes(chSpec.defaultFormat)) return chSpec.defaultFormat;
  return compatible[0];
}

/** Lettering that carries any message, for posts none of the pictures tell. */
const VERSATILE = ['statement', 'bold', 'authentic', 'minimal', 'swiss'];

/**
 * Recommends `count` (default 3) different templates for what the post is
 * about. The platform only decides which can be used and settles ties.
 */
export function recommendTemplatesForPost(
  post: PostCopy,
  platform: string,
  templates: TemplateDefinition[],
  count = 3
): TemplateRecommendation[] {
  const spec = platformSpec(platform);
  const facts = readPost(post.title, post.text);
  const scored: TemplateRecommendation[] = [];

  for (const template of templates) {
    const format = pickBestFormatForChannel(template, platform);
    if (!format || !suitsPlatform(template, spec) || !suitsPost(template, facts)) continue;

    const { score: themes, label } = matchThemes(template, facts);
    let score = themes * 10;
    if (format === spec.defaultFormat) score += 1;
    if (spec.recommendedCategories.includes(template.category)) score += 1;
    if (template.category === 'Minimal typography' && template.tags.some(tag => VERSATILE.includes(tag))) score += 1.5;
    // A still picture is the usual cover; where only a video will do, all of them move.
    if (template.templateType === 'animated' && !spec.animatedOnly) score -= 3;

    scored.push({
      template,
      format,
      reason: `${label || 'Suits any post'} · ${FORMAT_SPECS[format].ratioLabel}`,
      score,
      prefilledContent: template.defaultContent,
    });
  }

  scored.sort((a, b) => b.score - a.score);

  // Pick top `count` enforcing visual/category diversity
  const picked: TemplateRecommendation[] = [];
  const usedCategories = new Set<string>();
  const usedIds = new Set<string>();

  for (const item of scored) {
    if (picked.length >= count) break;
    if (usedIds.has(item.template.id)) continue;
    if (usedCategories.has(item.template.category)) continue;
    picked.push(item);
    usedIds.add(item.template.id);
    usedCategories.add(item.template.category);
  }

  // Fallback fill if diversity filter left < count items
  if (picked.length < count) {
    for (const item of scored) {
      if (picked.length >= count) break;
      if (usedIds.has(item.template.id)) continue;
      picked.push(item);
      usedIds.add(item.template.id);
    }
  }

  // Populate live post-adapted text ONLY for the final 3 recommended templates
  return picked.map(item => ({
    ...item,
    prefilledContent: buildPrefilledContentForPost(post, item.template),
  }));
}
