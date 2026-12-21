import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int l = 0, r = numbers.length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) {
                return new int[] { l + 1, r + 1 };
            } else if (sum > target) {
                r--;
            } else {
                l++;
            }
        }
        return new int[] {};
    }
}`;

const PYTHON = `class Solution:
    def twoSum(self, numbers: list[int], target: int) -> list[int]:
        l, r = 0, len(numbers) - 1
        while l < r:
            total = numbers[l] + numbers[r]
            if total == target:
                return [l + 1, r + 1]
            elif total > target:
                r -= 1
            else:
                l += 1
        return []`;

export const twoSumIIProblem: ProblemDefinition = {
  id: 167,
  slug: "two-sum-ii-input-array-is-sorted",
  title: "Two Sum II",
  difficulty: "Medium",
  category: "two-pointers",
  pattern: "Opposite Two Pointers",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0167.Two%20Sum%20II%20-%20Input%20Array%20Is%20Sorted" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/167/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/two-integer-sum-ii" },
  ],
  explanation: {
    problem:
      "Given a 1-indexed sorted array numbers and a target, find two numbers that add up to target and return their 1-based indices [l + 1, r + 1].",
    intuition: [
      "Place l at the start (smallest) and r at the end (largest).",
      "If sum > target, decrease r to make the sum smaller.",
      "If sum < target, increase l to make the sum larger.",
    ],
    whyItWorks:
      "Because the array is sorted, moving r left strictly eliminates values too large to pair with numbers[l], and moving l right eliminates values too small to pair with numbers[r].",
    commonMistake: [
      "Returning 0-based indices [l, r] instead of 1-based [l + 1, r + 1].",
    ],
    edgeCases: [
      "Negative numbers (e.g. [-1, 0], target = -1)",
      "Duplicates summing to target (e.g. [2, 2, 5], target = 4)",
      "Minimum size of 2 elements",
    ],
    followUps: [
      {
        question: "Why is this better than using a HashMap?",
        answer: "Both run in O(n) time, but two pointers uses O(1) extra space instead of O(n).",
      },
      {
        question: "How does this extend to 3Sum?",
        answer: "Fix one index i and run two pointers on the remaining suffix (LeetCode 15).",
      },
    ],
    hints: [
      "Since the array is sorted, try checking the sum of the smallest and largest remaining numbers.",
      "If the sum is too large, which pointer must move?",
    ],
  },
  inputFields: [
    { key: "numbers", label: "numbers (sorted)", type: "number-array", placeholder: "[2, 7, 11, 15]" },
    { key: "target", label: "target", type: "number", placeholder: "9" },
  ],
  validateInput: (input) => {
    const nums = input.numbers as number[];
    if (!Array.isArray(nums) || nums.length < 2) return "Enter at least 2 sorted numbers.";
    for (let i = 1; i < nums.length; i++) if (nums[i] < nums[i - 1]) return "Array must be sorted ascending.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "numbers=[2, 7, 11, 15], target=9", input: { numbers: [2, 7, 11, 15], target: 9 }, expectedOutput: [1, 2] },
    { name: "Negative", inputLabel: "numbers=[-1, 0], target=-1", input: { numbers: [-1, 0], target: -1 }, expectedOutput: [1, 2] },
    { name: "Middle Pair", inputLabel: "numbers=[2, 3, 4, 8, 12], target=11", input: { numbers: [2, 3, 4, 8, 12], target: 11 }, expectedOutput: [2, 4] },
  ],
  approaches: [
    {
      id: "two-pointers",
      name: "Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Start l = 0 and r = n - 1.",
        "If sum > target move r left; if sum < target move l right.",
        "Return 1-indexed pair when sum == target.",
      ],
      steps: [
        "Initialize l = 0, r = n - 1.",
        "While l < r, compute sum = numbers[l] + numbers[r].",
        "If sum == target, return [l + 1, r + 1].",
        "Else if sum > target, r--.",
        "Else l++.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "Sum", "Action"],
      simulate: (input) => {
        const nums = (input.numbers as number[]) ?? [];
        const target = Number(input.target ?? 0);
        const sb = new StepBuilder();
        let l = 0;
        let r = nums.length - 1;

        while (l < r) {
          const sum = nums[l] + nums[r];
          const eliminated = nums.map((_, i) =>
            i < l || i > r ? { target: "array", key: i, color: "grey" as const } : null
          ).filter((x): x is { target: string; key: number; color: "grey" } => x !== null);

          if (sum === target) {
            const ans = [l + 1, r + 1];
            sb.add({
              operation: "Match Found",
              javaLines: [6, 7],
              pythonLines: [6, 7],
              variables: { l, r, sum, target },
              pointers: { l, r },
              dataStructures: { array: nums, arrayLabel: `Target: ${target}` },
              highlights: [
                ...eliminated,
                { target: "array", key: l, color: "green" },
                { target: "array", key: r, color: "green" },
              ],
              condition: `${nums[l]} + ${nums[r]} = ${sum}`,
              conditionResult: true,
              explanation: `${sum} == ${target}. Return 1-based indices [${ans[0]}, ${ans[1]}].`,
              output: ans,
              isIterationBoundary: true,
              isOutputStep: true,
              dryRun: { l, r, Sum: sum, Action: `return [${ans[0]}, ${ans[1]}]` },
            });
            return sb.build();
          } else if (sum > target) {
            sb.add({
              operation: "Sum Too Large",
              javaLines: [9],
              pythonLines: [9],
              variables: { l, r, sum, target },
              pointers: { l, r },
              dataStructures: { array: nums, arrayLabel: `Target: ${target}` },
              highlights: [
                ...eliminated,
                { target: "array", key: l, color: "blue" },
                { target: "array", key: r, color: "blue" },
              ],
              condition: `${nums[l]} + ${nums[r]} = ${sum}`,
              conditionResult: false,
              explanation: `${sum} > ${target}. Move the right pointer left.`,
              isIterationBoundary: true,
              dryRun: { l, r, Sum: sum, Action: "Move r left" },
            });
            r--;
          } else {
            sb.add({
              operation: "Sum Too Small",
              javaLines: [11],
              pythonLines: [11],
              variables: { l, r, sum, target },
              pointers: { l, r },
              dataStructures: { array: nums, arrayLabel: `Target: ${target}` },
              highlights: [
                ...eliminated,
                { target: "array", key: l, color: "blue" },
                { target: "array", key: r, color: "blue" },
              ],
              condition: `${nums[l]} + ${nums[r]} = ${sum}`,
              conditionResult: false,
              explanation: `${sum} < ${target}. Move the left pointer right.`,
              isIterationBoundary: true,
              dryRun: { l, r, Sum: sum, Action: "Move l right" },
            });
            l++;
          }
        }

        sb.add({
          operation: "No Pair Found",
          javaLines: [14],
          pythonLines: [12],
          variables: { l, r, target },
          dataStructures: { array: nums, arrayLabel: `Target: ${target}` },
          explanation: "Pointers met with no valid pair.",
          output: [],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
