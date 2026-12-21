import type { Point, Event, Lesson, Node, Search, Value, Vars } from "./core";
import type { Kind } from "../core/TraceEngine";

// The path belongs to the search. Call records own their entry paths and cursors.
// Copy only changed containers so old frames cannot inherit a later mutation.
class DFS {
  stack: Node[] = [];
  path: Value[] = [];
  saved: unknown[] = [];
  count?: number;
  flags?: boolean[];
  nextId = 1;
  event(
    tag: string,
    kind: Kind,
    why: string,
    vars: Vars = {},
    extra: Partial<Search> = {},
    result?: unknown,
  ): Event {
    const stage = kind === "undo" ? "undo" : kind === "output" ? "save" : "other";
    const view: Search = {
      type: "search",
      stack: this.stack,
      path: this.path,
      saved: this.saved,
      flags: this.flags,
      count: this.count,
      stage,
      ...extra,
    };
    return {
      tag,
      kind,
      why,
      vars: { ...this.stack.at(-1)?.args, ...vars },
      view,
      ...(kind === "finish" ? { result } : {}),
    };
  }
  enter(tag: string, edge: string, args: Vars) {
    const label = "dfs(" + Object.values(args).join(", ") + ")";
    const frame: Node = {
      id: "f" + this.nextId++,
      label,
      args,
      parent: this.stack.at(-1)?.id,
      edge,
      path: this.path,
      status: "active",
      anchor: tag,
    };
    this.stack = [...this.stack.map((f) => ({ ...f, status: "waiting" as const })), frame];
    return this.event(tag, "call", "Enter " + label + " via " + edge + ".", {}, { stage: "enter" });
  }
  resume(tag: string) {
    const child = this.stack.at(-1)!;
    this.stack = this.stack
      .slice(0, -1)
      .map((f, i) => (i === this.stack.length - 2 ? { ...f, status: "active" as const } : f));
    return {
      ...this.event(
        tag,
        "return",
        "Return from " + child.label + " to " + (this.stack.at(-1)?.label ?? "the caller") + ".",
        {},
        { stage: "resume" },
      ),
      primary: false,
    };
  }
  loop(tag: string, vars: Vars, why: string, extra: Partial<Search> = {}) {
    this.stack = this.stack.map((f, i) =>
      i === this.stack.length - 1 ? { ...f, args: { ...f.args, ...vars } } : f,
    );
    return this.event(tag, "read", why, vars, extra);
  }
  guard(tag: string, ok: boolean, why: string, extra: Partial<Search> = {}) {
    return this.event(tag, "test", why + " → " + ok, {}, extra);
  }
  push(tag: string, x: Value, extra: Partial<Search> = {}) {
    this.path = [...this.path, x];
    return this.event(tag, "write", "Choose " + x + ".", {}, { stage: "choose", ...extra });
  }
  pop(tag = "pop") {
    const x = this.path.at(-1);
    this.path = this.path.slice(0, -1);
    return this.event(tag, "undo", "Remove " + x + " from the working path.");
  }
  save(value: unknown) {
    this.saved = [...this.saved, value];
    return this.event(
      "save",
      "output",
      "Save " + JSON.stringify(value) + " as result " + this.saved.length + ".",
    );
  }
  leave(tag = "done", msg = "This call has no more choices.") {
    return this.event(tag, "return", msg);
  }
  finish(result: unknown = this.saved) {
    return this.event("end", "finish", "Return the completed result.", {}, {}, result);
  }
}

