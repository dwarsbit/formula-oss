import {
  keptOf,
  sheetIn,
  sheetTex,
  type Results,
  type Sheet,
} from "@scholarkit/formula";
import { lookOf } from "@scholarkit/plots";
import { JADE } from "@scholarkit/formula-sheet";
import { t } from "@scholarkit/i18n";
import {
  ProjectFilesServer,
  type OpenedWork,
  type Place,
  type SaveAnswer,
  type Work,
} from "@scholarkit/project-files";
import { toast } from "@scholarkit/small-app";
import { useSyncExternalStore } from "react";
import type { Part } from "./pictures";
import { add, show } from "./shelf";

/** Projects are on the Scholarkit server. Only someone who signs in uses it. */
export const server = new ProjectFilesServer();

/** Where a sheet is in a project, and what it was when it went there. */
export interface Home extends Place {
  mark: string;
}

const KEY = "formula.homes";
const markOf = ({ name, blocks }: Sheet) => JSON.stringify([name, blocks]);

let homes = readHomes();
const listeners = new Set<() => void>();

function readHomes(): Readonly<Record<string, Home>> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, Home>) : {};
  } catch {
    return {};
  }
}

function setHome(sheet: Sheet, { project, path, version }: Place) {
  homes = { ...homes, [sheet.id]: { project, path, version, mark: markOf(sheet) } };
  try {
    localStorage.setItem(KEY, JSON.stringify(homes));
  } catch {
    // Storage is off or full: it is known until the page closes.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useHome = (id: string): Home | undefined =>
  useSyncExternalStore(subscribe, () => homes[id]);
export const isChanged = (sheet: Sheet, home: Home): boolean =>
  home.mark !== markOf(sheet);

const PREAMBLE = "\\usepackage{amsmath}";
const PLOTS = "\\usepackage{pgfplots}\n\\pgfplotsset{compat=1.18}";

/** What the code of a sheet needs in the preamble of a paper. */
export const preambleOf = (sheet: Sheet): string =>
  sheet.blocks.some(({ kind }) => kind === "plot") ? `${PREAMBLE}\n${PLOTS}` : PREAMBLE;

/** A sheet as `SaveWork` takes it: a picture for a page or an item, code for a paper. */
export const workOf = (sheet: Sheet, results: Results, part: Part): Work => ({
  kind: "formula",
  appName: "Formula",
  name: sheet.name.trim() || t("Untitled"),
  files: async (app) =>
    app === "polemic"
      ? [
          {
            ending: ".tex",
            // The second line is the sheet itself, for opening it again.
            text: `% Made in Formula: ${sheet.name.replace(/\s+/g, " ").trim()}\n% ${keptOf(sheet)}\n${sheetTex(sheet, results, lookOf(JADE))}`,
          },
        ]
      : [
          {
            ending: ".formula.svg",
            bytes: new TextEncoder().encode(await part.svg()),
            type: "image/svg+xml",
          },
        ],
  figure: (stem) => ({ code: `\\input{${stem}}`, preamble: preambleOf(sheet) }),
});

export const saved = (sheet: Sheet, answer: SaveAnswer) => setHome(sheet, answer);

/** Shows a sheet from a project. */
export function openWork(work: OpenedWork, open: readonly Sheet[]) {
  const sheet = sheetIn(work.text);
  if (!sheet)
    return toast({
      text: t("“{name}” has no sheet from Formula in it any more.", {
        name: work.name,
      }),
    });
  const old = open.find(({ id }) => {
    const at = homes[id];
    return at?.project.id === work.project.id && at.path === work.path;
  });
  if (old) {
    const at = homes[old.id];
    const changed = isChanged(old, at);
    if (changed || at.version === work.version) {
      show(old.id);
      if (changed)
        toast({
          text: t("This was open already, with changes that aren’t saved yet."),
        });
      return;
    }
  }
  add(sheet);
  if (work.writable) setHome(sheet, work);
  else
    toast({
      text: t("You can read this project. Save your changes to one of your own."),
    });
}
