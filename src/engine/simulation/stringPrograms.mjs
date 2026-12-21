// Browser-executed algorithms. The paired snippets use explicit stable markers.
// * marks loop entry. Markers are also used to instrument native parity tests.
export const programs = {};
function add(id, title, category, guide, examples, source, execute) {
  const lines = source
    .trim()
    .split("\n")
    .map((entry) => {
      const [tag, java, python] = entry.split("~");
      if (python === undefined) throw Error(entry);
      return { id: tag.replace("*", ""), loop: tag.startsWith("*"), java, python };
    });
  programs[id] = { id, title, category, guide, examples, lines, execute };
}
function row(label, text, marks = {}, span = null, hot = null, offset = 0) {
  return { label, text, marks, span, hot, offset };
}
function counts(title, a, b, focus, cols = ["Key", "Need", "Have"]) {
  const all = [...new Set([...a.keys(), ...b.keys()])];
  return {
    title,
    cols,
    items: all.map((k) => [k, a.get(k) ?? 0, b.get(k) ?? 0]),
    active: all.indexOf(focus),
  };
}
const quote = JSON.stringify;
const inc = (m, c, d = 1) => m.set(c, (m.get(c) || 0) + d);
export function readInput(id, input) {
  const p = programs[id];
  if (!p) throw Error("Unknown problem");
  const fields = {
    3: ["s"], 5: ["s"], 14: ["strs"], 28: ["haystack", "needle"],
    30: ["s", "words"], 49: ["strs"], 76: ["s", "t"], 125: ["s"],
    151: ["s"], 392: ["s", "t"],
  };
  const x = {};
  for (const key of fields[id]) {
    const value = input[key],
      arr = key === "words" || key === "strs";
    if (arr && (!Array.isArray(value) || !value.length || value.length > 24))
      throw Error("Enter 1–24 strings as a JSON array.");
    const strings = arr ? value : [value];
    if (
      strings.some((s) => typeof s !== "string" || /[\ud800-\udfff]/.test(s) || s.length > (arr ? 40 : 160))
    )
      throw Error(
        "Use up to 160 characters per string and 40 per array entry. Supplementary Unicode characters use different Java and Python indices.",
      );
    x[key] = arr ? value.slice() : value;
  }
  if (+id === 30 && (!x.words[0].length || x.words.some((s) => s.length !== x.words[0].length)))
    throw Error("Use nonempty words of equal length.");
  if (+id === 125 && Array.from(x.s).some((c) => c.charCodeAt(0) > 127))
    throw Error("Use ASCII for this letter and digit comparison.");
  return x;
}
export function trace(id, input) {
  const x = readInput(id, input),
    p = programs[id];
  const events = [],
    anchors = new Set(p.lines.map((l) => l.id));
  let working;
  function record(anchor, kind, why, vars, rows, aux = null, value) {
    if (events.length >= 16000)
      throw Error("This trace exceeds 16,000 operations. Choose a shorter input for a complete replay.");
    if (!anchors.has(anchor)) throw Error("Missing code span " + anchor);
    if (events.at(-1)?.kind === "finish") throw Error("Operation after return");
    if (kind === "output") working = structuredClone(value);
    const frame = structuredClone({
      seq: events.length + 1, anchor, kind, why, vars, rows, aux, working,
      layout: id === 14 ? "columns" : id === 30 || id === 49 ? "words" : "tracks",
      wordCount: id === 30 ? x.words.length : id === 49 ? x.strs.length : 0,
    });
    if (kind === "finish") frame.result = structuredClone(value);
    events.push(frame);
  }
  p.execute(x, record);
  if (events.at(-1)?.kind !== "finish") throw Error("Missing return");
  return events;
}

