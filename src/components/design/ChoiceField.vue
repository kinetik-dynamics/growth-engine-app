<script setup lang="ts" generic="T extends string">
defineProps<{ label: string; options: { value: T; label: string }[] }>();
const value = defineModel<T>({ required: true });
</script>

<template>
  <div class="de-field" role="group" :aria-label="label">
    <span>{{ label }}</span>
    <div class="de-choice">
      <button v-for="option in options" :key="option.value" type="button" :class="{ active: value === option.value }" :aria-pressed="value === option.value" @click="value = option.value">
        {{ option.label }}
      </button>
    </div>
  </div>
</template>