export const combinations: Lesson = {
  source: `method~public List<List<Integer>> combine(int n, int k) {~def combine(self, n, k):
  init~List<List<Integer>> ans = new ArrayList<>()~ans = []
  path~List<Integer> path = new ArrayList<>()~path = []
  helper~class Search {~
    dfs~void dfs(int start) {~def dfs(start):
      full~if (path.size() == k) {~if len(path) == k:
        save~ans.add(new ArrayList<>(path))~ans.append(path.copy())
        leaf~return~return
      bound~int last = n - (k - path.size()) + 1~last = n - (k - len(path)) + 1
      *loop~for (int i=start; i<=last; i++) {~for i in range(start, last+1):
        push~path.add(i)~path.append(i)
        child~dfs(i+1)~dfs(i+1)
        pop~path.remove(path.size()-1)~path.pop()
      done~return~return
  root~new Search().dfs(1)~dfs(1)
  end~return ans~return ans`,
  *run({ n, k }) {
    const d = new DFS();
    yield d.event("init", "init", "Start with no combinations.");
    yield d.event("path", "write", "Start an empty path.");
    function* dfs(start: number, tag: string, edge: string): Generator<Event> {
      yield d.enter(tag, edge, { start });
      const full = d.path.length === k;
      yield d.guard("full", full, d.path.length + " chosen, need " + k);
      if (full) {
        yield d.save([...d.path]);
        yield d.leave("leaf", "A complete combination ends this branch.");
        return;
      }
      const last = n - (k - d.path.length) + 1;
      yield d.event(
        "bound",
        "write",
        "Need " + (k - d.path.length) + " slots. Last legal choice is " + last + ".",
        { last },
      );
      for (let i = start; i <= last; i++) {
        yield d.loop("loop", { i, last }, "Try " + i + " in [" + start + ", " + last + "].", {
          focus: i - 1,
        });
        yield d.push("push", i, { focus: i - 1 });
        yield* dfs(i + 1, "child", String(i));
        yield d.resume("child");
        yield d.pop();
      }
      yield d.leave();
    }
    yield* dfs(1, "root", "Start");
    yield d.resume("root");
    yield d.finish();
  },
};

export const phone: Lesson = {
  source: `method~public List<String> letterCombinations(String digits) {~def letterCombinations(self, digits):
  init~List<String> ans = new ArrayList<>()~ans = []
  empty~if (digits.isEmpty()) {~if not digits:
    none~return ans~return ans
  map~String[] keys = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"}~keys = ["","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"]
  path~StringBuilder path = new StringBuilder()~path = []
  helper~class Search {~
    dfs~void dfs(int i) {~def dfs(i):
      full~if (i == digits.length()) {~if i == len(digits):
        save~ans.add(path.toString())~ans.append("".join(path))
        leaf~return~return
      letters~String letters = keys[digits.charAt(i)-'0']~letters = keys[int(digits[i])]
      *loop~for (char c : letters.toCharArray()) {~for c in letters:
        push~path.append(c)~path.append(c)
        child~dfs(i+1)~dfs(i+1)
        pop~path.deleteCharAt(path.length()-1)~path.pop()
      done~return~return
  root~new Search().dfs(0)~dfs(0)
  end~return ans~return ans`,
  *run({ digits }) {
    const d = new DFS();
    yield d.event("init", "init", "Create an empty result list.");
    yield d.guard("empty", !digits.length, "Empty digits");
    if (!digits.length) {
      yield d.event("none", "finish", "No digits. Return an empty list.", {}, {}, []);
      return;
    }
    const keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
    yield d.event("map", "init", "Map each key to its letters.");
    yield d.event("path", "write", "Start an empty prefix.");
    function* dfs(i: number, tag: string, edge: string): Generator<Event> {
      yield d.enter(tag, edge, { i });
      yield d.guard("full", i === digits.length, "All digits consumed");
      if (i === digits.length) {
        yield d.save(d.path.join(""));
        yield d.leave("leaf", "One letter per digit.");
        return;
      }
      const letters = keys[Number(digits[i])],
        extra = { focus: i, options: letters };
      yield d.event("letters", "read", digits[i] + " offers " + letters + ".", { letters }, extra);
      for (const c of letters) {
        yield d.loop("loop", { c, letters }, "Try " + c + ".", extra);
        yield d.push("push", c, extra);
        yield* dfs(i + 1, "child", c);
        yield d.resume("child");
        yield d.pop();
      }
      yield d.leave();
    }
    yield* dfs(0, "root", "Start");
    yield d.resume("root");
    yield d.finish();
  },
};

