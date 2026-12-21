import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
        int m = nums1.length, n = nums2.length, half = (m + n + 1) / 2;
        int l = 0, r = m;
        while (l <= r) {
            int i = l + (r - l) / 2, j = half - i;
            int aL = i > 0 ? nums1[i - 1] : Integer.MIN_VALUE;
            int aR = i < m ? nums1[i] : Integer.MAX_VALUE;
            int bL = j > 0 ? nums2[j - 1] : Integer.MIN_VALUE;
            int bR = j < n ? nums2[j] : Integer.MAX_VALUE;
            if (aL <= bR && bL <= aR) {
                return (m + n) % 2 == 1 ? Math.max(aL, bL) : (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
            } else if (aL > bR) r = i - 1;
            else l = i + 1;
        }
        return 0;
    }
}`;

const PYTHON = `class Solution:
    def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:
        if len(nums1) > len(nums2): nums1, nums2 = nums2, nums1
        m, n = len(nums1), len(nums2)
        half = (m + n + 1) // 2
        l, r = 0, m
        while l <= r:
            i = (l + r) // 2; j = half - i
            aL = nums1[i - 1] if i > 0 else float('-inf')
            aR = nums1[i] if i < m else float('inf')
            bL = nums2[j - 1] if j > 0 else float('-inf')
            bR = nums2[j] if j < n else float('inf')
            if aL <= bR and bL <= aR:
                return float(max(aL, bL)) if (m + n) % 2 else (max(aL, bL) + min(aR, bR)) / 2.0
            elif aL > bR: r = i - 1
            else: l = i + 1
        return 0.0`;

export const medianTwoSortedProblem: ProblemDefinition = {
  id: 4,
  slug: "median-of-two-sorted-arrays",
  title: "Median of Two Sorted Arrays",
  difficulty: "Hard",
  category: "binary-search",
  pattern: "Partition Cut Binary Search",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0004.Median%20of%20Two%20Sorted%20Arrays" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/4/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/median-of-two-sorted-arrays" },
  ],
  explanation: {
    problem: "Find the median of two sorted arrays in O(log(min(m, n))) time.",
    intuition: ["Binary search the partition cut i on the shorter array; j = half - i follows automatically.", "A valid partition satisfies aL <= bR and bL <= aR.", "Use -∞ / +∞ sentinels when a cut sits at either end."],
    whyItWorks: "A valid split places exactly the smaller half on the left and larger half on the right.",
    commonMistake: ["Binary searching on the longer array can push j out of bounds."],
    edgeCases: ["One array empty", "Even vs odd total length"],
    followUps: [{ question: "Can this find the kth smallest element?", answer: "Set half = k and apply the same partition check." }],
    hints: ["Binary search cut i in the smaller array so left half has (m+n+1)//2 elements."],
  },
  inputFields: [
    { key: "nums1", label: "nums1 (sorted)", type: "number-array", placeholder: "1, 3" },
    { key: "nums2", label: "nums2 (sorted)", type: "number-array", placeholder: "2" },
  ],
  validateInput: (input) => (Array.isArray(input.nums1) && Array.isArray(input.nums2) && input.nums1.length + input.nums2.length > 0 ? null : "Provide two sorted arrays."),
  examples: [
    { name: "Odd Total", inputLabel: "[1,3], [2]", input: { nums1: [1, 3], nums2: [2] }, expectedOutput: 2 },
    { name: "Even Total", inputLabel: "[1,2], [3,4]", input: { nums1: [1, 2], nums2: [3, 4] }, expectedOutput: 2.5 },
  ],
  approaches: [
    {
      id: "partition-bs",
      name: "Partition Binary Search",
      isOptimal: true,
      timeComplexity: "O(log(min(m, n)))",
      spaceComplexity: "O(1)",
      intuition: ["Binary search cut i on the shorter array and test aL <= bR && bL <= aR."],
      steps: ["Ensure nums1 is shorter.", "Set half = (m + n + 1) / 2.", "Test partition borders aL, aR, bL, bR.", "Compute median from max(aL,bL) and min(aR,bR)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "j", "aL/aR", "bL/bR"],
      simulate: (input) => {
        let a = (Array.isArray(input.nums1) ? input.nums1 : [1, 3]).map(Number);
        let b = (Array.isArray(input.nums2) ? input.nums2 : [2]).map(Number);
        if (a.length > b.length) [a, b] = [b, a];
        const m = a.length, n = b.length, half = Math.floor((m + n + 1) / 2);
        let l = 0, r = m;
        const sb = new StepBuilder();

        while (l <= r) {
          const i = l + Math.floor((r - l) / 2);
          const j = half - i;
          const aL = i > 0 ? a[i - 1] : -Infinity;
          const aR = i < m ? a[i] : Infinity;
          const bL = j > 0 ? b[j - 1] : -Infinity;
          const bR = j < n ? b[j] : Infinity;
          const ok = aL <= bR && bL <= aR;
          if (ok) {
            const med = (m + n) % 2 === 1 ? Math.max(aL, bL) : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
            sb.add({
              operation: `Valid cut! median = ${med}`,
              javaLines: [12, 13],
              pythonLines: [13, 14],
              variables: { i, j, aL: String(aL), aR: String(aR), bL: String(bL), bR: String(bR), result: med },
              pointers: { i, j },
              dataStructures: { array: a, arrayLabel: "shorter nums1" },
              explanation: `Valid partition (${i}, ${j}): median = ${med}.`,
              output: med,
              isOutputStep: true,
              dryRun: { i, j, "aL/aR": `${aL}/${aR}`, "bL/bR": `${bL}/${bR}` },
            });
            return sb.build();
          }
          sb.add({
            operation: aL > bR ? "aL > bR → cut left" : "bL > aR → cut right",
            javaLines: [aL > bR ? 14 : 15],
            pythonLines: [aL > bR ? 15 : 16],
            variables: { i, j, aL: String(aL), aR: String(aR), bL: String(bL), bR: String(bR) },
            pointers: { i, j },
            dataStructures: { array: a, arrayLabel: "shorter nums1" },
            explanation: aL > bR ? `Move cut i left (r = ${i - 1}).` : `Move cut i right (l = ${i + 1}).`,
            isIterationBoundary: true,
            dryRun: { i, j, "aL/aR": `${aL}/${aR}`, "bL/bR": `${bL}/${bR}` },
          });
          if (aL > bR) r = i - 1;
          else l = i + 1;
        }
        return sb.build();
      },
    },
  ],
};
