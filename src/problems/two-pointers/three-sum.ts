import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];
                if (sum == 0) {
                    res.add(List.of(nums[i], nums[l], nums[r]));
                    while (l < r && nums[l] == nums[l + 1]) l++;
                    while (l < r && nums[r] == nums[r - 1]) r--;
                    l++; r--;
                } else if (sum < 0) l++;
                else r--;
            }
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def threeSum(self, nums: list[int]) -> list[list[int]]:
        nums.sort()
        res: list[list[int]] = []
        for i in range(len(nums) - 2):
            if i > 0 and nums[i] == nums[i - 1]:
                continue
            l, r = i + 1, len(nums) - 1
            while l < r:
                s = nums[i] + nums[l] + nums[r]
                if s == 0:
                    res.append([nums[i], nums[l], nums[r]])
                    while l < r and nums[l] == nums[l + 1]: l += 1
                    while l < r and nums[r] == nums[r - 1]: r -= 1
                    l += 1; r -= 1
                elif s < 0: l += 1
                else: r -= 1
        return res`;

export const threeSumProblem: ProblemDefinition = {
  id: 15,
  slug: "3sum",
  title: "3Sum",
  difficulty: "Medium",
  category: "two-pointers",
  pattern: "Sort + Fixed Anchor + Two Pointers",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/3sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/3sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0015.3Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/15/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/three-integer-sum" },
  ],
  explanation: {
    problem: "Return all unique triplets [nums[i], nums[l], nums[r]] whose sum equals 0.",
    intuition: [
      "Sort nums so two pointers can search efficiently and duplicates sit adjacent.",
      "Pin anchor i and skip duplicate anchors.",
      "Move l/r toward each other based on sum vs 0, skipping duplicates after every match.",
    ],
    whyItWorks: "Sorting reduces each anchor search to linear Two Sum II while making deduplication O(1).",
    commonMistake: ["Forgetting to skip duplicate values for i, l, or r emits duplicate triplets."],
    edgeCases: ["All zeros [0,0,0,0] → [[0,0,0]]", "No valid triplet → []"],
    followUps: [{ question: "How do you generalize to kSum?", answer: "Recursively fix one index until k == 2, then run two pointers." }],
    hints: ["Sort the array first, then fix one element and run Two Sum II."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "-1, 0, 1, 2, -1, -4" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length >= 3 ? null : "Enter at least 3 numbers."),
  examples: [
    { name: "Standard", inputLabel: "[-1,0,1,2,-1,-4]", input: { nums: [-1, 0, 1, 2, -1, -4] }, expectedOutput: [[-1, -1, 2], [-1, 0, 1]] },
    { name: "All Zeros", inputLabel: "[0,0,0,0]", input: { nums: [0, 0, 0, 0] }, expectedOutput: [[0, 0, 0]] },
    { name: "None", inputLabel: "[1,2,3]", input: { nums: [1, 2, 3] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "sort-two-pointers",
      name: "Sort + Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1) extra",
      intuition: ["Pin i, sweep l and r, skip duplicates."],
      steps: ["Sort nums.", "Loop anchor i.", "Run l/r two pointers for -nums[i].", "Skip duplicates on match."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "l", "r", "sum", "action"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [-1, 0, 1, 2, -1, -4]).map(Number).sort((a, b) => a - b);
        const sb = new StepBuilder();
        const res: number[][] = [];

        sb.add({
          operation: "Sort array",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { n: nums.length, resCount: 0 },
          dataStructures: { array: nums, arrayLabel: "sorted nums", ans: [] },
          explanation: `Sorted input: [${nums.join(", ")}].`,
          dryRun: { i: "-", l: "-", r: "-", sum: "-", action: "sort" },
        });

        for (let i = 0; i < nums.length - 2; i++) {
          if (i > 0 && nums[i] === nums[i - 1]) {
            sb.add({
              operation: `Skip dup anchor i=${i}`,
              javaLines: [6],
              pythonLines: [6, 7],
              variables: { i, anchor: nums[i], resCount: res.length },
              pointers: { i },
              dataStructures: { array: nums, arrayLabel: "sorted nums", ans: res.map((t) => `[${t.join(",")}]`) },
              highlights: [{ target: "array", key: i, color: "red", label: "dup" }],
              explanation: `Anchor nums[${i}] = ${nums[i]} equals previous — skip.`,
              dryRun: { i, l: "-", r: "-", sum: "-", action: "skip dup i" },
            });
            continue;
          }
          let l = i + 1;
          let r = nums.length - 1;
          while (l < r) {
            const sum = nums[i] + nums[l] + nums[r];
            if (sum === 0) {
              res.push([nums[i], nums[l], nums[r]]);
              sb.add({
                operation: `Found [${nums[i]}, ${nums[l]}, ${nums[r]}]`,
                javaLines: [10, 11],
                pythonLines: [11, 12],
                variables: { i, l, r, sum, resCount: res.length },
                pointers: { i, l, r },
                dataStructures: { array: nums, arrayLabel: "sorted nums", ans: res.map((t) => `[${t.join(",")}]`) },
                highlights: [
                  { target: "array", key: i, color: "purple", label: "i" },
                  { target: "array", key: l, color: "green", label: "l" },
                  { target: "array", key: r, color: "green", label: "r" },
                ],
                condition: `${nums[i]} + ${nums[l]} + ${nums[r]} == 0`,
                conditionResult: true,
                explanation: `Triplet sums to 0 — append [${nums[i]}, ${nums[l]}, ${nums[r]}].`,
                isIterationBoundary: true,
                dryRun: { i, l, r, sum, action: "add" },
              });
              while (l < r && nums[l] === nums[l + 1]) l++;
              while (l < r && nums[r] === nums[r - 1]) r--;
              l++;
              r--;
            } else if (sum < 0) {
              sb.add({
                operation: `sum < 0 → l++`,
                javaLines: [15],
                pythonLines: [16],
                variables: { i, l, r, sum, resCount: res.length },
                pointers: { i, l, r },
                dataStructures: { array: nums, arrayLabel: "sorted nums", ans: res.map((t) => `[${t.join(",")}]`) },
                highlights: [
                  { target: "array", key: i, color: "purple", label: "i" },
                  { target: "array", key: l, color: "blue", label: "l" },
                  { target: "array", key: r, color: "yellow", label: "r" },
                ],
                condition: `${sum} < 0`,
                conditionResult: true,
                explanation: `Sum ${sum} is too small — move l right.`,
                dryRun: { i, l, r, sum, action: "l++" },
              });
              l++;
            } else {
              sb.add({
                operation: `sum > 0 → r--`,
                javaLines: [16],
                pythonLines: [17],
                variables: { i, l, r, sum, resCount: res.length },
                pointers: { i, l, r },
                dataStructures: { array: nums, arrayLabel: "sorted nums", ans: res.map((t) => `[${t.join(",")}]`) },
                highlights: [
                  { target: "array", key: i, color: "purple", label: "i" },
                  { target: "array", key: l, color: "yellow", label: "l" },
                  { target: "array", key: r, color: "blue", label: "r" },
                ],
                condition: `${sum} > 0`,
                conditionResult: true,
                explanation: `Sum ${sum} is too large — move r left.`,
                dryRun: { i, l, r, sum, action: "r--" },
              });
              r--;
            }
          }
        }

        sb.add({
          operation: "Return Triplets",
          javaLines: [19],
          pythonLines: [18],
          variables: { result: res, resCount: res.length },
          dataStructures: { array: nums, arrayLabel: "sorted nums", ans: res.map((t) => `[${t.join(",")}]`) },
          explanation: `Finished! Found ${res.length} unique triplet(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
