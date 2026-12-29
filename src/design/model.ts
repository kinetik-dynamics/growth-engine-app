/** A cover's layout: a page holding nested groups and elements, like a page builder. */

export type Align = "start" | "center" | "end" | "stretch";
export type Justify = "start" | "center" | "end" | "between";
export type Direction = "column" | "row";
/** A page corner an element sticks to, outside the normal flow. */
export type Pin = "" | "tl" | "tr" | "bl" | "br";
export type TextKind = "heading" | "title" | "paragraph" | "list" | "badge";
export type NodeKind = TextKind | "group" | "image" | "divider";

interface BaseNode {
  id: string;
  /** Takes the free space of its group. */
  grow: boolean;
  /** Only used by elements directly on the page. */
  pin: Pin;
}

export interface Box {
  /** "" for none. */
  fill: string;
  /** 0–100. */
  fillOpacity: number;
  radius: number;
  borderColor: string;
  borderWidth: number;
}

export interface GroupNode extends BaseNode, Box {
  type: "group";
  direction: Direction;
  gap: number;
  padding: number;
  align: Align;
  justify: Justify;
  children: DesignNode[];
}

export interface TextNode extends BaseNode, Box {
  type: TextKind;
  /** The words shown now. A list has one item per line. */
  text: string;
  /** Written by the AI agent for each post, or always the same. */
  source: "ai" | "fixed";
  /** What the AI should write here. */
  hint: string;
  maxChars: number;
  font: string;
  size: number;
  weight: number;
  italic: boolean;
  uppercase: boolean;
  color: string;
  align: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
  /** A list's bullet; "1." numbers the items. */
  marker: string;
  markerColor: string;
}

export interface ImageNode extends BaseNode {
  type: "image";
  /** See assets.ts; "" while none is picked. */
  src: string;
  width: number;
  height: number;
  fit: "cover" | "contain";
  radius: number;
}

export interface DividerNode extends BaseNode {
  type: "divider";
  color: string;
  thickness: number;
  /** 0 fills the group. */
  width: number;
}

export type DesignNode = GroupNode | TextNode | ImageNode | DividerNode;

export interface Background {
  type: "color" | "gradient" | "image";
  color: string;
  color2: string;
  angle: number;
  image: string;
  /** Which part of a taller or wider picture shows, 0–100. */
  positionX: number;
  positionY: number;
  overlay: string;
  overlayOpacity: number;
}

export interface Design {
  width: number;
  height: number;
  background: Background;
  direction: Direction;
  gap: number;
  padding: number;
  align: Align;
  justify: Justify;
  children: DesignNode[];
}

