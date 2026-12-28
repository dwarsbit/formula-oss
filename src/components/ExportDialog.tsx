import { t } from "@scholarkit/i18n";
import { rich } from "@scholarkit/i18n/react";
import { BUTTON, Dialog, PRIMARY_BUTTON } from "@scholarkit/editor/components/Dialog";
import { sheetTex, type Results, type Sheet } from "@scholarkit/formula";
import { lookOf } from "@scholarkit/plots";
import { JADE } from "@scholarkit/formula-sheet";
import { download, fileName, toast, toPng } from "@scholarkit/small-app";
import { FileText, Image as ImageIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import cursive from "@/assets/cursive.svg";
import polemic from "@/assets/polemic.svg";
import { FILE_END } from "@/lib/open-file";
import { isEmpty, partsOf, type Part } from "@/lib/pictures";
import { preambleOf } from "@/lib/projects";

type Way = "polemic" | "cursive" | "picture" | "file";

const PNG_SCALE = 3;

/** The size an SVG says it has, `scale` times as large, on white paper. */
const larger = (svg: string, scale: number) =>
  svg.replace(
    /<svg([^>]*?) width="([\d.]+)" height="([\d.]+)"([^>]*)>/,
    (_, before: string, width: string, height: string, after: string) =>
      `<svg${before} width="${Number(width) * scale}" height="${Number(height) * scale}"${after}><rect width="100%" height="100%" fill="#fff"/>`,
  );
const pngOf = async (part: Part) => toPng(larger(await part.svg(), PNG_SCALE));

export function ExportDialog({
  doc,
  results,
  onClose,
}: {
  doc: Sheet;
  results: Results;
  onClose: () => void;
}) {
  const [parts] = useState(() => (isEmpty(doc) ? [] : partsOf(doc, results)));
  const [way, setWay] = useState<Way>(parts.length ? "polemic" : "file");
  const [name, setName] = useState("");
  const part = parts.find((one) => one.name === name) ?? parts[0];
  const file = fileName(doc.name, "formula");
  const code = sheetTex(doc, results, lookOf(JADE));

  const ways: Array<{ way: Way; name: string; note: string; icon: ReactNode }> = [
    ...(parts.length
      ? [
          {
            way: "polemic" as const,
            name: "Polemic",
            note: t("LaTeX code for your paper"),
            icon: <img src={polemic} alt="" />,
          },
          {
            way: "cursive" as const,
            name: "Cursive",
            note: t("A picture for your page or slides"),
            icon: <img src={cursive} alt="" />,
          },
          {
            way: "picture" as const,
            name: t("Picture"),
            note: t("SVG, PNG or PDF"),
            icon: <ImageIcon aria-hidden />,
          },
        ]
      : []),
    {
      way: "file",
      name: t("Formula file"),
      note: t("To keep, or to open here again"),
      icon: <FileText aria-hidden />,
    },
  ];

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast({ text: t("Copied the code") }),
      () =>
        toast({
          text: t("Your browser didn’t allow copying. Select the code instead."),
        }),
    );
  const copyPicture = async (one: Part) => {
    try {
      // Safari wants the promise itself, inside the click.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngOf(one) })]);
      toast({ text: t("Copied the picture") });
    } catch {
      toast({
        text: t("Your browser didn’t allow copying. Download the PNG instead."),
      });
    }
  };
  const save = async (kind: "svg" | "png" | "pdf", one: Part) => {
    const to = `${file}.${kind}`;
    if (kind === "svg") download(to, await one.svg(), "image/svg+xml");
    else if (kind === "png") download(to, await pngOf(one), "image/png");
    else if (one.pdf) download(to, (await one.pdf()) as BlobPart, "application/pdf");
  };

  return (
    <Dialog
      title={t("Export “{name}”", { name: doc.name })}
      onClose={onClose}
      className="export"
    >
      <div className="export-body">
        <div className="export-ways" role="group" aria-label={t("Export to")}>
          {ways.map((one) => (
            <button
              key={one.way}
              type="button"
              aria-pressed={one.way === way}
              onClick={() => setWay(one.way)}
            >
              {one.icon}
              <span>
                <b>{one.name}</b>
                <small>{one.note}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="export-what">
          {(way === "cursive" || way === "picture") && parts.length > 1 && (
            <div className="segments" role="group" aria-label={t("What to export")}>
              {parts.map((one) => (
                <button
                  key={one.name}
                  type="button"
                  aria-pressed={one === part}
                  onClick={() => setName(one.name)}
                >
                  {one.name}
                </button>
              ))}
            </div>
          )}
          {way === "polemic" && (
            <>
              <pre className="select-text">{code}</pre>
              <p>
                {rich(
                  "Add this to your preamble: <0>{code}</0>",
                  [(c) => <code className="select-text">{c}</code>],
                  { code: preambleOf(doc).replaceAll("\n", " ") },
                )}
              </p>
              <Actions onClose={onClose}>
                <button
                  type="button"
                  className={PRIMARY_BUTTON}
                  onClick={() => void copy(code)}
                >
                  {t("Copy LaTeX code")}
                </button>
              </Actions>
            </>
          )}
          {(way === "cursive" || way === "picture") && part && (
            <>
              <Preview key={part.name} part={part} />
              <p>
                {way === "cursive"
                  ? t("Copy the picture, then paste it in a page in Cursive.")
                  : t("An SVG stays sharp at every size, and opens in Formula again.")}
              </p>
              <Actions onClose={onClose}>
                {way === "cursive" ? (
                  <button
                    type="button"
                    className={PRIMARY_BUTTON}
                    onClick={() => void copyPicture(part)}
                  >
                    {t("Copy picture")}
                  </button>
                ) : (
                  (part.pdf
                    ? (["svg", "png", "pdf"] as const)
                    : (["svg", "png"] as const)
                  ).map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      className={BUTTON}
                      onClick={() => void save(kind, part)}
                    >
                      {t("Download {kind}", { kind: kind.toUpperCase() })}
                    </button>
                  ))
                )}
              </Actions>
            </>
          )}
          {way === "file" && (
            <>
              <p>
                {t(
                  "Your work stays in this browser. A file keeps a copy somewhere else, and opens in Formula on any computer.",
                )}
              </p>
              <Actions onClose={onClose}>
                <button
                  type="button"
                  className={PRIMARY_BUTTON}
                  onClick={() =>
                    download(
                      `${file}${FILE_END}`,
                      JSON.stringify(doc, null, 2),
                      "application/json",
                    )
                  }
                >
                  {t("Download the file")}
                </button>
              </Actions>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}

function Actions({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="mt-auto flex flex-wrap justify-end gap-2 pt-3">
      <button type="button" className={BUTTON} onClick={onClose}>
        {t("Close")}
      </button>
      {children}
    </div>
  );
}

function Preview({ part }: { part: Part }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let here = true;
    void part.svg().then((svg) => {
      if (here) setSrc(`data:image/svg+xml,${encodeURIComponent(larger(svg, 1))}`);
    });
    return () => {
      here = false;
    };
  }, [part]);
  return (
    <div className="preview">{src && <img src={src} alt={t("The picture")} />}</div>
  );
}
