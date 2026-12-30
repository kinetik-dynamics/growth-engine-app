<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from "vue";
import { api, errorMessage, type CliStatus, type Idea } from "../api";
import { authorName, loadAgents, rememberAgent, type CoverDesign } from "../coverDesign";
import Icon from "./Icon.vue";
import ReactIsland from "./ReactIsland.vue";

/** Makes a cover for many posts with one template. */
const props = defineProps<{
  posts: { id: string; title: string; text: string; hasCover: boolean }[];
  /** The platform most of the posts go to. */
  platform: string;
}>();
const emit = defineEmits<{ close: []; saved: [idea: Idea] }>();

const design = shallowRef<CoverDesign | null>(null);
const agents = ref<CliStatus[]>([]);
const provider = ref("");
const replace = ref(false);
const working = ref(false);
const stopping = ref(false);
const done = ref(0);
const error = ref("");

const covered = computed(() => props.posts.filter((post) => post.hasCover).length);
const todo = computed(() => (replace.value ? props.posts : props.posts.filter((post) => !post.hasCover)));
const choice = computed(() => ({
  value: design.value,
  platform: props.platform,
  disabled: working.value,
  onChange: (picked: CoverDesign) => (design.value = picked),
}));

async function make() {
  if (!design.value) return;
  error.value = "";
  done.value = 0;
  stopping.value = false;
  working.value = true;
  rememberAgent(provider.value);
  const posts = todo.value.map(({ id, title, text }) => ({ id, title, text }));
  try {
    const { makeCovers } = await import("../cover-templates");
    const { made, problem } = await makeCovers({
      posts,
      design: design.value,
      authorName: authorName.value,
      provider: provider.value,
      onSaved: (idea) => emit("saved", idea),
      onProgress: (count) => (done.value = count),
      stopped: () => stopping.value,
    });
    if (made === posts.length) emit("close");
    else error.value = `Made ${made} of ${posts.length} covers. ${stopping.value ? "You stopped the rest." : problem}`;
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    working.value = false;
  }
}

async function stop() {
  stopping.value = true;
  await api.cancelPlan();
}

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape" && !working.value) emit("close");
}

onMounted(async () => {
  window.addEventListener("keydown", onKey);
  try {
    const found = await loadAgents();
    agents.value = found.installed;
    provider.value = found.picked;
  } catch (caught) {
    error.value = errorMessage(caught);
  }
});
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div class="pd io" role="dialog" aria-modal="true" aria-label="Make covers from a template">
    <div class="pd-backdrop" @click="working || emit('close')"></div>
    <div class="io-modal">
      <div class="io-head">
        <div class="io-head-text">
          <h2>Make covers for {{ posts.length }} posts</h2>
          <span class="io-source">The AI writes the texts for each post. You can edit every cover afterwards.</span>
        </div>
        <button class="pd-close" title="Close" aria-label="Close" :disabled="working" @click="emit('close')"><Icon name="x" /></button>
      </div>
      <div class="io-body">
        <div v-if="error" class="wp-alert wp-alert-error" role="alert"><Icon name="alertCircle" :size="16" /> <span style="white-space: pre-wrap">{{ error }}</span></div>
        <ReactIsland name="TemplateChoice" :with="choice"><div class="skeleton" style="height: 120px"></div></ReactIsland>
        <label v-if="covered" class="tv-check">
          <input v-model="replace" type="checkbox" :disabled="working" /> Also replace the {{ covered }} {{ covered === 1 ? "cover that exists" : "covers that exist" }}
        </label>
        <p v-if="!agents.length" class="wp-muted">No AI agent found. Set one up in Settings to write the texts.</p>
      </div>
      <div class="pd-foot">
        <label v-if="agents.length" class="tv-agent">
          Written by
          <select v-model="provider" class="wp-select" :disabled="working"><option v-for="agent in agents" :key="agent.id" :value="agent.id">{{ agent.name }}</option></select>
        </label>
        <span v-else></span>
        <div class="pd-foot-right">
          <template v-if="working">
            <span class="wp-muted" role="status">{{ done }} of {{ todo.length }} made</span>
            <button class="pd-btn" :disabled="stopping" @click="stop">{{ stopping ? "Stopping…" : "Stop" }}</button>
          </template>
          <button class="pd-btn pd-btn-primary" :disabled="working || !design || !todo.length || !provider" @click="make">
            <span v-if="working" class="spinner" style="width: 12px; height: 12px; border-width: 1.5px"></span>
            <Icon v-else name="sparkles" :size="12" />
            Make {{ todo.length }} {{ todo.length === 1 ? "cover" : "covers" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
