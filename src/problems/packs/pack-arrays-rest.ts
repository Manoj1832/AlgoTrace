import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_ARRAYS_REST: ProblemDefinition[] = [
  buildProblem({
    id: 380,
    slug: "insert-delete-getrandom-o1",
    title: "Insert Delete GetRandom O(1)",
    difficulty: "Medium",
    category: "array-string",
    pattern: "HashMap + Swap-With-Last",
    visualizer: "hashmap",
    time: "O(1) avg",
    space: "O(n)",
    summary: "Design a set supporting insert, remove, and getRandom all in average O(1) time.",
    intuition: [
      "Store elements in a dynamic list for O(1) random index access.",
      "Store value → list index in a HashMap for O(1) lookup.",
      "On delete, swap the target with the last element and pop from the end.",
    ],
    whyItWorks: "Swapping with the last element avoids O(n) array shifting while keeping indices consistent via the HashMap.",
    mistake: "Forgetting to update the swapped element's index in the map before removing the target key.",
    edgeCases: ["Removing the last element itself", "Duplicate insert returns false"],
    followUpQ: "How would you support duplicate values?",
    followUpA: "Map each value to a Set of indices instead of a single index (LeetCode 381).",
    javaCode: `class RandomizedSet {
    private final List<Integer> list = new ArrayList<>();
    private final Map<Integer, Integer> map = new HashMap<>();
    private final Random rand = new Random();
    public boolean insert(int val) {
        if (map.containsKey(val)) return false;
        map.put(val, list.size());
        list.add(val);
        return true;
    }
    public boolean remove(int val) {
        if (!map.containsKey(val)) return false;
        int idx = map.get(val), last = list.get(list.size() - 1);
        list.set(idx, last);
        map.put(last, idx);
        list.remove(list.size() - 1);
        map.remove(val);
        return true;
    }
    public int getRandom() {
        return list.get(rand.nextInt(list.size()));
    }
}`,
    pythonCode: `import random

class RandomizedSet:
    def __init__(self) -> None:
        self.nums: list[int] = []
        self.idx: dict[int, int] = {}

    def insert(self, val: int) -> bool:
        if val in self.idx:
            return False
        self.idx[val] = len(self.nums)
        self.nums.append(val)
        return True

    def remove(self, val: int) -> bool:
        if val not in self.idx:
            return False
        i, last = self.idx[val], self.nums[-1]
        self.nums[i], self.idx[last] = last, i
        self.nums.pop()
        del self.idx[val]
        return True

    def getRandom(self) -> int:
        return random.choice(self.nums)`,
    sampleInput: { ops: [1, 2, 3, 2] },
    sampleLabel: "insert 1, insert 2, insert 3, remove 2",
    expectedOutput: [true, true, true, true],
  }),
  buildProblem({
    id: 238,
    slug: "product-of-array-except-self",
    title: "Product of Array Except Self",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Prefix & Suffix Products",
    visualizer: "array",
    time: "O(n)",
    space: "O(1) extra",
    summary: "Return an array answer where answer[i] is the product of all elements of nums except nums[i], without using division.",
    intuition: [
      "First pass stores the product of all elements strictly to the left of i.",
      "Second pass multiplies in the running product of all elements strictly to the right.",
      "No division needed — handles zeros naturally.",
    ],
    whyItWorks: "Every answer[i] equals prefixProduct(i) × suffixProduct(i), which covers every index except i.",
    mistake: "Using division fails when any element is 0.",
    edgeCases: ["One zero in array", "Multiple zeros (all outputs 0)", "Negative numbers"],
    followUpQ: "Can we compute this in O(1) extra space?",
    followUpA: "Yes, write prefix products directly into the output array and multiply by a single running suffix variable.",
    javaCode: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        int prefix = 1;
        for (int i = 0; i < n; i++) {
            res[i] = prefix;
            prefix *= nums[i];
        }
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            res[i] *= suffix;
            suffix *= nums[i];
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        n = len(nums)
        res = [1] * n
        prefix = 1
        for i in range(n):
            res[i] = prefix
            prefix *= nums[i]
        suffix = 1
        for i in range(n - 1, -1, -1):
            res[i] *= suffix
            suffix *= nums[i]
        return res`,
    sampleInput: { nums: [1, 2, 3, 4] },
    sampleLabel: "nums = [1, 2, 3, 4]",
    expectedOutput: [24, 12, 8, 6],
  }),
  buildProblem({
    id: 134,
    slug: "gas-station",
    title: "Gas Station",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Greedy Tank Reset",
    visualizer: "array",
    time: "O(n)",
    space: "O(1)",
    summary: "Find the unique starting gas station index allowing a full clockwise circuit, or return -1 if impossible.",
    intuition: [
      "If total gas < total cost, no starting point can work.",
      "Whenever running tank drops below 0 at station i, no station in [start..i] can succeed.",
      "Reset start = i + 1 and tank = 0.",
    ],
    whyItWorks: "Any valid start leaves a non-negative surplus reaching the end, and total >= 0 guarantees that surplus covers the deficit before start.",
    mistake: "Trying every starting index in O(n²).",
    edgeCases: ["Single station [5], [4] → 0", "Total gas < total cost → -1"],
    followUpQ: "Why don't we need to wrap around to verify start?",
    followUpA: "Because totalGas >= totalCost guarantees that the prefix deficit is covered by the remaining suffix surplus.",
    javaCode: `class Solution {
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
}`,
    pythonCode: `class Solution:
    def canCompleteCircuit(self, gas: list[int], cost: list[int]) -> int:
        total = tank = start = 0
        for i in range(len(gas)):
            diff = gas[i] - cost[i]
            total += diff
            tank += diff
            if tank < 0:
                start = i + 1
                tank = 0
        return start if total >= 0 else -1`,
    sampleInput: { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] },
    sampleLabel: "gas=[1,2,3,4,5], cost=[3,4,5,1,2]",
    expectedOutput: 3,
  }),
  buildProblem({
    id: 135,
    slug: "candy",
    title: "Candy",
    difficulty: "Hard",
    category: "array-string",
    pattern: "Two-Pass Greedy",
    visualizer: "array",
    time: "O(n)",
    space: "O(n)",
    summary: "Give each child at least 1 candy so higher-rated neighbors get strictly more candies. Return the minimum total.",
    intuition: [
      "Left-to-right pass ensures ratings[i] > ratings[i-1] gets more than left neighbor.",
      "Right-to-left pass enforces the right neighbor rule using max() so left rule stays valid.",
    ],
    whyItWorks: "Taking the maximum of both directional lower bounds satisfies both constraints simultaneously with minimal candies.",
    mistake: "Overwriting candies[i] on the second pass instead of taking Math.max.",
    edgeCases: ["Equal adjacent ratings do not require extra candy", "Single child → 1"],
    followUpQ: "Can this be done in O(1) extra space?",
    followUpA: "Yes, by counting lengths of increasing and decreasing rating slopes.",
    javaCode: `class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        int[] c = new int[n];
        Arrays.fill(c, 1);
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
        }
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        }
        int total = 0;
        for (int v : c) total += v;
        return total;
    }
}`,
    pythonCode: `class Solution:
    def candy(self, ratings: list[int]) -> int:
        n = len(ratings)
        c = [1] * n
        for i in range(1, n):
            if ratings[i] > ratings[i - 1]:
                c[i] = c[i - 1] + 1
        for i in range(n - 2, -1, -1):
            if ratings[i] > ratings[i + 1]:
                c[i] = max(c[i], c[i + 1] + 1)
        return sum(c)`,
    sampleInput: { ratings: [1, 0, 2] },
    sampleLabel: "ratings = [1, 0, 2]",
    expectedOutput: 5,
  }),
  buildProblem({
    id: 42,
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "Hard",
    category: "array-string",
    pattern: "Two Pointers (Left/Right Max)",
    visualizer: "two-pointers",
    time: "O(n)",
    space: "O(1)",
    summary: "Given elevation map heights, compute how much rainwater can be trapped after raining.",
    intuition: [
      "Water at index i is bounded by min(leftMax, rightMax) - height[i].",
      "Move the pointer on the side with the smaller running maximum.",
      "Accumulate trapped water directly in O(1) space.",
    ],
    whyItWorks: "When leftMax <= rightMax, leftMax is guaranteed to be the limiting wall regardless of taller bars unseen in the middle.",
    mistake: "Using O(n) prefix/suffix arrays when O(1) two pointers is cleaner.",
    edgeCases: ["Empty or length < 3 → 0", "Strictly monotonic heights → 0"],
    followUpQ: "How does this generalize to 2D trapping rainwater?",
    followUpA: "Use a min-heap starting from the outer boundary inward (LeetCode 407).",
    javaCode: `class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l++];
            } else {
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r--];
            }
        }
        return water;
    }
}`,
    pythonCode: `class Solution:
    def trap(self, height: list[int]) -> int:
        l, r = 0, len(height) - 1
        left_max = right_max = water = 0
        while l < r:
            if height[l] < height[r]:
                left_max = max(left_max, height[l])
                water += left_max - height[l]
                l += 1
            else:
                right_max = max(right_max, height[r])
                water += right_max - height[r]
                r -= 1
        return water`,
    sampleInput: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
    sampleLabel: "height = [0,1,0,2,1,0,1,3,2,1,2,1]",
    expectedOutput: 6,
  }),
  buildProblem({
    id: 13,
    slug: "roman-to-integer",
    title: "Roman to Integer",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Lookahead Subtraction",
    visualizer: "array",
    time: "O(n)",
    space: "O(1)",
    summary: "Convert a Roman numeral string into its integer value.",
    intuition: [
      "If a symbol is smaller than the next symbol (like I before V), subtract it.",
      "Otherwise add its value.",
    ],
    whyItWorks: "Subtractive Roman pairs always place a smaller value immediately before a larger one.",
    mistake: "Forgetting the i + 1 < s.length() bounds check on the last character.",
    edgeCases: ["IV = 4", "MCMXCIV = 1994", "Single numeral"],
    followUpQ: "How would you validate malformed Roman numerals like 'IIII'?",
    followUpA: "Validate with grammar/regex rules or convert back to Roman and compare strings.",
    javaCode: `class Solution {
    public int romanToInt(String s) {
        Map<Character, Integer> val = Map.of(
            'I', 1, 'V', 5, 'X', 10, 'L', 50,
            'C', 100, 'D', 500, 'M', 1000
        );
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int cur = val.get(s.charAt(i));
            if (i + 1 < s.length() && cur < val.get(s.charAt(i + 1))) total -= cur;
            else total += cur;
        }
        return total;
    }
}`,
    pythonCode: `class Solution:
    def romanToInt(self, s: str) -> int:
        val = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
        total = 0
        for i, ch in enumerate(s):
            if i + 1 < len(s) and val[ch] < val[s[i + 1]]:
                total -= val[ch]
            else:
                total += val[ch]
        return total`,
    sampleInput: { s: "MCMXCIV" },
    sampleLabel: 's = "MCMXCIV"',
    expectedOutput: 1994,
  }),
  buildProblem({
    id: 12,
    slug: "integer-to-roman",
    title: "Integer to Roman",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Greedy Value Table",
    visualizer: "array",
    time: "O(1)",
    space: "O(1)",
    summary: "Convert an integer (1 to 3999) into a Roman numeral string.",
    intuition: [
      "Store all 13 canonical values including subtractive ones (900, 400, 90, 40, 9, 4).",
      "Greedily subtract the largest value that fits until num reaches 0.",
    ],
    whyItWorks: "Descending canonical pairs guarantee the unique shortest valid Roman representation.",
    mistake: "Omitting subtractive pairs like CM (900) and IV (4).",
    edgeCases: ["num = 1 → 'I'", "num = 3999 → 'MMMCMXCIX'"],
    followUpQ: "Why is time complexity O(1)?",
    followUpA: "Because the input is bounded by 3999, producing at most 15 output symbols.",
    javaCode: `class Solution {
    public String intToRoman(int num) {
        int[] vals = {1000,900,500,400,100,90,50,40,10,9,5,4,1};
        String[] syms = {"M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"};
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < vals.length; i++) {
            while (num >= vals[i]) {
                num -= vals[i];
                sb.append(syms[i]);
            }
        }
        return sb.toString();
    }
}`,
    pythonCode: `class Solution:
    def intToRoman(self, num: int) -> str:
        pairs = [
            (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"),
            (100, "C"), (90, "XC"), (50, "L"), (40, "XL"),
            (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
        ]
        res: list[str] = []
        for v, sym in pairs:
            count, num = divmod(num, v)
            res.append(sym * count)
        return "".join(res)`,
    sampleInput: { num: 1994 },
    sampleLabel: "num = 1994",
    expectedOutput: "MCMXCIV",
  }),
  buildProblem({
    id: 58,
    slug: "length-of-last-word",
    title: "Length of Last Word",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Reverse Scan",
    visualizer: "array",
    time: "O(n)",
    space: "O(1)",
    summary: "Return the length of the last word in a string containing words and spaces.",
    intuition: [
      "Start from the end of the string and skip trailing spaces.",
      "Count consecutive non-space characters until the next space or start of string.",
    ],
    whyItWorks: "Scanning backward touches only the suffix instead of allocating split arrays.",
    mistake: "Calling split() without handling trailing spaces.",
    edgeCases: ["Trailing spaces: 'fly me   to   the moon  '", "Single word without spaces"],
    followUpQ: "How does reverse scan beat split()?",
    followUpA: "Reverse scan uses O(1) space and stops right after the last word.",
    javaCode: `class Solution {
    public int lengthOfLastWord(String s) {
        int i = s.length() - 1, len = 0;
        while (i >= 0 && s.charAt(i) == ' ') i--;
        while (i >= 0 && s.charAt(i) != ' ') {
            len++;
            i--;
        }
        return len;
    }
}`,
    pythonCode: `class Solution:
    def lengthOfLastWord(self, s: str) -> int:
        i, length = len(s) - 1, 0
        while i >= 0 and s[i] == " ":
            i -= 1
        while i >= 0 and s[i] != " ":
            length += 1
            i -= 1
        return length`,
    sampleInput: { s: "Hello World  " },
    sampleLabel: 's = "Hello World  "',
    expectedOutput: 5,
  }),
  buildProblem({
    id: 14,
    slug: "longest-common-prefix",
    title: "Longest Common Prefix",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Vertical Character Scan",
    visualizer: "array",
    time: "O(S)",
    space: "O(1)",
    summary: "Find the longest common prefix string amongst an array of strings.",
    intuition: [
      "Compare character position i across every string against strs[0].charAt(i).",
      "Return the prefix immediately on the first mismatch or end of any string.",
    ],
    whyItWorks: "Vertical scanning stops at the shortest string's first differing column.",
    mistake: "Not checking i == strs[j].length() before charAt(i).",
    edgeCases: ["No common prefix → ''", "Single string → itself", "Empty string in array → ''"],
    followUpQ: "How would you handle huge repeated prefix queries?",
    followUpA: "Insert the strings into a Trie and walk down while children.size() == 1.",
    javaCode: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        for (int i = 0; i < strs[0].length(); i++) {
            char c = strs[0].charAt(i);
            for (int j = 1; j < strs.length; j++) {
                if (i == strs[j].length() || strs[j].charAt(i) != c) {
                    return strs[0].substring(0, i);
                }
            }
        }
        return strs[0];
    }
}`,
    pythonCode: `class Solution:
    def longestCommonPrefix(self, strs: list[str]) -> str:
        for i, c in enumerate(strs[0]):
            for word in strs[1:]:
                if i == len(word) or word[i] != c:
                    return strs[0][:i]
        return strs[0]`,
    sampleInput: { strs: ["flower", "flow", "flight"] },
    sampleLabel: '["flower","flow","flight"]',
    expectedOutput: "fl",
  }),
  buildProblem({
    id: 151,
    slug: "reverse-words-in-a-string",
    title: "Reverse Words in a String",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Split, Filter & Reverse",
    visualizer: "array",
    time: "O(n)",
    space: "O(n)",
    summary: "Reverse the order of words in s, trimming leading/trailing spaces and collapsing multiple spaces into one.",
    intuition: [
      "Split on whitespace to strip extra spaces.",
      "Reverse the word list and join with a single space.",
    ],
    whyItWorks: "Tokenizing separates words cleanly regardless of consecutive spaces.",
    mistake: "Splitting on a single space ' ' leaves empty strings when multiple spaces exist.",
    edgeCases: ["Leading and trailing spaces", "Multiple spaces between words"],
    followUpQ: "Can this be done in-place if the string is a mutable char array?",
    followUpA: "Yes: compact spaces, reverse the whole array, then reverse each word individually.",
    javaCode: `class Solution {
    public String reverseWords(String s) {
        String[] words = s.trim().split("\\\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) sb.append(' ');
        }
        return sb.toString();
    }
}`,
    pythonCode: `class Solution:
    def reverseWords(self, s: str) -> str:
        return " ".join(reversed(s.split()))`,
    sampleInput: { s: "  the sky is blue  " },
    sampleLabel: 's = "  the sky is blue  "',
    expectedOutput: "blue is sky the",
  }),
  buildProblem({
    id: 6,
    slug: "zigzag-conversion",
    title: "Zigzag Conversion",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Row Bounce Simulation",
    visualizer: "array",
    time: "O(n)",
    space: "O(n)",
    summary: "Write string s in a zigzag pattern across numRows and read it line by line.",
    intuition: [
      "Keep one buffer per row.",
      "Walk row index up and down, reversing direction at row 0 and numRows - 1.",
      "Concatenate all row buffers.",
    ],
    whyItWorks: "Direct direction-bouncing simulates the exact zigzag placement in one linear pass.",
    mistake: "Forgetting numRows == 1 causes index out of bounds when direction flips.",
    edgeCases: ["numRows == 1 → return s", "numRows >= s.length() → return s"],
    followUpQ: "Can you build the output row by row without extra row buffers?",
    followUpA: "Yes, use cycle length 2 * (numRows - 1) to jump directly to characters in each row.",
    javaCode: `class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) return s;
        StringBuilder[] rows = new StringBuilder[numRows];
        for (int i = 0; i < numRows; i++) rows[i] = new StringBuilder();
        int r = 0, step = 1;
        for (char c : s.toCharArray()) {
            rows[r].append(c);
            if (r == 0) step = 1;
            else if (r == numRows - 1) step = -1;
            r += step;
        }
        StringBuilder ans = new StringBuilder();
        for (StringBuilder row : rows) ans.append(row);
        return ans.toString();
    }
}`,
    pythonCode: `class Solution:
    def convert(self, s: str, numRows: int) -> str:
        if numRows == 1 or numRows >= len(s):
            return s
        rows = [""] * numRows
        r, step = 0, 1
        for c in s:
            rows[r] += c
            if r == 0:
                step = 1
            elif r == numRows - 1:
                step = -1
            r += step
        return "".join(rows)`,
    sampleInput: { s: "PAYPALISHIRING", numRows: 3 },
    sampleLabel: 's="PAYPALISHIRING", numRows=3',
    expectedOutput: "PAHNAPLSIIGYIR",
  }),
  buildProblem({
    id: 28,
    slug: "find-the-index-of-the-first-occurrence-in-a-string",
    title: "Find the Index of the First Occurrence in a String",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Sliding String Match",
    visualizer: "sliding-window",
    time: "O(n × m)",
    space: "O(1)",
    summary: "Return the index of the first occurrence of needle in haystack, or -1 if absent.",
    intuition: [
      "Slide a window of length m across haystack from 0 to n - m.",
      "Compare characters; return the starting index on full match.",
    ],
    whyItWorks: "Checking every valid starting offset up to n - m finds the earliest match.",
    mistake: "Off-by-one loop bound (< n - m instead of <= n - m).",
    edgeCases: ["needle longer than haystack → -1", "Match at the very last offset"],
    followUpQ: "How do you achieve guaranteed O(n + m) worst-case time?",
    followUpA: "Use the KMP algorithm with a longest-prefix-suffix (LPS) table.",
    javaCode: `class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length(), m = needle.length();
        for (int i = 0; i <= n - m; i++) {
            int j = 0;
            while (j < m && haystack.charAt(i + j) == needle.charAt(j)) j++;
            if (j == m) return i;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def strStr(self, haystack: str, needle: str) -> int:
        n, m = len(haystack), len(needle)
        for i in range(n - m + 1):
            if haystack[i : i + m] == needle:
                return i
        return -1`,
    sampleInput: { haystack: "sadbutsad", needle: "sad" },
    sampleLabel: 'haystack="sadbutsad", needle="sad"',
    expectedOutput: 0,
  }),
  buildProblem({
    id: 68,
    slug: "text-justification",
    title: "Text Justification",
    difficulty: "Hard",
    category: "array-string",
    pattern: "Greedy Line Packing",
    visualizer: "array",
    time: "O(total chars)",
    space: "O(maxWidth)",
    summary: "Pack words into lines of exact width maxWidth with full justification (left-justified on the last line).",
    intuition: [
      "Greedily pack as many words as fit on the current line.",
      "Distribute extra spaces evenly across gaps, putting remainders on the left.",
      "Left-justify the last line or any single-word line.",
    ],
    whyItWorks: "Greedy packing guarantees the minimum number of lines while exact gap division meets alignment rules.",
    mistake: "Distributing extra spaces on the last line instead of left-justifying it.",
    edgeCases: ["Single word on a line", "Last line with multiple words"],
    followUpQ: "What if you wanted to minimize raggedness across lines instead of greedy packing?",
    followUpA: "Use dynamic programming (Knuth-Plass line breaking).",
    javaCode: `class Solution {
    public List<String> fullJustify(String[] words, int maxWidth) {
        List<String> res = new ArrayList<>();
        int i = 0;
        while (i < words.length) {
            int j = i, lineLen = 0;
            while (j < words.length && lineLen + words[j].length() + (j - i) <= maxWidth) {
                lineLen += words[j++].length();
            }
            int gaps = j - i - 1;
            StringBuilder sb = new StringBuilder();
            if (j == words.length || gaps == 0) {
                for (int k = i; k < j; k++) {
                    sb.append(words[k]);
                    if (k < j - 1) sb.append(' ');
                }
                while (sb.length() < maxWidth) sb.append(' ');
            } else {
                int spaces = (maxWidth - lineLen) / gaps;
                int extra = (maxWidth - lineLen) % gaps;
                for (int k = i; k < j; k++) {
                    sb.append(words[k]);
                    if (k < j - 1) {
                        int pad = spaces + (k - i < extra ? 1 : 0);
                        sb.append(" ".repeat(pad));
                    }
                }
            }
            res.add(sb.toString());
            i = j;
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def fullJustify(self, words: list[str], maxWidth: int) -> list[str]:
        res: list[str] = []
        i = 0
        while i < len(words):
            j, line_len = i, 0
            while j < len(words) and line_len + len(words[j]) + (j - i) <= maxWidth:
                line_len += len(words[j])
                j += 1
            gaps = j - i - 1
            if j == len(words) or gaps == 0:
                line = " ".join(words[i:j])
                res.append(line + " " * (maxWidth - len(line)))
            else:
                spaces, extra = divmod(maxWidth - line_len, gaps)
                parts = []
                for k in range(i, j - 1):
                    parts.append(words[k])
                    parts.append(" " * (spaces + (1 if k - i < extra else 0)))
                parts.append(words[j - 1])
                res.append("".join(parts))
            i = j
        return res`,
    sampleInput: { words: ["This", "is", "an", "example"], maxWidth: 10 },
    sampleLabel: '["This","is","an","example"], w=10',
    expectedOutput: ["This is an", "example   "],
  }),
];
