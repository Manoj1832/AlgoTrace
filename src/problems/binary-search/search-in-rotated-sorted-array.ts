import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] == target) return mid;
            if (nums[l] <= nums[mid]) {
                if (nums[l] <= target && target < nums[mid]) r = mid - 1;
                else l = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[r]) l = mid + 1;
                else r = mid - 1;
            }
        }
        return -1;
    }
}`;

const PYTHON = `class Solution:
    def search(self, nums: list[int], target: int) -> int:
        l, r = 0, len(nums) - 1
        while l <= r:
            mid = (l + r) // 2
            if nums[mid] == target: return mid
            if nums[l] <= nums[mid]:
                if nums[l] <= target < nums[mid]: r = mid - 1
                else: l = mid + 1
            else:
                if nums[mid] < target <= nums[r]: l = mid + 1
                else: r = mid - 1
        return -1`;

export const searchRotatedProblem: ProblemDefinition = {
  id: 33,
  slug: "search-in-rotated-sorted-array",
  title: "Search in Rotated Sorted Array",
  difficulty: "Medium",
  category: "binary-search",
  pattern: "Sorted-Half Binary Search",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0033.Search%20in%20Rotated%20Sorted%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/33/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-target-in-rotated-sorted-array" },
  ],
  explanation: {
    problem: "Search for target in a rotated sorted array with distinct integers in O(log n) time. Return its index or -1.",
    intuition: ["At every mid, at least one half ([l..mid] or [mid..r]) is strictly sorted.", "Check if target falls inside the sorted half.", "Discard the other half immediately."],
    whyItWorks: "Checking membership in the guaranteed sorted half preserves binary search's halving invariant.",
    commonMistake: ["Using nums[l] < nums[mid] instead of <= fails when l == mid (2-element subarray)."],
    edgeCases: ["Not rotated", "Target missing → -1"],
    followUps: [{ question: "What if duplicates exist?", answer: "When nums[l] == nums[mid] == nums[r], shrink l++ and r-- (LeetCode 81)." }],
    hints: ["Determine which half is sorted first."],
  },
  inputFields: [
    { key: "nums", label: "nums (rotated sorted)", type: "number-array", placeholder: "4, 5, 6, 7, 0, 1, 2" },
    { key: "target", label: "target", type: "number", placeholder: "0" },
  ],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a non-empty array."),
  examples: [
    { name: "Found (0)", inputLabel: "[4,5,6,7,0,1,2], target=0", input: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 }, expectedOutput: 4 },
    { name: "Missing (3)", inputLabel: "[4,5,6,7,0,1,2], target=3", input: { nums: [4, 5, 6, 7, 0, 1, 2], target: 3 }, expectedOutput: -1 },
  ],
  approaches: [
    {
      id: "sorted-half-bs",
      name: "Sorted-Half BS",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      intuition: ["Identify the sorted half and test whether target lies inside it."],
      steps: ["Compute mid.", "Return if nums[mid] == target.", "If left half sorted, test target in [l..mid).", "Else test target in (mid..r]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "mid", "sortedHalf"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [4, 5, 6, 7, 0, 1, 2]).map(Number);
        const target = Number(input.target ?? 0);
        let l = 0, r = nums.length - 1;
        const sb = new StepBuilder();

        while (l <= r) {
          const mid = l + Math.floor((r - l) / 2);
          if (nums[mid] === target) {
            sb.add({
              operation: `Found at index ${mid}`,
              javaLines: [6],
              pythonLines: [6],
              variables: { l, r, mid, target, result: mid },
              pointers: { l, mid, r },
              dataStructures: { array: nums, arrayLabel: "nums", windowRange: [l, r] },
              highlights: [{ target: "array", key: mid, color: "green", label: "hit" }],
              explanation: `nums[${mid}] == ${target} — return ${mid}.`,
              output: mid,
              isOutputStep: true,
              dryRun: { l, r, mid, sortedHalf: "hit" },
            });
            return sb.build();
          }
          const leftSorted = nums[l] <= nums[mid];
          const goLeft = leftSorted ? nums[l] <= target && target < nums[mid] : !(nums[mid] < target && target <= nums[r]);
          sb.add({
            operation: leftSorted ? "Left half sorted" : "Right half sorted",
            javaLines: leftSorted ? [7, goLeft ? 8 : 9] : [11, goLeft ? 12 : 11],
            pythonLines: leftSorted ? [7, goLeft ? 8 : 9] : [11, goLeft ? 12 : 11],
            variables: { l, r, mid, target, leftSorted },
            pointers: { l, mid, r },
            dataStructures: { array: nums, arrayLabel: "nums", windowRange: [l, r] },
            highlights: [{ target: "array", key: mid, color: "blue", label: "mid" }],
            explanation: `${leftSorted ? "Left" : "Right"} half sorted → target lies ${goLeft ? "left" : "right"}.`,
            isIterationBoundary: true,
            dryRun: { l, r, mid, sortedHalf: leftSorted ? "left" : "right" },
          });
          if (goLeft) r = mid - 1;
          else l = mid + 1;
        }

        sb.add({
          operation: "Not found → -1",
          javaLines: [15],
          pythonLines: [13],
          variables: { target, result: -1 },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: `Target ${target} not present — return -1.`,
          output: -1,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