add(
  3,
  "Longest distinct substring",
  "Sliding window",
  "Keep the active window free of duplicates. The left edge can only move forward.",
  [{ s: "abcabcbb" }, { s: "abba" }, { s: "pwwkew" }, { s: "" }],
  `~int lengthOfLongestSubstring(String s) {~def lengthOfLongestSubstring(s):
init~  Map<Character,Integer> last = new HashMap<>();~    last = {}
start~  int l = 0, best = 0;~    l = best = 0;
*scan~  for (int r=0; r<s.length(); r++) {~    for r in range(len(s)):
read~    char c = s.charAt(r);~        c = s[r]
check~    if (last.getOrDefault(c,-1) >= l) {~        if last.get(c, -1) >= l:
move~      l = last.get(c) + 1;~            l = last[c] + 1
~    }~
save~    last.put(c, r);~        last[c] = r
better~    if (r-l+1 > best) {~        if r-l+1 > best:
best~      best = r-l+1;~            best = r-l+1
~    }~
~  }~
end~  return best;~    return best
~}~`,
  ({ s }, emit) => {
    const last = new Map();
    let l, best, r, c;
    function show(a, k, msg, v) {
      const keys = [...last.keys()],
        prev = last.get(c);
      emit(
        a,
        k,
        msg,
        { l, r, c, best },
        [
          row(
            "s",
            s,
            { l, r, ...(a === "check" && prev !== undefined ? { prev } : {}) },
            r === undefined ? null : [l, r + 1],
            r === undefined ? null : [r, r + 1],
          ),
        ],
        {
          title: "Last seen",
          cols: ["Char", "Index"],
          items: keys.map((x) => [x, last.get(x)]),
          active: keys.indexOf(c),
        },
        v,
      );
    }
    show("init", "init", "Start with an empty last-seen map.");
    l = best = 0;
    show("start", "write", "Start the window at 0. No characters counted yet.");
    for (r = 0; r < s.length; r++) {
      c = undefined;
      show("scan", "move", "Consider index " + r + ".");
      c = s[r];
      show("read", "read", "Read " + quote(c) + " at index " + r + ".");
      const prev = last.get(c) ?? -1;
      show(
        "check",
        "test",
        prev < 0
          ? "First occurrence of " + quote(c) + "."
          : prev >= l
            ? "Duplicate at " + prev + " is inside the window."
            : "Index " + prev + " is outside the window. Keep l at " + l + ".",
      );
      if (prev >= l) {
        const old = l;
        l = prev + 1;
        show("move", "move", "Move l from " + old + " to " + l + " to exclude the duplicate.");
      }
      last.set(c, r);
      show("save", "write", "Record " + quote(c) + " at index " + r + ".");
      const len = r - l + 1;
      show("better", "test", len + " > " + best + " is " + (len > best) + ".");
      if (len > best) {
        best = len;
        show("best", "output", "New best length for " + quote(s.slice(l, r + 1)) + ".", best);
      }
    }
    r = c = undefined;
    show("end", "finish", "Return the longest length.", best);
  },
);

add(
  28,
  "First occurrence in a string",
  "Substring search",
  "Slide the needle one position after a mismatch. Pattern indices always start at 0.",
  [
    { haystack: "mississippi", needle: "issip" },
    { haystack: "aaaaab", needle: "aaab" },
    { haystack: "apple", needle: "pie" },
  ],
  `~int strStr(String haystack, String needle) {~def strStr(haystack, needle):
init~  int m = needle.length();~    m = len(needle)
*align~  for (int i=0; i<=haystack.length()-m; i++) {~    for i in range(len(haystack)-m+1):
reset~    int j = 0;~        j = 0
cmp~    while (j<m && haystack.charAt(i+j)==needle.charAt(j)) {~        while j<m and haystack[i+j]==needle[j]:
adv~      j++;~            j += 1
~    }~
found~    if (j == m) {~        if j == m:
match~      return i;~            return i
~    }~
~  }~
miss~  return -1;~    return -1
~}~`,
  ({ haystack, needle }, e) => {
    let i, j;
    const m = needle.length;
    function S(a, k, msg, out) {
      const off = i ?? 0,
        n = j ?? 0,
        active = j !== undefined && j < m;
      e(
        a,
        k,
        msg,
        { i, j, m },
        [
          row(
            "haystack",
            haystack,
            { i, pos: active ? i + j : undefined },
            [off, off + n],
            active ? [i + j, i + j + 1] : null,
          ),
          row("needle", needle, { j }, [0, n], active ? [j, j + 1] : null, off),
        ],
        null,
        out,
      );
    }
    S("init", "init", "The needle has " + m + " characters.");
    for (i = 0; i <= haystack.length - m; i++) {
      j = undefined;
      S("align", "move", "Align the needle at haystack index " + i + ".");
      j = 0;
      S("reset", "write", "Start the needle at index 0.");
      for (;;) {
        let ok = j < m && haystack[i + j] === needle[j];
        S(
          "cmp",
          "test",
          j === m
            ? "End of needle. No more characters to read."
            : quote(haystack[i + j]) +
                (ok ? " = " : " ≠ ") +
                quote(needle[j]) +
                " at haystack[" +
                (i + j) +
                "] and needle[" +
                j +
                "].",
        );
        if (!ok) break;
        ++j;
        S("adv", "move", j + " matched so far.");
      }
      S("found", "test", j === m ? "Every character matched." : "Only " + j + " of " + m + " matched.");
      if (j === m) {
        S("match", "finish", "Return the first matching index.", i);
        return;
      }
    }
    i = j = undefined;
    S("miss", "finish", "No remaining alignment can fit.", -1);
  },
);

