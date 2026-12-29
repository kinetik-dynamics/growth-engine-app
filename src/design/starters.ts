import { design, dividerNode, group, imageNode, textNode, type Design } from "./model";

const DARK = "#0f172a";
const MUTED = "#cbd5e1";
const BLUE = "#2563eb";

/** Added to the user's templates on the first visit. They can be changed or deleted like any other. */
export const STARTERS: { name: string; design: Design }[] = [
  {
    name: "Bold headline",
    design: design(
      [
        textNode("badge", { text: "Leadership", hint: "The post's topic in one or two words" }),
        textNode("heading", { text: "One clear idea beats ten good ones", hint: "The post's main hook, as a headline", maxChars: 60, size: 76 }),
        textNode("paragraph", { text: "Why focused teams ship faster than busy ones.", hint: "One sentence that makes people want to read the post", maxChars: 110, size: 30, color: MUTED }),
      ],
      { background: { type: "image", image: "builtin:bg_16.jpg", color: DARK, positionY: 60, overlay: "#020617", overlayOpacity: 45 } },
    ),
  },
  {
    name: "Quote",
    design: design(
      [
        textNode("heading", { source: "fixed", text: "“", font: "Playfair Display", size: 180, lineHeight: 0.6, color: BLUE, maxChars: 1, align: "center" }),
        textNode("heading", { text: "Slow is smooth, and smooth is fast.", hint: "The strongest sentence of the post, word for word", maxChars: 130, font: "Playfair Display", size: 58, weight: 600, lineHeight: 1.25, color: DARK, align: "center" }),
        dividerNode({ color: BLUE, width: 90, thickness: 5 }),
      ],
      { align: "center", gap: 32, padding: 90, background: { color: "#f8fafc" } },
    ),
  },
  {
    name: "Big number",
    design: design(
      [
        textNode("heading", { text: "72%", hint: "The one key number in the post with its unit, such as 72% or 3x. Empty if the post has no number", maxChars: 8, font: "Poppins", size: 200, lineHeight: 1 }),
        textNode("title", { text: "of projects run late because nobody said no", hint: "What the number means, continuing from it", maxChars: 80, font: "Poppins", size: 44 }),
      ],
      { gap: 12, background: { type: "gradient", color: "#1e3a8a", color2: "#0f766e" } },
    ),
  },
  {
    name: "Tips list",
    design: design(
      [
        textNode("heading", { text: "Three habits of calm teams", hint: "A headline for the list below", maxChars: 50, size: 72 }),
        dividerNode(),
        textNode("list", { text: "Write it down once\nDecide in the open\nFinish before starting", hint: "The post's three or four main points, a few words each", maxChars: 150, size: 40, marker: "✓", markerColor: "#4ade80" }),
      ],
      { width: 1080, height: 1080, gap: 36, padding: 90, background: { type: "image", image: "builtin:bg_31.jpg", color: DARK, positionY: 40, overlay: "#020617", overlayOpacity: 55 } },
    ),
  },
  {
    name: "Before / After",
    design: design(
      [
        textNode("title", { text: "What changes when you plan the week", hint: "What the comparison is about", maxChars: 60, size: 46, weight: 700, align: "center", color: DARK }),
        group(
          [
            group(
              [
                textNode("badge", { source: "fixed", text: "Before", fill: "#e11d48" }),
                textNode("paragraph", { text: "Everything is urgent, and nothing gets finished.", hint: "The situation before, or the common mistake", maxChars: 90, size: 32, weight: 500, color: "#334155" }),
              ],
              { grow: true, padding: 36, gap: 20, radius: 20, fill: "#ffe4e6" },
            ),
            group(
              [
                textNode("badge", { source: "fixed", text: "After", fill: "#059669" }),
                textNode("paragraph", { text: "Three priorities, one owner each, done by Friday.", hint: "The situation after, or the better way", maxChars: 90, size: 32, weight: 500, color: "#334155" }),
              ],
              { grow: true, padding: 36, gap: 20, radius: 20, fill: "#d1fae5" },
            ),
          ],
          { direction: "row", gap: 28, align: "stretch" },
        ),
      ],
      { gap: 40, padding: 64, align: "stretch", background: { color: "#ffffff" } },
    ),
  },
  {
    name: "Photo + title",
    design: design(
      [
        imageNode({ src: "builtin:bg_50.jpg", width: 460, height: 628, fit: "cover" }),
        group(
          [
            textNode("badge", { text: "Guide", hint: "The post's topic in one or two words", fill: DARK }),
            textNode("heading", { text: "Build the roadmap people actually follow", hint: "The post's main hook, as a headline", maxChars: 60, font: "Poppins", size: 54, weight: 700, color: DARK }),
            textNode("paragraph", { text: "A simple way to agree on what comes first.", hint: "One sentence with the key point", maxChars: 100, font: "Poppins", size: 26, color: "#475569" }),
          ],
          { grow: true, padding: 56, gap: 24, justify: "center" },
        ),
      ],
      { direction: "row", gap: 0, padding: 0, align: "stretch", justify: "start", background: { color: "#f1f5f9" } },
    ),
  },
];
