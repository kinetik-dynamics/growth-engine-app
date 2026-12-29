<script setup lang="ts">
import { isText, KIND_LABELS, type DesignNode } from "../../design/model";
import type { IconName } from "../../icons";
import Icon from "../Icon.vue";
import { KIND_ICONS } from "./kinds";

/** The design's elements as an indented list. Rows can be dragged. */
withDefaults(defineProps<{ nodes: DesignNode[]; selectedId: string; depth?: number }>(), { depth: 0 });
const emit = defineEmits<{ select: [id: string]; drag: [event: PointerEvent, id: string] }>();

const label = (node: DesignNode) => (isText(node) && node.text.trim() ? node.text.trim().split("\n")[0] : KIND_LABELS[node.type]);
const icon = (node: DesignNode): IconName => KIND_ICONS[node.type];
</script>

<template>
  <template v-for="node in nodes" :key="node.id">
    <button
      type="button"
      class="de-layer"
      :class="{ active: selectedId === node.id }"
      :style="{ paddingLeft: `${8 + depth * 14}px` }"
      :data-layer="node.id"
      :title="KIND_LABELS[node.type]"
      @click="emit('select', node.id)"
      @pointerdown="emit('drag', $event, node.id)"
    >
      <Icon :name="icon(node)" :size="13" /> <span>{{ label(node) }}</span>
    </button>
    <LayerTree v-if="node.type === 'group'" :nodes="node.children" :selected-id="selectedId" :depth="depth + 1" @select="emit('select', $event)" @drag="(event, id) => emit('drag', event, id)" />
  </template>
</template>
