import type { TemplateDefinition } from '../templates/types';

/**
 * What a post is about, and which pictures tell that story. A theme joins
 * the words people write with the tags the designs carry.
 */
interface Theme {
  /** Shown under a recommended template. */
  label: string;
  /** Beginnings of words; a trailing "$" means the whole word. */
  words: string[];
  tags: string[];
  /** Below 1 for words that turn up in posts about anything. */
  weight?: number;
}

const THEMES = {
  manual: {
    label: 'Manual work',
    words: ['manual', 'by hand$', 'busywork', 'admin$', 'repetitive', 'repeats$', 'labor', 'labour', 'spreadsheet', 'copy-paste', 'data entry', 'drives$', 'driving', 'old way', 'ম্যানুয়াল', 'হাতে হাতে', 'হাতে কলমে', 'ডাটা এন্ট্রি', 'ডেটা এন্ট্রি', 'বারবার'],
    tags: ['automation', 'busywork', 'inefficiency', 'old vs new', 'conveyor', 'workload'],
  },
  technology: {
    label: 'Technology and automation',
    words: ['automat', 'remote control', 'remote device', 'remotely', 'robot', 'reboot', 'iot$', 'device', 'sensor', 'machine', 'ai$', 'software', 'cloud', 'api$', 'algorithm', 'অটোমেশন', 'অটোমেট', 'স্বয়ংক্রিয়', 'সফটওয়্যার', 'এআই', 'মেশিন', 'প্রযুক্তি'],
    tags: ['automation', 'technology', 'gears', 'engineering', 'systems', 'system', 'conveyor', 'clockwork', 'technical'],
  },
  time: {
    label: 'Time lost or saved',
    words: ['time$', 'hour', 'minute', 'seconds$', 'second$', 'deadline', 'delay', 'late$', 'waiting', 'faster', 'speed', 'সময়', 'ঘণ্টা', 'ঘন্টা', 'মিনিট', 'দ্রুত', 'দেরি'],
    tags: ['time', 'hourglass', 'productivity', 'clockwork', 'speed', 'delay'],
    weight: 0.8,
  },
  bottleneck: {
    label: 'Bottlenecks',
    words: ['bottleneck', 'stuck$', 'blocked', 'backlog', 'handoff', 'hand-off', 'sign-off', 'choke', 'stall', 'pipeline', 'workflow', 'process$', 'processes$', 'আটকে', 'প্রক্রিয়া'],
    tags: ['bottleneck', 'funnel', 'flow', 'workflow', 'missing piece', 'missing-piece', 'gap', 'process'],
  },
  paperwork: {
    label: 'Paperwork',
    words: ['paperwork', 'invoice', 'contract$', 'contracts$', 'document', 'paper$', 'approval', 'signature', 'receipt', 'ইনভয়েস', 'কাগজ', 'চুক্তি', 'বিল$'],
    tags: ['paperwork', 'invoices', 'contracts'],
  },
  overload: {
    label: 'Chaos and overload',
    words: ['overwhelm', 'overload', 'burnout', 'burned out', 'busy$', 'chaos', 'chaotic', 'mess$', 'messy', 'juggl', 'too many', 'scattered', 'notification', 'stress', 'চাপ$', 'বিশৃঙ্খল', 'ঝামেলা', 'ব্যস্ত'],
    tags: ['overwhelm', 'overwhelmed', 'burnout', 'chaos', 'multitasking', 'notifications', 'workload', 'disorder', 'untangle', 'busywork'],
  },
  clarity: {
    label: 'Clarity and focus',
    words: ['clarity', 'clear path', 'simple', 'simplif', 'simplicity', 'complex', 'confus', 'focus', 'priorit', 'noise$', 'সহজ', 'জটিল', 'স্পষ্ট', 'ফোকাস'],
    tags: ['clarity', 'maze', 'simplicity', 'complexity', 'path', 'focus', 'priorities', 'order'],
    weight: 0.9,
  },
  hidden: {
    label: 'Hidden costs and causes',
    words: ['hidden', 'hides$', 'root cause', 'beneath', 'under the surface', 'leak', 'drain', 'waste', 'margin', 'cash flow', 'cashflow', 'costs$', 'cost$', 'budget', 'losing money', 'audit', 'অপচয়', 'নষ্ট', 'খরচ', 'লুকিয়ে', 'ক্ষতি'],
    tags: ['hidden', 'causes', 'iceberg', 'leaks', 'cashflow', 'audit', 'budget', 'magnifying glass', 'insight'],
  },
  change: {
    label: 'Before and after',
    words: ['before and after', 'transform', 'instead of', 'used to$', 'switched', 'replaced', 'no longer', 'went from', 'turnaround', 'rebuilt', 'পরিবর্তন', 'আগে$', 'বদলে'],
    tags: ['transformation', 'before after', 'old vs new', 'bridge', 'contrast'],
  },
  decision: {
    label: 'Choices and trade-offs',
    words: ['decid', 'decision', 'choice', 'choose', 'trade-off', 'tradeoff', 'versus$', 'vs$', 'compare', 'strategy', 'strategic', 'সিদ্ধান্ত', 'কৌশল', 'বেছে'],
    tags: ['choice', 'crossroads', 'strategy', 'balance', 'comparison', 'tradeoff', 'priorities'],
  },
  team: {
    label: 'Teamwork',
    words: ['team$', 'teams$', 'teamwork', 'hire$', 'hiring', 'delegat', 'collaborat', 'culture', 'employee', 'staff$', 'colleague', 'silo', 'টিম', 'দল$', 'কর্মী', 'নিয়োগ'],
    tags: ['team', 'teamwork', 'delegation', 'collaboration', 'culture', 'community', 'people', 'silos', 'departments', 'harmony'],
    weight: 0.9,
  },
  trust: {
    label: 'Clients and trust',
    words: ['trust', 'relationship', 'partnership', 'loyal', 'retention', 'referral', 'onboard', 'handshake', 'বিশ্বাস', 'সম্পর্ক', 'গ্রাহক', 'ক্লায়েন্ট'],
    tags: ['trust', 'handshake', 'partnership', 'customers', 'community'],
    weight: 0.9,
  },
  leadership: {
    label: 'Leadership and lessons',
    words: ['leader', 'founder', 'lesson', 'unpopular opinion', 'my opinion', 'believe', 'mindset', 'patien', 'years in$', 'i learned', 'advice', 'wisdom', 'নেতৃত্ব', 'উদ্যোক্তা', 'শিক্ষা', 'অভিজ্ঞতা থেকে'],
    tags: ['quote', 'leadership', 'personal brand', 'quotation'],
  },
  growth: {
    label: 'Growth',
    words: ['grow$', 'grows$', 'growing', 'growth', 'scale$', 'scaling', 'compound', 'long-term', 'expand', 'leverage', 'progress', 'প্রবৃদ্ধি', 'বৃদ্ধি', 'উন্নতি'],
    tags: ['growth', 'scale', 'leverage', 'mastery', 'progression', 'sustainable'],
    weight: 0.9,
  },
  quality: {
    label: 'Craft and quality',
    words: ['quality', 'precision', 'precise', 'craft', 'attention to detail', 'standards$', 'tolerance', 'handmade', 'গুণমান', 'নিখুঁত'],
    tags: ['precision', 'craft', 'detail'],
  },
  risk: {
    label: 'Risk and prevention',
    words: ['risk', 'prevent', 'failure', 'fails$', 'alert', 'outage', 'downtime', 'breaks down', 'broke down', 'breakdown', 'domino', 'ripple', 'crisis', 'ঝুঁকি', 'প্রতিরোধ', 'সতর্ক'],
    tags: ['risk', 'prevention', 'intervention', 'domino', 'chain reaction'],
  },
  connected: {
    label: 'Connected systems',
    words: ['integrat', 'connected', 'connects', 'in sync$', 'ecosystem', 'network', 'one platform', 'single source', 'সংযুক্ত', 'নেটওয়ার্ক'],
    tags: ['connected', 'ecosystem', 'network'],
  },
  ideas: {
    label: 'Ideas and vision',
    words: ['idea$', 'ideas$', 'creativ', 'imagin', 'vision', 'innovat', 'brainstorm', 'invent', 'আইডিয়া', 'সৃজনশীল', 'স্বপ্ন'],
    tags: ['ideas', 'vision', 'sketch', 'dreamscape', 'opportunity'],
  },
  howto: {
    label: 'Step by step',
    words: ['steps$', 'step 1', 'how to$', "here's how", 'here is how', 'checklist', 'guide$', 'tips$', 'framework', 'playbook', 'roadmap', 'ধাপ', 'কীভাবে', 'কিভাবে', 'টিপস'],
    tags: ['checklist', '3 steps', 'roadmap', 'journey', 'tips', 'annotations', 'diagram'],
  },
  event: {
    label: 'Event',
    words: ['webinar', 'workshop', 'summit', 'conference', 'meetup', 'register$', 'registration', 'rsvp', 'join us$', 'seats$', 'ওয়েবিনার', 'ওয়ার্কশপ', 'কর্মশালা', 'রেজিস্ট্রেশন', 'রেজিস্টার'],
    tags: ['event', 'festival', 'workshop'],
  },
  launch: {
    label: 'Launch',
    words: ['launch', 'introducing', 'now available', 'announc', 'new release', 'just released', 'coming soon', 'early access', 'লঞ্চ', 'চালু করছি', 'নিয়ে এলাম', 'ঘোষণা'],
    tags: ['launch', 'product', 'limited edition'],
  },
  milestone: {
    label: 'Milestone',
    words: ['milestone', 'anniversary', 'celebrat', 'award', 'proud to$', 'we crossed', 'we reached', 'we hit$', 'certified', 'মাইলফলক', 'উদযাপন', 'পুরস্কার', 'বর্ষপূর্তি'],
    tags: ['milestone', 'celebration', 'award', 'badge'],
  },
  data: {
    label: 'Numbers and proof',
    words: ['percent', 'data shows', 'survey', 'benchmark', 'metric', 'statistic', 'study$', 'report$', 'results$', 'roi$', 'শতাংশ', 'জরিপ', 'পরিসংখ্যান', 'ফলাফল'],
    tags: ['metric', 'big number', 'infographic', 'percentage', 'data', 'ratio', 'two numbers'],
  },
  property: {
    label: 'Real estate',
    words: ['real estate', 'property', 'properties', 'tenant', 'landlord', 'realtor', 'housing', 'home buyer', 'homebuyer', 'listing', 'mortgage', 'apartment', 'brokerage', 'neighborhood', 'commercial building', 'রিয়েল এস্টেট', 'ফ্ল্যাট', 'জমি$', 'ভাড়াটিয়া', 'বাড়িওয়ালা', 'সম্পত্তি'],
    tags: ['real estate', 'real-estate', 'property', 'housing', 'buyers', 'listing', 'neighborhood', 'villa', 'city', 'urban', 'streetscape'],
  },
  construction: {
    label: 'Construction',
    words: ['construction', 'contractor', 'jobsite', 'job site', 'building site', 'renovat', 'architect', 'excavation', 'scaffold', 'concrete$', 'নির্মাণ', 'ঠিকাদার', 'স্থপতি'],
    tags: ['construction', 'renovation', 'cranes', 'architecture', 'blueprint', 'excavation', 'materials', 'change-orders', 'building'],
  },
} satisfies Record<string, Theme>;

