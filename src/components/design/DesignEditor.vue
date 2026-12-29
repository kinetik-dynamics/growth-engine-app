<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { errorMessage } from "../../api";
import { useNodeDrag, type Dragged } from "../../design/drag";
import {
  childrenOf, copy, createNode, duplicateNode, insertNode, KIND_LABELS, locate, moveNode, PAGE_ID, removeNode, type Design, type NodeKind,
} from "../../design/model";
import Icon from "../Icon.vue";
import DesignView from "./DesignView.vue";
import { KIND_ICONS } from "./kinds";
import LayerTree from "./LayerTree.vue";
import NodeSettings from "./NodeSettings.vue";
import PageSettings from "./PageSettings.vue";

/** The page builder: elements on the left, the page in the middle, settings on the right. */
const props = defineProps<{
  design: Design;
  /** Set for a template; a finished cover has no name. */
  name?: string;
  save: (design: Design, name: string) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const isTemplate = props.name !== undefined;
const KINDS = Object.keys(KIND_LABELS) as NodeKind[];

const draft = ref<Design>(copy(props.design));
const title = ref(props.name ?? "");
const selectedId = ref<string>(PAGE_ID);
const selected = computed(() => locate(draft.value, selectedId.value));
const stage = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const saving = ref(false);
const error = ref("");
const confirmingClose = ref(false);

/* Undo: a snapshot once the user pauses, so typing a word is one step */
const history = ref<string[]>([JSON.stringify(draft.value)]);
const step = ref(0);
let timer: number | undefined;

function remember() {
  window.clearTimeout(timer);
  const now = JSON.stringify(draft.value);
  if (now === history.value[step.value]) return;
  history.value = [...history.value.slice(Math.max(0, step.value - 98), step.value + 1), now];
  step.value = history.value.length - 1;
}

watch(draft, () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(remember, 400);
}, { deep: true });

function travel(by: 1 | -1) {
  remember();
  const next = history.value[step.value + by];
  if (next === undefined) return;
  step.value += by;
  draft.value = JSON.parse(next);
}

const dirty = computed(() => title.value !== (props.name ?? "") || JSON.stringify(draft.value) !== history.value[0] || history.value.length > 99);

/* Editing */
function add(kind: NodeKind) {
  if (dragging.value) return; // the click that ends a drag
  const node = createNode(kind);
  const place = selected.value;
  if (place?.node.type === "group") place.node.children.push(node);
  else if (place) insertNode(draft.value, node, place.parentId, place.index + 1);
  else draft.value.children.push(node);
  selectedId.value = node.id;
}

function onDrop(dragged: Dragged, { parentId, index }: { parentId: string; index: number }) {
  if ("add" in dragged) {
    const node = createNode(dragged.add);
    insertNode(draft.value, node, parentId, index);
    selectedId.value = node.id;
    return;
  }
  moveNode(draft.value, dragged.move, parentId, index);
  // Dropping an element somewhere puts it in the flow there.
  const moved = locate(draft.value, dragged.move);
  if (moved) moved.node.pin = "";
}

const { start, dragging, line } = useNodeDrag(() => draft.value, () => stage.value?.querySelector<HTMLElement>(".dv-host") ?? null, onDrop);

function onStageDown(event: PointerEvent) {
  const id = (event.target as HTMLElement).closest<HTMLElement>("[data-node]")?.dataset.node;
  selectedId.value = id ?? PAGE_ID;
  if (!id) return;
  event.preventDefault(); // no text selection while dragging
  (document.activeElement as HTMLElement | null)?.blur();
  start(event, { move: id });
}

/** Double-clicking a text goes straight to its words. */
async function editText() {
  await nextTick();
  panel.value?.querySelector<HTMLTextAreaElement>("[data-first]")?.select();
}

function duplicate() {
  selectedId.value = duplicateNode(draft.value, selectedId.value) ?? selectedId.value;
}

function remove() {
  const place = selected.value;
  if (!place) return;
  removeNode(draft.value, place.node.id);
  selectedId.value = place.parentId;
}

/** One place earlier or later in its group, for the keyboard and small moves. */
function shift(by: 1 | -1) {
  const place = selected.value;
  const siblings = place && childrenOf(draft.value, place.parentId);
  if (!place || !siblings || !siblings[place.index + by]) return;
  moveNode(draft.value, place.node.id, place.parentId, place.index + (by === 1 ? 2 : -1));
}

/* Closing */
function close() {
  if (saving.value) return;
  if (dirty.value) confirmingClose.value = true;
  else emit("close");
}

async function submit() {
  if (saving.value) return;
  error.value = "";
  if (isTemplate && !title.value.trim()) {
    error.value = "Give the template a name.";
    return;
  }
  saving.value = true;
  try {
    await props.save(copy(draft.value), title.value.trim());
    emit("close");
  } catch (caught) {
    error.value = errorMessage(caught);
  } finally {
    saving.value = false;
  }
}

