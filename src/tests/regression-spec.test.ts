import { describe, expect, it } from "vitest";
import { loadProblem } from "@/problems/registry";

describe("Trace • Antigravity Regression Traces (Sections 2 & 3)", () => {
  it("#228 Summary Ranges: negative numbers, gap, singleton, empty", async () => {
    const p = await loadProblem(228);
    expect(p).not.toBeNull();
    const sim = p!.approaches[0].simulate;

    const r1 = sim({ nums: [-3, -2, 0, 2, 3] });
    const out1 = [...r1].reverse().find((s) => s.isOutputStep)?.output;
    expect(out1).toEqual(["-3->-2", "0", "2->3"]);

    const rEmpty = sim({ nums: [] });
    const outEmpty = [...rEmpty].reverse().find((s) => s.isOutputStep)?.output;
    expect(outEmpty).toEqual([]);

    const rSingle = sim({ nums: [5] });
    const outSingle = [...rSingle].reverse().find((s) => s.isOutputStep)?.output;
    expect(outSingle).toEqual(["5"]);

    // Verify no premature output before final step
    expect(r1.slice(0, -1).every((s) => s.output === undefined)).toBe(true);
    // Verify incremental appends (0 -> 1 -> 2 -> 3)
    const ansLens = r1
      .map((s) => (Array.isArray(s.dataStructures.ans) ? s.dataStructures.ans.length : -1))
      .filter((x) => x >= 0);
    expect(ansLens[0]).toBe(0);
    expect(ansLens[ansLens.length - 1]).toBe(3);
  });

  it("#56 Merge Intervals: unsorted, contained, touching, disjoint", async () => {
    const p = await loadProblem(56);
    expect(p).not.toBeNull();
    const sim = p!.approaches[0].simulate;

    const r1 = sim({ intervals: [[8, 10], [1, 4], [2, 3], [4, 6]] });
    const out1 = [...r1].reverse().find((s) => s.isOutputStep)?.output;
    expect(out1).toEqual([[1, 6], [8, 10]]);

    const rDisjoint = sim({ intervals: [[1, 2], [3, 4]] });
    const outDisjoint = [...rDisjoint].reverse().find((s) => s.isOutputStep)?.output;
    expect(outDisjoint).toEqual([[1, 2], [3, 4]]);
  });

  it("#57 Insert Interval: multi-overlap, empty input, edges", async () => {
    const p = await loadProblem(57);
    expect(p).not.toBeNull();
    const sim = p!.approaches[0].simulate;

    const r1 = sim({ intervals: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], newInterval: [4, 8] });
    const out1 = [...r1].reverse().find((s) => s.isOutputStep)?.output;
    expect(out1).toEqual([[1, 2], [3, 10], [12, 16]]);

    const rEmpty = sim({ intervals: [], newInterval: [2, 5] });
    const outEmpty = [...rEmpty].reverse().find((s) => s.isOutputStep)?.output;
    expect(outEmpty).toEqual([[2, 5]]);

    const rStart = sim({ intervals: [[5, 8]], newInterval: [1, 3] });
    expect([...rStart].reverse().find((s) => s.isOutputStep)?.output).toEqual([[1, 3], [5, 8]]);

    const rEnd = sim({ intervals: [[1, 3]], newInterval: [5, 8] });
    expect([...rEnd].reverse().find((s) => s.isOutputStep)?.output).toEqual([[1, 3], [5, 8]]);
  });

  it("#452 Minimum Number of Arrows: overlapping and touching endpoints", async () => {
    const p = await loadProblem(452);
    expect(p).not.toBeNull();
    const sim = p!.approaches[0].simulate;

    const r1 = sim({ points: [[10, 16], [2, 8], [1, 6], [7, 12]] });
    const last1 = [...r1].reverse().find((s) => s.isOutputStep)!;
    expect(last1.output).toBe(2);
    const tl = last1.dataStructures.timeline as { arrows?: { x: number }[] };
    expect(tl.arrows?.map((a) => a.x)).toEqual([6, 12]);

    const rTouch = sim({ points: [[1, 2], [2, 3]] });
    expect([...rTouch].reverse().find((s) => s.isOutputStep)?.output).toBe(1);
  });

  it("#167 Two Sum II: exact sequence on [2,7,11,15], target=9", async () => {
    const p = await loadProblem(167);
    expect(p).not.toBeNull();
    const steps = p!.approaches[0].simulate({ numbers: [2, 7, 11, 15], target: 9 });
    const last = [...steps].reverse().find((s) => s.isOutputStep);
    expect(last?.output).toEqual([1, 2]);
    // Ensure intermediate r pointer transitions happen (3 -> 2 -> 1)
    const rVals = steps.map((s) => s.pointers.r).filter((v): v is number => typeof v === "number");
    expect(rVals).toContain(3);
    expect(rVals).toContain(2);
    expect(rVals).toContain(1);
  });

  it("#22 Generate Parentheses: n=2 produces exact valid strings", async () => {
    const p = await loadProblem(22);
    expect(p).not.toBeNull();
    const steps = p!.approaches[0].simulate({ n: 2 });
    const last = [...steps].reverse().find((s) => s.isOutputStep);
    expect(last?.output).toEqual(["(())", "()()"]);
    expect(steps.slice(0, -1).every((s) => s.output === undefined)).toBe(true);
  });

  it("#88 Merge Sorted Array: custom backward merge output", async () => {
    const p = await loadProblem(88);
    expect(p).not.toBeNull();
    const steps = p!.approaches[0].simulate({ nums1: [1, 3], nums2: [2, 4] });
    const last = [...steps].reverse().find((s) => s.isOutputStep);
    expect(last?.output).toEqual([1, 2, 3, 4]);
  });
});