add(
  14,
  "Longest common prefix",
  "String array",
  "Compare the same column across every word. Stop at a mismatch or a word boundary.",
  [
    { strs: ["flower", "flow", "flight"] },
    { strs: ["car", "car", "ca"] },
    { strs: ["", "abc"] },
    { strs: ["test"] },
  ],
  `~String longestCommonPrefix(String[] strs) {~def longestCommonPrefix(strs):
init~  String first = strs[0];~    first = strs[0]
*column~  for (int j=0; j<first.length(); j++) {~    for j in range(len(first)):
*line~    for (int i=1; i<strs.length; i++) {~        for i in range(1,len(strs)):
edge~      if (j == strs[i].length()) {~            if j == len(strs[i]):
short~        return first.substring(0,j);~                return first[:j]
~      }~
compare~      if (strs[i].charAt(j)!=first.charAt(j)) {~            if strs[i][j] != first[j]:
diff~        return first.substring(0,j);~                return first[:j]
~      }~
~    }~
~  }~
all~  return first;~    return first
~}~`,
  ({ strs }, e) => {
    const first = strs[0];
    let i, j;
    function S(a, k, msg, v) {
      e(
        a,
        k,
        msg,
        { i, j },
        strs.map((w, n) =>
          row(
            "strs[" + n + "]",
            w,
            n === 0 || i === n ? { j } : {},
            [0, j ?? 0],
            j !== undefined && (n === 0 || n === i) && j < w.length ? [j, j + 1] : null,
          ),
        ),
        null,
        v,
      );
    }
    S("init", "init", "Compare against the first word, " + quote(first) + ".");
    for (j = 0; j < first.length; j++) {
      i = undefined;
      S("column", "move", "Check column " + j + " across all words.");
      for (i = 1; i < strs.length; i++) {
        S("line", "move", "Select strs[" + i + "].");
        S(
          "edge",
          "test",
          j === strs[i].length
            ? "This word ends here. Stop before reading."
            : "Column " + j + " exists in this word.",
        );
        if (j === strs[i].length) {
          S("short", "finish", "Return the prefix before the boundary.", first.slice(0, j));
          return;
        }
        const match = strs[i][j] === first[j];
        S(
          "compare",
          "test",
          quote(strs[i][j]) + (match ? " = " : " ≠ ") + quote(first[j]) + " in column " + j + ".",
        );
        if (!match) {
          S("diff", "finish", "Return the " + j + " verified characters.", first.slice(0, j));
          return;
        }
      }
    }
    i = undefined;
    S("all", "finish", "Every column of the first word matched.", first);
  },
);

add(
  49,
  "Group anagrams",
  "String array",
  "Sort a copy of each word to build a key. Keep the original word and its input index when appending.",
  [{ strs: ["eat", "tea", "tan", "ate", "nat", "bat"] }, { strs: ["", "a", "a", "", "abc", "bca"] }],
  `~List<List<String>> groupAnagrams(String[] strs) {~def groupAnagrams(strs):
init~  Map<String,List<String>> groups = new LinkedHashMap<>();~    groups = {}
*scan~  for (int i=0; i<strs.length; i++) {~    for i in range(len(strs)):
copy~    char[] chars = strs[i].toCharArray();~        chars = list(strs[i])
sort~    Arrays.sort(chars);~        chars.sort()
key~    String key = new String(chars);~        key = ''.join(chars)
check~    if (!groups.containsKey(key)) {~        if key not in groups:
new~      groups.put(key, new ArrayList<>());~            groups[key] = []
~    }~
append~    groups.get(key).add(strs[i]);~        groups[key].append(strs[i])
~  }~
end~  return new ArrayList<>(groups.values());~    return list(groups.values())
~}~`,
  ({ strs }, e) => {
    const groups = new Map();
    let i, chars, key;
    const S = (a, k, msg, v) =>
      e(
        a,
        k,
        msg,
        { i, key },
        [
          ...strs.map((w, n) => row("strs[" + n + "]", w, {}, n === i ? [0, w.length] : null)),
          ...(chars ? [row("chars", chars.join(""), {}, null, [0, chars.length])] : []),
        ],
        {
          title: "Groups",
          cols: ["Key", "Words"],
          items: [...groups].map(([x, ws]) => [x, ws.map(quote).join(" · ")]),
          active: [...groups.keys()].indexOf(key),
        },
        v,
      );
    S("init", "init", "Create empty groups.");
    for (i = 0; i < strs.length; i++) {
      chars = key = undefined;
      S("scan", "move", "Select strs[" + i + "] = " + quote(strs[i]) + ".");
      chars = Array.from(strs[i]);
      S("copy", "read", "Copy characters and keep the original word intact.");
      chars.sort();
      S("sort", "write", "Sort the copy as one library operation.");
      key = chars.join("");
      S("key", "write", "Build key " + quote(key) + ".");
      S("check", "test", groups.has(key) ? "Reuse the existing bucket." : "No bucket exists for this key.");
      if (!groups.has(key)) {
        groups.set(key, []);
        S("new", "write", "Create an empty bucket.");
      }
      groups.get(key).push(strs[i]);
      S("append", "output", "Append strs[" + i + "] to " + quote(key) + ".", [...groups.values()]);
    }
    i = key = chars = undefined;
    S("end", "finish", "Return groups in first-seen order.", [...groups.values()]);
  },
);

