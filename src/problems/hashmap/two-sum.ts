import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const TWO_SUM_OPTIMAL_JAVA = `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[] {};
    }
}`;

const TWO_SUM_OPTIMAL_PYTHON = `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen: dict[int, int] = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []`;

const TWO_SUM_BRUTE_JAVA = `class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[] { i, j };
                }
            }
        }
        return new int[] {};
    }
}`;

const TWO_SUM_BRUTE_PYTHON = `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        n = len(nums)
        for i in range(n):
            for j in range(i + 1, n):
                if nums[i] + nums[j] == target:
                    return [i, j]
        return []`;

export const twoSumProblem: ProblemDefinition = {
  id: 1,
  slug: "two-sum",
  title: "Two Sum",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Complement Lookup (HashMap)",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/two-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/two-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0001.Two%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/1/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/two-integer-sum" },
  ],
  explanation: {
    problem:
      "Given an integer array nums and an integer target, return indices of the two numbers that add up to target. Each input has one valid answer, and you cannot use the same element twice.",
    intuition: [
      "For any number x, you only need to know whether target - x appeared earlier.",
      "A HashMap stores each seen value mapped to its index for O(1) lookup.",
      "Check before inserting so an element never pairs with itself.",
    ],
    whyItWorks:
      "Every valid pair (a, b) with a < b is discovered when the loop reaches index b, because nums[a] is already stored in the map.",
    commonMistake: [
      "Inserting nums[i] before checking complement causes duplicate self-matching when target == 2 * nums[i].",
      "Returning values instead of indices.",
    ],
    edgeCases: [
      "Duplicate values (e.g., [3, 3], target = 6)",
      "Negative numbers (e.g., [-3, 4, 3, 90], target = 0)",
      "Minimum size array of 2 elements",
    ],
    followUps: [
      {
        question: "What if the array is already sorted?",
        answer: "Use two pointers from both ends for O(n) time and O(1) space (LeetCode 167).",
      },
      {
        question: "Can there be duplicate values that form the answer?",
        answer: "Yes. Checking the map before inserting handles [3, 3] with target 6 cleanly.",
      },
      {
        question: "How would you return all unique pairs instead of one?",
        answer: "Sort the array and use two pointers while skipping duplicate values.",
      },
    ],
    hints: [
      "As you scan index i, what exact value would complete target?",
      "Store previously seen numbers in a dictionary mapping value to index.",
    ],
  },
  inputFields: [
    {
      key: "nums",
      label: "nums (integer array)",
      type: "number-array",
      placeholder: "[2, 7, 11, 15]",
    },
    {
      key: "target",
      label: "target (integer)",
      type: "number",
      placeholder: "9",
    },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums) || nums.length < 2) {
      return "nums must contain at least 2 integers.";
    }
    if (nums.length > 20) {
      return "Please keep nums length <= 20 for readable visualization.";
    }
    return null;
  },
  examples: [
    {
      name: "Normal Case",
      inputLabel: "nums = [2, 7, 11, 15], target = 9",
      input: { nums: [2, 7, 11, 15], target: 9 },
      expectedOutput: [0, 1],
    },
    {
      name: "Duplicates",
      inputLabel: "nums = [3, 3], target = 6",
      input: { nums: [3, 3], target: 6 },
      expectedOutput: [0, 1],
    },
    {
      name: "Negative Values",
      inputLabel: "nums = [-3, 4, 3, 90], target = 0",
      input: { nums: [-3, 4, 3, 90], target: 0 },
      expectedOutput: [0, 2],
    },
    {
      name: "Answer at End",
      inputLabel: "nums = [3, 2, 4], target = 6",
      input: { nums: [3, 2, 4], target: 6 },
      expectedOutput: [1, 2],
    },
  ],
  approaches: [
    {
      id: "hashmap",
      name: "HashMap",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: [
        "Track visited values and their indices in a HashMap.",
        "Compute complement = target - nums[i] on every step.",
        "Return immediately when complement is already in the map.",
      ],
      steps: [
        "Initialize an empty HashMap.",
        "Iterate through nums with index i.",
        "Compute complement = target - nums[i].",
        "If complement exists in map, return [map.get(complement), i].",
        "Otherwise store nums[i] -> i in map.",
      ],
      javaCode: TWO_SUM_OPTIMAL_JAVA,
      pythonCode: TWO_SUM_OPTIMAL_PYTHON,
      dryRunColumns: ["i", "nums[i]", "complement", "in map?", "map"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const target = Number(input.target ?? 0);
        const sb = new StepBuilder();
        const map: Record<string, number> = {};

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { target, i: "-" },
          pointers: {},
          dataStructures: { array: nums, map, arrayLabel: "nums" },
          highlights: [],
          explanation: "Create an empty HashMap to store value -> index.",
          dryRun: { i: "-", "nums[i]": "-", complement: "-", "in map?": "-", map: "{}" },
        });

        for (let i = 0; i < nums.length; i++) {
          const val = nums[i];
          const comp = target - val;
          const exists = Object.prototype.hasOwnProperty.call(map, String(comp));

          sb.add({
            operation: "Check Complement",
            javaLines: [4, 5, 6],
            pythonLines: [4, 5, 6],
            variables: { i, "nums[i]": val, complement: comp, target },
            pointers: { i },
            dataStructures: { array: nums, map, arrayLabel: "nums" },
            highlights: [
              { target: "array", key: i, color: "blue", label: "cur" },
              ...(exists
                ? [
                    { target: "array", key: map[String(comp)], color: "green" as const, label: "match" },
                    { target: "map", key: String(comp), color: "green" as const, label: "found" },
                  ]
                : []),
            ],
            condition: `${comp} in map`,
            conditionResult: exists,
            explanation: exists
              ? `Found ${comp} at index ${map[String(comp)]}. Pair with index ${i}!`
              : `${comp} is not in the map yet.`,
            isIterationBoundary: true,
            dryRun: {
              i,
              "nums[i]": val,
              complement: comp,
              "in map?": exists ? "TRUE" : "FALSE",
              map: JSON.stringify(map),
            },
          });

          if (exists) {
            const ans = [map[String(comp)], i];
            sb.add({
              operation: "Return Result",
              javaLines: [7],
              pythonLines: [7],
              variables: { i, "nums[i]": val, complement: comp, result: ans },
              pointers: { i },
              dataStructures: { array: nums, map, arrayLabel: "nums" },
              highlights: [
                { target: "array", key: ans[0], color: "green", label: "ans[0]" },
                { target: "array", key: ans[1], color: "green", label: "ans[1]" },
                { target: "map", key: String(comp), color: "green" },
              ],
              explanation: `Return indices [${ans[0]}, ${ans[1]}] because ${nums[ans[0]]} + ${nums[ans[1]]} = ${target}.`,
              output: ans,
              isOutputStep: true,
              dryRun: {
                i,
                "nums[i]": val,
                complement: comp,
                "in map?": "RETURN",
                map: JSON.stringify(map),
              },
            });
            return sb.build();
          }

          map[String(val)] = i;
          sb.add({
            operation: "Insert into Map",
            javaLines: [9],
            pythonLines: [8],
            variables: { i, "nums[i]": val, complement: comp, target },
            pointers: { i },
            dataStructures: { array: nums, map, arrayLabel: "nums" },
            highlights: [
              { target: "array", key: i, color: "orange" },
              { target: "map", key: String(val), color: "orange", label: "put" },
            ],
            explanation: `Insert ${val} → index ${i} into the HashMap.`,
            dryRun: {
              i,
              "nums[i]": val,
              complement: comp,
              "in map?": "INSERT",
              map: JSON.stringify(map),
            },
          });
        }

        sb.add({
          operation: "No Pair Found",
          javaLines: [11],
          pythonLines: [9],
          variables: { target, result: [] },
          pointers: {},
          dataStructures: { array: nums, map, arrayLabel: "nums" },
          highlights: [],
          explanation: "Finished scanning all elements with no matching pair.",
          output: [],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
    {
      id: "brute-force",
      name: "Brute Force",
      isOptimal: false,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      intuition: [
        "Check every unique pair (i, j) with j > i.",
        "Simple and uses no extra memory, but repeats scans.",
      ],
      steps: [
        "Loop i from 0 to n - 1.",
        "Loop j from i + 1 to n - 1.",
        "If nums[i] + nums[j] == target, return [i, j].",
      ],
      javaCode: TWO_SUM_BRUTE_JAVA,
      pythonCode: TWO_SUM_BRUTE_PYTHON,
      dryRunColumns: ["i", "j", "sum", "match?"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const target = Number(input.target ?? 0);
        const sb = new StepBuilder();

        for (let i = 0; i < nums.length; i++) {
          for (let j = i + 1; j < nums.length; j++) {
            const sum = nums[i] + nums[j];
            const ok = sum === target;
            sb.add({
              operation: "Compare Pair",
              javaLines: [5],
              pythonLines: [6],
              variables: { i, j, sum, target },
              pointers: { i, j },
              dataStructures: { array: nums, arrayLabel: "nums" },
              highlights: [
                { target: "array", key: i, color: ok ? "green" : "yellow" },
                { target: "array", key: j, color: ok ? "green" : "yellow" },
              ],
              condition: `${nums[i]} + ${nums[j]} == ${target}`,
              conditionResult: ok,
              explanation: ok
                ? `Match! ${nums[i]} + ${nums[j]} = ${target}.`
                : `${nums[i]} + ${nums[j]} = ${sum} ≠ ${target}.`,
              isIterationBoundary: j === i + 1,
              dryRun: { i, j, sum, "match?": ok ? "TRUE" : "FALSE" },
            });
            if (ok) {
              sb.add({
                operation: "Return Result",
                javaLines: [6],
                pythonLines: [7],
                variables: { i, j, result: [i, j] },
                pointers: { i, j },
                dataStructures: { array: nums, arrayLabel: "nums" },
                highlights: [
                  { target: "array", key: i, color: "green", label: "ans[0]" },
                  { target: "array", key: j, color: "green", label: "ans[1]" },
                ],
                explanation: `Return indices [${i}, ${j}].`,
                output: [i, j],
                isOutputStep: true,
              });
              return sb.build();
            }
          }
        }
        sb.add({
          operation: "No Pair Found",
          javaLines: [10],
          pythonLines: [8],
          variables: { result: [] },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: "No pair sums to target.",
          output: [],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
