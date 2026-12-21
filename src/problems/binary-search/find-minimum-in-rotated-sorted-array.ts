import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int findMin(int[] nums) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] > nums[r]) l = mid + 1;
            else r = mid;
        }
        return nums[l];
    }
}`;

const PYTHON = `class Solution:
    def findMin(self, nums: list[int]) -> int:
        l, r = 0, len(nums) - 1
        while l < r:
            mid = (l + r) // 2
            if nums[mid] > nums[r]: l = mid + 1
            else: r = mid
        return nums[l]`;

export const findMinRotatedProblem: ProblemDefinition = {
  id: 153,
  slug: "find-minimum-in-rotated-sorted-array",
  title: "Find Minimum in Rotated Sorted Array",
  difficulty: "Medium",
  category: "binary-search",
  pattern: "Right-Boundary Binary Search",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0153.Find%20Minimum%20in%20Rotated%20Sorted%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/153/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-minimum-in-rotated-sorted-array" },
  ],
  explanation: {
    problem: "Return the minimum element in a rotated sorted array of distinct elements in O(log n) time.",
    intuition: ["Compare nums[mid] with the right boundary nums[r].", "If nums[mid] > nums[r], the pivot (minimum) is strictly to the right.", "Else mid itself could be the minimum, so set r = mid."],
    whyItWorks: "Every step keeps the unique rotation drop inside [l..r].",
    commonMistake: ["Setting r = mid - 1 discards mid when mid is the minimum."],
    edgeCases: ["Already sorted (no rotation) → nums[0]"],
    followUps: [{ question: "With duplicates?", answer: "When nums[mid] == nums[r], shrink r-- (LeetCode 154)." }],
    hints: ["Compare nums[mid] against nums[r]."],
  },
  inputFields: [{ key: "nums", label: "nums (rotated)", type: "number-array", placeholder: "3, 4, 5, 1, 2" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a non-empty array."),
  examples: [
    { name: "Min 1", inputLabel: "[3,4,5,1,2]", input: { nums: [3, 4, 5, 1, 2] }, expectedOutput: 1 },
    { name: "Sorted", inputLabel: "[11,13,15,17]", input: { nums: [11, 13, 15, 17] }, expectedOutput: 11 },
  ],
  approaches: [
    {
      id: "bs-min",
      name: "Binary Search",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      intuition: ["Compare nums[mid] vs nums[r] to locate the drop."],
      steps: ["Set l = 0, r = n - 1.", "If nums[mid] > nums[r], l = mid + 1; else r = mid.", "Return nums[l]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "mid", "cmp"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [3, 4, 5, 1, 2]).map(Number);
        let l = 0, r = nums.length - 1;
        const sb = new StepBuilder();

        while (l < r) {
          const mid = l + Math.floor((r - l) / 2);
          const gt = nums[mid] > nums[r];
          sb.add({
            operation: gt ? "Pivot is right" : "Keep mid (left)",
            javaLines: gt ? [6] : [7],
            pythonLines: gt ? [6] : [7],
            variables: { l, r, mid, "nums[mid]": nums[mid], "nums[r]": nums[r] },
            pointers: { l, mid, r },
            dataStructures: { array: nums, arrayLabel: "nums", windowRange: [l, r] },
            highlights: [
              { target: "array", key: mid, color: "blue", label: "mid" },
              { target: "array", key: r, color: "yellow", label: "r" },
            ],
            condition: `${nums[mid]} > ${nums[r]}`,
            conditionResult: gt,
            explanation: gt ? `${nums[mid]} > ${nums[r]} — drop lies right, l = ${mid + 1}.` : `${nums[mid]} <= ${nums[r]} — set r = ${mid}.`,
            isIterationBoundary: true,
            dryRun: { l, r, mid, cmp: gt ? ">" : "<=" },
          });
          if (gt) l = mid + 1;
          else r = mid;
        }

        sb.add({
          operation: `Minimum = ${nums[l]}`,
          javaLines: [9],
          pythonLines: [8],
          variables: { result: nums[l], idx: l },
          pointers: { l },
          dataStructures: { array: nums, arrayLabel: "nums" },
          highlights: [{ target: "array", key: l, color: "green", label: "min" }],
          explanation: `Converged at index ${l}: minimum value is ${nums[l]}.`,
          output: nums[l],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
