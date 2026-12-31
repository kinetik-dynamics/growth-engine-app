import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2?url";
import archivo from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2?url";
import bodoni from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2?url";
import bodoniItalic from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2?url";
import caveat from "@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2?url";
import cormorant from "@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2?url";
import cormorantItalic from "@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2?url";
import dmSans from "@fontsource-variable/dm-sans/files/dm-sans-latin-opsz-normal.woff2?url";
import dmSansItalic from "@fontsource-variable/dm-sans/files/dm-sans-latin-opsz-italic.woff2?url";
import fraunces from "@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2?url";
import frauncesItalic from "@fontsource-variable/fraunces/files/fraunces-latin-opsz-italic.woff2?url";
import bengali400 from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-400-normal.woff2?url";
import bengali700 from "@fontsource/hind-siliguri/files/hind-siliguri-bengali-700-normal.woff2?url";
import plex400 from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2?url";
import plex500 from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2?url";
import plex600 from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2?url";
import plex700 from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-700-normal.woff2?url";
import instrument from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import instrumentItalic from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url";
import inter from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import oswald from "@fontsource-variable/oswald/files/oswald-latin-wght-normal.woff2?url";
import marker from "@fontsource/permanent-marker/files/permanent-marker-latin-400-normal.woff2?url";
import playfair from "@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2?url";
import playfairItalic from "@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2?url";
import jakarta from "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url";
import reenie from "@fontsource/reenie-beanie/files/reenie-beanie-latin-400-normal.woff2?url";
import grotesk from "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url";
import syne from "@fontsource-variable/syne/files/syne-latin-wght-normal.woff2?url";
import unbounded from "@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2?url";
import { toDataUrl } from "./files";

interface Face {
  url: string;
  weight: string;
  style?: "italic";
  range?: string;
  /** Draws the letters at this part of the font size. */
  size?: string;
}

/** The templates' fonts. They ship with the app, so covers look the same on every computer and offline. */
const FACES: Record<string, Face[]> = {
  Anton: [{ url: anton, weight: "400" }],
  "Archivo Black": [{ url: archivo, weight: "400" }],
  "Bodoni Moda": [{ url: bodoni, weight: "400 900" }, { url: bodoniItalic, weight: "400 900", style: "italic" }],
  Caveat: [{ url: caveat, weight: "400 700" }],
  "Cormorant Garamond": [{ url: cormorant, weight: "300 700" }, { url: cormorantItalic, weight: "300 700", style: "italic" }],
  "DM Sans": [{ url: dmSans, weight: "100 1000" }, { url: dmSansItalic, weight: "100 1000", style: "italic" }],
  Fraunces: [{ url: fraunces, weight: "100 900" }, { url: frauncesItalic, weight: "100 900", style: "italic" }],
  "IBM Plex Mono": [{ url: plex400, weight: "400" }, { url: plex500, weight: "500" }, { url: plex600, weight: "600" }, { url: plex700, weight: "700" }],
  "Instrument Serif": [{ url: instrument, weight: "400" }, { url: instrumentItalic, weight: "400", style: "italic" }],
  Inter: [{ url: inter, weight: "100 900" }],
  Oswald: [{ url: oswald, weight: "200 700" }],
  "Permanent Marker": [{ url: marker, weight: "400" }],
  "Playfair Display": [{ url: playfair, weight: "400 900" }, { url: playfairItalic, weight: "400 900", style: "italic" }],
  "Plus Jakarta Sans": [{ url: jakarta, weight: "200 800" }],
  "Reenie Beanie": [{ url: reenie, weight: "400" }],
  "Space Grotesk": [{ url: grotesk, weight: "300 700" }],
  Syne: [{ url: syne, weight: "400 800" }],
  Unbounded: [{ url: unbounded, weight: "200 900" }],
};

export const isAppFont = (family: string) => family in FACES;

const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const BENGALI = "U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+20B9,U+25CC";
export const HAS_BENGALI = /[\u0980-\u09FE]/;

/** Hind Siliguri looks large next to the Latin fonts, and its vowel signs need the room above and below. */
const BENGALI_SIZE = "86%";

