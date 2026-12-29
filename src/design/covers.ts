import { ref } from "vue";
import { api, errorMessage, type CliStatus, type CoverField, type CoverPost, type Idea } from "../api";
import { aiTexts, fillTexts, type Design } from "./model";
import { exportDesign } from "./render";
import { STARTERS } from "./starters";

export const loadTemplates = () => api.seedCoverTemplates(STARTERS);

/* The AI agent that writes the texts: the last one picked here */
const AGENT_KEY = "cover-agent";
const agents = ref<CliStatus[] | null>(null);

export async function loadAgents(): Promise<{ installed: CliStatus[]; picked: string }> {
  agents.value ??= await api.detectClis();
  const installed = agents.value.filter((agent) => agent.installed);
  const last = localStorage.getItem(AGENT_KEY);
  return { installed, picked: installed.find((agent) => agent.id === last)?.id ?? installed[0]?.id ?? "" };
}

export const rememberAgent = (id: string) => localStorage.setItem(AGENT_KEY, id);

const fieldsOf = (design: Design): CoverField[] =>
  aiTexts(design).map((node) => ({ id: node.id, kind: node.type, hint: node.hint, maxChars: node.maxChars }));

/** Has the agent write the template's texts for one post. */
export async function writeDesign(template: Design, post: CoverPost, provider: string): Promise<Design> {
  const fields = fieldsOf(template);
  if (!fields.length) return fillTexts(template, {});
  const [written] = await api.writeCoverTexts(provider, fields, [post]);
  if (!written) throw new Error("The AI agent didn't write any text for this post. Try again.");
  return fillTexts(template, written.texts);
}

/** The template to fill in by hand: the post's title goes in the first text. */
export function startDesign(template: Design, post: CoverPost): Design {
  const [first] = aiTexts(template);
  return fillTexts(template, first ? { [first.id]: post.title } : {});
}

export async function saveCover(ideaId: string, channelId: string | null, design: Design): Promise<Idea> {
  return api.setDesignedImage(ideaId, channelId, await exportDesign(design), design);
}

const BATCH = 5;

export interface CoverRun {
  posts: CoverPost[];
  design: Design;
  provider: string;
  onSaved: (idea: Idea) => void;
  onProgress: (done: number) => void;
  stopped: () => boolean;
}

/** Makes a cover for every post, a few per prompt. One that fails doesn't stop the others. */
export async function makeCovers({ posts, design, provider, onSaved, onProgress, stopped }: CoverRun): Promise<{ made: number; problem: string }> {
  const fields = fieldsOf(design);
  let made = 0;
  let problem = "";
  for (let start = 0; start < posts.length && !stopped(); start += BATCH) {
    const batch = posts.slice(start, start + BATCH);
    try {
      const written = fields.length ? await api.writeCoverTexts(provider, fields, batch) : batch.map((post) => ({ id: post.id, texts: {} }));
      for (const { id, texts } of written) {
        if (stopped()) break;
        onSaved(await saveCover(id, null, fillTexts(design, texts)));
        onProgress(++made);
      }
      if (written.length < batch.length) problem ||= "The AI agent skipped some posts.";
    } catch (caught) {
      if (!stopped()) problem ||= errorMessage(caught);
    }
  }
  return { made, problem };
}
