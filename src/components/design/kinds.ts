import type { NodeKind } from "../../design/model";
import type { IconName } from "../../icons";

export const KIND_ICONS: Record<NodeKind, IconName> = {
  group: "layers",
  heading: "bold",
  title: "type",
  paragraph: "fileText",
  list: "list",
  badge: "hash",
  image: "image",
  divider: "minus",
};
