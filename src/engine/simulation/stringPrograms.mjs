/**
 * Instrumented string algorithm traces (shared by Next.js UI, Vitest, and
 * scripts/verify-string-traces.mjs).
 *
 * Every event records one real algorithm operation, including failed guards,
 * pointer changes, map updates, saved answers, and the final return.
 * No expectedOutput is ever read. Traces exceeding MAX_STRING_OPS throw
 * visibly without returning a partial answer.
 */

export const MAX_STRING_LEN = 160;
export const MAX_WORDS = 24;
export const MAX_WORD_LEN = 40;
export const MAX_STRING_OPS = 16000;

export const STRING_PROBLEM_IDS = [3, 5, 14, 28, 30, 49, 76, 125, 151, 392];

export function hasSupplementaryUnicode(str) {
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdfff) return true;
  }
  return false;
}

function isAsciiAlnum(ch) {
  const c = ch.charCodeAt(0);
  return (
    (c >= 48 && c <= 57) ||
    (c >= 65 && c <= 90) ||
    (c >= 97 && c <= 122)
  );
}

function cloneJson(v) {
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(cloneJson);
  const out = {};
  for (const [k, val] of Object.entries(v)) out[k] = cloneJson(val);
  return out;
}

function mapToRecord(m) {
  const out = {};
  for (const [k, v] of m.entries()) {
    out[k] = Array.isArray(v) ? `[${v.join(", ")}]` : v;
  }
  return out;
}

function checkStr(val, label) {
  if (typeof val !== "string") return `${label} must be a string.`;
  if (val.length > MAX_STRING_LEN) {
    return `${label} exceeds max length of ${MAX_STRING_LEN} characters.`;
  }
  if (hasSupplementaryUnicode(val)) {
    return `${label} contains supplementary Unicode characters (indices differ between Java UTF-16 and Python).`;
  }
  return null;
}

function checkWords(val, label, requireEqualLen = false, requireNonEmptyWords = false) {
  if (!Array.isArray(val)) return `${label} must be an array of strings.`;
  if (val.length > MAX_WORDS) {
    return `${label} exceeds max size of ${MAX_WORDS} words.`;
  }
  for (let i = 0; i < val.length; i++) {
    const w = val[i];
    if (typeof w !== "string") return `${label}[${i}] must be a string.`;
    if (w.length > MAX_WORD_LEN) {
      return `${label}[${i}] exceeds max word length of ${MAX_WORD_LEN}.`;
    }
    if (requireNonEmptyWords && w.length === 0) {
      return `${label}[${i}] must be non-empty.`;
    }
    if (hasSupplementaryUnicode(w)) {
      return `${label}[${i}] contains supplementary Unicode characters.`;
    }
  }
  if (requireEqualLen && val.length > 0) {
    const wLen = val[0].length;
    if (val.some((w) => w.length !== wLen)) {
      return `All words in ${label} must have equal length.`;
    }
  }
  return null;
}

export function validateStringInput(id, input) {
  const inp = input ?? {};
  switch (id) {
    case 3:
      return checkStr(inp.s, "s");
    case 5: {
      const err = checkStr(inp.s, "s");
      if (err) return err;
      return inp.s.length === 0 ? "s must be non-empty." : null;
    }
    case 14: {
      const err = checkWords(inp.strs, "strs");
      if (err) return err;
      return inp.strs.length === 0 ? "strs must contain at least one string." : null;
    }
    case 28:
      return checkStr(inp.haystack, "haystack") || checkStr(inp.needle, "needle");
    case 30: {
      const e1 = checkStr(inp.s, "s");
      if (e1) return e1;
      const e2 = checkWords(inp.words, "words", true, true);
      if (e2) return e2;
      return inp.words.length === 0 ? "words must contain at least one word." : null;
    }
    case 49:
      return checkWords(inp.strs, "strs");
    case 76:
      return checkStr(inp.s, "s") || checkStr(inp.t, "t");
    case 125: {
      const err = checkStr(inp.s, "s");
      if (err) return err;
      for (let i = 0; i < inp.s.length; i++) {
        if (inp.s.charCodeAt(i) > 127) {
          return "Palindrome normalization trace supports ASCII characters only.";
        }
      }
      return null;
    }
    case 151:
      return checkStr(inp.s, "s");
    case 392:
      return checkStr(inp.s, "s") || checkStr(inp.t, "t");
    default:
      return `Unsupported string trace problem: #${id}`;
  }
}

