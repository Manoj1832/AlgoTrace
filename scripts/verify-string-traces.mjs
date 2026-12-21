#!/usr/bin/env node
/**
 * Verifies all 10 instrumented string problem traces against:
 *   1. Independent JS oracle (never reads expectedOutput)
 *   2. Native Python 3 instrumented solution (ordered markers + result)
 *   3. Native Java (javac + java) instrumented solution (ordered markers + result)
 *   4. Source anchor bounds inside STRING_SOLUTIONS[id].java / .python
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  runStringOracle,
} from "../src/engine/simulation/stringPrograms.mjs";

const CASES = [
  { id: 3, name: "abba", input: { s: "abba" } },
  { id: 3, name: "abcabcbb", input: { s: "abcabcbb" } },
  { id: 3, name: "empty", input: { s: "" } },
  { id: 5, name: "cbbd", input: { s: "cbbd" } },
  { id: 5, name: "babad", input: { s: "babad" } },
  { id: 5, name: "single", input: { s: "x" } },
  { id: 14, name: "row-end", input: { strs: ["flower", "flow", "fl"] } },
  { id: 14, name: "mismatch", input: { strs: ["flower", "flow", "flight"] } },
  { id: 14, name: "none", input: { strs: ["dog", "racecar", "car"] } },
  { id: 28, name: "aaab/aab", input: { haystack: "aaab", needle: "aab" } },
  { id: 28, name: "missing", input: { haystack: "leetcode", needle: "leeto" } },
  { id: 28, name: "empty-needle", input: { haystack: "abc", needle: "" } },
  { id: 30, name: "overlap-021", input: { s: "aaaaaa", words: ["aa", "aa"] } },
  { id: 30, name: "two-matches", input: { s: "barfoothefoobarman", words: ["foo", "bar"] } },
  { id: 30, name: "none", input: { s: "wordgoodstudent", words: ["word", "good", "best"] } },
  { id: 49, name: "empty+dup", input: { strs: ["", "eat", "tea", "eat"] } },
  { id: 49, name: "standard", input: { strs: ["eat", "tea", "tan", "ate", "nat", "bat"] } },
  { id: 49, name: "empty-arr", input: { strs: [] } },
  { id: 76, name: "AAABBC/AABC", input: { s: "AAABBC", t: "AABC" } },
  { id: 76, name: "classic", input: { s: "ADOBECODEBANC", t: "ABC" } },
  { id: 76, name: "empty-t", input: { s: "abc", t: "" } },
  { id: 76, name: "impossible", input: { s: "a", t: "aa" } },
  { id: 125, name: "A, a", input: { s: "A, a" } },
  { id: 125, name: "panama", input: { s: "A man, a plan, a canal: Panama" } },
  { id: 125, name: "mismatch", input: { s: "race a car" } },
  { id: 125, name: "punct-only", input: { s: " ,. " } },
  { id: 151, name: "extra-spaces", input: { s: "  a   b " } },
  { id: 151, name: "sky", input: { s: "the sky is blue" } },
  { id: 151, name: "blank", input: { s: "   " } },
  { id: 392, name: "gaps", input: { s: "abc", t: "ahbgdc" } },
  { id: 392, name: "false", input: { s: "axc", t: "ahbgdc" } },
  { id: 392, name: "empty-s", input: { s: "", t: "abc" } },
];

const PYTHON_DRIVER = String.raw`
import json, sys

data = json.loads(sys.argv[1])
pid = data["id"]
inp = data["input"]
markers = []
def m(name):
    markers.append(name)

if pid == 3:
    s = inp["s"]
    last = {}
    l = best = 0
    m("init")
    for r in range(len(s)):
        m("loop_r")
        c = s[r]; m("read_c")
        move = (c in last and last[c] + 1 > l)
        m("check_dup")
        if move:
            l = last[c] + 1; m("update_l")
        last[c] = r; m("put_last")
        better = (r - l + 1 > best)
        m("check_best")
        if better:
            best = r - l + 1; m("update_best")
    m("return_best")
    res = best

elif pid == 5:
    s = inp["s"]
    def expand(l, r, kind):
        m("call_expand_odd" if kind == "odd" else "call_expand_even")
        while True:
            ok = l >= 0 and r < len(s) and s[l] == s[r]
            m("expand_guard")
            if not ok:
                break
            l -= 1; r += 1; m("expand_advance")
        m("return_expand")
        return r - l - 1
    best_l = best_len = 0
    m("init")
    for i in range(len(s)):
        m("loop_i")
        odd = expand(i, i, "odd")
        m("check_best_odd")
        if odd > best_len:
            best_len = odd
            best_l = i - (odd - 1) // 2
            m("update_best_odd")
        even = expand(i, i + 1, "even")
        m("check_best_even")
        if even > best_len:
            best_len = even
            best_l = i - (even - 1) // 2
            m("update_best_even")
    m("return_best")
    res = s[best_l:best_l + best_len]

elif pid == 14:
    strs = inp["strs"]
    first = strs[0]; m("init")
    done = False
    for i in range(len(first)):
        m("loop_col")
        c = first[i]; m("read_target")
        for j in range(1, len(strs)):
            m("loop_row")
            at_end = (i == len(strs[j])); m("check_end")
            if at_end:
                m("return_prefix_end"); res = first[:i]; done = True; break
            ch = strs[j][i]; m("read_char")
            mm = (ch != c); m("check_match")
            if mm:
                m("return_prefix_mismatch"); res = first[:i]; done = True; break
        if done:
            break
    if not done:
        m("return_first"); res = first

elif pid == 28:
    h, nd = inp["haystack"], inp["needle"]
    n, mm = len(h), len(nd); m("init")
    if mm == 0:
        m("empty_needle"); res = 0
    else:
        found = False
        for i in range(n - mm + 1):
            m("loop_i")
            j = 0
            while True:
                ok = j < mm; m("loop_j_guard")
                if not ok:
                    break
                eq = h[i + j] == nd[j]; m("compare_char")
                if not eq:
                    m("mismatch"); break
                j += 1; m("advance_j")
            hit = (j == mm); m("check_found")
            if hit:
                m("return_found"); res = i; found = True; break
        if not found:
            m("return_not_found"); res = -1

elif pid == 30:
    s, words = inp["s"], inp["words"]
    res = []
    w_len, k = len(words[0]), len(words); m("init")
    need = {}
    for w in words:
        need[w] = need.get(w, 0) + 1
    m("count_need")
    for offset in range(w_len):
        seen = {}
        left = offset; used = 0; m("loop_offset")
        for right in range(offset, len(s) - w_len + 1, w_len):
            m("loop_right")
            word = s[right:right + w_len]; m("read_word")
            needed = word in need; m("check_need")
            if not needed:
                seen.clear(); used = 0; left = right + w_len; m("reset_window")
            else:
                seen[word] = seen.get(word, 0) + 1; used += 1; m("inc_seen")
                while True:
                    ex = seen[word] > need[word]; m("shrink_guard")
                    if not ex:
                        break
                    lw = s[left:left + w_len]
                    seen[lw] -= 1; used -= 1; left += w_len; m("shrink_word")
                full = (used == k); m("check_full")
                if full:
                    res.append(left); m("save_start")
    m("return_res")

elif pid == 49:
    strs = inp["strs"]
    groups = {}; m("init")
    for w in strs:
        m("loop_word")
        key = "".join(sorted(w)); m("sort_word")
        ex = key in groups; m("check_bucket")
        if not ex:
            groups[key] = []; m("create_bucket")
        groups[key].append(w); m("append_word")
    m("return_groups")
    res = list(groups.values())

elif pid == 76:
    s, t = inp["s"], inp["t"]
    if not t:
        m("empty_t"); res = ""
    else:
        need = {}; win = {}
        for ch in t:
            need[ch] = need.get(ch, 0) + 1
        l = formed = 0; required = len(need)
        best_len = 10**9; best_l = 0; m("init")
        for r in range(len(s)):
            m("loop_r")
            c = s[r]; m("read_r")
            win[c] = win.get(c, 0) + 1; m("inc_win")
            met = c in need and win[c] == need[c]; m("check_formed_inc")
            if met:
                formed += 1; m("inc_formed")
            while True:
                valid = (formed == required); m("shrink_guard")
                if not valid:
                    break
                is_best = (r - l + 1 < best_len); m("check_best")
                if is_best:
                    best_len = r - l + 1; best_l = l; m("update_best")
                left = s[l]; m("read_l")
                win[left] -= 1; m("dec_win")
                lost = left in need and win[left] < need[left]; m("check_formed_dec")
                if lost:
                    formed -= 1; m("dec_formed")
                l += 1; m("inc_l")
        m("return_ans")
        res = "" if best_len == 10**9 else s[best_l:best_l + best_len]

elif pid == 125:
    s = inp["s"]
    l, r = 0, len(s) - 1; m("init")
    mm = False
    while True:
        cont = (l < r); m("outer_guard")
        if not cont:
            break
        while True:
            sk = l < r and not (s[l].isascii() and s[l].isalnum()); m("skip_l_guard")
            if not sk:
                break
            l += 1; m("skip_l")
        while True:
            sk = l < r and not (s[r].isascii() and s[r].isalnum()); m("skip_r_guard")
            if not sk:
                break
            r -= 1; m("skip_r")
        diff = s[l].lower() != s[r].lower(); m("compare_pair")
        if diff:
            m("return_false"); res = False; mm = True; break
        l += 1; r -= 1; m("advance_pair")
    if not mm:
        m("return_true"); res = True

elif pid == 151:
    s = inp["s"]
    words = s.split(); m("split_words")
    parts = []; m("init")
    for i in range(len(words) - 1, -1, -1):
        m("loop_word")
        parts.append(words[i]); m("append_word")
        need_sep = (i > 0); m("check_sep")
        if need_sep:
            parts.append(" "); m("append_sep")
    m("return_joined")
    res = "".join(parts)

elif pid == 392:
    s, t = inp["s"], inp["t"]
    i = j = 0; m("init")
    while True:
        cont = (i < len(s) and j < len(t)); m("loop_guard")
        if not cont:
            break
        eq = (s[i] == t[j]); m("compare_char")
        if eq:
            i += 1; m("advance_i")
        j += 1; m("advance_j")
    m("return_result")
    res = (i == len(s))

print(json.dumps({"markers": markers, "result": res}))
`;

const JAVA_DRIVER = String.raw`
import java.util.*;

public class VerifyStrings {
    static List<String> markers = new ArrayList<>();
    static void m(String name) { markers.add(name); }
    static boolean isAsciiAlnum(char c) {
        return (c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z');
    }
    static String q(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\') sb.append("\\\\");
            else if (c == '"') sb.append("\\\"");
            else if (c == '\n') sb.append("\\n");
            else if (c == '\r') sb.append("\\r");
            else if (c == '\t') sb.append("\\t");
            else sb.append(c);
        }
        return sb.append('"').toString();
    }
    static String fmtIntList(List<Integer> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(list.get(i));
        }
        return sb.append(']').toString();
    }
    static String fmtGroups(List<List<String>> groups) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < groups.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append('[');
            List<String> g = groups.get(i);
            for (int j = 0; j < g.size(); j++) {
                if (j > 0) sb.append(',');
                sb.append(q(g.get(j)));
            }
            sb.append(']');
        }
        return sb.append(']').toString();
    }
    static int expand(String s, int l, int r, String kind) {
        m(kind.equals("odd") ? "call_expand_odd" : "call_expand_even");
        while (true) {
            boolean ok = l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r);
            m("expand_guard");
            if (!ok) break;
            l--; r++; m("expand_advance");
        }
        m("return_expand");
        return r - l - 1;
    }

    public static void main(String[] args) {
        int id = Integer.parseInt(args[0]);
        String resJson = "";
        if (id == 3) {
            String s = args[1];
            Map<Character, Integer> last = new HashMap<>();
            int l = 0, best = 0; m("init");
            for (int r = 0; r < s.length(); r++) {
                m("loop_r");
                char c = s.charAt(r); m("read_c");
                boolean mv = last.containsKey(c) && last.get(c) + 1 > l; m("check_dup");
                if (mv) { l = last.get(c) + 1; m("update_l"); }
                last.put(c, r); m("put_last");
                boolean better = r - l + 1 > best; m("check_best");
                if (better) { best = r - l + 1; m("update_best"); }
            }
            m("return_best");
            resJson = String.valueOf(best);
        } else if (id == 5) {
            String s = args[1];
            int bestL = 0, bestLen = 0; m("init");
            for (int i = 0; i < s.length(); i++) {
                m("loop_i");
                int odd = expand(s, i, i, "odd");
                m("check_best_odd");
                if (odd > bestLen) { bestLen = odd; bestL = i - (odd - 1) / 2; m("update_best_odd"); }
                int even = expand(s, i, i + 1, "even");
                m("check_best_even");
                if (even > bestLen) { bestLen = even; bestL = i - (even - 1) / 2; m("update_best_even"); }
            }
            m("return_best");
            resJson = q(s.substring(bestL, bestL + bestLen));
        } else if (id == 14) {
            String[] strs = Arrays.copyOfRange(args, 1, args.length);
            String first = strs[0]; m("init");
            boolean done = false;
            for (int i = 0; i < first.length() && !done; i++) {
                m("loop_col");
                char c = first.charAt(i); m("read_target");
                for (int j = 1; j < strs.length; j++) {
                    m("loop_row");
                    boolean atEnd = i == strs[j].length(); m("check_end");
                    if (atEnd) { m("return_prefix_end"); resJson = q(first.substring(0, i)); done = true; break; }
                    char ch = strs[j].charAt(i); m("read_char");
                    boolean mm = ch != c; m("check_match");
                    if (mm) { m("return_prefix_mismatch"); resJson = q(first.substring(0, i)); done = true; break; }
                }
            }
            if (!done) { m("return_first"); resJson = q(first); }
        } else if (id == 28) {
            String h = args[1], nd = args[2];
            int n = h.length(), mm = nd.length(); m("init");
            if (mm == 0) {
                m("empty_needle"); resJson = "0";
            } else {
                boolean found = false;
                for (int i = 0; i <= n - mm; i++) {
                    m("loop_i");
                    int j = 0;
                    while (true) {
                        boolean ok = j < mm; m("loop_j_guard");
                        if (!ok) break;
                        boolean eq = h.charAt(i + j) == nd.charAt(j); m("compare_char");
                        if (!eq) { m("mismatch"); break; }
                        j++; m("advance_j");
                    }
                    boolean hit = j == mm; m("check_found");
                    if (hit) { m("return_found"); resJson = String.valueOf(i); found = true; break; }
                }
                if (!found) { m("return_not_found"); resJson = "-1"; }
            }
        } else if (id == 30) {
            String s = args[1];
            String[] words = Arrays.copyOfRange(args, 2, args.length);
            List<Integer> res = new ArrayList<>();
            int wLen = words[0].length(), k = words.length; m("init");
            Map<String, Integer> need = new HashMap<>();
            for (String w : words) need.merge(w, 1, Integer::sum);
            m("count_need");
            for (int offset = 0; offset < wLen; offset++) {
                Map<String, Integer> seen = new HashMap<>();
                int left = offset, used = 0; m("loop_offset");
                for (int right = offset; right + wLen <= s.length(); right += wLen) {
                    m("loop_right");
                    String word = s.substring(right, right + wLen); m("read_word");
                    boolean needed = need.containsKey(word); m("check_need");
                    if (!needed) {
                        seen.clear(); used = 0; left = right + wLen; m("reset_window");
                    } else {
                        seen.merge(word, 1, Integer::sum); used++; m("inc_seen");
                        while (true) {
                            boolean ex = seen.get(word) > need.get(word); m("shrink_guard");
                            if (!ex) break;
                            String lw = s.substring(left, left + wLen);
                            seen.put(lw, seen.get(lw) - 1); used--; left += wLen; m("shrink_word");
                        }
                        boolean full = used == k; m("check_full");
                        if (full) { res.add(left); m("save_start"); }
                    }
                }
            }
            m("return_res");
            resJson = fmtIntList(res);
        } else if (id == 49) {
            String[] strs = Arrays.copyOfRange(args, 1, args.length);
            Map<String, List<String>> groups = new LinkedHashMap<>(); m("init");
            for (String w : strs) {
                m("loop_word");
                char[] cs = w.toCharArray(); Arrays.sort(cs); String key = new String(cs); m("sort_word");
                boolean ex = groups.containsKey(key); m("check_bucket");
                if (!ex) { groups.put(key, new ArrayList<>()); m("create_bucket"); }
                groups.get(key).add(w); m("append_word");
            }
            m("return_groups");
            resJson = fmtGroups(new ArrayList<>(groups.values()));
        } else if (id == 76) {
            String s = args[1], t = args[2];
            if (t.isEmpty()) {
                m("empty_t"); resJson = q("");
            } else {
                Map<Character, Integer> need = new HashMap<>(), win = new HashMap<>();
                for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
                int l = 0, formed = 0, required = need.size(), bestLen = Integer.MAX_VALUE, bestL = 0;
                m("init");
                for (int r = 0; r < s.length(); r++) {
                    m("loop_r");
                    char c = s.charAt(r); m("read_r");
                    win.merge(c, 1, Integer::sum); m("inc_win");
                    boolean met = need.containsKey(c) && win.get(c).equals(need.get(c)); m("check_formed_inc");
                    if (met) { formed++; m("inc_formed"); }
                    while (true) {
                        boolean valid = formed == required; m("shrink_guard");
                        if (!valid) break;
                        boolean isBest = r - l + 1 < bestLen; m("check_best");
                        if (isBest) { bestLen = r - l + 1; bestL = l; m("update_best"); }
                        char left = s.charAt(l); m("read_l");
                        win.put(left, win.get(left) - 1); m("dec_win");
                        boolean lost = need.containsKey(left) && win.get(left) < need.get(left); m("check_formed_dec");
                        if (lost) { formed--; m("dec_formed"); }
                        l++; m("inc_l");
                    }
                }
                m("return_ans");
                resJson = q(bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen));
            }
        } else if (id == 125) {
            String s = args[1];
            int l = 0, r = s.length() - 1; m("init");
            boolean mm = false;
            while (true) {
                boolean cont = l < r; m("outer_guard");
                if (!cont) break;
                while (true) {
                    boolean sk = l < r && !isAsciiAlnum(s.charAt(l)); m("skip_l_guard");
                    if (!sk) break;
                    l++; m("skip_l");
                }
                while (true) {
                    boolean sk = l < r && !isAsciiAlnum(s.charAt(r)); m("skip_r_guard");
                    if (!sk) break;
                    r--; m("skip_r");
                }
                boolean diff = Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r)); m("compare_pair");
                if (diff) { m("return_false"); resJson = "false"; mm = true; break; }
                l++; r--; m("advance_pair");
            }
            if (!mm) { m("return_true"); resJson = "true"; }
        } else if (id == 151) {
            String s = args[1];
            String trimmed = s.trim();
            String[] words = trimmed.isEmpty() ? new String[0] : trimmed.split("\\s+"); m("split_words");
            StringBuilder sb = new StringBuilder(); m("init");
            for (int i = words.length - 1; i >= 0; i--) {
                m("loop_word");
                sb.append(words[i]); m("append_word");
                boolean needSep = i > 0; m("check_sep");
                if (needSep) { sb.append(' '); m("append_sep"); }
            }
            m("return_joined");
            resJson = q(sb.toString());
        } else if (id == 392) {
            String s = args[1], t = args[2];
            int i = 0, j = 0; m("init");
            while (true) {
                boolean cont = i < s.length() && j < t.length(); m("loop_guard");
                if (!cont) break;
                boolean eq = s.charAt(i) == t.charAt(j); m("compare_char");
                if (eq) { i++; m("advance_i"); }
                j++; m("advance_j");
            }
            m("return_result");
            resJson = (i == s.length()) ? "true" : "false";
        }
        StringBuilder out = new StringBuilder("{\"markers\":[");
        for (int i = 0; i < markers.size(); i++) {
            if (i > 0) out.append(',');
            out.append(q(markers.get(i)));
        }
        out.append("],\"result\":").append(resJson).append('}');
        System.out.println(out.toString());
    }
}
`;

function toJavaArgs(id, input) {
  switch (id) {
    case 3:
    case 5:
    case 125:
    case 151:
      return [String(id), input.s];
    case 14:
    case 49:
      return [String(id), ...input.strs];
    case 28:
      return [String(id), input.haystack, input.needle];
    case 30:
      return [String(id), input.s, ...input.words];
    case 76:
      return [String(id), input.s, input.t];
    case 392:
      return [String(id), input.s, input.t];
    default:
      throw new Error(`Unknown id ${id}`);
  }
}

function main() {
  // 1. Validate source anchor line bounds for all 10 problems
  for (const [idStr, sol] of Object.entries(STRING_SOLUTIONS)) {
    const jCount = sol.java.split("\n").length;
    const pCount = sol.python.split("\n").length;
    for (const [marker, lines] of Object.entries(sol.lines)) {
      for (const ln of lines.java) {
        assert.ok(ln >= 1 && ln <= jCount, `#${idStr} ${marker} java line ${ln} out of 1..${jCount}`);
      }
      for (const ln of lines.python) {
        assert.ok(ln >= 1 && ln <= pCount, `#${idStr} ${marker} python line ${ln} out of 1..${pCount}`);
      }
    }
  }

  // 2. Compile Java driver once in a temp directory
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "algotrace-str-"));
  const javaFile = path.join(tmpDir, "VerifyStrings.java");
  fs.writeFileSync(javaFile, JAVA_DRIVER, "utf8");
  execFileSync("javac", [javaFile], { stdio: "pipe" });

  let passed = 0;
  try {
    for (const tc of CASES) {
      const trace = generateStringTrace(tc.id, tc.input);
      const jsMarkers = trace.map((e) => e.marker);
      const jsResult = trace.at(-1).output;
      const oracleResult = runStringOracle(tc.id, tc.input);

      const sameResult = (a, b) =>
        tc.id === 30
          ? JSON.stringify([...a].sort((x, y) => x - y)) === JSON.stringify([...b].sort((x, y) => x - y))
          : JSON.stringify(a) === JSON.stringify(b);

      assert.ok(sameResult(jsResult, oracleResult), `#${tc.id} (${tc.name}): JS ${JSON.stringify(jsResult)} vs oracle ${JSON.stringify(oracleResult)}`);

      const pyOut = execFileSync("python3", ["-c", PYTHON_DRIVER, JSON.stringify({ id: tc.id, input: tc.input })], {
        encoding: "utf8",
      });
      const py = JSON.parse(pyOut);
      assert.deepStrictEqual(py.result, jsResult, `#${tc.id} (${tc.name}): Python vs JS discovery order/result mismatch`);
      assert.deepStrictEqual(py.markers, jsMarkers, `#${tc.id} (${tc.name}): Python vs JS marker order mismatch`);

      const jOut = execFileSync("java", ["-cp", tmpDir, "VerifyStrings", ...toJavaArgs(tc.id, tc.input)], {
        encoding: "utf8",
      });
      const jv = JSON.parse(jOut);
      assert.deepStrictEqual(jv.result, jsResult, `#${tc.id} (${tc.name}): Java vs JS discovery order/result mismatch`);
      assert.deepStrictEqual(jv.markers, jsMarkers, `#${tc.id} (${tc.name}): Java vs JS marker order mismatch`);

      passed++;
      console.log(`PASS  #${String(tc.id).padEnd(3)} ${tc.name.padEnd(14)} ops=${String(trace.length).padStart(3)}  result=${JSON.stringify(jsResult)}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(`\nVerified ${passed}/${CASES.length} string trace cases across JS, Python 3, Java, and oracle.`);
}

main();
