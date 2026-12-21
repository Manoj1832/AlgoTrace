import type { ProblemDefinition } from "@/engine/types";
import {
  StepBuilder,
  arrOfNum,
  arrOfStr,
  makeNCProblem,
  numVal,
  strVal,
} from "./helpers";

export const NC_TWO_POINTERS_SW: ProblemDefinition[] = [
  makeNCProblem({
    id: 344,
    slug: "reverse-string",
    title: "Reverse String",
    difficulty: "Easy",
    category: "two-pointers",
    pattern: "Opposite Swap",
    visualizer: "two-pointers",
    approachId: "two-ptr-swap",
    approachName: "Two-Pointer In-Place Swap",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Reverse a character array in place using O(1) extra memory.",
    intuition: ["Place l at 0 and r at n - 1.", "Swap s[l] and s[r].", "Move both inward until l >= r."],
    whyItWorks: "Each swap puts two mirrored characters into their final reversed positions.",
    commonMistake: ["Using a second array violates the O(1) extra-space requirement."],
    edgeCases: ["Single char array stays unchanged"],
    followUp: ["How many swaps occur?", "Floor(n / 2) swaps."],
    hint: "Swap opposite ends and move inward.",
    javaCode: `class Solution {
    public void reverseString(char[] s) {
        int l = 0, r = s.length - 1;
        while (l < r) {
            char t = s[l];
            s[l++] = s[r];
            s[r--] = t;
        }
    }
}`,
    pythonCode: `class Solution:
    def reverseString(self, s: list[str]) -> None:
        l, r = 0, len(s) - 1
        while l < r:
            s[l], s[r] = s[r], s[l]
            l += 1
            r -= 1`,
    inputFields: [{ key: "s", label: "s (JSON chars)", type: "string-array", placeholder: '["h","e","l","l","o"]' }],
    examples: [
      { name: "hello", inputLabel: '["h","e","l","l","o"]', input: { s: ["h", "e", "l", "l", "o"] }, expectedOutput: ["o", "l", "l", "e", "h"] },
    ],
    dryRunColumns: ["l", "r", "swap"],
    simulate: (input) => {
      const a = [...arrOfStr(input.s, ["h", "e", "l", "l", "o"])];
      let l = 0, r = a.length - 1;
      const sb = new StepBuilder();
      while (l < r) {
        const pair = `${a[l]}↔${a[r]}`;
        [a[l], a[r]] = [a[r], a[l]];
        sb.add({
          operation: `Swap ${pair}`,
          javaLines: [5, 6, 7],
          pythonLines: [5, 6, 7],
          variables: { l, r },
          pointers: { l, r },
          dataStructures: { array: [...a], arrayLabel: "s" },
          highlights: [
            { target: "array", key: l, color: "orange", label: a[l] },
            { target: "array", key: r, color: "orange", label: a[r] },
          ],
          explanation: `Swapped s[${l}] and s[${r}] (${pair}).`,
          isIterationBoundary: true,
          dryRun: { l, r, swap: pair },
        });
        l++; r--;
      }
      sb.add({
        operation: "Done",
        javaLines: [4],
        pythonLines: [4],
        variables: { result: a },
        dataStructures: { array: [...a], arrayLabel: "s", ans: [...a] },
        explanation: `Reversed string: [${a.join(", ")}].`,
        output: a,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 680,
    slug: "valid-palindrome-ii",
    title: "Valid Palindrome II",
    difficulty: "Easy",
    category: "two-pointers",
    pattern: "One-Skip Check",
    visualizer: "two-pointers",
    approachId: "one-deletion",
    approachName: "Two Pointers + One Skip",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Return true if s can become a palindrome after deleting at most one character.",
    intuition: ["Scan inward with l and r while chars match.", "At the first mismatch, try skipping l OR skipping r.", "If either remaining slice is a palindrome, return true."],
    whyItWorks: "Everything outside [l..r] already matched symmetrically, so one of the two mismatched chars must be deleted.",
    commonMistake: ["Only trying to skip left fails on strings like 'abca' where deleting right/left differs."],
    edgeCases: ["Already palindrome → true with 0 deletions"],
    followUp: ["Allow up to k deletions?", "Use recursion with memoization on (l, r, k)."],
    hint: "On first mismatch test (l+1, r) or (l, r-1).",
    javaCode: `class Solution {
    public boolean validPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            if (s.charAt(l) != s.charAt(r)) {
                return isPal(s, l + 1, r) || isPal(s, l, r - 1);
            }
            l++; r--;
        }
        return true;
    }
    private boolean isPal(String s, int l, int r) {
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }
}`,
    pythonCode: `class Solution:
    def validPalindrome(self, s: str) -> bool:
        def pal(l: int, r: int) -> bool:
            while l < r:
                if s[l] != s[r]:
                    return False
                l += 1; r -= 1
            return True
        l, r = 0, len(s) - 1
        while l < r:
            if s[l] != s[r]:
                return pal(l + 1, r) or pal(l, r - 1)
            l += 1; r -= 1
        return True`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "abca" }],
    examples: [
      { name: "Skip One", inputLabel: '"abca"', input: { s: "abca" }, expectedOutput: true },
      { name: "Impossible", inputLabel: '"abc"', input: { s: "abc" }, expectedOutput: false },
    ],
    dryRunColumns: ["l", "r", "action"],
    simulate: (input) => {
      const s = strVal(input.s, "abca");
      const chars = Array.from(s);
      const isPal = (a: number, b: number) => {
        while (a < b) if (s[a++] !== s[b--]) return false;
        return true;
      };
      const sb = new StepBuilder();
      let l = 0, r = s.length - 1;
      while (l < r) {
        if (s[l] !== s[r]) {
          const skipL = isPal(l + 1, r);
          const skipR = isPal(l, r - 1);
          const ok = skipL || skipR;
          sb.add({
            operation: `Mismatch '${s[l]}'!='${s[r]}' → ${ok}`,
            javaLines: [5, 6],
            pythonLines: [11, 12],
            variables: { l, r, skipL, skipR, result: ok },
            pointers: { l, r },
            dataStructures: { array: chars, arrayLabel: "s" },
            highlights: [
              { target: "array", key: l, color: skipL ? "green" : "red", label: "skipL" },
              { target: "array", key: r, color: skipR ? "green" : "red", label: "skipR" },
            ],
            explanation: `Skip left → ${skipL}; skip right → ${skipR}. Result = ${ok}.`,
            output: ok,
            isOutputStep: true,
            dryRun: { l, r, action: `skipL=${skipL},skipR=${skipR}` },
          });
          return sb.build();
        }
        sb.add({
          operation: `Match '${s[l]}'=='${s[r]}'`,
          javaLines: [8],
          pythonLines: [13],
          variables: { l, r },
          pointers: { l, r },
          dataStructures: { array: chars, arrayLabel: "s" },
          highlights: [
            { target: "array", key: l, color: "green", label: "ok" },
            { target: "array", key: r, color: "green", label: "ok" },
          ],
          explanation: `s[${l}] and s[${r}] match; move inward.`,
          isIterationBoundary: true,
          dryRun: { l, r, action: "match" },
        });
        l++; r--;
      }
      sb.add({
        operation: "Return true",
        javaLines: [10],
        pythonLines: [14],
        variables: { result: true },
        dataStructures: { array: chars, arrayLabel: "s" },
        explanation: "Already a palindrome with 0 deletions.",
        output: true,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1768,
    slug: "merge-strings-alternately",
    title: "Merge Strings Alternately",
    difficulty: "Easy",
    category: "two-pointers",
    pattern: "Alternating Two Pointers",
    visualizer: "two-pointers",
    approachId: "alt-merge",
    approachName: "Alternating Index Walk",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(m + n)",
    problem: "Merge word1 and word2 by alternating characters starting with word1, then appending any leftover tail.",
    intuition: ["Loop while i < len(word1) or i < len(word2).", "Append word1[i] if in bounds.", "Append word2[i] if in bounds."],
    whyItWorks: "A single loop index interleaves both strings and cleanly drains whichever string is longer.",
    commonMistake: ["Stopping when the shorter string ends drops the longer tail."],
    edgeCases: ["Unequal lengths like 'ab' & 'pqrs' → 'apbqrs'"],
    followUp: ["Merge k strings alternately?", "Use one outer index i up to max length across all k strings."],
    hint: "Use one index i up to max(len1, len2).",
    javaCode: `class Solution {
    public String mergeAlternately(String w1, String w2) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < w1.length() || i < w2.length(); i++) {
            if (i < w1.length()) sb.append(w1.charAt(i));
            if (i < w2.length()) sb.append(w2.charAt(i));
        }
        return sb.toString();
    }
}`,
    pythonCode: `class Solution:
    def mergeAlternately(self, w1: str, w2: str) -> str:
        out: list[str] = []
        for i in range(max(len(w1), len(w2))):
            if i < len(w1):
                out.append(w1[i])
            if i < len(w2):
                out.append(w2[i])
        return "".join(out)`,
    inputFields: [
      { key: "word1", label: "word1", type: "string", placeholder: "abc" },
      { key: "word2", label: "word2", type: "string", placeholder: "pqr" },
    ],
    examples: [
      { name: "Equal", inputLabel: '"abc", "pqr"', input: { word1: "abc", word2: "pqr" }, expectedOutput: "apbqcr" },
      { name: "Longer 2nd", inputLabel: '"ab", "pqrs"', input: { word1: "ab", word2: "pqrs" }, expectedOutput: "apbqrs" },
    ],
    dryRunColumns: ["i", "w1[i]", "w2[i]", "out"],
    simulate: (input) => {
      const w1 = strVal(input.word1, "abc"), w2 = strVal(input.word2, "pqr");
      const sb = new StepBuilder();
      let out = "";
      for (let i = 0; i < Math.max(w1.length, w2.length); i++) {
        if (i < w1.length) out += w1[i];
        if (i < w2.length) out += w2[i];
        sb.add({
          operation: `Step i=${i} → "${out}"`,
          javaLines: [5, 6],
          pythonLines: [5, 6, 7, 8],
          variables: { i, w1Char: w1[i] ?? "-", w2Char: w2[i] ?? "-", out },
          pointers: { i },
          dataStructures: { array: Array.from(out), arrayLabel: "merged", ans: out },
          explanation: `Appended ${w1[i] ?? ""}${w2[i] ?? ""} → "${out}".`,
          isIterationBoundary: true,
          dryRun: { i, "w1[i]": w1[i] ?? "-", "w2[i]": w2[i] ?? "-", out },
        });
      }
      sb.add({
        operation: `Return "${out}"`,
        javaLines: [8],
        pythonLines: [9],
        variables: { result: out },
        dataStructures: { array: Array.from(out), arrayLabel: "merged", ans: out },
        explanation: `Merged string: "${out}".`,
        output: out,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 18,
    slug: "4sum",
    title: "4Sum",
    difficulty: "Medium",
    category: "two-pointers",
    pattern: "Sort + Nested Two Pointers",
    visualizer: "two-pointers",
    approachId: "four-sum",
    approachName: "Sort + Two Pointers",
    timeComplexity: "O(n³)",
    spaceComplexity: "O(1)",
    problem: "Return all unique quadruplets [a, b, c, d] in nums whose sum equals target.",
    intuition: ["Sort nums first so duplicates are adjacent.", "Fix i and j with duplicate skips.", "Run two pointers l, r on the remaining suffix to hit target."],
    whyItWorks: "Sorting lets two pointers solve the inner 2Sum in O(n) while deduplicating in O(1) space.",
    commonMistake: ["Integer overflow in Java when summing 4 large ints — cast to long."],
    edgeCases: ["Use long sums in Java for values near 10⁹"],
    followUp: ["Generalize to kSum?", "Recursively fix one index until k == 2, then run two pointers."],
    hint: "Fix two indices and solve 2Sum with l/r pointers.",
    javaCode: `class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        int n = nums.length;
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                int l = j + 1, r = n - 1;
                while (l < r) {
                    long s = (long) nums[i] + nums[j] + nums[l] + nums[r];
                    if (s == target) {
                        res.add(List.of(nums[i], nums[j], nums[l++], nums[r--]));
                        while (l < r && nums[l] == nums[l - 1]) l++;
                        while (l < r && nums[r] == nums[r + 1]) r--;
                    } else if (s < target) l++;
                    else r--;
                }
            }
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def fourSum(self, nums: list[int], target: int) -> list[list[int]]:
        nums.sort()
        res: list[list[int]] = []
        n = len(nums)
        for i in range(n - 3):
            if i > 0 and nums[i] == nums[i - 1]: continue
            for j in range(i + 1, n - 2):
                if j > i + 1 and nums[j] == nums[j - 1]: continue
                l, r = j + 1, n - 1
                while l < r:
                    s = nums[i] + nums[j] + nums[l] + nums[r]
                    if s == target:
                        res.append([nums[i], nums[j], nums[l], nums[r]])
                        l += 1; r -= 1
                        while l < r and nums[l] == nums[l - 1]: l += 1
                        while l < r and nums[r] == nums[r + 1]: r -= 1
                    elif s < target: l += 1
                    else: r -= 1
        return res`,
    inputFields: [
      { key: "nums", label: "nums", type: "number-array", placeholder: "[1,0,-1,0,-2,2]" },
      { key: "target", label: "target", type: "number", placeholder: "0" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "[1,0,-1,0,-2,2], target=0", input: { nums: [1, 0, -1, 0, -2, 2], target: 0 }, expectedOutput: [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]] },
    ],
    dryRunColumns: ["i,j", "l,r", "sum", "found"],
    simulate: (input) => {
      const a = [...arrOfNum(input.nums, [1, 0, -1, 0, -2, 2])].sort((x, y) => x - y);
      const target = numVal(input.target, 0);
      const res: number[][] = [];
      const sb = new StepBuilder();
      for (let i = 0; i < a.length - 3; i++) {
        if (i > 0 && a[i] === a[i - 1]) continue;
        for (let j = i + 1; j < a.length - 2; j++) {
          if (j > i + 1 && a[j] === a[j - 1]) continue;
          let l = j + 1, r = a.length - 1;
          while (l < r) {
            const s = a[i] + a[j] + a[l] + a[r];
            const hit = s === target;
            if (hit) res.push([a[i], a[j], a[l], a[r]]);
            sb.add({
              operation: hit ? `Found [${a[i]},${a[j]},${a[l]},${a[r]}]` : `sum=${s} vs ${target}`,
              javaLines: hit ? [13, 14] : [12, 17, 18],
              pythonLines: hit ? [13, 14] : [12, 18, 19],
              variables: { i, j, l, r, sum: s, target },
              pointers: { l, r },
              dataStructures: { array: a, arrayLabel: "sorted", ans: res.map((q) => `[${q.join(",")}]`) },
              highlights: [{ target: "array", key: l, color: hit ? "green" : "yellow" }, { target: "array", key: r, color: hit ? "green" : "yellow" }],
              explanation: hit ? `Added quadruplet [${a[i]}, ${a[j]}, ${a[l]}, ${a[r]}].` : s < target ? `${s} < ${target}: l++` : `${s} > ${target}: r--`,
              isIterationBoundary: true,
              dryRun: { "i,j": `${i},${j}`, "l,r": `${l},${r}`, sum: s, found: hit ? "YES" : "no" },
            });
            if (hit) {
              l++; r--;
              while (l < r && a[l] === a[l - 1]) l++;
              while (l < r && a[r] === a[r + 1]) r--;
            } else if (s < target) l++;
            else r--;
          }
        }
      }
      sb.add({
        operation: `Return ${res.length} quadruplets`,
        javaLines: [22],
        pythonLines: [20],
        variables: { result: res },
        dataStructures: { array: a, arrayLabel: "sorted", ans: res.map((q) => `[${q.join(",")}]`) },
        explanation: `Found ${res.length} unique quadruplet(s).`,
        output: res,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 881,
    slug: "boats-to-save-people",
    title: "Boats to Save People",
    difficulty: "Medium",
    category: "two-pointers",
    pattern: "Greedy Pair Ends",
    visualizer: "two-pointers",
    approachId: "greedy-boats",
    approachName: "Sort + Two Pointers",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(1)",
    problem: "Each boat carries at most 2 people with total weight <= limit. Return the minimum number of boats.",
    intuition: ["Sort people by weight.", "Always place the heaviest remaining person r in a boat.", "If lightest person l fits alongside r (w[l] + w[r] <= limit), pair them too."],
    whyItWorks: "Pairing the heaviest person with the lightest feasible partner leaves maximum flexibility for everyone else.",
    commonMistake: ["Trying to put 3+ people in one boat."],
    edgeCases: ["Single person requires 1 boat"],
    followUp: ["What if boats have unlimited seats?", "That becomes NP-hard bin packing."],
    hint: "Sort and try pairing lightest l with heaviest r.",
    javaCode: `class Solution {
    public int numRescueBoats(int[] people, int limit) {
        Arrays.sort(people);
        int l = 0, r = people.length - 1, boats = 0;
        while (l <= r) {
            if (people[l] + people[r] <= limit) l++;
            r--;
            boats++;
        }
        return boats;
    }
}`,
    pythonCode: `class Solution:
    def numRescueBoats(self, people: list[int], limit: int) -> int:
        people.sort()
        l, r, boats = 0, len(people) - 1, 0
        while l <= r:
            if people[l] + people[r] <= limit:
                l += 1
            r -= 1
            boats += 1
        return boats`,
    inputFields: [
      { key: "people", label: "people", type: "number-array", placeholder: "[3,2,2,1]" },
      { key: "limit", label: "limit", type: "number", placeholder: "3" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "[3,2,2,1], limit=3", input: { people: [3, 2, 2, 1], limit: 3 }, expectedOutput: 3 },
      { name: "Example 2", inputLabel: "[1,2], limit=3", input: { people: [1, 2], limit: 3 }, expectedOutput: 1 },
    ],
    dryRunColumns: ["l", "r", "pair", "boats"],
    simulate: (input) => {
      const a = [...arrOfNum(input.people, [3, 2, 2, 1])].sort((x, y) => x - y);
      const limit = numVal(input.limit, 3);
      let l = 0, r = a.length - 1, boats = 0;
      const sb = new StepBuilder();
      while (l <= r) {
        const pairOk = l < r && a[l] + a[r] <= limit;
        boats++;
        sb.add({
          operation: pairOk ? `Boat #${boats}: (${a[l]}, ${a[r]})` : `Boat #${boats}: (${a[r]})`,
          javaLines: pairOk ? [6, 7, 8] : [7, 8],
          pythonLines: pairOk ? [6, 7, 8, 9] : [8, 9],
          variables: { l, r, limit, boats },
          pointers: { l, r },
          dataStructures: { array: a, arrayLabel: "sorted weights" },
          highlights: [{ target: "array", key: r, color: "green", label: `b${boats}` }],
          explanation: pairOk ? `${a[l]}+${a[r]} <= ${limit} — pair them.` : `${a[r]} rides alone.`,
          isIterationBoundary: true,
          dryRun: { l, r, pair: pairOk ? `${a[l]}+${a[r]}` : `${a[r]}`, boats },
        });
        if (a[l] + a[r] <= limit) l++;
        r--;
      }
      sb.add({
        operation: `Return ${boats}`,
        javaLines: [10],
        pythonLines: [10],
        variables: { result: boats },
        dataStructures: { array: a, arrayLabel: "sorted weights" },
        explanation: `Minimum boats needed: ${boats}.`,
        output: boats,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 424,
    slug: "longest-repeating-character-replacement",
    title: "Longest Repeating Character Replacement",
    difficulty: "Medium",
    category: "sliding-window",
    pattern: "Max Frequency Window",
    visualizer: "sliding-window",
    approachId: "max-freq-window",
    approachName: "Sliding Window + Max Count",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Find the longest substring that can become all one character after at most k replacements.",
    intuition: [
      "A window [l..r] is valid iff (r - l + 1) - maxFreq <= k.",
      "Track letter frequencies and maxFreq inside the expanding window.",
      "If replacements needed > k, shift l right by 1.",
    ],
    whyItWorks: "We never need to decrease maxFreq because only a strictly larger maxFreq can produce a longer valid window.",
    commonMistake: ["Recomputing max over all 26 letters isn't even needed — stale maxFreq stays safe."],
    edgeCases: ["k >= len(s) returns len(s)"],
    followUp: ["Why is shrinking by 1 (if) enough instead of while?", "Keeping window size monotonic preserves the best valid length found so far."],
    hint: "Shrink l whenever windowLen - maxFreq > k.",
    javaCode: `class Solution {
    public int characterReplacement(String s, int k) {
        int[] cnt = new int[26];
        int l = 0, maxF = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            maxF = Math.max(maxF, ++cnt[s.charAt(r) - 'A']);
            while (r - l + 1 - maxF > k) cnt[s.charAt(l++) - 'A']--;
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        cnt = [0] * 26
        l = max_f = best = 0
        for r, ch in enumerate(s):
            idx = ord(ch) - 65
            cnt[idx] += 1
            max_f = max(max_f, cnt[idx])
            while r - l + 1 - max_f > k:
                cnt[ord(s[l]) - 65] -= 1
                l += 1
            best = max(best, r - l + 1)
        return best`,
    inputFields: [
      { key: "s", label: "s (A-Z)", type: "string", placeholder: "AABABBA" },
      { key: "k", label: "k", type: "number", placeholder: "1" },
    ],
    examples: [
      { name: "Example 1", inputLabel: '"AABABBA", k=1', input: { s: "AABABBA", k: 1 }, expectedOutput: 4 },
    ],
    dryRunColumns: ["l", "r", "maxF", "window", "best"],
    simulate: (input) => {
      const s = strVal(input.s, "AABABBA");
      const k = numVal(input.k, 1);
      const cnt = new Map<string, number>();
      let l = 0, maxF = 0, best = 0;
      const sb = new StepBuilder();
      for (let r = 0; r < s.length; r++) {
        cnt.set(s[r], (cnt.get(s[r]) ?? 0) + 1);
        maxF = Math.max(maxF, cnt.get(s[r])!);
        while (r - l + 1 - maxF > k) {
          cnt.set(s[l], cnt.get(s[l])! - 1);
          l++;
        }
        best = Math.max(best, r - l + 1);
        sb.add({
          operation: `r=${r} '${s[r]}' → best=${best}`,
          javaLines: [6, 7, 8],
          pythonLines: [7, 8, 9, 12],
          variables: { l, r, maxF, replacements: r - l + 1 - maxF, best },
          pointers: { l, r },
          dataStructures: { array: Array.from(s), arrayLabel: "s", windowRange: [l, r], map: Object.fromEntries(cnt), mapTitle: "counts" },
          explanation: `Window "${s.slice(l, r + 1)}" needs ${r - l + 1 - maxF} swap(s) <= ${k}; best = ${best}.`,
          isIterationBoundary: true,
          dryRun: { l, r, maxF, window: s.slice(l, r + 1), best },
        });
      }
      sb.add({
        operation: `Return ${best}`,
        javaLines: [10],
        pythonLines: [13],
        variables: { result: best },
        dataStructures: { array: Array.from(s), arrayLabel: "s" },
        explanation: `Longest valid substring length is ${best}.`,
        output: best,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 567,
    slug: "permutation-in-string",
    title: "Permutation in String",
    difficulty: "Medium",
    category: "sliding-window",
    pattern: "Fixed Frequency Window",
    visualizer: "sliding-window",
    approachId: "fixed-freq-win",
    approachName: "Fixed-Length Window Counts",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Return true if s2 contains any permutation of s1 as a substring.",
    intuition: ["Count chars of s1 in need[26].", "Slide a window of fixed length len(s1) across s2.", "If window[26] equals need[26], return true."],
    whyItWorks: "A substring is a permutation of s1 iff both have identical character frequency arrays.",
    commonMistake: ["Forgetting to decrement the outgoing character when sliding past len(s1)."],
    edgeCases: ["len(s1) > len(s2) → false"],
    followUp: ["Avoid comparing 26 slots per step?", "Maintain a running `matches` counter of equal buckets."],
    hint: "Compare fixed-length window counts against s1 counts.",
    javaCode: `class Solution {
    public boolean checkInclusion(String s1, String s2) {
        if (s1.length() > s2.length()) return false;
        int[] need = new int[26], win = new int[26];
        for (char c : s1.toCharArray()) need[c - 'a']++;
        for (int i = 0; i < s2.length(); i++) {
            win[s2.charAt(i) - 'a']++;
            if (i >= s1.length()) win[s2.charAt(i - s1.length()) - 'a']--;
            if (Arrays.equals(need, win)) return true;
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        if len(s1) > len(s2):
            return False
        need = [0] * 26
        win = [0] * 26
        for c in s1:
            need[ord(c) - 97] += 1
        k = len(s1)
        for i, c in enumerate(s2):
            win[ord(c) - 97] += 1
            if i >= k:
                win[ord(s2[i - k]) - 97] -= 1
            if win == need:
                return True
        return False`,
    inputFields: [
      { key: "s1", label: "s1", type: "string", placeholder: "ab" },
      { key: "s2", label: "s2", type: "string", placeholder: "eidbaooo" },
    ],
    examples: [
      { name: "Found", inputLabel: '"ab", "eidbaooo"', input: { s1: "ab", s2: "eidbaooo" }, expectedOutput: true },
      { name: "Not Found", inputLabel: '"ab", "eidboaoo"', input: { s1: "ab", s2: "eidboaoo" }, expectedOutput: false },
    ],
    dryRunColumns: ["l", "r", "window", "match"],
    simulate: (input) => {
      const s1 = strVal(input.s1, "ab"), s2 = strVal(input.s2, "eidbaooo");
      const k = s1.length;
      const key = (str: string) => Array.from(str).sort().join("");
      const target = key(s1);
      const sb = new StepBuilder();
      for (let i = 0; i + k <= s2.length; i++) {
        const sub = s2.slice(i, i + k);
        const ok = key(sub) === target;
        sb.add({
          operation: ok ? `Match "${sub}"!` : `Check "${sub}"`,
          javaLines: ok ? [9] : [7, 8, 9],
          pythonLines: ok ? [14, 15] : [11, 12, 13, 14],
          variables: { l: i, r: i + k - 1, window: sub, match: ok },
          pointers: { l: i, r: i + k - 1 },
          dataStructures: { array: Array.from(s2), arrayLabel: "s2", windowRange: [i, i + k - 1] },
          highlights: [{ target: "array", key: i, color: ok ? "green" : "yellow", label: ok ? "hit" : "try" }],
          explanation: ok ? `"${sub}" is a permutation of "${s1}" — return true.` : `"${sub}" does not match counts of "${s1}".`,
          output: ok ? true : undefined,
          isOutputStep: ok,
          isIterationBoundary: true,
          dryRun: { l: i, r: i + k - 1, window: sub, match: ok ? "YES" : "no" },
        });
        if (ok) return sb.build();
      }
      sb.add({
        operation: "Return false",
        javaLines: [11],
        pythonLines: [16],
        variables: { result: false },
        dataStructures: { array: Array.from(s2), arrayLabel: "s2" },
        explanation: `No window matches a permutation of "${s1}".`,
        output: false,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 658,
    slug: "find-k-closest-elements",
    title: "Find K Closest Elements",
    difficulty: "Medium",
    category: "sliding-window",
    pattern: "Binary Search Window",
    visualizer: "sliding-window",
    approachId: "bs-window-k",
    approachName: "Binary Search Left Bound",
    timeComplexity: "O(log(n - k) + k)",
    spaceComplexity: "O(1)",
    problem: "Given sorted arr, return the k closest integers to x in ascending order (ties go to smaller value).",
    intuition: [
      "Answer is always a contiguous window of length k starting in [0, n - k].",
      "Binary search the left boundary l comparing distances x - arr[mid] vs arr[mid + k] - x.",
      "If left side is farther (x - arr[mid] > arr[mid + k] - x), shift l = mid + 1.",
    ],
    whyItWorks: "Moving the window right strictly improves closeness whenever the outgoing left item is farther than the incoming right item.",
    commonMistake: ["Using >= breaks tie-breaking toward the smaller element."],
    edgeCases: ["x smaller than arr[0] picks first k", "x larger than arr[n-1] picks last k"],
    followUp: ["Alternative approach?", "Two pointers shrinking from ends in O(n)."],
    hint: "Binary search the start index l of the size-k window.",
    javaCode: `class Solution {
    public List<Integer> findClosestElements(int[] arr, int k, int x) {
        int l = 0, r = arr.length - k;
        while (l < r) {
            int m = (l + r) >>> 1;
            if (x - arr[m] > arr[m + k] - x) l = m + 1;
            else r = m;
        }
        List<Integer> res = new ArrayList<>();
        for (int i = l; i < l + k; i++) res.add(arr[i]);
        return res;
    }
}`,
    pythonCode: `class Solution:
    def findClosestElements(self, arr: list[int], k: int, x: int) -> list[int]:
        l, r = 0, len(arr) - k
        while l < r:
            m = (l + r) // 2
            if x - arr[m] > arr[m + k] - x:
                l = m + 1
            else:
                r = m
        return arr[l:l + k]`,
    inputFields: [
      { key: "arr", label: "arr (sorted)", type: "number-array", placeholder: "[1,2,3,4,5]" },
      { key: "k", label: "k", type: "number", placeholder: "4" },
      { key: "x", label: "x", type: "number", placeholder: "3" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "[1,2,3,4,5], k=4, x=3", input: { arr: [1, 2, 3, 4, 5], k: 4, x: 3 }, expectedOutput: [1, 2, 3, 4] },
    ],
    dryRunColumns: ["l", "m", "r", "leftDist", "rightDist"],
    simulate: (input) => {
      const a = arrOfNum(input.arr, [1, 2, 3, 4, 5]);
      const k = numVal(input.k, 4), x = numVal(input.x, 3);
      let l = 0, r = a.length - k;
      const sb = new StepBuilder();
      while (l < r) {
        const m = (l + r) >> 1;
        const ld = x - a[m], rd = a[m + k] - x;
        const goRight = ld > rd;
        sb.add({
          operation: goRight ? `l → ${m + 1}` : `r → ${m}`,
          javaLines: [5, 6, 7],
          pythonLines: [5, 6, 7, 9],
          variables: { l, m, r, leftDist: ld, rightDist: rd },
          pointers: { l, m, r },
          dataStructures: { array: a, arrayLabel: "arr", windowRange: [m, m + k - 1] },
          condition: `${ld} > ${rd}`,
          conditionResult: goRight,
          explanation: goRight ? `Right element ${a[m + k]} is closer — shift right.` : `Left element ${a[m]} is closer/tied — keep left.`,
          isIterationBoundary: true,
          dryRun: { l, m, r, leftDist: ld, rightDist: rd },
        });
        if (goRight) l = m + 1;
        else r = m;
      }
      const res = a.slice(l, l + k);
      sb.add({
        operation: "Return window",
        javaLines: [11],
        pythonLines: [10],
        variables: { result: res },
        dataStructures: { array: a, arrayLabel: "arr", windowRange: [l, l + k - 1], ans: res },
        explanation: `Closest ${k} elements to ${x}: [${res.join(", ")}].`,
        output: res,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 239,
    slug: "sliding-window-maximum",
    title: "Sliding Window Maximum",
    difficulty: "Hard",
    category: "sliding-window",
    pattern: "Monotonic Deque",
    visualizer: "sliding-window",
    approachId: "monotonic-deque",
    approachName: "Monotonic Decreasing Deque",
    timeComplexity: "O(n)",
    spaceComplexity: "O(k)",
    problem: "Return the maximum value inside every sliding window of size k moving across nums.",
    intuition: [
      "Store candidate indices in a decreasing deque (front always holds current max).",
      "Before pushing r, pop every back index whose value < nums[r].",
      "Drop front index if it expired (<= r - k); once r >= k - 1, record nums[front].",
    ],
    whyItWorks: "Any smaller older element can never beat nums[r] while nums[r] stays inside the window.",
    commonMistake: ["Storing values instead of indices prevents detecting expired front elements."],
    edgeCases: ["k = 1 returns nums unchanged", "Decreasing array never pops from back"],
    followUp: ["Why is this O(n)?", "Each index is pushed once and popped at most once."],
    hint: "Pop smaller indices from the back before pushing r.",
    javaCode: `class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> q = new ArrayDeque<>();
        int[] res = new int[nums.length - k + 1];
        for (int r = 0; r < nums.length; r++) {
            while (!q.isEmpty() && nums[q.peekLast()] < nums[r]) q.pollLast();
            q.offerLast(r);
            if (q.peekFirst() <= r - k) q.pollFirst();
            if (r >= k - 1) res[r - k + 1] = nums[q.peekFirst()];
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def maxSlidingWindow(self, nums: list[int], k: int) -> list[int]:
        q: deque[int] = deque()
        res: list[int] = []
        for r, x in enumerate(nums):
            while q and nums[q[-1]] < x:
                q.pop()
            q.append(r)
            if q[0] <= r - k:
                q.popleft()
            if r >= k - 1:
                res.append(nums[q[0]])
        return res`,
    inputFields: [
      { key: "nums", label: "nums", type: "number-array", placeholder: "[1,3,-1,-3,5,3,6,7]" },
      { key: "k", label: "k", type: "number", placeholder: "3" },
    ],
    examples: [
      { name: "Classic #239", inputLabel: "[1,3,-1,-3,5,3,6,7], k=3", input: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }, expectedOutput: [3, 3, 5, 5, 6, 7] },
      { name: "k=1", inputLabel: "[4,2,7], k=1", input: { nums: [4, 2, 7], k: 1 }, expectedOutput: [4, 2, 7] },
    ],
    dryRunColumns: ["r", "deque", "action", "res"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 3, -1, -3, 5, 3, 6, 7]);
      const k = numVal(input.k, 3);
      const q: number[] = [];
      const res: number[] = [];
      const sb = new StepBuilder();
      for (let r = 0; r < nums.length; r++) {
        while (q.length > 0 && nums[q[q.length - 1]] < nums[r]) {
          const popped = q.pop()!;
          sb.add({
            operation: `Pop back idx ${popped} (${nums[popped]} < ${nums[r]})`,
            javaLines: [6],
            pythonLines: [6, 7],
            variables: { r, cur: nums[r], popped, poppedVal: nums[popped] },
            pointers: { l: Math.max(0, r - k + 1), r },
            dataStructures: {
              array: nums,
              arrayLabel: "nums",
              windowRange: [Math.max(0, r - k + 1), r],
              queue: q.map((idx) => `${idx}:${nums[idx]}`),
              queueTitle: "deque (idx:val)",
              ans: [...res],
            },
            highlights: [{ target: "array", key: popped, color: "red", label: "pop" }, { target: "array", key: r, color: "blue", label: String(nums[r]) }],
            explanation: `${nums[popped]} < ${nums[r]} — remove index ${popped} from deque back.`,
            dryRun: { r, deque: `[${q.map((i) => nums[i]).join(",")}]`, action: `pop ${popped}`, res: JSON.stringify(res) },
          });
        }
        q.push(r);
        if (q[0] <= r - k) {
          const expired = q.shift()!;
          sb.add({
            operation: `Expire front idx ${expired}`,
            javaLines: [8],
            pythonLines: [9, 10],
            variables: { r, expired },
            pointers: { l: Math.max(0, r - k + 1), r },
            dataStructures: {
              array: nums,
              arrayLabel: "nums",
              windowRange: [Math.max(0, r - k + 1), r],
              queue: q.map((idx) => `${idx}:${nums[idx]}`),
              queueTitle: "deque (idx:val)",
              ans: [...res],
            },
            explanation: `Front index ${expired} left the window — drop it.`,
            dryRun: { r, deque: `[${q.map((i) => nums[i]).join(",")}]`, action: `expire ${expired}`, res: JSON.stringify(res) },
          });
        }
        if (r >= k - 1) {
          res.push(nums[q[0]]);
        }
        sb.add({
          operation: r >= k - 1 ? `Max = ${nums[q[0]]}` : `Push idx ${r}`,
          javaLines: r >= k - 1 ? [7, 9] : [7],
          pythonLines: r >= k - 1 ? [8, 11, 12] : [8],
          variables: { r, max: r >= k - 1 ? nums[q[0]] : "-" },
          pointers: { l: Math.max(0, r - k + 1), r },
          dataStructures: {
            array: nums,
            arrayLabel: "nums",
            windowRange: [Math.max(0, r - k + 1), r],
            queue: q.map((idx) => `${idx}:${nums[idx]}`),
            queueTitle: "deque (idx:val)",
            ans: [...res],
          },
          highlights: [{ target: "array", key: q[0], color: "green", label: "max" }],
          explanation: r >= k - 1 ? `Window [${r - k + 1}..${r}] max is ${nums[q[0]]}.` : `Push index ${r} (${nums[r]}) into deque.`,
          isIterationBoundary: true,
          dryRun: { r, deque: `[${q.map((i) => nums[i]).join(",")}]`, action: r >= k - 1 ? `emit ${nums[q[0]]}` : `push ${r}`, res: JSON.stringify(res) },
        });
      }
      sb.add({
        operation: "Return maximums",
        javaLines: [11],
        pythonLines: [13],
        variables: { result: res },
        dataStructures: { array: nums, arrayLabel: "nums", ans: res },
        explanation: `Window maximums: [${res.join(", ")}].`,
        output: res,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),
];
