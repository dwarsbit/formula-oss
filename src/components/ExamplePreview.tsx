import type { Sheet } from "@scholarkit/formula";
import { Tex, TextWithTex } from "@scholarkit/formula-sheet";

/** An example at a glance: its text and its formulas. */
export function ExamplePreview({ sheet }: { sheet: Sheet }) {
  return (
    <div className="example-preview">
      {sheet.blocks.map((block) =>
        block.kind === "text" ? (
          <p key={block.id}>
            <TextWithTex text={block.text} />
          </p>
        ) : block.kind === "math" ? (
          <p key={block.id}>
            <Tex latex={block.tex} />
          </p>
        ) : block.kind === "check" ? (
          block.lines.map((line, n) => (
            <p key={`${block.id}${n}`}>
              <Tex latex={line} />
            </p>
          ))
        ) : null,
      )}
    </div>
  );
}
