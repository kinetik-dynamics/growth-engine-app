<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import type { Design } from "../../design/model";
import { drawDesign, fitTexts, prepareDesign } from "../../design/render";

/** A design scaled to the width (and, with `contain`, the height) it is given. */
const props = defineProps<{ design: Design; editing?: boolean; contain?: boolean; selectedId?: string }>();
const emit = defineEmits<{ drawn: [] }>();

const root = ref<HTMLElement | null>(null);
const host = ref<HTMLElement | null>(null);
const size = ref({ width: 0, height: 0 });
let request = 0;
let observer: ResizeObserver | undefined;

function measure() {
  const el = root.value;
  if (!el || !el.clientWidth) return;
  const { width, height } = props.design;
  const scale = props.contain ? Math.min(el.clientWidth / width, el.clientHeight / height) : el.clientWidth / width;
  size.value = { width: width * scale, height: height * scale };
  const page = host.value?.firstElementChild as HTMLElement | null;
  if (page) Object.assign(page.style, { transform: `scale(${scale})`, transformOrigin: "0 0" });
}

function mark() {
  host.value?.querySelectorAll<HTMLElement>("[data-node]").forEach((el) => el.classList.toggle("de-selected", el.dataset.node === props.selectedId));
}

async function draw() {
  const mine = ++request;
  const urls = await prepareDesign(props.design);
  if (mine !== request || !host.value) return; // a newer change is being drawn
  const page = drawDesign(props.design, urls, props.editing);
  host.value.replaceChildren(page);
  measure();
  fitTexts(page);
  mark();
  emit("drawn");
}

watch(() => props.design, draw, { deep: true });
watch(() => props.selectedId, mark);

onMounted(() => {
  observer = new ResizeObserver(measure);
  observer.observe(root.value!);
  draw();
});
onUnmounted(() => {
  request++;
  observer?.disconnect();
});
</script>

<template>
  <div ref="root" class="dv" :class="{ 'dv-contain': contain }" :style="contain ? undefined : { aspectRatio: `${design.width} / ${design.height}` }">
    <div ref="host" class="dv-host" :style="{ width: `${size.width}px`, height: `${size.height}px` }"></div>
  </div>
</template>