export const permutations: Lesson = {
  source: `method~public List<List<Integer>> permute(int[] nums) {~def permute(self, nums):
  init~List<List<Integer>> ans = new ArrayList<>()~ans = []
  flags~boolean[] used = new boolean[nums.length]~used = [False] * len(nums)
  path~List<Integer> path = new ArrayList<>()~path = []
  helper~class Search {~
    dfs~void dfs() {~def dfs():
      full~if (path.size() == nums.length) {~if len(path) == len(nums):
        save~ans.add(new ArrayList<>(path))~ans.append(path.copy())
        leaf~return~return
      *loop~for (int i=0; i<nums.length; i++) {~for i in range(len(nums)):
        check~if (used[i]) {~if used[i]:
          skip~continue~continue
        mark~used[i] = true~used[i] = True
        push~path.add(nums[i])~path.append(nums[i])
        child~dfs()~dfs()
        pop~path.remove(path.size()-1)~path.pop()
        free~used[i] = false~used[i] = False
      done~return~return
  root~new Search().dfs()~dfs()
  end~return ans~return ans`,
  *run({ nums }) {
    const d = new DFS();
    yield d.event("init", "init", "Create a list of permutations.");
    d.flags = nums.map(() => false);
    yield d.event("flags", "init", "All indices are available.");
    yield d.event("path", "write", "Start with an empty path.");
    function* dfs(tag: string, edge: string): Generator<Event> {
      yield d.enter(tag, edge, {});
      yield d.guard("full", d.path.length === nums.length, "Every position filled");
      if (d.path.length === nums.length) {
        yield d.save([...d.path]);
        yield d.leave("leaf", "Permutation complete.");
        return;
      }
      for (let i = 0; i < nums.length; i++) {
        const focus = { focus: i };
        yield d.loop("loop", { i }, "Consider nums[" + i + "] = " + nums[i] + ".", focus);
        yield d.guard("check", d.flags![i], "Index " + i + " already used", focus);
        if (d.flags![i]) {
          yield d.event("skip", "test", "Skip the occupied index.", {}, { ...focus, rejected: true });
          continue;
        }
        d.flags = d.flags!.map((v, j) => j === i || v);
        yield d.event("mark", "write", "Mark index " + i + " used.", {}, focus);
        yield d.push("push", nums[i], focus);
        yield* dfs("child", String(nums[i]));
        yield d.resume("child");
        yield d.pop();
        d.flags = d.flags!.map((v, j) => j !== i && v);
        yield d.event("free", "undo", "Release index " + i + ".", {}, focus);
      }
      yield d.leave();
    }
    yield* dfs("root", "Start");
    yield d.resume("root");
    yield d.finish();
  },
};

export const combinationSum: Lesson = {
  source: `method~public List<List<Integer>> combinationSum(int[] candidates, int target) {~def combinationSum(self, candidates, target):
  init~List<List<Integer>> ans = new ArrayList<>()~ans = []
  path~List<Integer> path = new ArrayList<>()~path = []
  helper~class Search {~
    dfs~void dfs(int i, int rem) {~def dfs(i, rem):
      hit~if (rem == 0) {~if rem == 0:
        save~ans.add(new ArrayList<>(path))~ans.append(path.copy())
        leaf~return~return
      bad~if (rem < 0 || i == candidates.length) {~if rem < 0 or i == len(candidates):
        prune~return~return
      push~path.add(candidates[i])~path.append(candidates[i])
      take~dfs(i, rem-candidates[i])~dfs(i, rem-candidates[i])
      pop~path.remove(path.size()-1)~path.pop()
      skip~dfs(i+1, rem)~dfs(i+1, rem)
      done~return~return
  root~new Search().dfs(0, target)~dfs(0, target)
  end~return ans~return ans`,
  *run({ candidates, target }) {
    const d = new DFS();
    yield d.event("init", "init", "Start with no solutions.");
    yield d.event("path", "write", "Create an empty path.");
    function* dfs(i: number, rem: number, tag: string, edge: string): Generator<Event> {
      yield d.enter(tag, edge, { i, rem });
      yield d.guard("hit", rem === 0, rem + " = 0");
      if (!rem) {
        yield d.save([...d.path]);
        yield d.leave("leaf", "Target reached.");
        return;
      }
      const bad = rem < 0 || i === candidates.length;
      yield d.guard("bad", bad, rem < 0 ? "Remainder is negative" : "No candidates left", { rejected: bad });
      if (bad) {
        yield d.leave("prune", "This branch cannot reach the target.");
        return;
      }
      const v = candidates[i];
      yield d.push("push", v, { focus: i });
      yield* dfs(i, rem - v, "take", "Take " + v);
      yield d.resume("take");
      yield d.pop();
      yield* dfs(i + 1, rem, "skip", "Skip " + v);
      yield d.resume("skip");
      yield d.leave();
    }
    yield* dfs(0, target, "root", "Start");
    yield d.resume("root");
    yield d.finish();
  },
};

