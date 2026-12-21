import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int k = 1;
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] != nums[k - 1]) {
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }
}`;

const PYTHON = `class Solution:
    def removeDuplicates(self, nums: list[int]) -> int:
        if not nums:
            return 0
        k = 1
        for i in range(1, len(nums)):
            if nums[i] != nums[k - 1]:
                nums[k] = nums[i]
                k += 1
        return k`;

export const removeDuplicatesProblem: ProblemDefinition = {
  id: 26,
  slug: "remove-duplicates-from-sorted-array",
  title: "Remove Duplicates from Sorted Array",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Slow / Fast Pointers",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0026.Remove%20Duplicates%20from%20Sorted%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/26/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/remove-duplicates-from-sorted-array" },
  ],
  explanation: {
    problem:
      "Given a sorted array nums, remove duplicates in-place so each unique element appears once. Return k, the count of unique elements.",
    intuition: [
      "Because nums is sorted, identical values are always adjacent.",
      "Compare each element nums[i] with the last unique element nums[k - 1].",
      "If different, write it to nums[k] and advance k.",
    ],
    whyItWorks:
      "The prefix nums[0..k-1] always holds the sorted unique elements encountered so far.",
    commonMistake: [
      "Forgetting the empty array guard before setting k = 1.",
      "Comparing nums[i] with nums[k] instead of nums[k - 1].",
    ],
    edgeCases: [
      "All elements identical → return 1",
      "All elements unique → return nums.length",
      "Empty array → return 0",
    ],
    followUps: [
      {
        question: "What if each element can appear at most twice?",
        answer: "Compare nums[i] with nums[k - 2] starting at k = 2 (LeetCode 80).",
      },
      {
        question: "What if the array is NOT sorted?",
        answer: "Use a HashSet to track seen elements in O(n) space.",
      },
    ],
    hints: [
      "The first element is always unique, so start k at 1.",
      "When does nums[i] introduce a brand new unique value?",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums (sorted integers)", type: "number-array", placeholder: "[0, 0, 1, 1, 1, 2, 2, 3]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums)) return "Enter a valid array.";
    for (let i = 1; i < nums.length; i++) if (nums[i] < nums[i - 1]) return "nums must be sorted.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "With Duplicates", inputLabel: "[0,0,1,1,1,2,2,3]", input: { nums: [0, 0, 1, 1, 1, 2, 2, 3] }, expectedOutput: 4 },
    { name: "All Same", inputLabel: "[5,5,5]", input: { nums: [5, 5, 5] }, expectedOutput: 1 },
    { name: "All Unique", inputLabel: "[1,2,3,4]", input: { nums: [1, 2, 3, 4] }, expectedOutput: 4 },
  ],
  approaches: [
    {
      id: "two-pointers",
      name: "Slow / Fast Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Keep k pointing to the next slot for a unique value.",
        "Only write when nums[i] differs from nums[k - 1].",
      ],
      steps: [
        "If nums is empty, return 0.",
        "Set k = 1.",
        "For i from 1 to n - 1: if nums[i] != nums[k - 1], copy nums[i] to nums[k] and increment k.",
        "Return k.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "nums[i]", "nums[k-1]", "unique?", "k"],
      simulate: (input) => {
        const nums = [...((input.nums as number[]) ?? [])];
        const sb = new StepBuilder();

        if (nums.length === 0) {
          sb.add({
            operation: "Empty Array",
            javaLines: [3],
            pythonLines: [3, 4],
            variables: { result: 0 },
            dataStructures: { array: [] },
            explanation: "Array is empty, return 0.",
            output: 0,
            isOutputStep: true,
          });
          return sb.build();
        }

        let k = 1;
        sb.add({
          operation: "Initialize k = 1",
          javaLines: [4],
          pythonLines: [5],
          variables: { k },
          pointers: { k: 0 },
          dataStructures: { array: [...nums], arrayLabel: "nums" },
          highlights: [{ target: "array", key: 0, color: "green", label: "uniq" }],
          explanation: "First element is always unique. Start write pointer k = 1.",
          dryRun: { i: "-", "nums[i]": "-", "nums[k-1]": nums[0], "unique?": "-", k: 1 },
        });

        for (let i = 1; i < nums.length; i++) {
          const prev = nums[k - 1];
          const cur = nums[i];
          const isNew = cur !== prev;
          if (isNew) {
            nums[k] = cur;
            sb.add({
              operation: "New Unique Value",
              javaLines: [6, 7, 8],
              pythonLines: [7, 8, 9],
              variables: { i, cur, prev, k: k + 1 },
              pointers: { i, k },
              dataStructures: { array: [...nums], arrayLabel: "nums" },
              highlights: [{ target: "array", key: k, color: "green", label: "uniq" }],
              condition: `${cur} != ${prev}`,
              conditionResult: true,
              explanation: `Write unique value ${cur} at index ${k}, advance k = ${k + 1}.`,
              isIterationBoundary: true,
              dryRun: { i, "nums[i]": cur, "nums[k-1]": prev, "unique?": "YES", k: k + 1 },
            });
            k++;
          } else {
            sb.add({
              operation: "Skip Duplicate",
              javaLines: [6],
              pythonLines: [7],
              variables: { i, cur, prev, k },
              pointers: { i, k },
              dataStructures: { array: [...nums], arrayLabel: "nums" },
              highlights: [{ target: "array", key: i, color: "red", label: "dup" }],
              condition: `${cur} != ${prev}`,
              conditionResult: false,
              explanation: `${cur} equals last unique value ${prev}. Skip.`,
              isIterationBoundary: true,
              dryRun: { i, "nums[i]": cur, "nums[k-1]": prev, "unique?": "NO", k },
            });
          }
        }

        sb.add({
          operation: "Return k",
          javaLines: [11],
          pythonLines: [10],
          variables: { k },
          dataStructures: { array: [...nums], arrayLabel: `nums (first ${k} unique)` },
          highlights: Array.from({ length: k }, (_, idx) => ({
            target: "array",
            key: idx,
            color: "green" as const,
          })),
          explanation: `Done. Found ${k} unique elements.`,
          output: k,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
