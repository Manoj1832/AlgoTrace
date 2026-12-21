import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> res = new ArrayList<>();
        for (int[] iv : intervals) {
            if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) {
                res.add(iv);
            } else {
                res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
            }
        }
        return res.toArray(new int[0][]);
    }
}`;

const PYTHON = `class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort(key=lambda x: x[0])
        res: list[list[int]] = []
        for s, e in intervals:
            if not res or res[-1][1] < s:
                res.append([s, e])
            else:
                res[-1][1] = max(res[-1][1], e)
        return res`;

export const mergeIntervalsProblem: ProblemDefinition = {
  id: 56,
  slug: "merge-intervals",
  title: "Merge Intervals",
  difficulty: "Medium",
  category: "intervals",
  pattern: "Sort by Start + Merge",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/merge-intervals/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/merge-intervals/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0056.Merge%20Intervals" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/56/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/merge-intervals" },
  ],
  explanation: {
    problem: "Given an array of intervals [start, end], merge all overlapping intervals and return non-overlapping intervals covering the input.",
    intuition: [
      "Sort intervals by start time so potential overlaps are adjacent.",
      "Compare current interval start with the last merged interval end.",
      "If they overlap (lastEnd >= start), extend lastEnd = max(lastEnd, end); otherwise append a new interval.",
    ],
    whyItWorks: "Sorting by start guarantees no later interval can start before an earlier merged interval ends without also overlapping the latest merged interval.",
    commonMistake: ["Forgetting max(lastEnd, curEnd) when an interval is completely nested inside the previous one."],
    edgeCases: ["Touching endpoints [1,4],[4,5] merge to [1,5]", "Nested interval [1,10],[2,3] → [1,10]"],
    followUps: [{ question: "How to handle streaming intervals online?", answer: "Maintain a balanced BST (TreeMap) keyed by start time." }],
    hints: ["Sort intervals by start first.", "Only the last interval in res can overlap with the current interval."],
  },
  inputFields: [
    { key: "intervals", label: "intervals (JSON 2D array)", type: "string", placeholder: "[[1,3],[2,6],[8,10],[15,18]]" },
  ],
  validateInput: (input) => {
    const arr = Array.isArray(input.intervals) ? input.intervals : null;
    if (!arr || arr.length === 0) return "Provide at least one [start, end] interval.";
    return null;
  },
  examples: [
    { name: "Standard Merge", inputLabel: "[[1,3],[2,6],[8,10],[15,18]]", input: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] }, expectedOutput: [[1, 6], [8, 10], [15, 18]] },
    { name: "Touching", inputLabel: "[[1,4],[4,5]]", input: { intervals: [[1, 4], [4, 5]] }, expectedOutput: [[1, 5]] },
    { name: "Nested", inputLabel: "[[1,10],[2,3],[4,8]]", input: { intervals: [[1, 10], [2, 3], [4, 8]] }, expectedOutput: [[1, 10]] },
  ],
  approaches: [
    {
      id: "sort-merge",
      name: "Sort + Greedy Merge",
      isOptimal: true,
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(n)",
      intuition: ["Sort by start, then sweep once merging overlapping neighbors."],
      steps: ["Sort intervals by start.", "Initialize empty res.", "For each interval, append if disjoint or extend end if overlapping."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "iv", "overlap?", "res"],
      simulate: (input) => {
        const raw = Array.isArray(input.intervals) ? input.intervals : [[1, 3], [2, 6], [8, 10], [15, 18]];
        const sorted = raw.map((x) => [Number(x[0]), Number(x[1])] as [number, number]).sort((a, b) => a[0] - b[0]);
        const sb = new StepBuilder();
        const res: [number, number][] = [];
        const domain: [number, number] = [
          Math.min(...sorted.map((x) => x[0])),
          Math.max(...sorted.map((x) => x[1])),
        ];

        sb.add({
          operation: "Sort by start",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { n: sorted.length, resCount: 0 },
          dataStructures: {
            timeline: {
              title: "Sorted Intervals",
              domain,
              bars: sorted.map((iv, idx) => ({ id: `in-${idx}`, start: iv[0], end: iv[1], status: "default" })),
              merged: [],
              formula: "sorted by start",
            },
            ans: [],
          },
          explanation: "Sort all intervals by start coordinate so overlaps sit next to each other.",
          dryRun: { i: "-", iv: "-", "overlap?": "-", res: "[]" },
        });

        for (let i = 0; i < sorted.length; i++) {
          const [s, e] = sorted[i];
          const canAddNew = res.length === 0 || res[res.length - 1][1] < s;
          if (canAddNew) {
            res.push([s, e]);
          } else {
            res[res.length - 1] = [res[res.length - 1][0], Math.max(res[res.length - 1][1], e)];
          }
          sb.add({
            operation: canAddNew ? `Append [${s}, ${e}]` : `Merge into [${res[res.length - 1][0]}, ${res[res.length - 1][1]}]`,
            javaLines: canAddNew ? [6, 7] : [9],
            pythonLines: canAddNew ? [6, 7] : [9],
            variables: { i, start: s, end: e, resCount: res.length },
            pointers: { i },
            dataStructures: {
              timeline: {
                title: "Merge Timeline",
                domain,
                bars: sorted.map((iv, idx) => ({
                  id: `in-${idx}`,
                  start: iv[0],
                  end: iv[1],
                  status: idx === i ? "active" : idx < i ? "merged" : "default",
                })),
                merged: res.map((iv, idx) => ({
                  id: `m-${idx}`,
                  start: iv[0],
                  end: iv[1],
                  status: "merged",
                })),
                formula: canAddNew ? "disjoint → add" : `overlap → max end = ${res[res.length - 1][1]}`,
              },
              ans: res.map((x) => `[${x[0]},${x[1]}]`),
            },
            condition: res.length === 1 && canAddNew ? "res empty" : `${s} <= prevEnd`,
            conditionResult: !canAddNew,
            explanation: canAddNew
              ? `[${s}, ${e}] does not overlap the previous merged interval — append it.`
              : `[${s}, ${e}] overlaps — extend last merged interval to [${res[res.length - 1][0]}, ${res[res.length - 1][1]}].`,
            isIterationBoundary: true,
            dryRun: { i, iv: `[${s},${e}]`, "overlap?": canAddNew ? "No" : "Yes", res: JSON.stringify(res) },
          });
        }

        sb.add({
          operation: "Return Merged",
          javaLines: [12],
          pythonLines: [10],
          variables: { result: res, resCount: res.length },
          dataStructures: {
            timeline: {
              title: "Final Non-Overlapping Intervals",
              domain,
              bars: sorted.map((iv, idx) => ({ id: `in-${idx}`, start: iv[0], end: iv[1], status: "default" })),
              merged: res.map((iv, idx) => ({ id: `m-${idx}`, start: iv[0], end: iv[1], status: "merged" })),
              formula: `${res.length} merged interval(s)`,
            },
            ans: res.map((x) => `[${x[0]},${x[1]}]`),
          },
          explanation: `Done! Merged into ${res.length} non-overlapping interval(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
