<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { api, errorMessage, type SignalSite, type SignalSites } from "../api";
import Icon from "./Icon.vue";

/** Tells Settings whether an edit is unsaved and how many sites there are, for its side panel. */
const emit = defineEmits<{ dirty: [dirty: boolean]; count: [count: number] }>();

const loaded = ref(false);
const sites = ref<SignalSite[]>([]);
const saved = ref<SignalSite[]>([]);
const isDefault = ref(true);
const saving = ref(false);
const error = ref("");
const notice = ref("");
const confirmingReset = ref(false);

const copy = (list: SignalSite[]) => list.map((site) => ({ ...site }));
const dirty = computed(() => loaded.value && JSON.stringify(sites.value) !== JSON.stringify(saved.value));
watch(dirty, (value) => emit("dirty", value));

function apply(result: SignalSites) {
  sites.value = copy(result.sites);
  saved.value = copy(result.sites);
  isDefault.value = result.isDefault;
  emit("count", result.sites.length);
}

onMounted(async () => {
  try {
    apply(await api.getSignalSites());
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    loaded.value = true;
  }
});

const nameInputs = ref<HTMLInputElement[]>([]);

function add() {
  notice.value = "";
  sites.value.push({ name: "", domain: "", focus: "" });
  setTimeout(() => nameInputs.value[sites.value.length - 1]?.focus());
}

function remove(index: number) {
  notice.value = "";
  sites.value.splice(index, 1);
}

async function save() {
  error.value = notice.value = "";
  saving.value = true;
  try {
    apply(await api.saveSignalSites(sites.value));
    notice.value = "Saved. The next signal check searches only these websites.";
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    saving.value = false;
  }
}

async function reset() {
  error.value = notice.value = "";
  confirmingReset.value = false;
  try {
    apply(await api.resetSignalSites());
    notice.value = "Back to the built-in websites.";
  } catch (caught) {
    error.value = errorMessage(caught);
  }
}

defineExpose({ dirty });
</script>

<template>
  <div class="pub-section">
    <div class="pub-section-head st-section-head">
      <div>
        <h2>Signal websites</h2>
        <p>
          When you press <b>Find signals</b> on the Queue, the AI agent searches only these websites for what each lead posted, is hiring for or
          is looking for, and tags what it finds with your offers and ICPs. Links to any other website are dropped.
        </p>
      </div>
      <span class="st-pill" :class="isDefault ? 'info' : 'ok'">{{ isDefault ? "Built-in" : "Customised" }}</span>
    </div>

    <div v-if="!loaded" class="skeleton" style="height: 360px" aria-busy="true"></div>

    <div v-else class="sg-table">
      <div class="sg-row sg-head" aria-hidden="true">
        <span>Name</span>
        <span>Website</span>
        <span>What to look for</span>
        <span></span>
      </div>
      <div v-if="!sites.length" class="sg-empty">No websites yet. Add one so the agent has somewhere to look.</div>
      <div v-for="(site, index) in sites" :key="index" class="sg-row">
        <input
          ref="nameInputs"
          v-model="site.name"
          class="sk-name"
          placeholder="LinkedIn"
          :aria-label="`Name of website ${index + 1}`"
          @input="notice = ''"
        />
        <input
          v-model="site.domain"
          class="sk-name"
          placeholder="linkedin.com"
          spellcheck="false"
          :aria-label="`Address of website ${index + 1}`"
          @input="notice = ''"
        />
        <input
          v-model="site.focus"
          class="sk-name"
          placeholder="Posts, comments and job openings"
          :aria-label="`What to look for on website ${index + 1}`"
          @input="notice = ''"
        />
        <button type="button" class="st-tool-x sg-remove" :title="`Remove ${site.name || site.domain || 'this website'}`" @click="remove(index)">
          <Icon name="trash" :size="14" />
        </button>
      </div>
      <div class="sg-foot">
        <button type="button" class="st-btn" @click="add"><Icon name="plus" :size="14" /> Add website</button>
        <span class="st-hint">{{ sites.length }} {{ sites.length === 1 ? "website" : "websites" }} · subdomains count too (uk.linkedin.com)</span>
      </div>
    </div>

    <div v-if="error" class="alert alert-error" role="alert">{{ error }}</div>
    <div v-if="notice" class="alert alert-success" role="status">{{ notice }}</div>

    <div class="st-actions">
      <div class="sk-actions-left">
        <div v-if="confirmingReset" class="st-confirm">
          <span>Replace your list with the built-in websites?</span>
          <button class="btn btn-sm btn-danger-solid" @click="reset">Reset list</button>
          <button class="btn btn-sm" @click="confirmingReset = false">Keep mine</button>
        </div>
        <button v-else-if="!isDefault || dirty" class="st-btn" @click="confirmingReset = true"><Icon name="refresh" :size="14" /> Reset to built-in</button>
      </div>
      <div class="sk-actions-right">
        <button v-if="dirty" class="btn" :disabled="saving" @click="apply({ sites: saved, isDefault })">Discard changes</button>
        <button class="btn btn-primary" :disabled="saving || !dirty" @click="save">
          <span v-if="saving" class="spinner"></span>
          {{ saving ? "Saving…" : dirty ? "Save websites" : "Saved" }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sg-table { border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; overflow: hidden; }
.sg-row { display: grid; grid-template-columns: minmax(120px, 1fr) minmax(140px, 1fr) minmax(200px, 2fr) 28px; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid #f3f4f6; }
.sg-head { background: #f9fafb; border-bottom: 1px solid #e5e7eb; font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; }
.sg-row input { width: 100%; min-width: 0; }
.sg-remove { width: 28px; height: 28px; }
.sg-empty { padding: 20px 12px; text-align: center; font-size: 12px; color: #6b7280; border-bottom: 1px solid #f3f4f6; }
.sg-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; background: #f9fafb; }
</style>
