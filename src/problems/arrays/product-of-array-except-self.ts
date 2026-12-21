import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        int prefix = 1;
        for (int i = 0; i < n; i++) { res[i] = prefix; prefix *= nums[i]; }
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) { res[i] *= suffix; suffix *= nums[i]; }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        n = len(nums)
        res = [1] * n
        prefix = 1
        for i in range(n):
            res[i] = prefix; prefix *= nums[i]
        suffix = 1
        for i in range(n - 1, -1, -1):
            res[i] *= suffix; suffix *= nums[i]
        return res`;

export const productExceptSelfProblem: ProblemDefinition = {
  id: 238,
  slug: "product-of-array-except-self",
  title: "Product of Array Except Self",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Prefix × Suffix Two-Pass",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/product-of-array-except-self/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/product-of-array-except-self/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0238.Product%20of%20Array%20Except%20Self" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/238/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/products-of-array-discluding-self" },
  ],
  explanation: {
    problem: "Return an array where res[i] equals the product of all elements of nums except nums[i], without using division.",
    intuition: ["Pass 1 (left → right): write running prefix product into res[i].", "Pass 2 (right → left): multiply res[i] by running suffix product.", "Zeroes work naturally without division."],
    whyItWorks: "Product except self = (product of everything left of i) × (product of everything right of i).",
    commonMistake: ["Using totalProduct / nums[i] crashes on zeroes."],
    edgeCases: ["One zero leaves only that index non-zero", "Two zeroes return all zeroes"],
    followUps: [{ question: "Extra space?", answer: "O(1) excluding the output array." }],
    hints: ["Multiply prefix pass left-to-right and suffix pass right-to-left."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "1, 2, 3, 4" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide nums."),
  examples: [
    { name: "[1,2,3,4]", inputLabel: "[1,2,3,4]", input: { nums: [1, 2, 3, 4] }, expectedOutput: [24, 12, 8, 6] },
    { name: "With Zero", inputLabel: "[-1,1,0,-3,3]", input: { nums: [-1, 1, 0, -3, 3] }, expectedOutput: [0, 0, 9, 0, 0] },
  ],
  approaches: [
    {
      id: "prefix-suffix",
      name: "Prefix & Suffix",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1) extra",
      intuition: ["Store left prefix product, then multiply by right suffix product."],
      steps: ["Pass 1: res[i] = prefix; prefix *= nums[i].", "Pass 2: res[i] *= suffix; suffix *= nums[i]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pass", "i", "factor", "res[i]"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [1, 2, 3, 4]).map(Number);
        const n = nums.length;
        const res = Array(n).fill(1);
        const sb = new StepBuilder();

        let prefix = 1;
        for (let i = 0; i < n; i++) {
          res[i] = prefix;
          sb.add({
            operation: `Prefix res[${i}] = ${res[i]}`,
            javaLines: [6],
            pythonLines: [7],
            variables: { i, prefix, nextPrefix: prefix * nums[i] },
            pointers: { i },
            dataStructures: { array: [...res], arrayLabel: "res (prefix)", ans: [...res] },
            highlights: [{ target: "array", key: i, color: "blue", label: String(res[i]) }],
            explanation: `Left prefix before index ${i} is ${prefix}.`,
            dryRun: { pass: "prefix", i, factor: prefix, "res[i]": res[i] },
          });
          prefix *= nums[i];
        }

        let suffix = 1;
        for (let i = n - 1; i >= 0; i--) {
          res[i] *= suffix;
          if (Object.is(res[i], -0)) res[i] = 0;
          sb.add({
            operation: `Suffix res[${i}] = ${res[i]}`,
            javaLines: [8],
            pythonLines: [10],
            variables: { i, suffix, val: res[i] },
            pointers: { i },
            dataStructures: { array: [...res], arrayLabel: "res (prefix×suffix)", ans: [...res] },
            highlights: [{ target: "array", key: i, color: "green", label: String(res[i]) }],
            explanation: `Multiply res[${i}] by right suffix ${suffix} → ${res[i]}.`,
            isIterationBoundary: true,
            dryRun: { pass: "suffix", i, factor: suffix, "res[i]": res[i] },
          });
          suffix *= nums[i];
        }

        sb.add({
          operation: "Return products",
          javaLines: [9],
          pythonLines: [11],
          variables: { result: res },
          dataStructures: { array: [...res], arrayLabel: "result", ans: [...res] },
          explanation: `Final result: [${res.join(", ")}].`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
