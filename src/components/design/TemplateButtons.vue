<script setup lang="ts">
import { computed, ref } from "vue";
import type { Design } from "../../design/model";
import type { IdeaImages } from "../../ideaImages";
import Icon from "../Icon.vue";
import DesignEditor from "./DesignEditor.vue";
import TemplateDialog from "./TemplateDialog.vue";

/** "Use template" and "Edit design" for an idea's cover, or for one channel's own image. */
const props = defineProps<{ images: IdeaImages; post: { title: string; text: string }; channelId?: string; link?: boolean }>();

const picking = ref(false);
const editing = ref<Design | null>(null);
const channel = computed(() => props.channelId ?? null);
const design = computed(() => props.images.designFor(channel.value));

function write(started: Design) {
  picking.value = false;
  editing.value = started;
}
</script>

<template>
  <button type="button" :class="link ? 'wp-link' : 'wp-btn'" :disabled="images.busy !== ''" @click="picking = true"><Icon v-if="!link" name="layoutDashboard" :size="14" /> {{ link ? "Template" : "Use template" }}</button>
  <button v-if="design" type="button" :class="link ? 'wp-link' : 'wp-btn'" :disabled="images.busy !== ''" @click="editing = design"><Icon v-if="!link" name="pencil" :size="14" /> Edit design</button>
  <TemplateDialog
    v-if="picking"
    :posts="[{ id: images.ideaId, title: post.title, text: post.text, hasCover: false }]"
    :channel-id="channel"
    @close="picking = false"
    @saved="images.adopt($event, channel)"
    @write="write"
  />
  <DesignEditor v-if="editing" :design="editing" :save="(edited) => images.saveDesign(edited, channel)" @close="editing = null" />
</template>
