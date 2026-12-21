import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder, arrOfNum, makeNCProblem, numVal, strVal } from "./helpers";

function parseJson<T>(val: unknown, fallback: T): T {
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return (val as T) ?? fallback;
}

export const NC_DP: ProblemDefinition[] = [
  // ── 1-D Dynamic Programming (+11) ──
  makeNCProblem({
    id: 746,
    slug: "min-cost-climbing-stairs",
    title: "Min Cost Climbing Stairs",
    difficulty: "Easy",
    category: "1d-dp",
    pattern: "1D Linear DP",
    visualizer: "dp",
    approachId: "dp-min-cost-stairs",
    approachName: "Rolling Two-Step DP",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Given step costs, you may climb 1 or 2 steps and start at index 0 or 1. Return the minimum cost to reach past the last step.",
    intuition: [
      "dp[i] is the cheapest cost to reach step i.",
      "To arrive at step i, come from i-1 (pay cost[i-1]) or i-2 (pay cost[i-2]).",
      "Answer is dp[n], one step past the end.",
    ],
    whyItWorks: "Optimal substructure lets each step choose the cheaper of its two immediate predecessors.",
    commonMistake: ["Returning dp[n - 1] instead of reaching past the top at dp[n]."],
    edgeCases: ["Two stairs [10, 15] → 10"],
    followUp: ["How to reduce space to O(1)?", "Keep only prev2 and prev1 instead of the whole array."],
    hint: "dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2]).",
    javaCode: `class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int prev2 = 0, prev1 = 0;
        for (int i = 2; i <= cost.length; i++) {
            int cur = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
    pythonCode: `class Solution:
    def minCostClimbingStairs(self, cost: list[int]) -> int:
        prev2, prev1 = 0, 0
        for i in range(2, len(cost) + 1):
            prev2, prev1 = prev1, min(prev1 + cost[i - 1], prev2 + cost[i - 2])
        return prev1`,
    inputFields: [{ key: "cost", label: "cost", type: "number-array", placeholder: "[10,15,20]" }],
    examples: [
      { name: "Example 1", inputLabel: "[10,15,20]", input: { cost: [10, 15, 20] }, expectedOutput: 15 },
      { name: "Example 2", inputLabel: "[1,100,1,1,1,100,1,1,100,1]", input: { cost: [1, 100, 1, 1, 1, 100, 1, 1, 100, 1] }, expectedOutput: 6 },
    ],
    dryRunColumns: ["i", "from1", "from2", "dp[i]"],
    simulate: (input) => {
      const cost = arrOfNum(input.cost, [10, 15, 20]);
      const n = cost.length;
      const dp: (number | null)[] = new Array(n + 1).fill(null);
      dp[0] = 0;
      dp[1] = 0;
      const sb = new StepBuilder();
      for (let i = 2; i <= n; i++) {
        const f1 = (dp[i - 1] ?? 0) + cost[i - 1];
        const f2 = (dp[i - 2] ?? 0) + cost[i - 2];
        dp[i] = Math.min(f1, f2);
        sb.add({
          operation: `dp[${i}] = min(${f1}, ${f2})`,
          javaLines: [5, 6, 7],
          pythonLines: [5],
          variables: { i, from1: f1, from2: f2, val: dp[i] },
          dataStructures: { array: cost, arrayLabel: "cost[]", dp: [...dp], dpLabel: "dp[]", formula: `min(${dp[i - 1]}+${cost[i - 1]}, ${dp[i - 2]}+${cost[i - 2]}) = ${dp[i]}` },
          highlights: [{ target: "dp", key: i, color: "blue" }, { target: "dp", key: i - 1, color: "yellow" }, { target: "dp", key: i - 2, color: "yellow" }],
          explanation: `Step ${i} min cost is ${dp[i]} (${f1 <= f2 ? "from i-1" : "from i-2"}).`,
          isIterationBoundary: true,
          dryRun: { i, from1: f1, from2: f2, "dp[i]": dp[i] ?? 0 },
        });
      }
      const ans = dp[n] ?? 0;
      sb.add({ operation: `Return ${ans}`, javaLines: [9], pythonLines: [6], variables: { result: ans }, dataStructures: { array: cost, arrayLabel: "cost[]", dp: [...dp] }, highlights: [{ target: "dp", key: n, color: "green" }], explanation: `Minimum cost to reach the top is ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1137,
    slug: "n-th-tribonacci-number",
    title: "N-th Tribonacci Number",
    difficulty: "Easy",
    category: "1d-dp",
    pattern: "Rolling 3-State DP",
    visualizer: "dp",
    approachId: "tribonacci-rolling",
    approachName: "Iterative 3-Variable DP",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Given T0=0, T1=1, T2=1, and Tn = Tn-1 + Tn-2 + Tn-3, return Tn.",
    intuition: ["Keep the last 3 values (a, b, c).", "Advance each iteration as (a, b, c) → (b, c, a+b+c).", "Avoid exponential recursion by computing bottom-up."],
    whyItWorks: "Each term depends strictly on the preceding three values.",
    commonMistake: ["Off-by-one when n is 0, 1, or 2."],
    edgeCases: ["n=0 → 0", "n=1 → 1", "n=2 → 1"],
    followUp: ["Can you solve in O(log n)?", "Use 3×3 matrix exponentiation."],
    hint: "Handle n < 2 directly, then roll (a, b, c) = (b, c, a+b+c).",
    javaCode: `class Solution {
    public int tribonacci(int n) {
        if (n < 2) return n;
        int a = 0, b = 1, c = 1;
        for (int i = 3; i <= n; i++) {
            int next = a + b + c;
            a = b; b = c; c = next;
        }
        return c;
    }
}`,
    pythonCode: `class Solution:
    def tribonacci(self, n: int) -> int:
        if n < 2: return n
        a, b, c = 0, 1, 1
        for _ in range(3, n + 1):
            a, b, c = b, c, a + b + c
        return c`,
    inputFields: [{ key: "n", label: "n", type: "number", placeholder: "4" }],
    examples: [
      { name: "n = 4", inputLabel: "n=4", input: { n: 4 }, expectedOutput: 4 },
      { name: "n = 10", inputLabel: "n=10", input: { n: 10 }, expectedOutput: 149 },
    ],
    dryRunColumns: ["i", "sum"],
    simulate: (input) => {
      const n = Math.min(30, Math.max(0, numVal(input.n, 4)));
      const sb = new StepBuilder();
      if (n < 2) {
        sb.add({ operation: `Return ${n}`, javaLines: [3], pythonLines: [3], variables: { result: n }, dataStructures: { dp: [0, 1].slice(0, n + 1) }, explanation: `Base case T${n} = ${n}.`, output: n, isOutputStep: true });
        return sb.build();
      }
      const dp: (number | null)[] = new Array(n + 1).fill(null);
      dp[0] = 0; dp[1] = 1; dp[2] = 1;
      for (let i = 3; i <= n; i++) {
        dp[i] = (dp[i - 1] ?? 0) + (dp[i - 2] ?? 0) + (dp[i - 3] ?? 0);
        if (i <= 12 || i === n) {
          sb.add({
            operation: `T(${i}) = ${dp[i]}`,
            javaLines: [6, 7],
            pythonLines: [6],
            variables: { i, a: dp[i - 3], b: dp[i - 2], c: dp[i - 1], next: dp[i] },
            dataStructures: { dp: dp.slice(0, Math.min(n + 1, 13)), formula: `${dp[i - 3]}+${dp[i - 2]}+${dp[i - 1]} = ${dp[i]}` },
            highlights: [{ target: "dp", key: Math.min(i, 12), color: "blue" }],
            explanation: `Sum of previous 3 terms gives T(${i}) = ${dp[i]}.`,
            isIterationBoundary: true,
            dryRun: { i, sum: dp[i] ?? 0 },
          });
        }
      }
      const ans = dp[n] ?? 0;
      sb.add({ operation: `Return ${ans}`, javaLines: [9], pythonLines: [7], variables: { result: ans }, dataStructures: { dp: dp.slice(0, Math.min(n + 1, 13)) }, explanation: `T(${n}) = ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 213,
    slug: "house-robber-ii",
    title: "House Robber II",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "Circular House Robber",
    visualizer: "dp",
    approachId: "rob-two-passes",
    approachName: "Split Circle into Two Lines",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Houses sit in a circle so the first and last are adjacent. Return the max money you can rob without robbing two adjacent houses.",
    intuition: ["You cannot rob both index 0 and index n-1.", "Run linear House Robber on [0..n-2] and again on [1..n-1].", "Return the maximum of both runs."],
    whyItWorks: "Breaking the circle removes the only extra adjacency constraint while covering every valid choice.",
    commonMistake: ["Forgetting single-house edge case nums.length == 1."],
    edgeCases: ["[5] → 5", "[1,2] → 2"],
    followUp: ["What about houses arranged in a binary tree?", "House Robber III (#337) returns (rob, skip) pairs via post-order DFS."],
    hint: "Return max(rob(nums[0..n-2]), rob(nums[1..n-1])).",
    javaCode: `class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        return Math.max(helper(nums, 0, nums.length - 2), helper(nums, 1, nums.length - 1));
    }
    private int helper(int[] nums, int l, int r) {
        int prev2 = 0, prev1 = 0;
        for (int i = l; i <= r; i++) {
            int cur = Math.max(prev1, prev2 + nums[i]);
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
}`,
    pythonCode: `class Solution:
    def rob(self, nums: list[int]) -> int:
        if len(nums) == 1: return nums[0]
        def helper(arr: list[int]) -> int:
            p2 = p1 = 0
            for x in arr: p2, p1 = p1, max(p1, p2 + x)
            return p1
        return max(helper(nums[:-1]), helper(nums[1:]))`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[2,3,2]" }],
    examples: [
      { name: "Example 1", inputLabel: "[2,3,2]", input: { nums: [2, 3, 2] }, expectedOutput: 3 },
      { name: "Example 2", inputLabel: "[1,2,3,1]", input: { nums: [1, 2, 3, 1] }, expectedOutput: 4 },
    ],
    dryRunColumns: ["pass", "range", "best"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [2, 3, 2]);
      const sb = new StepBuilder();
      if (nums.length === 1) {
        sb.add({ operation: `Return ${nums[0]}`, javaLines: [3], pythonLines: [3], variables: { result: nums[0] }, dataStructures: { array: nums }, explanation: "Only one house exists.", output: nums[0], isOutputStep: true });
        return sb.build();
      }
      const run = (label: string, arr: number[]) => {
        let p2 = 0, p1 = 0;
        const trace: number[] = [];
        for (let i = 0; i < arr.length; i++) {
          const x = arr[i];
          const c = Math.max(p1, p2 + x);
          trace.push(c);
          sb.add({
            operation: `${label} h[${i}]=${x} → ${c}`,
            javaLines: [9, 10],
            pythonLines: [5],
            variables: { pass: label, i, val: x, skip: p1, rob: p2 + x, best: c },
            dataStructures: { array: nums, arrayLabel: "houses", dp: [...trace], dpLabel: `${label} dp[]`, formula: `max(${p1}, ${p2}+${x}) = ${c}` },
            highlights: [{ target: "dp", key: i, color: c === p2 + x ? "green" : "blue" }],
            explanation: `${label}: skip (${p1}) vs rob (${p2}+${x}) → ${c}.`,
            isIterationBoundary: true,
            dryRun: { pass: label, range: `idx ${i}`, best: c },
          });
          p2 = p1;
          p1 = c;
        }
        return p1;
      };
      const bestA = run("A[0..n-2]", nums.slice(0, -1));
      const bestB = run("B[1..n-1]", nums.slice(1));
      const ans = Math.max(bestA, bestB);
      sb.add({ operation: `Return max(${bestA},${bestB})=${ans}`, javaLines: [4], pythonLines: [8], variables: { result: ans, bestA, bestB }, dataStructures: { array: nums, dp: [bestA, bestB], dpLabel: "candidates" }, highlights: [{ target: "dp", key: bestA >= bestB ? 0 : 1, color: "green" }], explanation: `Best circular haul is ${ans}.`, output: ans, isOutputStep: true, dryRun: { pass: "ans", range: "max(A,B)", best: ans } });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 647,
    slug: "palindromic-substrings",
    title: "Palindromic Substrings",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "Expand Around Center",
    visualizer: "array",
    approachId: "expand-center-count",
    approachName: "Odd & Even Center Expansion",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
    problem: "Count how many substrings of s are palindromes.",
    intuition: ["Every palindrome expands symmetrically from its center.", "There are 2n - 1 centers: n single characters (odd) and n - 1 gaps (even).", "Expand while s[l] == s[r] and increment count for every match."],
    whyItWorks: "Each palindromic substring maps uniquely to exactly one center.",
    commonMistake: ["Forgetting even-length centers (i, i + 1)."],
    edgeCases: ["'aaa' → 6 palindromes ('a','a','a','aa','aa','aaa')"],
    followUp: ["Can you solve in O(n)?", "Manacher's algorithm computes all radii in linear time."],
    hint: "Expand around (i, i) and (i, i+1), incrementing count on every equal pair.",
    javaCode: `class Solution {
    public int countSubstrings(String s) {
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            count += expand(s, i, i);
            count += expand(s, i, i + 1);
        }
        return count;
    }
    private int expand(String s, int l, int r) {
        int c = 0;
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            c++; l--; r++;
        }
        return c;
    }
}`,
    pythonCode: `class Solution:
    def countSubstrings(self, s: str) -> int:
        def expand(l: int, r: int) -> int:
            c = 0
            while l >= 0 and r < len(s) and s[l] == s[r]:
                c += 1; l -= 1; r += 1
            return c
        return sum(expand(i, i) + expand(i, i + 1) for i in range(len(s)))`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "aaa" }],
    examples: [
      { name: "Example 1", inputLabel: '"abc"', input: { s: "abc" }, expectedOutput: 3 },
      { name: "Example 2", inputLabel: '"aaa"', input: { s: "aaa" }, expectedOutput: 6 },
    ],
    dryRunColumns: ["center", "found", "total"],
    simulate: (input) => {
      const s = strVal(input.s, "aaa");
      const sb = new StepBuilder();
      let total = 0;
      const expand = (l: number, r: number) => {
        const list: string[] = [];
        while (l >= 0 && r < s.length && s[l] === s[r]) { list.push(s.slice(l, r + 1)); l--; r++; }
        return list;
      };
      for (let i = 0; i < s.length; i++) {
        const odd = expand(i, i);
        const even = expand(i, i + 1);
        total += odd.length + even.length;
        sb.add({
          operation: `Center ${i} ('${s[i]}')`,
          javaLines: [5, 6, 13],
          pythonLines: [6, 8],
          variables: { i, odd: odd.length, even: even.length, total },
          pointers: { i },
          dataStructures: { array: s.split(""), arrayLabel: "s", ans: [...odd, ...even] },
          highlights: [{ target: "array", key: i, color: "green" }],
          explanation: `Found ${[...odd, ...even].join(", ")} around index ${i}. Total = ${total}.`,
          isIterationBoundary: true,
          dryRun: { center: i, found: odd.length + even.length, total },
        });
      }
      sb.add({ operation: `Return ${total}`, javaLines: [8], pythonLines: [8], variables: { result: total }, dataStructures: { array: s.split("") }, explanation: `Total palindromic substrings: ${total}.`, output: total, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 91,
    slug: "decode-ways",
    title: "Decode Ways",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "String Partition DP",
    visualizer: "dp",
    approachId: "dp-decode",
    approachName: "Linear Prefix Decode DP",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Given digits mapped via A=1..Z=26, return how many ways string s can be decoded.",
    intuition: ["dp[i] = number of ways to decode prefix s[0..i-1].", "If s[i-1] != '0', add dp[i-1] (single digit).", "If two-digit s[i-2..i-1] is between 10 and 26, add dp[i-2]."],
    whyItWorks: "Every valid decoding ends with either a 1-digit (1..9) or 2-digit (10..26) letter.",
    commonMistake: ["Treating leading '0' or '06' as valid single or double-digit codes."],
    edgeCases: ["'06' → 0", "'10' → 1"],
    followUp: ["How to cut space to O(1)?", "Only dp[i-1] and dp[i-2] are needed at each step."],
    hint: "Add dp[i-1] if single digit in 1..9, and dp[i-2] if two digits in 10..26.",
    javaCode: `class Solution {
    public int numDecodings(String s) {
        int n = s.length();
        int[] dp = new int[n + 1];
        dp[0] = 1;
        dp[1] = s.charAt(0) == '0' ? 0 : 1;
        for (int i = 2; i <= n; i++) {
            int one = s.charAt(i - 1) - '0';
            int two = Integer.parseInt(s.substring(i - 2, i));
            if (one >= 1) dp[i] += dp[i - 1];
            if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
        }
        return dp[n];
    }
}`,
    pythonCode: `class Solution:
    def numDecodings(self, s: str) -> int:
        n = len(s)
        dp = [0] * (n + 1)
        dp[0], dp[1] = 1, 0 if s[0] == "0" else 1
        for i in range(2, n + 1):
            if s[i - 1] != "0": dp[i] += dp[i - 1]
            if 10 <= int(s[i - 2:i]) <= 26: dp[i] += dp[i - 2]
        return dp[n]`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "226" }],
    examples: [
      { name: "Example 1", inputLabel: '"12"', input: { s: "12" }, expectedOutput: 2 },
      { name: "Example 2", inputLabel: '"226"', input: { s: "226" }, expectedOutput: 3 },
      { name: "Leading Zero", inputLabel: '"06"', input: { s: "06" }, expectedOutput: 0 },
    ],
    dryRunColumns: ["i", "one", "two", "dp[i]"],
    simulate: (input) => {
      const s = strVal(input.s, "226");
      const n = s.length;
      const dp: number[] = new Array(n + 1).fill(0);
      dp[0] = 1;
      dp[1] = s[0] === "0" ? 0 : 1;
      const sb = new StepBuilder();
      for (let i = 2; i <= n; i++) {
        const one = Number(s[i - 1]);
        const two = Number(s.slice(i - 2, i));
        if (one >= 1) dp[i] += dp[i - 1];
        if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
        sb.add({
          operation: `i=${i}: '${s[i - 1]}' / '${s.slice(i - 2, i)}'`,
          javaLines: [10, 11],
          pythonLines: [7, 8],
          variables: { i, one, two, ways: dp[i] },
          dataStructures: { array: s.split(""), arrayLabel: "s", dp: [...dp], dpLabel: "dp[]", formula: `dp[${i}] = ${dp[i]}` },
          highlights: [{ target: "dp", key: i, color: "blue" }],
          explanation: `one=${one} (${one >= 1 ? "valid" : "skip"}), two=${two} (${two >= 10 && two <= 26 ? "valid" : "skip"}) → dp[${i}]=${dp[i]}.`,
          isIterationBoundary: true,
          dryRun: { i, one, two, "dp[i]": dp[i] },
        });
      }
      sb.add({ operation: `Return ${dp[n]}`, javaLines: [13], pythonLines: [9], variables: { result: dp[n] }, dataStructures: { array: s.split(""), dp: [...dp] }, highlights: [{ target: "dp", key: n, color: "green" }], explanation: `${dp[n]} valid decoding(s).`, output: dp[n], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 152,
    slug: "maximum-product-subarray",
    title: "Maximum Product Subarray",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "Track Min & Max Product",
    visualizer: "kadane",
    approachId: "max-min-prod",
    approachName: "Dual CurMax / CurMin DP",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Find the contiguous subarray with the largest product and return that product.",
    intuition: ["A negative number flips the smallest (most negative) product into the largest!", "Track both curMax and curMin ending at index i.", "At each x, compute max/min among (x, x*curMax, x*curMin)."],
    whyItWorks: "Tracking both extremes captures sign flips from negatives and fresh starts after zeros.",
    commonMistake: ["Overwriting curMax before computing curMin with the old curMax."],
    edgeCases: ["Contains 0: [-2, 0, -1] → 0", "Two negatives multiply positive"],
    followUp: ["What if all elements are integers?", "Products stay exact integers with 0 simply resetting both states."],
    hint: "Save old curMax in temp before updating curMax and curMin.",
    javaCode: `class Solution {
    public int maxProduct(int[] nums) {
        int curMax = nums[0], curMin = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            int x = nums[i];
            int prevMax = curMax;
            curMax = Math.max(x, Math.max(prevMax * x, curMin * x));
            curMin = Math.min(x, Math.min(prevMax * x, curMin * x));
            best = Math.max(best, curMax);
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def maxProduct(self, nums: list[int]) -> int:
        cur_max = cur_min = best = nums[0]
        for x in nums[1:]:
            prev_max = cur_max
            cur_max = max(x, prev_max * x, cur_min * x)
            cur_min = min(x, prev_max * x, cur_min * x)
            best = max(best, cur_max)
        return best`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[2,3,-2,4]" }],
    examples: [
      { name: "Example 1", inputLabel: "[2,3,-2,4]", input: { nums: [2, 3, -2, 4] }, expectedOutput: 6 },
      { name: "With Zero", inputLabel: "[-2,0,-1]", input: { nums: [-2, 0, -1] }, expectedOutput: 0 },
    ],
    dryRunColumns: ["i", "x", "max", "min", "best"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [2, 3, -2, 4]);
      let curMax = nums[0], curMin = nums[0], best = nums[0];
      const sb = new StepBuilder();
      for (let i = 1; i < nums.length; i++) {
        const x = nums[i];
        const pm = curMax;
        curMax = Math.max(x, pm * x, curMin * x);
        curMin = Math.min(x, pm * x, curMin * x);
        best = Math.max(best, curMax);
        sb.add({
          operation: `x=${x} → [${curMin}, ${curMax}]`,
          javaLines: [7, 8, 9],
          pythonLines: [6, 7, 8],
          variables: { i, x, curMax, curMin, best },
          pointers: { i },
          dataStructures: { array: nums, arrayLabel: "nums", ans: best },
          highlights: [{ target: "array", key: i, color: x < 0 ? "orange" : "blue" }],
          explanation: `curMax=${curMax}, curMin=${curMin}, best=${best}.`,
          isIterationBoundary: true,
          dryRun: { i, x, max: curMax, min: curMin, best },
        });
      }
      sb.add({ operation: `Return ${best}`, javaLines: [11], pythonLines: [9], variables: { result: best }, dataStructures: { array: nums }, explanation: `Maximum subarray product is ${best}.`, output: best, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 416,
    slug: "partition-equal-subset-sum",
    title: "Partition Equal Subset Sum",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "0/1 Knapsack Subset Sum",
    visualizer: "dp",
    approachId: "subset-sum-dp",
    approachName: "1D Boolean Knapsack",
    timeComplexity: "O(n · sum)",
    spaceComplexity: "O(sum)",
    problem: "Return true if nums can be partitioned into two subsets with equal sum.",
    intuition: ["If total sum is odd, equal split is impossible.", "Otherwise check whether any subset sums to target = total / 2.", "Update dp[s] backwards so each number is used at most once."],
    whyItWorks: "Backward iteration guarantees dp[s - x] reflects only prior items (0/1 constraint).",
    commonMistake: ["Looping forwards allows reusing the same number multiple times."],
    edgeCases: ["Odd total → false", "[1,1] → true"],
    followUp: ["Why backwards?", "Prevents overwriting dp[s-x] before reading it in the same iteration."],
    hint: "If sum % 2 != 0 return false; run backward 1D DP to target = sum / 2.",
    javaCode: `class Solution {
    public boolean canPartition(int[] nums) {
        int sum = 0;
        for (int x : nums) sum += x;
        if (sum % 2 != 0) return false;
        int target = sum / 2;
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        for (int x : nums)
            for (int s = target; s >= x; s--)
                dp[s] |= dp[s - x];
        return dp[target];
    }
}`,
    pythonCode: `class Solution:
    def canPartition(self, nums: list[int]) -> bool:
        total = sum(nums)
        if total % 2: return False
        target = total // 2
        dp = [False] * (target + 1)
        dp[0] = True
        for x in nums:
            for s in range(target, x - 1, -1):
                dp[s] = dp[s] or dp[s - x]
        return dp[target]`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,5,11,5]" }],
    examples: [
      { name: "Can Split", inputLabel: "[1,5,11,5]", input: { nums: [1, 5, 11, 5] }, expectedOutput: true },
      { name: "Cannot Split", inputLabel: "[1,2,3,5]", input: { nums: [1, 2, 3, 5] }, expectedOutput: false },
    ],
    dryRunColumns: ["num", "reachable"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 5, 11, 5]);
      const sum = nums.reduce((a, b) => a + b, 0);
      const sb = new StepBuilder();
      if (sum % 2 !== 0) {
        sb.add({ operation: `Odd sum ${sum} → false`, javaLines: [5], pythonLines: [4], variables: { sum }, dataStructures: { array: nums }, explanation: "Odd total cannot split into two equal integers.", output: false, isOutputStep: true });
        return sb.build();
      }
      const target = sum / 2;
      const dp = new Array<boolean>(target + 1).fill(false);
      dp[0] = true;
      for (const x of nums) {
        for (let s = target; s >= x; s--) dp[s] = dp[s] || dp[s - x];
        const reach = dp.map((v, i) => (v ? i : -1)).filter((v) => v >= 0);
        sb.add({
          operation: `Include ${x}`,
          javaLines: [10, 11],
          pythonLines: [9, 10],
          variables: { x, target, hitTarget: dp[target] },
          dataStructures: { array: nums, arrayLabel: "nums", dp: dp.map((v) => (v ? "T" : "·")), dpLabel: `target=${target}` },
          highlights: dp[target] ? [{ target: "dp", key: target, color: "green" }] : [],
          explanation: `Reachable sums after ${x}: [${reach.slice(0, 12).join(", ")}].`,
          isIterationBoundary: true,
          dryRun: { num: x, reachable: reach.length },
        });
      }
      sb.add({ operation: `Return ${dp[target]}`, javaLines: [12], pythonLines: [11], variables: { result: dp[target] }, dataStructures: { dp: dp.map((v) => (v ? "T" : "·")) }, explanation: dp[target] ? `Target sum ${target} is achievable!` : `Target sum ${target} cannot be formed.`, output: dp[target], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 377,
    slug: "combination-sum-iv",
    title: "Combination Sum IV",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "Ordered Sum DP",
    visualizer: "dp",
    approachId: "comb-sum-iv-dp",
    approachName: "Outer-Target Bottom-Up DP",
    timeComplexity: "O(target · n)",
    spaceComplexity: "O(target)",
    problem: "Count the number of ordered sequences (permutations) of nums that add up to target.",
    intuition: ["Order matters, so loop total from 1..target on the outside.", "For each total, try appending every num <= total.", "dp[total] += dp[total - num]."],
    whyItWorks: "Putting total in the outer loop counts every distinct ordering of ending elements.",
    commonMistake: ["Looping nums outer computes unordered combinations (Coin Change II) instead."],
    edgeCases: ["target = 0 → 1 empty sequence"],
    followUp: ["What if negative numbers exist?", "Cycle sums could yield infinite sequences; require a max length constraint."],
    hint: "Outer loop t = 1..target, inner loop num in nums.",
    javaCode: `class Solution {
    public int combinationSum4(int[] nums, int target) {
        int[] dp = new int[target + 1];
        dp[0] = 1;
        for (int t = 1; t <= target; t++)
            for (int x : nums)
                if (t >= x) dp[t] += dp[t - x];
        return dp[target];
    }
}`,
    pythonCode: `class Solution:
    def combinationSum4(self, nums: list[int], target: int) -> int:
        dp = [0] * (target + 1)
        dp[0] = 1
        for t in range(1, target + 1):
            for x in nums:
                if t >= x: dp[t] += dp[t - x]
        return dp[target]`,
    inputFields: [
      { key: "nums", label: "nums", type: "number-array", placeholder: "[1,2,3]" },
      { key: "target", label: "target", type: "number", placeholder: "4" },
    ],
    examples: [{ name: "Example 1", inputLabel: "[1,2,3], target=4", input: { nums: [1, 2, 3], target: 4 }, expectedOutput: 7 }],
    dryRunColumns: ["t", "dp[t]"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 2, 3]);
      const target = Math.min(20, numVal(input.target, 4));
      const dp = new Array(target + 1).fill(0);
      dp[0] = 1;
      const sb = new StepBuilder();
      for (let t = 1; t <= target; t++) {
        for (const x of nums) if (t >= x) dp[t] += dp[t - x];
        sb.add({
          operation: `dp[${t}] = ${dp[t]}`,
          javaLines: [5, 6, 7],
          pythonLines: [5, 6, 7],
          variables: { t, ways: dp[t] },
          dataStructures: { array: nums, arrayLabel: "nums", dp: [...dp], formula: `dp[${t}] = Σ dp[${t}-x] = ${dp[t]}` },
          highlights: [{ target: "dp", key: t, color: "blue" }],
          explanation: `${dp[t]} ordered sequence(s) sum to ${t}.`,
          isIterationBoundary: true,
          dryRun: { t, "dp[t]": dp[t] },
        });
      }
      sb.add({ operation: `Return ${dp[target]}`, javaLines: [8], pythonLines: [8], variables: { result: dp[target] }, dataStructures: { dp: [...dp] }, highlights: [{ target: "dp", key: target, color: "green" }], explanation: `Total ordered ways: ${dp[target]}.`, output: dp[target], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 279,
    slug: "perfect-squares",
    title: "Perfect Squares",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "Unbounded Knapsack Min Count",
    visualizer: "dp",
    approachId: "dp-squares",
    approachName: "Bottom-Up Square Coin Change",
    timeComplexity: "O(n · √n)",
    spaceComplexity: "O(n)",
    problem: "Return the fewest number of perfect square numbers (1, 4, 9, ...) that sum to n.",
    intuition: ["Think of Coin Change with coins = [1, 4, 9, ... <= n].", "dp[i] = min(dp[i - s*s] + 1) over all s*s <= i.", "Base case dp[0] = 0."],
    whyItWorks: "Every sum i decomposes into a last square s² plus an optimal sub-solution for i - s².",
    commonMistake: ["Greedy largest-square fails on n = 12 (9+1+1+1 = 4 vs optimal 4+4+4 = 3)."],
    edgeCases: ["n = 12 → 3", "n = 13 → 2 (4+9)"],
    followUp: ["Can you solve in O(√n)?", "Lagrange's Four-Square Theorem classifies answers into 1, 2, 3, or 4."],
    hint: "Try every square s*s <= i: dp[i] = min(dp[i], dp[i - s*s] + 1).",
    javaCode: `class Solution {
    public int numSquares(int n) {
        int[] dp = new int[n + 1];
        Arrays.fill(dp, n);
        dp[0] = 0;
        for (int i = 1; i <= n; i++)
            for (int s = 1; s * s <= i; s++)
                dp[i] = Math.min(dp[i], dp[i - s * s] + 1);
        return dp[n];
    }
}`,
    pythonCode: `class Solution:
    def numSquares(self, n: int) -> int:
        dp = [n] * (n + 1)
        dp[0] = 0
        for i in range(1, n + 1):
            s = 1
            while s * s <= i:
                dp[i] = min(dp[i], dp[i - s * s] + 1)
                s += 1
        return dp[n]`,
    inputFields: [{ key: "n", label: "n", type: "number", placeholder: "12" }],
    examples: [
      { name: "n = 12", inputLabel: "12 → 4+4+4", input: { n: 12 }, expectedOutput: 3 },
      { name: "n = 13", inputLabel: "13 → 4+9", input: { n: 13 }, expectedOutput: 2 },
    ],
    dryRunColumns: ["i", "dp[i]"],
    simulate: (input) => {
      const n = Math.min(25, Math.max(1, numVal(input.n, 12)));
      const dp = new Array(n + 1).fill(n);
      dp[0] = 0;
      const sb = new StepBuilder();
      for (let i = 1; i <= n; i++) {
        let bestSq = 1;
        for (let s = 1; s * s <= i; s++) {
          if (dp[i - s * s] + 1 < dp[i]) { dp[i] = dp[i - s * s] + 1; bestSq = s * s; }
        }
        sb.add({
          operation: `dp[${i}] = ${dp[i]} (via ${bestSq})`,
          javaLines: [7, 8],
          pythonLines: [8],
          variables: { i, bestSq, count: dp[i] },
          dataStructures: { dp: [...dp], formula: `dp[${i}] = dp[${i - bestSq}] + 1` },
          highlights: [{ target: "dp", key: i, color: "blue" }, { target: "dp", key: i - bestSq, color: "yellow" }],
          explanation: `Fewest squares summing to ${i} is ${dp[i]} (last square ${bestSq}).`,
          isIterationBoundary: true,
          dryRun: { i, "dp[i]": dp[i] },
        });
      }
      sb.add({ operation: `Return ${dp[n]}`, javaLines: [9], pythonLines: [10], variables: { result: dp[n] }, dataStructures: { dp: [...dp] }, highlights: [{ target: "dp", key: n, color: "green" }], explanation: `Minimum perfect squares for ${n} is ${dp[n]}.`, output: dp[n], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 343,
    slug: "integer-break",
    title: "Integer Break",
    difficulty: "Medium",
    category: "1d-dp",
    pattern: "Split Product DP",
    visualizer: "dp",
    approachId: "dp-int-break",
    approachName: "Best Split Product DP",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n)",
    problem: "Split integer n (>= 2) into at least 2 positive integers whose product is maximized.",
    intuition: ["For each total i, try first piece j in 1..i-1.", "Remainder (i - j) can stay unsplit OR break further into dp[i - j].", "dp[i] = max(dp[i], j * max(i - j, dp[i - j]))."],
    whyItWorks: "Checking both unsplit and broken remainders satisfies the at-least-two-parts rule.",
    commonMistake: ["Using only j * dp[i - j] misses splitting into exactly two factors."],
    edgeCases: ["n=2 → 1 (1×1)", "n=10 → 36 (3×3×4)"],
    followUp: ["Can you solve in O(log n)?", "Maximize factors of 3 (with remainder 1 paired as 4 = 2×2)."],
    hint: "Take max of j * (i - j) and j * dp[i - j].",
    javaCode: `class Solution {
    public int integerBreak(int n) {
        int[] dp = new int[n + 1];
        dp[1] = 1;
        for (int i = 2; i <= n; i++)
            for (int j = 1; j < i; j++)
                dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]));
        return dp[n];
    }
}`,
    pythonCode: `class Solution:
    def integerBreak(self, n: int) -> int:
        dp = [0] * (n + 1)
        dp[1] = 1
        for i in range(2, n + 1):
            for j in range(1, i):
                dp[i] = max(dp[i], j * max(i - j, dp[i - j]))
        return dp[n]`,
    inputFields: [{ key: "n", label: "n", type: "number", placeholder: "10" }],
    examples: [
      { name: "n = 2", inputLabel: "2 → 1×1", input: { n: 2 }, expectedOutput: 1 },
      { name: "n = 10", inputLabel: "10 → 3×3×4", input: { n: 10 }, expectedOutput: 36 },
    ],
    dryRunColumns: ["i", "bestSplit", "dp[i]"],
    simulate: (input) => {
      const n = Math.min(20, Math.max(2, numVal(input.n, 10)));
      const dp = new Array(n + 1).fill(0);
      dp[1] = 1;
      const sb = new StepBuilder();
      for (let i = 2; i <= n; i++) {
        let bestJ = 1;
        for (let j = 1; j < i; j++) {
          const cand = j * Math.max(i - j, dp[i - j]);
          if (cand > dp[i]) { dp[i] = cand; bestJ = j; }
        }
        sb.add({
          operation: `dp[${i}] = ${dp[i]}`,
          javaLines: [7],
          pythonLines: [7],
          variables: { i, bestJ, prod: dp[i] },
          dataStructures: { dp: [...dp], formula: `${bestJ} × max(${i - bestJ}, dp[${i - bestJ}]) = ${dp[i]}` },
          highlights: [{ target: "dp", key: i, color: "blue" }],
          explanation: `Best split for ${i} starts with ${bestJ}, yielding product ${dp[i]}.`,
          isIterationBoundary: true,
          dryRun: { i, bestSplit: bestJ, "dp[i]": dp[i] },
        });
      }
      sb.add({ operation: `Return ${dp[n]}`, javaLines: [8], pythonLines: [8], variables: { result: dp[n] }, dataStructures: { dp: [...dp] }, highlights: [{ target: "dp", key: n, color: "green" }], explanation: `Max product for ${n} is ${dp[n]}.`, output: dp[n], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1406,
    slug: "stone-game-iii",
    title: "Stone Game III",
    difficulty: "Hard",
    category: "1d-dp",
    pattern: "Minimax Score Diff DP",
    visualizer: "dp",
    approachId: "minimax-stone-iii",
    approachName: "Suffix Score-Difference DP",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Players alternately take 1, 2, or 3 front stones. Return 'Alice', 'Bob', or 'Tie' with optimal play.",
    intuition: ["dp[i] = max (my score − opponent score) starting at index i.", "Try taking k = 1, 2, or 3 stones: takeSum - dp[i + k].", "Compare dp[0] against 0 to decide the winner."],
    whyItWorks: "Zero-sum symmetry means subtracting dp[i+k] automatically models the opponent's optimal reply.",
    commonMistake: ["Using stone values that can be negative without initializing best to -Infinity."],
    edgeCases: ["Negative stones [1,2,3,-9] → 'Alice'", "Exact tie → 'Tie'"],
    followUp: ["Can we use O(1) space?", "Keep only the next 3 dp values."],
    hint: "Compute dp[i] backwards: max over k in 1..3 of (sum(i..i+k-1) - dp[i+k]).",
    javaCode: `class Solution {
    public String stoneGameIII(int[] stones) {
        int n = stones.length;
        int[] dp = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            dp[i] = Integer.MIN_VALUE;
            int take = 0;
            for (int k = 0; k < 3 && i + k < n; k++) {
                take += stones[i + k];
                dp[i] = Math.max(dp[i], take - dp[i + k + 1]);
            }
        }
        return dp[0] > 0 ? "Alice" : dp[0] < 0 ? "Bob" : "Tie";
    }
}`,
    pythonCode: `class Solution:
    def stoneGameIII(self, stoneValue: list[int]) -> str:
        n = len(stoneValue)
        dp = [0] * (n + 1)
        for i in range(n - 1, -1, -1):
            best, take = -10**9, 0
            for k in range(min(3, n - i)):
                take += stoneValue[i + k]
                best = max(best, take - dp[i + k + 1])
            dp[i] = best
        return "Alice" if dp[0] > 0 else "Bob" if dp[0] < 0 else "Tie"`,
    inputFields: [{ key: "stones", label: "stoneValue", type: "number-array", placeholder: "[1,2,3,7]" }],
    examples: [
      { name: "Bob Wins", inputLabel: "[1,2,3,7]", input: { stones: [1, 2, 3, 7] }, expectedOutput: "Bob" },
      { name: "Alice Wins", inputLabel: "[1,2,3,-9]", input: { stones: [1, 2, 3, -9] }, expectedOutput: "Alice" },
    ],
    dryRunColumns: ["i", "dp[i]"],
    simulate: (input) => {
      const stones = arrOfNum(input.stones, [1, 2, 3, 7]);
      const n = stones.length;
      const dp = new Array(n + 1).fill(0);
      const sb = new StepBuilder();
      for (let i = n - 1; i >= 0; i--) {
        let best = -Infinity;
        let take = 0;
        for (let k = 0; k < 3 && i + k < n; k++) {
          take += stones[i + k];
          best = Math.max(best, take - dp[i + k + 1]);
        }
        dp[i] = best;
        sb.add({
          operation: `dp[${i}] = ${best}`,
          javaLines: [9, 10],
          pythonLines: [8, 9, 10],
          variables: { i, diff: best },
          dataStructures: { array: stones, arrayLabel: "stones", dp: [...dp], dpLabel: "scoreDiff" },
          highlights: [{ target: "dp", key: i, color: "blue" }],
          explanation: `Best relative lead starting at index ${i} is ${best}.`,
          isIterationBoundary: true,
          dryRun: { i, "dp[i]": best },
        });
      }
      const ans = dp[0] > 0 ? "Alice" : dp[0] < 0 ? "Bob" : "Tie";
      sb.add({ operation: `Return "${ans}"`, javaLines: [13], pythonLines: [11], variables: { result: ans, lead: dp[0] }, dataStructures: { dp: [...dp] }, explanation: `dp[0] = ${dp[0]} → ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  // ── 2-D Dynamic Programming (+12) ──
  makeNCProblem({
    id: 62,
    slug: "unique-paths",
    title: "Unique Paths",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "2D Grid Path DP",
    visualizer: "matrix",
    approachId: "grid-paths-dp",
    approachName: "Top + Left Grid DP",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "A robot moves only right or down from (0,0) to (m-1,n-1). Count total unique paths.",
    intuition: ["First row and first column each have exactly 1 path.", "dp[r][c] = dp[r-1][c] + dp[r][c-1].", "Return dp[m-1][n-1]."],
    whyItWorks: "Any path into (r,c) arrives from either immediately above or immediately left.",
    commonMistake: ["Overflowing combinatorics formula when computing directly with factorials."],
    edgeCases: ["1×1 grid → 1"],
    followUp: ["Can you solve in O(min(m, n)) space?", "Keep only a single rolling row of length n."],
    hint: "Initialize row 0 and col 0 to 1; sum top and left neighbors.",
    javaCode: `class Solution {
    public int uniquePaths(int m, int n) {
        int[][] dp = new int[m][n];
        for (int r = 0; r < m; r++) dp[r][0] = 1;
        for (int c = 0; c < n; c++) dp[0][c] = 1;
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++)
                dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        return dp[m - 1][n - 1];
    }
}`,
    pythonCode: `class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        dp = [[1] * n for _ in range(m)]
        for r in range(1, m):
            for c in range(1, n):
                dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
        return dp[m - 1][n - 1]`,
    inputFields: [
      { key: "m", label: "m", type: "number", placeholder: "3" },
      { key: "n", label: "n", type: "number", placeholder: "4" },
    ],
    examples: [
      { name: "3×7 Grid", inputLabel: "m=3, n=7", input: { m: 3, n: 7 }, expectedOutput: 28 },
      { name: "3×2 Grid", inputLabel: "m=3, n=2", input: { m: 3, n: 2 }, expectedOutput: 3 },
    ],
    dryRunColumns: ["cell", "sum"],
    simulate: (input) => {
      const m = Math.min(8, Math.max(1, numVal(input.m, 3)));
      const n = Math.min(8, Math.max(1, numVal(input.n, 4)));
      const dp: number[][] = Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => (r === 0 || c === 0 ? 1 : 0)));
      const sb = new StepBuilder();
      sb.add({
        operation: "Seed row 0 & col 0 = 1",
        javaLines: [4, 5],
        pythonLines: [3],
        variables: { m, n },
        dataStructures: { grid: dp.map((row) => [...row]), gridTitle: "Paths Base Table", formula: "edge cells = 1" },
        explanation: "Only 1 straight path exists along top row or left column.",
        dryRun: { cell: "borders", sum: 1 },
      });
      for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
          const top = dp[r - 1][c];
          const left = dp[r][c - 1];
          dp[r][c] = top + left;
          sb.add({
            operation: `dp[${r}][${c}] = ${top}+${left}`,
            javaLines: [8],
            pythonLines: [6],
            variables: { r, c, top, left, val: dp[r][c] },
            pointers: { r, c },
            dataStructures: {
              grid: dp.map((row) => [...row]),
              gridTitle: "paths table",
              arrows: [
                { from: [r - 1, c], to: [r, c], color: "blue", label: `+${top}` },
                { from: [r, c - 1], to: [r, c], color: "blue", label: `+${left}` },
              ],
              formula: `${top} + ${left} = ${dp[r][c]}`,
              dpChoices: [
                { label: "From Top ↓", value: `+${top}`, status: "added" },
                { label: "From Left →", value: `+${left}`, status: "added" },
              ],
            },
            highlights: [
              { target: "cell", key: `${r - 1},${c}`, color: "yellow" },
              { target: "cell", key: `${r},${c - 1}`, color: "yellow" },
              { target: "cell", key: `${r},${c}`, color: "blue", label: String(dp[r][c]) },
            ],
            explanation: `Add both ways into (${r},${c}): ${top} (top) + ${left} (left) = ${dp[r][c]}.`,
            isIterationBoundary: true,
            dryRun: { cell: `(${r},${c})`, sum: dp[r][c] },
          });
        }
      }
      const ans = dp[m - 1][n - 1];
      sb.add({ operation: `Return ${ans}`, javaLines: [9], pythonLines: [7], variables: { result: ans }, dataStructures: { grid: dp.map((row) => [...row]), gridTitle: "final paths" }, highlights: [{ target: "cell", key: `${m - 1},${n - 1}`, color: "green" }], explanation: `Total unique paths: ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1143,
    slug: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "2D String Alignment DP",
    visualizer: "matrix",
    approachId: "lcs-2d",
    approachName: "2D Prefix Match Table",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Return the length of the longest subsequence common to both strings text1 and text2.",
    intuition: ["If text1[i-1] == text2[j-1], extend diagonally: 1 + dp[i-1][j-1].", "Otherwise take max(dp[i-1][j], dp[i][j-1]).", "Return dp[m][n]."],
    whyItWorks: "Matching characters always belong to an optimal alignment; mismatches discard one end optimally.",
    commonMistake: ["Mixing 0-indexed string access with 1-indexed DP table boundaries."],
    edgeCases: ["No common letters → 0"],
    followUp: ["How to reconstruct the actual LCS string?", "Walk backwards from (m,n), recording chars where text1[i-1] == text2[j-1]."],
    hint: "Match → 1 + top-left; mismatch → max(top, left).",
    javaCode: `class Solution {
    public int longestCommonSubsequence(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? dp[i - 1][j - 1] + 1
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
}`,
    pythonCode: `class Solution:
    def longestCommonSubsequence(self, a: str, b: str) -> int:
        m, n = len(a), len(b)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if a[i - 1] == b[j - 1]: dp[i][j] = dp[i - 1][j - 1] + 1
                else: dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]`,
    inputFields: [
      { key: "text1", label: "text1", type: "string", placeholder: "abcde" },
      { key: "text2", label: "text2", type: "string", placeholder: "ace" },
    ],
    examples: [
      { name: "Example 1", inputLabel: '"abcde", "ace"', input: { text1: "abcde", text2: "ace" }, expectedOutput: 3 },
      { name: "Disjoint", inputLabel: '"abc", "def"', input: { text1: "abc", text2: "def" }, expectedOutput: 0 },
    ],
    dryRunColumns: ["pair", "match", "dp"],
    simulate: (input) => {
      const a = strVal(input.text1, "abcde");
      const b = strVal(input.text2, "ace");
      const m = a.length, n = b.length;
      const rowLabels = ['""', ...a.split("")];
      const colLabels = ['""', ...b.split("")];
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      const sb = new StepBuilder();
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const match = a[i - 1] === b[j - 1];
          const diag = dp[i - 1][j - 1];
          const top = dp[i - 1][j];
          const left = dp[i][j - 1];
          dp[i][j] = match ? diag + 1 : Math.max(top, left);
          const pickTop = top >= left;
          const arrows = match
            ? [{ from: [i - 1, j - 1] as [number, number], to: [i, j] as [number, number], color: "green" as const, label: "+1" }]
            : [
                { from: [i - 1, j] as [number, number], to: [i, j] as [number, number], color: (pickTop ? "green" : "yellow") as "green" | "yellow", label: pickTop ? "max" : "skip", dashed: !pickTop },
                { from: [i, j - 1] as [number, number], to: [i, j] as [number, number], color: (pickTop ? "yellow" : "green") as "green" | "yellow", label: pickTop ? "skip" : "max", dashed: pickTop },
              ];
          const dpChoices = match
            ? [{ label: `Match '${a[i - 1]}' ↘`, value: `${diag}+1=${diag + 1}`, status: "chosen" as const }]
            : [
                { label: `Skip '${a[i - 1]}' ↓`, value: String(top), status: (pickTop ? "chosen" : "skipped") as "chosen" | "skipped" },
                { label: `Skip '${b[j - 1]}' →`, value: String(left), status: (pickTop ? "skipped" : "chosen") as "chosen" | "skipped" },
              ];
          sb.add({
            operation: `${a[i - 1]} vs ${b[j - 1]} → ${dp[i][j]}`,
            javaLines: [7, 8, 9],
            pythonLines: [7, 8],
            variables: { i, j, match, val: dp[i][j] },
            pointers: { i: i - 1, j: j - 1 },
            dataStructures: {
              grid: dp.map((r) => [...r]),
              gridTitle: `LCS("${a}", "${b}")`,
              rowLabels,
              colLabels,
              arrows,
              formula: match ? `diag(${diag}) + 1 = ${dp[i][j]}` : `max(top=${top}, left=${left}) = ${dp[i][j]}`,
              dpChoices,
            },
            highlights: [{ target: "cell", key: `${i},${j}`, color: match ? "green" : "blue" }],
            explanation: match ? `Match '${a[i - 1]}'! Diagonal + 1 = ${dp[i][j]}.` : `Mismatch: max(skip '${a[i - 1]}'=${top}, skip '${b[j - 1]}'=${left}) = ${dp[i][j]}.`,
            isIterationBoundary: true,
            dryRun: { pair: `${a[i - 1]}/${b[j - 1]}`, match: String(match), dp: dp[i][j] },
          });
        }
      }
      sb.add({ operation: `Return ${dp[m][n]}`, javaLines: [10], pythonLines: [9], variables: { result: dp[m][n] }, dataStructures: { grid: dp.map((r) => [...r]), gridTitle: "LCS complete", rowLabels, colLabels }, highlights: [{ target: "cell", key: `${m},${n}`, color: "green" }], explanation: `LCS length is ${dp[m][n]}.`, output: dp[m][n], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1049,
    slug: "last-stone-weight-ii",
    title: "Last Stone Weight II",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "Subset Sum Min Diff",
    visualizer: "dp",
    approachId: "stone-ii-knapsack",
    approachName: "0/1 Knapsack Half-Sum",
    timeComplexity: "O(n · sum)",
    spaceComplexity: "O(sum)",
    problem: "Assign + or − signs to every stone (simulating smashing stones together). Return the smallest possible non-negative remainder.",
    intuition: ["Smashing reduces to partitioning stones into two groups with minimum |S1 - S2|.", "Find the largest subset sum s <= total / 2 using 0/1 knapsack.", "Minimum remainder is total - 2 * s."],
    whyItWorks: "Minimizing (total - s) - s = total - 2s is equivalent to packing as close to total/2 as possible.",
    commonMistake: ["Using a greedy max-heap like Last Stone Weight I gives wrong answers here."],
    edgeCases: ["[2,7,4,1,8,1] → 1"],
    followUp: ["How does this relate to Partition Equal Subset Sum (#416)?", "#416 asks whether remainder can be 0; #1049 finds the minimum possible remainder."],
    hint: "Find largest reachable sum s <= total // 2; return total - 2 * s.",
    javaCode: `class Solution {
    public int lastStoneWeightII(int[] stones) {
        int sum = 0; for (int x : stones) sum += x;
        int half = sum / 2;
        boolean[] dp = new boolean[half + 1]; dp[0] = true;
        for (int x : stones)
            for (int s = half; s >= x; s--) dp[s] |= dp[s - x];
        for (int s = half; s >= 0; s--)
            if (dp[s]) return sum - 2 * s;
        return sum;
    }
}`,
    pythonCode: `class Solution:
    def lastStoneWeightII(self, stones: list[int]) -> int:
        total = sum(stones)
        half = total // 2
        dp = [False] * (half + 1)
        dp[0] = True
        for x in stones:
            for s in range(half, x - 1, -1): dp[s] = dp[s] or dp[s - x]
        return next(total - 2 * s for s in range(half, -1, -1) if dp[s])`,
    inputFields: [{ key: "stones", label: "stones", type: "number-array", placeholder: "[2,7,4,1,8,1]" }],
    examples: [
      { name: "Example 1", inputLabel: "[2,7,4,1,8,1]", input: { stones: [2, 7, 4, 1, 8, 1] }, expectedOutput: 1 },
      { name: "Example 2", inputLabel: "[31,26,33,21,40]", input: { stones: [31, 26, 33, 21, 40] }, expectedOutput: 5 },
    ],
    dryRunColumns: ["stone", "bestS"],
    simulate: (input) => {
      const stones = arrOfNum(input.stones, [2, 7, 4, 1, 8, 1]);
      const total = stones.reduce((a, b) => a + b, 0);
      const half = Math.floor(total / 2);
      const dp = new Array<boolean>(half + 1).fill(false);
      dp[0] = true;
      const sb = new StepBuilder();
      for (const x of stones) {
        const prevBest = dp.lastIndexOf(true);
        const newlyAdded: number[] = [];
        for (let s = half; s >= x; s--) {
          if (!dp[s] && dp[s - x]) newlyAdded.push(s);
          dp[s] = dp[s] || dp[s - x];
        }
        const bestS = dp.lastIndexOf(true);
        sb.add({
          operation: `Add stone ${x}`,
          javaLines: [7],
          pythonLines: [8],
          variables: { stone: x, bestS, diff: total - 2 * bestS },
          dataStructures: {
            array: stones,
            arrayLabel: "stones",
            dp: dp.slice(0, Math.min(dp.length, 20)).map((v) => (v ? "T" : "·")),
            dpLabel: `reachable ≤ ${half}`,
            dpChoices: [
              { label: `Skip ${x}`, value: `best=${prevBest}`, status: "skipped", detail: "keep old sums" },
              { label: `Take +${x}`, value: newlyAdded.length > 0 ? `+${newlyAdded.length} new` : "none new", status: newlyAdded.length > 0 ? "added" : "skipped", detail: `best=${bestS}` },
            ],
          },
          explanation: `Closest sum ≤ ${half} is ${bestS} (gap ${total - 2 * bestS}).`,
          isIterationBoundary: true,
          dryRun: { stone: x, bestS },
        });
      }
      const bestS = dp.lastIndexOf(true);
      const ans = total - 2 * bestS;
      sb.add({ operation: `Return ${ans}`, javaLines: [9], pythonLines: [9], variables: { result: ans, bestS }, dataStructures: { array: stones }, explanation: `total(${total}) - 2×${bestS} = ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 309,
    slug: "best-time-to-buy-and-sell-stock-with-cooldown",
    title: "Best Time to Buy and Sell Stock with Cooldown",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "State Machine DP",
    visualizer: "dp",
    approachId: "stock-cooldown-sm",
    approachName: "3-State Machine (Hold / Sold / Rest)",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Unlimited stock transactions with a mandatory 1-day cooldown after selling. Return maximum profit.",
    intuition: ["Track 3 daily states: hold (own stock), sold (sold today), rest (cooldown/idle).", "hold = max(hold, rest - price), sold = hold + price, rest = max(rest, prevSold).", "Answer is max(sold, rest)."],
    whyItWorks: "The cooldown simply forces buys to come from rest instead of yesterday's sold state.",
    commonMistake: ["Reading updated sold inside rest update instead of saving prevSold."],
    edgeCases: ["Single day [1] → 0"],
    followUp: ["How to generalize to fee?", "Subtract fee on sell and allow buying directly from rest/sold."],
    hint: "Use simultaneous update: hold, sold, rest = max(hold, rest-p), hold+p, max(rest, sold).",
    javaCode: `class Solution {
    public int maxProfit(int[] prices) {
        int hold = -prices[0], sold = 0, rest = 0;
        for (int i = 1; i < prices.length; i++) {
            int prevSold = sold;
            sold = hold + prices[i];
            hold = Math.max(hold, rest - prices[i]);
            rest = Math.max(rest, prevSold);
        }
        return Math.max(sold, rest);
    }
}`,
    pythonCode: `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        hold, sold, rest = -prices[0], 0, 0
        for p in prices[1:]:
            hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
        return max(sold, rest)`,
    inputFields: [{ key: "prices", label: "prices", type: "number-array", placeholder: "[1,2,3,0,2]" }],
    examples: [
      { name: "Example 1", inputLabel: "[1,2,3,0,2]", input: { prices: [1, 2, 3, 0, 2] }, expectedOutput: 3 },
      { name: "Single Day", inputLabel: "[1]", input: { prices: [1] }, expectedOutput: 0 },
    ],
    dryRunColumns: ["day", "p", "hold", "sold", "rest"],
    simulate: (input) => {
      const prices = arrOfNum(input.prices, [1, 2, 3, 0, 2]);
      let hold = -prices[0], sold = 0, rest = 0;
      const sb = new StepBuilder();
      for (let i = 1; i < prices.length; i++) {
        const p = prices[i];
        const prevHold = hold;
        const prevSold = sold;
        const prevRest = rest;
        const buyNow = prevRest - p;
        sold = prevHold + p;
        hold = Math.max(prevHold, buyNow);
        rest = Math.max(prevRest, prevSold);
        sb.add({
          operation: `Day ${i}: p=${p}`,
          javaLines: [6, 7, 8],
          pythonLines: [5],
          variables: { day: i, price: p, hold, sold, rest },
          pointers: { i },
          dataStructures: {
            array: prices,
            arrayLabel: "prices",
            dp: [hold, sold, rest],
            dpLabel: "hold|sold|rest",
            dpChoices: [
              { label: `Hold (keep ${prevHold})`, value: String(hold), status: hold === prevHold ? "skipped" : "chosen", detail: `vs buy ${buyNow}` },
              { label: `Sell (${prevHold}+${p})`, value: String(sold), status: "chosen" },
              { label: `Rest/Cooldown`, value: String(rest), status: rest === prevSold ? "chosen" : "skipped", detail: `max(${prevRest},${prevSold})` },
            ],
          },
          explanation: `After day ${i} (price ${p}): hold=${hold}, sold=${sold}, rest=${rest}.`,
          isIterationBoundary: true,
          dryRun: { day: i, p, hold, sold, rest },
        });
      }
      const ans = Math.max(sold, rest);
      sb.add({ operation: `Return ${ans}`, javaLines: [10], pythonLines: [6], variables: { result: ans }, dataStructures: { array: prices, dp: [hold, sold, rest] }, explanation: `Max profit with cooldown is ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 518,
    slug: "coin-change-ii",
    title: "Coin Change II",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "Unbounded Knapsack Count",
    visualizer: "dp",
    approachId: "coin-change-ii-dp",
    approachName: "Outer-Coin Combinations DP",
    timeComplexity: "O(coins · amount)",
    spaceComplexity: "O(amount)",
    problem: "Count the number of unordered coin combinations that sum to amount (infinite supply per coin).",
    intuition: ["Put coins in the OUTER loop so order does not create duplicate sets.", "Update dp[a] += dp[a - coin] forwards to allow reusing each coin.", "dp[0] = 1 base case."],
    whyItWorks: "Processing coins one type at a time ensures combinations appear in canonical non-decreasing coin order.",
    commonMistake: ["Looping amount outside counts permutations like (1,2) and (2,1) separately."],
    edgeCases: ["amount = 0 → 1"],
    followUp: ["Contrast with #377?", "#377 loops target outside (permutations); #518 loops coins outside (combinations)."],
    hint: "Outer loop coin, inner loop a = coin..amount: dp[a] += dp[a - coin].",
    javaCode: `class Solution {
    public int change(int amount, int[] coins) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int c : coins)
            for (int a = c; a <= amount; a++)
                dp[a] += dp[a - c];
        return dp[amount];
    }
}`,
    pythonCode: `class Solution:
    def change(self, amount: int, coins: list[int]) -> int:
        dp = [0] * (amount + 1)
        dp[0] = 1
        for c in coins:
            for a in range(c, amount + 1):
                dp[a] += dp[a - c]
        return dp[amount]`,
    inputFields: [
      { key: "amount", label: "amount", type: "number", placeholder: "5" },
      { key: "coins", label: "coins", type: "number-array", placeholder: "[1,2,5]" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "amt=5, [1,2,5]", input: { amount: 5, coins: [1, 2, 5] }, expectedOutput: 4 },
      { name: "Impossible", inputLabel: "amt=3, [2]", input: { amount: 3, coins: [2] }, expectedOutput: 0 },
    ],
    dryRunColumns: ["coin", "dp"],
    simulate: (input) => {
      const amount = Math.min(20, numVal(input.amount, 5));
      const coins = arrOfNum(input.coins, [1, 2, 5]);
      const dp = new Array(amount + 1).fill(0);
      dp[0] = 1;
      const mat: number[][] = [Array.from(dp)];
      const rowLabels = ["0"];
      const sb = new StepBuilder();
      for (let ci = 0; ci < coins.length; ci++) {
        const c = coins[ci];
        rowLabels.push(`+${c}`);
        const prevRow = [...dp];
        for (let a = c; a <= amount; a++) dp[a] += dp[a - c];
        mat.push([...dp]);
        const sample = amount;
        const skipWays = prevRow[sample];
        const addWays = sample >= c ? dp[sample - c] : 0;
        sb.add({
          operation: `Add coin ${c}`,
          javaLines: [5, 6, 7],
          pythonLines: [5, 6, 7],
          variables: { coin: c, skipWays, addWays, waysAtAmount: dp[amount] },
          dataStructures: {
            array: coins,
            arrayLabel: "coins",
            grid: mat.map((r) => [...r]),
            gridTitle: "Coin × Amount Ways",
            rowLabels: [...rowLabels],
            dp: [...dp],
            dpLabel: "rolling dp[]",
            arrows: sample >= c ? [
              { from: [ci, sample], to: [ci + 1, sample], color: "yellow", label: "skip", dashed: true },
              { from: [ci + 1, sample - c], to: [ci + 1, sample], color: "blue", label: `+${addWays}` },
            ] : [{ from: [ci, sample], to: [ci + 1, sample], color: "yellow", label: "skip" }],
            dpChoices: [
              { label: `Skip coin ${c}`, value: String(skipWays), status: "added" },
              { label: `Use coin ${c}`, value: sample >= c ? `+dp[${sample - c}]=${addWays}` : "n/a", status: sample >= c ? "added" : "blocked" },
            ],
          },
          highlights: [{ target: "cell", key: `${ci + 1},${sample}`, color: "green" }],
          explanation: `Coin ${c}: ways[${amount}] = skip(${skipWays}) + use(${addWays}) = ${dp[amount]}.`,
          isIterationBoundary: true,
          dryRun: { coin: c, dp: JSON.stringify(dp) },
        });
      }
      sb.add({ operation: `Return ${dp[amount]}`, javaLines: [8], pythonLines: [8], variables: { result: dp[amount] }, dataStructures: { dp: [...dp], grid: mat, rowLabels }, highlights: [{ target: "dp", key: amount, color: "green" }], explanation: `${dp[amount]} unique coin combination(s).`, output: dp[amount], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 494,
    slug: "target-sum",
    title: "Target Sum",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "Subset Sum Reduction",
    visualizer: "dp",
    approachId: "target-sum-subset",
    approachName: "Algebraic Subset Sum DP",
    timeComplexity: "O(n · sum)",
    spaceComplexity: "O(sum)",
    problem: "Assign '+' or '−' before each number in nums. Count ways the expression evaluates to target.",
    intuition: ["Let P = sum of '+', N = sum of '−'. P + N = total and P - N = target.", "So P = (total + target) / 2.", "Count subsets summing to P with 0/1 knapsack!"],
    whyItWorks: "Converting +/- signs into a subset-sum count removes negative indices completely.",
    commonMistake: ["Forgetting |target| > total or odd (total + target)."],
    edgeCases: ["nums with zeros double the count for each zero"],
    followUp: ["How about memoized DFS?", "Cache (index, currentSum) in O(n · sum) too."],
    hint: "Count subsets summing to (total + target) / 2.",
    javaCode: `class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        int sum = 0; for (int x : nums) sum += x;
        if (Math.abs(target) > sum || (sum + target) % 2 != 0) return 0;
        int P = (sum + target) / 2;
        int[] dp = new int[P + 1]; dp[0] = 1;
        for (int x : nums)
            for (int s = P; s >= x; s--) dp[s] += dp[s - x];
        return dp[P];
    }
}`,
    pythonCode: `class Solution:
    def findTargetSumWays(self, nums: list[int], target: int) -> int:
        total = sum(nums)
        if abs(target) > total or (total + target) % 2: return 0
        P = (total + target) // 2
        dp = [0] * (P + 1)
        dp[0] = 1
        for x in nums:
            for s in range(P, x - 1, -1): dp[s] += dp[s - x]
        return dp[P]`,
    inputFields: [
      { key: "nums", label: "nums", type: "number-array", placeholder: "[1,1,1,1,1]" },
      { key: "target", label: "target", type: "number", placeholder: "3" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "[1,1,1,1,1], target=3", input: { nums: [1, 1, 1, 1, 1], target: 3 }, expectedOutput: 5 },
      { name: "Single Match", inputLabel: "[1], target=1", input: { nums: [1], target: 1 }, expectedOutput: 1 },
    ],
    dryRunColumns: ["num", "dp[P]"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 1, 1, 1, 1]);
      const target = numVal(input.target, 3);
      const total = nums.reduce((a, b) => a + b, 0);
      const sb = new StepBuilder();
      if (Math.abs(target) > total || (total + target) % 2 !== 0) {
        sb.add({ operation: "Return 0", javaLines: [4], pythonLines: [4], variables: { total, target }, dataStructures: { array: nums }, explanation: "Impossible parity or target exceeds sum.", output: 0, isOutputStep: true });
        return sb.build();
      }
      const P = (total + target) / 2;
      const dp = new Array(P + 1).fill(0);
      dp[0] = 1;
      const mat: number[][] = [[...dp]];
      const rowLabels = ["0"];
      for (let i = 0; i < nums.length; i++) {
        const x = nums[i];
        rowLabels.push(`±${x}`);
        const prev = [...dp];
        for (let s = P; s >= x; s--) dp[s] += dp[s - x];
        mat.push([...dp]);
        const skipVal = prev[P];
        const addVal = P >= x ? prev[P - x] : 0;
        sb.add({
          operation: `Process x=${x}`,
          javaLines: [8],
          pythonLines: [9],
          variables: { x, P, ways: dp[P] },
          dataStructures: {
            array: nums,
            grid: mat.map((r) => [...r]),
            gridTitle: `Subset Ways (P=${P})`,
            rowLabels: [...rowLabels],
            dp: [...dp],
            dpLabel: `target P=${P}`,
            arrows: P >= x ? [
              { from: [i, P], to: [i + 1, P], color: "yellow", label: "−x", dashed: true },
              { from: [i, P - x], to: [i + 1, P], color: "blue", label: `+x` },
            ] : [{ from: [i, P], to: [i + 1, P], color: "yellow", label: "−x" }],
            dpChoices: [
              { label: `Skip (−${x})`, value: String(skipVal), status: "added" },
              { label: `Take (+${x})`, value: P >= x ? String(addVal) : "n/a", status: P >= x ? "added" : "blocked" },
            ],
          },
          highlights: [{ target: "cell", key: `${i + 1},${P}`, color: "green" }],
          explanation: `Updated backward with ${x}: dp[${P}] = skip(${skipVal}) + add(${addVal}) = ${dp[P]}.`,
          isIterationBoundary: true,
          dryRun: { num: x, "dp[P]": dp[P] },
        });
      }
      sb.add({ operation: `Return ${dp[P]}`, javaLines: [9], pythonLines: [10], variables: { result: dp[P] }, dataStructures: { dp: [...dp], grid: mat, rowLabels }, highlights: [{ target: "dp", key: P, color: "green" }], explanation: `${dp[P]} valid sign assignment(s).`, output: dp[P], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 877,
    slug: "stone-game",
    title: "Stone Game",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "Interval Minimax DP",
    visualizer: "matrix",
    approachId: "stone-game-dp",
    approachName: "Interval Advantage DP",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n²)",
    problem: "Even number of piles with odd total stones. Players take from either end; return true if Alice can guarantee a win.",
    intuition: ["dp[l][r] = max score lead of current player on piles[l..r].", "Pick left: piles[l] - dp[l+1][r]; pick right: piles[r] - dp[l][r-1].", "Return dp[0][n-1] > 0."],
    whyItWorks: "Minimax computes exact advantage; note mathematically Alice can always pick all even or all odd piles so the answer is always true.",
    commonMistake: ["Forgetting to iterate by interval length when filling the 2D table."],
    edgeCases: ["[5,3,4,5] → true"],
    followUp: ["What is the O(1) insight?", "With even piles and odd total, Alice controls parity and always wins."],
    hint: "dp[l][r] = max(piles[l] - dp[l+1][r], piles[r] - dp[l][r-1]).",
    javaCode: `class Solution {
    public boolean stoneGame(int[] piles) {
        int n = piles.length;
        int[][] dp = new int[n][n];
        for (int i = 0; i < n; i++) dp[i][i] = piles[i];
        for (int len = 2; len <= n; len++)
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
            }
        return dp[0][n - 1] > 0;
    }
}`,
    pythonCode: `class Solution:
    def stoneGame(self, piles: list[int]) -> bool:
        n = len(piles)
        dp = [[0] * n for _ in range(n)]
        for i, v in enumerate(piles): dp[i][i] = v
        for length in range(2, n + 1):
            for l in range(n - length + 1):
                r = l + length - 1
                dp[l][r] = max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1])
        return dp[0][n - 1] > 0`,
    inputFields: [{ key: "piles", label: "piles", type: "number-array", placeholder: "[5,3,4,5]" }],
    examples: [{ name: "Example 1", inputLabel: "[5,3,4,5]", input: { piles: [5, 3, 4, 5] }, expectedOutput: true }],
    dryRunColumns: ["range", "lead"],
    simulate: (input) => {
      const piles = arrOfNum(input.piles, [5, 3, 4, 5]);
      const n = piles.length;
      const dp = Array.from({ length: n }, () => new Array(n).fill(0));
      for (let i = 0; i < n; i++) dp[i][i] = piles[i];
      const sb = new StepBuilder();
      for (let len = 2; len <= n; len++) {
        for (let l = 0; l + len - 1 < n; l++) {
          const r = l + len - 1;
          const takeL = piles[l] - dp[l + 1][r];
          const takeR = piles[r] - dp[l][r - 1];
          const pickL = takeL >= takeR;
          dp[l][r] = Math.max(takeL, takeR);
          sb.add({
            operation: `dp[${l}][${r}] = ${dp[l][r]}`,
            javaLines: [9],
            pythonLines: [9],
            variables: { l, r, takeL, takeR, lead: dp[l][r] },
            dataStructures: {
              array: piles,
              arrayLabel: "piles",
              grid: dp.map((row) => [...row]),
              gridTitle: "advantage DP",
              arrows: [
                { from: [l + 1, r], to: [l, r], color: pickL ? "green" : "yellow", label: pickL ? `L:${piles[l]}` : "skip", dashed: !pickL },
                { from: [l, r - 1], to: [l, r], color: pickL ? "yellow" : "green", label: pickL ? "skip" : `R:${piles[r]}`, dashed: pickL },
              ],
              formula: `max(${piles[l]}-${dp[l + 1][r]}, ${piles[r]}-${dp[l][r - 1]}) = ${dp[l][r]}`,
              dpChoices: [
                { label: `Take Left (${piles[l]})`, value: String(takeL), status: pickL ? "chosen" : "skipped" },
                { label: `Take Right (${piles[r]})`, value: String(takeR), status: pickL ? "skipped" : "chosen" },
              ],
            },
            highlights: [{ target: "cell", key: `${l},${r}`, color: "blue" }],
            explanation: `Best lead on [${l}..${r}] is ${dp[l][r]} (pick ${pickL ? "left" : "right"}).`,
            isIterationBoundary: true,
            dryRun: { range: `[${l}..${r}]`, lead: dp[l][r] },
          });
        }
      }
      const ans = dp[0][n - 1] > 0;
      sb.add({ operation: `Return ${ans}`, javaLines: [11], pythonLines: [10], variables: { result: ans, lead: dp[0][n - 1] }, dataStructures: { grid: dp.map((r) => [...r]) }, highlights: [{ target: "cell", key: `0,${n - 1}`, color: "green" }], explanation: `Alice's lead is ${dp[0][n - 1]} > 0 → true.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1140,
    slug: "stone-game-ii",
    title: "Stone Game II",
    difficulty: "Medium",
    category: "multidimensional-dp",
    pattern: "Suffix-Sum Game DP",
    visualizer: "matrix",
    approachId: "stone-game-ii-dp",
    approachName: "Suffix Sum Minimax DP",
    timeComplexity: "O(n³)",
    spaceComplexity: "O(n²)",
    problem: "Players take 1 <= X <= 2M front piles and update M = max(M, X). Return max stones Alice can collect.",
    intuition: ["Precompute suffixSum[i] = total remaining stones from index i.", "dp[i][m] = max stones current player gets from i with parameter m.", "Taking x piles leaves the opponent dp[i+x][max(m, x)], so you get suffixSum[i] - opponentBest."],
    whyItWorks: "Zero-sum subtraction from suffixSum converts maximizing your gain into minimizing the opponent's best reply.",
    commonMistake: ["Forgetting to cap m at n when computing indices."],
    edgeCases: ["If i + 2m >= n, take all remaining suffixSum[i] stones"],
    followUp: ["How to handle ties?", "Exact DP already maximizes Alice's raw stone count."],
    hint: "dp[i][m] = suffix[i] - min_{1<=x<=2m} dp[i+x][max(m, x)].",
    javaCode: `class Solution {
    public int stoneGameII(int[] piles) {
        int n = piles.length;
        int[] suf = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) suf[i] = suf[i + 1] + piles[i];
        int[][] dp = new int[n + 1][n + 1];
        for (int i = n - 1; i >= 0; i--)
            for (int m = 1; m <= n; m++) {
                if (i + 2 * m >= n) dp[i][m] = suf[i];
                else {
                    for (int x = 1; x <= 2 * m; x++)
                        dp[i][m] = Math.max(dp[i][m], suf[i] - dp[i + x][Math.max(m, x)]);
                }
            }
        return dp[0][1];
    }
}`,
    pythonCode: `class Solution:
    def stoneGameII(self, piles: list[int]) -> int:
        n = len(piles)
        suf = [0] * (n + 1)
        for i in range(n - 1, -1, -1): suf[i] = suf[i + 1] + piles[i]
        dp = [[0] * (n + 1) for _ in range(n + 1)]
        for i in range(n - 1, -1, -1):
            for m in range(1, n + 1):
                if i + 2 * m >= n: dp[i][m] = suf[i]
                else:
                    dp[i][m] = max(suf[i] - dp[i + x][max(m, x)] for x in range(1, 2 * m + 1))
        return dp[0][1]`,
    inputFields: [{ key: "piles", label: "piles", type: "number-array", placeholder: "[2,7,9,4,4]" }],
    examples: [{ name: "Example 1", inputLabel: "[2,7,9,4,4]", input: { piles: [2, 7, 9, 4, 4] }, expectedOutput: 10 }],
    dryRunColumns: ["i", "m=1", "m=2"],
    simulate: (input) => {
      const piles = arrOfNum(input.piles, [2, 7, 9, 4, 4]);
      const n = piles.length;
      const suf = new Array(n + 1).fill(0);
      for (let i = n - 1; i >= 0; i--) suf[i] = suf[i + 1] + piles[i];
      const dp = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
      const sb = new StepBuilder();
      const cols = Math.min(n + 1, 6);
      for (let i = n - 1; i >= 0; i--) {
        const choicesM1: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
        for (let m = 1; m <= n; m++) {
          if (i + 2 * m >= n) {
            dp[i][m] = suf[i];
            if (m === 1) choicesM1.push({ label: "Take all", value: String(suf[i]), status: "chosen", detail: `i+2M≥n` });
          } else {
            let bestX = 1;
            const cands: { x: number; val: number }[] = [];
            for (let x = 1; x <= 2 * m; x++) {
              const val = suf[i] - dp[i + x][Math.min(n, Math.max(m, x))];
              cands.push({ x, val });
              if (val > dp[i][m]) { dp[i][m] = val; bestX = x; }
            }
            if (m === 1) {
              for (const c of cands) {
                choicesM1.push({ label: `Take X=${c.x}`, value: String(c.val), status: c.x === bestX ? "chosen" : "skipped", detail: `suf-dp[${i + c.x}][${Math.max(1, c.x)}]` });
              }
            }
          }
        }
        sb.add({
          operation: `Row i=${i}`,
          javaLines: [9, 12],
          pythonLines: [9, 11],
          variables: { i, suf: suf[i], dpM1: dp[i][1] },
          dataStructures: {
            array: piles,
            arrayLabel: "piles",
            grid: dp.slice(0, n).map((r) => r.slice(1, cols)),
            gridTitle: "dp[i][M]",
            colLabels: Array.from({ length: cols - 1 }, (_, k) => `M=${k + 1}`),
            arrows: i + 1 < n ? [{ from: [i + 1, 0], to: [i, 0], color: "blue", label: "M=1" }] : [],
            dpChoices: choicesM1,
          },
          highlights: [{ target: "cell", key: `${i},0`, color: "blue", label: String(dp[i][1]) }],
          explanation: `Best stones from pile ${i} (suffix=${suf[i]}): dp[${i}][1] = ${dp[i][1]}.`,
          isIterationBoundary: true,
          dryRun: { i, "m=1": dp[i][1], "m=2": dp[i][2] ?? dp[i][1] },
        });
      }
      sb.add({ operation: `Return ${dp[0][1]}`, javaLines: [15], pythonLines: [12], variables: { result: dp[0][1] }, dataStructures: { grid: dp.slice(0, n).map((r) => r.slice(1, Math.min(n + 1, 6))) }, highlights: [{ target: "cell", key: "0,0", color: "green" }], explanation: `Alice collects at most ${dp[0][1]} stones.`, output: dp[0][1], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 329,
    slug: "longest-increasing-path-in-a-matrix",
    title: "Longest Increasing Path in a Matrix",
    difficulty: "Hard",
    category: "multidimensional-dp",
    pattern: "DFS + Memoization DAG",
    visualizer: "matrix",
    approachId: "lip-memo",
    approachName: "Memoized DFS on Increasing Edges",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Find the length of the longest strictly increasing 4-directional path in a matrix.",
    intuition: ["Strictly increasing edges cannot form a cycle — the grid is a DAG!", "Memoize dfs(r, c) = 1 + max(dfs(neighbors with larger value)).", "Take the max over every starting cell."],
    whyItWorks: "Acyclicity ensures every cell is solved at most once and cached forever.",
    commonMistake: ["Using >= instead of strict > which creates cycles."],
    edgeCases: ["1×1 matrix → 1", "All equal values → 1"],
    followUp: ["Alternative to recursion?", "Kahn's topological sort peeling zero-indegree layers."],
    hint: "Cache memo[r][c] = 1 + max(dfs(nr, nc) for larger neighbors).",
    javaCode: `class Solution {
    private int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    public int longestIncreasingPath(int[][] mat) {
        int m = mat.length, n = mat[0].length, best = 0;
        int[][] memo = new int[m][n];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                best = Math.max(best, dfs(mat, memo, r, c));
        return best;
    }
    private int dfs(int[][] mat, int[][] memo, int r, int c) {
        if (memo[r][c] != 0) return memo[r][c];
        int res = 1;
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nc >= 0 && nr < mat.length && nc < mat[0].length && mat[nr][nc] > mat[r][c])
                res = Math.max(res, 1 + dfs(mat, memo, nr, nc));
        }
        return memo[r][c] = res;
    }
}`,
    pythonCode: `class Solution:
    def longestIncreasingPath(self, matrix: list[list[int]]) -> int:
        m, n = len(matrix), len(matrix[0])
        @cache
        def dfs(r: int, c: int) -> int:
            best = 1
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and matrix[nr][nc] > matrix[r][c]:
                    best = max(best, 1 + dfs(nr, nc))
            return best
        return max(dfs(r, c) for r in range(m) for c in range(n))`,
    inputFields: [{ key: "matrix", label: "matrix JSON", type: "string", placeholder: "[[9,9,4],[6,6,8],[2,1,1]]" }],
    examples: [
      { name: "Example 1", inputLabel: "3×3 matrix", input: { matrix: [[9, 9, 4], [6, 6, 8], [2, 1, 1]] }, expectedOutput: 4 },
      { name: "Example 2", inputLabel: "[[3,4,5],[3,2,6],[2,2,1]]", input: { matrix: [[3, 4, 5], [3, 2, 6], [2, 2, 1]] }, expectedOutput: 4 },
    ],
    dryRunColumns: ["cell", "val", "memo"],
    simulate: (input) => {
      const mat = parseJson<number[][]>(input.matrix, [[9, 9, 4], [6, 6, 8], [2, 1, 1]]);
      const m = mat.length, n = mat[0].length;
      const memo = Array.from({ length: m }, () => new Array(n).fill(0));
      const sb = new StepBuilder();
      const dfs = (r: number, c: number): number => {
        if (memo[r][c]) return memo[r][c];
        let res = 1;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < m && nc < n && mat[nr][nc] > mat[r][c]) res = Math.max(res, 1 + dfs(nr, nc));
        }
        memo[r][c] = res;
        return res;
      };
      let best = 0;
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          const v = dfs(r, c);
          best = Math.max(best, v);
          const arrows: { from: [number, number]; to: [number, number]; color: "green" | "yellow"; label?: string; dashed?: boolean }[] = [];
          const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
          for (const [label, dr, dc] of [["↓", 1, 0], ["↑", -1, 0], ["→", 0, 1], ["←", 0, -1]] as [string, number, number][]) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
            const inc = mat[nr][nc] > mat[r][c];
            if (inc) {
              const isBest = 1 + memo[nr][nc] === v;
              arrows.push({ from: [nr, nc], to: [r, c], color: isBest ? "green" : "yellow", label: isBest ? `+1` : undefined, dashed: !isBest });
              dpChoices.push({ label: `${label} (${mat[nr][nc]})`, value: `1+${memo[nr][nc]}=${1 + memo[nr][nc]}`, status: isBest ? "chosen" : "skipped" });
            } else {
              dpChoices.push({ label: `${label} (${mat[nr][nc]})`, value: "skip", status: "blocked", detail: `≤${mat[r][c]}` });
            }
          }
          sb.add({
            operation: `memo[${r}][${c}] = ${v}`,
            javaLines: [8, 19],
            pythonLines: [11, 12],
            variables: { r, c, val: mat[r][c], memo: v, best },
            pointers: { r, c },
            dataStructures: {
              inputGrid: mat.map((row) => [...row]),
              inputGridTitle: "Input Matrix",
              grid: memo.map((row) => [...row]),
              gridTitle: "memoized lengths",
              arrows,
              formula: `best from (${r},${c}) = ${v}`,
              dpChoices,
            },
            highlights: [
              { target: "inputCell", key: `${r},${c}`, color: "blue" },
              { target: "cell", key: `${r},${c}`, color: v === best ? "green" : "blue", label: String(v) },
            ],
            explanation: `Longest increasing path from (${r},${c}) (val ${mat[r][c]}) is ${v}.`,
            isIterationBoundary: true,
            dryRun: { cell: `(${r},${c})`, val: mat[r][c], memo: v },
          });
        }
      }
      sb.add({ operation: `Return ${best}`, javaLines: [9], pythonLines: [12], variables: { result: best }, dataStructures: { inputGrid: mat.map((row) => [...row]), inputGridTitle: "Input Matrix", grid: memo.map((row) => [...row]), gridTitle: "final memo" }, explanation: `Longest increasing path length is ${best}.`, output: best, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 115,
    slug: "distinct-subsequences",
    title: "Distinct Subsequences",
    difficulty: "Hard",
    category: "multidimensional-dp",
    pattern: "2D Subsequence Count DP",
    visualizer: "matrix",
    approachId: "distinct-subseq-dp",
    approachName: "2D Take / Skip Subsequence Count",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Count the number of distinct subsequences of s that equal t.",
    intuition: ["Empty t has 1 match in any prefix of s: dp[i][0] = 1.", "If s[i-1] == t[j-1], we can match OR skip s[i-1]: dp[i-1][j-1] + dp[i-1][j].", "Otherwise we must skip s[i-1]: dp[i-1][j]."],
    whyItWorks: "Every subsequence either consumes the current character of s or skips it.",
    commonMistake: ["Forgetting base column dp[i][0] = 1."],
    edgeCases: ["len(s) < len(t) → 0"],
    followUp: ["Space optimization?", "1D backward array of size len(t) + 1."],
    hint: "Match adds diagonal dp[i-1][j-1] + top dp[i-1][j]; else top dp[i-1][j].",
    javaCode: `class Solution {
    public int numDistinct(String s, String t) {
        int m = s.length(), n = t.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = 1;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++) {
                dp[i][j] = dp[i - 1][j];
                if (s.charAt(i - 1) == t.charAt(j - 1)) dp[i][j] += dp[i - 1][j - 1];
            }
        return dp[m][n];
    }
}`,
    pythonCode: `class Solution:
    def numDistinct(self, s: str, t: str) -> int:
        m, n = len(s), len(t)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m + 1): dp[i][0] = 1
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                dp[i][j] = dp[i - 1][j]
                if s[i - 1] == t[j - 1]: dp[i][j] += dp[i - 1][j - 1]
        return dp[m][n]`,
    inputFields: [
      { key: "s", label: "s", type: "string", placeholder: "rabbbit" },
      { key: "t", label: "t", type: "string", placeholder: "rabbit" },
    ],
    examples: [
      { name: "Example 1", inputLabel: '"rabbbit", "rabbit"', input: { s: "rabbbit", t: "rabbit" }, expectedOutput: 3 },
      { name: "Example 2", inputLabel: '"babgbag", "bag"', input: { s: "babgbag", t: "bag" }, expectedOutput: 5 },
    ],
    dryRunColumns: ["i", "row"],
    simulate: (input) => {
      const s = strVal(input.s, "rabbbit");
      const t = strVal(input.t, "rabbit");
      const m = s.length, n = t.length;
      const rowLabels = ['""', ...s.split("")];
      const colLabels = ['""', ...t.split("")];
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = 1;
      const sb = new StepBuilder();
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const skip = dp[i - 1][j];
          const match = s[i - 1] === t[j - 1];
          const take = match ? dp[i - 1][j - 1] : 0;
          dp[i][j] = skip + take;
          const arrows = match
            ? [
                { from: [i - 1, j] as [number, number], to: [i, j] as [number, number], color: "yellow" as const, label: `skip:${skip}` },
                { from: [i - 1, j - 1] as [number, number], to: [i, j] as [number, number], color: "green" as const, label: `add:${take}` },
              ]
            : [{ from: [i - 1, j] as [number, number], to: [i, j] as [number, number], color: "yellow" as const, label: `skip` }];
          const dpChoices = match
            ? [
                { label: `Skip s[${i - 1}] ↓`, value: `+${skip}`, status: "added" as const },
                { label: `Match '${s[i - 1]}' ↘`, value: `+${take}`, status: "added" as const },
              ]
            : [
                { label: `Skip s[${i - 1}] ↓`, value: String(skip), status: "chosen" as const },
                { label: `Match '${s[i - 1]}'≠'${t[j - 1]}'`, value: "0", status: "blocked" as const },
              ];
          sb.add({
            operation: `(${i},${j}) '${s[i - 1]}' vs '${t[j - 1]}' → ${dp[i][j]}`,
            javaLines: [8, 9],
            pythonLines: [8, 9],
            variables: { i, j, skip, take, ways: dp[i][j] },
            pointers: { i: i - 1, j: j - 1 },
            dataStructures: {
              grid: dp.map((r) => [...r]),
              gridTitle: `Distinct Subseq ("${s}" / "${t}")`,
              rowLabels,
              colLabels,
              arrows,
              formula: match ? `${skip} + ${take} = ${dp[i][j]}` : `skip = ${skip}`,
              dpChoices,
            },
            highlights: [{ target: "cell", key: `${i},${j}`, color: match ? "green" : "blue" }],
            explanation: match ? `Match '${s[i - 1]}': add skip(${skip}) + match(${take}) = ${dp[i][j]}.` : `Mismatch: skip '${s[i - 1]}' → ${skip}.`,
            isIterationBoundary: true,
            dryRun: { i, row: `(${i},${j})=${dp[i][j]}` },
          });
        }
      }
      sb.add({ operation: `Return ${dp[m][n]}`, javaLines: [11], pythonLines: [10], variables: { result: dp[m][n] }, dataStructures: { grid: dp.map((r) => [...r]), rowLabels, colLabels }, highlights: [{ target: "cell", key: `${m},${n}`, color: "green" }], explanation: `Total distinct subsequences: ${dp[m][n]}.`, output: dp[m][n], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 312,
    slug: "burst-balloons",
    title: "Burst Balloons",
    difficulty: "Hard",
    category: "multidimensional-dp",
    pattern: "Reverse Interval DP",
    visualizer: "matrix",
    approachId: "burst-balloons-dp",
    approachName: "Last-Balloon Interval DP",
    timeComplexity: "O(n³)",
    spaceComplexity: "O(n²)",
    problem: "Bursting balloon i yields nums[i-1]*nums[i]*nums[i+1] coins (boundaries count as 1). Maximize total coins.",
    intuition: ["Pad nums with 1 at both ends.", "Think backwards: pick balloon k to burst LAST inside open interval (l, r).", "Its neighbors when popped are fixed as arr[l] and arr[r], making left and right subproblems independent!"],
    whyItWorks: "Fixing the last burst decouples subintervals cleanly with zero cross-boundary mutation.",
    commonMistake: ["Thinking of bursting k first causes neighboring values to change unpredictably."],
    edgeCases: ["Single balloon [5] → 5"],
    followUp: ["Why pad with 1 on both ends?", "Avoids boundary checks for first/last balloons."],
    hint: "dp[l][r] = max over l<k<r of dp[l][k] + arr[l]*arr[k]*arr[r] + dp[k][r].",
    javaCode: `class Solution {
    public int maxCoins(int[] nums) {
        int n = nums.length;
        int[] a = new int[n + 2];
        a[0] = a[n + 1] = 1;
        for (int i = 0; i < n; i++) a[i + 1] = nums[i];
        int[][] dp = new int[n + 2][n + 2];
        for (int len = 2; len < n + 2; len++)
            for (int l = 0; l + len < n + 2; l++) {
                int r = l + len;
                for (int k = l + 1; k < r; k++)
                    dp[l][r] = Math.max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);
            }
        return dp[0][n + 1];
    }
}`,
    pythonCode: `class Solution:
    def maxCoins(self, nums: list[int]) -> int:
        a = [1] + nums + [1]
        m = len(a)
        dp = [[0] * m for _ in range(m)]
        for length in range(2, m):
            for l in range(m - length):
                r = l + length
                for k in range(l + 1, r):
                    dp[l][r] = max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r])
        return dp[0][m - 1]`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[3,1,5,8]" }],
    examples: [
      { name: "Example 1", inputLabel: "[3,1,5,8]", input: { nums: [3, 1, 5, 8] }, expectedOutput: 167 },
      { name: "Two Balloons", inputLabel: "[1,5]", input: { nums: [1, 5] }, expectedOutput: 10 },
    ],
    dryRunColumns: ["interval", "bestK", "coins"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [3, 1, 5, 8]);
      const a = [1, ...nums, 1];
      const m = a.length;
      const dp = Array.from({ length: m }, () => new Array(m).fill(0));
      const sb = new StepBuilder();
      for (let len = 2; len < m; len++) {
        for (let l = 0; l + len < m; l++) {
          const r = l + len;
          let bestK = l + 1;
          const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
          const candVals: { k: number; val: number; detail: string }[] = [];
          for (let k = l + 1; k < r; k++) {
            const val = dp[l][k] + a[l] * a[k] * a[r] + dp[k][r];
            candVals.push({ k, val, detail: `${dp[l][k]}+${a[l]}·${a[k]}·${a[r]}+${dp[k][r]}` });
            if (val > dp[l][r]) { dp[l][r] = val; bestK = k; }
          }
          for (const cv of candVals) {
            dpChoices.push({ label: `Last k=${cv.k} (${a[cv.k]})`, value: String(cv.val), status: cv.k === bestK ? "chosen" : "skipped", detail: cv.detail });
          }
          sb.add({
            operation: `(${l},${r}) best k=${bestK}`,
            javaLines: [12],
            pythonLines: [10],
            variables: { l, r, bestK, coins: dp[l][r] },
            dataStructures: {
              array: a,
              arrayLabel: "padded",
              grid: dp.map((row) => [...row]),
              gridTitle: "interval coins",
              arrows: [
                { from: [l, bestK], to: [l, r], color: "green", label: "left" },
                { from: [bestK, r], to: [l, r], color: "green", label: "right" },
              ],
              formula: `best k=${bestK} → ${dp[l][r]}`,
              dpChoices,
            },
            highlights: [{ target: "cell", key: `${l},${r}`, color: "blue" }],
            explanation: `Interval (${l},${r}) peaks at ${dp[l][r]} by bursting index ${bestK} (${a[bestK]}) last.`,
            isIterationBoundary: true,
            dryRun: { interval: `(${l},${r})`, bestK, coins: dp[l][r] },
          });
        }
      }
      sb.add({ operation: `Return ${dp[0][m - 1]}`, javaLines: [14], pythonLines: [11], variables: { result: dp[0][m - 1] }, dataStructures: { grid: dp.map((r) => [...r]) }, highlights: [{ target: "cell", key: `0,${m - 1}`, color: "green" }], explanation: `Maximum coins: ${dp[0][m - 1]}.`, output: dp[0][m - 1], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 10,
    slug: "regular-expression-matching",
    title: "Regular Expression Matching",
    difficulty: "Hard",
    category: "multidimensional-dp",
    pattern: "2D Regex Match DP",
    visualizer: "matrix",
    approachId: "regex-2d-dp",
    approachName: "2D Pattern Matching DP",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Match string s against pattern p supporting '.' (any single char) and '*' (zero or more of the preceding element).",
    intuition: ["dp[i][j] = whether s[0..i-1] matches p[0..j-1].", "If p[j-1] == '*', either skip 'x*' (dp[i][j-2]) or consume one matching char (dp[i-1][j]).", "Otherwise match single char or '.' and look at dp[i-1][j-1]."],
    whyItWorks: "Zero-or-more repetition decomposes into 0 occurrences (left by 2) or 1+ occurrences (up by 1).",
    commonMistake: ["Forgetting to initialize empty-string patterns like 'a*b*' on row 0."],
    edgeCases: ["'aa', 'a' → false", "'aa', 'a*' → true", "'ab', '.*' → true"],
    followUp: ["Can you reduce space to O(n)?", "Use a rolling 1D boolean array saving the diagonal cell."],
    hint: "On '*', check dp[i][j-2] OR (match(s[i-1], p[j-2]) && dp[i-1][j]).",
    javaCode: `class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;
        for (int j = 2; j <= n; j++)
            if (p.charAt(j - 1) == '*') dp[0][j] = dp[0][j - 2];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++) {
                char pc = p.charAt(j - 1);
                if (pc == '*') {
                    dp[i][j] = dp[i][j - 2] ||
                        ((p.charAt(j - 2) == '.' || p.charAt(j - 2) == s.charAt(i - 1)) && dp[i - 1][j]);
                } else {
                    dp[i][j] = (pc == '.' || pc == s.charAt(i - 1)) && dp[i - 1][j - 1];
                }
            }
        return dp[m][n];
    }
}`,
    pythonCode: `class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        m, n = len(s), len(p)
        dp = [[False] * (n + 1) for _ in range(m + 1)]
        dp[0][0] = True
        for j in range(2, n + 1):
            if p[j - 1] == "*": dp[0][j] = dp[0][j - 2]
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if p[j - 1] == "*":
                    dp[i][j] = dp[i][j - 2] or (p[j - 2] in (".", s[i - 1]) and dp[i - 1][j])
                else:
                    dp[i][j] = p[j - 1] in (".", s[i - 1]) and dp[i - 1][j - 1]
        return dp[m][n]`,
    inputFields: [
      { key: "s", label: "s", type: "string", placeholder: "ab" },
      { key: "p", label: "p", type: "string", placeholder: ".*" },
    ],
    examples: [
      { name: "No Match", inputLabel: '"aa", "a"', input: { s: "aa", p: "a" }, expectedOutput: false },
      { name: "Star Repeat", inputLabel: '"aa", "a*"', input: { s: "aa", p: "a*" }, expectedOutput: true },
      { name: "Dot Star", inputLabel: '"ab", ".*"', input: { s: "ab", p: ".*" }, expectedOutput: true },
    ],
    dryRunColumns: ["i", "row"],
    simulate: (input) => {
      const s = strVal(input.s, "ab");
      const p = strVal(input.p, ".*");
      const m = s.length, n = p.length;
      const rowLabels = ['""', ...s.split("")];
      const colLabels = ['""', ...p.split("")];
      const dp = Array.from({ length: m + 1 }, () => new Array<boolean>(n + 1).fill(false));
      dp[0][0] = true;
      const fmt = () => dp.map((r) => r.map((v) => (v ? "T" : "·")));
      const sb = new StepBuilder();
      sb.add({
        operation: "Init dp[0][0] = true",
        javaLines: [5],
        pythonLines: [5],
        variables: { i: 0, j: 0, val: true },
        dataStructures: { grid: fmt(), gridTitle: `init ("${s}" vs "${p}")`, rowLabels, colLabels },
        highlights: [{ target: "cell", key: "0,0", color: "green", label: "T" }],
        explanation: "Empty string always matches empty pattern.",
        dryRun: { i: 0, row: dp[0].map((v) => (v ? "T" : ".")).join("") },
      });
      for (let j = 2; j <= n; j++) {
        if (p[j - 1] === "*") {
          dp[0][j] = dp[0][j - 2];
          sb.add({
            operation: `Empty match "${p.slice(0, j)}" → ${dp[0][j]}`,
            javaLines: [6, 7],
            pythonLines: [6, 7],
            variables: { i: 0, j, val: dp[0][j] },
            dataStructures: {
              grid: fmt(),
              gridTitle: `init row 0 ("${p}")`,
              rowLabels,
              colLabels,
              arrows: [{ from: [0, j - 2], to: [0, j], color: dp[0][j] ? "green" : "yellow", label: "skip*", dashed: !dp[0][j] }],
              dpChoices: [{ label: `Skip '${p[j - 2]}*'`, value: String(dp[0][j]), status: dp[0][j] ? "chosen" : "skipped" }],
            },
            highlights: [{ target: "cell", key: `0,${j}`, color: dp[0][j] ? "green" : "red" }],
            explanation: `'${p[j - 2]}*' can match empty string: ${dp[0][j]}.`,
            dryRun: { i: 0, row: dp[0].map((v) => (v ? "T" : ".")).join("") },
          });
        }
      }
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const isStar = p[j - 1] === "*";
          const arrows: { from: [number, number]; to: [number, number]; color: "green" | "yellow"; label: string; dashed?: boolean }[] = [];
          const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
          if (isStar) {
            const skipStar = dp[i][j - 2];
            const charOk = p[j - 2] === "." || p[j - 2] === s[i - 1];
            const extendStar = charOk && dp[i - 1][j];
            dp[i][j] = skipStar || extendStar;
            arrows.push({ from: [i, j - 2], to: [i, j], color: skipStar ? "green" : "yellow", label: "0x", dashed: !skipStar });
            arrows.push({ from: [i - 1, j], to: [i, j], color: extendStar ? "green" : "yellow", label: "1+x", dashed: !extendStar });
            dpChoices.push({ label: `Skip '${p[j - 2]}*' (0×)`, value: String(skipStar), status: skipStar ? "chosen" : "skipped" });
            dpChoices.push({ label: `Extend '${p[j - 2]}*' (1+×)`, value: String(extendStar), status: extendStar ? "chosen" : charOk ? "skipped" : "blocked", detail: charOk ? `prev=${dp[i - 1][j]}` : `≠'${s[i - 1]}'` });
          } else {
            const charOk = p[j - 1] === "." || p[j - 1] === s[i - 1];
            const prev = dp[i - 1][j - 1];
            dp[i][j] = charOk && prev;
            arrows.push({ from: [i - 1, j - 1], to: [i, j], color: dp[i][j] ? "green" : "yellow", label: charOk ? "match" : "≠", dashed: !dp[i][j] });
            dpChoices.push({ label: `Match '${s[i - 1]}' vs '${p[j - 1]}'`, value: String(dp[i][j]), status: dp[i][j] ? "chosen" : charOk ? "skipped" : "blocked" });
          }
          sb.add({
            operation: `dp[${i}][${j}]: '${s[i - 1]}' vs '${p[j - 1]}' → ${dp[i][j] ? "T" : "F"}`,
            javaLines: isStar ? [11, 12] : [15],
            pythonLines: isStar ? [11] : [13],
            variables: { i, j, ch: s[i - 1], pat: p[j - 1], match: dp[i][j] },
            pointers: { i: i - 1, j: j - 1 },
            dataStructures: {
              grid: fmt(),
              gridTitle: `regex "${s}" vs "${p}"`,
              rowLabels,
              colLabels,
              arrows,
              dpChoices,
            },
            highlights: [{ target: "cell", key: `${i},${j}`, color: dp[i][j] ? "green" : "red" }],
            explanation: isStar ? `Star '${p[j - 2]}*': skip (${dp[i][j - 2]}) or extend (${dp[i - 1][j]}).` : `Single match '${s[i - 1]}' vs '${p[j - 1]}' → ${dp[i][j]}.`,
            isIterationBoundary: true,
            dryRun: { i, row: dp[i].map((v) => (v ? "T" : ".")).join("") },
          });
        }
      }
      sb.add({ operation: `Return ${dp[m][n]}`, javaLines: [18], pythonLines: [14], variables: { result: dp[m][n] }, dataStructures: { grid: fmt(), rowLabels, colLabels }, highlights: [{ target: "cell", key: `${m},${n}`, color: dp[m][n] ? "green" : "red" }], explanation: `Regex match result: ${dp[m][n]}.`, output: dp[m][n], isOutputStep: true });
      return sb.build();
    },
  }),
];
