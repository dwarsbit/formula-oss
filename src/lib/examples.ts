import {
  checkBlock,
  mathBlock,
  newSheet,
  plotBlock,
  textBlock,
  type Block,
  type Sheet,
} from "@scholarkit/formula";
import { t } from "@scholarkit/i18n";

export interface Example {
  id: string;
  name: string;
  kind: "sheet" | "check";
  make: () => Sheet;
}

const example = (
  id: string,
  name: string,
  blocks: () => Block[],
  kind: Example["kind"] = "sheet",
): Example => ({ id, name, kind, make: () => newSheet(name, blocks()) });

export const EXAMPLES: Example[] = [
  example("coffee", t("Cooling coffee"), () => {
    const end = mathBlock(String.raw`T(t)=40`, { do: "solve", name: "t" });
    return [
      textBlock(
        t(
          "Coffee of 90 °C stands in a room of 20 °C. After 5 minutes it is 65 °C. How fast does it cool?",
        ),
      ),
      mathBlock(String.raw`T(t)=20+70e^{-kt}`),
      mathBlock(String.raw`T(5)=65`, { do: "solve", name: "k" }),
      textBlock(t("When can I drink it, at 40 °C?")),
      end,
      {
        ...plotBlock([String.raw`T(t)`, "40", "20"], end.id),
        x: { range: [0, 30], label: t("t (minutes)") },
        y: { range: [0, 100], label: t("T (°C)") },
      },
    ];
  }),
  example("curves", t("Where two curves meet"), () => {
    const system = mathBlock(String.raw`\begin{cases}y=x^2-2\\y=x\end{cases}`);
    return [
      textBlock(t("A parabola and a line meet in two points.")),
      system,
      plotBlock(["x^2-2", "x"], system.id),
      textBlock(t("The area between them:")),
      mathBlock(String.raw`\int_{-1}^{2}\left(x-(x^2-2)\right)dx`),
    ];
  }),
  example("study", t("Study a function"), () => {
    const slope = mathBlock(String.raw`f'(x)=0`, { do: "solve", name: "x" });
    return [
      mathBlock(String.raw`f(x)=x^3-3x+1`),
      mathBlock(String.raw`f'(x)`),
      textBlock(t("The curve is level where the derivative is zero.")),
      slope,
      plotBlock(["f(x)", "f'(x)"], slope.id),
    ];
  }),
  example("matrix", t("A matrix and its inverse"), () => [
    mathBlock(String.raw`A=\begin{pmatrix}2&1\\5&3\end{pmatrix}`),
    mathBlock(String.raw`\det(A)`),
    mathBlock(String.raw`A^{-1}`),
  ]),
  example(
    "homework",
    t("Homework 2, question 3"),
    () => [
      textBlock(t("Solve the equation.")),
      checkBlock(["x^2-6x+5=0", "(x-3)^2-4=0", "(x-3)^2=4", "x-3=2", "x=5"]),
    ],
    "check",
  ),
  example(
    "identity",
    t("Half-angle identity"),
    () => [
      textBlock(t("Show that both sides are equal.")),
      checkBlock([
        String.raw`\frac{\sin x}{1+\cos x}`,
        String.raw`\frac{\sin x(1-\cos x)}{(1+\cos x)(1-\cos x)}`,
        String.raw`\frac{\sin x(1-\cos x)}{\sin^2 x}`,
        String.raw`\frac{1-\cos x}{\sin x}`,
      ]),
    ],
    "check",
  ),
];
