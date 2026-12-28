import { t } from "@scholarkit/i18n";
import type { Sheet } from "@scholarkit/formula";
import { PreviewCard } from "@scholarkit/small-app";
import { FolderOpen, X } from "lucide-react";
import { EXAMPLES } from "@/lib/examples";
import { emptyCheck, emptySheet } from "@/lib/new";
import { openFile } from "@/lib/open-file";
import { add, show } from "@/lib/shelf";
import { ExamplePreview } from "./ExamplePreview";
import { closeSheet } from "./Header";
import { KindIcon, kindOf } from "./KindIcon";

/** The page to start something new, and the first thing a new reader sees. */
export function StartView({ docs }: { docs: readonly Sheet[] }) {
  const first = !docs.length;
  return (
    <main className="start">
      <div>
        <h1>{first ? t("Solve, plot and check your steps") : t("New")}</h1>
        {first && (
          <p className="start-lead">
            {t(
              "Write formulas on a sheet and get their answers, step by step if you like. Then take them to your paper or homework. Your work stays in this browser.",
            )}
          </p>
        )}
        <div className="start-kinds">
          <button type="button" onClick={() => add(emptySheet(docs))}>
            <KindIcon kind="sheet" />
            <b>{t("Sheet")}</b>
            <small>{t("Formulas, answers, plots and text")}</small>
          </button>
          <button type="button" onClick={() => add(emptyCheck(docs))}>
            <KindIcon kind="check" />
            <b>{t("Check my steps")}</b>
            <small>{t("See which line of your own work goes wrong")}</small>
          </button>
        </div>
        {!first && (
          <>
            <h2>{t("Your work")}</h2>
            <div className="start-examples">
              {docs.map((doc) => (
                <span key={doc.id} className="start-own">
                  <button type="button" onClick={() => show(doc.id)}>
                    <KindIcon kind={kindOf(doc)} />
                    <span>{doc.name || t("Untitled")}</span>
                  </button>
                  <button
                    type="button"
                    className="start-close"
                    aria-label={t("Close “{name}”", { name: doc.name })}
                    title={t("Close")}
                    onClick={() => {
                      closeSheet(doc);
                      show(null);
                    }}
                  >
                    <X aria-hidden />
                  </button>
                </span>
              ))}
            </div>
          </>
        )}
        <h2>{t("Examples")}</h2>
        <div className="start-examples">
          {EXAMPLES.map(({ id, name, kind, make }) => (
            <PreviewCard key={id} preview={() => <ExamplePreview sheet={make()} />}>
              <button type="button" onClick={() => add(make())}>
                <KindIcon kind={kind} />
                {name}
              </button>
            </PreviewCard>
          ))}
        </div>
        <h2>{t("From a file")}</h2>
        <button type="button" className="button" onClick={() => void openFile()}>
          <FolderOpen aria-hidden />
          {t("Open a file…")}
        </button>
      </div>
    </main>
  );
}
