import { AppIcon, AppSwitcher } from "@scholarkit/account-menu";
import { t } from "@scholarkit/i18n";
import { newId, toLink, type Sheet } from "@scholarkit/formula";
import { showMenu, type MenuItem } from "@scholarkit/menu";
import { projectPage } from "@scholarkit/account-menu/addresses";
import { APP_NAMES, Avatar, type AccountState } from "@scholarkit/project-files";
import { useTheme } from "@scholarkit/settings";
import { IconButton, linkTo, MOD, SHIFT_MOD, toast } from "@scholarkit/small-app";
import {
  ChevronDown,
  Ellipsis,
  Link,
  Plus,
  Redo2,
  Save,
  Send,
  Undo2,
} from "lucide-react";
import { openFile } from "@/lib/open-file";
import { add, canRedo, canUndo, close, redo, show, undo } from "@/lib/shelf";
import { isChanged, server, useHome } from "@/lib/projects";
import { theme } from "@/lib/theme";
import { Logo } from "./Logo";

/** The same in every language. */
const NAME = "Formula";

const SCHOLARKIT = "https://scholarkit.app/?ref=formula";

/** A browser and most chat apps cut a longer link off. */
const LONGEST_LINK = 30_000;

const named = (doc: Sheet) => doc.name || t("Untitled");

export function closeSheet(doc: Sheet) {
  const back = close(doc.id);
  toast({
    text: t("Closed “{name}”", { name: named(doc) }),
    action: { label: t("Undo"), run: back },
  });
}

async function copyLink(doc: Sheet) {
  const link = linkTo(toLink(doc));
  if (link.length > LONGEST_LINK)
    return toast({
      text: t("This one is too large for a link. Export it as a Formula file instead."),
    });
  try {
    await navigator.clipboard.writeText(link);
    toast({
      text: t("Copied a link with a copy of “{name}” in it", { name: named(doc) }),
    });
  } catch {
    toast({ text: t("Your browser didn’t allow copying.") });
  }
}

export function Header({
  docs,
  doc,
  onSave,
  onOpen,
  onExport,
  account,
  signOut,
}: AccountState & {
  docs: readonly Sheet[];
  doc: Sheet | undefined;
  /** With true to a new place, though it has one already. */
  onSave: (elsewhere: boolean) => void;
  onOpen: () => void;
  onExport: () => void;
}) {
  const chosen = useTheme(theme);
  const home = useHome(doc?.id ?? "");
  const menu: MenuItem[] = [
    { label: t("Open a file…"), onSelect: () => void openFile() },
    ...(account ? [{ label: t("Open from a project…"), onSelect: onOpen }] : []),
    ...(home
      ? [{ label: t("Save to another project…"), onSelect: () => onSave(true) }]
      : []),
    "separator",
    {
      label: t("Theme"),
      items: (
        [
          ["light", t("Light")],
          ["dark", t("Dark")],
          ["system", t("Same as system")],
        ] as const
      ).map(([choice, label]) => ({
        label,
        checked: chosen === choice,
        onSelect: () => theme.set(choice),
      })),
    },
    "separator",
    {
      label: t("Go to Scholarkit"),
      onSelect: () => void window.open(SCHOLARKIT, "_blank", "noopener"),
    },
  ];
  const work = (own: Sheet): MenuItem[] => [
    ...docs.map((one) => ({
      label: named(one),
      checked: one.id === own.id,
      onSelect: () => show(one.id),
    })),
    "separator",
    { label: t("Copy link"), onSelect: () => void copyLink(own) },
    {
      label: t("Duplicate"),
      onSelect: () =>
        add({ ...own, id: newId(), name: t("{name}, copy", { name: named(own) }) }),
    },
    {
      label: t("Close “{name}”", { name: named(own) }),
      onSelect: () => closeSheet(own),
    },
  ];
  const below = (
    event: React.MouseEvent<HTMLElement>,
    entries: MenuItem[],
    end = false,
  ) => {
    const { left, right, bottom } = event.currentTarget.getBoundingClientRect();
    showMenu({ x: end ? right : left, y: bottom + 4, end, entries });
  };

  return (
    <header className="bar">
      <AppSwitcher app="formula" place="header">
        <Logo />
      </AppSwitcher>
      <button
        type="button"
        className="bar-home"
        title={t("All your work")}
        onClick={() => show(null)}
      >
        <span className="bar-name">{NAME}</span>
      </button>
      {doc && (
        <>
          <span className="bar-slash" aria-hidden>
            /
          </span>
          <button
            type="button"
            className="bar-switch"
            aria-haspopup="menu"
            onClick={(event) => below(event, work(doc))}
          >
            <span>{named(doc)}</span>
            <ChevronDown aria-hidden />
          </button>
          <button
            type="button"
            className="button is-quiet bar-new"
            onClick={(event) => {
              show(null);
              event.currentTarget.blur();
            }}
          >
            <Plus aria-hidden />
            <span>{t("New")}</span>
          </button>
          {home && (
            <a
              className="bar-saved"
              href={projectPage(home.project.app, home.project.id)}
              target="_blank"
              rel="noopener"
              title={t("Open {project} in {app}", {
                project: home.project.name,
                app: APP_NAMES[home.project.app],
              })}
            >
              <AppIcon app={home.project.app} />
              <span>
                {isChanged(doc, home)
                  ? t("Unsaved changes")
                  : t("Saved in {project}", { project: home.project.name })}
              </span>
            </a>
          )}
        </>
      )}
      <span className="flex-1" />
      {doc && (
        <>
          <span className="bar-history">
            <IconButton
              label={t("Undo")}
              shortcut={`${MOD}Z`}
              disabled={!canUndo(doc.id)}
              onClick={() => undo(doc.id)}
            >
              <Undo2 aria-hidden />
            </IconButton>
            <IconButton
              label={t("Redo")}
              shortcut={`${SHIFT_MOD}Z`}
              disabled={!canRedo(doc.id)}
              onClick={() => redo(doc.id)}
            >
              <Redo2 aria-hidden />
            </IconButton>
          </span>
          <button
            type="button"
            className="button bar-link"
            onClick={() => void copyLink(doc)}
            aria-label={t("Copy link")}
          >
            <Link aria-hidden />
            <span>{t("Copy link")}</span>
          </button>
          <button
            type="button"
            className="button"
            onClick={() => onSave(false)}
            aria-label={t("Save to a project")}
            title={t("Save to a project ({key})", { key: `${MOD}S` })}
          >
            <Save aria-hidden />
            <span>{t("Save")}</span>
          </button>
          <button
            type="button"
            className="button is-primary"
            onClick={onExport}
            aria-label={t("Export…")}
          >
            <Send aria-hidden />
            <span>{t("Export…")}</span>
          </button>
        </>
      )}
      <IconButton label={t("More")} onClick={(event) => below(event, menu, true)}>
        <Ellipsis aria-hidden />
      </IconButton>
      <Avatar server={server} account={account} signOut={signOut} />
    </header>
  );
}