export const parentheses: Lesson = {
  source: `method~public List<String> generateParenthesis(int n) {~def generateParenthesis(self, n):
  init~List<String> ans = new ArrayList<>()~ans = []
  path~StringBuilder path = new StringBuilder()~path = []
  helper~class Search {~
    dfs~void dfs(int open, int close) {~def dfs(open, close):
      full~if (close == n) {~if close == n:
        save~ans.add(path.toString())~ans.append("".join(path))
        leaf~return~return
      left~if (open < n) {~if open < n:
        pushL~path.append('(')~path.append("(")
        addL~dfs(open+1, close)~dfs(open+1, close)
        popL~path.deleteCharAt(path.length()-1)~path.pop()
      right~if (close < open) {~if close < open:
        pushR~path.append(')')~path.append(")")
        addR~dfs(open, close+1)~dfs(open, close+1)
        popR~path.deleteCharAt(path.length()-1)~path.pop()
      done~return~return
  root~new Search().dfs(0, 0)~dfs(0, 0)
  end~return ans~return ans`,
  *run({ n }) {
    const d = new DFS();
    yield d.event("init", "init", "Collect balanced strings.");
    yield d.event("path", "write", "Start with an empty prefix.");
    function* dfs(open: number, close: number, tag: string, edge: string): Generator<Event> {
      yield d.enter(tag, edge, { open, close });
      yield d.guard("full", close === n, close + " pairs closed out of " + n);
      if (close === n) {
        yield d.save(d.path.join(""));
        yield d.leave("leaf", "All pairs balanced.");
        return;
      }
      yield d.guard("left", open < n, "Can open? " + open + " < " + n, { rejected: open === n });
      if (open < n) {
        yield d.push("pushL", "(");
        yield* dfs(open + 1, close, "addL", "(");
        yield d.resume("addL");
        yield d.pop("popL");
      }
      yield d.guard("right", close < open, "Unmatched opening available? " + close + " < " + open, {
        rejected: close === open,
      });
      if (close < open) {
        yield d.push("pushR", ")");
        yield* dfs(open, close + 1, "addR", ")");
        yield d.resume("addR");
        yield d.pop("popR");
      }
      yield d.leave();
    }
    yield* dfs(0, 0, "root", "Start");
    yield d.resume("root");
    yield d.finish();
  },
};

