import { onUnmounted, ref } from "vue";
import { childrenOf, contains, locate, PAGE_ID, type Design, type Direction, type NodeKind } from "./model";

/** What is dragged: an element already in the design, or a new one from the palette. */
export type Dragged = { move: string } | { add: NodeKind };

interface Drop {
  parentId: string;
  index: number;
}

const START_AFTER = 5;
/** This close to a group's edge means next to the group, not inside it. */
const EDGE = 10;

/**
 * Dragging with pointer events: the desktop window keeps HTML drag and drop
 * for itself. Works on the canvas ([data-node]) and in the layer list ([data-layer]).
 */
export function useNodeDrag(design: () => Design, canvas: () => HTMLElement | null, onDrop: (dragged: Dragged, drop: Drop) => void) {
  const dragging = ref(false);
  /** Where the element would land, in window coordinates. */
  const line = ref<{ left: number; top: number; width: number; height: number } | null>(null);
  let dragged: Dragged | null = null;
  let from = { x: 0, y: 0 };
  let drop: Drop | null = null;

  const directionOf = (id: string): Direction => {
    if (id === PAGE_ID) return design().direction;
    const node = locate(design(), id)?.node;
    return node?.type === "group" ? node.direction : "column";
  };
  const isDragged = (id: string) => {
    const moving = dragged && "move" in dragged ? locate(design(), dragged.move)?.node : null;
    return !!moving && contains(moving, id);
  };

  function mark(rect: DOMRect, side: "before" | "after", direction: Direction) {
    const row = direction === "row";
    line.value = row
      ? { left: (side === "before" ? rect.left : rect.right) - 2, top: rect.top, width: 4, height: rect.height }
      : { left: rect.left, top: (side === "before" ? rect.top : rect.bottom) - 2, width: rect.width, height: 4 };
  }

  function overLayer(row: HTMLElement, y: number) {
    const place = locate(design(), row.dataset.layer!);
    if (!place || isDragged(place.node.id)) return;
    const rect = row.getBoundingClientRect();
    const at = (y - rect.top) / rect.height;
    if (place.node.type === "group" && at > 0.3 && at < 0.7) {
      drop = { parentId: place.node.id, index: place.node.children.length };
      line.value = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      return;
    }
    drop = { parentId: place.parentId, index: place.index + (at < 0.5 ? 0 : 1) };
    mark(rect, at < 0.5 ? "before" : "after", "column");
  }

  function overCanvas(page: HTMLElement, target: HTMLElement | null, x: number, y: number) {
    // The innermost group under the pointer, unless the pointer is on its edge.
    let id = target?.dataset.node ?? PAGE_ID;
    while (id !== PAGE_ID) {
      const place = locate(design(), id);
      if (!place) return;
      const el = page.querySelector<HTMLElement>(`[data-node="${id}"]`);
      if (place.node.type === "group" && !isDragged(id) && el) {
        const rect = el.getBoundingClientRect();
        const row = directionOf(place.parentId) === "row";
        const distance = row ? Math.min(x - rect.left, rect.right - x) : Math.min(y - rect.top, rect.bottom - y);
        if (distance > EDGE) break;
      }
      id = place.parentId;
    }
    const direction = directionOf(id);
    const row = direction === "row";
    const children = childrenOf(design(), id) ?? [];
    let last: DOMRect | null = null;
    for (const [index, child] of children.entries()) {
      if (child.pin || isDragged(child.id)) continue;
      const rect = page.querySelector(`[data-node="${child.id}"]`)?.getBoundingClientRect();
      if (!rect) continue;
      if (row ? x < rect.left + rect.width / 2 : y < rect.top + rect.height / 2) {
        drop = { parentId: id, index };
        mark(rect, "before", direction);
        return;
      }
      last = rect;
    }
    drop = { parentId: id, index: children.length };
    const box = id === PAGE_ID ? page : page.querySelector(`[data-node="${id}"]`);
    if (last) mark(last, "after", direction);
    else if (box) mark(box.getBoundingClientRect(), "before", direction);
  }

  function onMove(event: PointerEvent) {
    if (!dragged) return;
    if (!dragging.value && Math.hypot(event.clientX - from.x, event.clientY - from.y) < START_AFTER) return;
    dragging.value = true;
    drop = null;
    line.value = null;
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const layer = under?.closest<HTMLElement>("[data-layer]");
    const page = canvas();
    if (layer) overLayer(layer, event.clientY);
    else if (page && under && page.contains(under)) overCanvas(page, under.closest<HTMLElement>("[data-node]"), event.clientX, event.clientY);
  }

  function stop() {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", stop);
    dragged = drop = line.value = null;
    // After the click that follows the release, so it doesn't add the element twice.
    window.setTimeout(() => (dragging.value = false));
  }

  function onUp() {
    if (dragging.value && dragged && drop) onDrop(dragged, drop);
    stop();
  }

  function start(event: PointerEvent, what: Dragged) {
    if (event.button !== 0) return;
    dragged = what;
    from = { x: event.clientX, y: event.clientY };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", stop);
  }

  onUnmounted(stop);
  return { start, dragging, line };
}