/** Runs before the dialogs under the editor, which also listen for Escape. */
function onKey(event: KeyboardEvent) {
  const typing = (event.target as HTMLElement).closest?.("input:not([type=range]):not([type=checkbox]), textarea, select");
  const command = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (event.key === "Escape") {
    event.preventDefault();
    if (confirmingClose.value) confirmingClose.value = false;
    else close();
  } else if (typing) return event.stopPropagation();
  else if (command && (key === "y" || (key === "z" && event.shiftKey))) travel(1);
  else if (command && key === "z") travel(-1);
  else if (command && key === "d") duplicate();
  else if (event.key === "Delete" || event.key === "Backspace") remove();
  else return;
  event.preventDefault();
  event.stopPropagation();
}

onMounted(() => window.addEventListener("keydown", onKey, true));
onUnmounted(() => {
  window.removeEventListener("keydown", onKey, true);
  window.clearTimeout(timer);
});
</script>

<template>
  <Teleport to="body">
    <div class="de" role="dialog" aria-modal="true" :aria-label="isTemplate ? 'Edit template' : 'Edit cover'" :class="{ 'de-dragging': dragging }">
      <header class="de-head">
        <button class="wp-back" title="Close" aria-label="Close" :disabled="saving" @click="close"><Icon name="arrowLeft" /></button>
        <input v-if="isTemplate" v-model="title" class="wp-input de-name" placeholder="Template name" aria-label="Template name" maxlength="80" />
        <h1 v-else>Edit cover</h1>
        <div class="de-head-tools">
          <button class="pd-close" title="Undo (Ctrl+Z)" aria-label="Undo" :disabled="step === 0 && !dirty" @click="travel(-1)"><Icon name="undo" :size="15" /></button>
          <button class="pd-close" title="Redo (Ctrl+Y)" aria-label="Redo" :disabled="step >= history.length - 1" @click="travel(1)"><Icon name="redo" :size="15" /></button>
        </div>
        <span v-if="error" class="de-error" role="alert">{{ error }}</span>
        <div class="wp-actions">
          <template v-if="confirmingClose">
            <span class="wp-muted">Close without saving?</span>
            <button class="wp-btn" @click="confirmingClose = false">Keep editing</button>
            <button class="wp-btn wp-btn-danger" @click="emit('close')">Discard changes</button>
          </template>
          <template v-else>
            <button class="wp-btn" :disabled="saving" @click="close">Cancel</button>
            <button class="wp-btn wp-btn-primary" :disabled="saving" @click="submit">{{ saving ? "Saving…" : isTemplate ? "Save template" : "Save cover" }}</button>
          </template>
        </div>
      </header>

      <div class="de-body">
        <aside class="de-left">
          <h3>Add</h3>
          <div class="de-palette">
            <button v-for="kind in KINDS" :key="kind" type="button" title="Click to add, or drag onto the page" @click="add(kind)" @pointerdown="start($event, { add: kind })">
              <Icon :name="KIND_ICONS[kind]" :size="16" /> {{ KIND_LABELS[kind] }}
            </button>
          </div>
          <h3>Layers</h3>
          <button type="button" class="de-layer" :class="{ active: !selected }" @click="selectedId = PAGE_ID"><Icon name="monitor" :size="13" /> <span>Page and background</span></button>
          <LayerTree :nodes="draft.children" :selected-id="selectedId" :depth="1" @select="selectedId = $event" @drag="(event, id) => start(event, { move: id })" />
        </aside>

        <main ref="stage" class="de-stage" @pointerdown="onStageDown" @dblclick="editText">
          <DesignView :design="draft" editing contain :selected-id="selectedId" />
        </main>

        <aside ref="panel" class="de-right">
          <div class="de-panel-head">
            <b>{{ selected ? KIND_LABELS[selected.node.type] : "Page" }}</b>
            <div v-if="selected">
              <button class="pd-close" title="Move earlier" aria-label="Move earlier" :disabled="selected.index === 0" @click="shift(-1)"><Icon name="arrowUp" :size="14" /></button>
              <button class="pd-close" title="Move later" aria-label="Move later" :disabled="selected.index === selected.list.length - 1" @click="shift(1)"><Icon name="arrowDown" :size="14" /></button>
              <button class="pd-close" title="Duplicate (Ctrl+D)" aria-label="Duplicate" @click="duplicate"><Icon name="copy" :size="14" /></button>
              <button class="pd-close" title="Delete (Del)" aria-label="Delete" @click="remove"><Icon name="trash" :size="14" /></button>
            </div>
          </div>
          <NodeSettings v-if="selected" :key="selectedId" :node="selected.node" :on-page="selected.parentId === PAGE_ID" :template="isTemplate" />
          <PageSettings v-else :design="draft" />
        </aside>
      </div>
      <div v-if="line" class="de-line" :style="{ left: `${line.left}px`, top: `${line.top}px`, width: `${line.width}px`, height: `${line.height}px` }"></div>
    </div>
  </Teleport>
</template>