add(
  76,
  "Minimum window substring",
  "Sliding window",
  "Count required copies, including duplicates. Shrink while all copies are present.",
  [
    { s: "ADOBECODEBANC", t: "ABC" },
    { s: "AAABBC", t: "AABC" },
    { s: "a", t: "aa" },
  ],
  `~String minWindow(String s, String t) {~def minWindow(s,t):
guard~  if (t.isEmpty()) {~    if not t:
empty~    return "";~        return ""
~  }~
init~  int[] need = new int[128], have = new int[128];~    need, have = [0]*128, [0]*128
*want~  for (char c : t.toCharArray()) {~    for c in t:
count~    need[c]++;~        need[ord(c)] += 1
~  }~
start~  int l=0, missing=t.length(), start=0, size=s.length()+1;~    l, missing, start, size = 0,len(t),0,len(s)+1
*scan~  for (int r=0; r<s.length(); r++) {~    for r in range(len(s)):
in~    char x = s.charAt(r);~        x = ord(s[r])
test~    if (have[x] < need[x]) {~        if have[x] < need[x]:
dec~      missing--;~            missing -= 1
~    }~
add~    have[x]++;~        have[x] += 1
shrink~    while (missing == 0) {~        while missing == 0:
better~      if (r-l+1 < size) {~            if r-l+1 < size:
best~        start=l; size=r-l+1;~                start, size = l, r-l+1
~      }~
left~      char y = s.charAt(l);~            y = ord(s[l])
drop~      have[y]--;~            have[y] -= 1
short~      if (have[y] < need[y]) {~            if have[y] < need[y]:
inc~        missing++;~                missing += 1
~      }~
move~      l++;~            l += 1
~    }~
~  }~
end~  return size>s.length() ? "" : s.substring(start,start+size);~    return "" if size>len(s) else s[start:start+size]
~}~`,
  ({ s, t }, e) => {
    const need = new Map(),
      have = new Map();
    let l, r, start, size, missing, focus, pos;
    function S(a, k, msg, v) {
      const hot = pos === undefined ? null : [pos, pos + 1];
      e(
        a,
        k,
        msg,
        { l, r, missing, start, size },
        [
          row("s", s, { l, r }, r === undefined ? null : [l, r + 1], hot),
          row("t", t, { c: a === "want" || a === "count" ? needIndex : undefined }),
        ],
        counts("Frequencies", need, have, focus),
        v,
      );
    }
    let needIndex = 0;
    S(
      "guard",
      "test",
      !t ? "The target is empty." : "The target has " + t.length + " required characters.",
    );
    if (!t) {
      S("empty", "finish", "Return the empty string.", "");
      return;
    }
    S("init", "init", "Both counters start at zero.");
    for (const c of t) {
      focus = c;
      S("want", "read", "Read target character " + quote(c) + ".");
      inc(need, c);
      S("count", "write", "Need " + need.get(c) + " of " + quote(c) + ".");
      needIndex++;
    }
    l = start = 0;
    size = s.length + 1;
    missing = t.length;
    focus = undefined;
    S("start", "write", "Start without a valid window. The initial size is an upper bound.");
    for (r = 0; r < s.length; r++) {
      pos = r;
      focus = undefined;
      S("scan", "move", "Extend the right boundary to " + r + ".");
      const x = s[r];
      focus = x;
      S("in", "read", "Read " + quote(x) + ".");
      const needed = (have.get(x) || 0) < (need.get(x) || 0);
      S("test", "test", needed ? "This copy fills a requirement." : "This character adds no new coverage.");
      if (needed) {
        missing--;
        S("dec", "write", missing + " copies still missing.");
      }
      inc(have, x);
      S("add", "write", "Increase the count of " + quote(x) + ".");
      for (;;) {
        S(
          "shrink",
          "test",
          missing === 0
            ? "All copies are covered. Try to shrink."
            : "Need " + missing + " more. Stop shrinking.",
        );
        if (missing !== 0) break;
        S("better", "test", r - l + 1 + " < " + size + " is " + (r - l + 1 < size) + ".");
        if (r - l + 1 < size) {
          start = l;
          size = r - l + 1;
          S(
            "best",
            "output",
            "Save the shorter range [" + l + ", " + (r + 1) + ").",
            s.slice(start, start + size),
          );
        }
        const y = s[l];
        focus = y;
        pos = l;
        S("left", "read", "Read the outgoing character " + quote(y) + ".");
        inc(have, y, -1);
        S("drop", "write", "Decrease the count of " + quote(y) + ".");
        const short = have.get(y) < (need.get(y) || 0);
        S("short", "test", short ? "Now short of " + quote(y) + "." : "Still enough copies.");
        if (short) {
          missing++;
          S("inc", "write", "One more copy is required.");
        }
        l++;
        pos = focus = undefined;
        S("move", "move", "Move the left boundary to " + l + ".");
      }
    }
    r = pos = focus = undefined;
    S(
      "end",
      "finish",
      size > s.length ? "No window covered the target." : "Return the shortest saved window.",
      size > s.length ? "" : s.slice(start, start + size),
    );
  },
);