export const STRING_SOLUTIONS = {
  3: {
    java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (last.containsKey(c) && last.get(c) + 1 > l) {
                l = last.get(c) + 1;
            }
            last.put(c, r);
            if (r - l + 1 > best) {
                best = r - l + 1;
            }
        }
        return best;
    }
}`,
    python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last: dict[str, int] = {}
        l = best = 0
        for r in range(len(s)):
            c = s[r]
            if c in last and last[c] + 1 > l:
                l = last[c] + 1
            last[c] = r
            if r - l + 1 > best:
                best = r - l + 1
        return best`,
    lines: {
      init: { java: [3, 4], python: [3, 4] },
      loop_r: { java: [5], python: [5] },
      read_c: { java: [6], python: [6] },
      check_dup: { java: [7], python: [7] },
      update_l: { java: [8], python: [8] },
      put_last: { java: [10], python: [9] },
      check_best: { java: [11], python: [10] },
      update_best: { java: [12], python: [11] },
      return_best: { java: [15], python: [12] },
    },
  },
  5: {
    java: `class Solution {
    public String longestPalindrome(String s) {
        int bestL = 0, bestLen = 0;
        for (int i = 0; i < s.length(); i++) {
            int odd = expand(s, i, i);
            if (odd > bestLen) {
                bestLen = odd;
                bestL = i - (odd - 1) / 2;
            }
            int even = expand(s, i, i + 1);
            if (even > bestLen) {
                bestLen = even;
                bestL = i - (even - 1) / 2;
            }
        }
        return s.substring(bestL, bestL + bestLen);
    }
    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--;
            r++;
        }
        return r - l - 1;
    }
}`,
    python: `class Solution:
    def longestPalindrome(self, s: str) -> str:
        def expand(l: int, r: int) -> int:
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            return r - l - 1
        best_l = best_len = 0
        for i in range(len(s)):
            odd = expand(i, i)
            if odd > best_len:
                best_len = odd
                best_l = i - (odd - 1) // 2
            even = expand(i, i + 1)
            if even > best_len:
                best_len = even
                best_l = i - (even - 1) // 2
        return s[best_l:best_l + best_len]`,
    lines: {
      init: { java: [3], python: [8] },
      loop_i: { java: [4], python: [9] },
      call_expand_odd: { java: [5], python: [10] },
      call_expand_even: { java: [10], python: [14] },
      expand_guard: { java: [19], python: [4] },
      expand_advance: { java: [20, 21], python: [5, 6] },
      return_expand: { java: [23], python: [7] },
      check_best_odd: { java: [6], python: [11] },
      update_best_odd: { java: [7, 8], python: [12, 13] },
      check_best_even: { java: [11], python: [15] },
      update_best_even: { java: [12, 13], python: [16, 17] },
      return_best: { java: [16], python: [18] },
    },
  },
  14: {
    java: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        String first = strs[0];
        for (int i = 0; i < first.length(); i++) {
            char c = first.charAt(i);
            for (int j = 1; j < strs.length; j++) {
                if (i == strs[j].length()) {
                    return first.substring(0, i);
                }
                char ch = strs[j].charAt(i);
                if (ch != c) {
                    return first.substring(0, i);
                }
            }
        }
        return first;
    }
}`,
    python: `class Solution:
    def longestCommonPrefix(self, strs: list[str]) -> str:
        first = strs[0]
        for i in range(len(first)):
            c = first[i]
            for j in range(1, len(strs)):
                if i == len(strs[j]):
                    return first[:i]
                ch = strs[j][i]
                if ch != c:
                    return first[:i]
        return first`,
    lines: {
      init: { java: [3], python: [3] },
      loop_col: { java: [4], python: [4] },
      read_target: { java: [5], python: [5] },
      loop_row: { java: [6], python: [6] },
      check_end: { java: [7], python: [7] },
      return_prefix_end: { java: [8], python: [8] },
      read_char: { java: [10], python: [9] },
      check_match: { java: [11], python: [10] },
      return_prefix_mismatch: { java: [12], python: [11] },
      return_first: { java: [16], python: [12] },
    },
  },
  28: {
    java: `class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length(), m = needle.length();
        if (m == 0) return 0;
        for (int i = 0; i <= n - m; i++) {
            int j = 0;
            while (j < m) {
                if (haystack.charAt(i + j) != needle.charAt(j)) {
                    break;
                }
                j++;
            }
            if (j == m) return i;
        }
        return -1;
    }
}`,
    python: `class Solution:
    def strStr(self, haystack: str, needle: str) -> int:
        n, m = len(haystack), len(needle)
        if m == 0:
            return 0
        for i in range(n - m + 1):
            j = 0
            while j < m:
                if haystack[i + j] != needle[j]:
                    break
                j += 1
            if j == m:
                return i
        return -1`,
    lines: {
      init: { java: [3], python: [3] },
      empty_needle: { java: [4], python: [4, 5] },
      loop_i: { java: [5, 6], python: [6, 7] },
      loop_j_guard: { java: [7], python: [8] },
      compare_char: { java: [8], python: [9] },
      mismatch: { java: [9], python: [10] },
      advance_j: { java: [11], python: [11] },
      check_found: { java: [13], python: [12] },
      return_found: { java: [13], python: [13] },
      return_not_found: { java: [15], python: [14] },
    },
  },
  30: {
    java: `class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        List<Integer> res = new ArrayList<>();
        int wLen = words[0].length(), k = words.length;
        Map<String, Integer> need = new HashMap<>();
        for (String w : words) need.merge(w, 1, Integer::sum);
        for (int offset = 0; offset < wLen; offset++) {
            Map<String, Integer> seen = new HashMap<>();
            int left = offset, used = 0;
            for (int right = offset; right + wLen <= s.length(); right += wLen) {
                String word = s.substring(right, right + wLen);
                if (!need.containsKey(word)) {
                    seen.clear();
                    used = 0;
                    left = right + wLen;
                } else {
                    seen.merge(word, 1, Integer::sum);
                    used++;
                    while (seen.get(word) > need.get(word)) {
                        String lw = s.substring(left, left + wLen);
                        seen.put(lw, seen.get(lw) - 1);
                        used--;
                        left += wLen;
                    }
                    if (used == k) {
                        res.add(left);
                    }
                }
            }
        }
        return res;
    }
}`,
    python: `class Solution:
    def findSubstring(self, s: str, words: list[str]) -> list[int]:
        res: list[int] = []
        w_len, k = len(words[0]), len(words)
        need: dict[str, int] = {}
        for w in words:
            need[w] = need.get(w, 0) + 1
        for offset in range(w_len):
            seen: dict[str, int] = {}
            left, used = offset, 0
            for right in range(offset, len(s) - w_len + 1, w_len):
                word = s[right:right + w_len]
                if word not in need:
                    seen.clear()
                    used = 0
                    left = right + w_len
                else:
                    seen[word] = seen.get(word, 0) + 1
                    used += 1
                    while seen[word] > need[word]:
                        lw = s[left:left + w_len]
                        seen[lw] -= 1
                        used -= 1
                        left += w_len
                    if used == k:
                        res.append(left)
        return res`,
    lines: {
      init: { java: [3, 4], python: [3, 4] },
      count_need: { java: [5, 6], python: [5, 6, 7] },
      loop_offset: { java: [7, 8, 9], python: [8, 9, 10] },
      loop_right: { java: [10], python: [11] },
      read_word: { java: [11], python: [12] },
      check_need: { java: [12], python: [13] },
      reset_window: { java: [13, 14, 15], python: [14, 15, 16] },
      inc_seen: { java: [17, 18], python: [18, 19] },
      shrink_guard: { java: [19], python: [20] },
      shrink_word: { java: [20, 21, 22, 23], python: [21, 22, 23, 24] },
      check_full: { java: [25], python: [25] },
      save_start: { java: [26], python: [26] },
      return_res: { java: [31], python: [27] },
    },
  },
  49: {
    java: `class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new LinkedHashMap<>();
        for (String w : strs) {
            char[] cs = w.toCharArray();
            Arrays.sort(cs);
            String key = new String(cs);
            if (!groups.containsKey(key)) {
                groups.put(key, new ArrayList<>());
            }
            groups.get(key).add(w);
        }
        return new ArrayList<>(groups.values());
    }
}`,
    python: `class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        groups: dict[str, list[str]] = {}
        for w in strs:
            key = "".join(sorted(w))
            if key not in groups:
                groups[key] = []
            groups[key].append(w)
        return list(groups.values())`,
    lines: {
      init: { java: [3], python: [3] },
      loop_word: { java: [4], python: [4] },
      sort_word: { java: [5, 6, 7], python: [5] },
      check_bucket: { java: [8], python: [6] },
      create_bucket: { java: [9], python: [7] },
      append_word: { java: [11], python: [8] },
      return_groups: { java: [13], python: [9] },
    },
  },
  76: {
    java: `class Solution {
    public String minWindow(String s, String t) {
        if (t.isEmpty()) return "";
        Map<Character, Integer> need = new HashMap<>(), win = new HashMap<>();
        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
        int l = 0, formed = 0, required = need.size();
        int bestLen = Integer.MAX_VALUE, bestL = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            win.merge(c, 1, Integer::sum);
            if (need.containsKey(c) && win.get(c).equals(need.get(c))) {
                formed++;
            }
            while (formed == required) {
                if (r - l + 1 < bestLen) {
                    bestLen = r - l + 1;
                    bestL = l;
                }
                char left = s.charAt(l);
                win.put(left, win.get(left) - 1);
                if (need.containsKey(left) && win.get(left) < need.get(left)) {
                    formed--;
                }
                l++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
    }
}`,
    python: `class Solution:
    def minWindow(self, s: str, t: str) -> str:
        if not t:
            return ""
        need: dict[str, int] = {}
        win: dict[str, int] = {}
        for ch in t:
            need[ch] = need.get(ch, 0) + 1
        l = formed = 0
        required = len(need)
        best_len, best_l = float("inf"), 0
        for r in range(len(s)):
            c = s[r]
            win[c] = win.get(c, 0) + 1
            if c in need and win[c] == need[c]:
                formed += 1
            while formed == required:
                if r - l + 1 < best_len:
                    best_len = r - l + 1
                    best_l = l
                left = s[l]
                win[left] -= 1
                if left in need and win[left] < need[left]:
                    formed -= 1
                l += 1
        return "" if best_len == float("inf") else s[best_l:best_l + best_len]`,
    lines: {
      empty_t: { java: [3], python: [3, 4] },
      init: { java: [4, 5, 6, 7], python: [5, 6, 7, 8, 9, 10, 11] },
      loop_r: { java: [8], python: [12] },
      read_r: { java: [9], python: [13] },
      inc_win: { java: [10], python: [14] },
      check_formed_inc: { java: [11], python: [15] },
      inc_formed: { java: [12], python: [16] },
      shrink_guard: { java: [14], python: [17] },
      check_best: { java: [15], python: [18] },
      update_best: { java: [16, 17], python: [19, 20] },
      read_l: { java: [19], python: [21] },
      dec_win: { java: [20], python: [22] },
      check_formed_dec: { java: [21], python: [23] },
      dec_formed: { java: [22], python: [24] },
      inc_l: { java: [24], python: [25] },
      return_ans: { java: [27], python: [26] },
    },
  },
  125: {
    java: `class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !isAsciiAlnum(s.charAt(l))) {
                l++;
            }
            while (l < r && !isAsciiAlnum(s.charAt(r))) {
                r--;
            }
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                return false;
            }
            l++;
            r--;
        }
        return true;
    }
    private boolean isAsciiAlnum(char c) {
        return (c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z');
    }
}`,
    python: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        l, r = 0, len(s) - 1
        while l < r:
            while l < r and not (s[l].isascii() and s[l].isalnum()):
                l += 1
            while l < r and not (s[r].isascii() and s[r].isalnum()):
                r -= 1
            if s[l].lower() != s[r].lower():
                return False
            l += 1
            r -= 1
        return True`,
    lines: {
      init: { java: [3], python: [3] },
      outer_guard: { java: [4], python: [4] },
      skip_l_guard: { java: [5], python: [5] },
      skip_l: { java: [6], python: [6] },
      skip_r_guard: { java: [8], python: [7] },
      skip_r: { java: [9], python: [8] },
      compare_pair: { java: [11], python: [9] },
      return_false: { java: [12], python: [10] },
      advance_pair: { java: [14, 15], python: [11, 12] },
      return_true: { java: [17], python: [13] },
    },
  },
  151: {
    java: `class Solution {
    public String reverseWords(String s) {
        String trimmed = s.trim();
        String[] words = trimmed.isEmpty() ? new String[0] : trimmed.split("\\\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) {
                sb.append(' ');
            }
        }
        return sb.toString();
    }
}`,
    python: `class Solution:
    def reverseWords(self, s: str) -> str:
        words = s.split()
        parts: list[str] = []
        for i in range(len(words) - 1, -1, -1):
            parts.append(words[i])
            if i > 0:
                parts.append(" ")
        return "".join(parts)`,
    lines: {
      split_words: { java: [3, 4], python: [3] },
      init: { java: [5], python: [4] },
      loop_word: { java: [6], python: [5] },
      append_word: { java: [7], python: [6] },
      check_sep: { java: [8], python: [7] },
      append_sep: { java: [9], python: [8] },
      return_joined: { java: [12], python: [9] },
    },
  },
  392: {
    java: `class Solution {
    public boolean isSubsequence(String s, String t) {
        int i = 0, j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) {
                i++;
            }
            j++;
        }
        return i == s.length();
    }
}`,
    python: `class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        i = j = 0
        while i < len(s) and j < len(t):
            if s[i] == t[j]:
                i += 1
            j += 1
        return i == len(s)`,
    lines: {
      init: { java: [3], python: [3] },
      loop_guard: { java: [4], python: [4] },
      compare_char: { java: [5], python: [5] },
      advance_i: { java: [6], python: [6] },
      advance_j: { java: [8], python: [7] },
      return_result: { java: [10], python: [8] },
    },
  },
};

function makeEmitter(id) {
  const events = [];
  const lineMap = STRING_SOLUTIONS[id].lines;
  let prevVars = {};

  function emit(step) {
    if (events.length >= MAX_STRING_OPS) {
      throw new Error(
        `Trace exceeded ${MAX_STRING_OPS.toLocaleString()} operations limit for #${id}. Use a shorter input.`
      );
    }
    const anchor = lineMap[step.marker];
    if (!anchor) {
      throw new Error(`Missing source anchor for marker "${step.marker}" in #${id}`);
    }
    const vars = cloneJson(step.variables ?? {});
    const changedKeys = [];
    const nextVars = {};
    for (const [k, v] of Object.entries(vars)) {
      const ser = JSON.stringify(v);
      nextVars[k] = ser;
      if (prevVars[k] !== ser) changedKeys.push(k);
    }
    prevVars = nextVars;

    const isFinish = step.kind === "finish";
    const isOutput = step.kind === "output" || isFinish;

    events.push({
      id: events.length,
      marker: step.marker,
      kind: step.kind,
      traceKind: step.kind,
      traceMarker: step.marker,
      traceFrame: step.frame ?? 0,
      operation: step.operation,
      javaLines: [...anchor.java],
      pythonLines: [...anchor.python],
      variables: vars,
      pointers: cloneJson(step.pointers ?? {}),
      dataStructures: {
        stringTrace: cloneJson(step.view),
        ...(step.map ? { map: cloneJson(step.map), mapTitle: step.mapTitle } : {}),
      },
      highlights: cloneJson(step.highlights ?? []),
      explanation: step.explanation,
      ...(step.condition !== undefined ? { condition: step.condition } : {}),
      ...(step.conditionResult !== undefined ? { conditionResult: step.conditionResult } : {}),
      ...(step.output !== undefined ? { output: cloneJson(step.output) } : {}),
      ...(step.isIterationBoundary ? { isIterationBoundary: true } : {}),
      ...(isOutput ? { isOutputStep: true } : {}),
      changedKeys,
      ...(step.dryRun ? { dryRun: cloneJson(step.dryRun) } : {}),
    });
  }

  return { events, emit };
}