type ThemeId = keyof typeof THEMES;
const ENTRIES = Object.entries(THEMES) as [ThemeId, Theme][];

const START = '(?<![\\p{L}\\p{M}\\p{N}])';
const END = '(?![\\p{L}\\p{M}\\p{N}])';
const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
/** Bengali has two ways to write some letters. */
const plain = (text: string) => text.normalize('NFC').toLowerCase().replace(/’/g, "'");
const PATTERNS = new Map(
  ENTRIES.map(([id, { words }]) => [
    id,
    new RegExp(`${START}(?:${words.map(word => (word.endsWith('$') ? escape(plain(word.slice(0, -1))) + END : escape(plain(word)))).join('|')})`, 'gu'),
  ])
);

/* Numbers */

const digits = (text: string) => text.replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));
const UNITS: Record<string, string> = { second: 'sec', sec: 'sec', minute: 'min', min: 'min', hour: 'hr', hr: 'hr', day: 'days', week: 'wks', month: 'mo' };

const STEP = /^(?:step\s*)?[\d০-৯]+[.):]\s+/i;
const BULLET = /^[-•*→✓✔✅]\s*/u;

export interface Duration {
  value: string;
  /** What takes this long, in the words of the post. */
  what: string;
}

export interface PostFacts {
  /** How much the post is about each theme, 0 to 1. */
  themes: Map<ThemeId, number>;
  /** Numbers that say something by themselves: 42%, 3x, 500+, $4M. */
  figures: string[];
  /** Two that differ, such as 90 minutes and 10 seconds. */
  durations: Duration[];
  listItems: string[];
  numbered: boolean;
  /** Offers one property, with its price or size. */
  listing: boolean;
  /** Someone else's words about the work. */
  testimonial: boolean;
}

