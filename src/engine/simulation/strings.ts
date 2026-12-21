import type { ApproachDefinition, Language, SimulationStep } from "@/engine/types";
import { programs, readInput, trace } from "./stringPrograms.mjs";

export function validateStrings(id: number, input: Record<string, unknown>): string | null {
  try {
    readInput(id, input);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Check the string inputs.";
  }
}

// Generate the code pane and its one-based highlight positions in the same pass.
// Unmarked closing braces exist only in Java, so line numbers can diverge.
function source(id: number, language: Language) {
  const java = language === "java";
  const lines = java ? ["import java.util.*;", "class Solution {"] : ["class Solution:"];
  const locations = new Map<string, number>();
  for (const [i, line] of programs[id].lines.entries()) {
    let statement = line[language];
    if (!statement) continue;
    if (i === 0) {
      statement = java ? "public " + statement : statement.replace("(", "(self, ");
    }
    lines.push("    " + statement);
    if (line.id) locations.set(line.id, lines.length);
  }
  if (java) lines.push("}");
  return { code: lines.join("\n"), locations };
}

type Metadata = Omit<ApproachDefinition, "simulate" | "javaCode" | "pythonCode" | "dryRunColumns">;

export function stringApproach(id: number, metadata: Metadata): ApproachDefinition {
  const java = source(id, "java");
  const python = source(id, "python");
  return {
    ...metadata,
    javaCode: java.code,
    pythonCode: python.code,
    dryRunColumns: ["Action", "Detail"],
    simulate(input) {
      const frames = trace(id, input);
      return frames.map((frame, index): SimulationStep => {
        const { anchor, kind, why, vars } = frame;
        const javaLine = java.locations.get(anchor);
        const pythonLine = python.locations.get(anchor);
        if (!javaLine || !pythonLine) throw new Error(`Missing code for #` + id + " / " + anchor);
        const variables = Object.fromEntries(Object.entries(vars).filter(([, v]) => v !== undefined));
        const pointers: SimulationStep["pointers"] = {};
        for (const row of frame.rows) {
          for (const [name, position] of Object.entries(row.marks)) {
            if (position !== undefined) pointers[name] = position;
          }
        }
        const finished = kind === "finish";
        return {
          id: index,
          operation: anchor,
          javaLines: [javaLine],
          pythonLines: [pythonLine],
          variables,
          pointers,
          stringFrame: frame,
          dataStructures: frame.working === undefined ? {} : { ans: frame.working },
          highlights: [],
          explanation: why,
          changedKeys: Object.keys(variables).filter((key) => vars[key] !== frames[index - 1]?.vars[key]),
          isIterationBoundary: kind === "move",
          isOutputStep: finished,
          ...(finished ? { output: frame.result } : {}),
          dryRun: { Action: kind, Detail: why },
        };
      });
    },
  };
}
