import { computed, reactive, ref, type Ref } from "vue";
import { api, errorMessage, type Idea } from "./api";
import { isCoverDesign, type CoverDesign } from "./coverDesign";
import { formatOf } from "./formats";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject("The image couldn't be read.");
    reader.readAsDataURL(file);
  });
}

/**
 * An idea's cover image and its channels' own images. Every change is saved
 * right away, apart from the idea's other edits, and handed to `onSaved`.
 */
export function useIdeaImages(idea: Ref<Idea>, onSaved: (idea: Idea) => void) {
  const cover = ref<string | null>(null);
  /** Channel id → that channel's own image or video, shown there instead of the cover. */
  const own = ref<Record<string, string>>({});
  const busy = ref<"" | "uploading" | "generating" | "removing">("");
  const error = ref("");
  const apiReady = ref(false);

  async function loadCover() {
    cover.value = idea.value.imageFile ? await api.ideaImage(idea.value.id) : null;
  }

  async function loadOwn() {
    const loaded: Record<string, string> = {};
    for (const channelId of Object.keys(idea.value.channelImages)) {
      const image = await api.channelImage(idea.value.id, channelId);
      if (image) loaded[channelId] = image;
    }
    own.value = loaded;
  }

  function load() {
    Promise.all([loadCover(), loadOwn()]).catch((caught) => (error.value = errorMessage(caught)));
    api.getImageApi().then((status) => (apiReady.value = status.configured)).catch(() => {});
  }

  async function run(kind: "uploading" | "generating" | "removing", reload: () => Promise<void>, action: () => Promise<Idea>) {
    error.value = "";
    busy.value = kind;
    try {
      idea.value = await action();
      onSaved(idea.value);
      await reload();
    } catch (caught) {
      error.value = errorMessage(caught);
    } finally {
      busy.value = "";
    }
  }

  /** Saves the picked file as the cover, or as one channel's own image. */
  async function upload(file: File, channelId: string | null = null) {
    if (!file.type.startsWith("image/")) {
      error.value = "Pick a PNG, JPG, WebP or GIF image.";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      error.value = "The image is larger than 8 MB. Pick a smaller one.";
      return;
    }
    await run("uploading", channelId ? loadOwn : loadCover, async () => {
      const dataUrl = await readAsDataUrl(file);
      return channelId ? api.setChannelImage(idea.value.id, channelId, dataUrl) : api.setIdeaImage(idea.value.id, dataUrl);
    });
  }

  const pickVideo = (channelId: string) =>
    run("uploading", loadOwn, async () => (await api.pickChannelVideo(idea.value.id, channelId)) ?? idea.value);

  /** `before` runs first, to save the prompt so the image and its prompt stay together. */
  const generate = (prompt: string, before?: () => Promise<void>) =>
    run("generating", loadCover, async () => {
      await before?.();
      return api.generateIdeaImage(idea.value.id, prompt.trim() || null);
    });

  const removeCover = () => run("removing", loadCover, () => api.removeIdeaImage(idea.value.id));
  const removeOwn = (channelId: string) => run("removing", loadOwn, () => api.removeChannelImage(idea.value.id, channelId));

  /** Saves a picture made from a template. Fails to the caller, which keeps its editor open. */
  async function applyDesign(image: string, design: CoverDesign, channelId: string | null) {
    const { saveCover } = await import("./cover-templates");
    idea.value = await saveCover(idea.value.id, channelId, image, design);
    onSaved(idea.value);
    await (channelId ? loadOwn() : loadCover());
  }

  const ideaId = computed(() => idea.value.id);
  const designFor = (channelId: string | null): CoverDesign | null => {
    const design = channelId ? idea.value.channelDesigns[channelId] : idea.value.coverDesign;
    return isCoverDesign(design) ? design : null;
  };

  /** What a channel's post goes out with while its image is on. A cover is never a video, so a reel can't use it. */
  const imageFor = (channelId: string): string | null => own.value[channelId] ?? (formatOf(channelId) === "reel" ? null : cover.value);

  return reactive({ cover, own, busy, error, apiReady, load, upload, pickVideo, generate, removeCover, removeOwn, imageFor, ideaId, applyDesign, designFor });
}

export type IdeaImages = ReturnType<typeof useIdeaImages>;
