# Formula

A light math app. Write formulas on a sheet and get their answers, plot them with sliders, see the
steps, or have your own steps checked line by line.

Formula isn't shown to anyone yet: no page, menu or other app links to it. For trying it, it runs at
formula.scholarkit.app, which search engines are told to leave out.

## Develop

Formula is a React app in `src/`, on the engine in `packages/formula` and the page in
`packages/formula-sheet`, which Cursive and Polemic use too. Sheets stay in the browser's local
storage. The Scholarkit server is asked who is signed in, keeps the sheets that someone saves to a
project, and works out what the browser can't.

```bash
pnpm --filter @scholarkit/formula-app dev      # at http://localhost:1520
```

It passes `/api` on to a Scholarkit server at `http://localhost:4000`, or the one in
`FORMULA_SERVER`. Without a server the app works too, with fewer answers.

- `src/App.tsx`: the open sheet with everything around it
- `src/lib/projects.ts`: saving to a project and opening from one
- `src/lib/pictures.ts`: a sheet and its plots as pictures
- `src/lib/examples.ts`: the examples on the start page

## License

[GPL-3.0](LICENSE)
