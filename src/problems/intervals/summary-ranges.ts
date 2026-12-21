import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<String> summaryRanges(int[] nums) {
        List<String> res = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            int start = nums[i];
            while (i + 1 < nums.length && nums[i + 1] == nums[i] + 1) i++;
            res.add(start == nums[i] ? String.valueOf(start) : start + "->" + nums[i]);
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def summaryRanges(self, nums: list[int]) -> list[str]:
        res: list[str] = []
        i = 0
        while i < len(nums):
            start = nums[i]
            while i + 1 < len(nums) and nums[i + 1] == nums[i] + 1:
                i += 1
            res.append(str(start) if start == nums[i] else f"{start}->{nums[i]}")
            i += 1
        return res`;

export const summaryRangesProblem: ProblemDefinition = {
  id: 228,
  slug: "summary-ranges",
  title: "Summary Ranges",
  difficulty: "Easy",
  category: "intervals",
  pattern: "Single-Pass Range Grouping",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/summary-ranges/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/summary-ranges/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0228.Summary%20Ranges" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/228/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/summary-ranges" },
  ],
  explanation: {
    problem: "Given a sorted unique integer array, return the smallest list of strings covering all consecutive ranges.",
    intuition: [
      "Remember start = nums[i] at the beginning of each run.",
      "Advance i while the next value is exactly nums[i] + 1.",
      "Emit 'a' for a single number or 'a->b' for a range.",
    ],
    whyItWorks: "A single linear sweep captures every maximal consecutive block.",
    commonMistake: ["Using nums[i+1] - nums[i] == 1 can overflow with large integers; compare nums[i+1] == nums[i] + 1."],
    edgeCases: ["Empty array → []", "Single element → ['x']"],
    followUps: [{ question: "What if duplicates are present?", answer: "Skip duplicate values or deduplicate before grouping." }],
    hints: ["Use an inner while loop to stretch each range as far as possible."],
  },
  inputFields: [{ key: "nums", label: "nums (sorted unique)", type: "number-array", placeholder: "0, 1, 2, 4, 5, 7" }],
  validateInput: (input) => {
    if (!Array.isArray(input.nums)) return "Provide a sorted array of integers.";
    return null;
  },
  examples: [
    { name: "Standard", inputLabel: "[0,1,2,4,5,7]", input: { nums: [0, 1, 2, 4, 5, 7] }, expectedOutput: ["0->2", "4->5", "7"] },
    { name: "Single", inputLabel: "[5]", input: { nums: [5] }, expectedOutput: ["5"] },
    { name: "All Consecutive", inputLabel: "[1,2,3,4]", input: { nums: [1, 2, 3, 4] }, expectedOutput: ["1->4"] },
  ],
  approaches: [
    {
      id: "range-grouping",
      name: "Linear Range Grouping",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1) extra",
      intuition: ["Group maximal contiguous sequences in one pass."],
      steps: ["Record start.", "Advance while consecutive.", "Format and append range string."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["start", "end", "range"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [0, 1, 2, 4, 5, 7]).map(Number);
        const sb = new StepBuilder();
        const res: string[] = [];
        const mergedBars: { id: string; start: number; end: number; label: string; status: "merged" }[] = [];
        const domain: [number, number] = nums.length > 0 ? [Math.min(...nums), Math.max(...nums)] : [0, 5];

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3, 4],
          variables: { n: nums.length, resCount: 0 },
          dataStructures: {
            array: nums,
            arrayLabel: "nums",
            timeline: { title: "Grouped Ranges on Number Line", domain, bars: [], merged: [], formula: "scan consecutive runs" },
            ans: [],
          },
          explanation: "Start scanning the sorted array to group consecutive runs.",
          dryRun: { start: "-", end: "-", range: "-" },
        });

        let i = 0;
        while (i < nums.length) {
          const startIdx = i;
          const start = nums[i];
          while (i + 1 < nums.length && nums[i + 1] === nums[i] + 1) i++;
          const end = nums[i];
          const label = start === end ? String(start) : `${start}->${end}`;
          res.push(label);
          mergedBars.push({ id: `r-${res.length}`, start, end, label, status: "merged" });

          sb.add({
            operation: `Emit "${label}"`,
            javaLines: [5, 6, 7],
            pythonLines: [6, 7, 8, 9],
            variables: { i, start, end, resCount: res.length },
            pointers: { l: startIdx, r: i },
            dataStructures: {
              array: nums,
              arrayLabel: "nums",
              windowRange: [startIdx, i],
              timeline: {
                title: "Grouped Ranges on Number Line",
                domain,
                bars: [{ id: "cur", start, end, label: `run [${start}..${end}]`, status: "active" }],
                merged: [...mergedBars],
                formula: `emit "${label}"`,
              },
              ans: [...res],
            },
            highlights: Array.from({ length: i - startIdx + 1 }, (_, k) => ({ target: "array", key: startIdx + k, color: "green" as const })),
            explanation: start === end ? `${start} stands alone → emit "${label}".` : `Consecutive run from ${start} to ${end} → emit "${label}".`,
            isIterationBoundary: true,
            dryRun: { start, end, range: label },
          });
          i++;
        }

        sb.add({
          operation: "Return Ranges",
          javaLines: [9],
          pythonLines: [11],
          variables: { result: res, resCount: res.length },
          dataStructures: {
            array: nums,
            arrayLabel: "nums",
            timeline: { title: "Final Summary Ranges", domain, bars: [], merged: [...mergedBars], formula: `${res.length} range(s)` },
            ans: [...res],
          },
          explanation: `Finished! Ranges: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
