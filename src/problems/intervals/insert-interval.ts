import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> res = new ArrayList<>();
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < newInterval[0]) res.add(intervals[i++]);
        while (i < n && intervals[i][0] <= newInterval[1]) {
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        res.add(newInterval);
        while (i < n) res.add(intervals[i++]);
        return res.toArray(new int[0][]);
    }
}`;

const PYTHON = `class Solution:
    def insert(self, intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        i, n = 0, len(intervals)
        while i < n and intervals[i][1] < newInterval[0]:
            res.append(intervals[i]); i += 1
        while i < n and intervals[i][0] <= newInterval[1]:
            newInterval[0] = min(newInterval[0], intervals[i][0])
            newInterval[1] = max(newInterval[1], intervals[i][1])
            i += 1
        res.append(newInterval)
        res.extend(intervals[i:])
        return res`;

export const insertIntervalProblem: ProblemDefinition = {
  id: 57,
  slug: "insert-interval",
  title: "Insert Interval",
  difficulty: "Medium",
  category: "intervals",
  pattern: "Three-Phase Linear Scan",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/insert-interval/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/insert-interval/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0057.Insert%20Interval" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/57/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/insert-new-interval" },
  ],
  explanation: {
    problem: "Insert a new interval into a sorted non-overlapping list of intervals and merge any overlaps.",
    intuition: [
      "Phase 1: copy all intervals strictly before newInterval.",
      "Phase 2: merge every overlapping interval into newInterval using min start and max end.",
      "Phase 3: push the merged newInterval and append all remaining intervals.",
    ],
    whyItWorks: "Because input is already sorted and disjoint, three linear passes insert and merge in O(n) without re-sorting.",
    commonMistake: ["Using < instead of <= in the overlap condition misses touching endpoints."],
    edgeCases: ["Empty list → [newInterval]", "Insert at very beginning or end"],
    followUps: [{ question: "Can binary search help?", answer: "It finds the overlap region in O(log n), though output assembly is still O(n)." }],
    hints: ["Split the scan into: before, overlapping, after."],
  },
  inputFields: [
    { key: "intervals", label: "intervals (JSON 2D array)", type: "string", placeholder: "[[1,3],[6,9]]" },
    { key: "newInterval", label: "newInterval", type: "number-array", placeholder: "2, 5" },
  ],
  validateInput: (input) => {
    const nw = Array.isArray(input.newInterval) ? input.newInterval : null;
    if (!nw || nw.length !== 2) return "newInterval must contain [start, end].";
    return null;
  },
  examples: [
    { name: "Overlap One", inputLabel: "[[1,3],[6,9]] + [2,5]", input: { intervals: [[1, 3], [6, 9]], newInterval: [2, 5] }, expectedOutput: [[1, 5], [6, 9]] },
    { name: "Overlap Many", inputLabel: "[[1,2],[3,5],[6,7],[8,10],[12,16]] + [4,8]", input: { intervals: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], newInterval: [4, 8] }, expectedOutput: [[1, 2], [3, 10], [12, 16]] },
    { name: "No Overlap", inputLabel: "[[1,2],[7,8]] + [4,5]", input: { intervals: [[1, 2], [7, 8]], newInterval: [4, 5] }, expectedOutput: [[1, 2], [4, 5], [7, 8]] },
  ],
  approaches: [
    {
      id: "three-phase",
      name: "Three-Phase Scan",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Handle intervals before, overlapping, and after newInterval cleanly."],
      steps: ["Copy strictly before.", "Merge overlaps into newInterval.", "Append merged newInterval and remaining intervals."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["phase", "i", "newInterval", "res"],
      simulate: (input) => {
        const intervals = (Array.isArray(input.intervals) ? input.intervals : [[1, 3], [6, 9]]).map(
          (x) => [Number(x[0]), Number(x[1])] as [number, number]
        );
        const rawNew = Array.isArray(input.newInterval) ? input.newInterval : [2, 5];
        let cur: [number, number] = [Number(rawNew[0]), Number(rawNew[1])];
        const sb = new StepBuilder();
        const res: [number, number][] = [];
        const all = [...intervals, cur];
        const domain: [number, number] = [
          Math.min(...all.map((x) => x[0])),
          Math.max(...all.map((x) => x[1])),
        ];

        const makeBars = (activeIdx: number) => [
          ...intervals.map((iv, idx) => ({
            id: `iv-${idx}`,
            start: iv[0],
            end: iv[1],
            status: (idx === activeIdx ? "active" : idx < activeIdx ? "merged" : "default") as "active" | "merged" | "default",
          })),
          { id: "new-iv", start: cur[0], end: cur[1], label: `new [${cur[0]},${cur[1]}]`, status: "new" as const },
        ];

        sb.add({
          operation: "Initialize",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { i: 0, n: intervals.length, newStart: cur[0], newEnd: cur[1] },
          pointers: { i: 0 },
          dataStructures: { timeline: { title: "Insert Interval Timeline", domain, bars: makeBars(-1), merged: [], formula: `new = [${cur[0]}, ${cur[1]}]` }, ans: [] },
          explanation: `Insert [${cur[0]}, ${cur[1]}] into ${intervals.length} sorted intervals.`,
          dryRun: { phase: "init", i: 0, newInterval: `[${cur[0]},${cur[1]}]`, res: "[]" },
        });

        let i = 0;
        const n = intervals.length;
        while (i < n && intervals[i][1] < cur[0]) {
          res.push([...intervals[i]] as [number, number]);
          sb.add({
            operation: `Before: keep [${intervals[i][0]}, ${intervals[i][1]}]`,
            javaLines: [5],
            pythonLines: [5, 6],
            variables: { i, newStart: cur[0], newEnd: cur[1], resCount: res.length },
            pointers: { i },
            dataStructures: {
              timeline: {
                title: "Phase 1: Strictly Before",
                domain,
                bars: makeBars(i),
                merged: res.map((iv, idx) => ({ id: `m-${idx}`, start: iv[0], end: iv[1], status: "merged" })),
                formula: `${intervals[i][1]} < ${cur[0]}`,
              },
              ans: res.map((x) => `[${x[0]},${x[1]}]`),
            },
            explanation: `[${intervals[i][0]}, ${intervals[i][1]}] ends before newInterval starts — copy directly.`,
            dryRun: { phase: "before", i, newInterval: `[${cur[0]},${cur[1]}]`, res: JSON.stringify(res) },
          });
          i++;
        }

        while (i < n && intervals[i][0] <= cur[1]) {
          const prev = [...cur];
          cur = [Math.min(cur[0], intervals[i][0]), Math.max(cur[1], intervals[i][1])];
          sb.add({
            operation: `Merge [${intervals[i][0]}, ${intervals[i][1]}]`,
            javaLines: [6, 7, 8, 9],
            pythonLines: [7, 8, 9, 10],
            variables: { i, newStart: cur[0], newEnd: cur[1], resCount: res.length },
            pointers: { i },
            dataStructures: {
              timeline: {
                title: "Phase 2: Merge Overlaps",
                domain,
                bars: makeBars(i),
                merged: res.map((iv, idx) => ({ id: `m-${idx}`, start: iv[0], end: iv[1], status: "merged" })),
                formula: `[${prev[0]},${prev[1]}] ∪ [${intervals[i][0]},${intervals[i][1]}] = [${cur[0]},${cur[1]}]`,
              },
              ans: res.map((x) => `[${x[0]},${x[1]}]`),
            },
            explanation: `Overlap detected — expand newInterval to [${cur[0]}, ${cur[1]}].`,
            isIterationBoundary: true,
            dryRun: { phase: "merge", i, newInterval: `[${cur[0]},${cur[1]}]`, res: JSON.stringify(res) },
          });
          i++;
        }

        res.push([...cur] as [number, number]);
        sb.add({
          operation: `Add [${cur[0]}, ${cur[1]}]`,
          javaLines: [11],
          pythonLines: [11],
          variables: { i, resCount: res.length },
          pointers: { i },
          dataStructures: {
            timeline: {
              title: "Insert Merged Interval",
              domain,
              bars: makeBars(-1),
              merged: res.map((iv, idx) => ({ id: `m-${idx}`, start: iv[0], end: iv[1], status: idx === res.length - 1 ? "new" : "merged" })),
              formula: `push [${cur[0]}, ${cur[1]}]`,
            },
            ans: res.map((x) => `[${x[0]},${x[1]}]`),
          },
          explanation: `Insert the merged interval [${cur[0]}, ${cur[1]}] into output.`,
          dryRun: { phase: "push", i, newInterval: `[${cur[0]},${cur[1]}]`, res: JSON.stringify(res) },
        });

        while (i < n) {
          res.push([...intervals[i]] as [number, number]);
          i++;
        }

        sb.add({
          operation: "Return Result",
          javaLines: [12, 13],
          pythonLines: [12, 13],
          variables: { result: res, resCount: res.length },
          dataStructures: {
            timeline: {
              title: "Final Intervals",
              domain,
              bars: makeBars(-1),
              merged: res.map((iv, idx) => ({ id: `m-${idx}`, start: iv[0], end: iv[1], status: "merged" })),
              formula: `${res.length} intervals`,
            },
            ans: res.map((x) => `[${x[0]},${x[1]}]`),
          },
          explanation: `Finished! Final intervals: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
