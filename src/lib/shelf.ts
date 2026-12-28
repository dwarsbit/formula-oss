import { fromLink, readSheet, type Sheet } from "@scholarkit/formula";
import { createShelf } from "@scholarkit/small-app";

export const {
  useShelf,
  startSaving,
  show,
  add,
  close,
  change,
  canUndo,
  canRedo,
  undo,
  redo,
  openLinked,
} = createShelf<Sheet>({
  storageKey: "formula.documents",
  read: (value) => {
    const sheet = readSheet(value);
    const { id } = (value ?? {}) as { id?: unknown };
    // A sheet from elsewhere gets an id of its own, but these are ours already: the place that a
    // sheet has in a project goes by it.
    return sheet && typeof id === "string" && id ? { ...sheet, id } : sheet;
  },
  fromLink,
});
