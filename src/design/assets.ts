import { api } from "../api";
import { toDataUrl } from "./fonts";
import { walk, type Design } from "./model";

/**
 * Pictures in a design are saved as references: "builtin:bg_0.jpg" for one in
 * public/template-backgrounds, or "asset:bg-….jpg" for one the user added.
 */
const BUILTIN_COUNT = 59;
/** Numbers without a file. The others keep theirs, since saved designs refer to them. */
const REMOVED = [1, 7];
export const BUILTIN_BACKGROUNDS = Array.from({ length: BUILTIN_COUNT }, (_, index) => index)
  .filter((index) => !REMOVED.includes(index))
  .map((index) => `builtin:bg_${index}.jpg`);

export const builtinUrl = (ref: string) => `/template-backgrounds/${ref.slice("builtin:".length)}`;

const loaded = new Map<string, Promise<string | null>>();

/** The picture as a data URL, or null when it is gone. */
export function loadAsset(ref: string): Promise<string | null> {
  let loading = loaded.get(ref);
  if (!loading) {
    loading = ref.startsWith("builtin:") ? toDataUrl(builtinUrl(ref)) : api.templateAsset(ref.slice("asset:".length));
    loaded.set(ref, loading);
    loading.catch(() => loaded.delete(ref));
  }
  return loading;
}

/** Every picture of the design, ready to draw. Missing ones are left out. */
export async function designAssets(design: Design): Promise<Map<string, string>> {
  const refs = new Set<string>();
  if (design.background.type === "image" && design.background.image) refs.add(design.background.image);
  walk(design.children, (node) => {
    if (node.type === "image" && node.src) refs.add(node.src);
  });
  const urls = new Map<string, string>();
  await Promise.all(
    [...refs].map(async (ref) => {
      const url = await loadAsset(ref).catch(() => null);
      if (url) urls.set(ref, url);
    }),
  );
  return urls;
}

const MAX_SIDE = 2400;

/** Adds a picture from the computer, scaled down when it is bigger than any cover needs. */
export async function addAsset(file: File, background: boolean): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Pick a PNG, JPG or WebP image.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // Logos keep their transparency; backgrounds fill the page anyway.
  const url = background ? canvas.toDataURL("image/jpeg", 0.9) : canvas.toDataURL("image/png");
  return `asset:${await api.addTemplateAsset(background, url)}`;
}