add(
  30,
  "Concatenation of all words",
  "Word window",
  "Each pass starts at a different offset. Read one whole word at a time and count repeated words separately.",
  [
    { s: "barfoofoobarthefoobarman", words: ["bar", "foo", "the"] },
    { s: "wordgoodgoodgoodbestword", words: ["word", "good", "best", "good"] },
    { s: "aaaaaa", words: ["aa", "aa"] },
  ],
  `~List<Integer> findSubstring(String s, String[] words) {~def findSubstring(s, words):
init~  Map<String,Integer> need = new HashMap<>();~    need = {}
*word~  for (String w : words) {~    for w in words:
count~    need.merge(w,1,Integer::sum);~        need[w] = need.get(w,0)+1
~  }~
size~  int m=words[0].length(), n=words.length;~    m, n = len(words[0]), len(words)
ans~  List<Integer> ans = new ArrayList<>();~    ans = []
*offset~  for (int off=0; off<m; off++) {~    for off in range(m):
reset~    Map<String,Integer> have = new HashMap<>();~        have = {}
begin~    int l = off;~        l = off
*scan~    for (int r=off; r+m<=s.length(); r+=m) {~        for r in range(off,len(s)-m+1,m):
token~      String x = s.substring(r,r+m);~            x = s[r:r+m]
add~      have.merge(x,1,Integer::sum);~            have[x] = have.get(x,0)+1
extra~      while (have.get(x)>need.getOrDefault(x,0)) {~            while have[x] > need.get(x,0):
remove~        String y = s.substring(l,l+m);~                y = s[l:l+m]
drop~        have.put(y,have.get(y)-1);~                have[y] -= 1
move~        l += m;~                l += m
~      }~
check~      if (r+m-l == n*m) {~            if r+m-l == n*m:
save~        ans.add(l);~                ans.append(l)
~      }~
~    }~
~  }~
end~  return ans;~    return ans
~}~`,
  ({ s, words }, e) => {
    const need = new Map();
    let have = new Map(),
      l,
      r,
      m,
      n,
      off,
      key,
      hot,
      index,
      ans;
    const S = (a, k, msg, v) =>
      e(
        a,
        k,
        msg,
        { l, r, m, n, off },
        [
          row("s", s, { l, r }, r === undefined ? null : [l, r + m], hot),
          ...words.map((w, i) =>
            row(
              "words[" + i + "]",
              w,
              {},
              index === i || (index === undefined && w === key) ? [0, w.length] : null,
            ),
          ),
        ],
        counts("Word counts", need, have, key),
        v,
      );
    S("init", "init", "Count words by their complete spelling.");
    for (index = 0; index < words.length; index++) {
      key = words[index];
      S("word", "read", "Read words[" + index + "] = " + quote(key) + ".");
      inc(need, key);
      S("count", "write", "Need " + need.get(key) + " of " + quote(key) + ".");
    }
    index = key = undefined;
    m = words[0].length;
    n = words.length;
    S("size", "write", n + " words × " + m + " characters per word.");
    ans = [];
    S("ans", "write", "Initialize the list of matches.");
    for (off = 0; off < m; off++) {
      l = r = hot = key = undefined;
      S("offset", "move", "Start a pass at offset " + off + ".");
      have = new Map();
      S("reset", "write", "Clear the counts for the new pass.");
      l = off;
      S("begin", "move", "Start the left boundary at " + l + ".");
      for (r = off; r + m <= s.length; r += m) {
        hot = [r, r + m];
        key = undefined;
        S("scan", "move", "Read the next " + m + "-character block.");
        const x = s.slice(r, r + m);
        key = x;
        S("token", "read", "s[" + r + ":" + (r + m) + "] is " + quote(x) + ".");
        inc(have, x);
        S("add", "write", "Increment " + quote(x) + " to " + have.get(x) + ".");
        for (;;) {
          key = x;
          const over = have.get(x) > (need.get(x) || 0);
          S(
            "extra",
            "test",
            quote(x) + ": " + have.get(x) + " > " + (need.get(x) || 0) + " is " + over + ".",
          );
          if (!over) break;
          const y = s.slice(l, l + m);
          key = y;
          hot = [l, l + m];
          S("remove", "read", "Read outgoing word " + quote(y) + ".");
          inc(have, y, -1);
          S("drop", "write", "Remove one copy of " + quote(y) + ".");
          l += m;
          hot = [r, r + m];
          S("move", "move", "Advance l by one word to " + l + ".");
        }
        S("check", "test", r + m - l + " characters covered. Need " + n * m + ".");
        if (r + m - l === n * m) {
          ans.push(l);
          S("save", "output", "Append matching start index " + l + ".", ans);
        }
      }
    }
    l = r = off = key = hot = undefined;
    S("end", "finish", "Return the starts in discovery order.", ans);
  },
);

