import { ref } from "vue";
import { api, type CliStatus } from "./api";
import type { AnimatedOutputFormat, TemplateContent, TemplateFormat } from "./cover-templates/templates/types";

/**
 * What a cover was made from: a template with its own texts, pictures and
 * colours. Saved with the idea. This file stays light: the templates
 * themselves (src/cover-templates) are only loaded where they are shown.
 */
export interface CoverDesign {
  templateId: string;
  templateName: string;
  format: TemplateFormat;
  /** Moving templates can be posted as a GIF or one still frame, and as a video in a story or reel. */
  outputFormat: AnimatedOutputFormat;
  content: TemplateContent;
}

/** A design kept for reuse, with the user's own changes. */
export interface SavedCoverTemplate {
  id: string;
  name: string;
  design: CoverDesign;
  createdAt: number;
  updatedAt: number;
}

/** A template the user added as an HTML file. */
export interface CustomTemplate {
  id: string;
  name: string;
  category: string;
  html: string;
  createdAt: number;
  /** The filters it is found under; null when it was added before they could be picked. */
  industries: string[] | null;
  styles: string[] | null;
}

/** Version 0.16.0 saved another kind of design, which can't be opened any more. */
export const isCoverDesign = (value: unknown): value is CoverDesign =>
  typeof value === "object" && value !== null && "templateId" in value && "content" in value;

/** The signed-in person, shown where a template has an author. */
export const authorName = ref("");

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
