import { checkBlock, mathBlock, newSheet, type Sheet } from "@scholarkit/formula";
import { t } from "@scholarkit/i18n";

/** “Sheet”, and “Sheet 2” when there is one. */
function free(name: string, sheets: readonly Sheet[]): string {
  const taken = new Set(sheets.map((sheet) => sheet.name));
  if (!taken.has(name)) return name;
  let n = 2;
  while (taken.has(`${name} ${n}`)) n++;
  return `${name} ${n}`;
}

export const emptySheet = (sheets: readonly Sheet[]): Sheet =>
  newSheet(free(t("Sheet"), sheets), [mathBlock()]);

export const emptyCheck = (sheets: readonly Sheet[]): Sheet =>
  newSheet(free(t("Check my steps"), sheets), [checkBlock(["", ""])]);
