import DOMPurify from 'dompurify';
import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  FORMAT_ORDER,
  PHOTO_PRESETS,
  TEMPLATE_CATEGORIES,
  type EditableFieldSchema,
  type FieldGroup,
  type FieldType,
  type TemplateCategory,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
  type TemplateRenderProps,
} from '../templates/types';
import type { CustomTemplate } from '../../coverDesign';
import { isAppFont } from './fonts';

/**
 * Templates the user adds as an HTML file, see README.md for the format.
 *
 * The app has no content security policy and its pages can call the backend,
 * so nothing from such a file may run, load from the internet, or reach
 * outside its own box. The markup goes through DOMPurify; the CSS is read by
 * the browser and written again with every selector limited to the box.
 */

export const MAX_TEMPLATE_BYTES = 8 * 1024 * 1024;

const PLACEHOLDER = /\{\{\s*([\w-]+)\s*\}\}/g;
/** Pictures a field can hold: the same kinds the app can save, and the ones that ship with it. */
const PICTURE = /^(?:data:image\/(?:png|jpeg|webp|gif);base64,[a-z\d+/=\s]+|\/photos[\w-]*\/[\w.-]+)$/i;
/** Pictures the design itself can hold. An SVG used as a picture can't run scripts. */
const OWN_PICTURE = /^(?:data:image\/(?:png|jpeg|webp|gif|svg\+xml)[;,]|\/photos[\w-]*\/[\w.-]+$)/i;

const TYPES: Record<FieldType, FieldGroup> = {
  text: 'content',
  textarea: 'content',
  stat: 'metrics',
  image: 'media',
  color: 'style',
  toggle: 'style',
  select: 'style',
};
const GROUPS: FieldGroup[] = ['content', 'metrics', 'author', 'media', 'style'];
const MAX_LENGTH: Partial<Record<FieldType, number>> = { text: 60, textarea: 160, stat: 12 };

interface Design {
  markup: DocumentFragment;
  css: string;
  fields: EditableFieldSchema[];
}

export interface TemplateFile {
  template: TemplateDefinition;
  /** What was left out or looks like a mistake, in words for the user. */
  notes: string[];
}

/* Reading the file */

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value);
const textOf = (value: unknown) => (typeof value === 'string' ? value.trim() : typeof value === 'number' || typeof value === 'boolean' ? String(value) : '');

function readSettings(doc: Document): Json {
  const script = doc.querySelector('script#template');
  if (!script) throw new Error('The file has no <script type="application/json" id="template"> block. Download the sample to see how it looks.');
  let settings: unknown;
  try {
    settings = JSON.parse(script.textContent ?? '');
  } catch (error) {
    throw new Error(`The JSON in the "template" block can't be read: ${(error as Error).message}`);
  }
  if (!isObject(settings)) throw new Error('The JSON in the "template" block must be an object: { "name": …, "fields": … }.');
  return settings;
}

