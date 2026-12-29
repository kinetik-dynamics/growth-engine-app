<script setup lang="ts">
/** A colour, with "none" when `optional`. */
const props = defineProps<{ label: string; optional?: boolean }>();
const color = defineModel<string>({ required: true });

function type(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = input.value.trim().replace(/^#?/, "#");
  if (/^#[0-9a-f]{6}$/i.test(value)) color.value = value.toLowerCase();
  else if (!input.value.trim() && props.optional) color.value = "";
  else input.value = color.value;
}
</script>

<template>
  <div class="de-field">
    <span>{{ label }}</span>
    <div class="de-color">
      <input type="color" :value="color || '#ffffff'" :class="{ none: !color }" :aria-label="label" @input="color = ($event.target as HTMLInputElement).value" />
      <input type="text" class="wp-input" :value="color" :placeholder="optional ? 'None' : '#000000'" :aria-label="`${label} code`" maxlength="7" @change="type" />
      <button v-if="optional && color" type="button" class="wp-link" @click="color = ''">Clear</button>
    </div>
  </div>
</template>
