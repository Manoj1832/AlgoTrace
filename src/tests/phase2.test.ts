import { describe, expect, it } from "vitest";
import { CATALOG, CATEGORIES } from "@/problems/catalog";
import { loadProblem } from "@/problems/registry";

describe("Official Top Interview 150 Catalog", () => {
  it("contains exactly 150 unique problems", () => {
    expect(CATALOG.length).toBe(150);
    const ids = new Set(CATALOG.map((p) => p.id));
    expect(ids.size).toBe(150);
  });

  it("contains exactly 23 categories matching expected counts", () => {
    expect(CATEGORIES.length).toBe(23);
    const totalExpected = CATEGORIES.reduce((acc, c) => acc + c.expectedCount, 0);
    expect(totalExpected).toBe(150);

    for (const cat of CATEGORIES) {
      const actual = CATALOG.filter((p) => p.category === cat.id).length;
      expect(actual, `Category ${cat.name} count mismatch`).toBe(cat.expectedCount);
    }
  });
});

describe("All 150 Top Interview 150 Problems", () => {
  const allIds = CATALOG.map((p) => p.id);

  it.each(allIds)("problem #%i loads cleanly with valid Java, Python & simulation", async (id) => {
    const problem = await loadProblem(id);
    expect(problem, `Missing problem #${id}`).not.toBeNull();
    if (!problem) return;

    expect(problem.references.length).toBeGreaterThanOrEqual(2);
    expect(problem.examples.length).toBeGreaterThanOrEqual(1);
    expect(problem.approaches.length).toBeGreaterThanOrEqual(1);

    for (const approach of problem.approaches) {
      const javaLineCount = approach.javaCode.split("\n").length;
      const pyLineCount = approach.pythonCode.split("\n").length;
      expect(javaLineCount).toBeGreaterThan(2);
      expect(pyLineCount).toBeGreaterThan(2);

      for (const example of problem.examples) {
        expect(problem.validateInput(example.input)).toBeNull();
        const steps = approach.simulate(example.input);
        expect(steps.length).toBeGreaterThan(0);

        for (const step of steps) {
          for (const jl of step.javaLines) {
            expect(jl).toBeGreaterThanOrEqual(1);
            expect(jl).toBeLessThanOrEqual(javaLineCount);
          }
          for (const pl of step.pythonLines) {
            expect(pl).toBeGreaterThanOrEqual(1);
            expect(pl).toBeLessThanOrEqual(pyLineCount);
          }
        }

        const lastOutputStep = [...steps].reverse().find((s) => s.output !== undefined);
        expect(lastOutputStep).toBeDefined();
        expect(lastOutputStep?.output).toEqual(example.expectedOutput);
      }
    }
  });
});
