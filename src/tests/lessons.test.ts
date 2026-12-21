import { describe, it, expect } from "vitest";
import { loadProblem } from "@/problems/registry";
import { findStepOut, findStepOver } from "@/engine/core/stepViewFilter";
import { renderSource, type Lesson } from "@/engine/lessons/core";
import {
  combinations,
  combinationSum,
  permutations,
  queens,
  wordSearch,
  phone,
  parentheses,
} from "@/engine/lessons/search";
import { stairs, robber, coins, lis, wordBreak } from "@/engine/lessons/linear";
import { edit, interleave, interval } from "@/engine/lessons/prefixes";
import { minPath, uniquePaths, square, triangle } from "@/engine/lessons/matrix";
import { stockIII, stockIV } from "@/engine/lessons/stocks";
import { verifyNative } from "../../scripts/native-lessons";

const lessons: Record<number, Lesson> = {
  17: phone,
  39: combinationSum,
  46: permutations,
  52: queens,
  77: combinations,
  79: wordSearch,
  22: parentheses,
  70: stairs,
  198: robber,
  139: wordBreak,
  300: lis,
  322: coins,
  64: minPath,
  63: uniquePaths,
  120: triangle,
  221: square,
  72: edit,
  97: interleave,
  5: interval,
  123: stockIII,
  188: stockIV,
};
type Input = Record<string, unknown>;
const custom: Record<number, [Input, unknown][]> = {
  17: [[{ digits: "7" }, ["p", "q", "r", "s"]]],
  39: [
    [
      { candidates: [3, 2], target: 6 },
      [
        [3, 3],
        [2, 2, 2],
      ],
    ],
    [{ candidates: [4], target: 0 }, [[]]],
  ],
  46: [
    [{ nums: [7] }, [[7]]],
    [
      { nums: [0, -1] },
      [
        [0, -1],
        [-1, 0],
      ],
    ],
  ],
  52: [
    [{ n: 3 }, 0],
    [{ n: 5 }, 10],
  ],
  77: [
    [
      { n: 3, k: 2 },
      [
        [1, 2],
        [1, 3],
        [2, 3],
      ],
    ],
    [{ n: 3, k: 3 }, [[1, 2, 3]]],
  ],
  79: [
    [
      {
        board: [
          ["A", "B"],
          ["C", "D"],
        ],
        word: "ABD",
      },
      true,
    ],
    [
      {
        board: [
          ["A", "B"],
          ["C", "D"],
        ],
        word: "ABA",
      },
      false,
    ],
    [
      {
        board: [
          ["A", "B"],
          ["B", "C"],
        ],
        word: "BCB",
      },
      true,
    ],
  ],
  22: [[{ n: 1 }, ["()"]]],
  70: [
    [{ n: 0 }, 1],
    [{ n: 10 }, 89],
  ],
  198: [
    [{ nums: [] }, 0],
    [{ nums: [2, 1, 1, 9] }, 11],
  ],
  139: [
    [{ s: "", wordDict: [] }, true],
    [{ s: "aaaaa", wordDict: ["aa", "aaa"] }, true],
  ],
  300: [
    [{ nums: [3, 2, 1] }, 1],
    [{ nums: [] }, 0],
  ],
  322: [
    [{ coins: [2], amount: 0 }, 0],
    [{ coins: [4, 5], amount: 7 }, -1],
  ],
  64: [
    [{ grid: [[1, 2, 3]] }, 6],
    [{ grid: [[4], [0]] }, 4],
  ],
  63: [
    [{ grid: [[1]] }, 0],
    [{ grid: [[0, 1, 0]] }, 0],
    [{ grid: [[0]] }, 1],
  ],
  120: [[{ triangle: [[-2], [4, -3]] }, -5]],
  221: [
    [{ matrix: [["1"]] }, 1],
    [
      {
        matrix: [
          ["1", "1"],
          ["1", "1"],
        ],
      },
      4,
    ],
  ],
  72: [
    [{ word1: "", word2: "abc" }, 3],
    [{ word1: "ab", word2: "ac" }, 1],
  ],
  97: [
    [{ s1: "", s2: "", s3: "" }, true],
    [{ s1: "a", s2: "b", s3: "a" }, false],
    [{ s1: "a", s2: "a", s3: "aa" }, true],
  ],
  5: [
    [{ s: "abba" }, "abba"],
    [{ s: "a" }, "a"],
  ],
  123: [
    [{ prices: [] }, 0],
    [{ prices: [1, 6, 1, 5] }, 9],
  ],
  188: [
    [{ k: 2, prices: [1, 2, 3, 4] }, 3],
    [{ k: 0, prices: [1, 2] }, 0],
  ],
};
const ids = Object.keys(lessons).map(Number);
async function setup(id: number) {
  const p = (await loadProblem(id))!;
  const approach = p.approaches.find((a) => a.stream)!;
  const cases = [...p.examples.map((e) => [e.input, e.expectedOutput] as [Input, unknown]), ...custom[id]];
  return { p, approach, cases };
}
describe("Input-driven DP and recursion", () => {
  it.each(ids)("#%i returns only at the end and points to both statements", async (id) => {
    const { p, approach, cases } = await setup(id);
    const java = renderSource(lessons[id].source, "java"),
      python = renderSource(lessons[id].source, "python");
    expect(java.code).toBe(approach.javaCode);
    expect(python.code).toBe(approach.pythonCode);
    for (const [input, want] of cases) {
      const before = JSON.stringify(input);
      expect(p.validateInput(input)).toBeNull();
      const steps = approach.simulate(input);
      expect(JSON.stringify(input)).toBe(before);
      expect(steps.at(-1)?.output).toEqual(want);
      expect(steps.slice(0, -1).some((s) => "output" in s)).toBe(false);
      expect(
        steps.every(
          (s, i) =>
            s.id === i &&
            s.javaLines[0] === java.locations.get(s.operation) &&
            s.pythonLines[0] === python.locations.get(s.operation),
        ),
      ).toBe(true);
      for (const { lesson } of steps) {
        const v = lesson!.view;
        if (v.type !== "dp") continue;
        if (v.stage === "commit") {
          const [r, c] = v.target!;
          expect(v.memory[r][c]).toBe(v.after);
        } else for (const read of v.reads) expect(v.memory[read.at[0]][read.at[1]]).toBe(read.value);
      }
    }
  });
  it("returns before mutating the shared path, then enters a sibling", async () => {
    const steps = (await setup(77)).approach.simulate({ n: 3, k: 2 });
    const leaf = steps.findIndex((s) => s.operation === "save");
    const call = steps.findLastIndex((s, i) => i < leaf && s.lesson?.kind === "call");
    const back = findStepOut(steps, leaf);
    expect(findStepOver(steps, call)).toBe(back);
    expect(steps[back].dataStructures).toEqual({ path: [1, 2], ans: [[1, 2]] });
    expect(steps[back + 1].dataStructures).toEqual({ path: [1], ans: [[1, 2]] });
    const second = steps.find((s, i) => i > back && s.operation === "save")!;
    expect(second.callStack!.at(-2)!.id).toBe(steps[back].callStack!.at(-1)!.id);
    expect(second.dataStructures.ans).toEqual([
      [1, 2],
      [1, 3],
    ]);
  });
  it("keeps the old destination and the two real operands until commit", async () => {
    const { p, approach } = await setup(64);
    const steps = approach.simulate(p.examples[0].input);
    const views = steps
      .map((s) => s.lesson!.view)
      .filter((v) => v.type === "dp" && v.target?.join() === "1,2");
    expect(views.map((v) => v.stage)).toEqual(["focus", "read", "read", "decide", "commit"]);
    expect(views.at(-2)).toMatchObject({
      formula: "1 + min(5, 7) = 6",
      reads: [
        { value: 5, winner: true },
        { value: 7, winner: false },
      ],
    });
    expect(views.at(-1)).toMatchObject({ before: null, after: 6 });
    const decision = views.at(-2)!;
    if (decision.type === "dp") expect(decision.memory[1][2]).toBeNull();
  });
  it("tracks edit cost, interleave short circuits and Word Search cleanup", async () => {
    const a = (await setup(72)).approach.simulate({ word1: "ab", word2: "ac" });
    expect(a.at(-2)!.lesson!.view).toMatchObject({ formula: "min(delete 2, insert 2, replace 1) = 1" });
    const b = (await setup(97)).approach.simulate({ s1: "a", s2: "a", s3: "aa" });
    expect(b.at(-2)?.operation).toBe("skip");
    const c = (await setup(79)).approach.simulate({
      board: [
        ["A", "B"],
        ["C", "D"],
      ],
      word: "ABD",
    });
    const tail = c.slice(c.findIndex((s) => s.operation === "found"));
    expect(tail.filter((s) => s.operation === "restore")).toHaveLength(2);
    expect(tail.some((s) => s.operation === "dir")).toBe(false);
    expect(c.at(-1)!.dataStructures.path).toEqual([]);
  });
  it("does not silently truncate long traces", async () => {
    const s = (await setup(52)).approach.simulate({ n: 5 });
    expect(s.length).toBeGreaterThan(800);
    expect(s.at(-1)?.output).toBe(10);
  });
});
if (process.env.CHECK_NATIVE === "1") {
  it("matches the actual Java and Python solutions in operation order and result", async () => {
    const all = await Promise.all(ids.map(async (id) => ({ id, lesson: lessons[id], ...(await setup(id)) })));
    verifyNative(all);
  }, 180000);
}