function readField(raw: unknown, index: number, content: TemplateContent): EditableFieldSchema {
  if (!isObject(raw)) throw new Error(`Field ${index + 1} must be an object.`);
  const key = textOf(raw.key);
  if (!/^[a-z][\w-]*$/i.test(key)) throw new Error(`Field ${index + 1} needs a "key" of letters, digits, - and _ that starts with a letter.`);
  if (key in content) throw new Error(`Two fields have the key "${key}".`);
  const type = (textOf(raw.type) || 'text') as FieldType;
  if (!Object.keys(TYPES).includes(type)) throw new Error(`Field "${key}" has the unknown type "${type}". Use ${Object.keys(TYPES).join(', ')}.`);
  const group = (textOf(raw.group) || TYPES[type]) as FieldGroup;
  if (!GROUPS.includes(group)) throw new Error(`Field "${key}" has the unknown group "${group}". Use ${GROUPS.join(', ')}.`);

  const field: EditableFieldSchema = { key, type, group, label: textOf(raw.label) || key };
  const sample = textOf(raw.default);
  if (MAX_LENGTH[type]) {
    const limit = Number(raw.maxLength ?? MAX_LENGTH[type]);
    if (!Number.isInteger(limit) || limit < 1) throw new Error(`"maxLength" of field "${key}" must be a whole number above 0.`);
    if (sample.length > limit) throw new Error(`The default of field "${key}" has ${sample.length} characters, more than its "maxLength" of ${limit}.`);
    field.maxLength = limit;
  }
  if (type === 'image') {
    if (sample && !PICTURE.test(sample)) throw new Error(`The default of field "${key}" must be a PNG, JPG, WebP or GIF as a base64 data: URL, one of the app's own /photos/, or empty.`);
    field.imagePresets = PHOTO_PRESETS;
  }
  if (type === 'color') {
    if (!/^#[\da-f]{6}$/i.test(sample)) throw new Error(`The default of field "${key}" must be a color like "#2563eb".`);
    const swatches = Array.isArray(raw.swatches) ? raw.swatches.map(textOf).filter(color => /^#[\da-f]{6}$/i.test(color)) : [];
    field.swatches = [...new Set([sample, ...swatches])];
  }
  if (type === 'select') {
    const options = (Array.isArray(raw.options) ? raw.options : []).map(option =>
      isObject(option) ? { value: textOf(option.value), label: textOf(option.label) || textOf(option.value) } : { value: textOf(option), label: textOf(option) }
    );
    if (!options.length) throw new Error(`Field "${key}" needs "options".`);
    if (!options.some(option => option.value === sample)) throw new Error(`The default of field "${key}" must be one of its options.`);
    field.options = options;
  }
  content[key] = type === 'toggle' ? String(sample !== 'false' && sample !== '') : sample;
  return field;
}

/** Everything a name can be used in: texts, attributes and CSS. */
function usedKeys(design: Design): Set<string> {
  const used = new Set<string>();
  const collect = (text: string) => {
    for (const [, key] of text.matchAll(PLACEHOLDER)) used.add(key);
  };
  collect(design.css);
  collect(design.markup.textContent ?? '');
  for (const el of design.markup.querySelectorAll('*')) {
    for (const { name, value } of el.attributes) name === 'data-if' ? used.add(value.trim()) : collect(value);
  }
  return used;
}

/** Reads a template file. Throws an error that says what to fix. */
export function readTemplateFile(html: string, saved?: Pick<CustomTemplate, 'id' | 'name' | 'category' | 'industries' | 'styles'>): TemplateFile {
  const notes = new Set<string>();
  // Neither runs nor loads anything.
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const settings = readSettings(doc);

  const formats = Array.isArray(settings.formats) ? settings.formats.map(textOf) : ['square'];
  const unknownFormat = formats.find(format => !FORMAT_ORDER.includes(format as TemplateFormat));
  if (unknownFormat !== undefined || !formats.length) throw new Error(`"formats" must list one or more of ${FORMAT_ORDER.join(', ')}${unknownFormat ? `, not "${unknownFormat}"` : ''}.`);
  const supportedFormats = FORMAT_ORDER.filter(format => formats.includes(format));

  const content: TemplateContent = Object.create(null);
  if (settings.fields !== undefined && !Array.isArray(settings.fields)) throw new Error('"fields" must be a list.');
  const fields = ((settings.fields as unknown[] | undefined) ?? []).map((field, index) => readField(field, index, content));

  const styles = [...doc.querySelectorAll('style')];
  const css = styles.map(style => style.textContent ?? '').join('\n');
  for (const style of styles) style.remove();
  // The preview shows the file in a browser, where nothing else puts the values in.
  for (const block of doc.querySelectorAll('script#template, script#preview')) block.remove();
  if (doc.querySelector('script')) notes.add('Scripts were left out. Templates are still pictures.');
  if (doc.querySelector('link')) notes.add('Linked style sheets and fonts were left out. Put the CSS in a <style> block and use the fonts of the app.');

  const markup = DOMPurify.sanitize(doc.body.innerHTML, {
    RETURN_DOM_FRAGMENT: true,
    // Nothing to press, play or fill in. A name could replace a property of the page.
    FORBID_TAGS: ['form', 'input', 'button', 'select', 'textarea', 'option', 'audio', 'video', 'source', 'track', 'picture', 'dialog', 'style'],
    FORBID_ATTR: ['name', 'srcset', 'poster', 'background', 'action', 'popover', 'popovertarget', 'contenteditable', 'tabindex', 'autofocus'],
    // Takes ids such as "title" away. They are harmless without names.
    SANITIZE_DOM: false,
  });
  if (!markup?.querySelector('*')) throw new Error('The file has no design: add HTML below the "template" block.');

  const design: Design = { markup, css: compactCss(css, markup, supportedFormats), fields };
  const used = usedKeys(design);
  const missing = [...used].filter(key => !(key in content));
  if (missing.length) throw new Error(`The design uses ${missing.map(key => `{{${key}}}`).join(', ')}, but "fields" doesn't have ${missing.length > 1 ? 'them' : 'it'}.`);
  const unused = fields.filter(field => !used.has(field.key));
  if (unused.length) notes.add(`Not used in the design: ${unused.map(field => field.key).join(', ')}.`);
  fill(design, content, '.check', notes);

  const category = saved?.category ?? textOf(settings.category);
  const known = TEMPLATE_CATEGORIES.includes(category as TemplateCategory);
  if (category && !known) notes.add(`The category "${category}" doesn't exist. Check the style.`);

  return {
    notes: [...notes],
    template: {
      id: saved?.id ?? 'custom-new',
      name: saved?.name ?? textOf(settings.name).slice(0, 48),
      category: known ? (category as TemplateCategory) : 'Minimal typography',
      tags: Array.isArray(settings.tags) ? settings.tags.map(textOf).filter(Boolean) : [],
      supportedFormats,
      defaultFormat: formats[0] as TemplateFormat,
      defaultContent: content,
      fields,
      component: props => <HtmlArt design={design} {...props} />,
      custom: true,
      industries: saved?.industries ?? undefined,
      styles: saved?.styles ?? undefined,
    },
  };
}

/**
 * Tools that export a page often add a whole CSS framework. Only what the
 * design uses is kept: it is read again for every picture that is drawn.
 */
function compactCss(css: string, markup: DocumentFragment, formats: TemplateFormat[]): string {
  const open = [...markup.querySelectorAll('*')].some(el => [...el.attributes].some(({ name, value }) => name !== 'style' && name !== 'src' && name !== 'alt' && value.includes('{{')));
  // Which rules apply then depends on the values.
  if (css.includes('{{') || open) return css;

  const root = markup.ownerDocument.createElement('div');
  root.className = 'root';
  root.append(markup.cloneNode(true));
  const applies = (selectors: string) =>
    splitSelectors(selectors).some(selector => {
      // Parts of an element, and places that change when a data-if element goes, count as a match.
      if (/[+~]/.test(selector)) return true;
      const plain = scopeSelector(selector.replace(/(?<!\\):{1,2}(?!:|is\b|where\b|root\b|hover\b|focus|active\b|disabled\b)[\w-]+(\([^()]*\))?/g, ''), '.root').trim();
      return formats.some(format => {
        root.setAttribute('data-format', format);
        try {
          return root.matches(plain) || root.querySelector(`:scope ${plain.replace(/^\.root\s+/, '')}`) !== null || root.querySelector(plain) !== null;
        } catch {
          return true;
        }
      });
    });

  const keep = (rules: CSSRuleList): string => {
    let kept = '';
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) kept += applies(rule.selectorText) ? `${rule.cssText}\n` : '';
      else if (rule instanceof CSSLayerBlockRule) kept += keep(rule.cssRules);
      else if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule || rule instanceof CSSContainerRule) {
        const inner = keep(rule.cssRules);
        if (inner) kept += `${prelude(rule)}{ ${inner} }\n`;
      } else if (!(rule instanceof CSSLayerStatementRule)) kept += `${rule.cssText}\n`;
    }
    return kept;
  };
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css.replace(/@import[^;]*;/gi, ''));
  const imports = /@import/i.test(css) ? '@import "left-out";\n' : ''; // still worth a note
  return imports + keep(sheet.cssRules);
}

