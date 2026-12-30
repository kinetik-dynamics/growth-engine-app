<script setup lang="ts">
import { computed, ref } from "vue";
import { api, errorMessage } from "../api";
import { authorName, type CoverDesign } from "../coverDesign";
import type { IdeaImages } from "../ideaImages";
import Icon from "./Icon.vue";
import ReactIsland from "./ReactIsland.vue";

/** The cover image: from a template, a file, or drawn from its prompt. */
const props = defineProps<{
  images: IdeaImages;
  /** What a template's texts are written from. */
  post: { title: string; text: string };
  /** The platform the cover should suit. */
  platform: string;
  /** Shows the prompt as plain text instead of a field. */
  readonlyPrompt?: boolean;
  /** Runs before an image is generated, to save the prompt. */
  beforeGenerate?: () => Promise<void>;
}>();
const prompt = defineModel<string>("prompt", { required: true });

const fileInput = ref<HTMLInputElement | null>(null);
const promptCopied = ref(false);

function pick() {
  fileInput.value?.click();
}
defineExpose({ pick });

async function onPicked(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file) await props.images.upload(file);
}

/* Templates */
const mode = ref<"" | "pick" | "edit">("");
const design = computed(() => props.images.designFor(null));
const templates = computed(() => ({
  post: { id: props.images.ideaId, ...props.post },
  platform: props.platform,
  authorName: authorName.value,
  design: design.value,
  mode: mode.value,
  onMode: (next: typeof mode.value) => (mode.value = next),
  recommend: true,
  onApply: (image: string, made: CoverDesign) => props.images.applyDesign(image, made, null),
}));

const savedTemplate = ref(false);

/** Keeps the cover's design under Saved on the Templates page. */
async function saveTemplate() {
  if (!design.value) return;
  try {
    await api.saveCoverTemplate(null, design.value.templateName, design.value);
    savedTemplate.value = true;
    window.setTimeout(() => (savedTemplate.value = false), 2000);
  } catch (caught) {
    props.images.error = errorMessage(caught);
  }
}

async function download() {
  const image = props.images.cover;
  if (!image) return;
  const extension = image.slice("data:image/".length, image.indexOf(";")).replace("jpeg", "jpg");
  try {
    await api.saveMedia(`cover.${extension}`, image);
  } catch (caught) {
    props.images.error = errorMessage(caught);
  }
}

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(prompt.value);
    promptCopied.value = true;
    window.setTimeout(() => (promptCopied.value = false), 1500);
  } catch {
    props.images.error = "Couldn't copy. Select the prompt and copy it by hand.";
  }
}
</script>

<template>
  <div class="ci">
    <input
      ref="fileInput"
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      class="ci-file"
      tabindex="-1"
      aria-hidden="true"
      @change="onPicked"
    />
    <div class="ci-modes">
      <button type="button" class="wp-btn" :disabled="images.busy !== ''" @click="pick"><Icon name="upload" :size="14" /> {{ images.busy === "uploading" ? "Uploading…" : "Upload image" }}</button>
      <button type="button" class="wp-btn wp-btn-primary" :disabled="images.busy !== ''" @click="mode = 'pick'"><Icon name="layoutDashboard" :size="14" /> Use template</button>
      <button type="button" class="wp-btn" :class="{ 'ci-mode-on': !images.cover }" :aria-pressed="!images.cover" :disabled="images.busy !== ''" @click="images.cover && images.removeCover()">
        <Icon name="x" :size="14" /> No image
      </button>
    </div>

    <ReactIsland name="PostTemplates" :with="templates"><div class="skeleton" style="height: 220px"></div></ReactIsland>

    <div v-if="images.cover" class="ci-card" :class="{ busy: images.busy !== '' }">
      <div class="ci-card-image"><img :src="images.cover" alt="Cover image" /></div>
      <div class="ci-card-body">
        <b>{{ design ? design.templateName : "Cover image" }}</b>
        <p class="wp-muted">{{ design ? "Made from a template. Edit it to change its words, pictures or colours." : "Goes out with the post." }}</p>
        <div class="ci-actions">
          <button v-if="design" type="button" class="wp-btn" :disabled="images.busy !== ''" @click="mode = 'edit'"><Icon name="pencil" :size="14" /> Edit</button>
          <button type="button" class="wp-btn" :disabled="images.busy !== ''" @click="download"><Icon name="download" :size="14" /> Download</button>
          <button v-if="design" type="button" class="wp-btn" @click="saveTemplate"><Icon :name="savedTemplate ? 'check' : 'bookmark'" :size="14" /> {{ savedTemplate ? "Saved" : "Save template" }}</button>
          <button type="button" class="wp-btn wp-btn-danger-ghost" :disabled="images.busy !== ''" @click="images.removeCover()"><Icon name="trash" :size="14" /> Remove</button>
        </div>
      </div>
    </div>

    <div v-if="images.error" class="wp-alert wp-alert-error" role="alert">
      <Icon name="alertCircle" :size="16" /> <span>{{ images.error }}</span>
    </div>

    <component :is="readonlyPrompt ? 'div' : 'label'" class="wp-field">
      <span class="ci-prompt-label">
        Or draw one from a prompt
        <span class="ci-prompt-tools">
          <button type="button" class="wp-link" :disabled="!prompt.trim()" @click.prevent="copyPrompt">
            <Icon :name="promptCopied ? 'check' : 'copy'" :size="12" /> {{ promptCopied ? "Copied" : "Copy" }}
          </button>
          <button
            v-if="images.apiReady"
            type="button"
            class="wp-link"
            :disabled="images.busy !== '' || !prompt.trim()"
            @click.prevent="images.generate(prompt, beforeGenerate)"
          >
            <Icon name="sparkles" :size="12" /> {{ images.busy === "generating" ? "Drawing…" : images.cover ? "Replace with a drawing" : "Draw image" }}
          </button>
        </span>
      </span>
      <template v-if="readonlyPrompt">
        <p v-if="prompt.trim()" class="io-prompt">{{ prompt }}</p>
        <p v-else class="wp-muted">No image prompt yet. Add one on the Write post page.</p>
      </template>
      <textarea
        v-else
        v-model="prompt"
        rows="3"
        class="wp-input"
        placeholder="Describe the cover image: subject, composition, style. Saved with the idea."
      ></textarea>
      <span v-if="!images.apiReady" class="wp-muted">
        No image API set up: copy the prompt, make the image in any tool, then upload it here.
      </span>
    </component>
  </div>
</template>
