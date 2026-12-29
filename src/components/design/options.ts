import type { Align, Direction, Justify } from "../../design/model";

export const DIRECTION: { value: Direction; label: string }[] = [
  { value: "column", label: "Down" },
  { value: "row", label: "Side by side" },
];
export const ALIGN: { value: Align; label: string }[] = [
  { value: "start", label: "Start" },
  { value: "center", label: "Middle" },
  { value: "end", label: "End" },
  { value: "stretch", label: "Fill" },
];
export const JUSTIFY: { value: Justify; label: string }[] = [
  { value: "start", label: "Start" },
  { value: "center", label: "Middle" },
  { value: "end", label: "End" },
  { value: "between", label: "Spread" },
];
