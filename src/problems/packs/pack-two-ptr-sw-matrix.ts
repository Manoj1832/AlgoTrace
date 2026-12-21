import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_TP_SW_MATRIX: ProblemDefinition[] = [
  // Two Pointers (rest: 125, 392, 11, 15) — #167 is handcrafted
  buildProblem({
    id: 125, slug: "valid-palindrome", title: "Valid Palindrome", difficulty: "Easy",
    category: "two-pointers", pattern: "Opposite Pointers", visualizer: "two-pointers",
    time: "O(n)", space: "O(1)",
    summary: "Return true if string s is a palindrome after converting to lowercase and removing non-alphanumeric characters.",
    intuition: ["Skip non-alphanumeric chars from both ends.", "Compare lowercase chars at l and r.", "Return false on the first mismatch."],
    whyItWorks: "Checking symmetric valid characters inward confirms palindrome symmetry in O(1) extra space.",
    mistake: "Forgetting the inner l < r guard while skipping punctuation.",
    edgeCases: ["Empty or punctuation-only string → true", "Mixed case letters and digits"],
    followUpQ: "Can we allow deleting at most one character?", followUpA: "On mismatch, check either skipping l or skipping r (LeetCode 680).",
    javaCode: `class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                return false;
            }
            l++;
            r--;
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        l, r = 0, len(s) - 1
        while l < r:
            while l < r and not s[l].isalnum():
                l += 1
            while l < r and not s[r].isalnum():
                r -= 1
            if s[l].lower() != s[r].lower():
                return False
            l += 1
            r -= 1
        return True`,
    sampleInput: { s: "racecar" }, sampleLabel: 's = "racecar"', expectedOutput: true,
  }),
  buildProblem({
    id: 392, slug: "is-subsequence", title: "Is Subsequence", difficulty: "Easy",
    category: "two-pointers", pattern: "Parallel Pointers", visualizer: "two-pointers",
    time: "O(n)", space: "O(1)",
    summary: "Return true if string s is a subsequence of string t (characters appear in order, not necessarily contiguous).",
    intuition: ["Advance pointer j on t every step.", "Advance pointer i on s only when s[i] == t[j].", "Valid iff i reaches len(s)."],
    whyItWorks: "Greedily matching the earliest available occurrence leaves maximum room for remaining characters.",
    mistake: "Checking frequency instead of relative order.",
    edgeCases: ["Empty s → always true", "s longer than t → false"],
    followUpQ: "What if there are billions of query strings s for one fixed t?", followUpA: "Preprocess t's char indices into lists and binary search each next position.",
    javaCode: `class Solution {
    public boolean isSubsequence(String s, String t) {
        int i = 0, j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) i++;
            j++;
        }
        return i == s.length();
    }
}`,
    pythonCode: `class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        i = j = 0
        while i < len(s) and j < len(t):
            if s[i] == t[j]:
                i += 1
            j += 1
        return i == len(s)`,
    sampleInput: { s: "ace", t: "abcde" }, sampleLabel: 's="ace", t="abcde"', expectedOutput: true,
  }),
  buildProblem({
    id: 11, slug: "container-with-most-water", title: "Container With Most Water", difficulty: "Medium",
    category: "two-pointers", pattern: "Shrink Shorter Wall", visualizer: "two-pointers",
    time: "O(n)", space: "O(1)",
    summary: "Find two vertical lines that together with the x-axis hold the maximum amount of water.",
    intuition: ["Start with the widest container (l = 0, r = n - 1).", "Area is min(h[l], h[r]) * (r - l).", "Always move the shorter wall inward."],
    whyItWorks: "Moving the taller wall can only decrease width without ever raising the limiting height.",
    mistake: "Moving the taller pointer instead of the shorter one.",
    edgeCases: ["Only 2 lines", "All heights equal"],
    followUpQ: "How does this differ from Trapping Rain Water?", followUpA: "Container picks 2 walls only; Trapping Rain Water sums water above every bar.",
    javaCode: `class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            int area = Math.min(height[l], height[r]) * (r - l);
            best = Math.max(best, area);
            if (height[l] < height[r]) l++;
            else r--;
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def maxArea(self, height: list[int]) -> int:
        l, r, best = 0, len(height) - 1, 0
        while l < r:
            area = min(height[l], height[r]) * (r - l)
            best = max(best, area)
            if height[l] < height[r]:
                l += 1
            else:
                r -= 1
        return best`,
    sampleInput: { height: [1, 8, 6, 2, 5, 4, 8, 3, 7] }, sampleLabel: "[1,8,6,2,5,4,8,3,7]", expectedOutput: 49,
  }),
  buildProblem({
    id: 15, slug: "3sum", title: "3Sum", difficulty: "Medium",
    category: "two-pointers", pattern: "Sort + Two Pointers", visualizer: "two-pointers",
    time: "O(n²)", space: "O(1) extra",
    summary: "Return all unique triplets [nums[i], nums[j], nums[k]] whose sum equals 0.",
    intuition: ["Sort the array first.", "Fix i and run two pointers l, r on the suffix.", "Skip duplicate values for i and l to guarantee unique triplets."],
    whyItWorks: "Sorting lets two pointers find all pairs in O(n) while making duplicate skipping O(1).",
    mistake: "Forgetting to skip duplicate values for i or l after recording a triplet.",
    edgeCases: ["All zeros [0,0,0,0] → [[0,0,0]]", "No valid triplet → []"],
    followUpQ: "Can we break early when nums[i] > 0?", followUpA: "Yes, since the array is sorted, three positive numbers can never sum to 0.",
    javaCode: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            if (nums[i] > 0) break;
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];
                if (sum == 0) {
                    res.add(Arrays.asList(nums[i], nums[l++], nums[r--]));
                    while (l < r && nums[l] == nums[l - 1]) l++;
                } else if (sum < 0) l++;
                else r--;
            }
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def threeSum(self, nums: list[int]) -> list[list[int]]:
        nums.sort()
        res: list[list[int]] = []
        for i in range(len(nums) - 2):
            if i > 0 and nums[i] == nums[i - 1]:
                continue
            if nums[i] > 0:
                break
            l, r = i + 1, len(nums) - 1
            while l < r:
                total = nums[i] + nums[l] + nums[r]
                if total == 0:
                    res.append([nums[i], nums[l], nums[r]])
                    l += 1
                    r -= 1
                    while l < r and nums[l] == nums[l - 1]:
                        l += 1
                elif total < 0:
                    l += 1
                else:
                    r -= 1
        return res`,
    sampleInput: { nums: [-1, 0, 1, 2, -1, -4] }, sampleLabel: "[-1,0,1,2,-1,-4]", expectedOutput: [[-1, -1, 2], [-1, 0, 1]],
  }),

  // Sliding Window (rest: 3, 30, 76) — #209 handcrafted
  buildProblem({
    id: 3, slug: "longest-substring-without-repeating-characters", title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium", category: "sliding-window", pattern: "Window + Last-Seen Map", visualizer: "sliding-window",
    time: "O(n)", space: "O(min(n, Σ))",
    summary: "Find the length of the longest substring without repeating characters.",
    intuition: ["Expand right pointer r character by character.", "Store each character's last seen index in a map.", "If duplicate is inside current window, jump l to lastIndex + 1."],
    whyItWorks: "Every window [l..r] maintains unique characters, and jumping l directly avoids shrinking one step at a time.",
    mistake: "Not taking Math.max(l, seen.get(c) + 1), which can accidentally move l backward.",
    edgeCases: ["Empty string → 0", "All identical chars → 1", "All unique chars → len(s)"],
    followUpQ: "What if we ask for at most K distinct characters?", followUpA: "Maintain a frequency map and shrink l whenever map.size() > K.",
    javaCode: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> seen = new HashMap<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (seen.containsKey(c) && seen.get(c) >= l) {
                l = seen.get(c) + 1;
            }
            seen.put(c, r);
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        seen: dict[str, int] = {}
        l = best = 0
        for r, c in enumerate(s):
            if c in seen and seen[c] >= l:
                l = seen[c] + 1
            seen[c] = r
            best = max(best, r - l + 1)
        return best`,
    sampleInput: { s: "abcabcbb" }, sampleLabel: 's = "abcabcbb"', expectedOutput: 3,
  }),
  buildProblem({
    id: 30, slug: "substring-with-concatenation-of-all-words", title: "Substring with Concatenation of All Words",
    difficulty: "Hard", category: "sliding-window", pattern: "Fixed Word-Length Sliding Window", visualizer: "sliding-window",
    time: "O(n × wordLen)", space: "O(words)",
    summary: "Return all starting indices in s of substrings formed by concatenating every word in words in any order.",
    intuition: ["All words share equal length L.", "Run L offset passes sliding in steps of L.", "Shrink left whenever a word exceeds its required frequency."],
    whyItWorks: "Partitioning by offset mod L covers every possible alignment in linear passes.",
    mistake: "Checking every index from scratch instead of sliding with step L.",
    edgeCases: ["Duplicate words in words[]", "s shorter than total word length"],
    followUpQ: "Why is offset looping O(n)?", followUpA: "Each word boundary is added and removed from the window at most once per offset.",
    javaCode: `class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        List<Integer> res = new ArrayList<>();
        int wl = words[0].length(), n = words.length, total = wl * n;
        Map<String, Integer> need = new HashMap<>();
        for (String w : words) need.merge(w, 1, Integer::sum);
        for (int off = 0; off < wl; off++) {
            Map<String, Integer> seen = new HashMap<>();
            int l = off, count = 0;
            for (int r = off; r + wl <= s.length(); r += wl) {
                String w = s.substring(r, r + wl);
                if (need.containsKey(w)) {
                    seen.merge(w, 1, Integer::sum);
                    count++;
                    while (seen.get(w) > need.get(w)) {
                        String drop = s.substring(l, l + wl);
                        seen.merge(drop, -1, Integer::sum);
                        count--;
                        l += wl;
                    }
                    if (count == n) res.add(l);
                } else {
                    seen.clear();
                    count = 0;
                    l = r + wl;
                }
            }
        }
        return res;
    }
}`,
    pythonCode: `from collections import Counter

class Solution:
    def findSubstring(self, s: str, words: list[str]) -> list[int]:
        wl, n = len(words[0]), len(words)
        need = Counter(words)
        res: list[int] = []
        for off in range(wl):
            seen: Counter[str] = Counter()
            l = count = 0
            l = off
            for r in range(off, len(s) - wl + 1, wl):
                w = s[r : r + wl]
                if w in need:
                    seen[w] += 1
                    count += 1
                    while seen[w] > need[w]:
                        seen[s[l : l + wl]] -= 1
                        count -= 1
                        l += wl
                    if count == n:
                        res.append(l)
                else:
                    seen.clear()
                    count = 0
                    l = r + wl
        return res`,
    sampleInput: { s: "barfoothefoobarman", words: ["foo", "bar"] }, sampleLabel: 's="barfoothefoobarman", ["foo","bar"]', expectedOutput: [0, 9],
  }),
  buildProblem({
    id: 76, slug: "minimum-window-substring", title: "Minimum Window Substring",
    difficulty: "Hard", category: "sliding-window", pattern: "Window + Need/Have Counter", visualizer: "sliding-window",
    time: "O(n + m)", space: "O(Σ)",
    summary: "Return the shortest substring of s that contains every character of t (including duplicates).",
    intuition: ["Expand r until the window satisfies all required character counts.", "Then shrink l to minimize window length while staying valid.", "Track best start and length."],
    whyItWorks: "Tracking formed vs required unique counts checks window validity in O(1).",
    mistake: "Comparing full hashmaps on every step instead of tracking formed count.",
    edgeCases: ["t longer than s → ''", "Duplicate required chars in t"],
    followUpQ: "Can we optimize when s has many irrelevant characters?", followUpA: "Filter s down to only indices whose characters appear in t.",
    javaCode: `class Solution {
    public String minWindow(String s, String t) {
        Map<Character, Integer> need = new HashMap<>();
        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
        int l = 0, formed = 0, bestLen = Integer.MAX_VALUE, bestStart = 0;
        Map<Character, Integer> win = new HashMap<>();
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            win.merge(c, 1, Integer::sum);
            if (need.containsKey(c) && win.get(c).intValue() == need.get(c).intValue()) formed++;
            while (formed == need.size()) {
                if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
                char d = s.charAt(l++);
                win.merge(d, -1, Integer::sum);
                if (need.containsKey(d) && win.get(d) < need.get(d)) formed--;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}`,
    pythonCode: `from collections import Counter

class Solution:
    def minWindow(self, s: str, t: str) -> str:
        need = Counter(t)
        win: Counter[str] = Counter()
        l = formed = 0
        best_len, best_start = float("inf"), 0
        for r, c in enumerate(s):
            win[c] += 1
            if c in need and win[c] == need[c]:
                formed += 1
            while formed == len(need):
                if r - l + 1 < best_len:
                    best_len, best_start = r - l + 1, l
                d = s[l]
                win[d] -= 1
                if d in need and win[d] < need[d]:
                    formed -= 1
                l += 1
        return "" if best_len == float("inf") else s[best_start : best_start + best_len]`,
    sampleInput: { s: "ADOBECODEBANC", t: "ABC" }, sampleLabel: 's="ADOBECODEBANC", t="ABC"', expectedOutput: "BANC",
  }),

  // Matrix (5: 36, 54, 48, 73, 289)
  buildProblem({
    id: 36, slug: "valid-sudoku", title: "Valid Sudoku", difficulty: "Medium",
    category: "matrix", pattern: "Row/Col/Box HashSets", visualizer: "matrix",
    time: "O(1) (9×9)", space: "O(1)",
    summary: "Validate that filled cells of a 9×9 Sudoku board have no duplicates in any row, column, or 3×3 sub-box.",
    intuition: ["Encode box index as (r / 3) * 3 + (c / 3).", "Track seen digits per row, column, and box in one pass.", "Skip empty '.' cells."],
    whyItWorks: "Checking all three constraints in parallel detects any duplicate immediately.",
    mistake: "Incorrect 3×3 box formula.",
    edgeCases: ["Empty board with only '.' is valid"],
    followUpQ: "How could you check this with minimal space?", followUpA: "Use three int[9] bitmasks instead of HashSets.",
    javaCode: `class Solution {
    public boolean isValidSudoku(char[][] board) {
        int[] rows = new int[9], cols = new int[9], boxes = new int[9];
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;
                int bit = 1 << (board[r][c] - '1');
                int b = (r / 3) * 3 + (c / 3);
                if (((rows[r] | cols[c] | boxes[b]) & bit) != 0) return false;
                rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
            }
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def isValidSudoku(self, board: list[list[str]]) -> bool:
        rows = [0] * 9
        cols = [0] * 9
        boxes = [0] * 9
        for r in range(9):
            for c in range(9):
                ch = board[r][c]
                if ch == ".":
                    continue
                bit = 1 << (ord(ch) - ord("1"))
                b = (r // 3) * 3 + (c // 3)
                if (rows[r] | cols[c] | boxes[b]) & bit:
                    return False
                rows[r] |= bit
                cols[c] |= bit
                boxes[b] |= bit
        return True`,
    sampleInput: { board: [["5", "3", "."], ["6", ".", "."], [".", "9", "8"]] }, sampleLabel: "3×3 sample preview", expectedOutput: true,
  }),
  buildProblem({
    id: 54, slug: "spiral-matrix", title: "Spiral Matrix", difficulty: "Medium",
    category: "matrix", pattern: "Four-Boundary Simulation", visualizer: "matrix",
    time: "O(m × n)", space: "O(1) extra",
    summary: "Return all elements of an m × n matrix in clockwise spiral order.",
    intuition: ["Maintain top, bottom, left, right boundaries.", "Traverse top→right→bottom→left, shrinking the wall after each leg.", "Check top <= bottom and left <= right before reverse legs."],
    whyItWorks: "Shrinking boundaries peels one outer layer per iteration without visiting any cell twice.",
    mistake: "Duplicate traversal of a single remaining row or column.",
    edgeCases: ["1×n row matrix", "m×1 column matrix", "1×1 matrix"],
    followUpQ: "How would you generate an n×n spiral matrix?", followUpA: "Use the exact same boundary loop, writing 1..n² (LeetCode 59).",
    javaCode: `class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.add(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) res.add(matrix[r][right]);
            right--;
            if (top <= bottom) {
                for (int c = right; c >= left; c--) res.add(matrix[bottom][c]);
                bottom--;
            }
            if (left <= right) {
                for (int r = bottom; r >= top; r--) res.add(matrix[r][left]);
                left++;
            }
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def spiralOrder(self, matrix: list[list[int]]) -> list[int]:
        res: list[int] = []
        top, bottom = 0, len(matrix) - 1
        left, right = 0, len(matrix[0]) - 1
        while top <= bottom and left <= right:
            for c in range(left, right + 1):
                res.append(matrix[top][c])
            top += 1
            for r in range(top, bottom + 1):
                res.append(matrix[r][right])
            right -= 1
            if top <= bottom:
                for c in range(right, left - 1, -1):
                    res.append(matrix[bottom][c])
                bottom -= 1
            if left <= right:
                for r in range(bottom, top - 1, -1):
                    res.append(matrix[r][left])
                left += 1
        return res`,
    sampleInput: { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, sampleLabel: "3×3 matrix", expectedOutput: [1, 2, 3, 6, 9, 8, 7, 4, 5],
  }),
  buildProblem({
    id: 48, slug: "rotate-image", title: "Rotate Image", difficulty: "Medium",
    category: "matrix", pattern: "Transpose + Reverse Rows", visualizer: "matrix",
    time: "O(n²)", space: "O(1)",
    summary: "Rotate an n × n 2D matrix by 90 degrees clockwise in-place.",
    intuition: ["Transpose the matrix across its main diagonal (swap (r,c) and (c,r)).", "Reverse each row horizontally."],
    whyItWorks: "Transpose maps (r,c)→(c,r) and row reversal maps (c,r)→(c,n-1-r), which is exact 90° clockwise rotation.",
    mistake: "Swapping the full matrix during transpose (which swaps twice back to original); loop c from r + 1.",
    edgeCases: ["1×1 matrix stays identical"],
    followUpQ: "How to rotate 90° counter-clockwise?", followUpA: "Transpose then reverse each column (or reverse each row then transpose).",
    javaCode: `class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int r = 0; r < n; r++) {
            for (int c = r + 1; c < n; c++) {
                int tmp = matrix[r][c];
                matrix[r][c] = matrix[c][r];
                matrix[c][r] = tmp;
            }
        }
        for (int r = 0; r < n; r++) {
            for (int l = 0, ri = n - 1; l < ri; l++, ri--) {
                int tmp = matrix[r][l];
                matrix[r][l] = matrix[r][ri];
                matrix[r][ri] = tmp;
            }
        }
    }
}`,
    pythonCode: `class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        n = len(matrix)
        for r in range(n):
            for c in range(r + 1, n):
                matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
        for row in matrix:
            row.reverse()`,
    sampleInput: { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, sampleLabel: "3×3 matrix", expectedOutput: [[7, 4, 1], [8, 5, 2], [9, 6, 3]],
  }),
  buildProblem({
    id: 73, slug: "set-matrix-zeroes", title: "Set Matrix Zeroes", difficulty: "Medium",
    category: "matrix", pattern: "In-Place First Row/Col Markers", visualizer: "matrix",
    time: "O(m × n)", space: "O(1)",
    summary: "If an element in an m × n matrix is 0, set its entire row and column to 0 in-place.",
    intuition: ["Use row 0 and column 0 as markers instead of extra arrays.", "Track row0Zero separately so cell (0,0) doesn't collide.", "Zero marked cells, then handle row 0 and col 0."],
    whyItWorks: "Reusing row 0 and col 0 gives exact O(1) extra memory.",
    mistake: "Zeroing row 0/col 0 before reading their marker flags.",
    edgeCases: ["Zero at (0,0)", "1×1 matrix"],
    followUpQ: "How would you verify you didn't corrupt markers?", followUpA: "Process inner cells (r >= 1, c >= 1) first, then column 0, then row 0.",
    javaCode: `class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean col0 = false;
        for (int r = 0; r < m; r++) {
            if (matrix[r][0] == 0) col0 = true;
            for (int c = 1; c < n; c++) {
                if (matrix[r][c] == 0) {
                    matrix[r][0] = 0;
                    matrix[0][c] = 0;
                }
            }
        }
        for (int r = m - 1; r >= 0; r--) {
            for (int c = n - 1; c >= 1; c--) {
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
            }
            if (col0) matrix[r][0] = 0;
        }
    }
}`,
    pythonCode: `class Solution:
    def setZeroes(self, matrix: list[list[int]]) -> None:
        m, n = len(matrix), len(matrix[0])
        col0 = False
        for r in range(m):
            if matrix[r][0] == 0:
                col0 = True
            for c in range(1, n):
                if matrix[r][c] == 0:
                    matrix[r][0] = 0
                    matrix[0][c] = 0
        for r in range(m - 1, -1, -1):
            for c in range(n - 1, 0, -1):
                if matrix[r][0] == 0 or matrix[0][c] == 0:
                    matrix[r][c] = 0
            if col0:
                matrix[r][0] = 0`,
    sampleInput: { matrix: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] }, sampleLabel: "3×3 with center 0", expectedOutput: [[1, 0, 1], [0, 0, 0], [1, 0, 1]],
  }),
  buildProblem({
    id: 289, slug: "game-of-life", title: "Game of Life", difficulty: "Medium",
    category: "matrix", pattern: "In-Place Bit State Encoding", visualizer: "matrix",
    time: "O(m × n)", space: "O(1)",
    summary: "Compute the next generation of Conway's Game of Life simultaneously in-place.",
    intuition: ["Store next state in bit 1 while reading current state from bit 0.", "After computing all cells, right-shift every cell by 1."],
    whyItWorks: "Bit packing preserves original neighbor values during the entire update pass.",
    mistake: "Overwriting cell values in-place before neighbors read them.",
    edgeCases: ["All dead board", "Stable 2×2 block"],
    followUpQ: "What if the board is infinite?", followUpA: "Store only live cell coordinates in a HashSet and count neighbor frequencies.",
    javaCode: `class Solution {
    public void gameOfLife(int[][] board) {
        int m = board.length, n = board[0].length;
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                int live = 0;
                for (int dr = -1; dr <= 1; dr++) {
                    for (int dc = -1; dc <= 1; dc++) {
                        if (dr == 0 && dc == 0) continue;
                        int nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nc >= 0 && nr < m && nc < n) live += board[nr][nc] & 1;
                    }
                }
                if ((board[r][c] & 1) == 1 && (live == 2 || live == 3)) board[r][c] |= 2;
                if ((board[r][c] & 1) == 0 && live == 3) board[r][c] |= 2;
            }
        }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) board[r][c] >>= 1;
    }
}`,
    pythonCode: `class Solution:
    def gameOfLife(self, board: list[list[int]]) -> None:
        m, n = len(board), len(board[0])
        for r in range(m):
            for c in range(n):
                live = 0
                for nr in range(max(0, r - 1), min(m, r + 2)):
                    for nc in range(max(0, c - 1), min(n, c + 2)):
                        if (nr, nc) != (r, c):
                            live += board[nr][nc] & 1
                if (board[r][c] & 1) and live in (2, 3):
                    board[r][c] |= 2
                elif not (board[r][c] & 1) and live == 3:
                    board[r][c] |= 2
        for r in range(m):
            for c in range(n):
                board[r][c] >>= 1`,
    sampleInput: { board: [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]] }, sampleLabel: "4×3 glider", expectedOutput: [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]],
  }),
];
