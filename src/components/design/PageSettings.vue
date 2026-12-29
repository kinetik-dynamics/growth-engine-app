<script setup lang="ts">
import { computed } from "vue";
import { SIZES, type Align, type Background, type Design, type Direction, type Justify } from "../../design/model";
import ChoiceField from "./ChoiceField.vue";
import ColorField from "./ColorField.vue";
import NumberField from "./NumberField.vue";
import PicturePicker from "./PicturePicker.vue";
import { ALIGN, DIRECTION, JUSTIFY } from "./options";

const props = defineProps<{ design: Design }>();

const size = computed({
  get: () => `${props.design.width}x${props.design.height}`,
  set: (value) => ([props.design.width, props.design.height] = value.split("x").map(Number)),
});
const TYPES: { value: Background["type"]; label: string }[] = [
  { value: "color", label: "Colour" },
  { value: "gradient", label: "Gradient" },
  { value: "image", label: "Image" },
];
</script>

<template>
  <div class="de-settings">
    <h3>Background</h3>
    <ChoiceField v-model="design.background.type" label="Type" :options="TYPES" />
    <ColorField v-model="design.background.color" :label="design.background.type === 'gradient' ? 'From' : design.background.type === 'image' ? 'Colour behind the image' : 'Colour'" />
    <template v-if="design.background.type === 'gradient'">
      <ColorField v-model="design.background.color2" label="To" />
      <NumberField v-model="design.background.angle" label="Angle" :max="360" slider />
    </template>
    <template v-if="design.background.type === 'image'">
      <div class="de-pair">
        <NumberField v-model="design.background.positionX" label="Left to right" :max="100" slider />
        <NumberField v-model="design.background.positionY" label="Top to bottom" :max="100" slider />
      </div>
      <ColorField v-model="design.background.overlay" label="Overlay" />
      <NumberField v-model="design.background.overlayOpacity" label="Overlay strength" :max="100" slider />
      <PicturePicker v-model="design.background.image" />
    </template>

    <h3>Layout</h3>
    <label class="de-field">
      <span>Size</span>
      <select v-model="size" class="wp-select">
        <option v-for="option in SIZES" :key="option.label" :value="`${option.width}x${option.height}`">{{ option.label }} · {{ option.width }}×{{ option.height }}</option>
      </select>
    </label>
    <ChoiceField v-model="(design.direction as Direction)" label="Elements go" :options="DIRECTION" />
    <ChoiceField v-model="(design.justify as Justify)" :label="design.direction === 'row' ? 'Across' : 'Up and down'" :options="JUSTIFY" />
    <ChoiceField v-model="(design.align as Align)" :label="design.direction === 'row' ? 'Up and down' : 'Across'" :options="ALIGN" />
    <div class="de-pair">
      <NumberField v-model="design.gap" label="Gap" :max="300" />
      <NumberField v-model="design.padding" label="Padding" :max="300" />
    </div>
  </div>
</template>
