<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api, errorMessage } from "../api";
import DesignEditor from "../components/design/DesignEditor.vue";
import DesignView from "../components/design/DesignView.vue";
import Icon from "../components/Icon.vue";
import { loadTemplates } from "../design/covers";
import { design, textNode, type CoverTemplate, type Design } from "../design/model";

const templates = ref<CoverTemplate[] | null>(null);
const error = ref("");
const confirmDeleteId = ref<string | null>(null);
/** The template in the builder; a null id is a new one. */
const editing = ref<{ id: string | null; name: string; design: Design } | null>(null);

async function run(action: () => Promise<CoverTemplate[]>) {
  error.value = "";
  try {
    templates.value = await action();
  } catch (caught) {
    error.value = errorMessage(caught);
    templates.value ??= [];
  }
}

onMounted(() => run(loadTemplates));

const create = () => (editing.value = { id: null, name: "New template", design: design([textNode("heading")]) });

/** Failures are shown in the builder, which stays open. */
async function save(edited: Design, name: string) {
  templates.value = await api.saveCoverTemplate(editing.value?.id ?? null, name, edited);
}

const duplicate = (template: CoverTemplate) => run(() => api.saveCoverTemplate(null, `${template.name} copy`, template.design));

function remove(id: string) {
  confirmDeleteId.value = null;
  return run(() => api.deleteCoverTemplate(id));
}
</script>

<template>
  <div class="iv">
    <div class="iv-header">
      <div class="iv-header-left"><h1>Templates</h1></div>
      <button class="iv-plan" @click="create"><Icon name="plus" :size="14" /> New template</button>
    </div>
    <div class="iv-body">
      <p class="iv-hint">Cover images are made from these. The AI writes the texts for each post; the design stays the same.</p>
      <div v-if="error" class="alert alert-error" role="alert">{{ error }}</div>

      <div v-if="!templates" class="tv-grid" aria-busy="true"><div v-for="n in 6" :key="n" class="skeleton" style="height: 240px"></div></div>
      <div v-else-if="!templates.length" class="iv-empty">
        <h3>No templates yet</h3>
        <p>Build one with your own background, headings and logo, then use it for every cover.</p>
        <button class="iv-plan" @click="create"><Icon name="plus" :size="14" /> New template</button>
      </div>
      <div v-else class="tv-grid">
        <article v-for="template in templates" :key="template.id" class="tv-card">
          <button type="button" class="tv-view" :aria-label="`Edit ${template.name}`" @click="editing = template"><DesignView :design="template.design" contain /></button>
          <div class="tv-info">
            <h3>{{ template.name }}</h3>
            <span class="wp-muted">{{ template.design.width }}×{{ template.design.height }}</span>
            <span v-if="template.isDefault" class="iv-badge iv-badge-web">Default</span>
          </div>
          <div class="tv-actions">
            <template v-if="confirmDeleteId === template.id">
              <span class="wp-muted">Delete it? Covers already made stay.</span>
              <button class="wp-link" @click="confirmDeleteId = null">Keep</button>
              <button class="wp-link tv-danger" @click="remove(template.id)">Delete</button>
            </template>
            <template v-else>
              <button class="wp-link" @click="editing = template">Edit</button>
              <button class="wp-link" @click="duplicate(template)">Duplicate</button>
              <button v-if="!template.isDefault" class="wp-link" @click="run(() => api.setDefaultCoverTemplate(template.id))">Make default</button>
              <button class="iv-trash" title="Delete template" :aria-label="`Delete ${template.name}`" @click="confirmDeleteId = template.id"><Icon name="trash" :size="14" /></button>
            </template>
          </div>
        </article>
      </div>
    </div>
    <DesignEditor v-if="editing" :design="editing.design" :name="editing.name" :save="save" @close="editing = null" />
  </div>
</template>