add(
  125,
  "Valid palindrome",
  "Two pointers",
  "Skip punctuation using the original positions. Compare letters without changing the input.",
  [{ s: "A man, a plan, a canal: Panama" }, { s: "race a car" }, { s: ".  " }, { s: "0P" }],
  `~boolean isPalindrome(String s) {~def isPalindrome(s):
init~  int l=0, r=s.length()-1;~    l,r = 0,len(s)-1
scan~  while (l<r) {~    while l<r:
left~    if (!Character.isLetterOrDigit(s.charAt(l))) {~        if not s[l].isalnum():
inc~      l++;~            l += 1
~      continue;~            continue
~    }~
right~    if (!Character.isLetterOrDigit(s.charAt(r))) {~        if not s[r].isalnum():
dec~      r--;~            r -= 1
~      continue;~            continue
~    }~
cmp~    if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {~        if s[l].lower() != s[r].lower():
no~      return false;~            return False
~    }~
moveL~    l++;~        l += 1
moveR~    r--;~        r -= 1
~  }~
yes~  return true;~    return True
~}~`,
  ({ s }, e) => {
    let l = 0,
      r = s.length - 1;
    const S = (a, k, msg, v) => e(a, k, msg, { l, r }, [row("s", s, { l, r }, [l, r + 1])], null, v);
    S("init", "init", "Place a pointer at each end of the original string.");
    for (;;) {
      S("scan", "test", l + " < " + r + " is " + (l < r) + ".");
      if (l >= r) break;
      let skip = !/[a-z0-9]/i.test(s[l]);
      S("left", "test", quote(s[l]) + (skip ? " is punctuation or space." : " is a letter or digit."));
      if (skip) {
        l++;
        S("inc", "move", "Skip the left character.");
        continue;
      }
      skip = !/[a-z0-9]/i.test(s[r]);
      S("right", "test", quote(s[r]) + (skip ? " is punctuation or space." : " is a letter or digit."));
      if (skip) {
        r--;
        S("dec", "move", "Skip the right character.");
        continue;
      }
      const x = s[l].toLowerCase(),
        y = s[r].toLowerCase();
      S("cmp", "test", "Lowercase comparison: " + quote(x) + (x === y ? " = " : " ≠ ") + quote(y) + ".");
      if (x !== y) {
        S("no", "finish", "A mismatch ends the search.", false);
        return;
      }
      l++;
      S("moveL", "move", "Advance the left pointer.");
      r--;
      S("moveR", "move", "Bring the right pointer inward.");
    }
    S("yes", "finish", "No unmatched pair remains.", true);
  },
);

