import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            if (last.containsKey(nums[i]) && i - last.get(nums[i]) <= k) {
                return true;
            }
            last.put(nums[i], i);
        }
        return false;
    }
}`;

const PYTHON = `class Solution:
    def containsNearbyDuplicate(self, nums: list[int], k: int) -> bool:
        last: dict[int, int] = {}
        for i, x in enumerate(nums):
            if x in last and i - last[x] <= k:
                return True
            last[x] = i
        return False`;

export const containsDuplicateIIProblem: ProblemDefinition = {
  id: 219,
  slug: "contains-duplicate-ii",
  title: "Contains Duplicate II",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Last Seen Index Map",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/contains-duplicate-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/contains-duplicate-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0219.Contains%20Duplicate%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/219/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/contains-duplicate-ii" },
  ],
  explanation: {
    problem: "Return true if there exist distinct indices i and j with nums[i] == nums[j] and |i - j| <= k.",
    intuition: ["Store each value's most recent index in a HashMap.", "On seeing a value again, check if i - last[x] <= k.", "Update last[x] = i so future checks use the closest index."],
    whyItWorks: "Checking against the most recent occurrence maximizes the chance that distance is <= k.",
    commonMistake: ["Using < k instead of <= k misses exact distance matches."],
    edgeCases: ["k = 0 → always false", "Distance equals k exactly → true"],
    followUps: [{ question: "Optimize space to O(k)?", answer: "Keep a sliding HashSet of size at most k." }],
    hints: ["Check i - last[nums[i]] <= k before updating last."],
  },
  inputFields: [
    { key: "nums", label: "nums", type: "number-array", placeholder: "1, 2, 3, 1" },
    { key: "k", label: "k", type: "number", placeholder: "3" },
  ],
  validateInput: (input) => (Array.isArray(input.nums) && Number(input.k) >= 0 ? null : "Provide nums array and k >= 0."),
  examples: [
    { name: "Found", inputLabel: "nums=[1,2,3,1], k=3", input: { nums: [1, 2, 3, 1], k: 3 }, expectedOutput: true },
    { name: "Too Far", inputLabel: "nums=[1,2,3,1,2,3], k=2", input: { nums: [1, 2, 3, 1, 2, 3], k: 2 }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "last-index-map",
      name: "Last Index Map",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Track last index of every seen value."],
      steps: ["Loop i through nums.", "If seen within distance k, return true.", "Update last[nums[i]] = i."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "val", "dist", "ok"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [1, 2, 3, 1]).map(Number);
        const k = Number(input.k ?? 3);
        const last: Record<string, number> = {};
        const sb = new StepBuilder();

        for (let i = 0; i < nums.length; i++) {
          const x = nums[i];
          const prev = last[String(x)];
          const dist = prev !== undefined ? i - prev : null;
          if (dist !== null && dist <= k) {
            sb.add({
              operation: `Duplicate ${x} (dist=${dist})`,
              javaLines: [5, 6],
              pythonLines: [5, 6],
              variables: { i, x, prev, dist, k, result: true },
              pointers: { l: prev, r: i },
              dataStructures: { array: nums, arrayLabel: "nums", map: { ...last }, mapTitle: "last index" },
              highlights: [
                { target: "array", key: prev, color: "green", label: "prev" },
                { target: "array", key: i, color: "green", label: "cur" },
              ],
              condition: `${i} - ${prev} <= ${k}`,
              conditionResult: true,
              explanation: `Found ${x} at ${prev} and ${i} with distance ${dist} <= ${k} — return true.`,
              output: true,
              isOutputStep: true,
              dryRun: { i, val: x, dist, ok: "true" },
            });
            return sb.build();
          }
          last[String(x)] = i;
          sb.add({
            operation: `Put ${x} → ${i}`,
            javaLines: [8],
            pythonLines: [7],
            variables: { i, x, k, dist: dist ?? "-" },
            pointers: { i },
            dataStructures: { array: nums, arrayLabel: "nums", map: { ...last }, mapTitle: "last index" },
            highlights: [{ target: "array", key: i, color: "blue", label: String(x) }],
            explanation: dist !== null ? `Previous ${x} was at ${prev} (dist=${dist} > ${k}). Update last[${x}] = ${i}.` : `Store ${x} → index ${i}.`,
            isIterationBoundary: true,
            dryRun: { i, val: x, dist: dist ?? "-", ok: "false" },
          });
        }

        sb.add({
          operation: "Return false",
          javaLines: [10],
          pythonLines: [8],
          variables: { result: false },
          dataStructures: { array: nums, arrayLabel: "nums", map: { ...last }, mapTitle: "last index" },
          explanation: `No duplicate pair within distance ${k} — return false.`,
          output: false,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
