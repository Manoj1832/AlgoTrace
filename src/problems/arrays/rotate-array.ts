import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
    }

    private void reverse(int[] nums, int l, int r) {
        while (l < r) {
            int tmp = nums[l];
            nums[l] = nums[r];
            nums[r] = tmp;
            l++;
            r--;
        }
    }
}`;

const PYTHON = `class Solution:
    def rotate(self, nums: list[int], k: int) -> None:
        n = len(nums)
        k %= n
        self.reverse(nums, 0, n - 1)
        self.reverse(nums, 0, k - 1)
        self.reverse(nums, k, n - 1)

    def reverse(self, nums: list[int], l: int, r: int) -> None:
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1`;

export const rotateArrayProblem: ProblemDefinition = {
  id: 189,
  slug: "rotate-array",
  title: "Rotate Array",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Three-Step Array Reversal",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/rotate-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/rotate-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0189.Rotate%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/189/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/rotate-array" },
  ],
  explanation: {
    problem:
      "Rotate an integer array nums to the right by k steps in-place using O(1) extra space.",
    intuition: [
      "Take k = k % n so rotating by a multiple of n does no extra work.",
      "Reverse the entire array so the last k elements jump to the front (in reversed order).",
      "Reverse the first k elements, then reverse the remaining n - k elements to restore order.",
    ],
    whyItWorks:
      "Double-reversing each segment puts every element at index (i + k) % n with zero extra array allocation.",
    commonMistake: [
      "Forgetting k %= n when k > nums.length, causing IndexOutOfBounds.",
    ],
    edgeCases: [
      "k = 0 or k is a multiple of n",
      "k > n (e.g., n = 3, k = 5 → effective k = 2)",
      "Single element array",
    ],
    followUps: [
      {
        question: "How would you rotate LEFT by k steps instead?",
        answer: "Reverse [0, k-1], reverse [k, n-1], then reverse [0, n-1].",
      },
      {
        question: "Is there another O(1) space method?",
        answer: "Cyclic replacements, moving elements directly to (i + k) % n in gcd(n, k) cycles.",
      },
    ],
    hints: [
      "Always reduce k modulo nums.length first.",
      "Try reversing the entire array and look at where the last k elements land.",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums", type: "number-array", placeholder: "[1, 2, 3, 4, 5, 6, 7]" },
    { key: "k", label: "k (right rotations)", type: "number", placeholder: "3" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    const k = Number(input.k);
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 element.";
    if (k < 0) return "k must be non-negative.";
    if (nums.length > 14) return "Keep length <= 14.";
    return null;
  },
  examples: [
    { name: "Rotate by 3", inputLabel: "nums=[1..7], k=3", input: { nums: [1, 2, 3, 4, 5, 6, 7], k: 3 }, expectedOutput: [5, 6, 7, 1, 2, 3, 4] },
    { name: "k > n", inputLabel: "nums=[1,2,3], k=5", input: { nums: [1, 2, 3], k: 5 }, expectedOutput: [2, 3, 1] },
    { name: "k = 0", inputLabel: "nums=[1,2,3], k=0", input: { nums: [1, 2, 3], k: 0 }, expectedOutput: [1, 2, 3] },
  ],
  approaches: [
    {
      id: "reversal",
      name: "Three Reversals",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Normalize k = k % n.",
        "Reverse entire array, then first k, then remaining n - k.",
      ],
      steps: [
        "Compute k = k % n.",
        "Reverse nums[0 .. n-1].",
        "Reverse nums[0 .. k-1].",
        "Reverse nums[k .. n-1].",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["phase", "l", "r", "nums"],
      simulate: (input) => {
        const nums = [...((input.nums as number[]) ?? [])];
        const n = nums.length;
        const k = Number(input.k ?? 0) % n;
        const sb = new StepBuilder();

        sb.add({
          operation: "Normalize k",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { n, k },
          dataStructures: { array: [...nums], arrayLabel: "nums" },
          explanation: `Effective rotation k = ${input.k} % ${n} = ${k}.`,
          dryRun: { phase: "init", l: "-", r: "-", nums: JSON.stringify(nums) },
        });

        const doReverse = (phase: string, lStart: number, rStart: number, jLine: number, pLine: number) => {
          let l = lStart;
          let r = rStart;
          if (l >= r) return;
          sb.add({
            operation: `Start ${phase}`,
            javaLines: [jLine],
            pythonLines: [pLine],
            variables: { phase, l, r },
            pointers: { l, r },
            dataStructures: { array: [...nums], windowRange: [l, r], arrayLabel: "nums" },
            explanation: `Reverse subarray [${l}..${r}].`,
            isIterationBoundary: true,
            dryRun: { phase, l, r, nums: JSON.stringify(nums) },
          });
          while (l < r) {
            const tmp = nums[l];
            nums[l] = nums[r];
            nums[r] = tmp;
            sb.add({
              operation: `Swap [${l}] ↔ [${r}]`,
              javaLines: [12, 13, 14],
              pythonLines: [11],
              variables: { l, r, swapped: `${nums[r]} ↔ ${nums[l]}` },
              pointers: { l, r },
              dataStructures: { array: [...nums], windowRange: [lStart, rStart], arrayLabel: "nums" },
              highlights: [
                { target: "array", key: l, color: "orange", label: "swap" },
                { target: "array", key: r, color: "orange", label: "swap" },
              ],
              explanation: `Swap nums[${l}] and nums[${r}].`,
              dryRun: { phase, l, r, nums: JSON.stringify(nums) },
            });
            l++;
            r--;
          }
        };

        doReverse("Full Reverse", 0, n - 1, 5, 5);
        doReverse("First k Reverse", 0, k - 1, 6, 6);
        doReverse("Tail Reverse", k, n - 1, 7, 7);

        sb.add({
          operation: "Rotation Complete",
          javaLines: [7],
          pythonLines: [7],
          variables: { result: [...nums] },
          dataStructures: { array: [...nums], arrayLabel: "nums (rotated)" },
          highlights: nums.map((_, idx) => ({ target: "array", key: idx, color: "green" })),
          explanation: `Rotated right by ${k}: [${nums.join(", ")}].`,
          output: [...nums],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
