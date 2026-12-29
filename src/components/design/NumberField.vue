<script setup lang="ts">
/** A number kept within its limits, also while the field is being edited. */
const props = withDefaults(defineProps<{ label: string; min?: number; max?: number; step?: number; slider?: boolean }>(), { min: 0, max: 2000, step: 1 });
const value = defineModel<number>({ required: true });

function set(event: Event) {
  const input = event.target as HTMLInputElement;
  const next = input.valueAsNumber;
  if (Number.isFinite(next)) value.value = Math.min(props.max, Math.max(props.min, next));
  if (event.type === "change") input.value = String(value.value);
}
</script>

<template>
  <label class="de-field">
    <span>{{ label }}<b v-if="slider">{{ value }}</b></span>
    <input v-if="slider" type="range" :min="min" :max="max" :step="step" :value="value" @input="set" />
    <input v-else type="number" class="wp-input" :min="min" :max="max" :step="step" :value="value" @input="set" @change="set" />
  </label>
</template>
