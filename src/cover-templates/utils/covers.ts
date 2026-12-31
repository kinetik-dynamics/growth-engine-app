import { api, errorMessage, type CoverField, type CoverPost, type Idea } from "../../api";
import { isCoverDesign, type CoverDesign, type SavedCoverTemplate } from "../../coverDesign";
import { getTemplateById } from "../templates/registry";
import type { TemplateContent, TemplateDefinition } from "../templates/types";
import { loadCustomTemplates } from "./customTemplates";
import { matchDefaultCasing } from "./recommendTemplates";
import { renderCover } from "./renderCover";

/* Texts */

/** The words that change with every post. Names, pictures and colours stay as they are. */
const aiFields = (template: TemplateDefinition) =>
  template.fields.filter(
    (field) =>
      ["text", "textarea", "stat"].includes(field.type) &&
      field.group !== "author" &&
      // Blank in the design means the artwork is meant to have no text there.
      (template.defaultContent[field.key] ?? "").trim() !== "",
  );

export const hasAiFields = (template: TemplateDefinition) => aiFields(template).length > 0;

/** A bit more than the sample at most: the layouts cut off what doesn't fit. */
const maxChars = (field: TemplateDefinition["fields"][number], sample: string) =>
  Math.min(field.maxLength ?? 60, Math.max(field.type === "stat" ? 6 : 16, Math.ceil(sample.length * 1.25)));

const promptFields = (template: TemplateDefinition): CoverField[] =>
  aiFields(template).map((field) => ({
    id: field.key,
    kind: field.type === "stat" ? "number with its unit" : field.type === "textarea" ? "text" : "short text",
    hint: `${field.label}. Match only the tone and length of this sample, never its content: "${template.defaultContent[field.key].replace(/\s+/g, " ")}"`,
    maxChars: maxChars(field, template.defaultContent[field.key]),
  }));

/** Cuts between words where it can: agents don't always keep to the limit. */
function shorten(text: string, limit = Infinity): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit + 1);
  return cut.slice(0, cut.search(/\s\S*$/) > limit / 2 ? cut.search(/\s\S*$/) : limit).trim();
}

/** Fields the agent left out become blank: a sample text must never end up in a real post. */
function readTexts(template: TemplateDefinition, texts: Record<string, string>): TemplateContent {
  return Object.fromEntries(
    aiFields(template).map((field) => {
      const text = shorten((texts[field.key] ?? "").trim(), field.maxLength);
      return [field.key, matchDefaultCasing(text, template.defaultContent[field.key])];
    }),
  );
}

export async function writeTexts(template: TemplateDefinition, post: CoverPost, provider: string): Promise<TemplateContent> {
  const [written] = await api.writeCoverTexts(provider, promptFields(template), [post]);
  if (!written) throw new Error("The AI agent didn't write any text for this post. Try again.");
  return readTexts(template, written.texts);
}

/** The person's own name instead of the sample people in the designs. */
export function withAuthor(template: TemplateDefinition, content: TemplateContent, authorName: string): TemplateContent {
  const filled = { ...content };
  for (const field of template.fields) {
    if (field.group !== "author" || field.type === "image") continue;
    if (filled[field.key] !== template.defaultContent[field.key]) continue; // the user's own
    const name = field.key === "clientName" ? "" : authorName;
    filled[field.key] = matchDefaultCasing(name, template.defaultContent[field.key]).slice(0, field.maxLength);
  }
  return filled;
}

/* Pictures: kept as files next to the database, so a design stays small */

const ASSET = "asset:";
const files = new Map<string, Promise<string>>();
const pictures = new Map<string, Promise<string | null>>();

/** The design as it is saved: added pictures become references to files. */
async function pack(design: CoverDesign): Promise<CoverDesign> {
  const content = { ...design.content };
  for (const [key, value] of Object.entries(content)) {
    if (!value.startsWith("data:")) continue;
    let saving = files.get(value);
    if (!saving) {
      saving = api.addTemplateAsset(value);
      files.set(value, saving);
      saving.catch(() => files.delete(value));
    }
    content[key] = ASSET + (await saving);
  }
  return { ...design, content };
}

/** The design ready to show and edit. A picture that is gone falls back to the template's own. */
export async function unpack(design: CoverDesign): Promise<CoverDesign> {
  const content = { ...design.content };
  await Promise.all(
    Object.entries(content).map(async ([key, value]) => {
      if (!value.startsWith(ASSET)) return;
      const file = value.slice(ASSET.length);
      if (!pictures.has(file)) {
        const loading = api.templateAsset(file).catch(() => null);
        pictures.set(file, loading);
      }
      const picture = await pictures.get(file)!;
      if (picture) files.set(picture, Promise.resolve(file));
      content[key] = picture ?? getTemplateById(design.templateId)?.defaultContent[key] ?? "";
    }),
  );
  return { ...design, content };
}

/* Templates saved for reuse */

const readSaved = (templates: SavedCoverTemplate[]) =>
  Promise.all(
    templates
      .filter(({ design }) => isCoverDesign(design) && getTemplateById(design.templateId))
      .reverse()
      .map(async (template) => ({ ...template, design: await unpack(template.design) })),
  );

export async function loadSaved() {
  await loadCustomTemplates(); // designs made from them are left out otherwise
  return readSaved(await api.listCoverTemplates());
}
export const saveTemplate = async (id: string | null, name: string, design: CoverDesign) => readSaved(await api.saveCoverTemplate(id, name, await pack(design)));
export const deleteTemplate = async (id: string) => readSaved(await api.deleteCoverTemplate(id));

/* Covers */

export async function saveCover(ideaId: string, channelId: string | null, image: string, design: CoverDesign): Promise<Idea> {
  return api.setDesignedImage(ideaId, channelId, image, await pack(design));
}

const BATCH = 5;

export interface CoverRun {
  posts: CoverPost[];
  design: CoverDesign;
  authorName: string;
  provider: string;
  onSaved: (idea: Idea) => void;
  onProgress: (done: number) => void;
  stopped: () => boolean;
}

/** Makes a cover for every post, a few per prompt. One that fails doesn't stop the others. */
export async function makeCovers({ posts, design, authorName, provider, onSaved, onProgress, stopped }: CoverRun): Promise<{ made: number; problem: string }> {
  await loadCustomTemplates().catch(() => {});
  const template = getTemplateById(design.templateId);
  if (!template) return { made: 0, problem: "This template is no longer part of the app. Pick another one." };
  const fields = promptFields(template);
  const base = withAuthor(template, (await unpack(design)).content, authorName);
  let made = 0;
  let problem = "";
  for (let start = 0; start < posts.length && !stopped(); start += BATCH) {
    const batch = posts.slice(start, start + BATCH);
    try {
      const written = fields.length ? await api.writeCoverTexts(provider, fields, batch) : batch.map((post) => ({ id: post.id, texts: {} }));
      for (const { id, texts } of written) {
        if (stopped()) break;
        const filled = { ...design, content: { ...base, ...readTexts(template, texts) } };
        onSaved(await saveCover(id, null, await renderCover(filled), filled));
        onProgress(++made);
      }
      if (written.length < batch.length) problem ||= "The AI agent skipped some posts.";
    } catch (caught) {
      if (!stopped()) problem ||= errorMessage(caught);
    }
  }
  return { made, problem };
}
