import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (!set.contains(x - 1)) {
                int len = 1;
                while (set.contains(x + len)) len++;
                best = Math.max(best, len);
            }
        }
        return best;
    }
}`;

const PYTHON = `class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        s = set(nums)
        best = 0
        for x in s:
            if x - 1 not in s:
                length = 1
                while x + length in s:
                    length += 1
                best = max(best, length)
        return best`;

export const longestConsecutiveProblem: ProblemDefinition = {
  id: 128,
  slug: "longest-consecutive-sequence",
  title: "Longest Consecutive Sequence",
  difficulty: "Medium",
  category: "hashmap",
  pattern: "Sequence Start HashSet",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/longest-consecutive-sequence/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-consecutive-sequence/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0128.Longest%20Consecutive%20Sequence" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/128/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-consecutive-sequence" },
  ],
  explanation: {
    problem: "Given an unsorted integer array, return the length of the longest consecutive elements sequence in O(n) time.",
    intuition: ["Put all numbers into a HashSet for O(1) lookup.", "Only start counting from x if x - 1 is NOT in the set (sequence start).", "Expand x, x+1, x+2, ... and track the maximum length."],
    whyItWorks: "Each number is visited at most twice (once in outer loop, once in inner streak expansion), ensuring O(n) total time.",
    commonMistake: ["Iterating over nums instead of the deduplicated set repeats work on duplicate starts."],
    edgeCases: ["Empty array → 0", "Duplicates do not extend streak length"],
    followUps: [{ question: "Why not sort first?", answer: "Sorting takes O(n log n), violating the O(n) requirement." }],
    hints: ["Check whether x - 1 exists before expanding a run."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "100, 4, 200, 1, 3, 2" }],
  validateInput: (input) => (Array.isArray(input.nums) ? null : "Provide an array of integers."),
  examples: [
    { name: "Standard", inputLabel: "[100,4,200,1,3,2]", input: { nums: [100, 4, 200, 1, 3, 2] }, expectedOutput: 4 },
    { name: "Empty", inputLabel: "[]", input: { nums: [] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "hashset-starts",
      name: "HashSet Sequence Starts",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Only expand from numbers with no predecessor in the set."],
      steps: ["Build HashSet of nums.", "For each x without x - 1, count streak length.", "Track max streak."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["x", "start?", "streak", "best"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [100, 4, 200, 1, 3, 2]).map(Number);
        const set = new Set(nums);
        const unique = Array.from(set);
        const mapObj: Record<string, string> = {};
        unique.forEach((v) => { mapObj[String(v)] = "in set"; });
        const sb = new StepBuilder();
        let best = 0;

        sb.add({
          operation: "Build HashSet",
          javaLines: [3, 4, 5],
          pythonLines: [3, 4],
          variables: { size: set.size, best: 0 },
          dataStructures: { array: nums, arrayLabel: "nums", map: { ...mapObj }, mapTitle: "HashSet" },
          explanation: `Inserted ${set.size} unique value(s) into the HashSet.`,
          dryRun: { x: "-", "start?": "-", streak: 0, best: 0 },
        });

        for (let i = 0; i < unique.length; i++) {
          const x = unique[i];
          const isStart = !set.has(x - 1);
          if (!isStart) {
            sb.add({
              operation: `Skip ${x} (${x - 1} exists)`,
              javaLines: [7],
              pythonLines: [6],
              variables: { x, best },
              dataStructures: { array: nums, arrayLabel: "nums", map: { ...mapObj }, mapTitle: "HashSet" },
              explanation: `${x - 1} is in the set, so ${x} is not a sequence start — skip.`,
              dryRun: { x, "start?": "no", streak: "-", best },
            });
            continue;
          }
          let len = 1;
          while (set.has(x + len)) len++;
          best = Math.max(best, len);
          sb.add({
            operation: `Run from ${x}: length ${len}`,
            javaLines: [8, 9, 10],
            pythonLines: [7, 8, 9, 10],
            variables: { x, len, best },
            dataStructures: { array: nums, arrayLabel: "nums", map: { ...mapObj }, mapTitle: "HashSet" },
            explanation: `Start at ${x}: expands to ${x + len - 1} (length ${len}). best = ${best}.`,
            isIterationBoundary: true,
            dryRun: { x, "start?": "YES", streak: len, best },
          });
        }

        sb.add({
          operation: "Return best",
          javaLines: [13],
          pythonLines: [11],
          variables: { result: best },
          dataStructures: { array: nums, arrayLabel: "nums", map: { ...mapObj }, mapTitle: "HashSet" },
          explanation: `Longest consecutive sequence length is ${best}.`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
