import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int hIndex(int[] citations) {
        int n = citations.length;
        int[] buckets = new int[n + 1];
        for (int c : citations) {
            buckets[Math.min(c, n)]++;
        }
        int papers = 0;
        for (int h = n; h >= 0; h--) {
            papers += buckets[h];
            if (papers >= h) {
                return h;
            }
        }
        return 0;
    }
}`;

const PYTHON = `class Solution:
    def hIndex(self, citations: list[int]) -> int:
        n = len(citations)
        buckets = [0] * (n + 1)
        for c in citations:
            buckets[min(c, n)] += 1
        papers = 0
        for h in range(n, -1, -1):
            papers += buckets[h]
            if papers >= h:
                return h
        return 0`;

export const hIndexProblem: ProblemDefinition = {
  id: 274,
  slug: "h-index",
  title: "H-Index",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Counting Sort Buckets",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/h-index/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/h-index/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0274.H-Index" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/274/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/h-index" },
  ],
  explanation: {
    problem:
      "Given an array citations where citations[i] is the number of citations for paper i, return the researcher's h-index: the maximum h such that at least h papers have at least h citations.",
    intuition: [
      "The h-index can never exceed n (total number of papers).",
      "Use counting buckets of size n + 1, capping any citation count > n into bucket n.",
      "Sweep h from n down to 0, summing papers; the first h with papers >= h is the answer.",
    ],
    whyItWorks:
      "Bucket sorting avoids O(n log n) comparison sorting and runs in linear O(n) time.",
    commonMistake: [
      "Forgetting to cap citations at n (causes out-of-bounds on buckets[c]).",
      "Sweeping upward instead of downward (misses the maximum h).",
    ],
    edgeCases: [
      "All zeros → return 0",
      "Single paper with 100 citations → return 1",
      "Citations already sorted",
    ],
    followUps: [
      {
        question: "What if citations is already sorted?",
        answer: "Binary search for the h-index in O(log n) time (LeetCode 275).",
      },
      {
        question: "What is the space vs time tradeoff vs sorting?",
        answer: "Sorting takes O(n log n) time / O(1) space; buckets take O(n) time / O(n) space.",
      },
    ],
    hints: [
      "Can the h-index ever be larger than the number of papers?",
      "Count how many papers have 0, 1, ..., n+ citations.",
    ],
  },
  inputFields: [
    { key: "citations", label: "citations", type: "number-array", placeholder: "[3, 0, 6, 1, 5]" },
  ],
  validateInput: (input) => {
    const c = input.citations as number[];
    if (!Array.isArray(c) || c.length === 0) return "Enter at least 1 paper.";
    if (c.some((v) => v < 0)) return "Citations must be >= 0.";
    if (c.length > 14) return "Keep length <= 14.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "[3,0,6,1,5]", input: { citations: [3, 0, 6, 1, 5] }, expectedOutput: 3 },
    { name: "All Zeros", inputLabel: "[0,0,0]", input: { citations: [0, 0, 0] }, expectedOutput: 0 },
    { name: "Single High", inputLabel: "[100]", input: { citations: [100] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "bucket-sort",
      name: "Counting Buckets",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: [
        "Cap each citation at n and count frequencies in buckets.",
        "Walk h downward from n until cumulative papers >= h.",
      ],
      steps: [
        "Create buckets[0..n] initialized to 0.",
        "For each citation c, increment buckets[min(c, n)].",
        "Set papers = 0 and loop h from n down to 0.",
        "Add buckets[h] to papers; if papers >= h, return h.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["h", "buckets[h]", "papers", "papers>=h?"],
      simulate: (input) => {
        const citations = (input.citations as number[]) ?? [];
        const n = citations.length;
        const buckets = Array(n + 1).fill(0);
        const sb = new StepBuilder();

        for (const c of citations) {
          buckets[Math.min(c, n)]++;
        }

        sb.add({
          operation: "Fill Counting Buckets",
          javaLines: [4, 5, 6],
          pythonLines: [4, 5, 6],
          variables: { n, citations },
          dataStructures: { array: [...buckets], arrayLabel: "buckets (citations capped at n)" },
          explanation: `Counted ${n} papers into buckets[0..${n}] (values > ${n} placed in bucket ${n}).`,
          dryRun: { h: "-", "buckets[h]": "-", papers: 0, "papers>=h?": "init" },
        });

        let papers = 0;
        for (let h = n; h >= 0; h--) {
          papers += buckets[h];
          const found = papers >= h;
          sb.add({
            operation: found ? `Found H-Index = ${h}` : `Check h = ${h}`,
            javaLines: found ? [9, 10, 11, 12] : [9, 10, 11],
            pythonLines: found ? [8, 9, 10, 11] : [8, 9, 10],
            variables: { h, "buckets[h]": buckets[h], papers },
            pointers: { h },
            dataStructures: { array: [...buckets], arrayLabel: "buckets" },
            highlights: [
              {
                target: "array",
                key: h,
                color: found ? "green" : "yellow",
                label: `p=${papers}`,
              },
            ],
            condition: `${papers} >= ${h}`,
            conditionResult: found,
            explanation: found
              ? `${papers} papers have at least ${h} citations. Return h = ${h}!`
              : `Only ${papers} paper(s) have ≥ ${h} citations. Continue downward.`,
            output: found ? h : undefined,
            isIterationBoundary: true,
            isOutputStep: found,
            dryRun: { h, "buckets[h]": buckets[h], papers, "papers>=h?": found ? "TRUE" : "FALSE" },
          });
          if (found) return sb.build();
        }

        sb.add({
          operation: "Return 0",
          javaLines: [15],
          pythonLines: [12],
          variables: { result: 0 },
          dataStructures: { array: [...buckets], arrayLabel: "buckets" },
          explanation: "Return 0.",
          output: 0,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
