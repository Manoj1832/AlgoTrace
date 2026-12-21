import { programs, trace } from "../src/engine/simulation/stringPrograms.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

// Both compilers receive actual problem inputs. Instrument markers directly
// before statements, on loop-body entry and inside while-condition checks.
function instrument(p, lang) {
  const out = [];
  for (const { id, loop, [lang]: line } of p.lines) {
    if (!line) continue;
    const indent = line.match(/^\s*/)[0],
      s = line.trim(),
      py = lang === "python";
    const hit = 'hit("' + id + '")';
    if (!id) {
      out.push(line);
      continue;
    }
    if (loop) {
      out.push(line, indent + (py ? "    " : "  ") + hit + (py ? "" : ";"));
    } else if (s.startsWith("while")) {
      if (py) out.push(indent + "while " + hit + " and (" + s.slice(6, -1) + "):");
      else
        out.push(
          indent + "while (" + hit + " && (" + s.slice(s.indexOf("(") + 1, s.lastIndexOf(")")) + ")) {",
        );
    } else out.push(indent + hit + (py ? "" : ";"), line);
  }
  return out.join("\n");
}
let seed = 8453;
function random(n) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed % n;
}
function str(n = random(12)) {
  return Array.from({ length: n }, () => "abc"[random(3)]).join("");
}
function sample(p) {
  const x = {};
  for (const [key, v] of Object.entries(p.examples[0])) {
    if (Array.isArray(v)) {
      const width = 1 + random(3);
      x[key] = Array.from({ length: 1 + random(5) }, () => str(p.id === 30 ? width : random(6)));
    } else if (p.id === 125 || p.id === 151)
      x[key] = Array.from({ length: random(19) }, () => " A a A!8abb?  "[random(14)]).join("");
    else x[key] = str(key === "needle" || key === "t" ? random(6) : random(18));
  }
  return x;
}
function oracle(id, { s, t, haystack: text, needle: pattern, strs, words = strs }) {
  switch (id) {
    case 3: {
      let n = 0;
      for (let i = 0; i < s.length; i++)
        for (let j = i + 1; j <= s.length; j++)
          if (new Set(s.slice(i, j)).size === j - i) n = Math.max(j - i, n);
      return n;
    }
    case 5:
      for (let k = s.length; k > 0; k--)
        for (let i = 0; i + k <= s.length; i++) {
          const w = s.slice(i, i + k);
          if (w === Array.from(w).reverse().join("")) return w;
        }
      return "";
    case 14: {
      let x = words[0];
      while (!words.every((w) => w.startsWith(x))) x = x.slice(0, -1);
      return x;
    }
    case 28:
      return text.indexOf(pattern);
    case 30: {
      const m = words[0].length,
        matches = [];
      for (let i = 0; i + m * words.length <= s.length; i++) {
        const slice = words.map((_, j) => s.slice(i + j * m, i + j * m + m));
        if (JSON.stringify(slice.sort()) === JSON.stringify(words.slice().sort())) matches.push(i);
      }
      return matches.sort((i, j) => (i % m) - (j % m));
    }
    case 49: {
      const groups = [];
      for (const word of words) {
        let match = groups.find(
          ([first]) =>
            first.length === word.length &&
            Array.from(new Set(first)).every((c) => first.split(c).length === word.split(c).length),
        );
        if (match) match.push(word);
        else groups.push([word]);
      }
      return groups;
    }
    case 76: {
      if (!t) return "";
      for (let len = t.length; len <= s.length; len++)
        for (let i = 0; i + len <= s.length; i++) {
          let w = s.slice(i, i + len);
          if (
            [...t].every((c) => {
              if (!w.includes(c)) return false;
              w = w.replace(c, "");
              return true;
            })
          )
            return s.slice(i, i + len);
        }
      return "";
    }
    case 125: {
      const letters = s.toLowerCase().replace(/[^a-z0-9]/g, "");
      return letters === [...letters].reverse().join("");
    }
    case 151:
      return s.trim().split(/ +/).reverse().join(" ");
    case 392: {
      let pos = -1;
      for (const c of s) {
        pos = t.indexOf(c, pos + 1);
        if (pos === -1) return false;
      }
      return true;
    }
  }
}
const lit = JSON.stringify;
function javaValue(a) {
  return Array.isArray(a) ? "List.of(" + a.map(javaValue).join(",") + ")" : lit(a);
}
const nativeJava = [
  "import java.util.*;",
  "class Verify {",
  "static StringBuilder log=new StringBuilder();",
  'static boolean hit(String x){log.append(x).append(" ");return true;}',
  'static void check(Object got,Object expected,String tags,int index){if(!Objects.equals(got,expected)||!log.toString().trim().equals(tags)) throw new AssertionError("Test "+index+" got "+got+" expected "+expected+" trace "+log+" expected "+tags);log.setLength(0);}',
];
const nativePy = ["log=[]", "def hit(x): log.append(x); return True"];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trace-parity-"));
const calls = [];
let n = 0,
  anchors = 0;
