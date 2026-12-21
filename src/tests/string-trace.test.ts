import { describe, expect, it } from "vitest";
import { findNextDecision, isVisibleInView } from "@/engine/core/stepViewFilter";
import { programs } from "@/engine/simulation/stringPrograms.mjs";
import { loadProblem } from "@/problems/registry";
import { parseStringArray } from "@/utils/parseStringArray";

async function run(id: number, input: Record<string, unknown>) {
  const problem = (await loadProblem(id))!;
  expect(problem.validateInput(input)).toBeNull();
  return problem.approaches[0].simulate(input);
}

describe("String playback", () => {
  it.each(Object.keys(programs).map(Number))("maps every event of #%i to both code panes", async (id) => {
    const problem = (await loadProblem(id))!;
    const approach = problem.approaches[0];
    const code = { java: approach.javaCode.split("\n"), python: approach.pythonCode.split("\n") };
    const tags = new Map(programs[id].lines.map((line) => [line.id, line]));
    for (const { input, expectedOutput } of problem.examples) {
      const steps = approach.simulate(input);
      expect(steps.at(-1)?.output).toEqual(expectedOutput);
      expect(steps.slice(0, -1).some((step) => "output" in step)).toBe(false);
      for (const step of steps) {
        const tag = tags.get(step.stringFrame!.anchor)!;
        expect(code.java[step.javaLines[0] - 1].trim()).toBe(tag.java.trim());
        expect(code.python[step.pythonLines[0] - 1].trim()).toBe(tag.python.trim());
      }
    }
  });

  it("compares overlapping candidates and stops at the first match", async () => {
    const steps = await run(28, { haystack: "aaab", needle: "aab" });
    const cmp = steps.filter((s) => s.operation === "cmp" && s.pointers.pos !== undefined);
    expect(cmp.map((s) => s.pointers.pos)).toEqual([0, 1, 2, 1, 2, 3]);
    expect(cmp[3].stringFrame!.rows[1].offset).toBe(1);
    expect(steps[findNextDecision(steps, 0)]).toBe(cmp[0]);
    expect(steps.at(-1)?.output).toBe(1);
  });

  it("never moves left backwards past a stale repeat", async () => {
    const steps = await run(3, { s: "abba" });
    expect(steps.filter((step) => step.operation === "move").map((s) => s.pointers.l)).toEqual([2]);
    expect(steps.filter((s) => s.operation === "check").at(-1)?.pointers).toMatchObject({
      l: 2,
      prev: 0,
      r: 3,
    });
  });

  it("stops at the exact row and column of an exhausted string", async () => {
    const steps = await run(14, { strs: ["flower", "flow", "fl"] });
    expect(steps.at(-1)?.variables).toEqual({ i: 2, j: 2 });
    expect(steps.at(-1)?.output).toBe("fl");
    expect(steps.at(-2)?.operation).toBe("edge");
    expect(steps.at(-2)?.stringFrame!.rows[2].hot).toBeNull();
  });

  it("retains repeated words, overlapping windows and every output write", async () => {
    const steps = await run(30, { s: "aaaaaa", words: ["aa", "aa"] });
    const stops = steps.filter((_, i) => isVisibleInView(steps, i, "output"));
    expect(stops.map((s) => s.stringFrame!.working)).toEqual([[0], [0, 2], [0, 2, 1], [0, 2, 1]]);
    expect(stops.at(-1)?.output).toEqual([0, 2, 1]);
    expect((await loadProblem(30))!.validateInput({ s: "a", words: ["a", "ab"] })).toBeTruthy();
  });

  it("preserves whitespace and duplicates in JSON arrays and in prior group snapshots", async () => {
    const strs = parseStringArray('["a, a", "", "a, a", "  "]');
    expect(strs).toEqual(["a, a", "", "a, a", "  "]);
    expect(parseStringArray('["a", 1]')).toBeNull();
    expect(parseStringArray('"text"')).toBeNull();
    const steps = await run(49, { strs });
    expect(steps.find((s) => s.operation === "append")?.stringFrame!.working).toEqual([["a, a"]]);
    expect(steps.at(-1)?.output).toEqual([["a, a", "a, a"], [""], ["  "]]);
  });

  it("checks duplicate requirements and handles early returns", async () => {
    expect((await run(76, { s: "AAABBC", t: "AABC" })).at(-1)?.output).toBe("AABBC");
    expect((await run(76, { s: "x", t: "" })).map((s) => s.operation)).toEqual(["guard", "empty"]);
    expect(
      (await run(151, { s: "  a   b " }))
        .filter((s) => s.stringFrame?.kind === "output")
        .map((s) => s.stringFrame!.working),
    ).toEqual(["b", "b ", "b a"]);
  });

  it("keeps the real return beyond 800 events and never silently truncates", async () => {
    const s = "a".repeat(20);
    const steps = await run(5, { s });
    expect(steps.length).toBeGreaterThan(800);
    expect(steps.at(-1)?.output).toBe(s);
    expect(steps.at(-1)?.stringFrame?.kind).toBe("finish");
    const problem = (await loadProblem(5))!;
    expect(() => problem.approaches[0].simulate({ s: "a".repeat(90) })).toThrow("16,000");
  });
});
