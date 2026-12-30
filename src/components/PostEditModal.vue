<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { errorMessage, type ComposerChannel, type Idea } from "../api";
import { useIdeaImages } from "../ideaImages";
import type { FormatMode } from "../textFormatter";
import ChannelImages from "./ChannelImages.vue";
import CoverImageEditor from "./CoverImageEditor.vue";
import FormatToolbar from "./FormatToolbar.vue";
import Icon from "./Icon.vue";
import PostPreview from "./PostPreview.vue";

export interface PostEdit {
  title: string;
  text: string;
  pattern: string;
  imagePrompt: string | null;
  /** The channels this post goes out on as text only. */
  imageOff: string[];
}

/** Edits one post of the bulk page, stepping to the ones before and after it. */
const props = defineProps<{
  idea: Idea;
  text: string;
  imageOff: string[];
  /** The channels picked for this post. */
  channels: ComposerChannel[];
  patterns: string[];
  when: string;
  position: number;
  total: number;
  save: (edit: PostEdit) => Promise<void>;
}>();
const emit = defineEmits<{ close: []; step: [by: 1 | -1]; saved: [idea: Idea] }>();

const current = ref<Idea>(props.idea);
const images = useIdeaImages(current, (idea) => emit("saved", idea));

const title = ref(props.idea.title);
const text = ref(props.text);
const pattern = ref(props.idea.pattern);
const prompt = ref(props.idea.imagePrompt ?? "");
const off = ref([...props.imageOff]);

const formatMode = ref<FormatMode>("unicode");
const textarea = ref<HTMLTextAreaElement | null>(null);
const coverEditor = ref<InstanceType<typeof CoverImageEditor> | null>(null);
const saving = ref(false);
const error = ref("");

const snapshot = () => JSON.stringify([title.value, text.value, pattern.value, prompt.value, [...off.value].sort()]);
const savedSnapshot = ref(snapshot());
const dirty = computed(() => snapshot() !== savedSnapshot.value);
const locked = computed(() => saving.value || images.busy !== "");
const valid = computed(() => title.value.trim() !== "" && text.value.trim() !== "");
const patternOptions = computed(() => (pattern.value && !props.patterns.includes(pattern.value) ? [pattern.value, ...props.patterns] : props.patterns));

async function persist() {
  const taken = snapshot();
  await props.save({
    title: title.value.trim(),
    text: text.value,
    pattern: pattern.value,
    imagePrompt: prompt.value.trim() || null,
    imageOff: off.value,
  });
  savedSnapshot.value = taken;
}

/** Saves what changed, then moves on. A failed save keeps the post open. */
async function saveThen(next: () => void) {
  error.value = "";
  saving.value = true;
  try {
    if (dirty.value) await persist();
    next();
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    saving.value = false;
  }
}

/** Only Cancel throws edits away; a stray click or Escape doesn't. */
function dismiss() {
  if (!locked.value && !dirty.value) emit("close");
}

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") dismiss();
}

onMounted(() => {
  window.addEventListener("keydown", onKey);
  images.load();
});
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div class="pd io" role="dialog" aria-modal="true" :aria-label="`Edit post: ${idea.title}`">
    <div class="pd-backdrop" @click="dismiss"></div>
    <div class="io-modal pe-modal">
      <div class="io-head">
        <div class="io-head-text">
          <h2>Edit post</h2>
          <span class="io-source">{{ position }} of {{ total }}</span>
        </div>
        <button class="pd-close" title="Close" aria-label="Close" :disabled="locked" @click="emit('close')"><Icon name="x" /></button>
      </div>

      <div class="pe-body">
        <div class="pe-form">
          <div v-if="error" class="wp-alert wp-alert-error" role="alert">
            <Icon name="alertCircle" :size="16" /> <span>{{ error }}</span>
          </div>
          <label class="wp-field">
            <span>Title / hook</span>
            <textarea v-model="title" rows="2" class="wp-input"></textarea>
          </label>
          <label class="wp-field">
            <span>Pattern</span>
            <select v-model="pattern" class="wp-select">
              <option value="">No pattern</option>
              <option v-for="name in patternOptions" :key="name" :value="name">{{ name }}</option>
            </select>
          </label>
          <div class="wp-field">
            <span class="ci-prompt-label">Post <span class="wp-chars">{{ text.length.toLocaleString() }} chars</span></span>
            <div>
              <FormatToolbar v-model:text="text" v-model:format-mode="formatMode" :textarea="textarea" show-mode-switch show-image @image="coverEditor?.pick()" />
              <textarea ref="textarea" v-model="text" rows="12" class="wp-editor" aria-label="Post"></textarea>
            </div>
          </div>
          <section>
            <div class="pd-label">Cover image</div>
            <CoverImageEditor ref="coverEditor" v-model:prompt="prompt" :images="images" :post="{ title, text }" :platform="channels[0]?.platform ?? ''" />
          </section>
          <ChannelImages v-model:off="off" :images="images" :post="{ title, text }" :channels="channels" />
        </div>
        <aside class="pe-preview">
          <PostPreview :channels="channels" :text="text" :image-for="(id) => (off.includes(id) ? null : images.imageFor(id))" :when-for="() => when" />
        </aside>
      </div>

      <div class="pd-foot">
        <div class="pd-foot-right">
          <button class="pd-btn" :disabled="locked || !valid || position === 1" @click="saveThen(() => emit('step', -1))">
            <Icon name="chevronLeft" :size="12" /> Previous
          </button>
          <button class="pd-btn" :disabled="locked || !valid || position === total" @click="saveThen(() => emit('step', 1))">
            Next <Icon name="chevronRight" :size="12" />
          </button>
        </div>
        <div class="pd-foot-right">
          <button class="pd-btn" :disabled="locked" @click="emit('close')">Cancel</button>
          <button class="pd-btn pd-btn-primary" :disabled="locked || !valid" @click="saveThen(() => emit('close'))">
            {{ saving ? "Saving…" : "Save" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
