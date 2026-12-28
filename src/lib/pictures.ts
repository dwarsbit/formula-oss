import { toPageSvg, type Results, type Sheet } from "@scholarkit/formula";
import { lookOf } from "@scholarkit/plots";
import { JADE, plotFiles } from "@scholarkit/formula-sheet";
import { t } from "@scholarkit/i18n";

export interface Part {
  name: string;
  /** Holds the sheet, so that it can be opened again. */
  svg: () => Promise<string>;
  pdf?: () => Promise<Uint8Array>;
}

/** Everything on a sheet that can be a picture: each plot, and the sheet itself. */
export function partsOf(sheet: Sheet, results: Results): Part[] {
  const parts: Part[] = [
    {
      name: t("The whole sheet"),
      svg: async () => {
        // What sets the formulas is large, so it only loads for this.
        const { formulaOf, loadFormulas } =
          await import("@scholarkit/diagrams/formula");
        await loadFormulas();
        return toPageSvg(sheet, results, lookOf(JADE), formulaOf);
      },
    },
  ];
  const plots = sheet.blocks.flatMap((block) => {
    const result = results.get(block.id);
    return block.kind === "plot" && result?.kind === "plot"
      ? [() => plotFiles(sheet, block, result, JADE)]
      : [];
  });
  plots.forEach((files, n) =>
    parts.push({
      name: plots.length > 1 ? t("Plot {n}", { n: n + 1 }) : t("Plot"),
      svg: async () => (await files()).svg,
      pdf: async () => (await files()).pdf(),
    }),
  );
  return parts;
}

export const isEmpty = (sheet: Sheet): boolean =>
  sheet.blocks.every((block) =>
    block.kind === "text"
      ? !block.text.trim()
      : block.kind === "math"
        ? !block.tex.trim()
        : block.kind === "check"
          ? block.lines.every((line) => !line.trim())
          : false,
  );