/** "@supports (display: grid) " */
const prelude = (rule: CSSRule) => rule.cssText.slice(0, rule.cssText.indexOf('{'));

/* Filling it in */

const EXTERNAL = "Links to pictures or fonts on the internet were left out. Put pictures in the file as data: URLs.";

/** Keeps only pictures that are part of the file or the app. `ids` maps the ids of gradients, filters and the like. */
function cleanUrls(css: string, notes: Set<string>, ids: Map<string, string>): string {
  return css.replace(/url\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^)]*))\s*\)/gi, (_, double, single, bare) => {
    const url = String(double ?? single ?? bare ?? '').trim();
    if (url.startsWith('#')) return `url("#${ids.get(url.slice(1)) ?? url.slice(1).replace(/[^\w-]/g, '')}")`;
    if (OWN_PICTURE.test(url)) return `url("${url.replace(/["\n]/g, encodeURIComponent)}")`;
    if (url) notes.add(EXTERNAL);
    return 'none';
  });
}

/** Declarations as the browser read them, without anything that loads from elsewhere. */
function cleanDeclarations(css: string, notes: Set<string>, ids: Map<string, string>): string {
  const cleaned = cleanUrls(css, notes, ids);
  // Other ways to load a file, and escapes that could hide one inside a variable.
  const bare = cleaned.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '');
  if (!/image-set\(|\bsrc\(|\\/i.test(bare)) return cleaned;
  notes.add(EXTERNAL);
  return '';
}

/** Splits "a, :is(b, c)" at its outer commas. */
function splitSelectors(selectors: string): string[] {
  const parts = [''];
  let depth = 0;
  let quote = '';
  for (let i = 0; i < selectors.length; i++) {
    const char = selectors[i];
    if (char === '\\') {
      parts[parts.length - 1] += char + (selectors[++i] ?? '');
      continue;
    }
    if (quote) quote = char === quote ? '' : quote;
    else if (char === '"' || char === "'") quote = char;
    else if (char === '(' || char === '[') depth++;
    else if (char === ')' || char === ']') depth--;
    else if (char === ',' && !depth) {
      parts.push('');
      continue;
    }
    parts[parts.length - 1] += char;
  }
  return parts.map(part => part.trim());
}

/** The box stands in for the page: html, body and :root mean the box itself, and so does [data-format]. */
function scopeSelector(selector: string, scope: string): string {
  const own = selector.replace(/^(?::root|html)(?![\w-])[\s>]*(?=body(?![\w-]))/i, '');
  const page = /^(?::root|html|body)(?![\w-])/i.exec(own);
  if (page) return scope + own.slice(page[0].length);
  return own.startsWith('[data-format') ? scope + own : `${scope} ${own}`;
}

const MEDIA_NOTE = '@media rules were left out: they look at the window, not at the picture. Use [data-format="landscape"] and the like.';
/** Nobody points at a picture, so these are left out without a word. */
const isHover = (rule: CSSMediaRule) => /hover|pointer/.test(rule.conditionText);

/** What is inside a style rule: @supports with more declarations is common, the rest isn't supported. */
function nestedRules(rules: CSSRuleList, selector: string, notes: Set<string>, ids: Map<string, string>): string {
  let css = '';
  for (const rule of rules) {
    const own = 'style' in rule && (!('selectorText' in rule) || rule.selectorText === '&');
    if (own) css += `${selector} { ${cleanDeclarations((rule as CSSStyleRule).style.cssText, notes, ids)} }\n`;
    else if (rule instanceof CSSSupportsRule) css += `${prelude(rule)}{ ${nestedRules(rule.cssRules, selector, notes, ids)} }\n`;
    else if (rule instanceof CSSMediaRule) {
      if (!isHover(rule)) notes.add(MEDIA_NOTE);
    } else notes.add('Nested CSS rules were left out. Write each selector in full.');
  }
  return css;
}

function scopeRules(rules: CSSRuleList, scope: string, notes: Set<string>, ids: Map<string, string>): string {
  let css = '';
  for (const rule of rules) {
    if (rule instanceof CSSStyleRule) {
      const selector = splitSelectors(rule.selectorText).map(part => scopeSelector(part, scope)).join(', ');
      css += `${selector} { ${cleanDeclarations(rule.style.cssText, notes, ids)} }\n`;
      if (!['', 'none'].includes(rule.style.getPropertyValue('animation-name')) || rule.style.getPropertyValue('animation').includes('var(')) notes.add('Animations were left out. Templates are still pictures.');
      if (rule.cssRules?.length) css += nestedRules(rule.cssRules, selector, notes, ids);
    } else if (rule instanceof CSSSupportsRule || rule instanceof CSSContainerRule) {
      css += `${prelude(rule)}{ ${scopeRules(rule.cssRules, scope, notes, ids)} }\n`;
    } else if (rule instanceof CSSLayerBlockRule) {
      css += scopeRules(rule.cssRules, scope, notes, ids);
    } else if (rule instanceof CSSMediaRule) {
      if (!isHover(rule)) notes.add(MEDIA_NOTE);
    } else if (rule instanceof CSSFontFaceRule) {
      const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      if (!isAppFont(family)) notes.add(`The font "${family}" isn't part of the app, so another one is shown.`);
    } else if (rule instanceof CSSPropertyRule) {
      // Can't be limited to the box, but its starting value can. Tailwind counts on these.
      if (rule.initialValue) css = `${rule.inherits ? scope : `${scope}, ${scope} :where(*)`} { ${cleanDeclarations(`${rule.name}: ${rule.initialValue};`, notes, ids)} }\n${css}`;
    }
  }
  return css;
}

/**
 * The app's own styles stop at the box, so a file looks as it does in a browser.
 * SVGs and pictures keep the rest: "all" would also undo attributes such as fill and width.
 */
const baseCss = (scope: string) => `
${scope} { font: 16px/normal "Inter", sans-serif; color: #000; }
${scope} :where(:not(svg, svg *, img)) { all: revert; }
${scope} :where(svg, svg *, img) { position: revert; inset: revert; z-index: revert; float: revert; margin: revert; padding: revert; border: revert; border-radius: revert; background: revert; box-shadow: revert; outline: revert; }
`;

/** Puts the values in, as nodes and as CSS that only reaches inside `scope`. */
function fill(design: Design, content: TemplateContent, scope: string, notes = new Set<string>()): { nodes: DocumentFragment; css: string } {
  const types = new Map(design.fields.map(field => [field.key, field.type]));
  const valueOf = (key: string) => {
    const value = content[key] ?? '';
    const type = types.get(key);
    if (type === 'color') return CSS.supports('color', value) && !/[;{}]/.test(value) ? value : 'transparent';
    if (type === 'image') return PICTURE.test(value) ? value.replace(/\s/g, '') : '';
    return value;
  };
  const insert = (text: string) => text.replace(PLACEHOLDER, (_, key) => valueOf(key));
  // A text could end the declaration it is in.
  const insertCss = (text: string) =>
    text.replace(PLACEHOLDER, (_, key) => {
      const type = types.get(key);
      return type === 'color' || type === 'image' ? valueOf(key) : valueOf(key).replace(/[^\p{L}\p{M}\p{N} .,%#+_-]/gu, '');
    });

  // Still in the document that loads nothing.
  const nodes = design.markup.cloneNode(true) as DocumentFragment;
  for (const el of nodes.querySelectorAll('[data-if]')) {
    const value = valueOf(el.getAttribute('data-if')!.trim()).trim();
    if (!value || value === 'false') el.remove();
  }

  // The same template can be on screen twice, in other colors: each needs gradients of its own.
  const ids = new Map<string, string>();
  const prefix = scope.replace(/\W/g, '');
  const refer = (text: string) => {
    for (const [, id] of text.matchAll(/url\(\s*["']?#([\w-]+)/g)) ids.set(id, `${prefix}-${id}`);
  };
  refer(design.css);
  for (const el of nodes.querySelectorAll('*')) {
    for (const { name, value } of el.attributes) {
      if (/(^|:)href$/.test(name) && value.startsWith('#')) ids.set(value.slice(1), `${prefix}-${value.slice(1)}`);
      else refer(value);
    }
  }

  const walker = nodes.ownerDocument.createTreeWalker(nodes, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    if (text.data.includes('{{')) text.data = insert(text.data);
  }
  for (const el of nodes.querySelectorAll<HTMLElement | SVGElement>('*')) {
    for (const { name, value } of [...el.attributes]) {
      if (name === 'style') {
        el.setAttribute(name, insertCss(value));
        el.setAttribute(name, cleanDeclarations(el.style.cssText, notes, ids));
      } else if (name === 'id') {
        if (ids.has(value)) el.id = ids.get(value)!;
      } else if (name === 'src' || /(^|:)href$/.test(name)) {
        const url = insert(value).trim();
        if (url.startsWith('#')) el.setAttribute(name, `#${ids.get(url.slice(1)) ?? url.slice(1)}`);
        else if (OWN_PICTURE.test(url)) el.setAttribute(name, url);
        else {
          if (url && el.localName !== 'a') notes.add(EXTERNAL);
          el.removeAttribute(name);
        }
      } else {
        const filled = insert(value);
        // Such as fill="url(#gradient)". Escapes have no use there.
        const next = /url\s*\(|\\/i.test(filled) && el instanceof SVGElement ? cleanUrls(filled.replace(/\\/g, ''), notes, ids) : filled;
        if (next !== value) el.setAttribute(name, next);
      }
    }
    // Without a picture there would be a broken one.
    if (el.localName === 'img' && !el.hasAttribute('src')) el.remove();
  }

  if (/@import/i.test(design.css)) notes.add('@import was left out. Put the CSS in the file and use the fonts of the app.');
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(insertCss(design.css.replace(/@import[^;]*;/gi, '')));
  return { nodes, css: baseCss(scope) + scopeRules(sheet.cssRules, scope, notes, ids) };
}

let boxes = 0;

const HtmlArt: React.FC<TemplateRenderProps & { design: Design }> = ({ design, format, width, height, content }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [box] = useState(() => `custom-box-${++boxes}`);

  useLayoutEffect(() => {
    // Three times, to win over every style of the app.
    const { nodes, css } = fill(design, content, `.${box}.${box}.${box}`);
    ref.current!.replaceChildren(nodes);
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(other => other !== sheet);
    };
  }, [design, content, box, format, width, height]);

  // "contain" also keeps elements with position: fixed inside.
  return (
    <div
      ref={ref}
      className={box}
      data-format={format}
      style={{ position: 'relative', width, height, minWidth: 0, maxWidth: 'none', margin: 0, overflow: 'hidden', contain: 'layout paint', pointerEvents: 'none', boxSizing: 'border-box' }}
    />
  );
};
