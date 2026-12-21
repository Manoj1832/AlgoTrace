import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0) {
            if (i >= 0 && nums1[i] > nums2[j]) {
                nums1[k] = nums1[i];
                i--;
            } else {
                nums1[k] = nums2[j];
                j--;
            }
            k--;
        }
    }
}`;

const PYTHON = `class Solution:
    def merge(self, nums1: list[int], m: int, nums2: list[int], n: int) -> None:
        i, j, k = m - 1, n - 1, m + n - 1
        while j >= 0:
            if i >= 0 and nums1[i] > nums2[j]:
                nums1[k] = nums1[i]
                i -= 1
            else:
                nums1[k] = nums2[j]
                j -= 1
            k -= 1`;

export const mergeSortedArrayProblem: ProblemDefinition = {
  id: 88,
  slug: "merge-sorted-array",
  title: "Merge Sorted Array",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Backward Two Pointers",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/merge-sorted-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/merge-sorted-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0088.Merge%20Sorted%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/88/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/merge-sorted-array" },
  ],
  explanation: {
    problem:
      "Merge two sorted arrays nums1 (length m + n with trailing zeros) and nums2 (length n) into nums1 in-place in sorted order.",
    intuition: [
      "Merging from the front would overwrite unread elements in nums1.",
      "Merge from the back where the empty trailing slots sit.",
      "Always place the larger of nums1[i] and nums2[j] at index k.",
    ],
    whyItWorks:
      "Because k >= i at every step, writing to nums1[k] never overwrites an unprocessed element of nums1. Once j < 0, the rest of nums1 is already in place.",
    commonMistake: [
      "Merging forward and accidentally overwriting values in nums1.",
      "Forgetting the i >= 0 guard when nums1's valid elements are exhausted first.",
    ],
    edgeCases: [
      "nums1 has m = 0 valid elements (copy all of nums2)",
      "nums2 is empty (n = 0, nothing to do)",
      "Negative values inside both arrays",
    ],
    followUps: [
      {
        question: "Why loop while j >= 0 instead of while i >= 0 || j >= 0?",
        answer: "When j < 0, all remaining elements in nums1[0..i] are already in their final sorted positions.",
      },
      {
        question: "What if nums1 did not have trailing buffer space?",
        answer: "You would need a new array of size m + n, taking O(m + n) extra space.",
      },
    ],
    hints: [
      "Start placing elements at index m + n - 1 and move left.",
      "Which element belongs at the very end of the merged array?",
    ],
  },
  inputFields: [
    { key: "nums1", label: "nums1 (valid prefix only)", type: "number-array", placeholder: "[1, 2, 3]" },
    { key: "nums2", label: "nums2 (sorted)", type: "number-array", placeholder: "[2, 5, 6]" },
  ],
  validateInput: (input) => {
    const a = input.nums1 as number[];
    const b = input.nums2 as number[];
    if (!Array.isArray(a) || !Array.isArray(b)) return "Enter valid sorted integer arrays.";
    for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return "nums1 must be sorted.";
    for (let i = 1; i < b.length; i++) if (b[i] < b[i - 1]) return "nums2 must be sorted.";
    if (a.length + b.length > 14) return "Keep combined length <= 14.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "nums1=[1,2,3], nums2=[2,5,6]", input: { nums1: [1, 2, 3], nums2: [2, 5, 6] }, expectedOutput: [1, 2, 2, 3, 5, 6] },
    { name: "Empty nums2", inputLabel: "nums1=[1], nums2=[]", input: { nums1: [1], nums2: [] }, expectedOutput: [1] },
    { name: "Empty nums1", inputLabel: "nums1=[], nums2=[1, 2]", input: { nums1: [], nums2: [1, 2] }, expectedOutput: [1, 2] },
    { name: "Negatives", inputLabel: "nums1=[-3, 0], nums2=[-5, 2]", input: { nums1: [-3, 0], nums2: [-5, 2] }, expectedOutput: [-5, -3, 0, 2] },
  ],
  approaches: [
    {
      id: "backward-two-pointers",
      name: "Backward Two Pointers",
      isOptimal: true,
      timeComplexity: "O(m + n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Place pointers i, j at the ends of nums1 and nums2.",
        "Write the larger value at write index k from right to left.",
        "Stop once j < 0.",
      ],
      steps: [
        "Set i = m - 1, j = n - 1, k = m + n - 1.",
        "While j >= 0, compare nums1[i] and nums2[j] (if i >= 0).",
        "Copy the larger value into nums1[k] and decrement its pointer.",
        "Decrement k.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "j", "k", "write", "nums1"],
      simulate: (input) => {
        const a = (input.nums1 as number[]) ?? [];
        const b = (input.nums2 as number[]) ?? [];
        const m = a.length;
        const n = b.length;
        const nums1 = [...a, ...Array(n).fill(0)];
        const sb = new StepBuilder();

        let i = m - 1;
        let j = n - 1;
        let k = m + n - 1;

        sb.add({
          operation: "Initialize Pointers",
          javaLines: [3],
          pythonLines: [3],
          variables: { i, j, k, nums2: b },
          pointers: { ...(i >= 0 ? { i } : {}), ...(k >= 0 ? { k } : {}) },
          dataStructures: { array: [...nums1], arrayLabel: "nums1 (with buffer)" },
          explanation: `Start at ends: i=${i}, j=${j}, k=${k}.`,
          dryRun: { i, j, k, write: "-", nums1: JSON.stringify(nums1) },
        });

        while (j >= 0) {
          const takeFrom1 = i >= 0 && nums1[i] > b[j];
          const chosen = takeFrom1 ? nums1[i] : b[j];
          nums1[k] = chosen;

          sb.add({
            operation: takeFrom1 ? "Take from nums1" : "Take from nums2",
            javaLines: takeFrom1 ? [5, 6, 7] : [8, 9, 10],
            pythonLines: takeFrom1 ? [5, 6, 7] : [8, 9, 10],
            variables: { i, j, k, chosen, nums2: b },
            pointers: { ...(i >= 0 ? { i } : {}), k },
            dataStructures: { array: [...nums1], arrayLabel: "nums1" },
            highlights: [{ target: "array", key: k, color: "orange", label: String(chosen) }],
            condition: i >= 0 ? `nums1[${i}] > nums2[${j}]` : "i < 0",
            conditionResult: takeFrom1,
            explanation: takeFrom1
              ? `nums1[${i}] (${chosen}) > nums2[${j}] (${b[j]}). Place ${chosen} at k=${k}.`
              : `Place nums2[${j}] (${chosen}) at k=${k}.`,
            isIterationBoundary: true,
            dryRun: { i, j, k, write: chosen, nums1: JSON.stringify(nums1) },
          });

          if (takeFrom1) i--;
          else j--;
          k--;
        }

        sb.add({
          operation: "Merge Complete",
          javaLines: [14],
          pythonLines: [11],
          variables: { result: [...nums1] },
          dataStructures: { array: [...nums1], arrayLabel: "nums1 (merged)" },
          highlights: nums1.map((_, idx) => ({ target: "array", key: idx, color: "green" })),
          explanation: `Merged array: [${nums1.join(", ")}].`,
          output: [...nums1],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
