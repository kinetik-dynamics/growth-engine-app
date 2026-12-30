<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import type { Idea } from "../api";
import { plannedChannel } from "../channels";
import { useIdeaImages } from "../ideaImages";
import { formatPostPreviewHtml } from "../textFormatter";
import CoverImageEditor from "./CoverImageEditor.vue";
import Icon from "./Icon.vue";
import PlatformIcon from "./PlatformIcon.vue";
import PostAnalytics from "./PostAnalytics.vue";

/** A read-only look at an idea's full content, with its cover image tools close at hand. */
const props = defineProps<{ idea: Idea; actionLabel: string }>();
const emit = defineEmits<{ close: []; write: []; saved: [idea: Idea] }>();

const current = ref<Idea>(props.idea);
watch(
  () => props.idea,
  (idea) => (current.value = idea),
);

const images = useIdeaImages(current, (idea) => emit("saved", idea));

const planned = computed(() => plannedChannel(current.value));
const content = computed(() => current.value.suggestedDraft.trim());
const imagePrompt = computed(() => current.value.imagePrompt?.trim() ?? "");
const details = computed(() =>
  [
    { label: "Pain", value: current.value.painAddressed },
    { label: "Pattern", value: current.value.pattern },
    { label: "Keyword", value: current.value.targetKeyword },
    { label: "Offer", value: current.value.offerName },
    { label: "Topic", value: current.value.topicTitle },
    { label: "Skill", value: current.value.skillName },
    { label: "Written by", value: current.value.provider },
    {
      label: "Planned for",
      value: current.value.scheduledDate ? `${current.value.scheduledDate}${current.value.scheduledTime ? ` · ${current.value.scheduledTime}` : ""}` : null,
    },
  ].filter((fact) => fact.value),
);

/** A busy image upload keeps the modal open, so its result isn't lost. */
function close() {
  if (images.busy === "") emit("close");
}

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") close();
}

onMounted(() => {
  window.addEventListener("keydown", onKey);
  images.load();
});
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div class="pd io" role="dialog" aria-modal="true" :aria-label="`Idea: ${current.title}`">
    <div class="pd-backdrop" @click="close"></div>
    <div class="io-modal">
      <div class="io-head">
        <div class="io-head-text">
          <div class="io-head-meta">
            <span class="io-source">{{ current.source }}</span>
            <span v-if="planned" class="ch-chip" :title="`Planned for ${planned.name}`">
              <PlatformIcon :platform="planned.platform" size="sm" />
              <b>{{ planned.platform }}</b>
              <span v-if="planned.account" class="ch-account">{{ planned.account }}</span>
            </span>
            <span v-if="current.tag" class="iv-tag">{{ current.tag }}</span>
          </div>
          <h2>{{ current.title }}</h2>
        </div>
        <button class="pd-close" title="Close" aria-label="Close" :disabled="images.busy !== ''" @click="close"><Icon name="x" /></button>
      </div>

      <div class="io-body">
        <p v-if="current.shortNotes" class="io-notes">{{ current.shortNotes }}</p>

        <section>
          <div class="pd-label">Content</div>
          <!-- formatPostPreviewHtml escapes the text before adding its own tags -->
          <div v-if="content" class="pd-content io-content" v-html="formatPostPreviewHtml(content)"></div>
          <p v-else class="wp-muted">No post written yet. Open the Write post page to draft it.</p>
        </section>

        <div v-if="details.length" class="pd-facts">
          <div v-for="fact in details" :key="fact.label" class="pd-fact io-fact">
            <span>{{ fact.label }}</span>
            <b>{{ fact.value }}</b>
          </div>
        </div>

        <section v-if="current.sentAt || current.publishedAt">
          <PostAnalytics
            :post-id="current.id"
            :channel-id="current.channelId || 'linkedin_personal'"
            :channel-platform="current.channelPlatform"
          />
        </section>

        <section>
          <div class="pd-label">Cover image</div>
          <CoverImageEditor :prompt="imagePrompt" :images="images" :post="{ title: current.title, text: content || current.shortNotes }" :platform="planned?.platform ?? ''" readonly-prompt />
        </section>
      </div>

      <div class="pd-foot">
        <button class="pd-btn" :disabled="images.busy !== ''" @click="close">Close</button>
        <button class="pd-btn pd-btn-primary" :disabled="images.busy !== ''" @click="emit('write')">
          {{ actionLabel }} <Icon name="arrowRight" :size="12" />
        </button>
      </div>
    </div>
  </div>
</template>
