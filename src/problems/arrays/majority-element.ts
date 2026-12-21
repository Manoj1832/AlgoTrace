import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0, count = 0;
        for (int i = 0; i < nums.length; i++) {
            if (count == 0) {
                candidate = nums[i];
            }
            count += (nums[i] == candidate) ? 1 : -1;
        }
        return candidate;
    }
}`;

const PYTHON = `class Solution:
    def majorityElement(self, nums: list[int]) -> int:
        candidate = 0
        count = 0
        for num in nums:
            if count == 0:
                candidate = num
            count += 1 if num == candidate else -1
        return candidate`;

export const majorityElementProblem: ProblemDefinition = {
  id: 169,
  slug: "majority-element",
  title: "Majority Element",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Boyer-Moore Voting",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/majority-element/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/majority-element/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0169.Majority%20Element" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/169/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/majority-element" },
  ],
  explanation: {
    problem:
      "Given an array nums of size n, return the majority element — the element appearing strictly more than n / 2 times (guaranteed to exist).",
    intuition: [
      "Pair every occurrence of the majority element with a different element and cancel both out.",
      "Because the majority element appears more than n / 2 times, it always survives.",
      "Track a candidate and a running balance count.",
    ],
    whyItWorks:
      "Whenever count drops to 0, we discarded an equal number of majority and non-majority elements (or fewer majority elements), so the majority remains dominant in the suffix.",
    commonMistake: [
      "Using a HashMap works in O(n) space, missing the O(1) space Boyer-Moore optimization.",
      "Forgetting to verify the candidate if a majority element is NOT guaranteed.",
    ],
    edgeCases: [
      "Single element → return nums[0]",
      "All elements identical",
      "Majority elements concentrated at the very end",
    ],
    followUps: [
      {
        question: "What if the majority element is NOT guaranteed to exist?",
        answer: "Run a second O(n) pass to count candidate's actual occurrences and check > n / 2.",
      },
      {
        question: "How to find all elements appearing > n / 3 times?",
        answer: "Track 2 candidates and 2 counters with Boyer-Moore (LeetCode 229).",
      },
    ],
    hints: [
      "Can you cancel out pairs of distinct elements?",
      "Reset candidate whenever count reaches 0.",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums (must have majority > n/2)", type: "number-array", placeholder: "[2, 2, 1, 1, 1, 2, 2]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 integer.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "[2,2,1,1,1,2,2]", input: { nums: [2, 2, 1, 1, 1, 2, 2] }, expectedOutput: 2 },
    { name: "Simple", inputLabel: "[3,2,3]", input: { nums: [3, 2, 3] }, expectedOutput: 3 },
    { name: "Single Element", inputLabel: "[7]", input: { nums: [7] }, expectedOutput: 7 },
  ],
  approaches: [
    {
      id: "boyer-moore",
      name: "Boyer-Moore Voting",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Maintain a candidate and a net vote count.",
        "Reset candidate whenever count hits 0.",
        "Increment for matching votes, decrement for opposing votes.",
      ],
      steps: [
        "Set candidate = 0, count = 0.",
        "For each num in nums: if count == 0, set candidate = num.",
        "If num == candidate, count++ else count--.",
        "Return candidate.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "num", "candidate", "count"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const sb = new StepBuilder();
        let candidate = 0;
        let count = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3, 4],
          variables: { candidate, count },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: "Start Boyer-Moore Voting with count = 0.",
          dryRun: { i: "-", num: "-", candidate: "-", count: 0 },
        });

        for (let i = 0; i < nums.length; i++) {
          const num = nums[i];
          const reset = count === 0;
          if (reset) candidate = num;
          const match = num === candidate;
          count += match ? 1 : -1;

          sb.add({
            operation: reset ? "New Candidate" : match ? "Vote For" : "Vote Against",
            javaLines: reset ? [5, 6, 8] : [8],
            pythonLines: reset ? [6, 7, 8] : [8],
            variables: { i, num, candidate, count },
            pointers: { i },
            dataStructures: { array: nums, arrayLabel: "nums" },
            highlights: [
              {
                target: "array",
                key: i,
                color: reset ? "purple" : match ? "green" : "red",
                label: reset ? "cand" : match ? "+1" : "-1",
              },
            ],
            condition: reset ? "count == 0" : `${num} == ${candidate}`,
            conditionResult: reset || match,
            explanation: reset
              ? `count was 0 → pick candidate = ${candidate}, count = ${count}.`
              : match
                ? `${num} matches candidate ${candidate} → count = ${count}.`
                : `${num} opposes candidate ${candidate} → count = ${count}.`,
            isIterationBoundary: true,
            dryRun: { i, num, candidate, count },
          });
        }

        sb.add({
          operation: "Return Majority Element",
          javaLines: [10],
          pythonLines: [9],
          variables: { candidate, count },
          dataStructures: { array: nums, arrayLabel: "nums" },
          highlights: nums
            .map((v, idx) => (v === candidate ? { target: "array", key: idx, color: "green" as const } : null))
            .filter((x): x is { target: string; key: number; color: "green" } => x !== null),
          explanation: `Surviving candidate is ${candidate}.`,
          output: candidate,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
