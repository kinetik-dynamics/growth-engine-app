<script setup lang="ts" generic="Name extends ScreenName">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { errorMessage } from "../api";
import type { mount, ScreenName, ScreenProps } from "../cover-templates";

/** Shows one of the template screens, which are React components. They are loaded on first use. */
const props = defineProps<{ name: Name; with: ScreenProps<Name> }>();

const host = ref<HTMLElement | null>(null);
const loading = ref(true);
const error = ref("");
let screen: ReturnType<typeof mount<Name>> | undefined;
let gone = false;

watch(() => props.with, (next) => screen?.render(next));

onMounted(async () => {
  try {
    const templates = await import("../cover-templates");
    // One that can't be read is reported by the screen itself, next to the built-in templates.
    await templates.loadCustomTemplates().catch(() => {});
    if (gone) return;
    screen = templates.mount(host.value!, props.name);
    screen.render(props.with);
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  gone = true;
  screen?.unmount();
});
</script>

<template>
  <div>
    <slot v-if="loading" />
    <div v-if="error" class="wp-alert wp-alert-error" role="alert"><span>The templates couldn't be loaded. {{ error }}</span></div>
    <div ref="host" class="tpl-root"></div>
  </div>
</template>
