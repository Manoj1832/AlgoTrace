import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            int diff = gas[i] - cost[i];
            total += diff;
            tank += diff;
            if (tank < 0) {
                start = i + 1;
                tank = 0;
            }
        }
        return total >= 0 ? start : -1;
    }
}`;

const PYTHON = `class Solution:
    def canCompleteCircuit(self, gas: list[int], cost: list[int]) -> int:
        total = tank = start = 0
        for i in range(len(gas)):
            diff = gas[i] - cost[i]
            total += diff
            tank += diff
            if tank < 0:
                start = i + 1
                tank = 0
        return start if total >= 0 else -1`;

export const gasStationProblem: ProblemDefinition = {
  id: 134,
  slug: "gas-station",
  title: "Gas Station",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Greedy Tank Reset (Circular)",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/gas-station/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/gas-station/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0134.Gas%20Station" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/134/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/gas-station" },
  ],
  explanation: {
    problem:
      "Given gas[i] and cost[i] around a circular route, return the unique starting station index that lets you complete the full clockwise loop, or -1 if impossible.",
    intuition: [
      "Net gain at each station is diff = gas[i] - cost[i].",
      "If running tank drops below 0 at station i, no station in [start..i] can succeed.",
      "Greedily reset start = i + 1 and tank = 0.",
    ],
    whyItWorks:
      "When total >= 0 across the entire ring, the surplus gathered from the final start to the end is guaranteed to cover the earlier deficit.",
    commonMistake: [
      "Brute-forcing every start station in O(n²).",
    ],
    edgeCases: [
      "Total gas < total cost → return -1",
      "Single station [5], [4] → return 0",
    ],
    followUps: [
      {
        question: "Why don't we need to wrap around to verify start?",
        answer: "Because total >= 0 guarantees the suffix surplus covers the prefix deficit.",
      },
    ],
    hints: [
      "Track both total surplus and current tank.",
      "Whenever tank < 0, jump start directly to i + 1.",
    ],
  },
  inputFields: [
    { key: "gas", label: "gas", type: "number-array", placeholder: "[1, 2, 3, 4, 5]" },
    { key: "cost", label: "cost", type: "number-array", placeholder: "[3, 4, 5, 1, 2]" },
  ],
  validateInput: (input) => {
    const g = input.gas as number[];
    const c = input.cost as number[];
    if (!Array.isArray(g) || !Array.isArray(c) || g.length !== c.length || g.length === 0) {
      return "gas and cost must be non-empty arrays of equal length.";
    }
    return null;
  },
  examples: [
    { name: "Start at 3", inputLabel: "gas=[1,2,3,4,5], cost=[3,4,5,1,2]", input: { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] }, expectedOutput: 3 },
    { name: "Impossible", inputLabel: "gas=[2,3,4], cost=[3,4,3]", input: { gas: [2, 3, 4], cost: [3, 4, 3] }, expectedOutput: -1 },
    { name: "Single Station", inputLabel: "gas=[5], cost=[4]", input: { gas: [5], cost: [4] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "greedy-reset",
      name: "Greedy Reset",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Accumulate diff = gas[i] - cost[i] into total and tank.",
        "If tank < 0, reset candidate start = i + 1 and tank = 0.",
      ],
      steps: [
        "Set total = 0, tank = 0, start = 0.",
        "Loop i from 0 to n - 1.",
        "Add gas[i] - cost[i] to total and tank.",
        "If tank < 0, set start = i + 1 and tank = 0.",
        "Return total >= 0 ? start : -1.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "gas", "cost", "diff", "tank", "total", "start"],
      simulate: (input) => {
        const gas = (input.gas as number[]) ?? [];
        const cost = (input.cost as number[]) ?? [];
        const stations = gas.map((g, idx) => ({ idx, gas: g, cost: cost[idx], diff: g - cost[idx] }));
        const sb = new StepBuilder();
        let total = 0;
        let tank = 0;
        let start = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { total: 0, tank: 0, start: 0 },
          dataStructures: {
            circularRoute: { stations, currentIdx: -1, startIdx: 0, tank: 0, total: 0 },
          },
          explanation: "Start at station 0 with tank = 0 and total = 0.",
          dryRun: { i: "-", gas: "-", cost: "-", diff: "-", tank: 0, total: 0, start: 0 },
        });

        for (let i = 0; i < gas.length; i++) {
          const diff = gas[i] - cost[i];
          total += diff;
          tank += diff;
          const reset = tank < 0;
          if (reset) {
            start = i + 1;
            tank = 0;
          }

          sb.add({
            operation: reset ? `Station ${i}: Tank < 0 → Reset start = ${start}` : `Station ${i}: Continue`,
            javaLines: reset ? [5, 6, 7, 8, 9, 10] : [5, 6, 7],
            pythonLines: reset ? [5, 6, 7, 8, 9, 10] : [5, 6, 7],
            variables: { i, diff, tank, total, start },
            dataStructures: {
              circularRoute: {
                stations,
                currentIdx: i,
                startIdx: start,
                tank,
                total,
                resetTriggered: reset,
              },
            },
            condition: reset ? "tank < 0" : "tank >= 0",
            conditionResult: reset,
            explanation: reset
              ? `Diff ${diff} drained tank below 0. Greedily jump start to i + 1 = ${start}, reset tank = 0.`
              : `Station ${i} net diff ${diff >= 0 ? "+" : ""}${diff}. Keep start = ${start}, tank = ${tank}.`,
            isIterationBoundary: true,
            dryRun: { i, gas: gas[i], cost: cost[i], diff, tank, total, start },
          });
        }

        const ans = total >= 0 ? start : -1;
        sb.add({
          operation: ans >= 0 ? `Valid Start = ${ans}` : "Impossible (-1)",
          javaLines: [13],
          pythonLines: [11],
          variables: { total, start, result: ans },
          dataStructures: {
            circularRoute: {
              stations,
              currentIdx: -1,
              startIdx: ans >= 0 ? ans : -1,
              tank,
              total,
              found: ans >= 0,
            },
          },
          explanation:
            ans >= 0
              ? `total (${total}) >= 0. Starting at station ${ans} completes the circle!`
              : `total (${total}) < 0. Not enough gas overall — return -1.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
