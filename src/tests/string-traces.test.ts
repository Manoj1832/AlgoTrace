import { describe, expect, it } from "vitest";
import {
  STRING_PROBLEM_IDS,
  generateStringTrace,
  runStringOracle,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";
import {
  findNextInView,
  findPrevInView,
  isVisibleInView,
} from "@/engine/core/stepViewFilter";
import { loadProblem } from "@/problems/registry";

const SPEC_CASES: { id: number; name: string; input: Record<string, unknown>; expected: unknown }[] = [
  { id: 3, name: "abba stale duplicate", input: { s: "abba" }, expected: 2 },
  { id: 5, name: "cbbd even center", input: { s: "cbbd" }, expected: "bb" },
  { id: 14, name: "row 2 ends at col 2", input: { strs: ["flower", "flow", "fl"] }, expected: "fl" },
  { id: 28, name: "aaab/aab mismatch resume", input: { haystack: "aaab", needle: "aab" }, expected: 1 },
  { id: 30, name: "aaaaaa discovery order 0,2,1", input: { s: "aaaaaa", words: ["aa", "aa"] }, expected: [0, 2, 1] },
  { id: 49, name: "empty key & duplicate word", input: { strs: ["", "eat", "tea", "eat"] }, expected: [[""], ["eat", "tea", "eat"]] },
  { id: 76, name: "AAABBC/AABC second A required", input: { s: "AAABBC", t: "AABC" }, expected: "AABBC" },
  { id: 125, name: "A, a original indices", input: { s: "A, a" }, expected: true },
  { id: 151, name: "extra spaces separate separator", input: { s: "  a   b " }, expected: "b a" },
  { id: 392, name: "abc/ahbgdc matched gaps", input: { s: "abc", t: "ahbgdc" }, expected: true },
];

describe("String Traces • all 10 spec cases & exact behavior", () => {
  for (const tc of SPEC_CASES) {
    it(`#${tc.id} (${tc.name}) matches oracle and preserves view parity + rewind`, async () => {
      const prob = await loadProblem(tc.id);
      expect(prob).not.toBeNull();
      const steps = prob!.approaches[0].simulate(tc.input);
      expect(steps.length).toBeGreaterThan(0);

      // Final output matches both spec (exact order) and independent oracle
      const last = steps[steps.length - 1];
      expect(last.output).toEqual(tc.expected);
      const oracleVal = runStringOracle(tc.id, tc.input);
      if (tc.id === 30) {
        expect([...(last.output as number[])].sort((a, b) => a - b)).toEqual(
          [...(oracleVal as number[])].sort((a, b) => a - b)
        );
      } else {
        expect(last.output).toEqual(oracleVal);
      }
      expect(last.traceKind).toBe("finish");

      // No premature finish output before final step
      expect(steps.slice(0, -1).every((s) => s.output === undefined)).toBe(true);

      // Every view shares the exact same trace and converges forward & backward
      const lastIdx = steps.length - 1;
      for (const view of ["full", "essential", "output"] as const) {
        let cur = 0;
        let guard = 0;
        while (cur < lastIdx && guard <= steps.length) {
          const nxt = findNextInView(steps, cur, view);
          expect(nxt).toBeGreaterThan(cur);
          expect(nxt).toBeLessThanOrEqual(lastIdx);
          cur = nxt;
          guard++;
        }
        expect(cur).toBe(lastIdx);
        expect(isVisibleInView(steps, lastIdx, view)).toBe(true);

        const prev = findPrevInView(steps, lastIdx, view);
        expect(prev).toBeGreaterThanOrEqual(0);
        expect(prev).toBeLessThan(Math.max(1, lastIdx));
      }
    });
  }

  it("#3 abba: only the second 'b' moves left boundary l", () => {
    const steps = generateStringTrace(3, { s: "abba" });
    const updates = steps.filter((s) => s.traceMarker === "update_l");
    expect(updates.length).toBe(1);
    expect(updates[0].variables.c).toBe("b");
    expect(updates[0].variables.l).toBe(2);
  });

  it("#5 cbbd: even center saves 'bb'", () => {
    const steps = generateStringTrace(5, { s: "cbbd" });
    const evenSaves = steps.filter((s) => s.traceMarker === "update_best_even");
    expect(evenSaves.some((s) => s.variables.best === "bb")).toBe(true);
  });

  it("#14 ['flower','flow','fl']: row 2 ends at column 2 before any character read", () => {
    const steps = generateStringTrace(14, { strs: ["flower", "flow", "fl"] });
    const endIdx = steps.findIndex((s) => s.traceMarker === "return_prefix_end");
    expect(endIdx).toBeGreaterThan(0);
    expect(steps[endIdx - 1].traceMarker).toBe("check_end");
    expect(steps[endIdx - 1].variables.j).toBe(2);
    expect(steps[endIdx - 1].variables.i).toBe(2);
    expect(
      steps.some(
        (s) => s.traceMarker === "read_char" && s.variables.j === 2 && s.variables.i === 2
      )
    ).toBe(false);
  });

  it("#28 aaab/aab: mismatch at 2, resumes comparison at 1", () => {
    const steps = generateStringTrace(28, { haystack: "aaab", needle: "aab" });
    const mm = steps.find((s) => s.traceMarker === "mismatch");
    expect(mm?.variables.i).toBe(0);
    expect(mm?.variables.j).toBe(2);
    const resume = steps.find(
      (s) => s.id > (mm?.id ?? 0) && s.traceMarker === "compare_char"
    );
    expect(resume?.variables.i).toBe(1);
    expect(resume?.variables.j).toBe(0);
  });

  it("#30 aaaaaa / ['aa','aa']: saves starts in discovery order 0, 2, 1", () => {
    const steps = generateStringTrace(30, { s: "aaaaaa", words: ["aa", "aa"] });
    const saved = steps.filter((s) => s.traceMarker === "save_start").map((s) => s.variables.left);
    expect(saved).toEqual([0, 2, 1]);
  });

  it("#49 ['','eat','tea','eat']: preserves empty key and repeated word", () => {
    const steps = generateStringTrace(49, { strs: ["", "eat", "tea", "eat"] });
    expect(steps.at(-1)?.output).toEqual([[""], ["eat", "tea", "eat"]]);
    expect(steps.some((s) => s.traceMarker === "create_bucket" && s.variables.key === "")).toBe(true);
  });

  it("#151 '  a   b ': writes separator as its own separate output event", () => {
    const steps = generateStringTrace(151, { s: "  a   b " });
    const outs = steps.filter((s) => s.traceKind === "output").map((s) => s.traceMarker);
    expect(outs).toEqual(["append_word", "append_sep", "append_word"]);
    expect(steps.at(-1)?.output).toBe("b a");
  });

  it("#392 abc/ahbgdc: matched positions in t have gaps [0, 2, 5]", () => {
    const steps = generateStringTrace(392, { s: "abc", t: "ahbgdc" });
    expect(steps.at(-1)?.variables.matchedPositions).toEqual([0, 2, 5]);
  });

  it("supports traces beyond 800 operations without truncating", () => {
    const haystack = "a".repeat(80) + "b";
    const needle = "a".repeat(20) + "b";
    const steps = generateStringTrace(28, { haystack, needle });
    expect(steps.length).toBeGreaterThan(800);
    expect(steps.at(-1)?.output).toBe(60);
    expect(steps.at(-1)?.traceKind).toBe("finish");
  });

  it("rejects supplementary Unicode and non-ASCII palindrome input", () => {
    expect(validateStringInput(3, { s: "a😀b" })).toMatch(/supplementary/i);
    expect(validateStringInput(125, { s: "café" })).toMatch(/ASCII/i);
    expect(STRING_PROBLEM_IDS.length).toBe(10);
  });

  it("throws visibly without partial output when trace exceeds 16,000 operations", () => {
    const haystack = "a".repeat(159) + "b";
    const needle = "a".repeat(80) + "b";
    expect(() => generateStringTrace(28, { haystack, needle })).toThrow(/16,000/);
  });
});
