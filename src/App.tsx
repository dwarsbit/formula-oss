import type { PlotBlock, Sheet } from "@scholarkit/formula";
import {
  JADE,
  plotFiles,
  sharedSolver,
  SheetView,
  useResults,
} from "@scholarkit/formula-sheet";
import { signInPage } from "@scholarkit/account-menu/addresses";
import { messageOf } from "@scholarkit/editor/components/Dialog";
import { ServerError } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import type { MenuItem } from "@scholarkit/menu";
import { OpenWork, useAccount, type AccountState } from "@scholarkit/project-files";
import { download, fileName, historyKey, toast, Toaster } from "@scholarkit/small-app";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { ExportDialog } from "./components/ExportDialog";
import { Header } from "./components/Header";
import { Saving } from "./components/Saving";
import { StartView } from "./components/StartView";
import { openFormula } from "./lib/open-file";
import { isEmpty } from "./lib/pictures";
import { openWork, server } from "./lib/projects";
import { change, openLinked, redo, startSaving, undo, useShelf } from "./lib/shelf";

const openLink = () => {
  if (!openLinked())
    toast({ text: t("This link is incomplete. Ask for it again, or copy all of it.") });
};

/** Opens the sheet a project's page or item leads to: `?project=<id>&file=<path>`. */
async function openAddressed(sheets: readonly Sheet[]) {
  const url = new URL(window.location.href);
  const project = url.searchParams.get("project");
  const file = url.searchParams.get("file");
  if (!project || !file) return;
  try {
    openWork(await server.openWork("formula", project, file), sheets);
  } catch (error) {
    if (error instanceof ServerError && error.status === 401)
      return window.location.assign(signInPage(url.href));
    toast({ text: messageOf(error) });
  }
  window.history.replaceState(null, "", url.pathname);
}

export function App() {
  const { docs, open } = useShelf();
  const doc = docs.find(({ id }) => id === open);
  const session = useAccount(server);
  const [opening, setOpening] = useState(false);

  const addressed = useRef(false);
  const start = useEffectEvent(() => {
    if (addressed.current) return;
    addressed.current = true;
    void openAddressed(docs);
  });
  useEffect(() => {
    openLink();
    start();
    window.addEventListener("hashchange", openLink);
    const stop = startSaving(() =>
      toast({
        text: t(
          "This browser couldn’t keep your work. Export it or copy a link before you leave.",
        ),
      }),
    );
    return () => {
      window.removeEventListener("hashchange", openLink);
      stop();
    };
  }, []);

  useEffect(() => {
    document.title = doc?.name ? `${doc.name} | Formula` : "Formula";
  }, [doc?.name]);

  const id = doc?.id;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Every field here is part of the sheet, so its history is the sheet's. A math field has
      // one of its own, which would run after this.
      const what = historyKey(event, true);
      if (!what || id === undefined || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      event.stopPropagation();
      (what === "undo" ? undo : redo)(id);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [id]);

  return (
    <div
      className="app sk-app"
      // A file dropped anywhere opens.
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event) => {
        const files = [...event.dataTransfer.files];
        if (!files.length) return;
        event.preventDefault();
        void (async () => {
          for (const file of files) await openFormula(file);
        })();
      }}
    >
      {doc ? (
        <Open
          key={doc.id}
          docs={docs}
          doc={doc}
          session={session}
          onOpen={() => setOpening(true)}
        />
      ) : (
        <>
          <Header
            docs={docs}
            doc={undefined}
            onSave={() => {}}
            onOpen={() => setOpening(true)}
            onExport={() => {}}
            {...session}
          />
          <StartView docs={docs} />
        </>
      )}
      {opening && (
        <OpenWork
          server={server}
          kind="formula"
          onOpen={(work) => openWork(work, docs)}
          onClose={() => setOpening(false)}
        />
      )}
      <Toaster />
    </div>
  );
}

const wantsSave = () => new URLSearchParams(window.location.search).has("save");

/** A sheet with everything around it. */
function Open({
  docs,
  doc,
  session,
  onOpen,
}: {
  docs: readonly Sheet[];
  doc: Sheet;
  session: AccountState;
  onOpen: () => void;
}) {
  const solver = sharedSolver();
  const { results, retry } = useResults(doc, solver);
  const [exporting, setExporting] = useState(false);
  // Someone who signed in to save comes back to go on with that.
  const [saving, setSaving] = useState<{ elsewhere: boolean } | null>(() =>
    wantsSave() ? { elsewhere: false } : null,
  );

  useEffect(() => {
    if (wantsSave()) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const save = (elsewhere: boolean) => {
    if (isEmpty(doc))
      return toast({ text: t("There is nothing to save yet. Write a formula first.") });
    setSaving({ elsewhere });
  };
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
    if (event.key.toLowerCase() !== "s") return;
    // Never the browser's own dialog, which saves the page.
    event.preventDefault();
    if (!document.querySelector("dialog[open]")) save(false);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  const plotMenu = useCallback(
    (block: PlotBlock): MenuItem[] => {
      const result = results.get(block.id);
      if (result?.kind !== "plot") return [];
      const files = () => plotFiles(doc, block, result, JADE);
      const file = fileName(doc.name, "plot");
      return [
        {
          label: t("Download SVG"),
          onSelect: async () =>
            download(`${file}.svg`, (await files()).svg, "image/svg+xml"),
        },
        {
          label: t("Download PDF"),
          onSelect: async () =>
            download(
              `${file}.pdf`,
              (await files()).pdf() as BlobPart,
              "application/pdf",
            ),
        },
      ];
    },
    [doc, results],
  );

  return (
    <>
      <Header
        docs={docs}
        doc={doc}
        onSave={save}
        onOpen={onOpen}
        onExport={() => setExporting(true)}
        {...session}
      />
      <SheetView
        sheet={doc}
        onChange={change}
        solver={solver}
        results={results}
        onRetry={retry}
        plotMenu={plotMenu}
        autoFocus={isEmpty(doc)}
      />
      {exporting && (
        <ExportDialog doc={doc} results={results} onClose={() => setExporting(false)} />
      )}
      {saving && (
        <Saving
          sheet={doc}
          results={results}
          account={session.account}
          elsewhere={saving.elsewhere}
          onExport={() => {
            setSaving(null);
            setExporting(true);
          }}
          onClose={() => setSaving(null)}
        />
      )}
    </>
  );
}
