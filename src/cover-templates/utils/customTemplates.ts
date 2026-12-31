import { api } from "../../api";
import type { CustomTemplate } from "../../coverDesign";
import { setCustomTemplates } from "../templates/registry";
import type { TemplateDefinition } from "../templates/types";
import { readTemplateFile } from "./htmlTemplate";

/** One file that can't be read any more must not take the others along. */
function show(saved: CustomTemplate[]) {
  setCustomTemplates(
    saved.flatMap((file): TemplateDefinition[] => {
      try {
        return [readTemplateFile(file.html, file).template];
      } catch (error) {
        console.error(`The template "${file.name}" couldn't be read.`, error);
        return [];
      }
    }),
  );
}

let loading: Promise<void> | undefined;

/** Reads the user's own templates once; a failed try is repeated the next time. */
export function loadCustomTemplates(): Promise<void> {
  loading ??= api.listCustomTemplates().then(show);
  loading.catch(() => (loading = undefined));
  return loading;
}

export const addCustomTemplate = async (name: string, category: string, html: string) => show(await api.addCustomTemplate(name, category, html));
export const deleteCustomTemplate = async (id: string) => show(await api.deleteCustomTemplate(id));