export function readPost(title: string, text: string): PostFacts {
  const heading = plain(title);
  const all = `${heading}\n${plain(text)}`;
  const themes = new Map<ThemeId, number>();
  for (const [id, { weight = 1 }] of ENTRIES) {
    const pattern = PATTERNS.get(id)!;
    const found = new Set(all.match(pattern)).size + new Set(heading.match(pattern)).size;
    // The first mention says the most.
    if (found) themes.set(id, weight * (1 - 0.6 ** found));
  }

  const latin = digits(`${title}\n${text}`);
  const figures = [...new Set([...latin.matchAll(/(?<![\w.,])(?:[$€£৳]\s?\d[\d,.]*\d?\s?(?:[kKmMbB](?!\w))?|\d[\d,.]*\s?(?:%|percent(?!\w)|শতাংশ|[xX×](?!\w)|\+))/g)].map(([figure]) => figure.replace(/\s?(?:percent|শতাংশ)/, '%').replace(/\s/g, '')))];
  if (figures.length) themes.set('data', Math.max(themes.get('data') ?? 0, 0.7));

  const durations: Duration[] = [];
  for (const [, number, unit, rest] of latin.matchAll(/(?<![\w.,])(\d+(?:\.\d+)?)[\s-]?(second|sec|minute|min|hour|hr|day|week|month)s?(?!\w)([^.!?\n]*)/gi)) {
    const value = `${number} ${UNITS[unit.toLowerCase()]}`;
    const what = rest.replace(/^[\s,:;–—-]+/, '').trim();
    const known = durations.find(other => other.value === value);
    if (known) known.what = what || known.what;
    else durations.push({ value, what });
  }

  const lines = text.split('\n').map(line => line.trim());
  const steps = lines.filter(line => STEP.test(line));
  const items = steps.length >= 2 ? steps : lines.filter(line => BULLET.test(line));
  return {
    themes,
    figures,
    durations,
    listItems: items.map(line => line.replace(STEP, '').replace(BULLET, '').trim()),
    numbered: steps.length >= 2,
    listing: /for sale|for rent|sq\.? ?ft|square f|bedroom|just listed|বিক্রি হবে|ভাড়া হবে|স্কয়ার ফিট|বর্গফুট/i.test(plain(text)),
    testimonial: /[“"][^”"\n]{25,}[”"]/.test(text) && new RegExp(`${START}(?:client|customer|said|told|wrote|review|testimonial|গ্রাহক|ক্লায়েন্ট|বলেছেন|বললেন)`, 'u').test(all),
  };
}

/* Designs */

const has = (template: TemplateDefinition, ...tags: string[]) => template.tags.some(tag => tags.includes(tag.toLowerCase()));

/** Designs that make a claim only fit a post that makes it too. */
export function suitsPost(template: TemplateDefinition, facts: PostFacts): boolean {
  const { themes, figures, durations } = facts;
  if (has(template, 'testimonial')) return facts.testimonial;
  if (has(template, 'event', 'festival')) return themes.has('event');
  if (has(template, 'launch', 'limited edition')) return themes.has('launch');
  if (has(template, 'milestone', 'award', 'celebration')) return themes.has('milestone');
  if (has(template, 'checklist')) return facts.listItems.length >= 3;
  if (has(template, '3 steps')) return facts.numbered || themes.has('howto');
  if (has(template, 'listing')) return facts.listing;
  if (has(template, 'real estate', 'real-estate', 'property', 'construction', 'renovation')) return themes.has('property') || themes.has('construction');
  if (has(template, 'percentage')) return figures.some(figure => figure.endsWith('%'));
  if (has(template, 'two numbers')) return durations.length === 2 || figures.length === 2;
  if (has(template, 'infographic')) return figures.length >= 3;
  if (has(template, 'big number', 'giant stat')) return figures.length > 0;
  return true;
}

/** Which themes each design is about. Templates the user added are read by the same words as a post. */
const about = new WeakMap<TemplateDefinition, Map<ThemeId, number>>();
function themesOf(template: TemplateDefinition): Map<ThemeId, number> {
  let found = about.get(template);
  if (!found) {
    found = new Map();
    const tags = template.tags.map(plain);
    for (const [id, theme] of ENTRIES) {
      const pattern = PATTERNS.get(id)!;
      const matches = tags.filter(tag => theme.tags.includes(tag) || (template.custom && tag.search(pattern) >= 0)).length + (template.custom && plain(template.name).search(pattern) >= 0 ? 1 : 0);
      if (matches) found.set(id, Math.min(1.5, 0.75 + matches * 0.25));
    }
    about.set(template, found);
  }
  return found;
}

/** How well a design tells the story of the post, and the theme they share most. */
export function matchThemes(template: TemplateDefinition, facts: PostFacts): { score: number; label: string } {
  let score = 0;
  let best = 0;
  let label = '';
  for (const [id, match] of themesOf(template)) {
    const shared = match * (facts.themes.get(id) ?? 0);
    score += shared;
    if (shared > best) {
      best = shared;
      label = THEMES[id].label;
    }
  }
  // "90 minutes by hand, 10 seconds from a laptop" is the whole story of a post.
  if (has(template, 'two numbers') && (facts.themes.has('manual') || facts.themes.has('change'))) return { score: score + 2.5, label: 'Compares two numbers' };
  return { score, label };
}
