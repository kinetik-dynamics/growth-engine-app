<script setup lang="ts">
import { computed, ref } from "vue";
import type { ComposerChannel } from "../api";
import { authorName, type CoverDesign } from "../coverDesign";
import { formatOf, isVideo, templatePlatform, videoProblem } from "../formats";
import type { IdeaImages } from "../ideaImages";
import ChannelAvatar from "./ChannelAvatar.vue";
import Icon from "./Icon.vue";
import ReactIsland from "./ReactIsland.vue";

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

/** What is wrong with a channel's video, by the address it was read from. */
const problems = ref<Record<string, string>>({});
function checkVideo(channelId: string, event: Event) {
  const video = event.target as HTMLVideoElement;
  problems.value = { ...problems.value, [video.src]: videoProblem(channelId, video) };
}

/** The channel a template is being used for. It stays set while its editor is open. */
const target = ref<ComposerChannel | null>(null);
const mode = ref<"" | "pick" | "edit">("");
const templates = computed(() => ({
  post: { id: props.images.ideaId, ...props.post },
  platform: target.value ? templatePlatform(target.value) : "",
  authorName: authorName.value,
  design: target.value && props.images.designFor(target.value.id),
  mode: mode.value,
  onMode: (next: typeof mode.value) => (mode.value = next),
  recommend: false,
  onApply: (image: string, made: CoverDesign) => props.images.applyDesign(image, made, target.value!.id),
}));

function openTemplates(channel: ComposerChannel, screen: "pick" | "edit") {
  target.value = channel;
  mode.value = screen;
}

const isOff = (channelId: string) => formatOf(channelId) === "post" && off.value.includes(channelId);

function describe(channelId: string) {
  const own = props.images.own[channelId];
  if (isOff(channelId)) return "No image, text only";
  if (own) return isVideo(own) ? "Its own video" : "Its own image";
  if (formatOf(channelId) === "reel") return "Needs a vertical video";
  if (formatOf(channelId) === "story" && !props.images.cover) return "Needs an image or video";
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
          <span class="chi-thumb" :class="{ off: isOff(channel.id), tall: formatOf(channel.id) !== 'post' }">
            <video v-if="isVideo(images.imageFor(channel.id))" :src="images.imageFor(channel.id)!" muted preload="metadata" @loadedmetadata="checkVideo(channel.id, $event)"></video>
            <img v-else-if="!isOff(channel.id) && images.imageFor(channel.id)" :src="images.imageFor(channel.id)!" alt="" />
            <Icon v-else name="image" :size="14" />
          </span>
          <span class="chi-text">
            <span>{{ channel.name }}</span>
            <small>{{ describe(channel.id) }}</small>
            <small v-if="problems[images.own[channel.id]]" class="chi-problem" role="status">{{ problems[images.own[channel.id]] }}</small>
          </span>
        </div>
        <div class="chi-actions">
          <template v-if="!isOff(channel.id)">
            <button type="button" class="wp-link" :disabled="images.busy !== ''" @click="openTemplates(channel, 'pick')">Template</button>
            <button v-if="images.designFor(channel.id)" type="button" class="wp-link" :disabled="images.busy !== ''" @click="openTemplates(channel, 'edit')">Edit</button>
            <button v-if="formatOf(channel.id) !== 'reel'" type="button" class="wp-link" :disabled="images.busy !== ''" @click="pick(channel.id)">
              {{ formatOf(channel.id) === "story" ? "Upload image" : images.own[channel.id] ? "Replace" : "Upload" }}
            </button>
            <button v-if="formatOf(channel.id) !== 'post'" type="button" class="wp-link" :disabled="images.busy !== ''" @click="images.pickVideo(channel.id)">
              Upload video
            </button>
            <button v-if="images.own[channel.id]" type="button" class="wp-link" :disabled="images.busy !== ''" @click="images.removeOwn(channel.id)">
              {{ formatOf(channel.id) !== "reel" && images.cover ? "Use cover" : "Remove" }}
            </button>
          </template>
          <label v-if="formatOf(channel.id) === 'post'" class="chi-switch" :title="off.includes(channel.id) ? 'Turn the image on' : 'Turn the image off'">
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
    <ReactIsland v-if="target" :key="target.id" name="PostTemplates" :with="templates" />
  </div>
</template>
