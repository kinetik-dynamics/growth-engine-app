import { designAssets } from "./assets";
import { fontCss, fontStack, fontWarmup, loadFonts } from "./fonts";
import { isText, walk, type Box, type Design, type DesignNode, type Direction, type TextNode } from "./model";

/**
 * Draws a design as plain elements with inline styles. The editor, the
 * previews and the exported picture all use this one function, so what the
 * user sees is what is posted.
 */

const FLEX = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", between: "space-between" } as const;
/** How far long texts may shrink to fit the page. */
const MIN_FIT = 0.35;

function rgba(hex: string, opacity: number) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) || 0);
  return `rgba(${r},${g},${b},${opacity / 100})`;
}

function element(styles: Partial<CSSStyleDeclaration>, id?: string): HTMLDivElement {
  const el = document.createElement("div");
  Object.assign(el.style, { boxSizing: "border-box", margin: "0", ...styles });
  if (id) el.dataset.node = id;
  return el;
}

const boxStyles = (box: Box): Partial<CSSStyleDeclaration> => ({
  background: box.fill ? rgba(box.fill, box.fillOpacity) : "none",
  borderRadius: `${box.radius}px`,
  border: box.borderWidth ? `${box.borderWidth}px solid ${box.borderColor}` : "0",
});

/** How the element sits in its group. */
function flowStyles(node: DesignNode, direction: Direction): Partial<CSSStyleDeclaration> {
  const styles: Partial<CSSStyleDeclaration> = { minWidth: "0", flex: node.grow ? (direction === "row" ? "1 1 0" : "1 1 auto") : direction === "row" && isText(node) ? "0 1 auto" : "0 0 auto" };
  // In a column, texts and groups take the full width so their own alignment shows.
  if (direction === "column" && (node.type === "group" || (isText(node) && node.type !== "badge"))) styles.alignSelf = "stretch";
  if (direction === "row" && node.type === "group" && !node.grow) styles.flex = "0 1 auto";
  return styles;
}

// Control characters are not allowed in the SVG the picture is made from.
const clean = (text: string) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

function drawText(node: TextNode, editing: boolean): HTMLElement | null {
  const text = clean(node.text).trim();
  if (!text && !editing) return null;
  const el = element(
    {
      ...boxStyles(node),
      fontFamily: fontStack(node.font),
      fontSize: `${node.size}px`,
      fontWeight: String(node.weight),
      fontStyle: node.italic ? "italic" : "normal",
      textTransform: node.uppercase ? "uppercase" : "none",
      letterSpacing: `${node.letterSpacing}px`,
      lineHeight: String(node.lineHeight),
      color: node.color,
      textAlign: node.align,
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      padding: node.type === "badge" ? "0.4em 0.9em" : node.fill || node.borderWidth ? "0.3em 0.5em" : "0",
      opacity: text ? "1" : "0.4",
    },
    node.id,
  );
  el.dataset.size = String(node.size);
  const shown = text || node.hint || "Empty text";
  if (node.type !== "list" || !text) {
    el.textContent = shown;
    return el;
  }
  Object.assign(el.style, { display: "flex", flexDirection: "column", gap: "0.5em" });
  text.split("\n").map((line) => line.trim()).filter(Boolean).forEach((line, index) => {
    const row = element({ display: "flex", gap: "0.5em", justifyContent: { left: "flex-start", center: "center", right: "flex-end" }[node.align] });
    const marker = element({ color: node.markerColor, flex: "none" });
    marker.textContent = node.marker === "1." ? `${index + 1}.` : node.marker;
    const label = element({ minWidth: "0" });
    label.textContent = line;
    if (node.marker) row.append(marker);
    row.append(label);
    el.append(row);
  });
  return el;
}

function drawNode(node: DesignNode, urls: Map<string, string>, editing: boolean): HTMLElement | null {
  if (node.type === "group") {
    const el = element(
      {
        ...boxStyles(node),
        display: "flex",
        flexDirection: node.direction,
        gap: `${node.gap}px`,
        padding: `${node.padding}px`,
        alignItems: FLEX[node.align],
        justifyContent: FLEX[node.justify],
      },
      node.id,
    );
    append(el, node.children, node.direction, urls, editing);
    if (!el.childElementCount) {
      if (!editing) return node.fill || node.borderWidth ? el : null;
      Object.assign(el.style, { minHeight: "80px", minWidth: "120px", outline: "2px dashed rgba(148,163,184,.8)", outlineOffset: "-2px" });
    }
    return el;
  }
  if (node.type === "divider") {
    return element({ width: node.width ? `${node.width}px` : "100%", maxWidth: "100%", height: `${node.thickness}px`, background: node.color, borderRadius: `${node.thickness}px` }, node.id);
  }
  if (node.type === "image") {
    const url = urls.get(node.src);
    if (!url && !editing) return null;
    const el = element({ width: `${node.width}px`, maxWidth: "100%", height: `${node.height}px`, borderRadius: `${node.radius}px`, overflow: "hidden" }, node.id);
    if (url) Object.assign(el.style, { backgroundImage: `url("${url}")`, backgroundSize: node.fit, backgroundPosition: "center", backgroundRepeat: "no-repeat" });
    else Object.assign(el.style, { background: "rgba(148,163,184,.35)", outline: "2px dashed rgba(148,163,184,.9)", outlineOffset: "-2px" });
    return el;
  }
  return drawText(node, editing);
}

