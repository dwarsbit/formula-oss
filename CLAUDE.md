# Notes for agents

- Every piece of user-facing text (interface strings, errors, docs, README, changelog) follows [CONTENT.md](CONTENT.md). It is Polemic's content style; where it says Polemic, read Formula.
- What Cursive and Polemic do with Formula stays behind the feature `formula` (`docs/feature-flags.md` in Scholarkit).
- The interface follows the Polemic UI kit, as the other apps do: the editor package's tokens (mauve grays), with jade `#1A8458` as Formula's one tint (`src/index.css`), 28px rows, sentence case. A sheet is one centered page, and a plot sits under the line it belongs to. Green and red only mean right and not right.
- The engine is `packages/formula` (`@scholarkit/formula`): no interface and no text in it. The page, its dialog and its words are in `packages/formula-sheet`, shared with Cursive and Polemic: a change there is a change to those apps too.
- What every small app has (kept documents, links, undo, toasts, the header's look) is in `packages/small-app` (`@scholarkit/small-app`). It holds no text.
- A sheet stays in the browser. The server gets one formula at a time, when the browser can't work it out, and keeps none of them.
- Every change, feature or bug fix adds its line to the `## X.Y.Z (unreleased)` section at the top of [CHANGELOG.md](CHANGELOG.md), in the same pull request. Start that section with the next version if there is none: a minor bump for new features, a patch bump for fixes only. Changes the reader doesn't see (CI, refactors, tests) get no line. A change in `packages/formula-sheet` can need a line in Cursive's and Polemic's changelogs too.
- Releases are cut from that section by the Formula release workflow in Scholarkit; see [docs/releasing.md](docs/releasing.md). A release tags the version and publishes its notes; the browser app itself goes live with Promote.
- Formula is developed in the Scholarkit monorepo, in `apps/formula`, and mirrored to the public `dwarsbit/formula-oss` repository (GPL-3.0) on every change. Change it in Scholarkit: the next mirror overwrites changes made in the public repository. Keep it buildable on its own there: it may use the workspace's shared packages, nothing from other apps.
- The workflows in `.github/` run in the public repository, not in Scholarkit: CI and the release.
- Before you push: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for `@scholarkit/formula-app`, `@scholarkit/formula-sheet` and `@scholarkit/formula`.
