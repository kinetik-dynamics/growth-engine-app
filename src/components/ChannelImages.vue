<script setup lang="ts">
import { ref } from "vue";
import type { ComposerChannel } from "../api";
import type { IdeaImages } from "../ideaImages";
import ChannelAvatar from "./ChannelAvatar.vue";
import TemplateButtons from "./design/TemplateButtons.vue";
import Icon from "./Icon.vue";

/** Per picked channel: whether its post has an image, and an own image instead of the cover. */
const props = defineProps<{ images: IdeaImages; channels: ComposerChannel[]; post: { title: string; text: string } }>();
/** The channels whose post goes out as text only. */
const off = defineModel<string[]>("off", { required: true });

const fileInput = ref<HTMLInputElement | null>(null);
const pickingFor = ref<string | null>(null);

function toggle(channelId: string) {
  off.value = off.value.includes(channelId) ? off.value.filter((id) => id !== channelId) : [...off.value, channelId];
}

function pick(channelId: string) {
  pickingFor.value = channelId;
  fileInput.value?.click();
}

async function onPicked(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file && pickingFor.value) await props.images.upload(file, pickingFor.value);
}

function describe(channelId: string) {
  if (off.value.includes(channelId)) return "No image, text only";
  if (props.images.own[channelId]) return "Its own image";
  return props.images.cover ? "Cover image" : "No cover image yet";
}
</script>

<template>
  <div class="chi">
    <div class="chi-title">Image per channel</div>
    <input
      ref="fileInput"
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      class="ci-file"
      tabindex="-1"
      aria-hidden="true"
      @change="onPicked"
    />
    <p v-if="!channels.length" class="wp-muted">Pick a channel to choose its image.</p>
    <div v-else class="wp-schedules">
      <div v-for="channel in channels" :key="channel.id" class="wp-schedule">
        <div class="wp-schedule-name">
          <ChannelAvatar :channel="channel" size="sm" />
          <span class="chi-thumb" :class="{ off: off.includes(channel.id) }">
            <img v-if="!off.includes(channel.id) && images.imageFor(channel.id)" :src="images.imageFor(channel.id)!" alt="" />
            <Icon v-else name="image" :size="14" />
          </span>
          <span class="chi-text">
            <span>{{ channel.name }}</span>
            <small>{{ describe(channel.id) }}</small>
          </span>
        </div>
        <div class="chi-actions">
          <template v-if="!off.includes(channel.id)">
            <TemplateButtons :images="images" :post="post" :channel-id="channel.id" link />
            <button type="button" class="wp-link" :disabled="images.busy !== ''" @click="pick(channel.id)">
              {{ images.own[channel.id] ? "Replace" : "Upload" }}
            </button>
            <button v-if="images.own[channel.id]" type="button" class="wp-link" :disabled="images.busy !== ''" @click="images.removeOwn(channel.id)">
              Use cover
            </button>
          </template>
          <label class="chi-switch" :title="off.includes(channel.id) ? 'Turn the image on' : 'Turn the image off'">
            <input
              type="checkbox"
              class="rc-switch-input"
              :checked="!off.includes(channel.id)"
              :aria-label="`Image on ${channel.name}`"
              @change="toggle(channel.id)"
            />
            <span class="rc-switch" aria-hidden="true"></span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>