function append(parent: HTMLElement, children: DesignNode[], direction: Direction, urls: Map<string, string>, editing: boolean) {
  for (const node of children) {
    const el = drawNode(node, urls, editing);
    if (!el) continue;
    Object.assign(el.style, flowStyles(node, direction));
    parent.append(el);
  }
}

/** The page at its real size. `urls` come from designAssets. */
export function drawDesign(design: Design, urls: Map<string, string>, editing = false): HTMLElement {
  const { background } = design;
  // "initial" keeps the app's own text styles out.
  const page = element({ all: "initial", display: "block", position: "relative", width: `${design.width}px`, height: `${design.height}px`, overflow: "hidden", backgroundColor: background.color } as Partial<CSSStyleDeclaration>);
  page.style.boxSizing = "border-box";
  const layer = (styles: Partial<CSSStyleDeclaration>) => page.append(element({ position: "absolute", inset: "0", ...styles }));
  if (background.type === "gradient") layer({ backgroundImage: `linear-gradient(${background.angle}deg, ${background.color}, ${background.color2})` });
  const picture = background.type === "image" ? urls.get(background.image) : undefined;
  if (picture) layer({ backgroundImage: `url("${picture}")`, backgroundSize: "cover", backgroundPosition: `${background.positionX}% ${background.positionY}%` });
  if (background.type === "image" && background.overlayOpacity) layer({ background: rgba(background.overlay, background.overlayOpacity) });

  const content = element({
    position: "absolute",
    inset: "0",
    display: "flex",
    flexDirection: design.direction,
    gap: `${design.gap}px`,
    padding: `${design.padding}px`,
    alignItems: FLEX[design.align],
    justifyContent: FLEX[design.justify],
  });
  append(content, design.children.filter((node) => !node.pin), design.direction, urls, editing);
  page.append(content);

  for (const node of design.children.filter((child) => child.pin)) {
    const el = drawNode(node, urls, editing);
    if (!el) continue;
    const edge = `${Math.min(design.padding, 48)}px`;
    Object.assign(el.style, { position: "absolute", maxWidth: "60%", [node.pin[0] === "t" ? "top" : "bottom"]: edge, [node.pin[1] === "l" ? "left" : "right"]: edge });
    page.append(el);
  }
  return page;
}

/** Whether some element sticks out of the padding of what holds it. The page may be shown scaled. */
function overflows(page: HTMLElement, width: number): boolean {
  const scale = page.getBoundingClientRect().width / width;
  const slack = 2 * scale;
  return [...page.querySelectorAll<HTMLElement>("[data-node]")].some((el) => {
    const outer = el.parentElement!.getBoundingClientRect();
    const padding = parseFloat(el.parentElement!.style.padding || "0") * scale;
    const rect = el.getBoundingClientRect();
    return (
      rect.top < outer.top + padding - slack ||
      rect.bottom > outer.bottom - padding + slack ||
      rect.left < outer.left + padding - slack ||
      rect.right > outer.right - padding + slack ||
      el.scrollWidth > el.clientWidth + 2
    );
  });
}

/** Shrinks the texts together until they fit. The page must be in the document, with its fonts loaded. */
export function fitTexts(page: HTMLElement) {
  const width = parseFloat(page.style.width);
  const texts = [...page.querySelectorAll<HTMLElement>("[data-size]")];
  for (let scale = 1; scale > MIN_FIT && overflows(page, width); scale -= 0.04) {
    for (const el of texts) el.style.fontSize = `${Number(el.dataset.size) * (scale - 0.04)}px`;
  }
}

function fontsOf(design: Design): [fonts: string[], text: string] {
  const fonts: string[] = [];
  let text = "";
  walk(design.children, (node) => {
    if (!isText(node)) return;
    fonts.push(node.font);
    text += node.text + node.hint;
  });
  return [fonts, text];
}

/** Loads what drawDesign and fitTexts need. */
export async function prepareDesign(design: Design): Promise<Map<string, string>> {
  const [urls] = await Promise.all([designAssets(design), loadFonts(...fontsOf(design))]);
  return urls;
}

const MAX_PNG_CHARS = 9_000_000;

/** The design as a finished picture (a data URL). */
export async function exportDesign(design: Design): Promise<string> {
  const urls = await prepareDesign(design);
  const css = await fontCss(...fontsOf(design));
  const page = drawDesign(design, urls);
  const stage = document.createElement("div");
  Object.assign(stage.style, { position: "fixed", left: "-10000px", top: "0" });
  stage.append(page);
  document.body.append(stage);
  let markup: string;
  try {
    fitTexts(page);
    const style = document.createElement("style");
    style.textContent = css;
    page.prepend(style, fontWarmup(...fontsOf(design)));
    markup = new XMLSerializer().serializeToString(page);
  } finally {
    stage.remove();
  }

  const { width, height } = design;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode().catch(() => {
    throw new Error("The cover couldn't be drawn. Check its pictures and try again.");
  });
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  // The picture's own fonts can finish loading just after it decodes: draw until nothing changes.
  let png = "";
  for (let turn = 0; turn < 12; turn++) {
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0);
    const drawn = canvas.toDataURL("image/png");
    if (drawn === png) break;
    png = drawn;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  return png.length > MAX_PNG_CHARS ? canvas.toDataURL("image/jpeg", 0.92) : png;
}
