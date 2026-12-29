import interUrl from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import playfairUrl from "@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2?url";
import poppins400 from "@fontsource/poppins/files/poppins-latin-400-normal.woff2?url";
import poppins600 from "@fontsource/poppins/files/poppins-latin-600-normal.woff2?url";
import poppins700 from "@fontsource/poppins/files/poppins-latin-700-normal.woff2?url";
import poppins800 from "@fontsource/poppins/files/poppins-latin-800-normal.woff2?url";
import hind400 from "@fontsource/hind-siliguri/files/hind-siliguri-latin-400-normal.woff2?url";
import hind600 from "@fontsource/hind-siliguri/files/hind-siliguri-latin-600-normal.woff2?url";
import hind700 from "@fontsource/hind-siliguri/files/hind-siliguri-latin-700-normal.woff2?url";
import bengali400 from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-400-normal.woff2?url";
import bengali600 from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-600-normal.woff2?url";
import bengali700 from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-700-normal.woff2?url";

/** The fonts ship with the app, so a cover looks the same on every computer. */
const FACES: Record<string, { url: string; weight: string }[]> = {
  Inter: [{ url: interUrl, weight: "100 900" }],
  Poppins: [
    { url: poppins400, weight: "400" },
    { url: poppins600, weight: "600" },
    { url: poppins700, weight: "700" },
    { url: poppins800, weight: "800" },
  ],
  "Playfair Display": [{ url: playfairUrl, weight: "400 900" }],
  "Hind Siliguri": [
    { url: hind400, weight: "400" },
    { url: hind600, weight: "600" },
    { url: hind700, weight: "700" },
  ],
  /** Fills in the Bengali letters the other fonts don't have. */
  Bengali: [
    { url: bengali400, weight: "400" },
    { url: bengali600, weight: "600" },
    { url: bengali700, weight: "700" },
  ],
};

export const FONTS = Object.keys(FACES).filter((name) => name !== "Bengali");

/** Prefixed so they never mix with fonts installed on the computer. */
const family = (name: string) => `Cover ${name}`;
export const fontStack = (name: string) => `"${family(FACES[name] ? name : "Inter")}", "${family("Bengali")}", sans-serif`;

const rule = (name: string, url: string, weight: string) =>
  `@font-face{font-family:"${family(name)}";font-weight:${weight};src:url("${url}") format("woff2");}`;

const sheet = document.createElement("style");
sheet.textContent = Object.entries(FACES)
  .flatMap(([name, faces]) => faces.map((face) => rule(name, face.url, face.weight)))
  .join("\n");
document.head.append(sheet);

export async function toDataUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Couldn't load ${url}.`);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Couldn't read ${url}.`));
    reader.readAsDataURL(blob);
  });
}

const embedded = new Map<string, Promise<string>>();

const BENGALI = /[\u0980-\u09FF]/;
const usedNames = (fonts: string[], text: string) => [...new Set(fonts.map((name) => (FACES[name] ? name : "Inter"))), ...(BENGALI.test(text) ? ["Bengali"] : [])];

/** Loads the fonts into the page, so text is measured in its real font. */
export async function loadFonts(fonts: string[], text: string) {
  await Promise.all(usedNames(fonts, text).flatMap((name) => FACES[name].map((face) => document.fonts.load(`${face.weight.split(" ")[0]} 20px "${family(name)}"`, name === "Bengali" ? "অ" : "A"))));
}

/** The same fonts as CSS that carries its own files, for the exported picture. */
export async function fontCss(fonts: string[], text: string): Promise<string> {
  const rules = usedNames(fonts, text).flatMap((name) =>
    FACES[name].map(async (face) => {
      if (!embedded.has(face.url)) {
        const loading = toDataUrl(face.url);
        embedded.set(face.url, loading);
        loading.catch(() => embedded.delete(face.url));
      }
      return rule(name, await embedded.get(face.url)!, face.weight);
    }),
  );
  return (await Promise.all(rules)).join("");
}

/**
 * An unseen letter in each font. Without it the exported picture only starts
 * loading a fallback font (Bengali) after it has been drawn, and its text is missing.
 */
export function fontWarmup(fonts: string[], text: string): HTMLElement {
  const holder = document.createElement("div");
  Object.assign(holder.style, { position: "absolute", left: "0", top: "0", opacity: "0" });
  for (const name of usedNames(fonts, text)) {
    for (const face of FACES[name]) {
      const letter = document.createElement("span");
      Object.assign(letter.style, { fontFamily: `"${family(name)}"`, fontWeight: face.weight.split(" ")[0] });
      letter.textContent = name === "Bengali" ? "অ" : "A";
      holder.append(letter);
    }
  }
  return holder;
}
