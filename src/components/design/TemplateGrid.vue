<script setup lang="ts">
import type { CoverTemplate } from "../../design/model";
import DesignView from "./DesignView.vue";

/** Templates to pick one from. */
defineProps<{ templates: CoverTemplate[]; disabled?: boolean }>();
const picked = defineModel<string>({ required: true });
</script>

<template>
  <div class="tg" role="group" aria-label="Templates">
    <button v-for="template in templates" :key="template.id" type="button" class="tg-item" :class="{ active: picked === template.id }" :aria-pressed="picked === template.id" :disabled="disabled" @click="picked = template.id">
      <span class="tg-view"><DesignView :design="template.design" contain /></span>
      <span class="tg-name">{{ template.name }}</span>
    </button>
  </div>
</template>
