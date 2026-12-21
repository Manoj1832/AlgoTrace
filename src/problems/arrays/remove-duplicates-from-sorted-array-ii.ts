import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length <= 2) return nums.length;
        int k = 2;
        for (int i = 2; i < nums.length; i++) {
            if (nums[i] != nums[k - 2]) {
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }
}`;

const PYTHON = `class Solution:
    def removeDuplicates(self, nums: list[int]) -> int:
        if len(nums) <= 2:
            return len(nums)
        k = 2
        for i in range(2, len(nums)):
            if nums[i] != nums[k - 2]:
                nums[k] = nums[i]
                k += 1
        return k`;

export const removeDuplicatesIIProblem: ProblemDefinition = {
  id: 80,
  slug: "remove-duplicates-from-sorted-array-ii",
  title: "Remove Duplicates from Sorted Array II",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Generalized K=2 Two Pointers",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0080.Remove%20Duplicates%20from%20Sorted%20Array%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/80/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/remove-duplicates-from-sorted-array-ii" },
  ],
  explanation: {
    problem:
      "Given a sorted array nums, remove duplicates in-place so each unique element appears at most twice. Return the new length k.",
    intuition: [
      "The first two elements are always valid, so start write pointer k = 2.",
      "Compare nums[i] with nums[k - 2].",
      "If they differ, writing nums[i] at k guarantees at most 2 copies exist.",
    ],
    whyItWorks:
      "Because the prefix is sorted, nums[i] == nums[k - 2] means nums[k - 2], nums[k - 1], and nums[i] are all identical (3rd copy).",
    commonMistake: [
      "Comparing nums[i] with nums[i - 2] instead of nums[k - 2] (breaks after overwrites).",
    ],
    edgeCases: [
      "Length <= 2 → return nums.length",
      "All elements identical → return 2",
      "No duplicates → return nums.length",
    ],
    followUps: [
      {
        question: "How would you generalize to at most M occurrences?",
        answer: "Replace 2 with M: start k = M and check nums[i] != nums[k - M].",
      },
      {
        question: "Does it modify the array beyond index k?",
        answer: "Only indices [0, k) are guaranteed to contain the valid result.",
      },
    ],
    hints: [
      "What index in the already-written prefix tells you if a value already appeared twice?",
      "Check nums[i] != nums[k - 2].",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums (sorted)", type: "number-array", placeholder: "[1, 1, 1, 2, 2, 3]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums)) return "Enter a valid array.";
    for (let i = 1; i < nums.length; i++) if (nums[i] < nums[i - 1]) return "nums must be sorted.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Triple Ones", inputLabel: "[1,1,1,2,2,3]", input: { nums: [1, 1, 1, 2, 2, 3] }, expectedOutput: 5 },
    { name: "All Same", inputLabel: "[2,2,2,2]", input: { nums: [2, 2, 2, 2] }, expectedOutput: 2 },
    { name: "Length <= 2", inputLabel: "[1,1]", input: { nums: [1, 1] }, expectedOutput: 2 },
  ],
  approaches: [
    {
      id: "k-pointer",
      name: "K=2 Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Start k = 2 since first two elements are always kept.",
        "Keep nums[i] iff it differs from nums[k - 2].",
      ],
      steps: [
        "If n <= 2, return n.",
        "Set k = 2.",
        "For i from 2 to n - 1: if nums[i] != nums[k - 2], set nums[k++] = nums[i].",
        "Return k.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "nums[i]", "nums[k-2]", "keep?", "k"],
      simulate: (input) => {
        const nums = [...((input.nums as number[]) ?? [])];
        const sb = new StepBuilder();

        if (nums.length <= 2) {
          sb.add({
            operation: "Short Array Base Case",
            javaLines: [3],
            pythonLines: [3, 4],
            variables: { result: nums.length },
            dataStructures: { array: [...nums], arrayLabel: "nums" },
            explanation: `Length ${nums.length} <= 2, all elements allowed.`,
            output: nums.length,
            isOutputStep: true,
          });
          return sb.build();
        }

        let k = 2;
        sb.add({
          operation: "Initialize k = 2",
          javaLines: [4],
          pythonLines: [5],
          variables: { k },
          pointers: { k },
          dataStructures: { array: [...nums], arrayLabel: "nums" },
          highlights: [
            { target: "array", key: 0, color: "green" },
            { target: "array", key: 1, color: "green" },
          ],
          explanation: "First two elements are always valid. Start k = 2.",
          dryRun: { i: "-", "nums[i]": "-", "nums[k-2]": nums[0], "keep?": "-", k: 2 },
        });

        for (let i = 2; i < nums.length; i++) {
          const ref = nums[k - 2];
          const cur = nums[i];
          const keep = cur !== ref;
          if (keep) {
            nums[k] = cur;
            sb.add({
              operation: "Keep Element",
              javaLines: [6, 7, 8],
              pythonLines: [7, 8, 9],
              variables: { i, cur, "nums[k-2]": ref, k: k + 1 },
              pointers: { i, k },
              dataStructures: { array: [...nums], arrayLabel: "nums" },
              highlights: [{ target: "array", key: k, color: "green", label: "keep" }],
              condition: `${cur} != ${ref}`,
              conditionResult: true,
              explanation: `Write ${cur} at index ${k} (fewer than 2 copies so far).`,
              isIterationBoundary: true,
              dryRun: { i, "nums[i]": cur, "nums[k-2]": ref, "keep?": "YES", k: k + 1 },
            });
            k++;
          } else {
            sb.add({
              operation: "Skip 3rd+ Copy",
              javaLines: [6],
              pythonLines: [7],
              variables: { i, cur, "nums[k-2]": ref, k },
              pointers: { i, k },
              dataStructures: { array: [...nums], arrayLabel: "nums" },
              highlights: [{ target: "array", key: i, color: "red", label: "skip" }],
              condition: `${cur} != ${ref}`,
              conditionResult: false,
              explanation: `${cur} == nums[${k - 2}] (${ref}), already have 2 copies. Skip.`,
              isIterationBoundary: true,
              dryRun: { i, "nums[i]": cur, "nums[k-2]": ref, "keep?": "NO", k },
            });
          }
        }

        sb.add({
          operation: "Return k",
          javaLines: [11],
          pythonLines: [10],
          variables: { k },
          dataStructures: { array: [...nums], arrayLabel: `nums (first ${k} valid)` },
          highlights: Array.from({ length: k }, (_, idx) => ({
            target: "array",
            key: idx,
            color: "green" as const,
          })),
          explanation: `Done. New logical length is ${k}.`,
          output: k,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
