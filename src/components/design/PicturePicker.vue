<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api, errorMessage } from "../../api";
import { addAsset, builtinUrl, BUILTIN_BACKGROUNDS, loadAsset } from "../../design/assets";
import Icon from "../Icon.vue";

/** Picks a background: one that ships with the app, or one the user added. */
const picked = defineModel<string>({ required: true });

const added = ref<{ ref: string; url: string }[]>([]);
const busy = ref(false);
const error = ref("");
const fileInput = ref<HTMLInputElement | null>(null);

async function load() {
  const refs = (await api.listTemplateBackgrounds()).map((file) => `asset:${file}`);
  const loaded = await Promise.all(refs.map(async (ref) => ({ ref, url: (await loadAsset(ref).catch(() => null)) ?? "" })));
  added.value = loaded.filter((item) => item.url);
}

async function run(action: () => Promise<void>) {
  error.value = "";
  busy.value = true;
  try {
    await action();
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    busy.value = false;
  }
}

async function onFiles(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = [...(input.files ?? [])];
  input.value = "";
  await run(async () => {
    for (const file of files) picked.value = await addAsset(file, true);
    await load();
  });
}

const remove = (ref: string) =>
  run(async () => {
    await api.deleteTemplateAsset(ref.slice("asset:".length));
    await load();
  });

onMounted(() => run(load));
</script>

<template>
  <div class="de-pictures">
    <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" multiple class="ci-file" tabindex="-1" aria-hidden="true" @change="onFiles" />
    <button type="button" class="wp-btn" :disabled="busy" @click="fileInput?.click()"><Icon name="upload" :size="14" /> {{ busy ? "Working…" : "Add backgrounds" }}</button>
    <p v-if="error" class="de-error" role="alert">{{ error }}</p>
    <div class="de-picture-grid">
      <div v-for="(item, index) in added" :key="item.ref" class="de-picture" :class="{ active: picked === item.ref }">
        <button type="button" :aria-label="`Your background ${index + 1}`" :aria-pressed="picked === item.ref" @click="picked = item.ref"><img :src="item.url" alt="" /></button>
        <button v-if="picked !== item.ref" type="button" class="de-picture-x" title="Delete this background" aria-label="Delete this background" :disabled="busy" @click="remove(item.ref)"><Icon name="x" :size="10" /></button>
      </div>
      <div v-for="(ref, index) in BUILTIN_BACKGROUNDS" :key="ref" class="de-picture" :class="{ active: picked === ref }">
        <button type="button" :aria-label="`Background ${index + 1}`" :aria-pressed="picked === ref" @click="picked = ref"><img :src="builtinUrl(ref)" alt="" loading="lazy" /></button>
      </div>
    </div>
  </div>
</template>