for (const p of Object.values(programs)) {
  const py = instrument(p, "python"),
    java = instrument(p, "java");
  const pyFn = py.match(/def (\w+)/)[1],
    javaFn = java.match(/ (\w+)\(/)[1];
  nativePy.push(py);
  nativeJava.push(java);
  nativeJava.push("void run" + p.id + "() {");
  const cases = [...p.examples, ...Array.from({ length: 60 }, () => sample(p))];
  if (p.id === 76) cases.push({ s: "abc", t: "" });
  if (p.id === 49 || p.id === 14)
    cases.push({ strs: ["a a", " aA", "a a", '"', "'", "<b>", "__proto__", ""] });
  if (p.id === 28) cases.push({ haystack: "a".repeat(52) + "b", needle: "aaaaab" });
  if (p.id === 30) cases.push({ s: "b".repeat(48), words: ["b", "b"] });
  const seen = new Set();
  for (const x of cases) {
    const events = trace(p.id, x),
      want = oracle(p.id, x),
      a = Object.values(x),
      tags = events.map((e) => e.anchor).join(" ");
    assert.deepEqual(events.at(-1).result, want, "#" + p.id + " " + lit(x));
    for (const [idx, ev] of events.entries()) {
      assert.equal(ev.seq, idx + 1);
      seen.add(ev.anchor);
      assert.equal("result" in ev, idx === events.length - 1);
      for (const r of ev.rows)
        for (const span of [r.span, r.hot].filter(Boolean))
          assert.ok(span[0] >= 0 && span[1] <= r.text.length && span[0] <= span[1]);
    }
    const javaArgs = a
      .map((y) => (Array.isArray(y) ? "new String[]{" + y.map(lit).join(",") + "}" : lit(y)))
      .join(",");
    nativeJava.push(
      "check(" + javaFn + "(" + javaArgs + ")," + javaValue(want) + "," + lit(tags) + "," + n + ");",
    );
    const pyExpected = typeof want === "boolean" ? (want ? "True" : "False") : lit(want);
    nativePy.push(
      "log.clear()",
      "result=" + pyFn + "(" + a.map(lit).join(",") + ")",
      "assert result==" + pyExpected + ' and " ".join(log)==' + lit(tags) + ", (" + n + ",result,log)",
    );
    n++;
    anchors += events.length;
  }
  const unseen = p.lines.filter((x) => x.id && !seen.has(x.id)).map((x) => x.id);
  assert.deepEqual(unseen, []);
  console.log("#" + p.id, cases.length, "cases. Unvisited markers:", unseen);
  nativeJava.push("}");
  calls.push("v.run" + p.id + "();");
}
nativeJava.push("public static void main(String[] args){ Verify v=new Verify();" + calls.join("") + "}}");
const report = trace(3, { s: "abba" });
assert.equal(report.filter((e) => e.anchor === "move").length, 1);
assert.equal(report.find((e) => e.anchor === "move").vars.l, 2);
assert.equal(report.filter((e) => e.anchor === "check").at(-1).vars.l, 2);
assert.deepEqual(
  trace(30, { s: "aaaaaa", words: ["aa", "aa"] })
    .filter((e) => e.kind === "output")
    .map((e) => e.working),
  [[0], [0, 2], [0, 2, 1]],
);
assert.deepEqual(
  trace(151, { s: " a  b " })
    .filter((e) => e.kind === "output")
    .map((e) => e.working),
  ["b", "b ", "b a"],
);
assert.deepEqual(
  trace(14, { strs: ["aa", "a"] })
    .slice(-2)
    .map((e) => e.anchor),
  ["edge", "short"],
);
assert.throws(() => trace(30, { s: "a", words: ["a", "ab"] }));
assert.throws(() => trace(3, { s: "🐈" }));
console.log(n, "independent result checks,", anchors, "events per language");
try {
  for (const [cmd, file, body] of [
    ["python3", "verify.py", nativePy],
    ["java", "Verify.java", nativeJava],
  ]) {
    fs.writeFileSync(path.join(dir, file), body.join("\n"));
    const test = spawnSync(cmd, [file], { encoding: "utf8", cwd: dir });
    if (test.error) throw test.error;
    if (test.status !== 0) throw Error(test.stderr.slice(0, 2200));
    console.log(cmd + ": all outputs and ordered source markers agree");
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
