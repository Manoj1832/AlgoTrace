import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[] searchRange(int[] nums, int target) {
        return new int[] { lowerBound(nums, target), lowerBound(nums, target + 1) - 1 };
    }
    private int lowerBound(int[] nums, int t) {
        int l = 0, r = nums.length;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] >= t) r = mid;
            else l = mid + 1;
        }
        return l;
    }
}`;

const PYTHON = `class Solution:
    def searchRange(self, nums: list[int], target: int) -> list[int]:
        def lb(t: int) -> int:
            l, r = 0, len(nums)
            while l < r:
                mid = (l + r) // 2
                if nums[mid] >= t: r = mid
                else: l = mid + 1
            return l
        first = lb(target)
        if first == len(nums) or nums[first] != target:
            return [-1, -1]
        return [first, lb(target + 1) - 1]`;

export const searchRangeProblem: ProblemDefinition = {
  id: 34,
  slug: "find-first-and-last-position-of-element-in-sorted-array",
  title: "Find First and Last Position of Element in Sorted Array",
  difficulty: "Medium",
  category: "binary-search",
  pattern: "Two Lower-Bound Searches",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0034.Find%20First%20and%20Last%20Position%20of%20Element%20in%20Sorted%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/34/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-first-and-last-position-of-element-in-sorted-array" },
  ],
  explanation: {
    problem: "Find the starting and ending indices of target in a sorted array in O(log n) time, or [-1, -1] if missing.",
    intuition: ["Use lowerBound(target) to locate the first index >= target.", "Use lowerBound(target + 1) - 1 to locate the last occurrence.", "Verify nums[first] == target before returning."],
    whyItWorks: "Reusing one half-open lowerBound helper eliminates off-by-one bugs.",
    commonMistake: ["Linearly scanning from one hit degrades worst-case time to O(n)."],
    edgeCases: ["Empty array → [-1, -1]", "Target absent → [-1, -1]"],
    followUps: [{ question: "Count occurrences of target?", answer: "Return last - first + 1 when present." }],
    hints: ["Find first index >= target and first index > target."],
  },
  inputFields: [
    { key: "nums", label: "nums (sorted)", type: "number-array", placeholder: "5, 7, 7, 8, 8, 10" },
    { key: "target", label: "target", type: "number", placeholder: "8" },
  ],
  validateInput: (input) => (Array.isArray(input.nums) ? null : "Provide a sorted array."),
  examples: [
    { name: "Found [3,4]", inputLabel: "[5,7,7,8,8,10], target=8", input: { nums: [5, 7, 7, 8, 8, 10], target: 8 }, expectedOutput: [3, 4] },
    { name: "Missing", inputLabel: "[5,7,7,8,8,10], target=6", input: { nums: [5, 7, 7, 8, 8, 10], target: 6 }, expectedOutput: [-1, -1] },
  ],
  approaches: [
    {
      id: "lower-bound",
      name: "Lower-Bound × 2",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      intuition: ["Find first >= target and last <= target."],
      steps: ["Run lowerBound(target).", "If out of bounds or not equal, return [-1, -1].", "Return [first, lowerBound(target + 1) - 1]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["search", "l", "r", "mid"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [5, 7, 7, 8, 8, 10]).map(Number);
        const target = Number(input.target ?? 8);
        const sb = new StepBuilder();

        const runLB = (t: number, label: string) => {
          let l = 0, r = nums.length;
          while (l < r) {
            const mid = l + Math.floor((r - l) / 2);
            const ge = nums[mid] >= t;
            sb.add({
              operation: `${label}: mid=${mid}`,
              javaLines: ge ? [9] : [10],
              pythonLines: ge ? [7] : [8],
              variables: { t, l, r, mid, val: nums[mid] },
              pointers: { l, mid, r: Math.max(0, r - 1) },
              dataStructures: { array: nums, arrayLabel: label, windowRange: [l, Math.max(l, r - 1)] },
              highlights: [{ target: "array", key: mid, color: "blue", label: String(nums[mid]) }],
              explanation: `${label} (${t}): nums[${mid}]=${nums[mid]} ${ge ? ">=" : "<"} ${t}.`,
              isIterationBoundary: true,
              dryRun: { search: label, l, r, mid },
            });
            if (ge) r = mid;
            else l = mid + 1;
          }
          return l;
        };

        const first = runLB(target, "first");
        const found = first < nums.length && nums[first] === target;
        const result = found ? [first, runLB(target + 1, "end") - 1] : [-1, -1];
        sb.add({
          operation: `Return [${result[0]}, ${result[1]}]`,
          javaLines: [3],
          pythonLines: [found ? 13 : 12],
          variables: { result },
          dataStructures: { array: nums, arrayLabel: "nums", ans: result },
          highlights: found
            ? [
                { target: "array", key: result[0], color: "green", label: "first" },
                { target: "array", key: result[1], color: "green", label: "last" },
              ]
            : [],
          explanation: found ? `Target ${target} spans indices [${result[0]}, ${result[1]}].` : `Target ${target} absent — return [-1, -1].`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