/**
 * Generate the complete, deterministic, immutable event stream for a string problem.
 * Throws visibly on invalid input or > MAX_STRING_OPS (never truncates).
 */
export function generateStringTrace(id, input) {
  const err = validateStringInput(id, input);
  if (err) throw new Error(err);

  const { events, emit } = makeEmitter(id);

  switch (id) {
    case 3: {
      const s = input.s;
      const last = new Map();
      let l = 0;
      let best = 0;
      let bestL = 0;

      const makeView = (r, c, compare, status) => ({
        rows: [
          {
            label: "s",
            text: s,
            ranges: [
              ...(r >= 0 && r < s.length ? [{ start: l, end: r + 1, label: "win", color: "blue" }] : []),
              ...(best > 0 ? [{ start: bestL, end: bestL + best, label: "best", color: "green" }] : []),
            ],
            cursors: [
              { index: l, label: "l", color: "purple" },
              ...(r >= 0 ? [{ index: r, label: "r", color: "blue" }] : []),
            ],
          },
        ],
        comparison: compare ?? null,
        mapTitle: "last index",
        mapEntries: mapToRecord(last),
        outputLabel: "best",
        outputValue: best,
        outputSub: best > 0 ? s.slice(bestL, bestL + best) : '""',
        status: status ?? null,
      });

      emit({
        marker: "init",
        kind: "init",
        operation: "Init window & last map",
        variables: { l, r: -1, best, bestSpan: "[0,0)" },
        pointers: { l },
        view: makeView(-1),
        explanation: "Initialize empty last-seen index map, l = 0, and best = 0.",
        dryRun: { r: "-", c: "-", l, window: '""', best },
      });

      for (let r = 0; r < s.length; r++) {
        emit({
          marker: "loop_r",
          kind: "test",
          operation: `Check r=${r} < ${s.length}`,
          condition: `${r} < ${s.length}`,
          conditionResult: true,
          variables: { l, r, best },
          pointers: { l, r },
          view: makeView(r),
          explanation: `Right index r = ${r} is inside s (length ${s.length}).`,
        });

        const c = s[r];
        emit({
          marker: "read_c",
          kind: "read",
          operation: `Read s[${r}] = '${c}'`,
          variables: { l, r, c, best },
          pointers: { l, r },
          view: makeView(r, c),
          explanation: `Read character '${c}' at index ${r}.`,
        });

        const has = last.has(c);
        const prev = has ? last.get(c) : -1;
        const moveL = has && prev + 1 > l;
        emit({
          marker: "check_dup",
          kind: "test",
          operation: has ? `Check '${c}' (prev=${prev})` : `Check '${c}' (unseen)`,
          condition: has ? `last['${c}']+1 (${prev + 1}) > l (${l})` : `'${c}' in last`,
          conditionResult: moveL,
          variables: { l, r, c, prev: has ? prev : "-", best },
          pointers: { l, r },
          view: makeView(r, c, {
            leftLabel: has ? `last['${c}'] + 1` : `'${c}'`,
            leftValue: has ? String(prev + 1) : "absent",
            op: has ? ">" : "in",
            rightLabel: has ? "l" : "last",
            rightValue: has ? String(l) : "map",
            equal: moveL,
          }),
          explanation: !has
            ? `'${c}' is not in last — keep l = ${l}.`
            : moveL
              ? `'${c}' was seen inside the window at ${prev} — need to move l to ${prev + 1}.`
              : `'${c}' was seen at ${prev} before l = ${l} (stale duplicate) — keep l = ${l}.`,
        });

        if (moveL) {
          l = prev + 1;
          emit({
            marker: "update_l",
            kind: "write",
            operation: `Move l → ${l}`,
            variables: { l, r, c, best },
            pointers: { l, r },
            view: makeView(r, c, null, `Moved l past prior '${c}' at ${prev}.`),
            explanation: `Advance left boundary l = ${prev} + 1 = ${l}.`,
          });
        }

        last.set(c, r);
        emit({
          marker: "put_last",
          kind: "write",
          operation: `last['${c}'] = ${r}`,
          variables: { l, r, c, winLen: r - l + 1, best },
          pointers: { l, r },
          view: makeView(r, c),
          explanation: `Record last index of '${c}' as ${r}.`,
        });

        const winLen = r - l + 1;
        const isBetter = winLen > best;
        emit({
          marker: "check_best",
          kind: "test",
          operation: `Check winLen=${winLen} > best=${best}`,
          condition: `${winLen} > ${best}`,
          conditionResult: isBetter,
          variables: { l, r, c, winLen, best },
          pointers: { l, r },
          view: makeView(r, c, {
            leftLabel: "r-l+1",
            leftValue: String(winLen),
            op: ">",
            rightLabel: "best",
            rightValue: String(best),
            equal: isBetter,
          }),
          explanation: isBetter
            ? `Window [${l}, ${r + 1}) has length ${winLen} > ${best} — update best.`
            : `Window [${l}, ${r + 1}) length ${winLen} does not beat ${best}.`,
          isIterationBoundary: true,
          dryRun: { r, c, l, window: s.slice(l, r + 1), best },
        });

        if (isBetter) {
          best = winLen;
          bestL = l;
          emit({
            marker: "update_best",
            kind: "output",
            operation: `Save best = ${best} ("${s.slice(bestL, bestL + best)}")`,
            variables: { l, r, c, best, bestSpan: `[${bestL},${bestL + best})` },
            pointers: { l, r },
            view: makeView(r, c),
            explanation: `New best unique substring: "${s.slice(bestL, bestL + best)}" (length ${best}).`,
            dryRun: { r, c, l, window: s.slice(l, r + 1), best },
          });
        }
      }

      emit({
        marker: "return_best",
        kind: "finish",
        operation: `Return ${best}`,
        variables: { l, best, result: best },
        pointers: { l },
        view: makeView(s.length),
        output: best,
        explanation: `Finished scan — longest unique substring length is ${best}.`,
        dryRun: { r: s.length, c: "end", l, window: best > 0 ? s.slice(bestL, bestL + best) : '""', best },
      });
      break;
    }

    case 5: {
      const s = input.s;
      let bestL = 0;
      let bestLen = 0;
      let nextFrame = 1;

      const makeView = (i, activeFrame, expandState, status) => ({
        rows: [
          {
            label: "s",
            text: s,
            ranges: [
              ...(bestLen > 0
                ? [{ start: bestL, end: bestL + bestLen, label: "best", color: "green" }]
                : []),
              ...(expandState && expandState.r > expandState.l + 1
                ? [{ start: expandState.l + 1, end: expandState.r, label: expandState.kind, color: "blue" }]
                : []),
            ],
            cursors: [
              ...(i >= 0 ? [{ index: i, label: "i", color: "purple" }] : []),
              ...(expandState
                ? [
                    { index: expandState.l, label: "l", color: "orange" },
                    { index: expandState.r, label: "r", color: "blue" },
                  ]
                : []),
            ],
          },
        ],
        comparison:
          expandState && expandState.l >= 0 && expandState.r < s.length
            ? {
                leftLabel: `s[${expandState.l}]`,
                leftValue: `'${s[expandState.l]}'`,
                op: s[expandState.l] === s[expandState.r] ? "==" : "!=",
                rightLabel: `s[${expandState.r}]`,
                rightValue: `'${s[expandState.r]}'`,
                equal: s[expandState.l] === s[expandState.r],
              }
            : null,
        activeFrame,
        outputLabel: "best",
        outputValue: s.slice(bestL, bestL + bestLen),
        outputSub: `[${bestL}, ${bestL + bestLen}) len=${bestLen}`,
        status: status ?? null,
      });

      emit({
        marker: "init",
        kind: "init",
        operation: "Init bestL = 0, bestLen = 0",
        variables: { bestL, bestLen, n: s.length },
        view: makeView(-1, 0, null),
        explanation: "Prepare to expand around odd and even centers for every index.",
        dryRun: { center: "-", kind: "-", span: "[0,0)", best: '""' },
      });

      function expand(i, lInit, rInit, centerKind) {
        const frame = nextFrame++;
        let l = lInit;
        let r = rInit;
        emit({
          marker: centerKind === "odd" ? "call_expand_odd" : "call_expand_even",
          kind: "call",
          frame,
          operation: `expand(${l}, ${r}) [${centerKind}]`,
          variables: { i, l, r, centerKind, bestLen },
          pointers: { i, l, r },
          view: makeView(i, frame, { l, r, kind: centerKind }),
          explanation: `Start ${centerKind} expansion at (${l}, ${r}).`,
        });

        for (;;) {
          const inBounds = l >= 0 && r < s.length;
          const ok = inBounds && s[l] === s[r];
          emit({
            marker: "expand_guard",
            kind: "test",
            frame,
            condition: !inBounds
              ? `l=${l}>=0 && r=${r}<${s.length}`
              : `s[${l}] ('${s[l]}') == s[${r}] ('${s[r]}')`,
            conditionResult: ok,
            operation: ok ? `Match '${s[l]}' == '${s[r]}'` : !inBounds ? "Boundary reached" : `Mismatch '${s[l]}' != '${s[r]}'`,
            variables: { i, l, r, centerKind, bestLen },
            pointers: { i, l, r },
            view: makeView(i, frame, { l, r, kind: centerKind }),
            explanation: ok
              ? `Characters match — expand outward.`
              : !inBounds
                ? `Pointer left string bounds — stop expansion.`
                : `'${s[l]}' != '${s[r]}' — stop expansion.`,
          });
          if (!ok) break;
          l--;
          r++;
          emit({
            marker: "expand_advance",
            kind: "write",
            frame,
            operation: `l=${l}, r=${r}`,
            variables: { i, l, r, centerKind, bestLen },
            pointers: { i, l, r },
            view: makeView(i, frame, { l, r, kind: centerKind }),
            explanation: `Move pointers outward to l = ${l}, r = ${r}.`,
          });
        }

        const len = r - l - 1;
        emit({
          marker: "return_expand",
          kind: "return",
          frame,
          operation: `return ${len} ("${s.slice(l + 1, r)}")`,
          variables: { i, l, r, returnedLen: len, centerKind, bestLen },
          pointers: { i },
          view: makeView(i, 0, { l, r, kind: centerKind }),
          explanation: `${centerKind} center (${lInit}, ${rInit}) yields [${l + 1}, ${r}) = "${s.slice(l + 1, r)}" (len ${len}).`,
          dryRun: { center: i, kind: centerKind, span: `[${l + 1},${r})`, best: s.slice(bestL, bestL + bestLen) },
        });
        return len;
      }

      for (let i = 0; i < s.length; i++) {
        emit({
          marker: "loop_i",
          kind: "test",
          operation: `Center i = ${i}`,
          condition: `${i} < ${s.length}`,
          conditionResult: true,
          variables: { i, bestL, bestLen },
          pointers: { i },
          view: makeView(i, 0, null),
          explanation: `Evaluate odd and even palindrome centers at i = ${i} ('${s[i]}').`,
          isIterationBoundary: true,
        });

        const odd = expand(i, i, i, "odd");
        const oddBetter = odd > bestLen;
        emit({
          marker: "check_best_odd",
          kind: "test",
          operation: `Check odd=${odd} > bestLen=${bestLen}`,
          condition: `${odd} > ${bestLen}`,
          conditionResult: oddBetter,
          variables: { i, odd, bestL, bestLen },
          pointers: { i },
          view: makeView(i, 0, null),
          explanation: oddBetter ? `Odd length ${odd} beats ${bestLen}.` : `Odd length ${odd} does not beat ${bestLen}.`,
        });
        if (oddBetter) {
          bestLen = odd;
          bestL = i - Math.floor((odd - 1) / 2);
          emit({
            marker: "update_best_odd",
            kind: "output",
            operation: `Save best "${s.slice(bestL, bestL + bestLen)}"`,
            variables: { i, bestL, bestLen, best: s.slice(bestL, bestL + bestLen) },
            pointers: { i },
            view: makeView(i, 0, null),
            explanation: `Save odd palindrome "${s.slice(bestL, bestL + bestLen)}" spanning [${bestL}, ${bestL + bestLen}).`,
            dryRun: { center: i, kind: "odd", span: `[${bestL},${bestL + bestLen})`, best: s.slice(bestL, bestL + bestLen) },
          });
        }

        const even = expand(i, i, i + 1, "even");
        const evenBetter = even > bestLen;
        emit({
          marker: "check_best_even",
          kind: "test",
          operation: `Check even=${even} > bestLen=${bestLen}`,
          condition: `${even} > ${bestLen}`,
          conditionResult: evenBetter,
          variables: { i, even, bestL, bestLen },
          pointers: { i },
          view: makeView(i, 0, null),
          explanation: evenBetter ? `Even length ${even} beats ${bestLen}.` : `Even length ${even} does not beat ${bestLen}.`,
        });
        if (evenBetter) {
          bestLen = even;
          bestL = i - Math.floor((even - 1) / 2);
          emit({
            marker: "update_best_even",
            kind: "output",
            operation: `Save best "${s.slice(bestL, bestL + bestLen)}"`,
            variables: { i, bestL, bestLen, best: s.slice(bestL, bestL + bestLen) },
            pointers: { i },
            view: makeView(i, 0, null),
            explanation: `Save even palindrome "${s.slice(bestL, bestL + bestLen)}" spanning [${bestL}, ${bestL + bestLen}).`,
            dryRun: { center: i, kind: "even", span: `[${bestL},${bestL + bestLen})`, best: s.slice(bestL, bestL + bestLen) },
          });
        }
      }

      const ans = s.slice(bestL, bestL + bestLen);
      emit({
        marker: "return_best",
        kind: "finish",
        operation: `Return "${ans}"`,
        variables: { bestL, bestLen, result: ans },
        view: makeView(s.length, 0, null),
        output: ans,
        explanation: `Longest palindromic substring is "${ans}" spanning [${bestL}, ${bestL + bestLen}).`,
        dryRun: { center: "end", kind: "-", span: `[${bestL},${bestL + bestLen})`, best: ans },
      });
      break;
    }

    case 14: {
      const strs = input.strs;
      const first = strs[0];

      const makeView = (col, rowIdx, compare, endedRow) => ({
        rows: strs.map((w, idx) => ({
          label: `strs[${idx}]`,
          text: w,
          ranges: col > 0 ? [{ start: 0, end: Math.min(col, w.length), label: "lcp", color: "green" }] : [],
          cursors: [
            ...(idx === 0 && col >= 0 ? [{ index: col, label: "i", color: "purple" }] : []),
            ...(idx === rowIdx && col >= 0
              ? [{ index: col, label: endedRow ? "end" : "j", color: endedRow ? "red" : "blue" }]
              : []),
          ],
        })),
        comparison: compare ?? null,
        outputLabel: "prefix",
        outputValue: col >= 0 ? first.slice(0, col) : "",
        outputSub: `[0, ${Math.max(0, col)})`,
      });

      emit({
        marker: "init",
        kind: "init",
        operation: `first = "${first}"`,
        variables: { first, rows: strs.length },
        view: makeView(0, -1, null, false),
        explanation: `Use strs[0] = "${first}" as the reference column string.`,
        dryRun: { i: "-", j: "-", char: "-", prefix: '""' },
      });

      let finished = false;
      for (let i = 0; i < first.length && !finished; i++) {
        emit({
          marker: "loop_col",
          kind: "test",
          operation: `Column i=${i} < ${first.length}`,
          condition: `${i} < ${first.length}`,
          conditionResult: true,
          variables: { i, firstLen: first.length },
          pointers: { i },
          view: makeView(i, -1, null, false),
          explanation: `Check column ${i} across all strings.`,
          isIterationBoundary: true,
        });

        const c = first[i];
        emit({
          marker: "read_target",
          kind: "read",
          operation: `Read strs[0][${i}] = '${c}'`,
          variables: { i, c },
          pointers: { i },
          view: makeView(i, 0, null, false),
          explanation: `Target character at column ${i} is '${c}'.`,
        });

        for (let j = 1; j < strs.length; j++) {
          emit({
            marker: "loop_row",
            kind: "test",
            operation: `Row j=${j} < ${strs.length}`,
            condition: `${j} < ${strs.length}`,
            conditionResult: true,
            variables: { i, j, c },
            pointers: { i, j },
            view: makeView(i, j, null, false),
            explanation: `Inspect row ${j} ("${strs[j]}") at column ${i}.`,
          });

          const atEnd = i === strs[j].length;
          emit({
            marker: "check_end",
            kind: "test",
            operation: atEnd ? `Row ${j} ends at col ${i}` : `Check row ${j} length`,
            condition: `${i} == ${strs[j].length}`,
            conditionResult: atEnd,
            variables: { i, j, c, rowLen: strs[j].length },
            pointers: { i, j },
            view: makeView(i, j, null, atEnd),
            explanation: atEnd
              ? `Row ${j} ("${strs[j]}") ends at column ${i} before any character read.`
              : `Column ${i} is within row ${j} (length ${strs[j].length}).`,
            dryRun: { i, j, char: atEnd ? "END" : c, prefix: first.slice(0, i) },
          });
          if (atEnd) {
            const pref = first.slice(0, i);
            emit({
              marker: "return_prefix_end",
              kind: "finish",
              operation: `Return "${pref}"`,
              variables: { i, j, result: pref },
              pointers: { i, j },
              view: makeView(i, j, null, true),
              output: pref,
              explanation: `Row ${j} exhausted at column ${i} — return prefix "${pref}".`,
              dryRun: { i, j, char: "END", prefix: pref },
            });
            finished = true;
            break;
          }

          const ch = strs[j][i];
          emit({
            marker: "read_char",
            kind: "read",
            operation: `Read strs[${j}][${i}] = '${ch}'`,
            variables: { i, j, c, ch },
            pointers: { i, j },
            view: makeView(i, j, null, false),
            explanation: `Read '${ch}' from row ${j} at column ${i}.`,
          });

          const mismatch = ch !== c;
          emit({
            marker: "check_match",
            kind: "test",
            operation: mismatch ? `'${ch}' != '${c}'` : `'${ch}' == '${c}'`,
            condition: `'${ch}' != '${c}'`,
            conditionResult: mismatch,
            variables: { i, j, c, ch },
            pointers: { i, j },
            view: makeView(i, j, {
              leftLabel: `strs[${j}][${i}]`,
              leftValue: `'${ch}'`,
              op: mismatch ? "!=" : "==",
              rightLabel: `strs[0][${i}]`,
              rightValue: `'${c}'`,
              equal: !mismatch,
            }, false),
            explanation: mismatch
              ? `Mismatch at (${j}, ${i}): '${ch}' != '${c}'.`
              : `Match at (${j}, ${i}): '${ch}' == '${c}'.`,
            dryRun: { i, j, char: ch, prefix: first.slice(0, mismatch ? i : i + 1) },
          });
          if (mismatch) {
            const pref = first.slice(0, i);
            emit({
              marker: "return_prefix_mismatch",
              kind: "finish",
              operation: `Return "${pref}"`,
              variables: { i, j, result: pref },
              pointers: { i, j },
              view: makeView(i, j, null, false),
              output: pref,
              explanation: `Column ${i} diverged at row ${j} — return "${pref}".`,
              dryRun: { i, j, char: ch, prefix: pref },
            });
            finished = true;
            break;
          }
        }
      }

      if (!finished) {
        emit({
          marker: "return_first",
          kind: "finish",
          operation: `Return "${first}"`,
          variables: { result: first },
          view: makeView(first.length, -1, null, false),
          output: first,
          explanation: `All strings match the entire first string "${first}".`,
          dryRun: { i: first.length, j: "-", char: "done", prefix: first },
        });
      }
      break;
    }

    case 28: {
      const h = input.haystack;
      const nd = input.needle;
      const n = h.length;
      const m = nd.length;

      const makeView = (i, j, compare) => ({
        rows: [
          {
            label: "haystack",
            text: h,
            ranges:
              i >= 0 && m > 0 && i + m <= n
                ? [{ start: i, end: i + m, label: "window", color: "blue" }]
                : [],
            cursors: [
              ...(i >= 0 ? [{ index: i, label: "i", color: "purple" }] : []),
              ...(i >= 0 && j >= 0 ? [{ index: i + j, label: "i+j", color: "orange" }] : []),
            ],
          },
          {
            label: "needle",
            text: nd,
            ranges: j > 0 ? [{ start: 0, end: j, label: "matched", color: "green" }] : [],
            cursors: j >= 0 ? [{ index: j, label: "j", color: "blue" }] : [],
          },
        ],
        comparison: compare ?? null,
        outputLabel: "index",
        outputValue: "pending",
      });

      emit({
        marker: "init",
        kind: "init",
        operation: `n=${n}, m=${m}`,
        variables: { n, m },
        view: makeView(-1, -1, null),
        explanation: `Search needle (length ${m}) inside haystack (length ${n}).`,
        dryRun: { i: "-", j: "-", hChar: "-", nChar: "-", state: "init" },
      });

      if (m === 0) {
        emit({
          marker: "empty_needle",
          kind: "finish",
          operation: "Empty needle → return 0",
          variables: { n, m, result: 0 },
          view: makeView(0, 0, null),
          output: 0,
          explanation: "Empty needle matches at index 0.",
          dryRun: { i: 0, j: 0, hChar: "-", nChar: "-", state: "return 0" },
        });
        break;
      }

      let found = false;
      for (let i = 0; i <= n - m; i++) {
        emit({
          marker: "loop_i",
          kind: "test",
          operation: `Start offset i = ${i}`,
          condition: `${i} <= ${n - m}`,
          conditionResult: true,
          variables: { i, j: 0, n, m },
          pointers: { i, j: 0 },
          view: makeView(i, 0, null),
          explanation: `Align needle at haystack[${i}..${i + m}).`,
          isIterationBoundary: true,
        });

        let j = 0;
        for (;;) {
          const inRange = j < m;
          emit({
            marker: "loop_j_guard",
            kind: "test",
            operation: inRange ? `Check j=${j} < ${m}` : `j=${j} reached m=${m}`,
            condition: `${j} < ${m}`,
            conditionResult: inRange,
            variables: { i, j, m },
            pointers: { i, j },
            view: makeView(i, j, null),
            explanation: inRange
              ? `Compare offset j = ${j} (${i + j} vs ${j}).`
              : `All ${m} characters matched at offset i = ${i}.`,
          });
          if (!inRange) break;

          const hc = h[i + j];
          const nc = nd[j];
          const eq = hc === nc;
          emit({
            marker: "compare_char",
            kind: "test",
            operation: eq ? `'${hc}' == '${nc}'` : `'${hc}' != '${nc}'`,
            condition: `h[${i + j}] ('${hc}') != n[${j}] ('${nc}')`,
            conditionResult: !eq,
            variables: { i, j, hChar: hc, nChar: nc },
            pointers: { i, j },
            view: makeView(i, j, {
              leftLabel: `h[${i + j}]`,
              leftValue: `'${hc}'`,
              op: eq ? "==" : "!=",
              rightLabel: `n[${j}]`,
              rightValue: `'${nc}'`,
              equal: eq,
            }),
            explanation: eq
              ? `Characters match at h[${i + j}] and n[${j}].`
              : `Mismatch at index ${i + j}: '${hc}' != '${nc}'.`,
            dryRun: { i, j, hChar: hc, nChar: nc, state: eq ? "match" : "mismatch" },
          });

          if (!eq) {
            emit({
              marker: "mismatch",
              kind: "write",
              operation: `Break at j=${j}`,
              variables: { i, j, nextI: i + 1 },
              pointers: { i, j },
              view: makeView(i, j, null),
              explanation: `Stop offset ${i} after mismatch at ${i + j}; resume at offset ${i + 1}.`,
            });
            break;
          }

          j++;
          emit({
            marker: "advance_j",
            kind: "write",
            operation: `j → ${j}`,
            variables: { i, j },
            pointers: { i, j },
            view: makeView(i, j, null),
            explanation: `Advance needle pointer to j = ${j}.`,
          });
        }

        const isHit = j === m;
        emit({
          marker: "check_found",
          kind: "test",
          operation: `Check j=${j} == m=${m}`,
          condition: `${j} == ${m}`,
          conditionResult: isHit,
          variables: { i, j, m },
          pointers: { i, j },
          view: makeView(i, j, null),
          explanation: isHit ? `Full match found at i = ${i}.` : `Offset ${i} did not match full needle.`,
        });
        if (isHit) {
          emit({
            marker: "return_found",
            kind: "finish",
            operation: `Return ${i}`,
            variables: { i, result: i },
            pointers: { i },
            view: {
              ...makeView(i, m, null),
              outputValue: i,
            },
            output: i,
            explanation: `First occurrence of "${nd}" is at index ${i}.`,
            dryRun: { i, j, hChar: "-", nChar: "-", state: `return ${i}` },
          });
          found = true;
          break;
        }
      }

      if (!found) {
        emit({
          marker: "return_not_found",
          kind: "finish",
          operation: "Return -1",
          variables: { result: -1 },
          view: { ...makeView(-1, -1, null), outputValue: -1 },
          output: -1,
          explanation: `"${nd}" was not found in "${h}".`,
          dryRun: { i: "-", j: "-", hChar: "-", nChar: "-", state: "return -1" },
        });
      }
      break;
    }

    case 30: {
      const s = input.s;
      const words = input.words;
      const wLen = words[0].length;
      const k = words.length;
      const need = new Map();
      const res = [];

      const makeView = (offset, left, right, used, seen, status) => ({
        rows: [
          {
            label: "s",
            text: s,
            ranges:
              left >= 0 && right >= left
                ? [{ start: left, end: Math.min(s.length, right + wLen), label: `off=${offset}`, color: "blue" }]
                : [],
            cursors: [
              ...(left >= 0 ? [{ index: left, label: "L", color: "purple" }] : []),
              ...(right >= 0 ? [{ index: right, label: "R", color: "blue" }] : []),
            ],
          },
        ],
        wordList: words,
        mapTitle: "need / seen",
        mapEntries: Object.fromEntries(
          Array.from(need.keys()).map((w) => [w, `${seen ? (seen.get(w) ?? 0) : 0}/${need.get(w)}`])
        ),
        outputLabel: "res[]",
        outputValue: [...res],
        status: status ?? `used=${used}/${k}`,
      });

      emit({
        marker: "init",
        kind: "init",
        operation: `wLen=${wLen}, k=${k}`,
        variables: { wLen, k, total: wLen * k, res: [] },
        view: makeView(0, -1, -1, 0, null),
        explanation: `Each word has length ${wLen}; match ${k} words across offsets 0..${wLen - 1}.`,
        dryRun: { off: "-", right: "-", word: "-", left: "-", res: "[]" },
      });

      for (const w of words) need.set(w, (need.get(w) ?? 0) + 1);
      emit({
        marker: "count_need",
        kind: "write",
        operation: "Build need counts",
        variables: { wLen, k, need: mapToRecord(need), res: [] },
        view: makeView(0, -1, -1, 0, null),
        explanation: `Count required frequency for each word in words[].`,
      });

      for (let offset = 0; offset < wLen; offset++) {
        const seen = new Map();
        let left = offset;
        let used = 0;
        emit({
          marker: "loop_offset",
          kind: "write",
          operation: `Offset = ${offset}`,
          variables: { offset, left, used, res: [...res] },
          pointers: { offset, left },
          view: makeView(offset, left, offset, used, seen),
          explanation: `Start sliding window pass for remainder offset ${offset}.`,
          isIterationBoundary: true,
        });

        for (let right = offset; right + wLen <= s.length; right += wLen) {
          emit({
            marker: "loop_right",
            kind: "test",
            operation: `Chunk [${right}, ${right + wLen})`,
            condition: `${right + wLen} <= ${s.length}`,
            conditionResult: true,
            variables: { offset, left, right, used },
            pointers: { left, right },
            view: makeView(offset, left, right, used, seen),
            explanation: `Process word chunk at [${right}, ${right + wLen}).`,
          });

          const word = s.slice(right, right + wLen);
          emit({
            marker: "read_word",
            kind: "read",
            operation: `Read "${word}"`,
            variables: { offset, left, right, word, used },
            pointers: { left, right },
            view: makeView(offset, left, right, used, seen),
            explanation: `Slice chunk s[${right}..${right + wLen}) = "${word}".`,
          });

          const needed = need.has(word);
          emit({
            marker: "check_need",
            kind: "test",
            operation: needed ? `"${word}" in need` : `"${word}" not in need`,
            condition: `"${word}" in need`,
            conditionResult: needed,
            variables: { offset, left, right, word, used },
            pointers: { left, right },
            view: makeView(offset, left, right, used, seen),
            explanation: needed
              ? `"${word}" is required — increment window count.`
              : `"${word}" is not required — reset window after chunk.`,
          });

          if (!needed) {
            seen.clear();
            used = 0;
            left = right + wLen;
            emit({
              marker: "reset_window",
              kind: "write",
              operation: `Reset left → ${left}`,
              variables: { offset, left, right, used: 0 },
              pointers: { left, right },
              view: makeView(offset, left, right, 0, seen),
              explanation: `Clear seen map and jump left past unknown word to ${left}.`,
              dryRun: { off: offset, right, word, left, res: JSON.stringify(res) },
            });
          } else {
            seen.set(word, (seen.get(word) ?? 0) + 1);
            used++;
            emit({
              marker: "inc_seen",
              kind: "write",
              operation: `seen["${word}"]=${seen.get(word)}`,
              variables: { offset, left, right, word, used },
              pointers: { left, right },
              view: makeView(offset, left, right, used, seen),
              explanation: `Increment count of "${word}" to ${seen.get(word)} (used ${used}/${k}).`,
            });

            for (;;) {
              const excess = seen.get(word) > need.get(word);
              emit({
                marker: "shrink_guard",
                kind: "test",
                operation: excess ? `"${word}" excess` : `"${word}" within limit`,
                condition: `${seen.get(word)} > ${need.get(word)}`,
                conditionResult: excess,
                variables: { offset, left, right, word, used },
                pointers: { left, right },
                view: makeView(offset, left, right, used, seen),
                explanation: excess
                  ? `"${word}" count ${seen.get(word)} exceeds need ${need.get(word)} — shrink left.`
                  : `"${word}" count is within required limit.`,
              });
              if (!excess) break;

              const lw = s.slice(left, left + wLen);
              seen.set(lw, seen.get(lw) - 1);
              used--;
              left += wLen;
              emit({
                marker: "shrink_word",
                kind: "write",
                operation: `Drop "${lw}", left → ${left}`,
                variables: { offset, left, right, dropped: lw, used },
                pointers: { left, right },
                view: makeView(offset, left, right, used, seen),
                explanation: `Remove leftmost word "${lw}" and advance left to ${left}.`,
              });
            }

            const full = used === k;
            emit({
              marker: "check_full",
              kind: "test",
              operation: full ? `used=${used} == k=${k}` : `used=${used} < k=${k}`,
              condition: `${used} == ${k}`,
              conditionResult: full,
              variables: { offset, left, right, used, k },
              pointers: { left, right },
              view: makeView(offset, left, right, used, seen),
              explanation: full
                ? `Window [${left}, ${right + wLen}) uses all ${k} words — record start ${left}.`
                : `Window has ${used}/${k} words so far.`,
              dryRun: { off: offset, right, word, left, res: JSON.stringify(res) },
            });

            if (full) {
              res.push(left);
              emit({
                marker: "save_start",
                kind: "output",
                operation: `res.add(${left})`,
                variables: { offset, left, right, used, res: [...res] },
                pointers: { left, right },
                view: makeView(offset, left, right, used, seen, `Saved start index ${left}`),
                explanation: `Saved valid starting index ${left} (discovery order: [${res.join(", ")}]).`,
                dryRun: { off: offset, right, word, left, res: JSON.stringify(res) },
              });
            }
          }
        }
      }

      emit({
        marker: "return_res",
        kind: "finish",
        operation: `Return [${res.join(", ")}]`,
        variables: { result: [...res] },
        view: makeView(wLen, -1, -1, 0, null),
        output: [...res],
        explanation: `Finished all offsets — discovered start indices: [${res.join(", ")}].`,
        dryRun: { off: "end", right: "-", word: "-", left: "-", res: JSON.stringify(res) },
      });
      break;
    }

    case 49: {
      const strs = input.strs;
      const groups = new Map();

      const makeView = (idx, key, status) => ({
        rows: [],
        wordList: strs,
        activeWordIdx: idx,
        mapTitle: "groups",
        mapEntries: Object.fromEntries(
          Array.from(groups.entries()).map(([k, list]) => [k === "" ? '""' : k, `[${list.map((x) => (x === "" ? '""' : x)).join(", ")}]`])
        ),
        outputLabel: "groups",
        outputValue: Array.from(groups.values()),
        status: status ?? (key !== undefined ? `key = ${JSON.stringify(key)}` : null),
      });

      emit({
        marker: "init",
        kind: "init",
        operation: "Init empty groups map",
        variables: { count: strs.length, groupCount: 0 },
        view: makeView(-1, undefined, "Ready to group anagrams"),
        explanation: "Initialize an empty map keyed by sorted character signature.",
        dryRun: { i: "-", word: "-", key: "-", buckets: 0 },
      });

      for (let i = 0; i < strs.length; i++) {
        const w = strs[i];
        emit({
          marker: "loop_word",
          kind: "read",
          operation: `Word [${i}] = ${JSON.stringify(w)}`,
          variables: { i, w, groupCount: groups.size },
          pointers: { i },
          view: makeView(i, undefined),
          explanation: `Inspect word ${i}: ${JSON.stringify(w)}.`,
          isIterationBoundary: true,
        });

        const key = Array.from(w).sort().join("");
        emit({
          marker: "sort_word",
          kind: "write",
          operation: `sort(${JSON.stringify(w)}) → ${JSON.stringify(key)}`,
          variables: { i, w, key, groupCount: groups.size },
          pointers: { i },
          view: makeView(i, key),
          explanation: `Sort a copy of ${JSON.stringify(w)} to produce canonical key ${JSON.stringify(key)}.`,
        });

        const exists = groups.has(key);
        emit({
          marker: "check_bucket",
          kind: "test",
          operation: exists ? `Key ${JSON.stringify(key)} exists` : `Key ${JSON.stringify(key)} missing`,
          condition: `${JSON.stringify(key)} in groups`,
          conditionResult: exists,
          variables: { i, w, key, exists },
          pointers: { i },
          view: makeView(i, key),
          explanation: exists
            ? `Bucket for ${JSON.stringify(key)} already exists.`
            : `Create new bucket for key ${JSON.stringify(key)}.`,
        });

        if (!exists) {
          groups.set(key, []);
          emit({
            marker: "create_bucket",
            kind: "write",
            operation: `groups[${JSON.stringify(key)}] = []`,
            variables: { i, w, key, groupCount: groups.size },
            pointers: { i },
            view: makeView(i, key),
            explanation: `Initialize empty list under key ${JSON.stringify(key)}.`,
          });
        }

        groups.get(key).push(w);
        emit({
          marker: "append_word",
          kind: "output",
          operation: `Append ${JSON.stringify(w)} to ${JSON.stringify(key)}`,
          variables: { i, w, key, bucketSize: groups.get(key).length, groupCount: groups.size },
          pointers: { i },
          view: makeView(i, key, `Appended ${JSON.stringify(w)} (bucket size ${groups.get(key).length})`),
          explanation: `Append ${JSON.stringify(w)} to bucket ${JSON.stringify(key)} — duplicates and empty keys are preserved.`,
          dryRun: { i, word: JSON.stringify(w), key: JSON.stringify(key), buckets: groups.size },
        });
      }

      const result = Array.from(groups.values());
      emit({
        marker: "return_groups",
        kind: "finish",
        operation: `Return ${result.length} group(s)`,
        variables: { result, groupCount: result.length },
        view: makeView(-1, undefined, `Returned ${result.length} anagram group(s)`),
        output: result,
        explanation: `Return all ${result.length} grouped bucket(s).`,
        dryRun: { i: "end", word: "-", key: "-", buckets: result.length },
      });
      break;
    }

    case 76: {
      const s = input.s;
      const t = input.t;
      const need = new Map();
      const win = new Map();

      const makeView = (l, r, formed, required, bestL, bestLen, compare) => ({
        rows: [
          {
            label: "s",
            text: s,
            ranges: [
              ...(r >= 0 && r < s.length && l <= r
                ? [{ start: l, end: r + 1, label: "win", color: "blue" }]
                : []),
              ...(bestLen < Infinity
                ? [{ start: bestL, end: bestL + bestLen, label: "best", color: "green" }]
                : []),
            ],
            cursors: [
              { index: l, label: "l", color: "purple" },
              ...(r >= 0 ? [{ index: r, label: "r", color: "blue" }] : []),
            ],
          },
          {
            label: "t",
            text: t,
            ranges: [],
            cursors: [],
          },
        ],
        comparison: compare ?? null,
        mapTitle: "win / need",
        mapEntries: Object.fromEntries(
          Array.from(new Set([...need.keys(), ...win.keys()])).map((ch) => [
            ch,
            `${win.get(ch) ?? 0}/${need.get(ch) ?? 0}`,
          ])
        ),
        outputLabel: "best",
        outputValue: bestLen < Infinity ? s.slice(bestL, bestL + bestLen) : "",
        outputSub: bestLen < Infinity ? `[${bestL}, ${bestL + bestLen}) len=${bestLen}` : "none yet",
        status: `formed = ${formed}/${required}`,
      });

      if (t.length === 0) {
        emit({
          marker: "empty_t",
          kind: "finish",
          operation: 'Empty t → return ""',
          variables: { result: "" },
          view: makeView(0, -1, 0, 0, 0, Infinity, null),
          output: "",
          explanation: 'Target t is empty — return "".',
          dryRun: { l: 0, r: "-", formed: "0/0", best: '""' },
        });
        break;
      }

      for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
      const required = need.size;
      let l = 0;
      let formed = 0;
      let bestLen = Infinity;
      let bestL = 0;

      emit({
        marker: "init",
        kind: "init",
        operation: `need ready (required=${required})`,
        variables: { l, r: -1, formed, required, bestLen: "∞" },
        pointers: { l },
        view: makeView(l, -1, formed, required, bestL, bestLen, null),
        explanation: `Count ${t.length} char(s) in t: ${required} distinct character(s) must meet their required count.`,
        dryRun: { l, r: "-", formed: `0/${required}`, best: "-" },
      });

      for (let r = 0; r < s.length; r++) {
        emit({
          marker: "loop_r",
          kind: "test",
          operation: `r=${r} < ${s.length}`,
          condition: `${r} < ${s.length}`,
          conditionResult: true,
          variables: { l, r, formed, required },
          pointers: { l, r },
          view: makeView(l, r, formed, required, bestL, bestLen, null),
          explanation: `Expand right boundary to r = ${r}.`,
          isIterationBoundary: true,
        });

        const c = s[r];
        emit({
          marker: "read_r",
          kind: "read",
          operation: `Read s[${r}] = '${c}'`,
          variables: { l, r, c, formed, required },
          pointers: { l, r },
          view: makeView(l, r, formed, required, bestL, bestLen, null),
          explanation: `Read incoming character '${c}' at index ${r}.`,
        });

        win.set(c, (win.get(c) ?? 0) + 1);
        emit({
          marker: "inc_win",
          kind: "write",
          operation: `win['${c}'] = ${win.get(c)}`,
          variables: { l, r, c, count: win.get(c), formed, required },
          pointers: { l, r },
          view: makeView(l, r, formed, required, bestL, bestLen, null),
          explanation: `Increment window count for '${c}' to ${win.get(c)}.`,
        });

        const met = need.has(c) && win.get(c) === need.get(c);
        emit({
          marker: "check_formed_inc",
          kind: "test",
          operation: met ? `'${c}' met required count` : `Check '${c}' satisfied`,
          condition: need.has(c)
            ? `win['${c}'] (${win.get(c)}) == need['${c}'] (${need.get(c)})`
            : `'${c}' in need`,
          conditionResult: met,
          variables: { l, r, c, formed, required },
          pointers: { l, r },
          view: makeView(l, r, formed, required, bestL, bestLen, null),
          explanation: met
            ? `'${c}' now meets its exact required count ${need.get(c)}.`
            : `'${c}' did not newly satisfy a required count.`,
        });

        if (met) {
          formed++;
          emit({
            marker: "inc_formed",
            kind: "write",
            operation: `formed → ${formed}/${required}`,
            variables: { l, r, formed, required },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: `Increment formed to ${formed}/${required}.`,
          });
        }

        for (;;) {
          const valid = formed === required;
          emit({
            marker: "shrink_guard",
            kind: "test",
            operation: valid ? "Window valid — shrink" : `formed=${formed} < ${required}`,
            condition: `${formed} == ${required}`,
            conditionResult: valid,
            variables: { l, r, formed, required },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: valid
              ? `All ${required} distinct chars satisfied — try shrinking from l = ${l}.`
              : `Window is missing required chars — stop shrinking.`,
          });
          if (!valid) break;

          const curLen = r - l + 1;
          const isBest = curLen < bestLen;
          emit({
            marker: "check_best",
            kind: "test",
            operation: isBest ? `New best len ${curLen}` : `len=${curLen} >= best=${bestLen}`,
            condition: `${curLen} < ${bestLen === Infinity ? "∞" : bestLen}`,
            conditionResult: isBest,
            variables: { l, r, curLen, bestLen: bestLen === Infinity ? "∞" : bestLen },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: isBest
              ? `Window "${s.slice(l, r + 1)}" is shorter than previous best.`
              : `Window "${s.slice(l, r + 1)}" is not shorter.`,
          });

          if (isBest) {
            bestLen = curLen;
            bestL = l;
            emit({
              marker: "update_best",
              kind: "output",
              operation: `Save "${s.slice(bestL, bestL + bestLen)}"`,
              variables: { l, r, bestL, bestLen, best: s.slice(bestL, bestL + bestLen) },
              pointers: { l, r },
              view: makeView(l, r, formed, required, bestL, bestLen, null),
              explanation: `Saved best window "${s.slice(bestL, bestL + bestLen)}" spanning [${bestL}, ${bestL + bestLen}).`,
              dryRun: { l, r, formed: `${formed}/${required}`, best: s.slice(bestL, bestL + bestLen) },
            });
          }

          const left = s[l];
          emit({
            marker: "read_l",
            kind: "read",
            operation: `Read s[${l}] = '${left}'`,
            variables: { l, r, left, formed, required },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: `Read outgoing character '${left}' at left index ${l}.`,
          });

          win.set(left, win.get(left) - 1);
          emit({
            marker: "dec_win",
            kind: "write",
            operation: `win['${left}'] = ${win.get(left)}`,
            variables: { l, r, left, count: win.get(left), formed, required },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: `Decrement window count for '${left}' to ${win.get(left)}.`,
          });

          const lost = need.has(left) && win.get(left) < need.get(left);
          emit({
            marker: "check_formed_dec",
            kind: "test",
            operation: lost ? `Lost required '${left}'` : `'${left}' still covered`,
            condition: need.has(left)
              ? `win['${left}'] (${win.get(left)}) < need['${left}'] (${need.get(left)})`
              : `'${left}' in need`,
            conditionResult: lost,
            variables: { l, r, left, formed, required },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: lost
              ? `Dropping '${left}' breaks its required count ${need.get(left)}.`
              : `Window still satisfies '${left}'.`,
          });

          if (lost) {
            formed--;
            emit({
              marker: "dec_formed",
              kind: "write",
              operation: `formed → ${formed}/${required}`,
              variables: { l, r, formed, required },
              pointers: { l, r },
              view: makeView(l, r, formed, required, bestL, bestLen, null),
              explanation: `Decrement formed to ${formed}/${required}.`,
            });
          }

          l++;
          emit({
            marker: "inc_l",
            kind: "write",
            operation: `l → ${l}`,
            variables: { l, r, formed, required },
            pointers: { l, r },
            view: makeView(l, r, formed, required, bestL, bestLen, null),
            explanation: `Advance left boundary l to ${l}.`,
          });
        }
      }

      const ans = bestLen === Infinity ? "" : s.slice(bestL, bestL + bestLen);
      emit({
        marker: "return_ans",
        kind: "finish",
        operation: `Return "${ans}"`,
        variables: { result: ans, bestLen: bestLen === Infinity ? "∞" : bestLen },
        view: makeView(l, s.length, formed, required, bestL, bestLen, null),
        output: ans,
        explanation: ans ? `Minimum window substring is "${ans}".` : `No valid window found — return "".`,
        dryRun: { l, r: s.length, formed: `${formed}/${required}`, best: ans || '""' },
      });
      break;
    }

    case 125: {
      const s = input.s;
      let l = 0;
      let r = s.length - 1;

      const makeView = (compare, status) => ({
        rows: [
          {
            label: "s",
            text: s,
            ranges: l <= r && l >= 0 && r < s.length ? [{ start: l, end: r + 1, label: "check", color: "blue" }] : [],
            cursors: [
              { index: l, label: "l", color: "purple" },
              { index: r, label: "r", color: "blue" },
            ],
          },
        ],
        comparison: compare ?? null,
        outputLabel: "palindrome",
        outputValue: "checking",
        status: status ?? null,
      });

      emit({
        marker: "init",
        kind: "init",
        operation: `Init l=0, r=${r}`,
        variables: { l, r, n: s.length },
        pointers: { l, r },
        view: makeView(null),
        explanation: `Start two pointers at original ends l = ${l} and r = ${r}.`,
        dryRun: { l, r, left: s[l] ?? "-", right: s[r] ?? "-", action: "init" },
      });

      let mismatch = false;
      for (;;) {
        const cont = l < r;
        emit({
          marker: "outer_guard",
          kind: "test",
          operation: cont ? `l=${l} < r=${r}` : `l=${l} >= r=${r} (done)`,
          condition: `${l} < ${r}`,
          conditionResult: cont,
          variables: { l, r },
          pointers: { l, r },
          view: makeView(null),
          explanation: cont ? "Pointers have not crossed — continue check." : "All pairs checked without mismatch.",
        });
        if (!cont) break;

        for (;;) {
          const skip = l < r && !isAsciiAlnum(s[l]);
          emit({
            marker: "skip_l_guard",
            kind: "test",
            operation: skip ? `Skip non-alnum s[${l}]` : `Left ready at l=${l}`,
            condition: l < r ? `!alnum(s[${l}]='${s[l]}')` : `l < r`,
            conditionResult: skip,
            variables: { l, r, ch: s[l] ?? "" },
            pointers: { l, r },
            view: makeView(null),
            explanation: skip
              ? `s[${l}] = '${s[l]}' is punctuation/space — skip forward.`
              : `Stop left skip loop at index ${l}.`,
          });
          if (!skip) break;
          l++;
          emit({
            marker: "skip_l",
            kind: "write",
            operation: `l → ${l}`,
            variables: { l, r },
            pointers: { l, r },
            view: makeView(null),
            explanation: `Move left pointer to ${l}.`,
          });
        }

        for (;;) {
          const skip = l < r && !isAsciiAlnum(s[r]);
          emit({
            marker: "skip_r_guard",
            kind: "test",
            operation: skip ? `Skip non-alnum s[${r}]` : `Right ready at r=${r}`,
            condition: l < r ? `!alnum(s[${r}]='${s[r]}')` : `l < r`,
            conditionResult: skip,
            variables: { l, r, ch: s[r] ?? "" },
            pointers: { l, r },
            view: makeView(null),
            explanation: skip
              ? `s[${r}] = '${s[r]}' is punctuation/space — skip backward.`
              : `Stop right skip loop at index ${r}.`,
          });
          if (!skip) break;
          r--;
          emit({
            marker: "skip_r",
            kind: "write",
            operation: `r → ${r}`,
            variables: { l, r },
            pointers: { l, r },
            view: makeView(null),
            explanation: `Move right pointer to ${r}.`,
          });
        }

        const cl = s[l].toLowerCase();
        const cr = s[r].toLowerCase();
        const diff = cl !== cr;
        emit({
          marker: "compare_pair",
          kind: "test",
          operation: diff ? `'${cl}' != '${cr}'` : `'${cl}' == '${cr}'`,
          condition: `lower(s[${l}]) != lower(s[${r}])`,
          conditionResult: diff,
          variables: { l, r, cl, cr },
          pointers: { l, r },
          view: makeView({
            leftLabel: `s[${l}]`,
            leftValue: `'${s[l]}'→'${cl}'`,
            op: diff ? "!=" : "==",
            rightLabel: `s[${r}]`,
            rightValue: `'${s[r]}'→'${cr}'`,
            equal: !diff,
          }),
          explanation: diff
            ? `Normalized characters '${cl}' and '${cr}' do not match.`
            : `Normalized characters match: '${cl}' == '${cr}'.`,
          isIterationBoundary: true,
          dryRun: { l, r, left: cl, right: cr, action: diff ? "false" : "match" },
        });

        if (diff) {
          emit({
            marker: "return_false",
            kind: "finish",
            operation: "Return false",
            variables: { l, r, result: false },
            pointers: { l, r },
            view: { ...makeView(null), outputValue: false },
            output: false,
            explanation: `Mismatch between original positions ${l} and ${r} — not a palindrome.`,
            dryRun: { l, r, left: cl, right: cr, action: "return false" },
          });
          mismatch = true;
          break;
        }

        l++;
        r--;
        emit({
          marker: "advance_pair",
          kind: "write",
          operation: `l=${l}, r=${r}`,
          variables: { l, r },
          pointers: { l, r },
          view: makeView(null),
          explanation: `Move inward to l = ${l}, r = ${r}.`,
        });
      }

      if (!mismatch) {
        emit({
          marker: "return_true",
          kind: "finish",
          operation: "Return true",
          variables: { l, r, result: true },
          pointers: { l, r },
          view: { ...makeView(null), outputValue: true },
          output: true,
          explanation: "All mirrored ASCII alphanumeric characters matched — return true.",
          dryRun: { l, r, left: "-", right: "-", action: "return true" },
        });
      }
      break;
    }

    case 151: {
      const s = input.s;
      const trimmed = s.trim();
      const words = trimmed === "" ? [] : trimmed.split(/\s+/);
      const parts = [];

      const makeView = (wordIdx, status) => ({
        rows: [{ label: "s", text: s, ranges: [], cursors: [] }],
        wordList: words,
        activeWordIdx: wordIdx,
        outputLabel: "parts / out",
        outputValue: parts.join(""),
        outputSub: `tokens: [${parts.map((p) => (p === " " ? '"␣"' : JSON.stringify(p))).join(", ")}]`,
        status: status ?? null,
      });

      emit({
        marker: "split_words",
        kind: "write",
        operation: `split() → ${words.length} word(s)`,
        variables: { words: [...words], wordCount: words.length },
        view: makeView(-1, `Extracted ${words.length} word token(s) in one library call`),
        explanation: `Trim and split input on whitespace runs into [${words.map((w) => JSON.stringify(w)).join(", ")}].`,
        dryRun: { i: "-", token: "-", out: '""' },
      });

      emit({
        marker: "init",
        kind: "init",
        operation: "Init empty builder",
        variables: { words: [...words], out: "" },
        view: makeView(-1),
        explanation: "Create empty output buffer for reversed words.",
      });

      for (let i = words.length - 1; i >= 0; i--) {
        emit({
          marker: "loop_word",
          kind: "test",
          operation: `i=${i} >= 0`,
          condition: `${i} >= 0`,
          conditionResult: true,
          variables: { i, word: words[i] },
          pointers: { i },
          view: makeView(i),
          explanation: `Select reversed word index i = ${i} ("${words[i]}").`,
          isIterationBoundary: true,
        });

        parts.push(words[i]);
        emit({
          marker: "append_word",
          kind: "output",
          operation: `Append "${words[i]}"`,
          variables: { i, word: words[i], out: parts.join("") },
          pointers: { i },
          view: makeView(i, `Wrote word "${words[i]}"`),
          explanation: `Append word "${words[i]}" to output builder.`,
          dryRun: { i, token: JSON.stringify(words[i]), out: JSON.stringify(parts.join("")) },
        });

        const needSep = i > 0;
        emit({
          marker: "check_sep",
          kind: "test",
          operation: needSep ? `Need separator (i=${i} > 0)` : `Last word (i=0)`,
          condition: `${i} > 0`,
          conditionResult: needSep,
          variables: { i, needSep },
          pointers: { i },
          view: makeView(i),
          explanation: needSep ? "More words follow — write a single space separator." : "No trailing separator after the last word.",
        });

        if (needSep) {
          parts.push(" ");
          emit({
            marker: "append_sep",
            kind: "output",
            operation: 'Append " "',
            variables: { i, sep: " ", out: parts.join("") },
            pointers: { i },
            view: makeView(i, 'Wrote separator "␣"'),
            explanation: 'Append a single space separator as its own operation.',
            dryRun: { i, token: '"␣"', out: JSON.stringify(parts.join("")) },
          });
        }
      }

      const ans = parts.join("");
      emit({
        marker: "return_joined",
        kind: "finish",
        operation: `Return ${JSON.stringify(ans)}`,
        variables: { result: ans },
        view: makeView(-1, "Completed reversed string"),
        output: ans,
        explanation: `Final reversed string is ${JSON.stringify(ans)}.`,
        dryRun: { i: "end", token: "-", out: JSON.stringify(ans) },
      });
      break;
    }

    case 392: {
      const s = input.s;
      const t = input.t;
      let i = 0;
      let j = 0;
      const matchedPositions = [];

      const makeView = (compare) => ({
        rows: [
          {
            label: "s",
            text: s,
            ranges: i > 0 ? [{ start: 0, end: i, label: "done", color: "green" }] : [],
            cursors: [{ index: i, label: "i", color: "purple" }],
          },
          {
            label: "t",
            text: t,
            ranges: [],
            cursors: [{ index: j, label: "j", color: "blue" }],
            matchedIndices: [...matchedPositions],
          },
        ],
        matchedPositions: [...matchedPositions],
        comparison: compare ?? null,
        outputLabel: "subsequence",
        outputValue: "checking",
        status: `matched ${matchedPositions.length}/${s.length} at t[${matchedPositions.join(", ")}]`,
      });

      emit({
        marker: "init",
        kind: "init",
        operation: "Init i=0, j=0",
        variables: { i, j, matched: 0 },
        pointers: { i, j },
        view: makeView(null),
        explanation: `Match characters of "${s}" in order inside "${t}".`,
        dryRun: { i, j, "s[i]": s[i] ?? "-", "t[j]": t[j] ?? "-", matched: "[]" },
      });

      for (;;) {
        const cont = i < s.length && j < t.length;
        emit({
          marker: "loop_guard",
          kind: "test",
          operation: cont ? `i=${i}<${s.length} && j=${j}<${t.length}` : "Loop ended",
          condition: `${i} < ${s.length} && ${j} < ${t.length}`,
          conditionResult: cont,
          variables: { i, j, matchedPositions: [...matchedPositions] },
          pointers: { i, j },
          view: makeView(null),
          explanation: cont ? "Both pointers remain inside bounds." : "Reached end of s or t.",
        });
        if (!cont) break;

        const eq = s[i] === t[j];
        emit({
          marker: "compare_char",
          kind: "test",
          operation: eq ? `'${s[i]}' == '${t[j]}'` : `'${s[i]}' != '${t[j]}'`,
          condition: `s[${i}] ('${s[i]}') == t[${j}] ('${t[j]}')`,
          conditionResult: eq,
          variables: { i, j, sChar: s[i], tChar: t[j], matchedPositions: [...matchedPositions] },
          pointers: { i, j },
          view: makeView({
            leftLabel: `s[${i}]`,
            leftValue: `'${s[i]}'`,
            op: eq ? "==" : "!=",
            rightLabel: `t[${j}]`,
            rightValue: `'${t[j]}'`,
            equal: eq,
          }),
          explanation: eq
            ? `Match '${s[i]}' at t[${j}] — advance both i and j.`
            : `'${t[j]}' != '${s[i]}' — leave a gap and advance only j.`,
          isIterationBoundary: true,
          dryRun: { i, j, "s[i]": s[i], "t[j]": t[j], matched: JSON.stringify(matchedPositions) },
        });

        if (eq) {
          matchedPositions.push(j);
          i++;
          emit({
            marker: "advance_i",
            kind: "write",
            operation: `Match t[${j}] → i=${i}`,
            variables: { i, j, matchedPositions: [...matchedPositions] },
            pointers: { i, j },
            view: makeView(null),
            explanation: `Selected t[${j}] ('${t[j]}') and advanced i to ${i}.`,
          });
        }

        j++;
        emit({
          marker: "advance_j",
          kind: "write",
          operation: `j → ${j}`,
          variables: { i, j, matchedPositions: [...matchedPositions] },
          pointers: { i, j },
          view: makeView(null),
          explanation: `Advance t pointer to j = ${j}.`,
        });
      }

      const ok = i === s.length;
      emit({
        marker: "return_result",
        kind: "finish",
        operation: `Return ${ok}`,
        variables: { i, j, matchedPositions: [...matchedPositions], result: ok },
        pointers: { i, j },
        view: { ...makeView(null), outputValue: ok },
        output: ok,
        explanation: ok
          ? `Matched all ${s.length} chars at positions [${matchedPositions.join(", ")}] — return true.`
          : `Matched only ${i}/${s.length} chars — return false.`,
        dryRun: { i, j, "s[i]": "-", "t[j]": "-", matched: JSON.stringify(matchedPositions) },
      });
      break;
    }

    default:
      throw new Error(`Unsupported string trace problem: #${id}`);
  }

  return events;
}