/** Families with one, heavy weight: their Bengali is heavy too. */
const HEAVY = ["Anton", "Archivo Black", "Permanent Marker"];

/** "200 900" as light and bold parts, because Bengali has a separate file for each. */
function split(weight: string): string[] {
  const [low, high = low] = weight.split(" ").map(Number);
  return low <= 500 && high > 500 ? [`${low} 500`, `501 ${high}`] : [weight];
}

/**
 * None of the fonts has Bengali letters: every family gets them from Hind
 * Siliguri. The browser first picks the faces that fit the weight and style
 * best and only then looks at their letters, so each Bengali face needs
 * exactly the weight and style of the Latin face it belongs to.
 */
const facesOf = (family: string, bengali: boolean): Face[] =>
  FACES[family].flatMap((face) =>
    split(face.weight).flatMap((weight) => {
      const bold = HEAVY.includes(family) || Number(weight.split(" ")[0]) > 500;
      const latin = { ...face, weight, range: LATIN };
      return bengali ? [latin, { ...latin, url: bold ? bengali700 : bengali400, range: BENGALI, size: BENGALI_SIZE }] : [latin];
    }),
  );

const rule = (family: string, face: Face, url: string) =>
  `@font-face{font-family:"${family}";font-weight:${face.weight};font-style:${face.style ?? "normal"};unicode-range:${face.range};${face.size ? `size-adjust:${face.size};` : ""}src:url("${url}") format("woff2");}`;

const sheet = document.createElement("style");
sheet.textContent = Object.keys(FACES)
  .flatMap((family) => facesOf(family, true).map((face) => rule(family, face, face.url)))
  .join("\n");
document.head.append(sheet);

/** Drawing on a canvas doesn't wait for fonts, so moving templates load theirs first. */
const CANVAS_FONTS = ["Anton", "Caveat", "DM Sans", "Fraunces", "IBM Plex Mono", "Instrument Serif", "Oswald", "Playfair Display", "Space Grotesk", "Syne"];

export async function loadCanvasFonts(content: Record<string, string>): Promise<void> {
  const text = `A${Object.values(content).filter((value) => HAS_BENGALI.test(value)).join("")}`;
  await Promise.all(
    CANVAS_FONTS.flatMap((family) =>
      ["400", "700", "italic 400"].map((font) => document.fonts.load(`${font} 20px "${family}"`, text).catch(() => [])),
    ),
  );
}

const embedded = new Map<string, Promise<string>>();

function embed(url: string): Promise<string> {
  let loading = embedded.get(url);
  if (!loading) {
    loading = toDataUrl(url);
    embedded.set(url, loading);
    loading.catch(() => embedded.delete(url));
  }
  return loading;
}

/** The fonts an element uses: loaded, and as CSS that carries its own files. */
export async function fontsFor(node: HTMLElement): Promise<{ css: string; warmup: HTMLElement }> {
  const bengali = HAS_BENGALI.test(node.textContent ?? "");
  const used = new Set<string>();
  const loads = new Set<string>();
  for (const el of [node, ...node.querySelectorAll<HTMLElement | SVGElement>("*")]) {
    const { fontFamily, fontWeight, fontStyle } = getComputedStyle(el);
    const family = fontFamily.split(",")[0].replace(/["']/g, "").trim();
    if (!FACES[family]) continue;
    used.add(family);
    loads.add(`${fontStyle} ${fontWeight} 20px "${family}"`);
  }
  await Promise.all([...loads].map((font) => document.fonts.load(font, bengali ? "Aঅ" : "A").catch(() => [])));

  const rules = [...used].flatMap((family) => facesOf(family, bengali).map(async (face) => rule(family, face, await embed(face.url))));
  // Unseen letters in each font. Without them the picture may only start
  // loading a font once it is needed, after it has been drawn.
  const warmup = document.createElement("div");
  Object.assign(warmup.style, { position: "absolute", left: "0", top: "0", opacity: "0" });
  for (const font of loads) {
    const letters = document.createElement("span");
    letters.style.font = font;
    letters.textContent = bengali ? "Aঅ" : "A";
    warmup.append(letters);
  }
  return { css: (await Promise.all(rules)).join(""), warmup };
}
