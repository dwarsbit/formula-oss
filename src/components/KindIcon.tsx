import { isWork, type Sheet } from "@scholarkit/formula";
import { ListChecks, SquareFunction } from "lucide-react";

export const kindOf = (sheet: Sheet) => (isWork(sheet) ? "check" : "sheet");

export function KindIcon({ kind }: { kind: "sheet" | "check" }) {
  const Icon = kind === "sheet" ? SquareFunction : ListChecks;
  return <Icon aria-hidden />;
}
