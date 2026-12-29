<script setup lang="ts">
import { computed, ref } from "vue";
import { errorMessage } from "../../api";
import { addAsset } from "../../design/assets";
import { FONTS } from "../../design/fonts";
import { isText, type DesignNode, type Pin } from "../../design/model";
import Icon from "../Icon.vue";
import ChoiceField from "./ChoiceField.vue";
import ColorField from "./ColorField.vue";
import NumberField from "./NumberField.vue";
import { ALIGN, DIRECTION, JUSTIFY } from "./options";

/** The settings of the selected element. */
const props = defineProps<{
  node: DesignNode;
  /** Directly on the page, so it can stick to a corner. */
  onPage: boolean;
  /** A template says what the AI writes; a finished cover only has its words. */
  template: boolean;
}>();

const text = computed(() => (isText(props.node) ? props.node : null));
const boxed = computed(() => (props.node.type === "group" ? props.node : text.value));
const WEIGHTS = [400, 500, 600, 700, 800];
const MARKERS = ["•", "✓", "→", "–", "1."];
const PINS: { value: Pin; label: string }[] = [
  { value: "", label: "In the flow" },
  { value: "tl", label: "Top left corner" },
  { value: "tr", label: "Top right corner" },
  { value: "bl", label: "Bottom left corner" },
  { value: "br", label: "Bottom right corner" },
];

const fileInput = ref<HTMLInputElement | null>(null);
const error = ref("");

async function onFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file || props.node.type !== "image") return;
  error.value = "";
  try {
    props.node.src = await addAsset(file, false);
  } catch (caught) {
    error.value = errorMessage(caught);
  }
}
</script>

<template>
  <div class="de-settings">
    <template v-if="text">
      <label class="de-field">
        <span>{{ template && text.source === "ai" ? "Sample text" : text.type === "list" ? "Text, one item per line" : "Text" }}</span>
        <textarea v-model="text.text" class="wp-input" data-first rows="3"></textarea>
      </label>
      <template v-if="template">
        <ChoiceField v-model="text.source" label="Written by" :options="[{ value: 'ai', label: 'AI, for each post' }, { value: 'fixed', label: 'Always this text' }]" />
        <template v-if="text.source === 'ai'">
          <label class="de-field">
            <span>What the AI should write</span>
            <textarea v-model="text.hint" class="wp-input" rows="2" maxlength="300"></textarea>
          </label>
          <NumberField v-model="text.maxChars" label="Longest, in characters" :min="1" :max="600" />
        </template>
      </template>

      <h3>Type</h3>
      <div class="de-pair">
        <label class="de-field">
          <span>Font</span>
          <select v-model="text.font" class="wp-select"><option v-for="font in FONTS" :key="font">{{ font }}</option></select>
        </label>
        <label class="de-field">
          <span>Weight</span>
          <select v-model.number="text.weight" class="wp-select"><option v-for="weight in WEIGHTS" :key="weight" :value="weight">{{ weight }}</option></select>
        </label>
        <NumberField v-model="text.size" label="Size" :min="8" :max="400" />
        <NumberField v-model="text.lineHeight" label="Line height" :min="0.5" :max="3" :step="0.05" />
        <NumberField v-model="text.letterSpacing" label="Letter spacing" :min="-10" :max="40" :step="0.5" />
      </div>
      <ColorField v-model="text.color" label="Text colour" />
      <ChoiceField v-if="text.type !== 'badge'" v-model="text.align" label="Align" :options="[{ value: 'left', label: 'Left' }, { value: 'center', label: 'Middle' }, { value: 'right', label: 'Right' }]" />
      <label class="de-check"><input v-model="text.italic" type="checkbox" /> Italic</label>
      <label class="de-check"><input v-model="text.uppercase" type="checkbox" /> Capital letters</label>
      <div v-if="text.type === 'list'" class="de-pair">
        <label class="de-field">
          <span>Bullet</span>
          <select v-model="text.marker" class="wp-select">
            <option value="">None</option>
            <option v-for="marker in MARKERS" :key="marker" :value="marker">{{ marker }}</option>
          </select>
        </label>
        <ColorField v-model="text.markerColor" label="Bullet colour" />
      </div>
    </template>

    <template v-else-if="node.type === 'group'">
      <h3>Layout</h3>
      <ChoiceField v-model="node.direction" label="Elements go" :options="DIRECTION" />
      <ChoiceField v-model="node.justify" :label="node.direction === 'row' ? 'Across' : 'Up and down'" :options="JUSTIFY" />
      <ChoiceField v-model="node.align" :label="node.direction === 'row' ? 'Up and down' : 'Across'" :options="ALIGN" />
      <div class="de-pair">
        <NumberField v-model="node.gap" label="Gap" :max="300" />
        <NumberField v-model="node.padding" label="Padding" :max="300" />
      </div>
    </template>

    <template v-else-if="node.type === 'image'">
      <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" class="ci-file" tabindex="-1" aria-hidden="true" @change="onFile" />
      <button type="button" class="wp-btn" @click="fileInput?.click()"><Icon name="upload" :size="14" /> {{ node.src ? "Replace image" : "Pick an image or logo" }}</button>
      <p v-if="error" class="de-error" role="alert">{{ error }}</p>
      <div class="de-pair">
        <NumberField v-model="node.width" label="Width" :min="8" />
        <NumberField v-model="node.height" label="Height" :min="8" />
      </div>
      <ChoiceField v-model="node.fit" label="Fit" :options="[{ value: 'contain', label: 'Show all of it' }, { value: 'cover', label: 'Fill and crop' }]" />
      <NumberField v-model="node.radius" label="Rounded corners" :max="700" />
    </template>

    <template v-else-if="node.type === 'divider'">
      <ColorField v-model="node.color" label="Colour" />
      <div class="de-pair">
        <NumberField v-model="node.width" label="Width (0 fills)" />
        <NumberField v-model="node.thickness" label="Thickness" :min="1" :max="100" />
      </div>
    </template>

    <template v-if="boxed">
      <h3>Box</h3>
      <ColorField v-model="boxed.fill" label="Background" optional />
      <NumberField v-if="boxed.fill" v-model="boxed.fillOpacity" label="Background strength" :max="100" slider />
      <div class="de-pair">
        <NumberField v-model="boxed.radius" label="Rounded corners" :max="999" />
        <NumberField v-model="boxed.borderWidth" label="Border" :max="40" />
      </div>
      <ColorField v-if="boxed.borderWidth" v-model="boxed.borderColor" label="Border colour" />
    </template>

    <h3>Place</h3>
    <label v-if="onPage" class="de-field">
      <span>Position</span>
      <select v-model="node.pin" class="wp-select"><option v-for="pin in PINS" :key="pin.value" :value="pin.value">{{ pin.label }}</option></select>
    </label>
    <label v-if="!node.pin" class="de-check"><input v-model="node.grow" type="checkbox" /> Take the free space</label>
  </div>
</template>
