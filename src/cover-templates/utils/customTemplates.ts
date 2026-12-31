import { api } from "../../api";
import { setCustomTemplates } from "../templates/registry";
import type { TemplateDefinition } from "../templates/types";
import { readTemplateFile } from "./htmlTemplate";

/** Newest first. The files can be a few MB each, so they are read once and not again after every change. */
let custom: TemplateDefinition[] = [];

function show(templates: TemplateDefinition[]) {
  custom = templates;
  setCustomTemplates(custom);
}

let loading: Promise<void> | undefined;

/** Reads the user's own templates once; a failed try is repeated the next time. */
export function loadCustomTemplates(): Promise<void> {
  loading ??= api.listCustomTemplates().then((files) =>
    show(
      files.flatMap((file) => {
        try {
          return [readTemplateFile(file.html, file).template];
        } catch (error) {
          // One file that can't be read any more must not take the others along.
          console.error(`The template "${file.name}" couldn't be read.`, error);
          return [];
        }
      }),
    ),
  );
  loading.catch(() => (loading = undefined));
  return loading;
}

export async function addCustomTemplate(template: Parameters<typeof api.addCustomTemplate>[0]) {
  const id = await api.addCustomTemplate(template);
  show([readTemplateFile(template.html, { ...template, id }).template, ...custom]);
}

export async function deleteCustomTemplate(id: string) {
  await api.deleteCustomTemplate(id);
  show(custom.filter((template) => template.id !== id));
}
