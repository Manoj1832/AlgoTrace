import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isPalindrome(int x) {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;
        int rev = 0;
        while (x > rev) {
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        return x == rev || x == rev / 10;
    }
}`;

const PYTHON = `class Solution:
    def isPalindrome(self, x: int) -> bool:
        if x < 0 or (x % 10 == 0 and x != 0):
            return False
        rev = 0
        while x > rev:
            rev = rev * 10 + x % 10
            x //= 10
        return x == rev or x == rev // 10`;

export const palindromeNumberProblem: ProblemDefinition = {
  id: 9,
  slug: "palindrome-number",
  title: "Palindrome Number",
  difficulty: "Easy",
  category: "math",
  pattern: "Half-Digit Reversal",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/palindrome-number/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/palindrome-number/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0009.Palindrome%20Number" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/9/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/palindrome-number" },
  ],
  explanation: {
    problem: "Return true if integer x reads the same forward and backward without converting it to a string.",
    intuition: ["Reject negatives and non-zero multiples of 10.", "Reverse only the second half of the digits until x <= rev.", "Compare x == rev (even digits) or x == rev / 10 (odd digits)."],
    whyItWorks: "Reversing only half the digits avoids integer overflow and cuts work in half.",
    commonMistake: ["Reversing the entire integer can overflow 32-bit int."],
    edgeCases: ["Negative numbers → false", "0 → true", "10 → false"],
    followUps: [{ question: "Why reject x % 10 == 0 when x != 0?", answer: "No non-zero integer has a leading zero." }],
    hints: ["Stop reversing once rev >= x."],
  },
  inputFields: [{ key: "x", label: "x", type: "number", placeholder: "121" }],
  validateInput: (input) => (Number.isInteger(Number(input.x)) ? null : "Enter an integer."),
  examples: [
    { name: "Odd (121)", inputLabel: "x = 121", input: { x: 121 }, expectedOutput: true },
    { name: "Negative", inputLabel: "x = -121", input: { x: -121 }, expectedOutput: false },
    { name: "Trailing 0", inputLabel: "x = 10", input: { x: 10 }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "half-reverse",
      name: "Half Reversal",
      isOptimal: true,
      timeComplexity: "O(log10 n)",
      spaceComplexity: "O(1)",
      intuition: ["Reverse digits into rev while x > rev."],
      steps: ["Reject negatives and trailing zeros.", "Pop last digit from x and push onto rev while x > rev.", "Return x == rev || x == rev / 10."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["x", "digit", "rev"],
      simulate: (input) => {
        let x = Number(input.x ?? 121);
        const sb = new StepBuilder();
        if (x < 0 || (x % 10 === 0 && x !== 0)) {
          sb.add({
            operation: "Early reject → false",
            javaLines: [3],
            pythonLines: [3, 4],
            variables: { x, result: false },
            dataStructures: { array: Array.from(String(x)), arrayLabel: "digits" },
            explanation: `${x < 0 ? "Negative number" : "Non-zero trailing zero"} cannot be a palindrome.`,
            output: false,
            isOutputStep: true,
          });
          return sb.build();
        }
        let rev = 0;
        while (x > rev) {
          const d = x % 10;
          rev = rev * 10 + d;
          x = Math.floor(x / 10);
          sb.add({
            operation: `Extract ${d}: x=${x}, rev=${rev}`,
            javaLines: [6, 7],
            pythonLines: [7, 8],
            variables: { x, digit: d, rev },
            dataStructures: { array: Array.from(String(rev)), arrayLabel: "rev half" },
            explanation: `Moved digit ${d}: left half x=${x}, reversed right half rev=${rev}.`,
            isIterationBoundary: true,
            dryRun: { x, digit: d, rev },
          });
        }
        const ok = x === rev || x === Math.floor(rev / 10);
        sb.add({
          operation: `Return ${ok}`,
          javaLines: [9],
          pythonLines: [9],
          variables: { x, rev, result: ok },
          dataStructures: { array: [x, rev], arrayLabel: "[x, rev]" },
          explanation: `x=${x}, rev=${rev} (rev/10=${Math.floor(rev / 10)}) → ${ok}.`,
          output: ok,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
