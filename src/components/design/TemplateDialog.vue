<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { api, errorMessage, type CliStatus, type Idea } from "../../api";
import { loadAgents, loadTemplates, makeCovers, rememberAgent, saveCover, startDesign, writeDesign } from "../../design/covers";
import { aiTexts, type CoverTemplate, type Design } from "../../design/model";
import Icon from "../Icon.vue";
import TemplateGrid from "./TemplateGrid.vue";

/** Picks a template and has the AI agent make covers with it, for one post or for many. */
const props = defineProps<{
  posts: { id: string; title: string; text: string; hasCover: boolean }[];
  /** Makes this channel's own image instead of the cover. Only for one post. */
  channelId?: string | null;
}>();
const emit = defineEmits<{ close: []; saved: [idea: Idea]; write: [design: Design] }>();

const templates = ref<CoverTemplate[]>([]);
const templateId = ref("");
const agents = ref<CliStatus[]>([]);
const provider = ref("");
const replace = ref(false);
const loading = ref(true);
const working = ref(false);
const stopping = ref(false);
const done = ref(0);
const error = ref("");

const single = computed(() => props.posts.length === 1);
const covered = computed(() => props.posts.filter((post) => post.hasCover).length);
const todo = computed(() => (single.value || replace.value ? props.posts : props.posts.filter((post) => !post.hasCover)));
const template = computed(() => templates.value.find((item) => item.id === templateId.value) ?? null);
const needsAgent = computed(() => !!template.value && aiTexts(template.value.design).length > 0);
const ready = computed(() => !!template.value && todo.value.length > 0 && (!needsAgent.value || provider.value !== ""));

async function make() {
  if (!template.value) return;
  const { design } = template.value;
  error.value = "";
  done.value = 0;
  stopping.value = false;
  working.value = true;
  if (provider.value) rememberAgent(provider.value);
  try {
    if (single.value) {
      const filled = await writeDesign(design, props.posts[0], provider.value);
      if (stopping.value) return;
      emit("saved", await saveCover(props.posts[0].id, props.channelId ?? null, filled));
      emit("close");
      return;
    }
    const posts = todo.value;
    const { made, problem } = await makeCovers({
      posts, design, provider: provider.value, onSaved: (idea) => emit("saved", idea), onProgress: (count) => (done.value = count), stopped: () => stopping.value,
    });
    if (made === posts.length) emit("close");
    else error.value = `Made ${made} of ${posts.length} covers. ${stopping.value ? "You stopped the rest." : problem}`;
  } catch (caught) {
    if (!stopping.value) error.value = errorMessage(caught);
  } finally {
    working.value = false;
  }
}

async function stop() {
  stopping.value = true;
  await api.cancelPlan();
}

function writeByHand() {
  if (template.value) emit("write", startDesign(template.value.design, props.posts[0]));
}

function onKey(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  event.stopPropagation(); // the dialog under this one stays open
  if (!working.value) emit("close");
}

onMounted(async () => {
  window.addEventListener("keydown", onKey, true);
  try {
    const [loaded, found] = await Promise.all([loadTemplates(), loadAgents()]);
    templates.value = loaded;
    templateId.value = (loaded.find((item) => item.isDefault) ?? loaded[0])?.id ?? "";
    agents.value = found.installed;
    provider.value = found.picked;
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    loading.value = false;
  }
});
onUnmounted(() => window.removeEventListener("keydown", onKey, true));
</script>

<template>
  <Teleport to="body">
    <div class="pd io td" role="dialog" aria-modal="true" aria-label="Use a template">
      <div class="pd-backdrop" @click="working || emit('close')"></div>
      <div class="io-modal pe-modal">
        <div class="io-head">
          <div class="io-head-text">
            <h2>{{ single ? "Use a template" : `Make covers for ${posts.length} posts` }}</h2>
            <span class="io-source">The AI writes the texts from {{ single ? "the post" : "each post" }}. You can change them afterwards.</span>
          </div>
          <button class="pd-close" title="Close" aria-label="Close" :disabled="working" @click="emit('close')"><Icon name="x" /></button>
        </div>
        <div class="io-body">
          <div v-if="error" class="wp-alert wp-alert-error" role="alert"><Icon name="alertCircle" :size="16" /> <span style="white-space: pre-wrap">{{ error }}</span></div>
          <div v-if="loading" class="skeleton" style="height: 240px"></div>
          <p v-else-if="!templates.length" class="wp-muted">No templates yet. Make one under Content &gt; Templates.</p>
          <TemplateGrid v-else v-model="templateId" :templates="templates" :disabled="working" />
          <label v-if="!single && covered" class="de-check">
            <input v-model="replace" type="checkbox" :disabled="working" /> Also replace the {{ covered }} {{ covered === 1 ? "cover that exists" : "covers that exist" }}
          </label>
          <p v-if="!loading && needsAgent && !agents.length" class="wp-muted">No AI agent found. Set one up in Settings, or write the texts yourself.</p>
        </div>
        <div class="pd-foot">
          <label v-if="agents.length" class="td-agent">Written by <select v-model="provider" class="wp-select" :disabled="working"><option v-for="agent in agents" :key="agent.id" :value="agent.id">{{ agent.name }}</option></select></label>
          <span v-else></span>
          <div class="pd-foot-right">
            <template v-if="working">
              <span class="wp-muted" role="status">{{ single ? "Writing the texts…" : `${done} of ${todo.length} made` }}</span>
              <button class="pd-btn" :disabled="stopping" @click="stop">{{ stopping ? "Stopping…" : "Stop" }}</button>
            </template>
            <button v-else-if="single" class="pd-btn" :disabled="!template" @click="writeByHand">Write it myself</button>
            <button class="pd-btn pd-btn-primary" :disabled="working || !ready" @click="make">
              <span v-if="working" class="spinner" style="width: 12px; height: 12px; border-width: 1.5px"></span>
              <Icon v-else name="sparkles" :size="12" />
              {{ single ? "Make cover" : `Make ${todo.length} ${todo.length === 1 ? "cover" : "covers"}` }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