/** Independent oracle implementations (never reads expectedOutput). */
export function runStringOracle(id, input) {
  switch (id) {
    case 3: {
      const s = input.s;
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        const seen = new Set();
        for (let j = i; j < s.length; j++) {
          if (seen.has(s[j])) break;
          seen.add(s[j]);
          if (j - i + 1 > best) best = j - i + 1;
        }
      }
      return best;
    }
    case 5: {
      const s = input.s;
      let best = s[0] ?? "";
      for (let i = 0; i < s.length; i++) {
        for (let j = i + best.length; j < s.length; j++) {
          let ok = true;
          for (let a = i, b = j; a < b; a++, b--) {
            if (s[a] !== s[b]) { ok = false; break; }
          }
          if (ok && j - i + 1 > best.length) best = s.slice(i, j + 1);
        }
      }
      return best;
    }
    case 14: {
      const strs = input.strs;
      if (strs.length === 0) return "";
      let p = strs[0];
      for (const w of strs.slice(1)) {
        while (!w.startsWith(p)) p = p.slice(0, -1);
      }
      return p;
    }
    case 28:
      return input.haystack.indexOf(input.needle);
    case 30: {
      const s = input.s;
      const words = input.words;
      if (words.length === 0) return [];
      const wLen = words[0].length;
      const total = wLen * words.length;
      const sortedTarget = [...words].sort().join("\0");
      const out = [];
      for (let i = 0; i + total <= s.length; i++) {
        const chunks = [];
        for (let j = 0; j < words.length; j++) {
          chunks.push(s.slice(i + j * wLen, i + (j + 1) * wLen));
        }
        if (chunks.sort().join("\0") === sortedTarget) out.push(i);
      }
      return out;
    }
    case 49: {
      const m = new Map();
      for (const w of input.strs) {
        const k = Array.from(w).sort().join("");
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(w);
      }
      return Array.from(m.values());
    }
    case 76: {
      const { s, t } = input;
      if (!t) return "";
      const need = {};
      for (const c of t) need[c] = (need[c] ?? 0) + 1;
      let best = null;
      for (let i = 0; i < s.length; i++) {
        const cnt = {};
        for (let j = i; j < s.length; j++) {
          cnt[s[j]] = (cnt[s[j]] ?? 0) + 1;
          let ok = true;
          for (const [k, v] of Object.entries(need)) {
            if ((cnt[k] ?? 0) < v) { ok = false; break; }
          }
          if (ok && (best === null || j - i + 1 < best.length)) {
            best = s.slice(i, j + 1);
            break;
          }
        }
      }
      return best ?? "";
    }
    case 125: {
      const clean = Array.from(input.s).filter(isAsciiAlnum).map((c) => c.toLowerCase()).join("");
      return clean === Array.from(clean).reverse().join("");
    }
    case 151: {
      const trimmed = input.s.trim();
      return trimmed ? trimmed.split(/\s+/).reverse().join(" ") : "";
    }
    case 392: {
      let i = 0;
      for (const ch of input.t) {
        if (i < input.s.length && ch === input.s[i]) i++;
      }
      return i === input.s.length;
    }
    default:
      throw new Error(`No oracle for #${id}`);
  }
}