export const queens: Lesson = {
  source: `method~public int totalNQueens(int n) {~def totalNQueens(self, n):
  init~int[] count = {0}~count = [0]
  sets~Set<Integer> cols=new HashSet<>(), down=new HashSet<>(), up=new HashSet<>()~cols, down, up = set(), set(), set()
  helper~class Search {~
    dfs~void dfs(int r) {~def dfs(r):
      full~if (r == n) {~if r == n:
        save~count[0]++~count[0] += 1
        leaf~return~return
      *loop~for (int c=0; c<n; c++) {~for c in range(n):
        conflict~if (cols.contains(c) || down.contains(r-c) || up.contains(r+c)) {~if c in cols or r-c in down or r+c in up:
          skip~continue~continue
        col~cols.add(c)~cols.add(c)
        down~down.add(r-c)~down.add(r-c)
        up~up.add(r+c)~up.add(r+c)
        child~dfs(r+1)~dfs(r+1)
        freeUp~up.remove(r+c)~up.remove(r+c)
        freeDown~down.remove(r-c)~down.remove(r-c)
        freeCol~cols.remove(c)~cols.remove(c)
      done~return~return
  root~new Search().dfs(0)~dfs(0)
  end~return count[0]~return count[0]`,
  *run({ n }) {
    const d = new DFS();
    d.count = 0;
    yield d.event("init", "init", "Start the solution count at zero.");
    const cols = new Set<number>(),
      down = new Set<number>(),
      up = new Set<number>();
    yield d.event("sets", "init", "No occupied columns or diagonals.");
    function* dfs(r: number, tag: string, edge: string): Generator<Event> {
      yield d.enter(tag, edge, { r });
      yield d.guard("full", r === n, "All rows filled");
      if (r === n) {
        d.count!++;
        yield d.event("save", "output", "Complete board. Count becomes " + d.count + ".");
        yield d.leave("leaf", "Return to try other boards.");
        return;
      }
      for (let c = 0; c < n; c++) {
        const at: Point = [r, c];
        yield d.loop("loop", { c }, "Check square (" + r + ", " + c + ").", { at });
        const reason = cols.has(c)
          ? "column"
          : down.has(r - c)
            ? "descending diagonal"
            : up.has(r + c)
              ? "ascending diagonal"
              : "";
        const conflict = d.path.findIndex((q, i) =>
          reason === "column"
            ? q === c
            : reason === "descending diagonal"
              ? i - Number(q) === r - c
              : i + Number(q) === r + c,
        );
        const extra = { at, conflict: reason ? conflict : undefined, rejected: !!reason };
        yield d.event(
          "conflict",
          "test",
          reason
            ? "Queen in row " + conflict + " attacks this " + reason + "."
            : "Column and both diagonals are free.",
          {},
          extra,
        );
        if (reason) {
          yield d.event("skip", "test", "Reject this square.", {}, extra);
          continue;
        }
        cols.add(c);
        yield d.push("col", c, { at });
        down.add(r - c);
        yield d.event("down", "write", "Reserve diagonal r − c = " + (r - c) + ".", {}, { at });
        up.add(r + c);
        yield d.event("up", "write", "Reserve diagonal r + c = " + (r + c) + ".", {}, { at });
        yield* dfs(r + 1, "child", "c" + c);
        yield d.resume("child");
        up.delete(r + c);
        yield d.event("freeUp", "undo", "Release diagonal " + (r + c) + ".", {}, { at });
        down.delete(r - c);
        yield d.event("freeDown", "undo", "Release diagonal " + (r - c) + ".", {}, { at });
        cols.delete(c);
        yield d.pop("freeCol");
      }
      yield d.leave();
    }
    yield* dfs(0, "root", "Start");
    yield d.resume("root");
    yield d.finish(d.count);
  },
};

