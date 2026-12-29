<p align="center">
  <img src="assets/app-icon.svg" alt="Formula app icon" height="80">
</p>

<h1 align="center">Formula</h1>

<p align="center">
  <strong>Solve, plot, check</strong><br>
  Solve equations, plot functions and find the line where your own work goes wrong.
</p>

<p align="center">
  <a href="https://github.com/dwarsbit/formula-oss/actions/workflows/ci.yml"><img src="https://github.com/dwarsbit/formula-oss/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/dwarsbit/formula-oss?color=1A8458" alt="License"></a>
  <a href="https://formula.scholarkit.app"><img src="https://img.shields.io/badge/platform-browser-1A8458" alt="Platform: the browser"></a>
</p>

<p align="center">
  <a href="https://scholarkit.app/formula">Website</a> ·
  <a href="https://scholarkit.app/docs/formula/getting-started/">Getting started</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/dwarsbit/polemic-oss">Polemic</a> ·
  <a href="https://github.com/dwarsbit/cursive-oss">Cursive</a>
</p>

<p align="center">
  <img src="assets/readme/sheet.png" alt="A sheet in Formula that studies a function: its derivative, where that is zero, and a plot of both." width="800">
</p>

Formula is an app for math, for courses, homework and papers. Write formulas
on a sheet and get their answers, with the steps if you want them. Or write
your own steps and see which one goes wrong.

It runs in the browser, at
[formula.scholarkit.app](https://formula.scholarkit.app), and is one of
[the Scholarkit apps](#the-scholarkit-apps).

## Features

- **Sheets**: formulas under each other, with text between them. Give a
  function or a value a name and use it in every line below.
- **Answers**: equations, systems, derivatives, integrals, limits, matrices
  and differential equations, exact where they can be.
- **Steps**: how to get to an answer, with what happens in each line.
- **Check my steps**: your own work, compared line by line. A line that
  doesn't follow turns red, with a number that shows why.
- **Plots**: functions, equations, paths, areas and functions in pieces,
  with a slider for each letter.
- **Points**: what you measured, with a line or curve through it.
- **Export**: LaTeX code, SVG, PNG and PDF.
- **Save to a project**: with a Scholarkit account, put a sheet in Cursive,
  Polemic or Binder, and open it from there again.
- **Links**: a link holds a copy of the whole sheet.

## The Scholarkit apps

Formula is one of eleven open-source apps for students and academics.

| App                                         | What it's for                                                   | Source code                                              |
| ------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| [Binder](https://scholarkit.app/binder)     | Collect, read and understand your sources                       | [binder-oss](https://github.com/dwarsbit/binder-oss)     |
| [Polemic](https://scholarkit.app/polemic)   | Write, compile and revise your paper in LaTeX                   | [polemic-oss](https://github.com/dwarsbit/polemic-oss)   |
| [Cursive](https://scholarkit.app/cursive)   | Turn your notes into talks, tutorials and sites                 | [cursive-oss](https://github.com/dwarsbit/cursive-oss)   |
| [Waypoint](https://scholarkit.app/waypoint) | Plan your courses, keep up and know what to review              | [waypoint-oss](https://github.com/dwarsbit/waypoint-oss) |
| [Primer](https://scholarkit.app/primer)     | Practice for your exams and keep what you learn on cards        | [primer-oss](https://github.com/dwarsbit/primer-oss)     |
| [Rapport](https://scholarkit.app/rapport)   | Turn an interview recording into a checked transcript           | [rapport-oss](https://github.com/dwarsbit/rapport-oss)   |
| [Automata](https://scholarkit.app/automata) | Build and test automata, parse with grammars and draw L-systems | [automata-oss](https://github.com/dwarsbit/automata-oss) |
| [Figure](https://scholarkit.app/figure)     | Draw diagrams for your paper, slides and notes                  | [figure-oss](https://github.com/dwarsbit/figure-oss)     |
| [Logic](https://scholarkit.app/logic)       | Make truth tables and write proofs that are checked as you go   | [logic-oss](https://github.com/dwarsbit/logic-oss)       |
| [Formula](https://scholarkit.app/formula)   | Solve equations, plot functions and check your own steps        | [formula-oss](https://github.com/dwarsbit/formula-oss)   |
| [Chart](https://scholarkit.app/chart)       | Make charts from your data, with the numbers behind them        | [chart-oss](https://github.com/dwarsbit/chart-oss)       |

## Develop

Formula is a React app in `src/`, on the engine in `packages/formula` and the
page in `packages/formula-sheet`, which Cursive and Polemic use too. Sheets
stay in the browser's local storage. Signing in, saving to a project and the
few formulas the browser can't work out go through Scholarkit's server.
Everything else works without it.

This repository mirrors Formula's folder in the Scholarkit monorepo, where
it is developed, and is updated with every change there. Pull requests are
welcome here: an accepted one is applied in Scholarkit and comes back with
the next update. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

### Requirements

- Node.js 26 or later and pnpm

### Run

```bash
pnpm install
pnpm dev          # at http://localhost:1520
```

It passes `/api` on to a Scholarkit server at `http://localhost:4000`, or the
one in `FORMULA_SERVER`.

### Check

CI runs the same checks on every change.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Build

```bash
pnpm build        # the browser app, into dist-web
```

### More

- `packages/formula`: the engine: reading, solving, steps, checking and
  LaTeX ([README](packages/formula/README.md))
- `packages/formula-sheet`: the page with its fields and plots
  ([README](packages/formula-sheet/README.md))
- `packages/plots`: the drawing of plots, which Chart uses too
  ([README](packages/plots/README.md))
- `packages/small-app`: what our small apps share, such as the kept documents
  and links ([README](packages/small-app/README.md))
- `src/App.tsx`: the open sheet with everything around it
- `src/lib/projects.ts`: saving to a project and opening from one
- `src/lib/pictures.ts`: a sheet and its plots as pictures
- `src/lib/examples.ts`: the examples on the start page
- `docker/web`: the image of the browser build, which Scholarkit's
  **Formula web image** workflow pushes to
  `ghcr.io/dwarsbit/scholarkit-formula-web`
- [Releasing](docs/releasing.md): how a version is tagged and published
- [Content style](CONTENT.md): the rules for all public text, from the
  Polemic design system. Change them there first.
- [Interface languages](packages/i18n/README.md): every message goes
  through `t()`; `pnpm i18n` updates the catalog in `src/locales`

## License

[GPL-3.0](LICENSE)