add(
  151,
  "Reverse words",
  "String construction",
  "Scan from the right. Copy complete words and insert exactly one space between them.",
  [{ s: "  hello   trace  world " }, { s: "one" }, { s: "  " }, { s: "go  go again" }],
  `~String reverseWords(String s) {~def reverseWords(s):
init~  StringBuilder ans=new StringBuilder();~    ans = []
start~  int i=s.length()-1;~    i = len(s)-1
scan~  while(i>=0) {~    while i>=0:
space~    while(i>=0 && s.charAt(i)==' ') {~        while i>=0 and s[i]==' ':
skip~      i--;~            i -= 1
~    }~
stop~    if(i<0) {~        if i<0:
exit~      break;~            break
~    }~
edge~    int end=i+1;~        end = i+1
word~    while(i>=0 && s.charAt(i)!=' ') {~        while i>=0 and s[i]!=' ':
back~      i--;~            i -= 1
~    }~
sep~    if(ans.length()>0) {~        if ans:
pad~      ans.append(' ');~            ans.append(' ')
~    }~
save~    ans.append(s,i+1,end);~        ans.append(s[i+1:end])
~  }~
done~  return ans.toString();~    return ''.join(ans)
~}~`,
  ({ s }, e) => {
    let ans = "",
      i,
      end;
    const S = (a, k, msg, v) =>
      e(
        a,
        k,
        msg,
        { i, end },
        [
          row("s", s, { i }, end !== undefined ? [i + 1, end] : null, i >= 0 ? [i, i + 1] : null),
          row("ans", ans),
        ],
        null,
        v,
      );
    S("init", "init", "Start with an empty result buffer.");
    i = s.length - 1;
    S("start", "move", "Start at the last character.");
    for (;;) {
      end = undefined;
      S("scan", "test", i >= 0 ? "Characters remain." : "The scan ended.");
      if (i < 0) break;
      for (;;) {
        S(
          "space",
          "test",
          i < 0 ? "At the left boundary." : s[i] === " " ? "Found a space." : "A word ends here.",
        );
        if (i < 0 || s[i] !== " ") break;
        i--;
        S("skip", "move", "Skip one space.");
      }
      S("stop", "test", i < 0 ? "Only spaces remained. Stop." : "A word is available.");
      if (i < 0) {
        S("exit", "move", "Leave the loop. There is no word left to copy.");
        break;
      }
      end = i + 1;
      S("edge", "write", "Set the exclusive end to " + end + ".");
      for (;;) {
        S(
          "word",
          "test",
          i < 0
            ? "No character before the start."
            : s[i] === " "
              ? "The space bounds the word."
              : "Include " + quote(s[i]) + ".",
        );
        if (i < 0 || s[i] === " ") break;
        i--;
        S("back", "move", "Extend the selection one position left.");
      }
      S(
        "sep",
        "test",
        ans ? "Separate this word from the previous one." : "First word needs no separator.",
      );
      if (ans) {
        ans += " ";
        S("pad", "output", "Append exactly one space.", ans);
      }
      ans += s.slice(i + 1, end);
      S("save", "output", "Copy s[" + (i + 1) + ":" + end + "] into the result.", ans);
    }
    S("done", "finish", "Return the completed string.", ans);
  },
);

