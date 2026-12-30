import {
  FORMAT_SPECS,
  type TemplateCategory,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';
import { platformSpec } from '../channels';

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

interface TopicSignal {
  id: string;
  label: string;
  postKeywords: string[];
  templateKeywords: string[];
  boostedCategories: TemplateCategory[];
}

const TOPIC_SIGNALS: TopicSignal[] = [
  {
    id: 'real-estate',
    label: 'Real estate & assets',
    postKeywords: [
      'real estate', 'property', 'properties', 'commercial', 'asset', 'assets',
      'brokerage', 'developer', 'developers', 'underwriting', 'architecture', 'building',
      'skyline', 'neighborhood', 'construction', 'contractor', 'contractors',
    ],
    templateKeywords: [
      'property', 'architecture', 'real estate', 'construction', 'building',
      'skyline', 'blueprint', 'urban', 'editorial', 'cinematic', 'photography',
    ],
    boostedCategories: ['Photography-based', 'Editorial and magazine-style'],
  },
  {
    id: 'workflow',
    label: 'Operations & workflow',
    postKeywords: [
      'workflow', 'pipeline', 'bottleneck', 'bottlenecks', 'automation', 'automated',
      'modular', 'operations', 'operational', 'system', 'systems', 'handoff',
      'handoffs', 'process', 'spreadsheets', 'intake', 'proposal', 'latency',
    ],
    templateKeywords: [
      'workflow', 'bottleneck', 'ecosystem', 'system', 'isometric', 'blueprint',
      'abstract', 'organic', 'fluid', 'convergence', 'chaos', 'order', 'mechanical',
    ],
    boostedCategories: ['Conceptual illustrations', 'Problem vs. solution', 'Educational and informational'],
  },
  {
    id: 'promotional',
    label: 'Event & milestone',
    postKeywords: [
      'workshop', 'summit', 'register', 'registration', 'live', 'seat', 'seats',
      'launch', 'launching', 'crossed', 'milestone', '500+', 'announcement',
      'announcing', 'event', 'join us', 'reserve', 'webinar', 'release', 'promo',
    ],
    templateKeywords: [
      'event', 'poster', 'celebration', 'achievement', 'badge', 'launch',
      'product', 'promo', 'announcement', 'limited', 'ribbon', 'chromatic',
    ],
    boostedCategories: ['Promotional and announcements', 'Statistics and research'],
  },
  {
    id: 'thought-leadership',
    label: 'Thought leadership',
    postKeywords: [
      'audited', 'founders', 'leadership', 'strategy', 'think', 'perspective',
      'horizon', 'years', 'studios', 'performing', 'speed', 'rushing', 'insight',
      'lessons', 'opinion', 'quiet', 'clarity',
    ],
    templateKeywords: [
      'quote', 'founder', 'portrait', 'statement', 'minimal', 'editorial',
      'cinematic', 'sculpture', 'silence', 'interview',
    ],
    boostedCategories: ['Quotes and thought leadership', 'Personal branding', 'Minimal typography'],
  },
  {
    id: 'metrics',
    label: 'Data & proof',
    postKeywords: [
      'quarter', 'percent', '%', 'data', 'report', 'benchmark', 'metrics',
      'margin', 'margins', 'revenue', 'roi', 'growth', '500+', '14', 'audit',
    ],
    templateKeywords: ['number', 'stat', 'percentage', 'data', 'comparison', 'metric', 'pictogram'],
    boostedCategories: ['Statistics and research'],
  },
];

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
  return cut.replace(/[,:;—–-]+$/g, '').trim();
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


  // Extract a crisp metric/milestone token (e.g. "500+", "30%", "14", "150")
  const statMatch = rawBody.match(/\b(\d{2,4}[+%xX]?)(?!\w)/);
  const stat = statMatch ? statMatch[1] : '';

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
  };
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
      candidate = trimToWordBoundary(copy.shortTitle, maxLen);
    } else if (k === 'headline' || k === 'mainheadline' || k === 'postertitle' || k === 'covertitle') {
      const source =
        template.id === 'promo-celebration-poster' && copy.stat
          ? copy.statHeadline
          : template.id === 'promo-event-poster'
          ? copy.eventTitle
          : copy.headline;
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
    } else if (k === 'quote' || k === 'quotetext' || k === 'passage') {
      candidate = trimToWordBoundary(copy.quote, maxLen);
    } else if (
      (field.type === 'stat' || k === 'milestonevalue' || k === 'statvalue' || k === 'bignumber') &&
      copy.stat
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

  return base;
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

/**
 * Recommends `count` (default 3) diverse, format-compatible templates tailored
 * to the post's live copy and its publishing platform.
 */
export function recommendTemplatesForPost(
  post: PostCopy,
  platform: string,
  templates: TemplateDefinition[],
  count = 3
): TemplateRecommendation[] {
  const chSpec = platformSpec(platform);
  const corpus = [post.title, post.text]
    .join(' ')
    .toLowerCase();

  // Extract meaningful words from the live post copy (>3 chars)
  const wordMatches = corpus.match(/[a-z0-9+]{4,}/g) || [];
  const postWords = new Set(wordMatches);

  // Detect active semantic topics from the post copy
  const activeTopics = TOPIC_SIGNALS.map(sig => {
    let hits = 0;
    for (const kw of sig.postKeywords) {
      if (corpus.includes(kw)) hits += kw.includes(' ') ? 2 : 1;
    }
    return { signal: sig, hits };
  })
    .filter(t => t.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  // Score every channel-compatible template
  const scored: TemplateRecommendation[] = [];

  for (const tpl of templates) {
    const bestFormat = pickBestFormatForChannel(tpl, platform);
    if (!bestFormat) continue;

    let score = 0;

    // 1. Format precision bonus (supports channel's preferred native aspect ratio)
    if (bestFormat === chSpec.defaultFormat) score += 8;

    // 2. Channel-recommended category fit
    const catIdx = chSpec.recommendedCategories.indexOf(tpl.category);
    if (catIdx === 0) score += 10;
    else if (catIdx > 0) score += 6;

    // 3. Direct keyword & tag matching against live post copy
    const tplTokens = `${tpl.name} ${tpl.category} ${tpl.tags.join(' ')}`.toLowerCase();
    let directHits = 0;
    for (const tag of tpl.tags) {
      const cleanTag = tag.toLowerCase();
      if (cleanTag.length >= 4 && postWords.has(cleanTag)) {
        directHits += 1;
      }
    }
    score += Math.min(18, directHits * 6);

    // 4. Semantic topic signal matching
    let topTopicLabel = '';
    let topTopicScore = 0;
    for (const { signal, hits } of activeTopics) {
      let topicMatch = 0;
      if (signal.boostedCategories.includes(tpl.category)) topicMatch += 6;
      for (const tkw of signal.templateKeywords) {
        if (tplTokens.includes(tkw)) topicMatch += 3;
      }
      if (topicMatch > 0) {
        const weighted = Math.min(22, topicMatch * Math.min(2.2, 0.7 + hits * 0.25));
        score += weighted;
        if (weighted > topTopicScore) {
          topTopicScore = weighted;
          topTopicLabel = signal.label;
        }
      }
    }

    // Prefer crisp static templates in quick-pick slots unless post explicitly asks for motion/video
    if (tpl.templateType === 'animated') {
      const wantsMotion = corpus.includes('video') || corpus.includes('motion') || corpus.includes('animated');
      score += wantsMotion ? 10 : -4;
    }

    const bestReason = `${topTopicLabel || tpl.category} · ${FORMAT_SPECS[bestFormat].ratioLabel}`;

    scored.push({
      template: tpl,
      format: bestFormat,
      reason: bestReason,
      score,
      prefilledContent: tpl.defaultContent,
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
