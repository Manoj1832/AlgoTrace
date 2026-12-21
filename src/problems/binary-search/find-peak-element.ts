import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int findPeakElement(int[] nums) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] < nums[mid + 1]) l = mid + 1;
            else r = mid;
        }
        return l;
    }
}`;

const PYTHON = `class Solution:
    def findPeakElement(self, nums: list[int]) -> int:
        l, r = 0, len(nums) - 1
        while l < r:
            mid = (l + r) // 2
            if nums[mid] < nums[mid + 1]: l = mid + 1
            else: r = mid
        return l`;

export const findPeakElementProblem: ProblemDefinition = {
  id: 162,
  slug: "find-peak-element",
  title: "Find Peak Element",
  difficulty: "Medium",
  category: "binary-search",
  pattern: "Slope Binary Search",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/find-peak-element/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-peak-element/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0162.Find%20Peak%20Element" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/162/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-peak-element" },
  ],
  explanation: {
    problem: "Find any peak element index where nums[i] is strictly greater than its neighbors, in O(log n) time.",
    intuition: ["Compare nums[mid] with its right neighbor nums[mid + 1].", "If rising (nums[mid] < nums[mid + 1]), a peak must exist on the right.", "Otherwise a peak exists at mid or on the left."],
    whyItWorks: "Moving uphill guarantees reaching a peak because boundaries outside the array are treated as -∞.",
    commonMistake: ["Setting r = mid - 1 can skip mid when mid itself is the peak."],
    edgeCases: ["Single element → 0", "Strictly increasing → last index"],
    followUps: [{ question: "Can there be multiple valid answers?", answer: "Yes, any peak index is accepted." }],
    hints: ["Follow the upward slope: if nums[mid] < nums[mid+1], go right."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "1, 2, 3, 1" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Enter at least one number."),
  examples: [
    { name: "Peak at 2", inputLabel: "[1,2,3,1]", input: { nums: [1, 2, 3, 1] }, expectedOutput: 2 },
    { name: "Peak at 5", inputLabel: "[1,2,1,3,5,6,4]", input: { nums: [1, 2, 1, 3, 5, 6, 4] }, expectedOutput: 5 },
  ],
  approaches: [
    {
      id: "slope-bs",
      name: "Slope Binary Search",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      intuition: ["Binary search toward the rising neighbor."],
      steps: ["Set l = 0, r = n - 1.", "Compare nums[mid] and nums[mid + 1].", "Move l = mid + 1 if rising, else r = mid."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "mid", "slope"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [1, 2, 3, 1]).map(Number);
        let l = 0, r = nums.length - 1;
        const sb = new StepBuilder();

        while (l < r) {
          const mid = l + Math.floor((r - l) / 2);
          const rising = nums[mid] < nums[mid + 1];
          sb.add({
            operation: rising ? "Rising slope → right" : "Falling slope → left",
            javaLines: rising ? [5, 6] : [5, 7],
            pythonLines: rising ? [5, 6] : [5, 7],
            variables: { l, r, mid, "nums[mid]": nums[mid], "nums[mid+1]": nums[mid + 1] },
            pointers: { l, mid, r },
            dataStructures: { array: nums, arrayLabel: "nums", windowRange: [l, r] },
            highlights: [
              { target: "array", key: mid, color: "blue", label: "mid" },
              { target: "array", key: mid + 1, color: "yellow", label: "mid+1" },
            ],
            condition: `${nums[mid]} < ${nums[mid + 1]}`,
            conditionResult: rising,
            explanation: rising ? `${nums[mid]} < ${nums[mid + 1]} — peak lies right (l = ${mid + 1}).` : `${nums[mid]} >= ${nums[mid + 1]} — keep mid (r = ${mid}).`,
            isIterationBoundary: true,
            dryRun: { l, r, mid, slope: rising ? "↑ right" : "↓ left" },
          });
          if (rising) l = mid + 1;
          else r = mid;
        }

        sb.add({
          operation: `Peak at index ${l}`,
          javaLines: [9],
          pythonLines: [8],
          variables: { result: l, peakVal: nums[l] },
          pointers: { l },
          dataStructures: { array: nums, arrayLabel: "nums" },
          highlights: [{ target: "array", key: l, color: "green", label: "peak" }],
          explanation: `Peak found at index ${l} with value ${nums[l]}.`,
          output: l,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
