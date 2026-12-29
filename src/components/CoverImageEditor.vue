<script setup lang="ts">
import { ref } from "vue";
import type { IdeaImages } from "../ideaImages";
import TemplateButtons from "./design/TemplateButtons.vue";
import Icon from "./Icon.vue";

/** The cover image's preview, its upload/generate/remove buttons and its prompt. */
const props = defineProps<{
  images: IdeaImages;
  /** What a template's texts are written from. */
  post: { title: string; text: string };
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
    <div v-if="images.cover" class="ci-preview" :class="{ busy: images.busy !== '' }">
      <img :src="images.cover" alt="Cover image" />
    </div>
    <button v-else type="button" class="ci-empty" :disabled="images.busy !== ''" @click="pick">
      <span v-if="images.busy" class="spinner"></span>
      <Icon v-else name="image" :size="28" />
      <b>{{ images.busy === "generating" ? "Drawing the image…" : images.busy === "uploading" ? "Uploading…" : "No cover image yet" }}</b>
      <span>Use a template, upload one, or generate it from the prompt below.</span>
    </button>

    <div class="ci-actions">
      <TemplateButtons :images="images" :post="post" />
      <button type="button" class="wp-btn" :disabled="images.busy !== ''" @click="pick">
        <Icon name="upload" :size="14" /> {{ images.cover ? "Replace image" : "Upload image" }}
      </button>
      <button
        type="button"
        class="wp-btn"
        :disabled="images.busy !== '' || !images.apiReady || !prompt.trim()"
        :title="!images.apiReady ? 'Add an image API key in Settings > Image API first' : !prompt.trim() ? 'Write an image prompt first' : 'Draw a new image from the prompt'"
        @click="images.generate(prompt, beforeGenerate)"
      >
        <span v-if="images.busy === 'generating'" class="spinner" style="width: 13px; height: 13px; border-width: 1.5px"></span>
        <Icon v-else name="sparkles" :size="14" />
        {{ images.busy === "generating" ? "Generating…" : images.cover ? "Regenerate" : "Generate" }}
      </button>
      <button v-if="images.cover" type="button" class="wp-btn wp-btn-danger-ghost" :disabled="images.busy !== ''" @click="images.removeCover()">
        <Icon name="trash" :size="14" /> Remove
      </button>
    </div>

    <div v-if="images.error" class="wp-alert wp-alert-error" role="alert">
      <Icon name="alertCircle" :size="16" /> <span>{{ images.error }}</span>
    </div>

    <component :is="readonlyPrompt ? 'div' : 'label'" class="wp-field">
      <span class="ci-prompt-label">
        Image prompt
        <button type="button" class="wp-link" :disabled="!prompt.trim()" @click.prevent="copyPrompt">
          <Icon :name="promptCopied ? 'check' : 'copy'" :size="12" /> {{ promptCopied ? "Copied" : "Copy" }}
        </button>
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
