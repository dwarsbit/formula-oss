import { readSheet, sheetIn } from "@scholarkit/formula";
import { t } from "@scholarkit/i18n";
import { pickFile, toast } from "@scholarkit/small-app";
import { add } from "./shelf";

export const FILE_END = ".formula";

/** Asks for a file and opens it. */
export async function openFile() {
  const file = await pickFile(`${FILE_END},.json,.svg,.pdf,.tex`);
  if (file) await openFormula(file);
}

/** Far more than any sheet someone wrote. */
const MOST_BYTES = 5_000_000;

/** Opens a sheet, or the sheet in a picture, a PDF or LaTeX code that we made. */
export async function openFormula(file: File) {
  let sheet = null;
  if (file.size <= MOST_BYTES) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    try {
      sheet = readSheet(JSON.parse(new TextDecoder().decode(bytes)));
    } catch {
      sheet = sheetIn(bytes);
    }
  }
  if (sheet) add(sheet);
  else
    toast({
      text: t(
        "“{name}” has no sheet from Formula in it. Pick a file that ends in {end}, or a picture you exported here.",
        { name: file.name, end: FILE_END },
      ),
    });
}
