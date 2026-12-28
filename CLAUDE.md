# Notes for agents

- Every piece of user-facing text (interface strings, errors, docs, README, changelog) follows [CONTENT.md](CONTENT.md). It is Polemic's content style; where it says Polemic, read Formula.
- Formula isn't shown to anyone yet. Until it is, no page, menu, changelog or other app mentions it, and what Cursive and Polemic do with it stays behind the feature `formula` (`docs/feature-flags.md` in Scholarkit). Its address works already, for trying it: search engines are told to leave it out (`docker/web/Caddyfile`).
- The interface follows the Polemic UI kit, as the other apps do: the editor package's tokens (mauve grays), with jade `#1A8458` as Formula's one tint (`src/index.css`), 28px rows, sentence case. A sheet is one centered page, and a plot sits under the line it belongs to. Green and red only mean right and not right.
- The engine is `packages/formula` (`@scholarkit/formula`): no interface and no text in it. The page, its dialog and its words are in `packages/formula-sheet`, shared with Cursive and Polemic: a change there is a change to those apps too.
- What every small app has (kept documents, links, undo, toasts, the header's look) is in `packages/small-app` (`@scholarkit/small-app`). It holds no text.
- A sheet stays in the browser. The server gets one formula at a time, when the browser can't work it out, and keeps none of them.
- Before you push: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for `@scholarkit/formula-app`, `@scholarkit/formula-sheet` and `@scholarkit/formula`.