export interface CoverTemplate {
  id: string;
  name: string;
  design: Design;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

export const SIZES = [
  { label: "Landscape", width: 1200, height: 628 },
  { label: "Square", width: 1080, height: 1080 },
  { label: "Portrait", width: 1080, height: 1350 },
];

/** The page's own id where a node id is expected. */
export const PAGE_ID = "page";

export const KIND_LABELS: Record<NodeKind, string> = {
  group: "Group",
  heading: "Heading",
  title: "Title",
  paragraph: "Paragraph",
  list: "List",
  badge: "Badge",
  image: "Image",
  divider: "Divider",
};

export const isText = (node: DesignNode): node is TextNode => node.type !== "group" && node.type !== "image" && node.type !== "divider";

const newId = () => crypto.randomUUID().slice(0, 8);
export const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const base = () => ({ id: newId(), grow: false, pin: "" as Pin });
const box = (): Box => ({ fill: "", fillOpacity: 100, radius: 0, borderColor: "#ffffff", borderWidth: 0 });

export function group(children: DesignNode[] = [], options: Partial<GroupNode> = {}): GroupNode {
  return { ...base(), ...box(), type: "group", direction: "column", gap: 16, padding: 0, align: "start", justify: "start", children, ...options };
}

const TEXT_DEFAULTS: Record<TextKind, Partial<TextNode>> = {
  heading: { text: "Your heading here", hint: "The main hook", maxChars: 60, size: 72, weight: 800, lineHeight: 1.1 },
  title: { text: "A supporting title", hint: "A short line that supports the heading", maxChars: 80, size: 40, weight: 600, lineHeight: 1.25 },
  paragraph: { text: "A sentence or two of detail.", hint: "One sentence with the key point", maxChars: 140, size: 26, weight: 400, lineHeight: 1.45 },
  list: { text: "First point\nSecond point\nThird point", hint: "Three short takeaways", maxChars: 150, size: 30, weight: 500, lineHeight: 1.3 },
  badge: { text: "Topic", hint: "The topic in one or two words", maxChars: 20, size: 22, weight: 600, lineHeight: 1.2, fill: "#2563eb", radius: 999 },
};

export function textNode(type: TextKind, options: Partial<TextNode> = {}): TextNode {
  return {
    ...base(),
    ...box(),
    type,
    text: "",
    source: "ai",
    hint: "",
    maxChars: 80,
    font: "Inter",
    size: 32,
    weight: 400,
    italic: false,
    uppercase: false,
    color: "#ffffff",
    align: "left",
    lineHeight: 1.3,
    letterSpacing: 0,
    marker: "•",
    markerColor: "#60a5fa",
    ...TEXT_DEFAULTS[type],
    ...options,
  };
}

export const imageNode = (options: Partial<ImageNode> = {}): ImageNode => ({
  ...base(), type: "image", src: "", width: 160, height: 160, fit: "contain", radius: 0, ...options,
});

export const dividerNode = (options: Partial<DividerNode> = {}): DividerNode => ({
  ...base(), type: "divider", color: "#60a5fa", thickness: 6, width: 120, ...options,
});

export function createNode(kind: NodeKind): DesignNode {
  if (kind === "group") return group();
  if (kind === "image") return imageNode();
  if (kind === "divider") return dividerNode();
  return textNode(kind);
}

export function design(children: DesignNode[], options: Partial<Omit<Design, "background">> & { background?: Partial<Background> } = {}): Design {
  const { background, ...page } = options;
  return {
    width: 1200,
    height: 628,
    direction: "column",
    gap: 24,
    padding: 72,
    align: "start",
    justify: "center",
    children,
    ...page,
    background: {
      type: "color", color: "#0f172a", color2: "#1e3a8a", angle: 135, image: "", positionX: 50, positionY: 50, overlay: "#000000", overlayOpacity: 0, ...background,
    },
  };
}

export function walk(children: DesignNode[], visit: (node: DesignNode) => void) {
  for (const node of children) {
    visit(node);
    if (node.type === "group") walk(node.children, visit);
  }
}

export interface Place {
  node: DesignNode;
  list: DesignNode[];
  index: number;
  /** The group it is in, or the page's id. */
  parentId: string;
}

export function locate(design: Design, id: string): Place | null {
  const search = (list: DesignNode[], parentId: string): Place | null => {
    for (const [index, node] of list.entries()) {
      if (node.id === id) return { node, list, index, parentId };
      const inside = node.type === "group" ? search(node.children, node.id) : null;
      if (inside) return inside;
    }
    return null;
  };
  return search(design.children, PAGE_ID);
}

/** The children of a group or the page, or null when `id` is neither. */
export function childrenOf(design: Design, id: string): DesignNode[] | null {
  if (id === PAGE_ID) return design.children;
  const node = locate(design, id)?.node;
  return node?.type === "group" ? node.children : null;
}

export function insertNode(design: Design, node: DesignNode, parentId: string, index: number) {
  childrenOf(design, parentId)?.splice(index, 0, node);
}

/** `index` counts the target's children as they are before the move. */
export function moveNode(design: Design, id: string, parentId: string, index: number) {
  const from = locate(design, id);
  const target = childrenOf(design, parentId);
  if (!from || !target || contains(from.node, parentId)) return;
  from.list.splice(from.index, 1);
  target.splice(from.list === target && from.index < index ? index - 1 : index, 0, from.node);
}

export function contains(node: DesignNode, id: string): boolean {
  return node.id === id || (node.type === "group" && node.children.some((child) => contains(child, id)));
}

export function duplicateNode(design: Design, id: string): string | null {
  const place = locate(design, id);
  if (!place) return null;
  const twin = copy(place.node);
  walk([twin], (node) => (node.id = newId()));
  place.list.splice(place.index + 1, 0, twin);
  return twin.id;
}

export function removeNode(design: Design, id: string) {
  const place = locate(design, id);
  place?.list.splice(place.index, 1);
}

/** The texts the AI agent writes for each post. */
export function aiTexts(design: Design): TextNode[] {
  const texts: TextNode[] = [];
  walk(design.children, (node) => {
    if (isText(node) && node.source === "ai") texts.push(node);
  });
  return texts;
}

/** A copy with the AI texts filled in. A text that wasn't written is left empty, never the template's sample. */
export function fillTexts(template: Design, texts: Record<string, string>): Design {
  const filled = copy(template);
  for (const node of aiTexts(filled)) node.text = texts[node.id]?.trim() ?? "";
  return filled;
}
