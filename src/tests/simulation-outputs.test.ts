import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { CATALOG } from "@/problems/catalog";
import { loadProblem } from "@/problems/registry";

const DEEPENED_MIN_STEPS: Record<number, number> = {
  1462: 4,
  2392: 4,
  417: 4,
  695: 4,
  213: 4,
  10: 4,
  304: 4,
  143: 4,
  450: 4,
  621: 4,
  1071: 3, // "ABCABC" / "ABC" naturally takes 1 concat check + 1 gcd(6,3) step + 1 slice return
  135: 4,
  130: 4,
  61: 4,
};

function hasPython3(): boolean {
  try {
    execFileSync("python3", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

describe("Simulation Output & Depth Verification (All 298 Problems)", () => {
  it("matches expectedOutput for every built-in example and keeps valid step invariants", async () => {
    let checkedExamples = 0;
    const pythonSnippets: { label: string; code: string }[] = [];

    for (const entry of CATALOG) {
      const problem = await loadProblem(entry.id);
      expect(problem, `Missing problem #${entry.id}`).not.toBeNull();
      if (!problem) continue;

      for (const approach of problem.approaches) {
        pythonSnippets.push({
          label: `#${problem.id}:${approach.id}`,
          code: approach.pythonCode,
        });

        const javaLines = approach.javaCode.split("\n").length;
        const pythonLines = approach.pythonCode.split("\n").length;

        for (let i = 0; i < problem.examples.length; i++) {
          const ex = problem.examples[i];
          const steps = approach.simulate(ex.input);
          checkedExamples++;

          expect(steps.length, `#${problem.id} ${approach.id} ex[${i}] has no steps`).toBeGreaterThan(0);

          for (const step of steps) {
            expect(step.operation.length, `#${problem.id} empty operation`).toBeGreaterThan(0);
            expect(step.explanation.length, `#${problem.id} empty explanation`).toBeGreaterThan(0);
            for (const jl of step.javaLines) {
              expect(jl, `#${problem.id} javaLine ${jl} out of 1..${javaLines}`).toBeGreaterThanOrEqual(1);
              expect(jl, `#${problem.id} javaLine ${jl} out of 1..${javaLines}`).toBeLessThanOrEqual(javaLines);
            }
            for (const pl of step.pythonLines) {
              expect(pl, `#${problem.id} pythonLine ${pl} out of 1..${pythonLines}`).toBeGreaterThanOrEqual(1);
              expect(pl, `#${problem.id} pythonLine ${pl} out of 1..${pythonLines}`).toBeLessThanOrEqual(pythonLines);
            }
          }

          const lastOutput = [...steps].reverse().find((s) => s.output !== undefined);
          expect(lastOutput, `#${problem.id} ${approach.id} ex[${i}] missing output`).toBeDefined();
          expect(
            lastOutput?.output,
            `#${problem.id} ${approach.id} ex[${i}] (${ex.name}) output mismatch`
          ).toEqual(ex.expectedOutput);
        }
      }
    }

    expect(checkedExamples).toBeGreaterThanOrEqual(573);

    if (hasPython3()) {
      const payload = JSON.stringify(pythonSnippets);
      const script = [
        "import ast, json, sys",
        "items = json.load(sys.stdin)",
        "errors = []",
        "for item in items:",
        "    try:",
        "        ast.parse(item['code'])",
        "    except SyntaxError as e:",
        "        errors.append(f\"{item['label']}: {e.msg} (line {e.lineno})\")",
        "if errors:",
        "    print('\\n'.join(errors), file=sys.stderr)",
        "    sys.exit(1)",
      ].join("\n");
      execFileSync("python3", ["-c", script], { input: payload, encoding: "utf8" });
    }
  });

  it("keeps upgraded problems tracing step-by-step on their primary example", async () => {
    for (const [idStr, minSteps] of Object.entries(DEEPENED_MIN_STEPS)) {
      const id = Number(idStr);
      const problem = await loadProblem(id);
      expect(problem, `Missing #${id}`).not.toBeNull();
      if (!problem) continue;
      const steps = problem.approaches[0].simulate(problem.examples[0].input);
      expect(steps.length, `#${id} (${problem.title}) should trace >= ${minSteps} steps`).toBeGreaterThanOrEqual(minSteps);
    }
  });
});
