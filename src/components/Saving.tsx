import type { Results, Sheet } from "@scholarkit/formula";
import type { Account } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import { addressOf, APP_NAMES, SaveWork } from "@scholarkit/project-files";
import { toast } from "@scholarkit/small-app";
import { useState } from "react";
import { partsOf } from "@/lib/pictures";
import { saved, server, useHome, workOf } from "@/lib/projects";

/** The app's address, with Save to go on with after signing in. */
const backToSave = () => `${window.location.origin}${window.location.pathname}?save=1`;

/** Saves a sheet to a project; `elsewhere` for a new file, though it has a place already. */
export function Saving({
  sheet,
  results,
  account,
  elsewhere,
  onExport,
  onClose,
}: {
  sheet: Sheet;
  results: Results;
  account: Account | null | undefined;
  elsewhere: boolean;
  onExport: () => void;
  onClose: () => void;
}) {
  // What is saved is the sheet as it was at the click.
  const [own] = useState(sheet);
  const [parts] = useState(() => partsOf(sheet, results));
  const [part, setPart] = useState(0);
  const [work, setWork] = useState(() => workOf(own, results, parts[0]));
  const home = useHome(own.id);
  const [place] = useState(() => (elsewhere ? null : (home ?? null)));
  return (
    <SaveWork
      server={server}
      account={account}
      work={work}
      place={place}
      back={backToSave()}
      onExport={onExport}
      onClose={onClose}
      onSaved={(answer, over) => {
        saved(own, answer);
        const { app, name } = answer.project;
        // The dialog itself goes on with the code for the paper.
        if (app === "polemic" && !over) return;
        toast({
          text: t("Saved in {project}", { project: name }),
          action: {
            label: t("Open {app}", { app: APP_NAMES[app] }),
            run: () => void window.open(addressOf(answer), "_blank", "noopener"),
          },
        });
      }}
      options={
        parts.length > 1 && (
          <div>
            <h3 className="work-label">{t("The picture for a page")}</h3>
            <div
              className="segments"
              role="group"
              aria-label={t("The picture for a page")}
            >
              {parts.map((one, n) => (
                <button
                  key={one.name}
                  type="button"
                  aria-pressed={n === part}
                  onClick={() => {
                    setPart(n);
                    setWork(workOf(own, results, one));
                  }}
                >
                  {one.name}
                </button>
              ))}
            </div>
          </div>
        )
      }
    />
  );
}