add(
  392,
  "Is subsequence",
  "Two strings",
  "Match the next character of s in t. Only a match moves both cursors.",
  [
    { s: "abc", t: "ahbgdc" },
    { s: "axc", t: "ahbgdc" },
    { s: "", t: "abc" },
  ],
  `~boolean isSubsequence(String s, String t) {~def isSubsequence(s,t):
init~  int i=0, j=0;~    i=j=0
loop~  while(i<s.length() && j<t.length()) {~    while i<len(s) and j<len(t):
cmp~    if(s.charAt(i)==t.charAt(j)) {~        if s[i]==t[j]:
match~      i++;~            i += 1
~    }~
advance~    j++;~        j += 1
~  }~
done~  return i==s.length();~    return i==len(s)
~}~`,
  ({ s, t }, e) => {
    let i = 0,
      j = 0;
    const used = [];
    const S = (a, k, msg, v) =>
      e(
        a,
        k,
        msg,
        { i, j },
        [row("s", s, { i }, [0, i]), { ...row("t", t, { j }), selected: used }],
        null,
        v,
      );
    S("init", "init", "Start each string at its own index 0.");
    for (;;) {
      const valid = i < s.length && j < t.length;
      S(
        "loop",
        "test",
        valid
          ? "Both strings have a character to read."
          : i === s.length
            ? "All of s matched."
            : "Reached the end of t.",
      );
      if (!valid) break;
      const match = s[i] === t[j];
      S(
        "cmp",
        "test",
        "s[" + i + "] " + quote(s[i]) + (match ? " = " : " ≠ ") + "t[" + j + "] " + quote(t[j]) + ".",
      );
      if (match) {
        used.push(j);
        i++;
        S("match", "move", "Accept the match and advance i.");
      }
      j++;
      S("advance", "move", "Advance j to the next position in t.");
    }
    S("done", "finish", "Matched " + i + " of " + s.length + " characters.", i === s.length);
  },
);

add(
  5,
  "Longest palindromic substring",
  "Center expansion",
  "Try odd and even centers. Expand while both ends are in range and match.",
  [{ s: "babad" }, { s: "cbbd" }, { s: "aaa" }, { s: "abacaba" }],
  `~String longestPalindrome(String s) {~def longestPalindrome(s):
init~  int start=0, size=0;~    start = size = 0
*center~  for(int c=0; c<s.length(); c++) {~    for c in range(len(s)):
*mode~    for(int gap=0; gap<2; gap++) {~        for gap in range(2):
edges~      int l=c, r=c+gap;~            l,r = c,c+gap
bounds~      while(l>=0 && r<s.length()) {~            while l>=0 and r<len(s):
cmp~        if(s.charAt(l)!=s.charAt(r)) {~                if s[l]!=s[r]:
exit~          break;~                    break
~        }~
test~        if(r-l+1>size) {~                if r-l+1>size:
save~          start=l; size=r-l+1;~                    start,size = l,r-l+1
~        }~
left~        l--;~                l -= 1
right~        r++;~                r += 1
~      }~
~    }~
~  }~
end~  return s.substring(start,start+size);~    return s[start:start+size]
~}~`,
  ({ s }, e) => {
    let c,
      gap,
      l,
      r,
      start = 0,
      size = 0;
    const S = (a, k, msg, v) =>
      e(
        a,
        k,
        msg,
        { c, gap, l, r, start, size },
        [
          row("s", s, { l, r }, l === undefined ? null : [Math.max(0, l), Math.min(s.length, r + 1)]),
          row("best", s, {}, [start, start + size]),
        ],
        null,
        v,
      );
    S("init", "init", "No palindrome saved yet.");
    for (c = 0; c < s.length; c++) {
      l = r = gap = undefined;
      S("center", "move", "Choose center " + c + ".");
      for (gap = 0; gap < 2; gap++) {
        l = r = undefined;
        S("mode", "move", gap ? "Try an even-length center." : "Try an odd-length center.");
        l = c;
        r = c + gap;
        S("edges", "write", "Set both boundaries.");
        for (;;) {
          const inBounds = l >= 0 && r < s.length;
          S(
            "bounds",
            "test",
            inBounds ? "Both positions are in bounds." : "Stop before reading outside the string.",
          );
          if (!inBounds) break;
          const match = s[l] === s[r];
          S(
            "cmp",
            "test",
            quote(s[l]) + (match ? " = " : " ≠ ") + quote(s[r]) + (match ? "." : " — stop expanding."),
          );
          if (!match) {
            S("exit", "move", "Leave this expansion.");
            break;
          }
          S("test", "test", r - l + 1 + " > " + size + " is " + (r - l + 1 > size) + ".");
          if (r - l + 1 > size) {
            start = l;
            size = r - l + 1;
            S("save", "output", "Remember the longer palindrome.", s.slice(start, start + size));
          }
          l--;
          S("left", "move", "Extend the left edge.");
          r++;
          S("right", "move", "Extend the right edge.");
        }
      }
    }
    l = r = c = gap = undefined;
    S("end", "finish", "Return the longest saved range.", s.slice(start, start + size));
  },
);
