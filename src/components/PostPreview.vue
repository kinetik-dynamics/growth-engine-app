<script setup lang="ts">
import { computed, ref } from "vue";
import type { ComposerChannel } from "../api";
import { formatOf, isVideo } from "../formats";
import { formatPostPreviewHtml } from "../textFormatter";
import ChannelAvatar from "./ChannelAvatar.vue";
import Icon from "./Icon.vue";

/** The post as it will look on each picked channel, one tab per channel. */
const props = defineProps<{
  channels: ComposerChannel[];
  text: string;
  imageFor: (channelId: string) => string | null;
  whenFor: (channelId: string) => string;
}>();

const pickedId = ref<string | null>(null);
const channel = computed(() => props.channels.find((c) => c.id === pickedId.value) ?? props.channels[0] ?? null);
const format = computed(() => (channel.value ? formatOf(channel.value.id) : "post"));
const image = computed(() => (channel.value ? props.imageFor(channel.value.id) : null));
</script>

<template>
  <div class="wp-preview-head">
    <span class="wp-preview-label"><Icon name="eye" :size="14" /> Live preview</span>
    <div v-if="channels.length > 1" class="wp-preview-tabs">
      <button v-for="option in channels" :key="option.id" type="button" :class="{ active: channel?.id === option.id }" @click="pickedId = option.id">
        {{ option.name.split(" · ")[1] ?? option.name }}
      </button>
    </div>
  </div>
  <template v-if="channel && format !== 'post'">
    <div class="wp-preview-tall">
      <video v-if="isVideo(image)" :key="image!" :src="image!" autoplay loop muted playsinline></video>
      <img v-else-if="image" :src="image" alt="Story image" />
      <div v-else class="wp-preview-missing">{{ format === "reel" ? "Add a vertical video to see the reel." : "Add an image or video to see the story." }}</div>
      <div class="wp-preview-tall-head">
        <ChannelAvatar :channel="channel" size="sm" />
        <span>{{ channel.handleOrSub }}</span>
      </div>
      <p v-if="format === 'reel' && text.trim()" class="wp-preview-caption">{{ text }}</p>
    </div>
    <div class="wp-preview-foot">
      <span>{{ format === "story" ? "Stories show no text, only the image or video." : "The post becomes the reel's description." }}</span>
      <span>{{ whenFor(channel.id) }}</span>
    </div>
  </template>
  <div v-else-if="channel" class="wp-preview-card">
    <div class="wp-preview-author">
      <ChannelAvatar :channel="channel" />
      <div style="min-width: 0">
        <div class="wp-preview-name">{{ channel.handleOrSub }}</div>
        <div class="wp-preview-sub">{{ channel.name }}</div>
      </div>
    </div>
    <!-- formatPostPreviewHtml escapes the text before adding its own tags -->
    <div v-if="text.trim()" class="wp-preview-text" v-html="formatPostPreviewHtml(text)"></div>
    <div v-else class="wp-preview-empty">Your post will appear here as you type…</div>
    <img v-if="image" class="wp-preview-image" :src="image" alt="Post image" />
    <div class="wp-preview-foot">
      <span>Like · Comment · Repost</span>
      <span>{{ whenFor(channel.id) }}</span>
    </div>
  </div>
  <div v-else class="wp-preview-none">Pick a channel to preview the post.</div>
</template>