export const wordSearch: Lesson = {
  source: `method~public boolean exist(char[][] board, String word) {~def exist(self, board, word):
  size~int m=board.length, n=board[0].length~m, n = len(board), len(board[0])
  dirs~int[][] dirs = {{-1,0},{1,0},{0,-1},{0,1}}~dirs = [(-1,0),(1,0),(0,-1),(0,1)]
  helper~class Search {~
    dfs~boolean dfs(int r, int c, int i) {~def dfs(r, c, i):
      outside~if (r<0 || c<0 || r>=m || c>=n) {~if r<0 or c<0 or r>=m or c>=n:
        out~return false~return False
      check~if (board[r][c] != word.charAt(i)) {~if board[r][c] != word[i]:
        miss~return false~return False
      last~if (i == word.length()-1) {~if i == len(word)-1:
        found~return true~return True
      copy~char old = board[r][c]~old = board[r][c]
      mark~board[r][c] = '#'~board[r][c] = "#"
      init~boolean ok = false~ok = False
      *dir~for (int[] v : dirs) {~for v in dirs:
        child~ok = dfs(r+v[0], c+v[1], i+1)~ok = dfs(r+v[0], c+v[1], i+1)
        test~if (ok) {~if ok:
          stop~break~break
      restore~board[r][c] = old~board[r][c] = old
      ret~return ok~return ok
  *row~for (int r=0; r<m; r++) {~for r in range(m):
    *col~for (int c=0; c<n; c++) {~for c in range(n):
      root~boolean found = new Search().dfs(r,c,0)~found = dfs(r,c,0)
      hit~if (found) {~if found:
        yes~return true~return True
  end~return false~return False`,
  *run({ board, word }) {
    const d = new DFS(),
      a = board.map((row) => row.slice()),
      m = a.length,
      n = a[0].length;
    yield d.event("size", "init", "Search " + m + " rows and " + n + " columns.", { m, n });
    const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ],
      arrows = ["↑", "↓", "←", "→"];
    yield d.event("dirs", "init", "Try up, down, left, then right.");
    function* dfs(r: number, c: number, i: number, tag: string, edge: string): Generator<Event, boolean> {
      const at: Point = [r, c],
        extra = { at, focus: i };
      yield d.enter(tag, edge, { r, c, i });
      const outside = r < 0 || c < 0 || r >= m || c >= n;
      yield d.guard("outside", outside, "Outside board", { ...extra, rejected: outside });
      if (outside) {
        yield d.leave("out", "Stop before reading outside the board.");
        return false;
      }
      const old = a[r][c],
        bad = old !== word[i];
      yield d.event(
        "check",
        "test",
        old === "#" ? "This cell is already in the path." : old + (bad ? " ≠ " : " = ") + word[i] + ".",
        {},
        { ...extra, rejected: bad },
      );
      if (bad) {
        yield d.leave("miss", "No match here.");
        return false;
      }
      yield d.guard("last", i === word.length - 1, "Last letter", extra);
      if (i === word.length - 1) {
        yield d.event("found", "output", "Matched the final letter.", {}, { ...extra, stage: "save" });
        return true;
      }
      yield d.event("copy", "read", "Keep " + old + " for restoration.", { old }, extra);
      a[r][c] = "#";
      yield d.push("mark", r + "," + c, extra);
      let ok = false;
      yield d.event("init", "write", "No successful neighbor yet.", { ok }, extra);
      for (let j = 0; j < 4; j++) {
        const [dr, dc] = dirs[j];
        yield d.loop("dir", { dr, dc }, "Try " + arrows[j] + ".", extra);
        ok = yield* dfs(r + dr, c + dc, i + 1, "child", arrows[j]);
        yield d.resume("child");
        yield d.guard("test", ok, "Neighbor succeeds", extra);
        if (ok) {
          yield d.event("stop", "test", "Skip the remaining neighbors.", { ok }, extra);
          break;
        }
      }
      a[r][c] = old;
      d.path = d.path.slice(0, -1);
      yield d.event("restore", "undo", "Restore " + old + " at (" + r + ", " + c + ").", { ok }, extra);
      yield d.event("ret", "return", "Return " + ok + " after restoration.", { ok }, extra);
      return ok;
    }
    for (let r = 0; r < m; r++) {
      yield d.event("row", "read", "Try starts in row " + r + ".", { r });
      for (let c = 0; c < n; c++) {
        yield d.event("col", "read", "Try a new starting square.", { r, c }, { at: [r, c] });
        const found = yield* dfs(r, c, 0, "root", r + "," + c);
        yield d.resume("root");
        yield d.guard("hit", found, "Word found");
        if (found) {
          yield d.event("yes", "finish", "Return true. Stop searching.", {}, {}, true);
          return;
        }
      }
    }
    yield d.finish(false);
  },
};
